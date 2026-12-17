package com.mutemetkafasi.kokpit.data

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import kotlin.random.Random

class DriveAnalysisTest {
    @Test
    fun brakingIsCountedAndHardBrakingSeparated() {
        val b = BrakeDetector()
        var t = 0L; var v = 27.8 // 100 km/sa
        val ev = mutableListOf<Pair<Boolean, Double>>()
        fun step(dv: Double) { v = maxOf(0.0, v + dv); t += 1000; b.onSpeed(v, t)?.let { ev += it } }
        repeat(5) { step(0.0) }        // seyir
        repeat(4) { step(-2.0) }       // normal fren (2 m/s², 4 sn)
        repeat(5) { step(0.0) }
        repeat(2) { step(-5.0) }       // ani fren (5 m/s²)
        repeat(3) { step(0.0) }
        repeat(1) { step(-0.8) }       // hafif yavaşlama: fren sayılmaz
        repeat(3) { step(0.0) }
        assertEquals(2, b.count)
        assertEquals(1, b.hardCount)
        assertEquals(listOf(false, true), ev.map { it.first })
        assertEquals(5.0, b.maxDecel, 0.01)
    }

    /** Yaw serisini 20 Hz'de besler; döndürülen manevraları toplar. */
    private fun feed(m: ManeuverDetector, segments: List<Pair<Float, Double>>, speed: Float, t0: Long = 0L): List<ManeuverDetector.Result> {
        val out = mutableListOf<ManeuverDetector.Result>()
        var t = t0
        for ((rate, secs) in segments) {
            repeat((secs * 20).toInt()) { t += 50; m.onYaw(rate, t, speed)?.let { out += it } }
        }
        return out
    }

    @Test
    fun turnDetected() {
        val r = feed(ManeuverDetector(), listOf(0f to 1.0, 15f to 6.0, 0f to 2.0), speed = 25f)
        assertEquals(1, r.size)
        val turn = r[0] as ManeuverDetector.Result.Turn
        assertTrue(turn.left)
        assertEquals(90f, turn.degrees, 3f)
    }

    @Test
    fun laneChangeDetectedOnlyAtSpeed() {
        val s = listOf(0f to 1.0, 6f to 1.2, -6f to 1.2, 0f to 2.0)
        val fast = feed(ManeuverDetector(), s, speed = 90f)
        assertEquals(1, fast.size)
        assertTrue(fast[0] is ManeuverDetector.Result.LaneChange && (fast[0] as ManeuverDetector.Result.LaneChange).left)
        assertTrue(feed(ManeuverDetector(), s, speed = 25f).isEmpty())
        // Tek yöne hafif kavis (eşi yok): şerit değiştirme değildir
        assertTrue(feed(ManeuverDetector(), listOf(0f to 1.0, 4f to 2.0, 0f to 6.0), speed = 90f).isEmpty())
    }

    @Test
    fun signalTicksRecognisedButNoiseIsNot() {
        val rnd = Random(1)
        val d = SignalDetector()
        var active = false
        for (i in 0 until 400) { // 4 sn, 10 ms çerçeve; 400 ms'de bir tık
            val t = i * 10L
            val e = if (t % 400 == 0L && t > 0) 2e-3 else 1e-6 * (1 + rnd.nextDouble())
            active = d.onFrame(e, t) || active
        }
        assertTrue(active)

        val noise = SignalDetector()
        var falseAlarm = false
        var next = 300L
        for (i in 0 until 600) {
            val t = i * 10L
            val click = t >= next
            if (click) next = t + 150 + rnd.nextLong(900) // düzensiz aralıklar
            falseAlarm = noise.onFrame(if (click) 2e-3 else 1e-6 * (1 + rnd.nextDouble()), t) || falseAlarm
        }
        assertFalse(falseAlarm)
    }

    @Test
    fun analysisSurvivesJsonAndAffectsScore() {
        val a = DriveStats(brakeCount = 12, hardBrakes = 1, brakeTimeMs = 40_000, maxDecel = 4.1f, turnsLeft = 3, turnsRight = 4,
            laneChanges = 5, signalDetection = true, signaledManeuvers = 9, unsignaledManeuvers = 3)
        val ev = listOf(DriveEvent(DriveEvent.Type.LANE_LEFT, 1000, 41.0, 29.0, false), DriveEvent(DriveEvent.Type.HARD_BRAKE, 2000, 41.1, 29.1, value = 4.1f))
        val t = TripRecord(startedAt = 0, endedAt = 1, distanceMeters = 20_000.0, durationMs = 1_200_000, maxSpeedMs = 30f, points = emptyList(), analysis = a, events = ev)
        val back = TripRecord.from(t.toJson())
        assertEquals(a, back.analysis)
        assertEquals(ev, back.events)
        assertEquals(75, a.signalRate)
        assertEquals(100 - 3 * 3 / 2, t.copy(analysis = a).score) // 3 sinyalsiz manevra, 20 km
    }
}
