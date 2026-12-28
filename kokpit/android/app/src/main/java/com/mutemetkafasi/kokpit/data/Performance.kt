package com.mutemetkafasi.kokpit.data

import android.content.Context
import android.location.Location
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.UUID

/** Performans testleri. Hızlar km/sa. */
enum class PerfTest(val from: Float, val to: Float, val distance: Double? = null) {
    ZERO_100(0f, 100f),
    MID_80_120(80f, 120f),
    QUARTER_MILE(0f, 0f, 402.336),
    BRAKE_100_0(100f, 0f),
}

enum class PerfPhase { IDLE, WAITING, RUNNING, DONE }

data class PerfResult(
    val id: String = UUID.randomUUID().toString(),
    val test: PerfTest,
    /** Süre (sn). */
    val seconds: Double,
    /** Mesafe (m): 402 m ve fren testinde. */
    val meters: Double? = null,
    /** Bitişteki hız (km/sa): 402 m testinde. */
    val trapKmh: Float? = null,
    val at: Long = System.currentTimeMillis(),
    val carName: String? = null,
) {
    fun toJson(): JSONObject = JSONObject().put("id", id).put("t", test.name).put("s", seconds).put("at", at)
        .putOpt("m", meters).putOpt("trap", trapKmh?.toDouble()).putOpt("car", carName)

    companion object {
        fun from(o: JSONObject) = PerfResult(
            o.getString("id"), PerfTest.valueOf(o.getString("t")), o.getDouble("s"),
            if (o.has("m")) o.getDouble("m") else null, if (o.has("trap")) o.getDouble("trap").toFloat() else null,
            o.getLong("at"), o.optString("car").ifBlank { null },
        )
    }
}

data class PerfState(
    val test: PerfTest = PerfTest.ZERO_100,
    val phase: PerfPhase = PerfPhase.IDLE,
    /** Ölçümün başladığı an (elapsedRealtime, ms). */
    val startedAt: Long = 0L,
    val distance: Double = 0.0,
    val speedKmh: Float = 0f,
    val result: PerfResult? = null,
    /** Kullanıcıya gösterilecek ipucu. */
    val hint: PerfHint = PerfHint.STOP,
)

enum class PerfHint { STOP, GO, REACH_FROM, BRAKE, RUNNING, DONE }

/**
 * GPS okumalarından performans ölçer. Eşik geçiş anları, iki okuma arasında doğrusal
 * aradeğerleme ile bulunur (GPS saniyede bir ölçtüğü için). Kalkış "2 km/sa" geçişinden ölçülür
 * (drag yarışlarındaki "rollout" gibi).
 */
object PerfEngine {
    private const val LAUNCH_KMH = 2f

    private val _state = MutableStateFlow(PerfState())
    val state: StateFlow<PerfState> = _state.asStateFlow()

    private var prev: Location? = null
    private var dist = 0.0

    fun select(test: PerfTest) { _state.value = PerfState(test = test); prev = null }

    fun arm() {
        val t = _state.value.test
        _state.value = PerfState(test = t, phase = PerfPhase.WAITING, hint = when (t) {
            PerfTest.ZERO_100, PerfTest.QUARTER_MILE -> PerfHint.STOP
            PerfTest.MID_80_120 -> PerfHint.REACH_FROM
            PerfTest.BRAKE_100_0 -> PerfHint.REACH_FROM
        })
        prev = null; dist = 0.0
    }

    fun cancel() = select(_state.value.test)

    /** Bir GPS okuması işle; bitince sonucu döndürür. */
    fun onFix(loc: Location, carName: String?): PerfResult? {
        val s = _state.value
        val v = (if (loc.hasSpeed()) loc.speed else 0f) * 3.6f
        val tMs = loc.elapsedRealtimeNanos / 1_000_000
        val p = prev
        prev = loc
        if (s.phase == PerfPhase.IDLE || s.phase == PerfPhase.DONE) { _state.value = s.copy(speedKmh = v); return null }
        if (p == null) {
            _state.value = s.copy(speedKmh = v, hint = waitingHint(s.test, v)); return null
        }
        val v0 = (if (p.hasSpeed()) p.speed else 0f) * 3.6f
        val t0 = p.elapsedRealtimeNanos / 1_000_000
        fun cross(target: Float): Long = if (v == v0) tMs else t0 + ((target - v0) / (v - v0) * (tMs - t0)).toLong()

        when (s.phase) {
            PerfPhase.WAITING -> {
                val startAt: Long? = when (s.test) {
                    PerfTest.ZERO_100, PerfTest.QUARTER_MILE -> if (v0 < LAUNCH_KMH && v >= LAUNCH_KMH) cross(LAUNCH_KMH) else null
                    PerfTest.MID_80_120 -> if (v0 < s.test.from && v >= s.test.from) cross(s.test.from) else null
                    PerfTest.BRAKE_100_0 -> if (v0 > s.test.from && v <= s.test.from) cross(s.test.from) else null
                }
                if (startAt != null) {
                    // Başlangıçtan bu okumaya kadar olan mesafe (orantılı pay)
                    val frac = if (tMs > t0) (tMs - startAt).toDouble() / (tMs - t0) else 0.0
                    dist = p.distanceTo(loc) * frac
                    _state.value = s.copy(phase = PerfPhase.RUNNING, startedAt = startAt, distance = dist, speedKmh = v, hint = PerfHint.RUNNING)
                } else {
                    _state.value = s.copy(speedKmh = v, hint = waitingHint(s.test, v))
                }
            }
            PerfPhase.RUNNING -> {
                val step = p.distanceTo(loc).toDouble()
                var end: Long? = null
                var meters: Double? = null
                var trap: Float? = null
                when (s.test) {
                    PerfTest.ZERO_100, PerfTest.MID_80_120 -> if (v >= s.test.to) end = cross(s.test.to)
                    PerfTest.BRAKE_100_0 -> if (v <= 1f) {
                        end = cross(1f); meters = dist + step * ((end - t0).toDouble() / (tMs - t0).coerceAtLeast(1))
                    }
                    PerfTest.QUARTER_MILE -> {
                        val target = s.test.distance!!
                        if (dist + step >= target) {
                            val f = ((target - dist) / step).coerceIn(0.0, 1.0)
                            end = t0 + ((tMs - t0) * f).toLong(); meters = target; trap = v0 + (v - v0) * f.toFloat()
                        }
                    }
                }
                dist += step
                if (end != null) {
                    val r = PerfResult(test = s.test, seconds = (end - s.startedAt) / 1000.0, meters = meters, trapKmh = trap, carName = carName)
                    _state.value = s.copy(phase = PerfPhase.DONE, result = r, speedKmh = v, distance = dist, hint = PerfHint.DONE)
                    return r
                }
                // Test sırasında yavaşlama/durma: geçersiz say, yeniden bekle
                val aborted = when (s.test) {
                    PerfTest.ZERO_100, PerfTest.QUARTER_MILE -> v < LAUNCH_KMH
                    PerfTest.MID_80_120 -> v < s.test.from - 5
                    PerfTest.BRAKE_100_0 -> v > s.test.from + 5
                }
                _state.value = if (aborted) s.copy(phase = PerfPhase.WAITING, speedKmh = v, hint = waitingHint(s.test, v))
                else s.copy(speedKmh = v, distance = dist)
            }
            else -> Unit
        }
        return null
    }

    private fun waitingHint(t: PerfTest, v: Float) = when (t) {
        PerfTest.ZERO_100, PerfTest.QUARTER_MILE -> if (v < LAUNCH_KMH) PerfHint.GO else PerfHint.STOP
        PerfTest.MID_80_120 -> PerfHint.REACH_FROM
        PerfTest.BRAKE_100_0 -> if (v > 100) PerfHint.BRAKE else PerfHint.REACH_FROM
    }
}

/** Sonuçların kalıcı listesi. */
object PerfHistory {
    private val _results = MutableStateFlow<List<PerfResult>>(emptyList())
    val results: StateFlow<List<PerfResult>> = _results.asStateFlow()
    @Volatile private var loaded = false
    private fun file(ctx: Context) = File(ctx.filesDir, "perf.json")

    suspend fun load(ctx: Context) = withContext(Dispatchers.IO) {
        if (loaded) return@withContext
        _results.value = runCatching {
            val a = JSONArray(file(ctx).readText()); (0 until a.length()).map { PerfResult.from(a.getJSONObject(it)) }
        }.getOrDefault(emptyList())
        loaded = true
    }

    suspend fun add(ctx: Context, r: PerfResult) = withContext(Dispatchers.IO) {
        load(ctx)
        val list = (listOf(r) + _results.value).take(200)
        _results.value = list
        file(ctx).writeText(JSONArray().apply { list.forEach { put(it.toJson()) } }.toString())
    }

    fun best(list: List<PerfResult>, t: PerfTest): PerfResult? = list.filter { it.test == t }.let { l ->
        if (t == PerfTest.BRAKE_100_0) l.minByOrNull { it.meters ?: Double.MAX_VALUE } else l.minByOrNull { it.seconds }
    }
}
