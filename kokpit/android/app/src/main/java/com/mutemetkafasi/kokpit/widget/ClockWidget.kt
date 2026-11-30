package com.mutemetkafasi.kokpit.widget

import android.content.Context
import android.widget.RemoteViews
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.ImageProvider
import androidx.glance.action.clickable
import androidx.glance.appwidget.AndroidRemoteViews
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.action.actionStartActivity
import androidx.glance.appwidget.appWidgetBackground
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.layout.Box
import androidx.glance.layout.fillMaxSize
import com.mutemetkafasi.kokpit.R
import com.mutemetkafasi.kokpit.data.SettingsStore
import com.mutemetkafasi.kokpit.ui.MainActivity

/**
 * Saat widget'ı. Glance'ta canlı saat bileşeni olmadığından, sistemin kendi
 * TextClock'u RemoteViews ile gömülür; böylece saniyesinde güncellenir ve pil harcamaz.
 */
class ClockWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val accent = SettingsStore(context).current().accent.colorInt
        provideContent {
            val views = RemoteViews(context.packageName, R.layout.widget_clock).apply {
                setTextColor(R.id.clock_date, accent)
            }
            Box(
                GlanceModifier.fillMaxSize().appWidgetBackground()
                    .background(ImageProvider(R.drawable.widget_bg))
                    .clickable(actionStartActivity<MainActivity>()),
            ) {
                AndroidRemoteViews(views, GlanceModifier.fillMaxSize())
            }
        }
    }
}

class ClockWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget = ClockWidget()
}
