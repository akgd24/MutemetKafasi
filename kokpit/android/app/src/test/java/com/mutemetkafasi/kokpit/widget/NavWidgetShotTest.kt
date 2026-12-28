package com.mutemetkafasi.kokpit.widget

import android.graphics.Bitmap
import android.graphics.Canvas
import android.view.View
import android.widget.FrameLayout
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.glance.appwidget.ExperimentalGlanceRemoteViewsApi
import androidx.glance.appwidget.GlanceRemoteViews
import androidx.test.core.app.ApplicationProvider
import com.mutemetkafasi.kokpit.data.Accent
import com.mutemetkafasi.kokpit.data.Place
import kotlinx.coroutines.runBlocking
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.io.File

/** Rota widget'ının gerçek RemoteViews çıktısını çizip PNG olarak kaydeder. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "tr-rTR-w411dp-h891dp-xhdpi", application = android.app.Application::class)
@OptIn(ExperimentalGlanceRemoteViewsApi::class)
class NavWidgetShotTest {
    private val out = File(System.getProperty("kokpit.screenshotDir") ?: "build/screenshots").apply { mkdirs() }

    private fun shot(name: String, size: DpSize, places: List<Place>) = runBlocking {
        val ctx = ApplicationProvider.getApplicationContext<android.content.Context>()
        val rv = GlanceRemoteViews().compose(ctx, size) {
            NavWidget().Content(places, Color(Accent.AMBER.colorInt))
        }.remoteViews
        val d = ctx.resources.displayMetrics.density
        val w = (size.width.value * d).toInt(); val h = (size.height.value * d).toInt()
        val host = FrameLayout(ctx)
        val v: View = rv.apply(ctx, host)
        host.addView(v, FrameLayout.LayoutParams(w, h))
        host.measure(View.MeasureSpec.makeMeasureSpec(w, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(h, View.MeasureSpec.EXACTLY))
        host.layout(0, 0, w, h)
        val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)
        canvas.drawColor(0xFF3A4A5E.toInt())
        host.draw(canvas)
        File(out, "$name.png").outputStream().use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }
        Unit
    }

    private val now = System.currentTimeMillis()
    private val places = listOf(
        Place(name = "Moda Sahili", address = "Kadıköy", lat = 40.98, lon = 29.02, home = true, navCount = 4, lastNavAt = now),
        Place(name = "Levent Plaza", address = "Beşiktaş", lat = 41.08, lon = 29.01, work = true, navCount = 9, lastNavAt = now - 1),
        Place(name = "Sabiha Gökçen Havalimanı", address = "Pendik", lat = 40.9, lon = 29.3, favorite = true, navCount = 2, lastNavAt = now - 2),
        Place(name = "Bağdat Caddesi", address = "Suadiye", lat = 40.96, lon = 29.08, navCount = 3, lastNavAt = now - 3),
        Place(name = "Kanyon AVM", address = "Şişli", lat = 41.07, lon = 29.01, navCount = 1, lastNavAt = now - 4),
    )

    @Test fun tall() = shot("widget_nav_tall", DpSize(300.dp, 290.dp), places)
    @Test fun wide() = shot("widget_nav_wide", DpSize(300.dp, 130.dp), places)
    @Test fun small() = shot("widget_nav_small", DpSize(150.dp, 170.dp), places.take(1))
}
