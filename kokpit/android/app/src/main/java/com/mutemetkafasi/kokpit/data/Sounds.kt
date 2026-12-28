package com.mutemetkafasi.kokpit.data

import android.content.Context
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.speech.tts.TextToSpeech
import com.mutemetkafasi.kokpit.R
import java.io.File
import java.util.Locale

/** Kokpit için sentezlenmiş, telifsiz sesler. */
enum class BuiltinSound(val id: String, val rawRes: Int, val labelRes: Int) {
    IGNITION("ignition", R.raw.snd_ignition, R.string.snd_ignition),
    CHIME("chime", R.raw.snd_chime, R.string.snd_chime),
    WARP("warp", R.raw.snd_warp, R.string.snd_warp),
    COCKPIT("cockpit", R.raw.snd_cockpit, R.string.snd_cockpit),
    ARCADE("arcade", R.raw.snd_arcade, R.string.snd_arcade),
    GOODBYE("goodbye", R.raw.snd_goodbye, R.string.snd_goodbye);

    companion object { fun of(id: String) = entries.firstOrNull { it.id == id } }
}

/** Ses seçimlerini çalar. Medya kanalından çaldığı için araç bağlıysa araç hoparlöründen duyulur. */
object SoundPlayer {
    private var player: MediaPlayer? = null
    private var tts: TextToSpeech? = null

    private val attrs = AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_MEDIA)
        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
        .build()

    /** Ses çalınamazsa (bozuk/silinmiş dosya, meşgul ses kanalı) sessizce geçer; uygulama çökmez. */
    fun play(context: Context, choice: SoundChoice) {
        runCatching { playUnsafe(context, choice) }
    }

    private fun playUnsafe(context: Context, choice: SoundChoice) {
        stop()
        val app = context.applicationContext
        when (choice) {
            SoundChoice.None -> Unit
            is SoundChoice.Builtin -> BuiltinSound.of(choice.id)?.let { s ->
                val fd = app.resources.openRawResourceFd(s.rawRes) ?: return
                start(MediaPlayer().apply { setDataSource(fd.fileDescriptor, fd.startOffset, fd.length); fd.close() })
            }
            is SoundChoice.Custom -> if (File(choice.path).exists()) start(MediaPlayer().apply { setDataSource(choice.path) })
            is SoundChoice.Speech -> speak(app, choice.text)
        }
    }

    private fun start(mp: MediaPlayer) {
        player = mp.apply {
            setAudioAttributes(attrs)
            setOnCompletionListener { it.release(); if (player === it) player = null }
            setOnPreparedListener { it.start() }
            prepareAsync()
        }
    }

    private fun speak(context: Context, text: String) {
        if (text.isBlank()) return
        var engine: TextToSpeech? = null
        engine = TextToSpeech(context) { status ->
            val e = engine ?: return@TextToSpeech
            if (status != TextToSpeech.SUCCESS) return@TextToSpeech
            val tr = Locale.forLanguageTag("tr-TR")
            if (e.isLanguageAvailable(tr) >= TextToSpeech.LANG_AVAILABLE) e.language = tr
            e.setAudioAttributes(attrs)
            e.speak(text, TextToSpeech.QUEUE_FLUSH, null, "kokpit-greeting")
        }
        tts?.shutdown()
        tts = engine
    }

    fun stop() {
        runCatching { player?.stop(); player?.release() }
        player = null
        tts?.stop()
    }

    /** Kullanıcının seçtiği ses dosyasını uygulama klasörüne kopyalar. */
    suspend fun importCustom(context: Context, uri: android.net.Uri, name: String): SoundChoice.Custom? =
        kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
            val dir = File(context.filesDir, "sounds").apply { mkdirs() }
            val f = File(dir, "custom-${System.currentTimeMillis()}")
            runCatching {
                context.contentResolver.openInputStream(uri)?.use { i -> f.outputStream().use { i.copyTo(it) } }
                if (f.length() in 1..(5L * 1024 * 1024)) SoundChoice.Custom(f.path, name) else { f.delete(); null }
            }.getOrNull()
        }
}
