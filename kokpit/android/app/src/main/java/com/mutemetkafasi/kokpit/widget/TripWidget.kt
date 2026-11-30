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
import com.mutemetkafasi.kokpit.R
import com.mutemetkafasi.kokpit.data.Fmt
import com.mutemetkafasi.kokpit.data.SettingsStore
import com.mutemetkafasi.kokpit.data.TripSummary
import com.mutemetkafasi.kokpit.ui.MainActivity

/** Son yolculuğun özeti: mesafe, süre, ortalama hız. */
class TripWidget : GlanceAppWidget() {
    override val sizeMode = SizeMode.Responsive(setOf(SMALL, WIDE))

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val store = SettingsStore(context)
        val trip = store.currentTrip()
        val settings = store.current()
        provideContent { Content(trip, settings.imperial, Color(settings.accent.colorInt)) }
    }

    @Composable
    private fun Content(t: TripSummary?, imperial: Boolean, accent: Color) {
        val ctx = LocalContext.current
        val wide = LocalSize.current.width >= WIDE.width
        Column(
            GlanceModifier.fillMaxSize().appWidgetBackground()
                .background(ImageProvider(R.drawable.widget_bg))
                .padding(16.dp)
                .clickable(actionStartActivity<MainActivity>()),
        ) {
            Row(GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                WText(ctx.getString(R.string.drive_last), small, WK.muted, modifier = GlanceModifier.defaultWeight())
                Image(
                    ImageProvider(R.drawable.ic_gauge), null, GlanceModifier.size(22.dp),
                    colorFilter = ColorFilter.tint(WK.c(accent)),
                )
            }
            Spacer(GlanceModifier.defaultWeight())
            if (t == null) {
                WText(ctx.getString(R.string.widget_trip_empty), 13.sp, WK.muted, maxLines = 3)
                return@Column
            }
            Row(verticalAlignment = Alignment.Bottom) {
                WText(Fmt.distance(t.distanceMeters, imperial), 40.sp, bold = true)
                WText(" " + Fmt.distanceUnit(imperial), 14.sp, WK.muted, modifier = GlanceModifier.padding(bottom = 7.dp))
            }
            if (wide) {
                Spacer(GlanceModifier.height(4.dp))
                Row(GlanceModifier.fillMaxWidth()) {
                    Mini(ctx.getString(R.string.drive_time), Fmt.duration(t.durationMillis), GlanceModifier.defaultWeight())
                    Mini(
                        ctx.getString(R.string.drive_avg),
                        "${Fmt.speed(t.avgSpeedMs.toFloat(), imperial)} ${Fmt.speedUnit(imperial)}",
                        GlanceModifier.defaultWeight(),
                    )
                    Mini(
                        ctx.getString(R.string.drive_max),
                        "${Fmt.speed(t.maxSpeedMs, imperial)} ${Fmt.speedUnit(imperial)}",
                        GlanceModifier.defaultWeight(),
                    )
                }
            } else {
                WText(Fmt.duration(t.durationMillis), small, WK.muted)
            }
        }
    }

    @Composable
    private fun Mini(label: String, value: String, modifier: GlanceModifier) {
        Column(modifier) {
            WText(label, 11.sp, WK.muted)
            WText(value, 14.sp)
        }
    }

    companion object {
        val SMALL = DpSize(110.dp, 110.dp)
        val WIDE = DpSize(250.dp, 110.dp)
    }
}

class TripWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget = TripWidget()
}
