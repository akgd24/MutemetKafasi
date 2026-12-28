package com.mutemetkafasi.kokpit.widget

import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.ColorFilter
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.Image
import androidx.glance.ImageProvider
import androidx.glance.LocalContext
import androidx.glance.LocalSize
import androidx.glance.action.clickable
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.SizeMode
import androidx.glance.action.actionStartActivity
import androidx.glance.appwidget.appWidgetBackground
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Column
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.layout.size
import androidx.glance.layout.width
import com.mutemetkafasi.kokpit.R
import com.mutemetkafasi.kokpit.data.Fmt
import com.mutemetkafasi.kokpit.data.SettingsStore
import com.mutemetkafasi.kokpit.data.Sky
import com.mutemetkafasi.kokpit.data.WeatherSnapshot
import com.mutemetkafasi.kokpit.ui.MainActivity

class WeatherWidget : GlanceAppWidget() {
    override val sizeMode = SizeMode.Responsive(setOf(SMALL, WIDE))

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val store = SettingsStore(context)
        val weather = store.currentWeather()
        val accent = Color(store.current().accent.colorInt)
        provideContent { Content(weather, accent) }
    }

    @Composable
    private fun Content(w: WeatherSnapshot?, accent: Color) {
        val size = LocalSize.current
        val ctx = LocalContext.current
        Column(
            GlanceModifier.fillMaxSize().appWidgetBackground()
                .background(ImageProvider(R.drawable.widget_bg))
                .padding(16.dp)
                .clickable(actionStartActivity<MainActivity>()),
        ) {
            if (w == null) {
                WText(ctx.getString(R.string.widget_no_data), 13.sp, WK.muted, maxLines = 2)
                return@Column
            }
            Row(GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                WText(w.place.ifBlank { ctx.getString(R.string.label_weather) }, small, WK.muted, modifier = GlanceModifier.defaultWeight())
                Image(
                    ImageProvider(w.sky.iconRes), null,
                    modifier = GlanceModifier.size(if (size.width >= WIDE.width) 26.dp else 22.dp),
                    colorFilter = ColorFilter.tint(WK.c(accent)),
                )
            }
            Spacer(GlanceModifier.defaultWeight())
            WText(Fmt.temp(w.temp), 40.sp, bold = true)
            WText(
                ctx.getString(w.sky.labelRes) + "  ↑${Fmt.temp(w.high)} ↓${Fmt.temp(w.low)}",
                small, WK.muted,
            )
            if (size.width >= WIDE.width && w.hours.isNotEmpty()) {
                Spacer(GlanceModifier.height(10.dp))
                Row(GlanceModifier.fillMaxWidth()) {
                    w.hours.take(5).forEachIndexed { i, h ->
                        if (i > 0) Spacer(GlanceModifier.width(4.dp))
                        Column(GlanceModifier.defaultWeight(), horizontalAlignment = Alignment.CenterHorizontally) {
                            WText("%02d".format(h.hour), 11.sp, WK.muted)
                            Image(
                                ImageProvider(Sky.fromWmo(h.code, h.hour in 7..18).iconRes), null,
                                modifier = GlanceModifier.size(16.dp).padding(vertical = 1.dp),
                                colorFilter = ColorFilter.tint(WK.text),
                            )
                            WText(Fmt.temp(h.temp), 13.sp)
                        }
                    }
                }
            }
        }
    }

    companion object {
        val SMALL = DpSize(110.dp, 110.dp)
        val WIDE = DpSize(250.dp, 110.dp)
    }
}

class WeatherWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget = WeatherWidget()
}
