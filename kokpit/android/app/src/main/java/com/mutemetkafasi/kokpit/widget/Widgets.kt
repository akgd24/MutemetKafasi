package com.mutemetkafasi.kokpit.widget

import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.sp
import androidx.glance.GlanceModifier
import androidx.glance.appwidget.updateAll
import androidx.glance.color.ColorProvider
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider as GlanceColor

object Widgets {
    suspend fun refreshAll(context: Context) {
        runCatching { ClockWidget().updateAll(context) }
        runCatching { WeatherWidget().updateAll(context) }
        runCatching { TripWidget().updateAll(context) }
        runCatching { DesignWidget.updateAll(context) }
        refreshPlaces(context)
    }

    suspend fun refreshPlaces(context: Context) {
        runCatching { NavWidget().updateAll(context) }
    }
}

/** Widget renkleri: gece/gündüz fark etmeksizin Kokpit'in koyu paleti. */
internal object WK {
    fun c(argb: Long): GlanceColor = ColorProvider(day = Color(argb), night = Color(argb))
    fun c(color: Color): GlanceColor = ColorProvider(day = color, night = color)
    val text = c(0xFFF2F4F7)
    val muted = c(0xFF8A93A3)
}

@Composable
internal fun WText(
    text: String,
    size: TextUnit,
    color: GlanceColor = WK.text,
    bold: Boolean = false,
    modifier: GlanceModifier = GlanceModifier,
    maxLines: Int = 1,
) = Text(
    text,
    modifier = modifier,
    maxLines = maxLines,
    style = TextStyle(
        color = color,
        fontSize = size,
        fontWeight = if (bold) FontWeight.Medium else FontWeight.Normal,
    ),
)

internal val small = 12.sp
