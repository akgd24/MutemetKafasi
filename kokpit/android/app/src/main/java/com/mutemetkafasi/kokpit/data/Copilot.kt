package com.mutemetkafasi.kokpit.data

import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.math.sqrt

/*
 * Yardımcı Pilot: telefonun sensörlerinden çıkarılan, Android'den bağımsız (birim testli) algılayıcılar.
 *  - BumpDetector: dikey darbeler (çukur, bozuk zemin) ve yol pürüzlülüğü
 *  - SpillMeter: "su bardağı" — yatay ivme eşiği aşılınca bardak taşar
 *  - FatigueMonitor: sürüş süresi, günün saati ve direksiyon düzeltme sıklığından yorgunluk tahmini
 *  - GhostRace: aynı rotadaki en iyi yolculuğunla canlı yarış
 */

/** Yolculuk sonunda kaydedilen Yardımcı Pilot özeti. */
data class CopilotStats(
    val bumps: Int = 0,
    val hardBumps: Int = 0,
    /** 0–100: yolun düzgünlüğü (dikey titreşimin RMS'inden). -1: ölçülmedi. */
    val roadScore: Int = -1,
    val spills: Int = 0,
    /** Bardakta kalan su, 0–100. */
    val water: Int = 100,
    val fatigueMax: Int = 0,
    val ghostRefId: String? = null,
    /** Hayalete göre fark (ms): eksi = daha hızlı. null: karşılaştırılamadı. */
    val ghostDeltaMs: Long? = null,
    val warnings: Int = 0,
) {
    val ghostRecord get() = ghostDeltaMs != null && ghostDeltaMs < 0
}

// ───────────────────────────── Yol darbeleri ─────────────────────────────

/**
 * Dikey doğrusal ivme (m/s², yerçekimi çıkarılmış) akışından darbe bulur.
 * Darbe: |a| > [threshold] ile başlar, 150 ms sakinlikle biter; 0,7 sn'den uzun süren "darbe" değildir
 * (rampa, kasis değil yükselti vb.). Telefon elle oynatılıyorsa (jiroskop yüksek) yok sayılır.
 */
class BumpDetector(private val threshold: Double = 3.6, private val hard: Double = 6.5) {
    var count = 0; private set
    var hardCount = 0; private set
    private var sumSq = 0.0
    private var samples = 0L
    private var inEvent = false
    private var startMs = 0L
    private var lastLoudMs = 0L
    private var peak = 0.0
    private var lastEndMs = Long.MIN_VALUE / 2
    private var tainted = false

    /** Yol pürüzlülüğü puanı (0–100); yeterli örnek yoksa -1. */
    val roadScore: Int get() {
        if (samples < 50 * 60) return -1 // en az ~1 dk hareket
        val rms = sqrt(sumSq / samples)
        return (100 - (rms - 0.45) / 1.4 * 100).coerceIn(0.0, 100.0).roundToInt()
    }

    /** @return darbe bittiğinde tepe değeri (m/s²). */
    fun onVertical(a: Double, tMs: Long, speedKmh: Float, gyroRad: Float): Double? {
        if (speedKmh < 20f) { inEvent = false; return null }
        sumSq += min(a * a, 100.0); samples++
        val loud = abs(a) > threshold
        if (!inEvent) {
            if (loud && tMs - lastEndMs > 1000) {
                inEvent = true; startMs = tMs; lastLoudMs = tMs; peak = abs(a); tainted = gyroRad > 1.5f
            }
            return null
        }
        if (gyroRad > 1.5f) tainted = true
        if (abs(a) > 1.5) lastLoudMs = tMs
        peak = max(peak, abs(a))
        if (tMs - lastLoudMs < 150) return null
        inEvent = false
        lastEndMs = tMs
        if (tainted || lastLoudMs - startMs > 700) return null
        count++
        if (peak >= hard) hardCount++
        return peak
    }
}

// ───────────────────────────── Su bardağı ─────────────────────────────

/**
 * Torpidoda dolu bir bardak su varmış gibi: yumuşatılmış yatay ivme 0,3 g'yi aşınca su taşar.
 * Her taşma bardaktan su eksiltir; bardak boşalınca yeniden dolar (oyun gibi).
 */
class SpillMeter(private val limit: Double = 3.0) {
    var spills = 0; private set
    var water = 100; private set
    private var smooth = 0.0
    private var lastSpill = Long.MIN_VALUE / 2
    /** 0–1: suyun ne kadar çalkalandığı (anlık; çizim için). */
    var slosh = 0.0; private set

    fun onHorizontal(a: Double, tMs: Long, speedKmh: Float): Boolean {
        smooth = 0.85 * smooth + 0.15 * a
        slosh = (smooth / limit).coerceIn(0.0, 1.2)
        if (speedKmh < 5f || smooth < limit || tMs - lastSpill < 2000) return false
        lastSpill = tMs
        spills++
        water = (water - 12).let { if (it <= 0) 100 else it }
        return true
    }
}

// ───────────────────────────── Yorgunluk ─────────────────────────────

/**
 * Yorgunluk tahmini (0–100). Tıbbi bir ölçüm değildir; üç bileşen:
 *  - kesintisiz sürüş süresi (150 dk'da 55 puan; 15 dk durmak sıfırlar),
 *  - günün saati (02–06 arası +25, 13–16 ve 00–02 arası +10),
 *  - direksiyon düzeltme sıklığı: yorgun sürücü küçük düzeltmeleri seyrekleştirir. İlk 10 dakikanın
 *    sıklığı temel alınır; son 5 dakika temelin %75'inin altına düşerse 30 puana kadar eklenir.
 */
class FatigueMonitor {
    private var drivingMs = 0L
    private var stoppedMs = 0L
    private var lastT = -1L
    // Direksiyon düzeltmeleri (yön değiştiren sapma hızı tepe noktaları)
    private var lastExtreme = 0f
    private var dir = 0
    private var reversals = 0
    private var minuteMs = 0L
    private val perMinute = ArrayList<Int>()
    var level = 0; private set
    val drivingMinutes get() = (drivingMs / 60_000).toInt()

    /** Her GPS okumasında: süre ve günün saati. */
    fun onTick(tMs: Long, speedKmh: Float, hour: Int): Int {
        val dt = if (lastT < 0) 0 else (tMs - lastT).coerceIn(0, 10_000)
        lastT = tMs
        if (speedKmh > 5f) { drivingMs += dt; stoppedMs = 0 } else {
            stoppedMs += dt
            if (stoppedMs > 15 * 60_000) { drivingMs = 0; perMinute.clear() }
        }
        val time = min(drivingMs / (150.0 * 60_000), 1.0) * 55
        val circ = when (hour) { in 2..5 -> 25.0; 0, 1, 13, 14, 15 -> 10.0; else -> 0.0 }
        level = (time + circ + steering()).coerceIn(0.0, 100.0).roundToInt()
        return level
    }

    /** 20 Hz sapma hızı (°/s). Yalnızca ≥ 50 km/sa'te (düz yol, şerit takibi) sayılır. */
    fun onYaw(rate: Float, dtMs: Long, speedKmh: Float) {
        if (speedKmh < 50f) return
        val d = if (rate > lastExtreme) 1 else if (rate < lastExtreme) -1 else 0
        if (dir == 0) { dir = d; lastExtreme = rate }
        else if (d == dir) lastExtreme = rate
        else if (abs(rate - lastExtreme) >= 0.6f) { reversals++; dir = d; lastExtreme = rate }
        minuteMs += dtMs
        if (minuteMs >= 60_000) { perMinute += reversals; reversals = 0; minuteMs = 0 }
    }

    private fun steering(): Double {
        if (perMinute.size < 15) return 0.0
        val base = perMinute.subList(2, 12).average()
        val now = perMinute.takeLast(5).average()
        if (base < 5) return 0.0
        return ((0.75 - now / base) / 0.35).coerceIn(0.0, 1.0) * 30
    }
}

// ───────────────────────────── Hayalet yarış ─────────────────────────────

data class GhostLive(
    val refId: String,
    val refStartedAt: Long,
    /** Eksi: hayaletin önündesin. */
    val deltaMs: Long,
    val progress: Float,
    val lost: Boolean = false,
)

/** Önceki bir yolculuğun rotası üzerinde canlı zaman farkı. */
class GhostRace(val ref: TripRecord) {
    private val pts = ref.points
    private var idx = 0
    private var offSince = -1L
    var lost = false; private set
    var last: GhostLive? = null; private set

    fun update(lat: Double, lon: Double, elapsedMs: Long): GhostLive? {
        if (lost || pts.size < 2) return null
        var best = -1; var bestD = Double.MAX_VALUE
        for (j in max(0, idx - 5)..min(pts.size - 1, idx + 120)) {
            val d = PlaceLogic.distanceM(lat, lon, pts[j].lat, pts[j].lon)
            if (d < bestD) { bestD = d; best = j }
        }
        if (bestD > 120) {
            if (offSince < 0) offSince = elapsedMs
            if (elapsedMs - offSince > 45_000) lost = true
            return last?.copy(lost = lost)
        }
        offSince = -1
        idx = max(idx, best)
        // Bir sonraki noktaya doğru izdüşüm: zamanı iki nokta arasında aradeğerle
        val a = pts[idx]; val b = pts.getOrNull(idx + 1)
        var t = a.tMs.toDouble()
        if (b != null) {
            val ab = PlaceLogic.distanceM(a.lat, a.lon, b.lat, b.lon)
            if (ab > 1) {
                val ap = PlaceLogic.distanceM(a.lat, a.lon, lat, lon)
                val bp = PlaceLogic.distanceM(b.lat, b.lon, lat, lon)
                val f = ((ap * ap - bp * bp + ab * ab) / (2 * ab * ab)).coerceIn(0.0, 1.0)
                t += f * (b.tMs - a.tMs)
            }
        }
        val g = GhostLive(ref.id, ref.startedAt, elapsedMs - t.toLong(), idx.toFloat() / (pts.size - 1))
        last = g
        return g
    }

    /** Yolculuk aynı yerde bittiyse toplam süre farkı. */
    fun finish(lat: Double, lon: Double, durationMs: Long): Long? {
        if (lost || pts.isEmpty() || idx < pts.size * 0.85) return null
        if (PlaceLogic.distanceM(lat, lon, pts.last().lat, pts.last().lon) > 300) return null
        return durationMs - ref.durationMs
    }

    companion object {
        /**
         * Aynı yerden başlayıp şu anki konumdan geçen önceki yolculuklar arasından, buraya en kısa
         * sürede ulaşmış olanı ("en iyi derece") seçer.
         */
        fun pick(trips: List<TripRecord>, startLat: Double, startLon: Double, lat: Double, lon: Double): TripRecord? =
            trips.asSequence()
                .filter { it.points.size >= 20 }
                .filter { PlaceLogic.distanceM(startLat, startLon, it.points[0].lat, it.points[0].lon) < 300 }
                .mapNotNull { t ->
                    val hit = t.points.withIndex().filter { PlaceLogic.distanceM(lat, lon, it.value.lat, it.value.lon) < 60 }
                        .minByOrNull { it.value.tMs } ?: return@mapNotNull null
                    t to hit.value.tMs
                }
                .minByOrNull { it.second }?.first
    }
}

// ───────────────────────────── Yol hafızası ─────────────────────────────

/** Hafızadaki bir yol darbesi (çukur, bozuk zemin). */
data class RoadBump(
    val lat: Double,
    val lon: Double,
    /** En sert darbe (m/s²). */
    val peak: Float,
    val hits: Int,
    val lastAt: Long,
    /** Geçiş yönü (derece); karşı şeritteki çukur için uyarı verilmez. */
    val bearing: Float,
) {
    /** Tek ve hafif bir darbe tesadüf olabilir: iki kez ya da sert darbe gerekir. */
    val trusted get() = hits >= 2 || peak >= 6.5f
}

object RoadLogic {
    const val MERGE_M = 20.0
    const val MAX = 3000

    fun bearing(lat1: Double, lon1: Double, lat2: Double, lon2: Double): Float {
        val p1 = Math.toRadians(lat1); val p2 = Math.toRadians(lat2); val dl = Math.toRadians(lon2 - lon1)
        val y = sin(dl) * cos(p2); val x = cos(p1) * sin(p2) - sin(p1) * cos(p2) * cos(dl)
        return ((Math.toDegrees(atan2(y, x)) + 360) % 360).toFloat()
    }

    fun angleDiff(a: Float, b: Float): Float { val d = abs(a - b) % 360; return if (d > 180) 360 - d else d }

    fun add(list: List<RoadBump>, lat: Double, lon: Double, peak: Float, bearing: Float, now: Long): List<RoadBump> {
        val i = list.indexOfFirst { PlaceLogic.distanceM(it.lat, it.lon, lat, lon) < MERGE_M && angleDiff(it.bearing, bearing) < 60 }
        if (i < 0) return (list + RoadBump(lat, lon, peak, 1, now, bearing)).takeLast(MAX)
        val o = list[i]
        return list.toMutableList().also {
            it[i] = o.copy(lat = (o.lat * o.hits + lat) / (o.hits + 1), lon = (o.lon * o.hits + lon) / (o.hits + 1),
                peak = max(o.peak, peak), hits = o.hits + 1, lastAt = now)
        }
    }

    /**
     * Önündeki (yön ±25°, kendi şeridinde) en yakın güvenilir darbe ve uzaklığı.
     * Uyarı mesafesi hıza göre: ~10 sn sonra varılacak, en az 80 m.
     */
    fun ahead(list: List<RoadBump>, lat: Double, lon: Double, heading: Float, speedMs: Float, skip: Set<RoadBump> = emptySet()): Pair<RoadBump, Double>? {
        val range = max(80.0, speedMs * 10.0).coerceAtMost(300.0)
        return list.asSequence()
            .filter { it.trusted && it !in skip }
            .map { it to PlaceLogic.distanceM(lat, lon, it.lat, it.lon) }
            .filter { (b, d) -> d in 15.0..range && angleDiff(bearing(lat, lon, b.lat, b.lon), heading) < 25 && angleDiff(b.bearing, heading) < 45 }
            .minByOrNull { it.second }
    }
}
