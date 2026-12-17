package com.mutemetkafasi.kokpit.data

import android.content.Context
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.withContext
import org.json.JSONArray
import java.io.File
import java.util.Locale

/** Yol hafızası: tüm yolculuklarda bulunan darbeler, uygulama klasöründe. */
object RoadMemory {
    private val _bumps = MutableStateFlow<List<RoadBump>>(emptyList())
    val bumps: StateFlow<List<RoadBump>> = _bumps.asStateFlow()
    @Volatile private var loaded = false

    private fun file(ctx: Context) = File(ctx.filesDir, "road.json")

    suspend fun load(ctx: Context) = withContext(Dispatchers.IO) {
        if (loaded) return@withContext
        _bumps.value = runCatching {
            val a = JSONArray(file(ctx).readText())
            (0 until a.length() / 6).map {
                RoadBump(a.getDouble(it * 6), a.getDouble(it * 6 + 1), a.getDouble(it * 6 + 2).toFloat(), a.getInt(it * 6 + 3),
                    a.getLong(it * 6 + 4), a.getDouble(it * 6 + 5).toFloat())
            }
        }.getOrDefault(emptyList())
        loaded = true
    }

    fun add(lat: Double, lon: Double, peak: Float, bearing: Float) {
        _bumps.value = RoadLogic.add(_bumps.value, lat, lon, peak, bearing, System.currentTimeMillis())
    }

    suspend fun save(ctx: Context) = withContext(Dispatchers.IO) {
        if (!loaded) return@withContext
        val a = JSONArray()
        _bumps.value.forEach { a.put(it.lat); a.put(it.lon); a.put(it.peak.toDouble()); a.put(it.hits); a.put(it.lastAt); a.put(it.bearing.toDouble()) }
        val tmp = File(ctx.filesDir, "road.json.tmp")
        tmp.writeText(a.toString()); tmp.renameTo(file(ctx))
    }

    suspend fun clear(ctx: Context) { load(ctx); _bumps.value = emptyList(); save(ctx) }
}

/** Ayarlar: Yardımcı Pilot özellikleri. */
data class CopilotPrefs(
    val bumps: Boolean = true,
    val fatigue: Boolean = true,
    val ghost: Boolean = true,
)

/** Ekranda: "−1:12" / "+0:08". */
fun ghostText(ms: Long): String {
    val s = kotlin.math.abs(ms) / 1000
    return (if (ms < 0) "−" else "+") + "%d:%02d".format(Locale.ROOT, s / 60, s % 60)
}

