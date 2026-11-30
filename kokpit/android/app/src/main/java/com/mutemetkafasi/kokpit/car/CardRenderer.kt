package com.mutemetkafasi.kokpit.car

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import androidx.core.content.ContextCompat
import androidx.core.graphics.ColorUtils
import androidx.core.graphics.createBitmap
import com.mutemetkafasi.kokpit.data.Fmt
import com.mutemetkafasi.kokpit.data.Sky
import com.mutemetkafasi.kokpit.data.WeatherSnapshot
import kotlin.math.cos
import kotlin.math.sin

/**
 * Android Auto yalnızca hazır şablonlara izin verir; özgün görünümü korumak için
 * kartları bitmap olarak çiziyor ve şablonlara görsel olarak veriyoruz.
 */
class CardRenderer(private val context: Context) {
    private val bg = 0xFF13161C.toInt()
    private val surfaceHi = 0xFF1B1F27.toInt()
    private val outline = 0xFF262B35.toInt()
    private val text = 0xFFF2F4F7.toInt()
    private val muted = 0xFF8A93A3.toInt()

    private val medium = Typeface.create("sans-serif-medium", Typeface.NORMAL)
    private val regular = Typeface.create("sans-serif", Typeface.NORMAL)

    private fun paint(color: Int, size: Float, face: Typeface = regular, align: Paint.Align = Paint.Align.LEFT) =
        Paint(Paint.ANTI_ALIAS_FLAG).apply {
            this.color = color; textSize = size; typeface = face; textAlign = align
            fontFeatureSettings = "tnum"
        }

    private fun Canvas.card(w: Float, h: Float, r: Float, accent: Int) {
        val p = Paint(Paint.ANTI_ALIAS_FLAG)
        p.color = bg
        drawRoundRect(RectF(0f, 0f, w, h), r, r, p)
        // Üst kenardan süzülen ince vurgu ışığı
        p.shader = LinearGradient(0f, 0f, 0f, h * 0.6f, ColorUtils.setAlphaComponent(accent, 38), Color.TRANSPARENT, Shader.TileMode.CLAMP)
        drawRoundRect(RectF(0f, 0f, w, h), r, r, p)
        p.shader = null
        p.style = Paint.Style.STROKE; p.strokeWidth = 2f; p.color = outline
        drawRoundRect(RectF(1f, 1f, w - 1f, h - 1f), r, r, p)
    }

    private fun Canvas.icon(res: Int, cx: Float, cy: Float, size: Float, tint: Int) {
        val d = ContextCompat.getDrawable(context, res)?.mutate() ?: return
        d.setTint(tint)
        d.setBounds((cx - size / 2).toInt(), (cy - size / 2).toInt(), (cx + size / 2).toInt(), (cy + size / 2).toInt())
        d.draw(this)
    }

    private fun Canvas.gauge(cx: Float, cy: Float, radius: Float, stroke: Float, progress: Float, accent: Int) {
        val rect = RectF(cx - radius, cy - radius, cx + radius, cy + radius)
        val p = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE; strokeWidth = stroke; strokeCap = Paint.Cap.ROUND; color = outline
        }
        drawArc(rect, 150f, 240f, false, p)
        if (progress > 0.005f) {
            p.color = accent
            drawArc(rect, 150f, 240f * progress.coerceIn(0f, 1f), false, p)
        }
        val tick = Paint(Paint.ANTI_ALIAS_FLAG).apply { strokeWidth = stroke * 0.18f; strokeCap = Paint.Cap.ROUND }
        val r = radius - stroke * 1.4f
        for (i in 0..12) {
            val a = Math.toRadians((150 + i * 20).toDouble())
            val len = if (i % 2 == 0) stroke * 0.8f else stroke * 0.4f
            tick.color = if (i / 12f <= progress) accent else 0xFF4A5261.toInt()
            drawLine(
                cx + (r * cos(a)).toFloat(), cy + (r * sin(a)).toFloat(),
                cx + ((r - len) * cos(a)).toFloat(), cy + ((r - len) * sin(a)).toFloat(), tick,
            )
        }
    }

    /** Ana ızgara için kare hava kutucuğu. */
    fun weatherTile(w: WeatherSnapshot?, accent: Int, px: Int = 360): Bitmap {
        val b = createBitmap(px, px)
        val c = Canvas(b)
        val s = px.toFloat()
        c.card(s, s, s * 0.16f, accent)
        if (w == null) {
            c.icon(Sky.CLOUDY.iconRes, s / 2, s / 2, s * 0.36f, muted)
            return b
        }
        c.icon(w.sky.iconRes, s * 0.72f, s * 0.28f, s * 0.30f, accent)
        c.drawText(Fmt.temp(w.temp), s * 0.1f, s * 0.78f, paint(text, s * 0.34f, medium))
        c.drawText("↑${Fmt.temp(w.high)}  ↓${Fmt.temp(w.low)}", s * 0.11f, s * 0.9f, paint(muted, s * 0.08f))
        return b
    }

    /** Ana ızgara için kare hız kutucuğu. */
    fun speedTile(speed: Int, max: Float, unit: String, accent: Int, px: Int = 360): Bitmap {
        val b = createBitmap(px, px)
        val c = Canvas(b)
        val s = px.toFloat()
        c.card(s, s, s * 0.16f, accent)
        c.gauge(s / 2, s * 0.54f, s * 0.36f, s * 0.05f, speed / max, accent)
        c.drawText("$speed", s / 2, s * 0.6f, paint(text, s * 0.26f, medium, Paint.Align.CENTER))
        c.drawText(unit, s / 2, s * 0.72f, paint(muted, s * 0.075f, regular, Paint.Align.CENTER))
        return b
    }

    /** Gün doğumu/batımı kutucuğu: gün ışığının ne kadarının geçtiğini yay üzerinde gösterir. */
    fun sunTile(w: WeatherSnapshot?, accent: Int, nowMinutes: Int, px: Int = 360): Bitmap {
        val b = createBitmap(px, px)
        val c = Canvas(b)
        val s = px.toFloat()
        c.card(s, s, s * 0.16f, accent)
        val rise = w?.sunrise?.toMinutes() ?: 7 * 60
        val set = w?.sunset?.toMinutes() ?: 18 * 60
        val t = ((nowMinutes - rise).toFloat() / (set - rise).coerceAtLeast(1)).coerceIn(0f, 1f)
        val rect = RectF(s * 0.14f, s * 0.2f, s * 0.86f, s * 0.92f)
        val p = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE; strokeWidth = s * 0.012f; color = outline
            pathEffect = android.graphics.DashPathEffect(floatArrayOf(s * 0.02f, s * 0.02f), 0f)
        }
        c.drawArc(rect, 180f, 180f, false, p)
        val ang = Math.toRadians((180 + 180 * t).toDouble())
        val cx = rect.centerX() + (rect.width() / 2 * cos(ang)).toFloat()
        val cy = rect.centerY() + (rect.height() / 2 * sin(ang)).toFloat()
        c.drawCircle(cx, cy, s * 0.05f, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = accent })
        val horizon = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = outline; strokeWidth = s * 0.008f }
        c.drawLine(s * 0.08f, rect.centerY(), s * 0.92f, rect.centerY(), horizon)
        c.drawText(w?.sunrise ?: "--:--", s * 0.1f, s * 0.72f, paint(text, s * 0.085f, medium))
        c.drawText(w?.sunset ?: "--:--", s * 0.9f, s * 0.72f, paint(text, s * 0.085f, medium, Paint.Align.RIGHT))
        c.icon(com.mutemetkafasi.kokpit.R.drawable.ic_sunrise, s * 0.2f, s * 0.85f, s * 0.11f, muted)
        c.icon(com.mutemetkafasi.kokpit.R.drawable.ic_sunset, s * 0.8f, s * 0.85f, s * 0.11f, muted)
        return b
    }

    /** Hava detay ekranındaki geniş kart: büyük sıcaklık ve saatlik şerit. */
    fun weatherPanel(w: WeatherSnapshot, accent: Int, width: Int = 960, height: Int = 600): Bitmap {
        val b = createBitmap(width, height)
        val c = Canvas(b)
        val W = width.toFloat(); val H = height.toFloat()
        c.card(W, H, 48f, accent)
        c.drawText(w.place.ifBlank { " " }, 56f, 96f, paint(muted, 34f))
        c.drawText(Fmt.temp(w.temp), 48f, 280f, paint(text, 190f, medium))
        c.drawText(context.getString(w.sky.labelRes), 60f, 340f, paint(muted, 38f))
        val halo = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = ColorUtils.setAlphaComponent(accent, 30) }
        c.drawCircle(W - 190f, 190f, 120f, halo)
        c.icon(w.sky.iconRes, W - 190f, 190f, 150f, accent)
        // Saatlik şerit
        val strip = RectF(32f, 390f, W - 32f, H - 32f)
        c.drawRoundRect(strip, 32f, 32f, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = surfaceHi })
        val n = w.hours.size.coerceAtMost(6)
        if (n > 0) {
            val step = strip.width() / n
            w.hours.take(n).forEachIndexed { i, h ->
                val cx = strip.left + step * (i + 0.5f)
                c.drawText("%02d".format(h.hour), cx, strip.top + 48f, paint(muted, 26f, regular, Paint.Align.CENTER))
                c.icon(Sky.fromWmo(h.code, h.hour in 7..18).iconRes, cx, strip.top + 92f, 44f, text)
                c.drawText(Fmt.temp(h.temp), cx, strip.top + 152f, paint(text, 32f, medium, Paint.Align.CENTER))
            }
        }
        return b
    }

    /** Sürüş detay ekranındaki büyük gösterge. */
    fun speedPanel(
        speed: Int, max: Float, unit: String, heading: String, accent: Int, rpm: Int? = null,
        width: Int = 960, height: Int = 600,
    ): Bitmap {
        val b = createBitmap(width, height)
        val c = Canvas(b)
        val W = width.toFloat(); val H = height.toFloat()
        c.card(W, H, 48f, accent)
        c.gauge(W / 2, H * 0.56f, H * 0.4f, 30f, speed / max, accent)
        c.drawText("$speed", W / 2, H * 0.6f, paint(text, 170f, medium, Paint.Align.CENTER))
        c.drawText(unit, W / 2, H * 0.71f, paint(muted, 40f, regular, Paint.Align.CENTER))
        val chip = paint(accent, 34f, medium, Paint.Align.CENTER)
        val tw = chip.measureText(heading) + 48f
        c.drawRoundRect(
            RectF(W / 2 - tw / 2, H * 0.78f, W / 2 + tw / 2, H * 0.78f + 58f), 18f, 18f,
            Paint(Paint.ANTI_ALIAS_FLAG).apply { color = ColorUtils.setAlphaComponent(accent, 36) },
        )
        c.drawText(heading, W / 2, H * 0.78f + 41f, chip)
        if (rpm != null) c.revBar(rpm, RectF(W - 300f, 56f, W - 48f, 82f), accent)
        return b
    }

    /** Parçalı devir çubuğu (sağ üst köşe); üstünde değer. */
    private fun Canvas.revBar(rpm: Int, r: RectF, accent: Int, max: Int = 8000, redline: Int = 6500) {
        val red = 0xFFFF5A5F.toInt()
        val n = 16
        val gap = 5f
        val w = (r.width() - gap * (n - 1)) / n
        val lit = (rpm.toFloat() / max * n).coerceIn(0f, n.toFloat())
        val p = Paint(Paint.ANTI_ALIAS_FLAG)
        for (i in 0 until n) {
            val inRed = (i + 1f) / n * max > redline
            val on = i < lit
            p.color = when {
                on && inRed -> red
                on -> accent
                inRed -> ColorUtils.setAlphaComponent(red, 46)
                else -> outline
            }
            val x = r.left + i * (w + gap)
            drawRoundRect(RectF(x, r.top, x + w, r.bottom), 5f, 5f, p)
        }
        val unitPaint = paint(muted, 26f, regular, Paint.Align.RIGHT)
        val unitText = context.getString(com.mutemetkafasi.kokpit.R.string.rpm_unit)
        val baseline = r.bottom + 48f
        drawText(unitText, r.right, baseline, unitPaint)
        drawText(
            com.mutemetkafasi.kokpit.data.Fmt.rpm(rpm), r.right - unitPaint.measureText(unitText) - 10f, baseline,
            paint(if (rpm >= redline) red else text, 40f, medium, Paint.Align.RIGHT),
        )
    }

    private fun String.toMinutes(): Int? =
        split(":").takeIf { it.size == 2 }?.let { (h, m) -> h.toIntOrNull()?.times(60)?.plus(m.toIntOrNull() ?: 0) }
}
