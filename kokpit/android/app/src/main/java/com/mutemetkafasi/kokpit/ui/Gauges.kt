package com.mutemetkafasi.kokpit.ui

import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.offset
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.material3.Text
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sin

/** Gösterge paleti: Sürüş Modu her zaman gece paletindedir. */
object GaugeColors {
    val track = Color(0xFF1A1E26)
    val tick = Color(0xFF3A4150)
    val tickBright = Color(0xFF9AA3B2)
    val text = Color(0xFFF2F4F7)
    val muted = Color(0xFF8A93A3)
    val red = Color(0xFFFF4D57)
    val green = Color(0xFF3EE0A1)
    val yellow = Color(0xFFFFD34D)
}

private const val START = 135f
private const val SWEEP = 270f

/** Gerçek göstergeler gibi hafif yaylanan değer. */
@Composable
fun springValue(target: Float, label: String): Float =
    animateFloatAsState(target, spring(dampingRatio = 0.72f, stiffness = Spring.StiffnessLow), label = label).value

/** Kadranın ortak çizimi: iz, dolan yay (parıltılı), çentikler, sayılar ve uçtaki parlak ibre. */
private fun DrawScope.dial(
    fraction: Float, accent: Color, max: Float, major: Float, minorPerMajor: Int,
    labels: (Float) -> String, redFrom: Float? = null, labelEvery: Float = 0f,
) {
    val s = min(size.width, size.height)
    val stroke = s * 0.034f
    val r = s / 2 - stroke * 1.6f
    val c = Offset(size.width / 2, size.height / 2)
    val tl = Offset(c.x - r, c.y - r)
    val arc = Size(r * 2, r * 2)

    // Arkadaki yumuşak ışık
    drawCircle(Brush.radialGradient(listOf(accent.copy(alpha = 0.10f), Color.Transparent), c, r * 1.15f), r * 1.15f, c)
    // İz
    drawArc(GaugeColors.track, START, SWEEP, false, tl, arc, style = Stroke(stroke, cap = StrokeCap.Round))
    // Kırmızı bölge
    if (redFrom != null) {
        val a = START + SWEEP * redFrom / max
        drawArc(GaugeColors.red.copy(alpha = 0.35f), a, START + SWEEP - a, false, tl, arc, style = Stroke(stroke, cap = StrokeCap.Butt))
    }
    // Dolan yay: üç kat (parıltı + gövde)
    val f = fraction.coerceIn(0f, 1f)
    if (f > 0.002f) {
        val sweep = SWEEP * f
        val brush = Brush.sweepGradient(
            0f to accent.copy(alpha = 0.15f), (sweep / 360f) to accent, 1f to accent, center = c,
        )
        rotate(START, c) {
            drawArc(accent.copy(alpha = 0.10f), 0f, sweep, false, tl, arc, style = Stroke(stroke * 3.2f, cap = StrokeCap.Round))
            drawArc(accent.copy(alpha = 0.18f), 0f, sweep, false, tl, arc, style = Stroke(stroke * 1.9f, cap = StrokeCap.Round))
            drawArc(brush, 0f, sweep, false, tl, arc, style = Stroke(stroke, cap = StrokeCap.Round))
        }
    }
    // Çentikler ve sayılar
    val minor = major / minorPerMajor
    val count = (max / minor).roundToInt()
    val paint = android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG).apply {
        textSize = s * 0.055f; textAlign = android.graphics.Paint.Align.CENTER
        typeface = android.graphics.Typeface.create("sans-serif-medium", android.graphics.Typeface.NORMAL)
        fontFeatureSettings = "tnum"
    }
    for (i in 0..count) {
        val v = i * minor
        val isMajor = i % minorPerMajor == 0
        val a = Math.toRadians((START + SWEEP * v / max).toDouble())
        val r1 = r - stroke * 1.4f
        val r2 = r1 - if (isMajor) s * 0.05f else s * 0.022f
        val lit = v / max <= f
        val col = when {
            redFrom != null && v >= redFrom -> GaugeColors.red
            lit -> accent
            isMajor -> GaugeColors.tickBright
            else -> GaugeColors.tick
        }
        drawLine(
            col, Offset(c.x + (r1 * cos(a)).toFloat(), c.y + (r1 * sin(a)).toFloat()),
            Offset(c.x + (r2 * cos(a)).toFloat(), c.y + (r2 * sin(a)).toFloat()),
            if (isMajor) s * 0.008f else s * 0.004f, StrokeCap.Round,
        )
        if (isMajor && (labelEvery == 0f || (v % labelEvery) < 0.01f)) {
            val rt = r2 - s * 0.055f
            paint.color = (if (lit) GaugeColors.text else GaugeColors.muted).toArgb()
            drawContext.canvas.nativeCanvas.drawText(
                labels(v), c.x + (rt * cos(a)).toFloat(), c.y + (rt * sin(a)).toFloat() + paint.textSize * 0.36f, paint,
            )
        }
    }
    // Uçtaki ibre: yay üzerinde parlayan kısa çubuk
    val a = Math.toRadians((START + SWEEP * f).toDouble())
    val p1 = Offset(c.x + ((r + stroke * 1.1f) * cos(a)).toFloat(), c.y + ((r + stroke * 1.1f) * sin(a)).toFloat())
    val p2 = Offset(c.x + ((r - stroke * 2.6f) * cos(a)).toFloat(), c.y + ((r - stroke * 2.6f) * sin(a)).toFloat())
    drawLine(accent.copy(alpha = 0.25f), p1, p2, stroke * 1.6f, StrokeCap.Round)
    drawLine(Color.White, p1, p2, stroke * 0.42f, StrokeCap.Round)
    drawCircle(Color.White, stroke * 0.38f, p1)
}

/** Hız göstergesi. [kmh] görüntülenen birimdeki hız; [max] kadranın üst sınırı. */
@Composable
fun Speedometer2(
    value: Float, max: Float, unit: String, accent: Color, alert: Boolean, modifier: Modifier = Modifier,
    caption: String? = null,
) {
    val v = springValue(value, "speed")
    val color = if (alert) GaugeColors.red else accent
    BoxWithConstraints(modifier.aspectRatio(1f), contentAlignment = Alignment.Center) {
        // Rakamlar göstergenin boyutuyla ölçeklenir; kadrandaki sayılara taşmaz.
        val side = minOf(maxWidth, maxHeight).value
        Canvas(Modifier.matchParentSize()) {
            dial(v / max, color, max, if (max > 200) 20f else 10f, 2, { it.roundToInt().toString() }, labelEvery = if (max > 200) 40f else 20f)
        }
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(
                "${value.roundToInt()}", style = K.numeral.copy(fontWeight = FontWeight.Bold),
                fontSize = (side * 0.21f).sp, lineHeight = (side * 0.21f).sp, color = if (alert) GaugeColors.red else GaugeColors.text,
            )
            Text(unit, fontSize = (side * 0.045f).coerceAtLeast(11f).sp, color = GaugeColors.muted)
            if (caption != null) Text(caption, fontSize = (side * 0.038f).coerceAtLeast(10f).sp, color = color, modifier = Modifier.offset(y = 4.dp))
        }
    }
}

/** Devir göstergesi (×1000 d/dk), kırmızı bölge 6.500'den itibaren. */
@Composable
fun Tachometer(rpm: Int, accent: Color, modifier: Modifier = Modifier, max: Float = 8000f, redline: Float = 6500f, unit: String) {
    val v = springValue(rpm.toFloat(), "rpm")
    val color = if (v >= redline) GaugeColors.red else accent
    BoxWithConstraints(modifier.aspectRatio(1f), contentAlignment = Alignment.Center) {
        val side = minOf(maxWidth, maxHeight).value
        Canvas(Modifier.matchParentSize()) {
            dial(v / max, color, max, 1000f, 4, { (it / 1000).roundToInt().toString() }, redFrom = redline)
        }
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(
                String.format(currentLocale(), "%,d", (v / 10).roundToInt() * 10),
                style = K.numeral.copy(fontWeight = FontWeight.Bold), fontSize = (side * 0.13f).sp,
                color = if (v >= redline) GaugeColors.red else GaugeColors.text,
            )
            Text(unit, fontSize = (side * 0.042f).coerceAtLeast(11f).sp, color = GaugeColors.muted)
        }
    }
}

/**
 * Vites ışıkları: devir yükseldikçe yeşil → sarı → kırmızı yanar.
 * Kırmızı bölgede hepsi kırmızı olur; yanıp sönmez (dikkat dağıtmaz).
 */
@Composable
fun ShiftLights(rpm: Int, modifier: Modifier = Modifier, from: Int = 4000, redline: Int = 6500) {
    Canvas(modifier) {
        val n = 10
        val gap = size.width * 0.02f
        val w = (size.width - gap * (n - 1)) / n
        val lit = ((rpm - from).toFloat() / (redline - from) * n).coerceIn(0f, n.toFloat())
        val allRed = rpm >= redline
        for (i in 0 until n) {
            val base = when { allRed -> GaugeColors.red; i < 4 -> GaugeColors.green; i < 7 -> GaugeColors.yellow; else -> GaugeColors.red }
            val on = i < lit || allRed
            val x = i * (w + gap)
            val col = if (on) base else base.copy(alpha = 0.10f)
            if (on) drawRoundRect(base.copy(alpha = 0.25f), Offset(x - w * 0.15f, -size.height * 0.3f), Size(w * 1.3f, size.height * 1.6f), androidx.compose.ui.geometry.CornerRadius(size.height))
            drawRoundRect(col, Offset(x, 0f), Size(w, size.height), androidx.compose.ui.geometry.CornerRadius(size.height / 2))
        }
    }
}

/** G-kuvvet halkası: 0,5 g ve 1 g çemberleri, son 2 sn'lik iz, anlık nokta ve dört yönde tepe değerler. */
@Composable
fun GMeter(
    lat: Float, lon: Float, trail: List<Pair<Float, Float>>,
    peaks: List<Float>, labels: List<String>, accent: Color, modifier: Modifier = Modifier,
) {
    val x = springValue(lat, "glat")
    val y = springValue(lon, "glon")
    Box(modifier.aspectRatio(1f), contentAlignment = Alignment.Center) {
        Canvas(Modifier.matchParentSize()) {
            val s = min(size.width, size.height)
            val c = Offset(size.width / 2, size.height / 2)
            val R = s * 0.40f // 1 g
            drawCircle(Brush.radialGradient(listOf(accent.copy(alpha = 0.08f), Color.Transparent), c, R * 1.2f), R * 1.2f, c)
            drawCircle(GaugeColors.track, R, c, style = Stroke(s * 0.006f))
            drawCircle(GaugeColors.track, R / 2, c, style = Stroke(s * 0.004f))
            drawLine(GaugeColors.track, Offset(c.x - R, c.y), Offset(c.x + R, c.y), s * 0.003f)
            drawLine(GaugeColors.track, Offset(c.x, c.y - R), Offset(c.x, c.y + R), s * 0.003f)
            // İz: yukarı = gaz (ileri ivme), aşağı = fren
            trail.forEachIndexed { i, (tx, ty) ->
                val a = (i + 1f) / trail.size
                drawCircle(accent.copy(alpha = 0.35f * a), s * 0.008f + s * 0.008f * a,
                    Offset(c.x + tx.coerceIn(-1.2f, 1.2f) * R, c.y - ty.coerceIn(-1.2f, 1.2f) * R))
            }
            val p = Offset(c.x + x.coerceIn(-1.2f, 1.2f) * R, c.y - y.coerceIn(-1.2f, 1.2f) * R)
            drawCircle(accent.copy(alpha = 0.25f), s * 0.05f, p)
            drawCircle(accent, s * 0.025f, p)
            drawCircle(Color.White, s * 0.009f, p)
            // Tepe değerleri: üst, alt, sol, sağ
            val paint = android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG).apply {
                textSize = s * 0.05f; textAlign = android.graphics.Paint.Align.CENTER; fontFeatureSettings = "tnum"
                typeface = android.graphics.Typeface.create("sans-serif-medium", android.graphics.Typeface.NORMAL)
            }
            val small = android.graphics.Paint(paint).apply { textSize = s * 0.034f; color = GaugeColors.muted.toArgb() }
            val pos = listOf(Offset(c.x, c.y - R - s * 0.06f), Offset(c.x, c.y + R + s * 0.09f), Offset(c.x - R - s * 0.08f, c.y + s * 0.02f), Offset(c.x + R + s * 0.08f, c.y + s * 0.02f))
            pos.forEachIndexed { i, o ->
                paint.color = GaugeColors.text.toArgb()
                drawContext.canvas.nativeCanvas.drawText(String.format(java.util.Locale.getDefault(), "%.2f", peaks[i]), o.x, o.y, paint)
                drawContext.canvas.nativeCanvas.drawText(labels[i], o.x, o.y + s * 0.042f, small)
            }
        }
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            val mag = kotlin.math.sqrt(lat * lat + lon * lon)
            Text(String.format(currentLocale(), "%.2f", mag), style = K.numeral, fontSize = 26.sp, color = GaugeColors.text.copy(alpha = 0.85f))
            Text("g", fontSize = 13.sp, color = GaugeColors.muted)
        }
    }
}

/** Kayan pusula şeridi: 15°'de bir çentik, ana yönlerde harf; ortadaki üçgen yönü gösterir. */
@Composable
fun HeadingTape(bearing: Float?, accent: Color, letters: List<String>, modifier: Modifier = Modifier) {
    val b = springValue(bearing ?: 0f, "bearing")
    Canvas(modifier) {
        val w = size.width; val h = size.height
        val pxPerDeg = w / 120f // görünen açı: ±60°
        val paint = android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG).apply {
            textSize = h * 0.42f; textAlign = android.graphics.Paint.Align.CENTER
            typeface = android.graphics.Typeface.create("sans-serif-medium", android.graphics.Typeface.NORMAL)
        }
        val start = ((b - 60) / 15).toInt() * 15 - 15
        var d = start
        while (d <= b + 75) {
            val x = w / 2 + (d - b) * pxPerDeg
            val fade = 1f - (abs(x - w / 2) / (w / 2)).coerceIn(0f, 1f)
            val norm = ((d % 360) + 360) % 360
            val isCardinal = norm % 45 == 0
            drawLine(GaugeColors.tickBright.copy(alpha = fade), Offset(x, h * 0.62f), Offset(x, h * (if (isCardinal) 0.98f else 0.82f)), h * 0.04f)
            if (isCardinal) {
                paint.color = (if (norm % 90 == 0) GaugeColors.text else GaugeColors.muted).copy(alpha = fade).toArgb()
                drawContext.canvas.nativeCanvas.drawText(letters[norm / 45], x, h * 0.45f, paint)
            }
            d += 15
        }
        val tri = androidx.compose.ui.graphics.Path().apply {
            moveTo(w / 2, h * 0.58f); lineTo(w / 2 - h * 0.14f, h * 0.98f); lineTo(w / 2 + h * 0.14f, h * 0.98f); close()
        }
        drawPath(tri, accent)
        if (bearing == null) drawRect(Color.Black.copy(alpha = 0.5f))
    }
}

/** HUD için ayna görüntüsü (ön cama yansıyınca doğru okunur). */
fun DrawScope.mirrored(block: DrawScope.() -> Unit) = withTransform({ scale(-1f, 1f) }) { block() }
