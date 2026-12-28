package com.mutemetkafasi.kokpit.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mutemetkafasi.kokpit.R
import com.mutemetkafasi.kokpit.data.Fmt
import com.mutemetkafasi.kokpit.data.RoutePoint
import com.mutemetkafasi.kokpit.data.TripHistory
import com.mutemetkafasi.kokpit.data.TripRecord
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.min

/** Hız oranına göre renk: yeşil → sarı → kırmızı. */
fun speedColor(f: Float): Color = if (f < 0.5f) lerp(GaugeColors.green, GaugeColors.yellow, f * 2) else lerp(GaugeColors.yellow, GaugeColors.red, (f - 0.5f) * 2)

/** Skora göre renk. */
fun scoreColor(score: Int): Color = when { score >= 85 -> GaugeColors.green; score >= 65 -> GaugeColors.yellow; else -> GaugeColors.red }

/**
 * Rota çizimi (harita olmadan): noktalar eşit-açılı izdüşümle kutuya oturtulur, her parça
 * hızına göre renklenir; altında yumuşak bir parıltı, başta yeşil, sonda beyaz nokta.
 */
@Composable
fun RouteSketch(
    points: List<RoutePoint>, modifier: Modifier = Modifier, glow: Boolean = true,
    events: List<com.mutemetkafasi.kokpit.data.DriveEvent> = emptyList(),
) {
    val pts = remember(points) { TripHistory.simplify(points, 500) }
    Canvas(modifier) {
        if (pts.size < 2) return@Canvas
        val lat0 = pts.map { it.lat }.average()
        val k = cos(Math.toRadians(lat0))
        val xs = pts.map { it.lon * k }; val ys = pts.map { it.lat }
        val minX = xs.min(); val maxX = xs.max(); val minY = ys.min(); val maxY = ys.max()
        val pad = size.minDimension * 0.08f
        val sx = (size.width - pad * 2) / max(maxX - minX, 1e-6)
        val sy = (size.height - pad * 2) / max(maxY - minY, 1e-6)
        val sc = min(sx, sy)
        val ox = (size.width - (maxX - minX) * sc) / 2
        val oy = (size.height - (maxY - minY) * sc) / 2
        fun p(i: Int) = Offset((ox + (xs[i] - minX) * sc).toFloat(), (size.height - oy - (ys[i] - minY) * sc).toFloat())
        val vmax = max(pts.maxOf { it.speedMs }, 1f)
        val w = size.minDimension * 0.018f
        if (glow) {
            val path = Path().apply { moveTo(p(0).x, p(0).y); for (i in 1 until pts.size) lineTo(p(i).x, p(i).y) }
            drawPath(path, Color.White.copy(alpha = 0.05f), style = Stroke(w * 5, cap = StrokeCap.Round, join = StrokeJoin.Round))
            drawPath(path, Color.White.copy(alpha = 0.06f), style = Stroke(w * 2.6f, cap = StrokeCap.Round, join = StrokeJoin.Round))
        }
        for (i in 1 until pts.size) {
            val f = ((pts[i - 1].speedMs + pts[i].speedMs) / 2 / vmax).coerceIn(0f, 1f)
            drawLine(speedColor(f), p(i - 1), p(i), w, StrokeCap.Round)
        }
        // Olay işaretleri: ani fren kırmızı, sinyalsiz manevra sarı, sinyalli manevra yeşil
        for (e in events) {
            if (e.lat == 0.0 && e.lon == 0.0) continue
            val col = when {
                e.type == com.mutemetkafasi.kokpit.data.DriveEvent.Type.HARD_BRAKE -> GaugeColors.red
                e.type == com.mutemetkafasi.kokpit.data.DriveEvent.Type.BUMP -> BumpColor
                e.isManeuver && e.signaled == false -> GaugeColors.yellow
                e.isManeuver && e.signaled == true -> GaugeColors.green
                else -> continue
            }
            val o = Offset((ox + (e.lon * k - minX) * sc).toFloat(), (size.height - oy - (e.lat - minY) * sc).toFloat())
            drawCircle(col.copy(alpha = 0.25f), w * 3.2f, o)
            drawCircle(col, w * 1.5f, o)
            drawCircle(Color.Black, w * 0.6f, o)
        }
        drawCircle(GaugeColors.green, w * 1.6f, p(0)); drawCircle(Color.Black, w * 0.7f, p(0))
        drawCircle(Color.White, w * 1.6f, p(pts.size - 1)); drawCircle(Color.Black, w * 0.7f, p(pts.size - 1))
    }
}

/** Zamana göre hız grafiği: alan dolgusu, ince ızgara, en yüksek nokta işaretli. */
@Composable
fun SpeedChart(points: List<RoutePoint>, imperial: Boolean, accent: Color, modifier: Modifier = Modifier) {
    Canvas(modifier) {
        if (points.size < 2) return@Canvas
        val tMax = max(points.last().tMs, 1L).toFloat()
        val vMax = max(points.maxOf { it.speedMs } * 1.15f, 1f)
        for (i in 1..3) drawLine(Color.White.copy(alpha = 0.06f), Offset(0f, size.height * i / 4), Offset(size.width, size.height * i / 4), 1f)
        fun p(r: RoutePoint) = Offset(r.tMs / tMax * size.width, size.height - r.speedMs / vMax * size.height)
        val line = Path().apply { moveTo(p(points[0]).x, p(points[0]).y); points.drop(1).forEach { lineTo(p(it).x, p(it).y) } }
        val area = Path().apply { addPath(line); lineTo(size.width, size.height); lineTo(0f, size.height); close() }
        drawPath(area, Brush.verticalGradient(listOf(accent.copy(alpha = 0.35f), Color.Transparent)))
        drawPath(line, accent, style = Stroke(2.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round))
        val top = points.maxBy { it.speedMs }
        drawCircle(Color.White, 4.dp.toPx(), p(top))
    }
}

@Composable
fun ScoreRing(score: Int, modifier: Modifier = Modifier, label: String? = null) {
    val c = scoreColor(score)
    Box(modifier.aspectRatio(1f), contentAlignment = Alignment.Center) {
        Canvas(Modifier.matchParentSize()) {
            val st = size.minDimension * 0.09f
            val tl = Offset(st / 2, st / 2); val sz = Size(size.width - st, size.height - st)
            drawArc(Color.White.copy(alpha = 0.08f), 0f, 360f, false, tl, sz, style = Stroke(st))
            drawArc(c, -90f, 360f * score / 100, false, tl, sz, style = Stroke(st, cap = StrokeCap.Round))
        }
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text("$score", style = K.numeral, fontSize = 22.sp, letterSpacing = 0.sp, color = K.text)
            if (label != null) Text(label, fontSize = 9.sp, color = K.muted)
        }
    }
}

private val dateFmt get() = DateTimeFormatter.ofPattern("d MMMM, EEE HH:mm", Locale.getDefault())

fun fmtDate(ms: Long): String = Instant.ofEpochMilli(ms).atZone(ZoneId.systemDefault()).format(dateFmt)

/** Yolculuk kartı (liste için). */
@Composable
fun TripCard(t: TripRecord, imperial: Boolean, onClick: () -> Unit) {
    Row(
        Modifier.fillMaxWidth().clip(RoundedCornerShape(24.dp)).background(K.surface)
            .border(1.dp, K.outline, RoundedCornerShape(24.dp)).clickable(onClick = onClick).padding(14.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.size(84.dp).clip(RoundedCornerShape(18.dp)).background(Color(0xFF0B0D11))) {
            RouteSketch(t.points, Modifier.fillMaxSize(), glow = false)
        }
        Spacer(Modifier.width(14.dp))
        Column(Modifier.weight(1f)) {
            Text(
                fmtDate(t.startedAt).replaceFirstChar { it.titlecase() } + (t.dest?.let { " → $it" } ?: ""),
                color = K.muted, fontSize = 12.sp, maxLines = 1, overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis,
            )
            Row(verticalAlignment = Alignment.Bottom) {
                Text(Fmt.distance(t.distanceMeters, imperial), style = K.numeral, fontSize = 26.sp, letterSpacing = 0.sp, color = K.text)
                Text(" " + Fmt.distanceUnit(imperial), color = K.muted, fontSize = 13.sp, modifier = Modifier.padding(bottom = 4.dp))
                Spacer(Modifier.width(12.dp))
                Text(Fmt.duration(t.durationMs), color = K.text, fontSize = 15.sp, modifier = Modifier.padding(bottom = 3.dp))
            }
            Text(
                "Ø ${Fmt.speed(t.avgSpeedMs.toFloat(), imperial)} · max ${Fmt.speed(t.maxSpeedMs, imperial)} ${Fmt.speedUnit(imperial)}" +
                    (t.carName?.let { " · $it" } ?: ""),
                color = K.muted, fontSize = 12.sp, maxLines = 1,
            )
        }
        Spacer(Modifier.width(10.dp))
        ScoreRing(t.score, Modifier.size(52.dp))
    }
}

/** Yolculuk ayrıntısı: büyük rota, hız grafiği, skor ve olaylar. */
@Composable
fun TripDetailScreen(t: TripRecord, imperial: Boolean, onDelete: () -> Unit, onBack: () -> Unit) {
    val accent = LocalAccent.current
    val insets = WindowInsets.safeDrawing.asPaddingValues()
    Column(Modifier.fillMaxSize().background(K.bg).padding(top = insets.calculateTopPadding())) {
        Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            RoundIcon(R.drawable.ic_back, stringResource(R.string.back), onBack)
            Spacer(Modifier.width(12.dp))
            Text(fmtDate(t.startedAt).replaceFirstChar { it.titlecase() }, fontSize = 18.sp, fontWeight = FontWeight.SemiBold, color = K.text, modifier = Modifier.weight(1f), maxLines = 1)
            TextButton(onClick = onDelete) { Text(stringResource(R.string.delete), color = K.muted) }
        }
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Box(
                Modifier.fillMaxWidth().aspectRatio(1f).clip(RoundedCornerShape(30.dp))
                    .background(Brush.radialGradient(listOf(Color(0xFF151922), Color(0xFF07080B)))),
            ) {
                RouteSketch(t.points, Modifier.fillMaxSize().padding(8.dp), events = t.events)
                Row(Modifier.align(Alignment.BottomStart).padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                    Box(Modifier.size(width = 80.dp, height = 6.dp).clip(RoundedCornerShape(3.dp))
                        .background(Brush.horizontalGradient(listOf(GaugeColors.green, GaugeColors.yellow, GaugeColors.red))))
                    Spacer(Modifier.width(8.dp))
                    Text(stringResource(R.string.trips_speed_legend), color = GaugeColors.muted, fontSize = 11.sp)
                }
            }
            KCard {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    ScoreRing(t.score, Modifier.size(84.dp), stringResource(R.string.trips_score))
                    Spacer(Modifier.width(18.dp))
                    Column(Modifier.weight(1f)) {
                        Text(stringResource(when { t.score >= 85 -> R.string.trips_score_great; t.score >= 65 -> R.string.trips_score_ok; else -> R.string.trips_score_low }),
                            color = K.text, fontSize = 17.sp, fontWeight = FontWeight.SemiBold)
                        Text(stringResource(R.string.trips_events, t.harshAccel, t.harshBrake), color = K.muted, fontSize = 13.sp)
                        if (t.overSpeedSec > 0) Text(stringResource(R.string.trips_overspeed, Fmt.shortDuration(t.overSpeedSec * 1000L)), color = K.muted, fontSize = 13.sp)
                    }
                }
            }
            KCard {
                Row {
                    StatBlock(stringResource(R.string.drive_distance), Fmt.distance(t.distanceMeters, imperial), Fmt.distanceUnit(imperial), Modifier.weight(1f))
                    StatBlock(stringResource(R.string.drive_time), Fmt.duration(t.durationMs), null, Modifier.weight(1f))
                }
                Spacer(Modifier.height(12.dp))
                Row {
                    StatBlock(stringResource(R.string.drive_avg), "${Fmt.speed(t.avgSpeedMs.toFloat(), imperial)}", Fmt.speedUnit(imperial), Modifier.weight(1f))
                    StatBlock(stringResource(R.string.drive_max), "${Fmt.speed(t.maxSpeedMs, imperial)}", Fmt.speedUnit(imperial), Modifier.weight(1f))
                }
            }
            CopilotTripCard(t)
            AnalysisCard(t)
            if (t.events.isNotEmpty()) EventTimeline(t.events)
            KCard {
                SectionLabel(stringResource(R.string.trips_speed_chart))
                Spacer(Modifier.height(12.dp))
                SpeedChart(t.points, imperial, accent, Modifier.fillMaxWidth().height(140.dp))
            }
            Spacer(Modifier.height(insets.calculateBottomPadding() + 16.dp))
        }
    }
}

@Composable
private fun StatBlock(label: String, value: String, unit: String?, modifier: Modifier, size: Int = 28) {
    Column(modifier) {
        Text(label, color = K.muted, fontSize = 12.sp, maxLines = 1)
        Row(verticalAlignment = Alignment.Bottom) {
            Text(value, style = K.numeral, fontSize = size.sp, letterSpacing = 0.sp, color = K.text, maxLines = 1)
            if (unit != null) Text(" $unit", color = K.muted, fontSize = 13.sp, modifier = Modifier.padding(bottom = 4.dp))
        }
    }
}

/** Fren, manevra ve sinyal özeti. */
@Composable
fun AnalysisCard(t: TripRecord) {
    val a = t.analysis
    val loc = currentLocale()
    KCard {
        SectionLabel(stringResource(R.string.an_title))
        Spacer(Modifier.height(14.dp))
        Text(stringResource(R.string.an_braking), color = K.muted, fontSize = 12.sp)
        Spacer(Modifier.height(6.dp))
        Row {
            StatBlock(stringResource(R.string.an_brakes), "${a.brakeCount}", null, Modifier.weight(1f), 22)
            StatBlock(stringResource(R.string.an_hard), "${a.hardBrakes}", null, Modifier.weight(1f), 22)
            StatBlock(stringResource(R.string.an_brake_time), Fmt.shortDuration(a.brakeTimeMs), null, Modifier.weight(1f), 22)
            StatBlock(stringResource(R.string.an_max_decel), String.format(loc, "%.2f", a.maxDecel / 9.81f), "g", Modifier.weight(1f), 22)
        }
        Spacer(Modifier.height(16.dp))
        Text(stringResource(R.string.an_maneuvers), color = K.muted, fontSize = 12.sp)
        Spacer(Modifier.height(6.dp))
        Row {
            StatBlock("↰ " + stringResource(R.string.an_left), "${a.turnsLeft}", null, Modifier.weight(1f), 22)
            StatBlock("↱ " + stringResource(R.string.an_right), "${a.turnsRight}", null, Modifier.weight(1f), 22)
            StatBlock("⇄ " + stringResource(R.string.an_lane), "${a.laneChanges}", null, Modifier.weight(1f), 22)
        }
        Spacer(Modifier.height(16.dp))
        Text(stringResource(R.string.an_signal), color = K.muted, fontSize = 12.sp)
        Spacer(Modifier.height(8.dp))
        val rate = a.signalRate
        if (!a.signalDetection) {
            Text(stringResource(R.string.an_signal_off), color = K.muted, fontSize = 13.sp, lineHeight = 18.sp)
        } else if (rate == null) {
            Text(stringResource(R.string.an_signal_none), color = K.muted, fontSize = 13.sp)
        } else {
            Row(verticalAlignment = Alignment.CenterVertically) {
                ScoreRing(rate, Modifier.size(64.dp), "%")
                Spacer(Modifier.width(14.dp))
                Column {
                    Text(stringResource(R.string.an_signal_rate, rate), color = K.text, fontSize = 16.sp, fontWeight = FontWeight.SemiBold)
                    Text(stringResource(R.string.an_signal_counts, a.signaledManeuvers, a.unsignaledManeuvers), color = K.muted, fontSize = 13.sp)
                }
            }
        }
        Spacer(Modifier.height(10.dp))
        Text(stringResource(R.string.an_disclaimer), color = K.faint, fontSize = 11.sp, lineHeight = 15.sp)
    }
}

/** Rota üzerinde yol darbesi işareti. */
val BumpColor = Color(0xFFB98CFF)

fun com.mutemetkafasi.kokpit.data.DriveEvent.labelRes(): Int = when (type) {
    com.mutemetkafasi.kokpit.data.DriveEvent.Type.BRAKE -> R.string.ev_brake
    com.mutemetkafasi.kokpit.data.DriveEvent.Type.HARD_BRAKE -> R.string.ev_hard_brake
    com.mutemetkafasi.kokpit.data.DriveEvent.Type.TURN_LEFT -> R.string.ev_turn_left
    com.mutemetkafasi.kokpit.data.DriveEvent.Type.TURN_RIGHT -> R.string.ev_turn_right
    com.mutemetkafasi.kokpit.data.DriveEvent.Type.LANE_LEFT -> R.string.ev_lane_left
    com.mutemetkafasi.kokpit.data.DriveEvent.Type.LANE_RIGHT -> R.string.ev_lane_right
    com.mutemetkafasi.kokpit.data.DriveEvent.Type.BUMP -> R.string.ev_bump
}

/** Olayların zaman çizelgesi (ani frenler ve manevralar). */
@Composable
private fun EventTimeline(events: List<com.mutemetkafasi.kokpit.data.DriveEvent>) {
    val shown = events.filter { it.type != com.mutemetkafasi.kokpit.data.DriveEvent.Type.BRAKE }.take(40)
    if (shown.isEmpty()) return
    val loc = currentLocale()
    KCard {
        SectionLabel(stringResource(R.string.ev_title))
        Spacer(Modifier.height(8.dp))
        shown.forEach { e ->
            val col = when {
                e.type == com.mutemetkafasi.kokpit.data.DriveEvent.Type.HARD_BRAKE -> GaugeColors.red
                e.type == com.mutemetkafasi.kokpit.data.DriveEvent.Type.BUMP -> BumpColor
                e.signaled == false -> GaugeColors.yellow
                e.signaled == true -> GaugeColors.green
                else -> K.muted
            }
            Row(Modifier.fillMaxWidth().padding(vertical = 7.dp), verticalAlignment = Alignment.CenterVertically) {
                Text(String.format(loc, "%02d:%02d", e.tMs / 60_000, e.tMs / 1000 % 60), style = K.numeral, fontSize = 13.sp, letterSpacing = 0.sp, color = K.muted)
                Spacer(Modifier.width(12.dp))
                Box(Modifier.size(9.dp).clip(RoundedCornerShape(5.dp)).background(col))
                Spacer(Modifier.width(10.dp))
                Text(stringResource(e.labelRes()), color = K.text, fontSize = 14.sp, modifier = Modifier.weight(1f))
                val tail = when {
                    e.type == com.mutemetkafasi.kokpit.data.DriveEvent.Type.HARD_BRAKE -> String.format(loc, "%.2f g", e.value / 9.81f)
                    e.signaled == true -> stringResource(R.string.ev_signaled)
                    e.signaled == false -> stringResource(R.string.ev_unsignaled)
                    else -> ""
                }
                Text(tail, color = col, fontSize = 12.sp)
            }
        }
    }
}
