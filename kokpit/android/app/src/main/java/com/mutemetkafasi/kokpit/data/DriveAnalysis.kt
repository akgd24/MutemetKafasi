package com.mutemetkafasi.kokpit.data

import kotlin.math.abs
import kotlin.math.max
import kotlin.math.sqrt

/**
 * Sürüş analizinin saf (sensörden bağımsız, test edilebilir) parçaları.
 * Uygulamada [DriveAnalyzer] bunlara GPS, jiroskop ve mikrofon verisini besler.
 */

/** Yolculuk sırasında olan bir olay; rotada işaretlenir. */
data class DriveEvent(val type: Type, val tMs: Long, val lat: Double, val lon: Double, val signaled: Boolean? = null, val value: Float = 0f) {
    /** Sıra JSON'da saklanır: yeni türler yalnızca sona eklenir. */
    enum class Type { BRAKE, HARD_BRAKE, TURN_LEFT, TURN_RIGHT, LANE_LEFT, LANE_RIGHT, BUMP }
    val isManeuver get() = type in setOf(Type.TURN_LEFT, Type.TURN_RIGHT, Type.LANE_LEFT, Type.LANE_RIGHT)
}

/**
 * Frenleme: GPS hızındaki düşüşten. 1,5 m/s² (≈0,15 g) üstü en az 1 sn süren yavaşlama bir fren,
 * 3,5 m/s² (≈0,36 g) üstü ani fren sayılır. Frenleme hız 2 km/sa altına inince ya da yavaşlama bitince kapanır.
 */
class BrakeDetector(
    private val brakeThreshold: Double = 1.5,
    private val hardThreshold: Double = 3.5,
) {
    var count = 0; private set
    var hardCount = 0; private set
    var totalMs = 0L; private set
    /** En sert yavaşlama (m/s²). */
    var maxDecel = 0.0; private set

    private var prev: Pair<Double, Long>? = null
    private var start: Long? = null
    private var peak = 0.0

    /** Bir GPS hız okuması; bir fren bittiğinde olayı döndürür. */
    fun onSpeed(v: Double, tMs: Long): Pair<Boolean, Double>? {
        val p = prev
        prev = v to tMs
        if (p == null) return null
        val dt = (tMs - p.second) / 1000.0
        if (dt <= 0.2 || dt > 4) { start = null; return null }
        val decel = (p.first - v) / dt
        val braking = decel >= brakeThreshold && p.first > 2 / 3.6
        if (braking) {
            if (start == null) { start = p.second; peak = 0.0 }
            peak = max(peak, decel)
            return null
        }
        val s = start ?: return null
        start = null
        val dur = p.second - s + (dt * 1000).toLong()
        if (dur < 1000) return null
        count++; totalMs += dur; maxDecel = max(maxDecel, peak)
        val hard = peak >= hardThreshold
        if (hard) hardCount++
        return hard to peak
    }
}

/**
 * Dönüş ve şerit değiştirme: aracın dikey eksen etrafındaki dönme hızından (yaw, °/sn; + = sola).
 * - Dönüş: tek yöne toplam ≥ 50° dönme.
 * - Şerit değiştirme: ≥ 35 km/sa'da, art arda ters yönde iki küçük dönme (her biri 1,5°–15°),
 *   aralarında en fazla 4 sn ve net yön değişimi küçük ("S" hareketi).
 */
class ManeuverDetector {
    sealed interface Result {
        data class Turn(val left: Boolean, val degrees: Float, val startMs: Long, val endMs: Long) : Result
        data class LaneChange(val left: Boolean, val startMs: Long, val endMs: Long) : Result
    }

    private data class Lobe(val angle: Float, val start: Long, val end: Long)

    private var lobeAngle = 0f
    private var lobeStart = 0L
    private var lobeLast = 0L
    private var inLobe = false
    private var quietSince = 0L
    private var lastLobe: Lobe? = null
    private var lastT = 0L

    /** [yawDegPerSec] dönme hızı, [speedKmh] o anki hız. Bitmiş bir manevra varsa döndürür. */
    fun onYaw(yawDegPerSec: Float, tMs: Long, speedKmh: Float): Result? {
        val dt = if (lastT == 0L) 0f else ((tMs - lastT) / 1000f).coerceIn(0f, 0.2f)
        lastT = tMs
        val active = abs(yawDegPerSec) > 1.2f
        if (active) {
            // Yön değişirse eski lob biter
            if (inLobe && lobeAngle != 0f && kotlin.math.sign(yawDegPerSec) != kotlin.math.sign(lobeAngle) && abs(yawDegPerSec) > 2f) {
                val r = closeLobe(tMs, speedKmh)
                inLobe = true; lobeAngle = yawDegPerSec * dt; lobeStart = tMs; lobeLast = tMs
                return r
            }
            if (!inLobe) { inLobe = true; lobeAngle = 0f; lobeStart = tMs }
            lobeAngle += yawDegPerSec * dt
            lobeLast = tMs
            quietSince = 0L
            return null
        }
        if (inLobe) {
            if (quietSince == 0L) quietSince = tMs
            // 0,6 sn sessizlik lobu kapatır
            if (tMs - quietSince > 600) return closeLobe(tMs, speedKmh)
        }
        // Bekleyen tek lob 4 sn içinde eşini bulamazsa unutulur
        lastLobe?.let { if (tMs - it.end > 4000) lastLobe = null }
        return null
    }

    private fun closeLobe(tMs: Long, speedKmh: Float): Result? {
        inLobe = false; quietSince = 0L
        val lobe = Lobe(lobeAngle, lobeStart, lobeLast)
        lobeAngle = 0f
        val a = abs(lobe.angle)
        if (a >= 50f) { lastLobe = null; return Result.Turn(lobe.angle > 0, a, lobe.start, lobe.end) }
        if (a < 1.5f || a > 15f || speedKmh < 35f) { lastLobe = null; return null }
        val prev = lastLobe
        if (prev != null && kotlin.math.sign(prev.angle) != kotlin.math.sign(lobe.angle) && lobe.start - prev.end <= 4000) {
            val ratio = abs(prev.angle) / a
            lastLobe = null
            if (ratio in 0.35f..2.8f) return Result.LaneChange(prev.angle > 0, prev.start, lobe.end)
            return null
        }
        lastLobe = lobe
        return null
    }
}

/**
 * Sinyal sesi algılayıcı: mikrofondan gelen 10 ms'lik çerçevelerin (yüksek geçirilmiş) enerjisinde
 * ani "tık"ları bulur; son 4 tık aralığının hepsi 0,25–1,1 sn arasında ve sapması %15'ten küçükse
 * sinyal yanıyor kabul edilir. Ses kaydedilmez; yalnızca enerji değerleri işlenir.
 */
class SignalDetector {
    private val onsets = ArrayDeque<Long>()
    private var floor = 1e-6
    private var prevE = 0.0
    private var lastOnset = 0L
    var lastActiveMs = Long.MIN_VALUE / 2; private set

    /** Bir çerçevenin enerjisi (ortalama kare). Sinyal o an etkin mi döndürür. */
    fun onFrame(energy: Double, tMs: Long): Boolean {
        // Arka plan seviyesi: yavaş takip eden taban
        floor = if (energy < floor) 0.9 * floor + 0.1 * energy else 0.995 * floor + 0.005 * energy
        val isOnset = energy > floor * 8 && energy > prevE * 3 && tMs - lastOnset > 120
        prevE = energy
        if (isOnset) {
            lastOnset = tMs
            onsets.addLast(tMs)
            while (onsets.isNotEmpty() && tMs - onsets.first() > 5000) onsets.removeFirst()
            if (regular()) lastActiveMs = tMs
        }
        return tMs - lastActiveMs < 1500
    }

    fun activeAt(tMs: Long, windowBefore: Long = 4000): Boolean = lastActiveMs in (tMs - windowBefore)..(tMs + 1500)

    /** Son 4 aralığın hepsi sinyal aralığında ve birbirine çok yakın mı (düzenli tık-tık)? */
    private fun regular(): Boolean {
        if (onsets.size < 5) return false
        val gaps = onsets.zipWithNext { a, b -> (b - a).toDouble() }.takeLast(4)
        if (gaps.any { it !in 250.0..1100.0 }) return false
        val mean = gaps.average()
        val sd = sqrt(gaps.map { (it - mean) * (it - mean) }.average())
        return sd / mean < 0.15
    }
}

/** Bir yolculuğun analiz özeti (TripRecord'a eklenir). */
data class DriveStats(
    val brakeCount: Int = 0,
    val hardBrakes: Int = 0,
    val brakeTimeMs: Long = 0,
    val maxDecel: Float = 0f,
    val turnsLeft: Int = 0,
    val turnsRight: Int = 0,
    val laneChanges: Int = 0,
    /** Sinyal algılama açık mıydı. Kapalıysa sinyal sayıları anlamsızdır. */
    val signalDetection: Boolean = false,
    val signaledManeuvers: Int = 0,
    val unsignaledManeuvers: Int = 0,
) {
    val maneuvers get() = turnsLeft + turnsRight + laneChanges
    /** Sinyal kullanım oranı (%), algılama kapalıysa null. */
    val signalRate: Int? get() = if (!signalDetection || signaledManeuvers + unsignaledManeuvers == 0) null
        else (signaledManeuvers * 100 / (signaledManeuvers + unsignaledManeuvers))
}
