package com.mutemetkafasi.kokpit.ui

import android.graphics.Matrix
import android.net.Uri
import android.view.TextureView
import androidx.annotation.OptIn
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.media3.common.C
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import androidx.media3.common.VideoSize
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer

/**
 * Sessiz, kesintisiz döngüde oynayan video. TextureView kullanır; böylece köşe yuvarlama,
 * saydamlık ve üstüne çizim sorunsuz çalışır. Uygulama arka plandayken duraklar.
 *
 * @param playing false ise ilk kare durağan gösterilir (ör. sistemde animasyonlar kapalıysa).
 */
@OptIn(UnstableApi::class)
@Composable
fun VideoLoop(uri: Uri, modifier: Modifier = Modifier, playing: Boolean = true) {
    val context = LocalContext.current
    val lifecycle = LocalLifecycleOwner.current.lifecycle
    var videoSize by remember { mutableStateOf(VideoSize.UNKNOWN) }

    val player = remember(uri) {
        ExoPlayer.Builder(context).build().apply {
            setMediaItem(MediaItem.fromUri(uri))
            repeatMode = Player.REPEAT_MODE_ONE
            volume = 0f
            // Müzik çalan uygulamaların ses odağını almaz.
            setAudioAttributes(androidx.media3.common.AudioAttributes.DEFAULT, false)
            videoScalingMode = C.VIDEO_SCALING_MODE_SCALE_TO_FIT_WITH_CROPPING
            addListener(object : Player.Listener {
                override fun onVideoSizeChanged(size: VideoSize) { videoSize = size }
            })
            prepare()
        }
    }

    DisposableEffect(player, lifecycle, playing) {
        player.playWhenReady = playing && lifecycle.currentState.isAtLeast(Lifecycle.State.RESUMED)
        val obs = LifecycleEventObserver { _, e ->
            when (e) {
                Lifecycle.Event.ON_RESUME -> player.playWhenReady = playing
                Lifecycle.Event.ON_PAUSE -> player.playWhenReady = false
                else -> Unit
            }
        }
        lifecycle.addObserver(obs)
        onDispose { lifecycle.removeObserver(obs) }
    }
    DisposableEffect(player) { onDispose { player.release() } }

    AndroidView(
        factory = { TextureView(it).also { tv -> player.setVideoTextureView(tv) } },
        modifier = modifier.graphicsLayer { clip = true },
        update = { tv -> centerCrop(tv, videoSize) },
    )
}

/** TextureView'da "center crop": videoyu en-boy oranını bozmadan alanı dolduracak kadar büyütür. */
private fun centerCrop(tv: TextureView, size: VideoSize) {
    if (size.width == 0 || size.height == 0) return
    val apply = {
        val vw = tv.width.toFloat(); val vh = tv.height.toFloat()
        if (vw > 0 && vh > 0) {
            val videoRatio = size.width * size.pixelWidthHeightRatio / size.height
            val viewRatio = vw / vh
            val m = Matrix()
            if (videoRatio > viewRatio) m.setScale(videoRatio / viewRatio, 1f, vw / 2, vh / 2)
            else m.setScale(1f, viewRatio / videoRatio, vw / 2, vh / 2)
            tv.setTransform(m)
        }
    }
    if (tv.width > 0) apply() else tv.post { apply() }
    tv.addOnLayoutChangeListener { _, _, _, _, _, _, _, _, _ -> apply() }
}
