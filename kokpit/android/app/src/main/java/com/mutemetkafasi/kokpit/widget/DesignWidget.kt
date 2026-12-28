package com.mutemetkafasi.kokpit.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.PorterDuff
import android.graphics.PorterDuffXfermode
import android.graphics.RectF
import android.os.Bundle
import android.util.TypedValue
import android.view.View
import android.widget.RemoteViews
import androidx.core.graphics.createBitmap
import com.mutemetkafasi.kokpit.R
import com.mutemetkafasi.kokpit.data.DesignStore
import com.mutemetkafasi.kokpit.data.ElementType
import com.mutemetkafasi.kokpit.data.GarageStore
import com.mutemetkafasi.kokpit.data.SettingsStore
import com.mutemetkafasi.kokpit.data.WElement
import com.mutemetkafasi.kokpit.design.RenderData
import com.mutemetkafasi.kokpit.design.Templates
import com.mutemetkafasi.kokpit.design.WidgetRenderer
import com.mutemetkafasi.kokpit.ui.MainActivity
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

/**
 * Kullanıcının tasarladığı widget. Tasarım bitmap olarak çizilir; saat ve tarih öğeleri ise
 * sistemin TextClock'u ile aynı konuma yerleştirilir, böylece pil harcamadan dakikasında güncellenir.
 */
class DesignWidgetReceiver : AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) = refresh(context)

    override fun onAppWidgetOptionsChanged(context: Context, manager: AppWidgetManager, id: Int, options: Bundle) =
        refresh(context)

    private fun refresh(context: Context) {
        val pending = goAsync()
        scope.launch {
            try { DesignWidget.updateAll(context.applicationContext) } finally { pending.finish() }
        }
    }

    companion object { private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default) }
}

object DesignWidget {
    private val clockIds = intArrayOf(R.id.clock_f0, R.id.clock_f1, R.id.clock_f2, R.id.clock_f3)
    private val dateIds = intArrayOf(R.id.date_f0, R.id.date_f1, R.id.date_f2, R.id.date_f3)

    suspend fun updateAll(context: Context) {
        val mgr = AppWidgetManager.getInstance(context)
        val ids = mgr.getAppWidgetIds(ComponentName(context, DesignWidgetReceiver::class.java))
        if (ids.isEmpty()) return
        val design = DesignStore(context).current().active ?: Templates.all.first().build()
        val data = RenderData(
            weather = SettingsStore(context).currentWeather(),
            car = GarageStore(context).current().active,
        )
        val renderer = WidgetRenderer(context)
        val density = context.resources.displayMetrics.density
        val open = PendingIntent.getActivity(
            context, 0, Intent(context, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE,
        )
        for (id in ids) {
            val o = mgr.getAppWidgetOptions(id)
            // Dikey ekranda genişlik en küçük, yükseklik en büyük değerdir.
            val wDp = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 180).coerceAtLeast(60)
            val hDp = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 180).coerceAtLeast(60)
            val side = min(wDp, hDp)
            val px = min(720, (side * density).roundToInt())
            val bmp = rounded(renderer.render(design, px, data, skip = setOf(ElementType.CLOCK, ElementType.DATE)), px * 0.08f)

            val v = RemoteViews(context.packageName, R.layout.widget_design)
            v.setImageViewBitmap(R.id.design_image, bmp)
            v.setOnClickPendingIntent(R.id.design_root, open)
            (clockIds + dateIds).forEach { v.setViewVisibility(it, View.GONE) }
            val offX = (wDp - side) / 2f
            val offY = (hDp - side) / 2f
            design.elements.firstOrNull { it.type == ElementType.CLOCK }?.let {
                place(v, clockIds[it.font % 4], it, side.toFloat(), offX, offY, wDp.toFloat(), density)
            }
            design.elements.firstOrNull { it.type == ElementType.DATE }?.let {
                place(v, dateIds[it.font % 4], it, side.toFloat(), offX, offY, wDp.toFloat(), density)
            }
            mgr.updateAppWidget(id, v)
        }
    }

    /** TextClock'u, tasarımdaki öğenin merkezine gelecek şekilde dolgu (padding) ile konumlar. */
    private fun place(v: RemoteViews, viewId: Int, e: WElement, side: Float, offX: Float, offY: Float, wDp: Float, density: Float) {
        val textDp = e.size * side * 1.3f
        val cx = offX + e.x * side
        val cy = offY + e.y * side
        val padL = max(0f, 2 * cx - wDp)
        val padR = max(0f, wDp - 2 * cx)
        val top = max(0f, cy - textDp * 0.58f)
        v.setViewVisibility(viewId, View.VISIBLE)
        v.setTextColor(viewId, e.color)
        v.setTextViewTextSize(viewId, TypedValue.COMPLEX_UNIT_DIP, textDp)
        v.setViewPadding(viewId, (padL * density).roundToInt(), (top * density).roundToInt(), (padR * density).roundToInt(), 0)
    }

    private fun rounded(src: Bitmap, r: Float): Bitmap {
        val out = createBitmap(src.width, src.height)
        val c = Canvas(out)
        val p = Paint(Paint.ANTI_ALIAS_FLAG)
        c.drawRoundRect(RectF(0f, 0f, src.width.toFloat(), src.height.toFloat()), r, r, p)
        p.xfermode = PorterDuffXfermode(PorterDuff.Mode.SRC_IN)
        c.drawBitmap(src, 0f, 0f, p)
        return out
    }
}
