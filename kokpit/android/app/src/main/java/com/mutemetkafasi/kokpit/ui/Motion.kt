package com.mutemetkafasi.kokpit.ui

import android.provider.Settings
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.tween
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.platform.LocalContext

/** Sistemde "Animasyonları kaldır" açıksa hareketli içerik oynatılmaz. */
@Composable
fun rememberMotionEnabled(): Boolean {
    val ctx = LocalContext.current
    return remember {
        runCatching {
            Settings.Global.getFloat(ctx.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) != 0f
        }.getOrDefault(true)
    }
}

/**
 * Kontak animasyonu: araçlarda motor çalışınca ibrelerin bir kez sonuna kadar
 * gidip dönmesi gibi, göstergeler uygulama açılışında 0 → 1 → 0 süpürülür.
 * Dönen değer 0..1 arasıdır; gösterge kendi değeriyle büyük olanı çizer.
 */
@Composable
fun rememberIgnitionSweep(): Float {
    val motion = rememberMotionEnabled()
    val sweep = remember { Animatable(0f) }
    LaunchedEffect(Unit) {
        if (!motion || IgnitionState.done) return@LaunchedEffect
        IgnitionState.done = true
        sweep.animateTo(1f, tween(700, delayMillis = 250, easing = FastOutSlowInEasing))
        sweep.animateTo(0f, tween(800, easing = FastOutSlowInEasing))
    }
    return sweep.value
}

/** Süpürme süreç başına bir kez oynar; ekran döndürmede tekrarlamaz. */
internal object IgnitionState { var done = false }
