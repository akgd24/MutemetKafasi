package com.mutemetkafasi.kokpit.ui

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

/**
 * Kokpit tasarım dili: gece sürüşüne uygun, göz almayan grafit zemin,
 * tek bir vurgu rengi ve büyük, sabit genişlikli rakamlar.
 */
object K {
    val bg = Color(0xFF0A0C10)
    val surface = Color(0xFF13161C)
    val surfaceHi = Color(0xFF1B1F27)
    val outline = Color(0xFF262B35)
    val text = Color(0xFFF2F4F7)
    val muted = Color(0xFF8A93A3)
    val faint = Color(0xFF4A5261)

    val numeral = TextStyle(fontWeight = FontWeight.SemiBold, fontFeatureSettings = "tnum", letterSpacing = (-1).sp)
    val label = TextStyle(fontSize = 12.sp, fontWeight = FontWeight.Medium, letterSpacing = 1.4.sp)
}

val LocalAccent = staticCompositionLocalOf { Color(0xFFFFB547) }

@Composable
fun KokpitTheme(accent: Color, content: @Composable () -> Unit) {
    val scheme = darkColorScheme(
        primary = accent,
        onPrimary = K.bg,
        background = K.bg,
        onBackground = K.text,
        surface = K.surface,
        onSurface = K.text,
        surfaceVariant = K.surfaceHi,
        onSurfaceVariant = K.muted,
        outline = K.outline,
    )
    CompositionLocalProvider(LocalAccent provides accent) {
        MaterialTheme(colorScheme = scheme, content = content)
    }
}
