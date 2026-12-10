package com.mutemetkafasi.kokpit.design

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.RadialGradient
import android.graphics.Rect
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import android.util.LruCache
import androidx.core.content.ContextCompat
import androidx.core.graphics.ColorUtils
import androidx.core.graphics.createBitmap
import com.mutemetkafasi.kokpit.R
import com.mutemetkafasi.kokpit.data.CarProfile
import com.mutemetkafasi.kokpit.data.ElementType
import com.mutemetkafasi.kokpit.data.Fmt
import com.mutemetkafasi.kokpit.data.Gradients
import com.mutemetkafasi.kokpit.data.Scene
import com.mutemetkafasi.kokpit.data.WElement
import com.mutemetkafasi.kokpit.data.WeatherSnapshot
import com.mutemetkafasi.kokpit.data.WidgetDesign
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.format.DateTimeFormatter
import java.time.temporal.ChronoUnit
import java.util.Locale
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min

/** Çizim sırasında öğelerin içeriğini dolduran canlı veriler. */
data class RenderData(
    val now: LocalDateTime = LocalDateTime.now(),
    val weather: WeatherSnapshot? = null,
    val car: CarProfile? = null,
    val locale: Locale = Locale.getDefault(),
)

/**
 * Widget tasarımlarını kare bir bitmap'e çizer. Editör önizlemesi, ana ekran widget'ı ve
 * Android Auto aynı çiziciyi kullanır; böylece her yerde birebir aynı görünür.
 */
class WidgetRenderer(private val context: Context) {

    /** Son çizimde her öğenin kapladığı alan (editörde dokunma ve seçim çerçevesi için). */
    val bounds = mutableMapOf<String, RectF>()

    private val faces = arrayOf(
        Typeface.create("sans-serif-black", Typeface.NORMAL),
        Typeface.create(Typeface.SERIF, Typeface.BOLD_ITALIC),
        Typeface.create(Typeface.MONOSPACE, Typeface.BOLD),
        Typeface.create("sans-serif-thin", Typeface.NORMAL),
    )

    /**
     * @param skip çizilmeyecek öğe türleri (ana ekran widget'ında saat ve tarihi sistem saati çizer).
     */
    fun render(design: WidgetDesign, px: Int, data: RenderData, skip: Set<ElementType> = emptySet()): Bitmap {
        val bmp = createBitmap(px, px)
        val c = Canvas(bmp)
        bounds.clear()
        drawBackground(c, design, px.toFloat())
        for (e in design.elements) {
            if (e.type in skip) continue
            bounds[e.id] = drawElement(c, e, px.toFloat(), data)
        }
        return bmp
    }

    // ───────────────────────────── Arka plan ─────────────────────────────

    private fun drawBackground(c: Canvas, d: WidgetDesign, s: Float) {
        val bg = d.background
        val (top, bottom) = Gradients.getOrElse(bg.gradient) { Gradients[0] }
        val p = Paint(Paint.ANTI_ALIAS_FLAG)
        p.shader = LinearGradient(0f, 0f, s * 0.3f, s, top, bottom, Shader.TileMode.CLAMP)
        c.drawRect(0f, 0f, s, s, p)
        val img = bg.photoPath?.let { loadBitmap(it) }
            ?: Scene.of(bg.scene)?.let { loadResource(it.posterRes) }
        if (img != null) {
            drawCover(c, img, s)
            c.drawColor(ColorUtils.setAlphaComponent(Color.BLACK, (bg.dim * 255).toInt()))
        } else {
            // Düz renk geçişine derinlik: üstten süzülen yumuşak ışık
            p.shader = RadialGradient(s * 0.3f, s * 0.05f, s * 0.9f, Color.argb(46, 255, 255, 255), Color.TRANSPARENT, Shader.TileMode.CLAMP)
            c.drawRect(0f, 0f, s, s, p)
        }
    }

    private fun drawCover(c: Canvas, img: Bitmap, s: Float) {
        val scale = max(s / img.width, s / img.height)
        val w = img.width * scale; val h = img.height * scale
        c.drawBitmap(img, null, RectF((s - w) / 2, (s - h) / 2, (s + w) / 2, (s + h) / 2), Paint(Paint.FILTER_BITMAP_FLAG))
    }

    // ───────────────────────────── Öğeler ─────────────────────────────

    private fun drawElement(c: Canvas, e: WElement, s: Float, data: RenderData): RectF {
        val cx = e.x * s
        val cy = e.y * s
        val h = e.size * s
        return when (e.type) {
            ElementType.VEHICLE -> drawVehicle(c, data.car, cx, cy, h)
            ElementType.PLATE -> drawPlate(c, e.text.ifBlank { data.car?.plate.orEmpty() }.ifBlank { "34 KKP 34" }, cx, cy, h)
            ElementType.STICKER -> drawText(c, e.text.ifBlank { "⭐" }, cx, cy, h, e.color, Typeface.DEFAULT, shadow = false)
            ElementType.TEXT -> drawText(c, e.text.ifBlank { "Kokpit" }, cx, cy, h, e.color, faces[e.font % faces.size])
            ElementType.CLOCK -> drawText(c, data.now.format(DateTimeFormatter.ofPattern("HH:mm")), cx, cy, h, e.color, faces[e.font % faces.size])
            ElementType.DATE -> drawText(
                c, data.now.format(DateTimeFormatter.ofPattern("EEEE, d MMMM", data.locale)).replaceFirstChar { it.titlecase(data.locale) },
                cx, cy, h, e.color, faces[e.font % faces.size],
            )
            ElementType.LOCATION -> drawIconText(c, R.drawable.ic_route, data.weather?.place?.ifBlank { null } ?: "—", cx, cy, h, e.color, faces[e.font % faces.size])
            ElementType.WEATHER -> drawIconText(
                c, data.weather?.sky?.iconRes ?: R.drawable.ic_partly,
                data.weather?.let { Fmt.temp(it.temp) } ?: "--°", cx, cy, h, e.color, faces[e.font % faces.size],
            )
            ElementType.COUNTDOWN -> drawCountdown(c, e, cx, cy, h, data)
        }
    }

    private fun textPaint(color: Int, size: Float, face: Typeface, shadow: Boolean = true) =
        Paint(Paint.ANTI_ALIAS_FLAG).apply {
            this.color = color; textSize = size; typeface = face; textAlign = Paint.Align.CENTER
            fontFeatureSettings = "tnum"
            if (shadow) setShadowLayer(size * 0.08f, 0f, size * 0.03f, Color.argb(120, 0, 0, 0))
        }

    /** Yazıyı (cx, cy) merkezli çizer; [h] yazının cap yüksekliğine yakın değerdir. */
    private fun drawText(c: Canvas, text: String, cx: Float, cy: Float, h: Float, color: Int, face: Typeface, shadow: Boolean = true): RectF {
        val p = textPaint(color, h * 1.3f, face, shadow)
        // Uzun yazı tuvale sığmıyorsa küçült (kenarlarda %5 boşluk kalsın).
        val maxW = c.width * 0.92f
        val tw = p.measureText(text)
        if (tw > maxW) p.textSize *= maxW / tw
        val r = Rect(); p.getTextBounds(text, 0, text.length, r)
        val baseline = cy - r.exactCenterY()
        c.drawText(text, cx, baseline, p)
        val w = p.measureText(text)
        return RectF(cx - w / 2, baseline + r.top, cx + w / 2, baseline + r.bottom)
    }

    private fun drawIconText(c: Canvas, icon: Int, text: String, cx: Float, cy: Float, h: Float, color: Int, face: Typeface): RectF {
        val p = textPaint(color, h * 1.3f, face)
        val tw = p.measureText(text)
        val iconSize = h * 1.1f
        val gap = h * 0.35f
        val total = iconSize + gap + tw
        val left = cx - total / 2
        ContextCompat.getDrawable(context, icon)?.mutate()?.apply {
            setTint(color)
            setBounds(left.toInt(), (cy - iconSize / 2).toInt(), (left + iconSize).toInt(), (cy + iconSize / 2).toInt())
            draw(c)
        }
        val r = Rect(); p.getTextBounds(text, 0, text.length, r)
        p.textAlign = Paint.Align.LEFT
        c.drawText(text, left + iconSize + gap, cy - r.exactCenterY(), p)
        return RectF(left, cy - max(iconSize, r.height().toFloat()) / 2, left + total, cy + max(iconSize, r.height().toFloat()) / 2)
    }

    /** Türk tipi plaka: beyaz zemin, siyah çerçeve, solda mavi "TR" şeridi. */
    private fun drawPlate(c: Canvas, text: String, cx: Float, cy: Float, h: Float): RectF {
        val tp = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.BLACK; textSize = h * 0.62f; typeface = Typeface.create("sans-serif-condensed", Typeface.BOLD)
            textAlign = Paint.Align.CENTER; letterSpacing = 0.04f
        }
        val strip = h * 0.42f
        val w = max(h * 3.2f, tp.measureText(text.uppercase(Locale.ROOT)) + strip + h * 0.6f)
        val r = RectF(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)
        val rad = h * 0.12f
        val p = Paint(Paint.ANTI_ALIAS_FLAG)
        p.setShadowLayer(h * 0.12f, 0f, h * 0.05f, Color.argb(110, 0, 0, 0))
        p.color = Color.WHITE; c.drawRoundRect(r, rad, rad, p)
        p.clearShadowLayer()
        p.color = 0xFF003399.toInt()
        c.save(); c.clipRect(r.left, r.top, r.left + strip, r.bottom)
        c.drawRoundRect(r, rad, rad, p); c.restore()
        val small = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.WHITE; textSize = h * 0.26f; typeface = Typeface.DEFAULT_BOLD; textAlign = Paint.Align.CENTER
        }
        c.drawText("TR", r.left + strip / 2, r.bottom - h * 0.14f, small)
        p.style = Paint.Style.STROKE; p.strokeWidth = h * 0.05f; p.color = Color.BLACK
        c.drawRoundRect(RectF(r.left + h * 0.04f, r.top + h * 0.04f, r.right - h * 0.04f, r.bottom - h * 0.04f), rad * 0.8f, rad * 0.8f, p)
        val tb = Rect(); tp.getTextBounds(text, 0, text.length, tb)
        c.drawText(text.uppercase(Locale.ROOT), r.left + strip + (r.width() - strip) / 2, cy - tb.exactCenterY(), tp)
        return r
    }

    /** Aracın kesilmiş fotoğrafı; altında yere düşen yumuşak gölge. Fotoğraf yoksa siluet. */
    private fun drawVehicle(c: Canvas, car: CarProfile?, cx: Float, cy: Float, h: Float): RectF {
        val img = car?.photoPath?.let { loadBitmap(it) }
        if (img == null) {
            val d = ContextCompat.getDrawable(context, R.drawable.ic_car_silhouette)!!.mutate()
            d.setTint(Color.argb(200, 255, 255, 255))
            val w = h * 2.2f
            val r = RectF(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)
            d.setBounds(r.left.toInt(), r.top.toInt(), r.right.toInt(), r.bottom.toInt()); d.draw(c)
            return r
        }
        val w = h * img.width / img.height
        val r = RectF(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)
        val shadow = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            shader = RadialGradient(cx, r.bottom - h * 0.04f, w * 0.5f, Color.argb(150, 0, 0, 0), Color.TRANSPARENT, Shader.TileMode.CLAMP)
        }
        c.save(); c.scale(1f, 0.12f, cx, r.bottom - h * 0.04f)
        c.drawCircle(cx, r.bottom - h * 0.04f, w * 0.5f, shadow); c.restore()
        c.drawBitmap(img, null, r, Paint(Paint.FILTER_BITMAP_FLAG or Paint.ANTI_ALIAS_FLAG))
        return r
    }

    /** Büyük gün sayısı ve altında etiket. Hedef geçmişteyse "gündür" diye ileri sayar. */
    private fun drawCountdown(c: Canvas, e: WElement, cx: Float, cy: Float, h: Float, data: RenderData): RectF {
        val today = data.now.toLocalDate()
        var target = e.targetDay?.let { LocalDate.ofEpochDay(it) } ?: today.plusDays(100)
        if (e.yearly) while (target.isBefore(today)) target = target.plusYears(1)
        val days = ChronoUnit.DAYS.between(today, target)
        val tr = data.locale.language == "tr"
        val label = e.text.ifBlank {
            when {
                days > 0 -> if (tr) "gün kaldı" else "days left"
                days == 0L -> if (tr) "Bugün!" else "Today!"
                else -> if (tr) "gündür" else "days"
            }
        }
        val number = if (days == 0L) "🎉" else abs(days).toString()
        val r1 = drawText(c, number, cx, cy - h * 0.18f, h, e.color, faces[e.font % faces.size])
        val r2 = drawText(c, label, cx, cy + h * 0.62f, h * 0.26f, ColorUtils.setAlphaComponent(e.color, 220), faces[0])
        return RectF(min(r1.left, r2.left), r1.top, max(r1.right, r2.right), r2.bottom)
    }

    // ───────────────────────────── Görsel önbelleği ─────────────────────────────

    private fun loadBitmap(path: String): Bitmap? = cache.get(path) ?: runCatching {
        val o = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeFile(path, o)
        val sample = max(1, max(o.outWidth, o.outHeight) / 1280)
        BitmapFactory.decodeFile(path, BitmapFactory.Options().apply { inSampleSize = sample })
    }.getOrNull()?.also { cache.put(path, it) }

    private fun loadResource(res: Int): Bitmap? = cache.get("res:$res")
        ?: BitmapFactory.decodeResource(context.resources, res)?.also { cache.put("res:$res", it) }

    companion object {
        private val cache = object : LruCache<String, Bitmap>(48 * 1024 * 1024) {
            override fun sizeOf(key: String, value: Bitmap) = value.byteCount
        }

        /** Fotoğraf değişince eski önbelleği at. */
        fun invalidate(path: String) { cache.remove(path) }
    }
}
