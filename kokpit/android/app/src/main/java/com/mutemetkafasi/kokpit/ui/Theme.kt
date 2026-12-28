package com.mutemetkafasi.kokpit.ui

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import androidx.core.graphics.ColorUtils

/** Bir görünümün renk takımı. */
data class Palette(
    val bg: Color, val surface: Color, val surfaceHi: Color, val outline: Color,
    val text: Color, val muted: Color, val faint: Color, val isNight: Boolean,
)

/** Gece: göz almayan grafit. */
val NightPalette = Palette(
    bg = Color(0xFF0A0C10), surface = Color(0xFF13161C), surfaceHi = Color(0xFF1B1F27),
    outline = Color(0xFF262B35), text = Color(0xFFF2F4F7), muted = Color(0xFF8A93A3),
    faint = Color(0xFF4A5261), isNight = true,
)

/** Gündüz: güneşte okunur, hafif mavi tonlu açık gri; saf beyaz kartlar. */
val DayPalette = Palette(
    bg = Color(0xFFE9EDF2), surface = Color(0xFFFFFFFF), surfaceHi = Color(0xFFF1F4F8),
    outline = Color(0xFFD9DFE7), text = Color(0xFF10141A), muted = Color(0xFF5A6474),
    faint = Color(0xFF9BA4B2), isNight = false,
)

/**
 * Kokpit tasarım dili. Renkler o anki görünümden okunur; görünüm değişince
 * Compose bunları okuyan her yeri kendiliğinden yeniden çizer.
 */
object K {
    var palette by mutableStateOf(NightPalette)
    /** Arka planda canlı sahne oynarken kartlar yarı saydam olur. */
    var translucent by mutableStateOf(false)

    val bg get() = palette.bg
    val surface get() = palette.surface
    val surfaceHi get() = palette.surfaceHi
    val outline get() = palette.outline
    val text get() = palette.text
    val muted get() = palette.muted
    val faint get() = palette.faint
    /** Vurgu renkli dolgunun üstündeki yazı rengi. */
    val onAccent get() = if (palette.isNight) Color(0xFF0A0C10) else Color.White

    val numeral = TextStyle(fontWeight = FontWeight.SemiBold, fontFeatureSettings = "tnum", letterSpacing = (-1).sp)
    val label = TextStyle(fontSize = 12.sp, fontWeight = FontWeight.Medium, letterSpacing = 1.4.sp)
}

/** Açık zeminde okunabilsin diye vurgu rengini koyulaştırır (kontrast ~4.5:1 hedefi). */
fun Color.forDay(): Color {
    val hsl = FloatArray(3)
    ColorUtils.colorToHSL(toArgb(), hsl)
    hsl[2] = minOf(hsl[2], 0.42f)
    hsl[1] = minOf(1f, hsl[1] * 1.05f)
    return Color(ColorUtils.HSLToColor(hsl))
}

val LocalAccent = staticCompositionLocalOf { Color(0xFFFFB547) }

@Composable
fun KokpitTheme(accent: Color, night: Boolean = true, content: @Composable () -> Unit) {
    val palette = if (night) NightPalette else DayPalette
    K.palette = palette
    val a = if (night) accent else accent.forDay()
    val scheme = if (night) darkColorScheme(
        primary = a, onPrimary = K.onAccent, background = palette.bg, onBackground = palette.text,
        surface = palette.surface, onSurface = palette.text, surfaceVariant = palette.surfaceHi,
        onSurfaceVariant = palette.muted, outline = palette.outline,
    ) else lightColorScheme(
        primary = a, onPrimary = K.onAccent, background = palette.bg, onBackground = palette.text,
        surface = palette.surface, onSurface = palette.text, surfaceVariant = palette.surfaceHi,
        onSurfaceVariant = palette.muted, outline = palette.outline,
    )
    CompositionLocalProvider(LocalAccent provides a) {
        MaterialTheme(colorScheme = scheme, content = content)
    }
}

/** Dile uygun büyük harf: Türkçede "i" → "İ" (Kotlin'in uppercase() varsayılanı dil bağımsızdır). */
@Composable
fun String.upper(): String = uppercase(androidx.compose.ui.platform.LocalConfiguration.current.locales[0])

/** Ekrandaki dil; dil değişince Compose yeniden çizer. */
@Composable
fun currentLocale(): java.util.Locale = androidx.compose.ui.platform.LocalConfiguration.current.locales[0]
