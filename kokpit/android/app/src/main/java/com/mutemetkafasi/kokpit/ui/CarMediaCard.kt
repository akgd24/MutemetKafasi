package com.mutemetkafasi.kokpit.ui

import android.graphics.BitmapFactory
import android.graphics.ImageDecoder
import android.graphics.drawable.AnimatedImageDrawable
import android.graphics.drawable.BitmapDrawable
import android.graphics.drawable.Drawable
import android.os.Build
import android.widget.ImageView
import android.widget.VideoView
import android.widget.Toast
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.key
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import com.mutemetkafasi.kokpit.R
import com.mutemetkafasi.kokpit.data.CarMedia
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File

/**
 * "Aracım" kartı: kullanıcının seçtiği fotoğraf, GIF/hareketli WebP ya da kısa video
 * kartın içinde sessiz ve döngüde oynar. Galeri seçici (Photo Picker) izin istemez.
 */
@Composable
fun CarMediaCard() {
    val ctx = LocalContext.current
    val scope = rememberCoroutineScope()
    val motion = rememberMotionEnabled()
    var version by remember { mutableIntStateOf(0) }
    var busy by remember { mutableStateOf(false) }
    val media = remember(version) { CarMedia.current(ctx) }
    val tooBig = stringResource(R.string.media_too_big)

    val picker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri == null) return@rememberLauncherForActivityResult
        busy = true
        scope.launch {
            if (!CarMedia.save(ctx, uri)) Toast.makeText(ctx, tooBig, Toast.LENGTH_LONG).show()
            busy = false
            version++
        }
    }
    val pick = { picker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageAndVideo)) }

    Box(
        Modifier.fillMaxWidth().aspectRatio(16f / 10f).clip(RoundedCornerShape(28.dp))
            .background(K.surface).border(1.dp, K.outline, RoundedCornerShape(28.dp)),
    ) {
        when {
            busy -> CircularProgressIndicator(Modifier.align(Alignment.Center), color = LocalAccent.current)
            media == null -> EmptyMedia(onPick = pick)
            else -> {
                key(media.file.path) {
                    if (media.kind == CarMedia.Kind.VIDEO) LoopingVideo(media.file, motion)
                    else AnimatedImage(media.file, motion)
                }
                // Alt kenarda okunabilirlik için yumuşak karartma ve başlık
                Box(
                    Modifier.fillMaxWidth().height(96.dp).align(Alignment.BottomCenter)
                        .background(Brush.verticalGradient(listOf(Color.Transparent, K.bg.copy(alpha = 0.85f)))),
                )
                Row(
                    Modifier.align(Alignment.BottomStart).fillMaxWidth().padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        stringResource(R.string.media_title).uppercase(), style = K.label, color = K.text,
                        modifier = Modifier.weight(1f),
                    )
                    MediaButton(R.string.media_change, onClick = pick)
                    Spacer(Modifier.width(8.dp))
                    MediaButton(R.string.media_remove) { CarMedia.clear(ctx); version++ }
                }
            }
        }
    }
}

@Composable
private fun MediaButton(label: Int, onClick: () -> Unit) {
    Text(
        stringResource(label), fontSize = 13.sp, fontWeight = FontWeight.SemiBold, color = K.text,
        modifier = Modifier.clip(RoundedCornerShape(12.dp)).background(K.bg.copy(alpha = 0.6f))
            .border(1.dp, K.outline, RoundedCornerShape(12.dp)).clickable(onClick = onClick)
            .padding(horizontal = 12.dp, vertical = 7.dp),
    )
}

/** Boş durum: yavaşça "nefes alan" vurgu halkası ve ekleme çağrısı. */
@Composable
private fun EmptyMedia(onPick: () -> Unit) {
    val accent = LocalAccent.current
    val motion = rememberMotionEnabled()
    val pulse by rememberInfiniteTransition(label = "pulse").animateFloat(
        initialValue = 0.10f, targetValue = if (motion) 0.28f else 0.10f,
        animationSpec = infiniteRepeatable(tween(1600), RepeatMode.Reverse), label = "a",
    )
    Column(
        Modifier.fillMaxSize().clickable(onClick = onPick).padding(20.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Box(
            Modifier.size(64.dp).clip(CircleShape).background(accent.copy(alpha = pulse)),
            contentAlignment = Alignment.Center,
        ) { Icon(painterResource(R.drawable.ic_photo), null, tint = accent, modifier = Modifier.size(28.dp)) }
        Spacer(Modifier.height(14.dp))
        Text(stringResource(R.string.media_empty_title), fontSize = 17.sp, fontWeight = FontWeight.SemiBold, color = K.text)
        Spacer(Modifier.height(4.dp))
        Text(stringResource(R.string.media_empty_body), fontSize = 13.sp, color = K.muted)
    }
}

/** GIF / hareketli WebP / HEIF dizisi: Android 9+ AnimatedImageDrawable ile, eskilerde ilk kare. */
@Composable
private fun AnimatedImage(file: File, motion: Boolean) {
    val drawable by produceState<Drawable?>(null, file) {
        value = withContext(Dispatchers.IO) { decode(file) }
    }
    AndroidView(
        factory = { ImageView(it).apply { scaleType = ImageView.ScaleType.CENTER_CROP } },
        modifier = Modifier.fillMaxSize(),
        update = { view ->
            view.setImageDrawable(drawable)
            setAnimating(drawable, motion)
        },
        onRelease = { setAnimating(it.drawable, false) },
    )
}

/** AnimatedImageDrawable yalnızca Android 9+ cihazlarda var. */
private fun setAnimating(d: Drawable?, on: Boolean) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) return
    (d as? AnimatedImageDrawable)?.let { if (on) it.start() else it.stop() }
}

internal fun decode(file: File): Drawable? = runCatching {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
        ImageDecoder.decodeDrawable(ImageDecoder.createSource(file)) { decoder, info, _ ->
            // Bellek için genişliği en fazla ~1280 px'e indir.
            val w = info.size.width
            if (w > 1280) decoder.setTargetSampleSize(w / 1280 + if (w % 1280 > 0) 1 else 0)
        }
    } else {
        val opts = BitmapFactory.Options().apply { inSampleSize = 2 }
        BitmapDrawable(null, BitmapFactory.decodeFile(file.path, opts))
    }
}.getOrNull()

/** Kısa video: sessiz, döngüde. */
@Composable
private fun LoopingVideo(file: File, motion: Boolean) {
    AndroidView(
        factory = { c ->
            VideoView(c).apply {
                setOnPreparedListener { mp ->
                    mp.isLooping = true
                    mp.setVolume(0f, 0f)
                    mp.setVideoScalingMode(android.media.MediaPlayer.VIDEO_SCALING_MODE_SCALE_TO_FIT_WITH_CROPPING)
                    if (motion) start() else seekTo(1)
                }
                setVideoPath(file.path)
            }
        },
        modifier = Modifier.fillMaxSize(),
        onRelease = { it.stopPlayback() },
    )
}
