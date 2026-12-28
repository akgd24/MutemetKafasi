package com.mutemetkafasi.kokpit.data

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import kotlin.math.PI
import kotlin.math.sin

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], application = android.app.Application::class)
class CopilotTest {

    /** 50 Hz örnekler: [f] zaman (ms) → ivme. */
    private fun feed(d: BumpDetector, fromMs: Long, toMs: Long, speed: Float = 50f, gyro: Float = 0f, f: (Long) -> Double): List<Double> {
        val out = mutableListOf<Double>()
        var t = fromMs
        while (t < toMs) { d.onVertical(f(t), t, speed, gyro)?.let { out += it }; t += 20 }
        return out
    }

    @Test
    fun bumpsAreShortSharpVerticalHits() {
        val d = BumpDetector()
        val noise = { t: Long -> 0.4 * sin(t / 37.0) }
        // Düz yol 70 sn, 20. ve 40. saniyede birer darbe (biri sert)
        val hits = feed(d, 0, 70_000) { t ->
            when (t) {
                in 20_000..20_120 -> 5.0 * sin((t - 20_000) / 120.0 * PI) + 0.5
                in 40_000..40_100 -> -9.0
                else -> noise(t)
            }
        }
        assertEquals(2, hits.size)
        assertEquals(1, d.hardCount)
        assertTrue("düz yol puanı yüksek olmalı: ${d.roadScore}", d.roadScore > 85)

        // Yavaşken (otopark) ve telefon elle oynanırken sayılmaz
        assertTrue(feed(d, 80_000, 81_000, speed = 10f) { -9.0 }.isEmpty())
        assertTrue(feed(d, 90_000, 90_200, gyro = 3f) { if (it < 90_100) -9.0 else 0.0 }.isEmpty())
        // Uzun süren ivme (rampa) darbe değildir
        assertTrue(feed(d, 100_000, 102_000) { if (it < 101_500) 4.5 else 0.0 }.isEmpty())

        // Bozuk yol: yüksek titreşim → düşük puan
        val rough = BumpDetector(threshold = 99.0)
        feed(rough, 0, 90_000) { t -> 2.2 * sin(t / 9.0) }
        assertTrue("bozuk yol puanı düşük olmalı: ${rough.roadScore}", rough.roadScore < 25)
    }

    @Test
    fun glassSpillsOnHarshMovesOnly() {
        val s = SpillMeter()
        var t = 0L
        repeat(500) { s.onHorizontal(1.2, t, 50f); t += 20 } // yumuşak sürüş
        assertEquals(0, s.spills)
        repeat(30) { s.onHorizontal(4.5, t, 50f); t += 20 } // sert fren
        assertEquals(1, s.spills)
        assertEquals(88, s.water)
        repeat(30) { s.onHorizontal(4.5, t, 50f); t += 20 } // 2 sn içinde ikinci taşma sayılmaz
        assertEquals(1, s.spills)
    }

    @Test
    fun fatigueGrowsWithTimeNightAndFewerCorrections() {
        val day = FatigueMonitor()
        var t = 0L
        while (t <= 30 * 60_000) { day.onTick(t, 90f, 11); t += 1000 }
        assertTrue(day.level in 8..14)

        val night = FatigueMonitor()
        t = 0
        // 2,5 saat gece sürüşü; ilk 10 dk sık düzeltme, sonra seyrek
        var yawT = 0L
        while (t <= 150 * 60_000) {
            night.onTick(t, 100f, 3)
            val freq = if (t < 12 * 60_000) 0.5 else 0.15 // Hz
            repeat(20) {
                night.onYaw((1.5 * sin(2 * PI * freq * yawT / 1000.0)).toFloat(), 50, 100f)
                yawT += 50
            }
            t += 1000
        }
        assertTrue("gece + uzun + seyrek düzeltme: ${night.level}", night.level >= 95)
        // 15 dk mola süreyi sıfırlar
        repeat(16 * 60) { night.onTick(t, 0f, 3); t += 1000 }
        assertTrue(night.level <= 25)
    }

    private fun line(id: String, secondsPerPoint: Long, n: Int = 60, dur: Long = n * secondsPerPoint * 1000) = TripRecord(
        id = id, startedAt = 0, endedAt = dur, distanceMeters = n * 100.0, durationMs = dur, maxSpeedMs = 20f,
        points = (0 until n).map { RoutePoint(41.0 + it * 0.0009, 29.0, 20f, it * secondsPerPoint * 1000) },
    )

    @Test
    fun ghostPicksBestAndTracksDelta() {
        val slow = line("slow", 8); val fast = line("fast", 5)
        val other = TripRecord(id = "x", startedAt = 0, endedAt = 1, distanceMeters = 1.0, durationMs = 1, maxSpeedMs = 1f,
            points = (0 until 30).map { RoutePoint(40.0, 28.0 + it * 0.001, 10f, it * 1000L) })
        val ref = GhostRace.pick(listOf(slow, other, fast), 41.0, 29.0, 41.0 + 10 * 0.0009, 29.0)
        assertEquals("fast", ref?.id)
        val g = GhostRace(ref!!)
        // 20. noktaya 90 sn'de vardık; hayalet 100 sn'de varmıştı → 10 sn öndeyiz
        val live = g.update(41.0 + 20 * 0.0009, 29.0, 90_000)!!
        assertEquals(-10_000.0, live.deltaMs.toDouble(), 600.0)
        // Noktalar arasında: aradeğer
        val mid = g.update(41.0 + 20.5 * 0.0009, 29.0, 100_000)!!
        assertEquals(-2_500.0, mid.deltaMs.toDouble(), 800.0)
        // Bitiş aynı yerde: toplam süre farkı
        g.update(41.0 + 59 * 0.0009, 29.0, 280_000)
        assertEquals(280_000 - fast.durationMs, g.finish(41.0 + 59 * 0.0009, 29.0, 280_000))
        assertNull(GhostRace(fast).finish(41.0, 29.0, 1))
    }

    @Test
    fun ghostGetsLostOffRoute() {
        val g = GhostRace(line("a", 5))
        assertNotNull(g.update(41.0, 29.0, 0))
        g.update(41.5, 29.5, 10_000)
        g.update(41.5, 29.5, 60_000)
        assertTrue(g.lost)
    }

    @Test
    fun roadMemoryWarnsOnlyAheadInOwnDirection() {
        var mem = emptyList<RoadBump>()
        // Kuzeye giderken aynı çukura iki kez çarptık (birkaç metre sapmayla) → güvenilir
        mem = RoadLogic.add(mem, 41.0100, 29.0, 4.2f, 0f, 1)
        mem = RoadLogic.add(mem, 41.01005, 29.00003, 4.8f, 2f, 2)
        assertEquals(1, mem.size); assertEquals(2, mem[0].hits); assertTrue(mem[0].trusted)
        // Karşı yönde aynı yerde: ayrı kayıt
        mem = RoadLogic.add(mem, 41.0100, 29.0001, 4.0f, 180f, 3)
        assertEquals(2, mem.size)

        // 50 km/sa (13,9 m/s), kuzeye, 110 m geride → uyarı
        val hit = RoadLogic.ahead(mem, 41.0090, 29.0, 0f, 13.9f)
        assertNotNull(hit); assertEquals(111.0, hit!!.second, 5.0)
        // Güneye giderken arkada kalan/karşı şerit: uyarı yok
        assertNull(RoadLogic.ahead(mem, 41.0090, 29.0, 180f, 13.9f))
        // Çok uzakta: henüz yok
        assertNull(RoadLogic.ahead(mem, 41.0050, 29.0, 0f, 13.9f))
        // Tek hafif darbe güvenilir değil
        assertNull(RoadLogic.ahead(listOf(RoadBump(41.01, 29.0, 4f, 1, 0, 0f)), 41.0092, 29.0, 0f, 13.9f))
    }

    @Test
    fun copilotStatsSurviveJson() {
        val t = TripRecord(startedAt = 1, endedAt = 2, distanceMeters = 5000.0, durationMs = 1, maxSpeedMs = 1f, points = emptyList(),
            copilot = CopilotStats(bumps = 7, hardBumps = 2, roadScore = 64, spills = 3, water = 64, fatigueMax = 41,
                ghostRefId = "r", ghostDeltaMs = -72_000, warnings = 2))
        val back = TripRecord.from(t.toJson())
        assertEquals(t.copilot, back.copilot)
        assertTrue(back.copilot.ghostRecord)
        // Eski kayıtlarda alan yok
        val old = org.json.JSONObject(t.toJson().toString()).apply { remove("cp") }
        assertEquals(CopilotStats(), TripRecord.from(old).copilot)
    }
}
