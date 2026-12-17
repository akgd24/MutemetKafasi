package com.mutemetkafasi.kokpit.data

import android.content.Context
import android.media.AudioAttributes
import android.os.Bundle
import android.os.SystemClock
import android.speech.tts.TextToSpeech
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

/**
 * Sesli Yardımcı Pilot: kısa Türkçe uyarılar. Müzik kısılır (navigasyon sesi gibi), konuşma bitince
 * müzik geri gelir. Aynı türden uyarılar arasında bekleme süresi vardır; sürücüyü boğmaz.
 */
object Voice {
    private var tts: TextToSpeech? = null
    @Volatile private var ready = false
    private var lastSpoken = 0L
    private var app: Context? = null

    fun start(context: Context) {
        if (tts != null) return
        val c = context.applicationContext
        app = c
        var engine: TextToSpeech? = null
        engine = TextToSpeech(c) { status ->
            val e = engine ?: return@TextToSpeech
            if (status != TextToSpeech.SUCCESS) return@TextToSpeech
            val loc = c.resources.configuration.locales[0] ?: Locale.getDefault()
            if (e.isLanguageAvailable(loc) >= TextToSpeech.LANG_AVAILABLE) e.language = loc
            e.setAudioAttributes(
                AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build(),
            )
            ready = true
        }
        tts = engine
    }

    /** @param urgent true: önceki konuşmayı keser ve bekleme süresine bakmaz (ör. çukur uyarısı). */
    fun say(text: String, urgent: Boolean = false) {
        val e = tts ?: return
        if (!ready) return
        val now = SystemClock.elapsedRealtime()
        if (!urgent && now - lastSpoken < 6000) return
        lastSpoken = now
        val params = Bundle().apply { putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, 1f) }
        e.speak(text, if (urgent) TextToSpeech.QUEUE_FLUSH else TextToSpeech.QUEUE_ADD, params, "kokpit-$now")
    }

    fun say(res: Int, vararg args: Any, urgent: Boolean = false) {
        val c = app ?: return
        say(c.getString(res, *args), urgent)
    }

    /** Son cümlenin bitmesi için kısa bir süre tanıyıp kapatır. */
    fun stop(delayMs: Long = 0) {
        val e = tts ?: return
        tts = null; ready = false
        if (delayMs <= 0) { e.stop(); e.shutdown(); return }
        Thread { Thread.sleep(delayMs); runCatching { e.shutdown() } }.apply { isDaemon = true; start() }
    }
}

/** Ayarlar: Yardımcı Pilot özellikleri. */
data class CopilotPrefs(
    val voice: Boolean = true,
    val bumps: Boolean = true,
    val fatigue: Boolean = true,
    val ghost: Boolean = true,
)

/** Süre metni: "1 dk 12 sn" / "48 sn". */
fun spokenDuration(ms: Long, tr: Boolean): String {
    val s = (kotlin.math.abs(ms) / 1000).toInt()
    val m = s / 60; val r = s % 60
    return if (tr) (if (m > 0) "$m dakika " else "") + (if (r > 0 || m == 0) "$r saniye" else "")
    else (if (m > 0) "$m min " else "") + (if (r > 0 || m == 0) "$r s" else "")
}

/** Ekranda: "−1:12" / "+0:08". */
fun ghostText(ms: Long): String {
    val s = kotlin.math.abs(ms) / 1000
    return (if (ms < 0) "−" else "+") + "%d:%02d".format(Locale.ROOT, s / 60, s % 60)
}

