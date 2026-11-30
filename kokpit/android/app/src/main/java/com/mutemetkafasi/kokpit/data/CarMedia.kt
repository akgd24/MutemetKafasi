package com.mutemetkafasi.kokpit.data

import android.content.Context
import android.net.Uri
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File

/**
 * "Aracım" kartındaki fotoğraf/GIF/video. Seçilen dosya uygulamanın kendi klasörüne
 * kopyalanır; böylece galeriden silinse bile kart çalışmaya devam eder ve izin gerekmez.
 */
object CarMedia {
    enum class Kind { IMAGE, VIDEO }
    data class Media(val file: File, val kind: Kind)

    private const val MAX_BYTES = 60L * 1024 * 1024 // 60 MB

    private fun dir(context: Context) = File(context.filesDir, "car_media").apply { mkdirs() }

    fun current(context: Context): Media? = dir(context).listFiles()?.firstOrNull()?.let {
        Media(it, if (it.name.startsWith("video")) Kind.VIDEO else Kind.IMAGE)
    }

    /** Seçilen içeriği kopyalar. Çok büyükse veya okunamazsa false döner. */
    suspend fun save(context: Context, uri: Uri): Boolean = withContext(Dispatchers.IO) {
        val cr = context.contentResolver
        val mime = cr.getType(uri).orEmpty()
        val kind = if (mime.startsWith("video/")) "video" else "image"
        val tmp = File(dir(context), ".incoming")
        val ok = runCatching {
            cr.openInputStream(uri)?.use { input ->
                tmp.outputStream().use { out ->
                    val buf = ByteArray(64 * 1024)
                    var total = 0L
                    while (true) {
                        val n = input.read(buf)
                        if (n < 0) break
                        total += n
                        if (total > MAX_BYTES) return@runCatching false
                        out.write(buf, 0, n)
                    }
                }
                true
            } ?: false
        }.getOrDefault(false)
        if (!ok) { tmp.delete(); return@withContext false }
        dir(context).listFiles()?.filter { it != tmp }?.forEach { it.delete() }
        tmp.renameTo(File(dir(context), "$kind-${System.currentTimeMillis()}"))
    }

    fun clear(context: Context) {
        dir(context).listFiles()?.forEach { it.delete() }
    }
}
