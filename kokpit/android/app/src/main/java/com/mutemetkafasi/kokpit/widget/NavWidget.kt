package com.mutemetkafasi.kokpit.widget

import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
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
import androidx.glance.action.Action
import androidx.glance.action.clickable
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.SizeMode
import androidx.glance.appwidget.action.actionStartActivity
import androidx.glance.appwidget.appWidgetBackground
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Box
import androidx.glance.layout.Column
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxHeight
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.layout.size
import androidx.glance.layout.width
import com.mutemetkafasi.kokpit.R
import com.mutemetkafasi.kokpit.data.Navigator
import com.mutemetkafasi.kokpit.data.Place
import com.mutemetkafasi.kokpit.data.PlaceLogic
import com.mutemetkafasi.kokpit.data.PlaceStore
import com.mutemetkafasi.kokpit.data.SettingsStore
import com.mutemetkafasi.kokpit.ui.MainActivity
import com.mutemetkafasi.kokpit.ui.NavActivity
import com.mutemetkafasi.kokpit.ui.Tab

/**
 * "Rota" widget'ı: tek dokunuşla Eve / İşe navigasyon ve son gidilen yerler.
 * Küçükte Ev + İş, genişte yan yana, büyükte altında son hedefler.
 */
class NavWidget : GlanceAppWidget() {
    override val sizeMode = SizeMode.Responsive(setOf(SMALL, WIDE, TALL))

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        PlaceStore.load(context)
        val accent = Color(SettingsStore(context).current().accent.colorInt)
        provideContent {
            val places by PlaceStore.places.collectAsState()
            Content(places, accent)
        }
    }

    @Composable
    internal fun Content(places: List<Place>, accent: Color) {
        val ctx = LocalContext.current
        val size = LocalSize.current
        val home = places.firstOrNull { it.home }
        val work = places.firstOrNull { it.work }
        val recent = PlaceLogic.quick(places, 6).filterNot { it.home || it.work }
        val wide = size.width >= WIDE.width
        val rows = when {
            size.height >= TALL.height -> 3
            else -> 0
        }
        Column(
            GlanceModifier.fillMaxSize().appWidgetBackground()
                .background(ImageProvider(R.drawable.widget_bg)).padding(12.dp),
        ) {
            // Başlık: "Nereye?" → uygulamada arama
            Row(
                GlanceModifier.fillMaxWidth().padding(start = 4.dp, end = 4.dp, bottom = 8.dp).clickable(openSearch(ctx)),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Image(ImageProvider(R.drawable.ic_navigate), null, GlanceModifier.size(16.dp), colorFilter = ColorFilter.tint(WK.c(accent)))
                Spacer(GlanceModifier.width(8.dp))
                WText(ctx.getString(R.string.route_where), 13.sp, WK.muted, modifier = GlanceModifier.defaultWeight())
            }
            if (wide) {
                Row(if (rows > 0) GlanceModifier.fillMaxWidth().height(64.dp) else GlanceModifier.fillMaxWidth().defaultWeight()) {
                    Slot(ctx, R.drawable.ic_home, R.string.nav_home, home, "home", accent, GlanceModifier.defaultWeight().fillMaxHeight())
                    Spacer(GlanceModifier.width(8.dp))
                    Slot(ctx, R.drawable.ic_car, R.string.nav_work, work, "work", accent, GlanceModifier.defaultWeight().fillMaxHeight())
                }
            } else {
                Slot(ctx, R.drawable.ic_home, R.string.nav_home, home, "home", accent, GlanceModifier.fillMaxWidth().defaultWeight())
                Spacer(GlanceModifier.height(8.dp))
                Slot(ctx, R.drawable.ic_car, R.string.nav_work, work, "work", accent, GlanceModifier.fillMaxWidth().defaultWeight())
            }
            if (rows > 0) {
                Spacer(GlanceModifier.height(6.dp))
                if (recent.isEmpty()) {
                    WText(ctx.getString(R.string.widget_nav_empty), 12.sp, WK.muted, maxLines = 2, modifier = GlanceModifier.padding(4.dp))
                }
                recent.take(rows).forEach { p -> Recent(ctx, p, accent) }
            }
        }
    }

    @Composable
    private fun Slot(ctx: Context, icon: Int, label: Int, p: Place?, slot: String, accent: Color, modifier: GlanceModifier) {
        Row(
            modifier.cornerRadius(18.dp).background(WK.c(if (p != null) accent.copy(alpha = 0.18f) else Color(0x14FFFFFF)))
                .padding(horizontal = 12.dp, vertical = 8.dp).clickable(go(ctx, p, slot)),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                GlanceModifier.size(34.dp).cornerRadius(12.dp).background(WK.c(accent.copy(alpha = 0.22f))),
                contentAlignment = Alignment.Center,
            ) {
                Image(ImageProvider(icon), null, GlanceModifier.size(18.dp), colorFilter = ColorFilter.tint(WK.c(accent)))
            }
            Spacer(GlanceModifier.width(10.dp))
            Column(GlanceModifier.defaultWeight()) {
                WText(ctx.getString(label), 15.sp, bold = true)
                WText(p?.name ?: ctx.getString(R.string.nav_slot_empty), 11.sp, WK.muted)
            }
        }
    }

    @Composable
    private fun Recent(ctx: Context, p: Place, accent: Color) {
        Row(
            GlanceModifier.fillMaxWidth().padding(horizontal = 6.dp, vertical = 7.dp).clickable(go(ctx, p, null)),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Image(
                ImageProvider(if (p.favorite) R.drawable.ic_flag else R.drawable.ic_history), null, GlanceModifier.size(16.dp),
                colorFilter = ColorFilter.tint(if (p.favorite) WK.c(accent) else WK.muted),
            )
            Spacer(GlanceModifier.width(10.dp))
            Column(GlanceModifier.defaultWeight()) {
                WText(p.name, 13.sp)
                if (p.address.isNotBlank() && p.address != p.name) WText(p.address, 11.sp, WK.muted)
            }
            Image(ImageProvider(R.drawable.ic_navigate), null, GlanceModifier.size(14.dp), colorFilter = ColorFilter.tint(WK.c(accent)))
        }
    }

    private fun go(ctx: Context, p: Place?, slot: String?): Action = actionStartActivity(
        Intent(ctx, NavActivity::class.java).setAction(Navigator.ACTION_GO)
            // Her dokunuş ayrı bir PendingIntent olsun diye benzersiz adres.
            .setData(Uri.parse("kokpit://go/${p?.id ?: slot}"))
            .putExtra(Navigator.EXTRA_ID, p?.id).putExtra(Navigator.EXTRA_SLOT, slot),
    )

    private fun openSearch(ctx: Context): Action = actionStartActivity(
        Intent(ctx, MainActivity::class.java).setData(Uri.parse("kokpit://route"))
            .putExtra(MainActivity.EXTRA_TAB, Tab.ROUTE.name).putExtra(MainActivity.EXTRA_SEARCH, true)
            .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP),
    )

    companion object {
        val SMALL = DpSize(130.dp, 150.dp)
        val WIDE = DpSize(250.dp, 110.dp)
        val TALL = DpSize(250.dp, 240.dp)
    }
}

class NavWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget = NavWidget()
}
