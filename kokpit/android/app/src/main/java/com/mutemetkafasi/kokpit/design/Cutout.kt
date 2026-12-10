package com.mutemetkafasi.kokpit.design

import android.content.Context
import android.graphics.Bitmap
import android.graphics.ImageDecoder
import android.net.Uri
import android.os.Build
import android.provider.MediaStore
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.segmentation.subject.SubjectSegmentation
import com.google.mlkit.vision.segmentation.subject.SubjectSegmenterOptions
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import java.io.File
import kotlin.coroutines.resume

/**
 * Araç fotoğrafının arka planını cihaz üzerinde siler (ML Kit konu ayırma; fotoğraf hiçbir yere gönderilmez).
 * Model ilk kullanımda Google Play Hizmetleri üzerinden bir kez iner. Başarısız olursa fotoğraf olduğu gibi kullanılır.
 */
object Cutout {
    data class Result(val bitmap: Bitmap, val cutOut: Boolean)

    suspend fun fromUri(context: Context, uri: Uri): Result? = withContext(Dispatchers.IO) {
        val src = load(context, uri) ?: return@withContext null
        val fg = segment(src)
        if (fg != null) Result(trim(fg), true) else Result(src, false)
    }

    private fun load(context: Context, uri: Uri): Bitmap? = runCatching {
        val bmp = if (Build.VERSION.SDK_INT >= 28) {
            ImageDecoder.decodeBitmap(ImageDecoder.createSource(context.contentResolver, uri)) { d, info, _ ->
                d.allocator = ImageDecoder.ALLOCATOR_SOFTWARE
                val longSide = maxOf(info.size.width, info.size.height)
                if (longSide > 1600) d.setTargetSampleSize(longSide / 1600 + 1)
            }
        } else @Suppress("DEPRECATION") MediaStore.Images.Media.getBitmap(context.contentResolver, uri)
        bmp.copy(Bitmap.Config.ARGB_8888, false)
    }.getOrNull()

    private suspend fun segment(bmp: Bitmap): Bitmap? = runCatching {
        val client = SubjectSegmentation.getClient(
            SubjectSegmenterOptions.Builder().enableForegroundBitmap().build()
        )
        suspendCancellableCoroutine<Bitmap?> { cont ->
            client.process(InputImage.fromBitmap(bmp, 0))
                .addOnSuccessListener { cont.resume(it.foregroundBitmap) }
                .addOnFailureListener { cont.resume(null) }
        }.also { client.close() }
    }.getOrNull()

    /** Saydam kenarları kırpar; araç tuvale tam otursun. */
    fun trim(b: Bitmap): Bitmap {
        val w = b.width; val h = b.height
        val px = IntArray(w * h); b.getPixels(px, 0, w, 0, 0, w, h)
        var l = w; var t = h; var r = -1; var bt = -1
        for (y in 0 until h) for (x in 0 until w) if ((px[y * w + x] ushr 24) > 24) {
            if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > bt) bt = y
        }
        if (r < l || bt < t) return b
        return Bitmap.createBitmap(b, l, t, r - l + 1, bt - t + 1)
    }

    suspend fun savePng(bmp: Bitmap, file: File) = withContext(Dispatchers.IO) {
        file.outputStream().use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }
        WidgetRenderer.invalidate(file.path)
    }
}
