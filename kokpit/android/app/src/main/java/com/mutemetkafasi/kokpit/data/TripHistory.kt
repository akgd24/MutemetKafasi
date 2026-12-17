package com.mutemetkafasi.kokpit.data

import android.content.Context
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.UUID
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

/** Rotadaki bir nokta: konum, o andaki hız (m/s) ve yolculuğun başından geçen süre (ms). */
data class RoutePoint(val lat: Double, val lon: Double, val speedMs: Float, val tMs: Long)

/** Tamamlanmış bir yolculuk. */
data class TripRecord(
    val id: String = UUID.randomUUID().toString(),
    val startedAt: Long,
    val endedAt: Long,
    val distanceMeters: Double,
    val durationMs: Long,
    val maxSpeedMs: Float,
    val points: List<RoutePoint>,
    /** Ani hızlanma / ani fren sayısı (GPS hız değişiminden). */
    val harshAccel: Int = 0,
    val harshBrake: Int = 0,
    /** Hız uyarısı eşiğinin üstünde geçen süre (sn). */
    val overSpeedSec: Int = 0,
    val carName: String? = null,
    /** Fren, manevra ve sinyal analizi. */
    val analysis: DriveStats = DriveStats(),
    /** Rotada işaretlenen olaylar (frenler, dönüşler, şerit değiştirmeler). */
    val events: List<DriveEvent> = emptyList(),
    /** Varılan yer: navigasyon hedefi ya da durulan yerin adı. */
    val dest: String? = null,
    /** Yardımcı Pilot: yol, bardak, yorgunluk ve hayalet sonuçları. */
    val copilot: CopilotStats = CopilotStats(),
) {
    val avgSpeedMs: Double get() = if (durationMs > 0) distanceMeters / (durationMs / 1000.0) else 0.0

    /**
     * 0–100 sürüş skoru. Ani olaylar 10 km başına normalize edilir (kısa yolculuklar haksız cezalanmasın),
     * hız sınırı aşımı süreye oranla düşer.
     */
    val score: Int get() {
        val per10km = 10.0 / max(distanceMeters / 1000.0, 2.0)
        val events = (harshAccel * 4 + harshBrake * 6) * per10km
        val speeding = if (durationMs > 0) overSpeedSec * 1000.0 / durationMs * 60 else 0.0
        // Sinyal algılama açıksa sinyalsiz her manevra 3 puan (10 km'ye göre)
        val unsignaled = if (analysis.signalDetection) analysis.unsignaledManeuvers * 3 * per10km else 0.0
        return (100 - events - speeding - unsignaled).coerceIn(0.0, 100.0).roundToInt()
    }

    fun toJson(): JSONObject = JSONObject().apply {
        put("id", id); put("s", startedAt); put("e", endedAt); put("d", distanceMeters); put("dur", durationMs)
        put("max", maxSpeedMs.toDouble()); put("ha", harshAccel); put("hb", harshBrake); put("os", overSpeedSec)
        putOpt("car", carName)
        putOpt("dst", dest)
        if (copilot != CopilotStats()) put("cp", JSONObject().apply {
            val c = copilot
            put("b", c.bumps); put("hb", c.hardBumps); put("rs", c.roadScore); put("sp", c.spills); put("w", c.water)
            put("f", c.fatigueMax); putOpt("gr", c.ghostRefId); c.ghostDeltaMs?.let { put("gd", it) }; put("wn", c.warnings)
        })
        put("an", JSONObject().apply {
            val a = analysis
            put("bc", a.brakeCount); put("hb", a.hardBrakes); put("bt", a.brakeTimeMs); put("md", a.maxDecel.toDouble())
            put("tl", a.turnsLeft); put("tr", a.turnsRight); put("lc", a.laneChanges)
            put("sd", a.signalDetection); put("sm", a.signaledManeuvers); put("um", a.unsignaledManeuvers)
        })
        put("ev", JSONArray().apply {
            events.forEach { e ->
                put(JSONObject().put("y", e.type.ordinal).put("t", e.tMs).put("a", e.lat).put("o", e.lon).put("v", e.value.toDouble())
                    .apply { e.signaled?.let { put("s", it) } })
            }
        })
        // Yer kazanmak için noktalar düz dizi: lat, lon, hız, zaman, lat, …
        put("p", JSONArray().apply {
            points.forEach { put(it.lat); put(it.lon); put(it.speedMs.toDouble()); put(it.tMs) }
        })
    }

    companion object {
        fun from(o: JSONObject): TripRecord {
            val p = o.getJSONArray("p")
            val pts = (0 until p.length() / 4).map {
                RoutePoint(p.getDouble(it * 4), p.getDouble(it * 4 + 1), p.getDouble(it * 4 + 2).toFloat(), p.getLong(it * 4 + 3))
            }
            return TripRecord(
                o.getString("id"), o.getLong("s"), o.getLong("e"), o.getDouble("d"), o.getLong("dur"),
                o.getDouble("max").toFloat(), pts, o.optInt("ha"), o.optInt("hb"), o.optInt("os"),
                o.optString("car").ifBlank { null },
                o.optJSONObject("an")?.let { a ->
                    DriveStats(
                        a.optInt("bc"), a.optInt("hb"), a.optLong("bt"), a.optDouble("md", 0.0).toFloat(),
                        a.optInt("tl"), a.optInt("tr"), a.optInt("lc"), a.optBoolean("sd"), a.optInt("sm"), a.optInt("um"),
                    )
                } ?: DriveStats(),
                o.optJSONArray("ev")?.let { arr ->
                    (0 until arr.length()).mapNotNull { i ->
                        runCatching {
                            val e = arr.getJSONObject(i)
                            DriveEvent(DriveEvent.Type.entries[e.getInt("y")], e.getLong("t"), e.getDouble("a"), e.getDouble("o"),
                                if (e.has("s")) e.getBoolean("s") else null, e.optDouble("v", 0.0).toFloat())
                        }.getOrNull()
                    }
                } ?: emptyList(),
                o.optString("dst").ifBlank { null },
                o.optJSONObject("cp")?.let { c ->
                    CopilotStats(
                        c.optInt("b"), c.optInt("hb"), c.optInt("rs", -1), c.optInt("sp"), c.optInt("w", 100), c.optInt("f"),
                        c.optString("gr").ifBlank { null }, if (c.has("gd")) c.getLong("gd") else null, c.optInt("wn"),
                    )
                } ?: CopilotStats(),
            )
        }
    }
}

/** Son 100 yolculuk, uygulama klasöründe tek bir JSON dosyasında. */
object TripHistory {
    private const val MAX = 100
    private val _trips = MutableStateFlow<List<TripRecord>>(emptyList())
    val trips: StateFlow<List<TripRecord>> = _trips.asStateFlow()
    @Volatile private var loaded = false

    private fun file(ctx: Context) = File(ctx.filesDir, "trips.json")

    suspend fun load(ctx: Context) = withContext(Dispatchers.IO) {
        if (loaded) return@withContext
        _trips.value = runCatching {
            val arr = JSONArray(file(ctx).readText())
            (0 until arr.length()).mapNotNull { runCatching { TripRecord.from(arr.getJSONObject(it)) }.getOrNull() }
        }.getOrDefault(emptyList())
        loaded = true
    }

    suspend fun add(ctx: Context, t: TripRecord) { load(ctx); save(ctx, (listOf(t) + _trips.value).take(MAX)) }
    suspend fun delete(ctx: Context, id: String) { load(ctx); save(ctx, _trips.value.filterNot { it.id == id }) }

    private suspend fun save(ctx: Context, list: List<TripRecord>) = withContext(Dispatchers.IO) {
        _trips.value = list
        val tmp = File(ctx.filesDir, "trips.json.tmp")
        tmp.writeText(JSONArray().apply { list.forEach { put(it.toJson()) } }.toString())
        tmp.renameTo(file(ctx))
    }

    /** Rotayı çizim için en fazla [n] noktaya indirger (eşit aralıklı örnekleme). */
    fun simplify(points: List<RoutePoint>, n: Int = 400): List<RoutePoint> {
        if (points.size <= n) return points
        val step = points.size.toDouble() / n
        return (0 until n).map { points[min(points.size - 1, (it * step).toInt())] } + points.last()
    }
}
