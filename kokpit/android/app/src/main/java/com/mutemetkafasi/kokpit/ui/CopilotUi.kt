package com.mutemetkafasi.kokpit.ui

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalInspectionMode
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mutemetkafasi.kokpit.R
import com.mutemetkafasi.kokpit.data.CopilotLive
import com.mutemetkafasi.kokpit.data.CopilotPrefs
import com.mutemetkafasi.kokpit.data.CopilotWarning
import com.mutemetkafasi.kokpit.data.GhostLive
import com.mutemetkafasi.kokpit.data.TripHistory
import com.mutemetkafasi.kokpit.data.TripRecord
import com.mutemetkafasi.kokpit.data.ghostText
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.sin

// ───────────────────────────── Su bardağı ─────────────────────────────

private val WaterTop = Color(0xFF8FD8FF)
private val WaterDeep = Color(0xFF1C6FD1)

/**
 * Torpidodaki bir bardak su: yanal ivmeyle su yüzeyi yatar, boyuna ivmeyle dalgalanır.
 * 0,3 g'yi aşan hareketlerde su taşar ve bardaktan eksilir. Amaç: suyu dökmeden varmak.
 */
@Composable
fun WaterGlass(latG: Float, lonG: Float, water: Int, spills: Int, accent: Color, modifier: Modifier = Modifier, animated: Boolean = true, labels: Boolean = true) {
    val tilt by animateFloatAsState((latG * 1.6f).coerceIn(-0.9f, 0.9f), spring(dampingRatio = 0.35f, stiffness = Spring.StiffnessLow), label = "tilt")
    val surge by animateFloatAsState(abs(lonG).coerceAtMost(0.6f), spring(dampingRatio = 0.3f, stiffness = Spring.StiffnessLow), label = "surge")
    val level by animateFloatAsState(water / 100f, spring(stiffness = Spring.StiffnessVeryLow), label = "level")
    var phase by remember { mutableFloatStateOf(0f) }
    val still = !animated || LocalInspectionMode.current
    if (!still) LaunchedEffect(Unit) {
        var last = 0L
        while (true) withFrameNanos { n -> if (last != 0L) phase += (n - last) / 1e9f * 3.2f; last = n }
    }
    val spilling = abs(latG) > 0.3f || abs(lonG) > 0.3f
    Column(modifier, horizontalAlignment = Alignment.CenterHorizontally) {
        BoxWithConstraints(Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.Center) {
            val h = maxHeight; val w = minOf(maxWidth, h * 0.78f)
            Canvas(Modifier.size(w, h)) {
                val top = size.height * 0.06f; val bottom = size.height * 0.96f
                val tw = size.width * 0.86f; val bw = size.width * 0.62f
                val cx = size.width / 2
                val glass = Path().apply {
                    moveTo(cx - tw / 2, top); lineTo(cx + tw / 2, top)
                    lineTo(cx + bw / 2, bottom); lineTo(cx - bw / 2, bottom); close()
                }
                // Su: yüzey yatık bir çizgi + dalga
                val fillTop = bottom - (bottom - top) * 0.88f * level
                val amp = size.height * (0.012f + surge * 0.06f)
                val water = Path().apply {
                    val steps = 24
                    val left = cx - tw / 2 - 4; val right = cx + tw / 2 + 4
                    moveTo(left, bottom + 4)
                    for (i in 0..steps) {
                        val x = left + (right - left) * i / steps
                        val rel = (x - cx) / (tw / 2)
                        val y = fillTop + rel * tilt * size.height * 0.16f + sin(phase + rel * PI.toFloat() * 1.4f) * amp
                        lineTo(x, y)
                    }
                    lineTo(right, bottom + 4); close()
                }
                clipPath(glass) {
                    drawPath(water, Brush.verticalGradient(listOf(WaterTop, WaterDeep.copy(alpha = 0.55f)), fillTop, bottom))
                    // yüzeyde ince ışık çizgisi: vurgu rengi
                    drawPath(water, accent.copy(alpha = 0.10f))
                    // Işık yansıması
                    drawLine(Color.White.copy(alpha = 0.10f), Offset(cx - tw * 0.32f, top + 10), Offset(cx - bw * 0.30f, bottom - 10), size.width * 0.05f, StrokeCap.Round)
                }
                drawPath(glass, Color.White.copy(alpha = 0.55f), style = Stroke(size.width * 0.025f, join = StrokeJoin.Round))
                // Taşan damlalar
                if (spilling) {
                    val side = if (tilt >= 0) 1 else -1
                    for (k in 0..2) {
                        val f = ((phase * 0.9f + k * 0.33f) % 1f)
                        drawCircle(WaterTop, size.width * 0.03f, Offset(cx + side * (tw / 2 + f * size.width * 0.12f), top + f * f * size.height * 0.5f))
                    }
                }
            }
        }
        if (labels) {
            Spacer(Modifier.height(6.dp))
            Text(stringResource(R.string.glass_label, water), color = GaugeColors.text, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
            Text(
                if (spills == 0) stringResource(R.string.glass_clean) else stringResource(R.string.glass_spills, spills),
                color = if (spills == 0) GaugeColors.green else GaugeColors.muted, fontSize = 12.sp,
            )
        }
    }
}

// ───────────────────────────── Hayalet ─────────────────────────────

@Composable
fun GhostBadge(g: GhostLive, modifier: Modifier = Modifier) {
    val ahead = g.deltaMs < 0
    val col = if (g.lost) GaugeColors.muted else if (ahead) GaugeColors.green else GaugeColors.red
    Column(modifier, horizontalAlignment = Alignment.CenterHorizontally) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(painterResource(R.drawable.ic_ghost), null, tint = col, modifier = Modifier.size(14.dp))
            Spacer(Modifier.width(5.dp))
            Text(stringResource(R.string.ghost_label).upper(), fontSize = 10.sp, letterSpacing = 1.4.sp, color = GaugeColors.muted)
        }
        Text(
            if (g.lost) stringResource(R.string.ghost_lost) else ghostText(g.deltaMs),
            style = K.numeral, fontSize = 26.sp, letterSpacing = 0.sp, color = col,
        )
        // Rota ilerlemesi: sen ve hayalet
        Box(Modifier.width(110.dp).height(4.dp).clip(CircleShape).background(Color(0x22FFFFFF))) {
            Box(Modifier.fillMaxWidth(g.progress.coerceIn(0.02f, 1f)).height(4.dp).background(col))
        }
    }
}

@Composable
fun FatiguePill(level: Int, minutes: Int, modifier: Modifier = Modifier) {
    val col = when { level >= 80 -> GaugeColors.red; level >= 60 -> GaugeColors.yellow; else -> GaugeColors.muted }
    Row(
        modifier.clip(RoundedCornerShape(12.dp)).background(col.copy(alpha = 0.14f)).padding(horizontal = 10.dp, vertical = 4.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.size(6.dp).clip(CircleShape).background(col))
        Spacer(Modifier.width(6.dp))
        Text(stringResource(R.string.fatigue_pill, level, minutes), color = col, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
    }
}

// ───────────────────────────── Uyarı şeridi ─────────────────────────────

/** Sürüş Modu'nun üstünde beliren uyarı: bilinen çukur, yorgunluk, mola. 7 sn görünür. */
@Composable
fun CopilotBanner(w: CopilotWarning?, modifier: Modifier = Modifier, mirrored: Boolean = false) {
    var shown by remember { mutableStateOf<CopilotWarning?>(null) }
    LaunchedEffect(w?.id) { if (w != null) { shown = w; delay(if (w.kind.ordinal >= CopilotWarning.Kind.GHOST_START.ordinal) 4000 else 7000); shown = null } }
    val cur = shown
    AnimatedVisibility(cur != null, modifier.graphicsLayer { if (mirrored) scaleX = -1f },
        enter = slideInVertically { -it } + fadeIn(), exit = slideOutVertically { -it } + fadeOut()) {
        val warn = cur ?: return@AnimatedVisibility
        val (col, icon, title, sub) = when (warn.kind) {
            CopilotWarning.Kind.BUMP -> Quad(GaugeColors.yellow, R.drawable.ic_bump, stringResource(R.string.banner_bump), stringResource(R.string.banner_bump_sub, warn.distanceM))
            CopilotWarning.Kind.FATIGUE -> Quad(GaugeColors.yellow, R.drawable.ic_moon, stringResource(R.string.banner_fatigue), stringResource(R.string.banner_fatigue_sub))
            CopilotWarning.Kind.BREAK -> Quad(GaugeColors.red, R.drawable.ic_moon, stringResource(R.string.banner_break), stringResource(R.string.banner_break_sub))
            CopilotWarning.Kind.GHOST_START -> Quad(LocalAccent.current, R.drawable.ic_ghost, stringResource(R.string.banner_ghost_start), stringResource(R.string.banner_ghost_start_sub))
            CopilotWarning.Kind.GHOST_AHEAD -> Quad(GaugeColors.green, R.drawable.ic_ghost, stringResource(R.string.banner_ghost_ahead, ghostText(warn.deltaMs).drop(1)), stringResource(R.string.banner_ghost_progress, warn.distanceM))
            CopilotWarning.Kind.GHOST_BEHIND -> Quad(GaugeColors.red, R.drawable.ic_ghost, stringResource(R.string.banner_ghost_behind, ghostText(warn.deltaMs).drop(1)), stringResource(R.string.banner_ghost_progress, warn.distanceM))
        }
        Row(
            Modifier.clip(RoundedCornerShape(22.dp)).background(Color(0xEE0B0D11)).border(1.5.dp, col, RoundedCornerShape(22.dp))
                .padding(horizontal = 18.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(Modifier.size(40.dp).clip(CircleShape).background(col), contentAlignment = Alignment.Center) {
                Icon(painterResource(icon), null, tint = Color.Black, modifier = Modifier.size(22.dp))
            }
            Spacer(Modifier.width(14.dp))
            Column {
                Text(title, color = col, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                Text(sub, color = GaugeColors.text, fontSize = 14.sp)
            }
        }
    }
}

private data class Quad(val a: Color, val b: Int, val c: String, val d: String)

// ───────────────────────────── Yolculuk detayı ─────────────────────────────

/** Yolculuk ayrıntısında Yardımcı Pilot özeti: hayalet sonucu, yol kalitesi, bardak, yorgunluk. */
@Composable
fun CopilotTripCard(t: TripRecord) {
    val c = t.copilot
    if (c.roadScore < 0 && c.bumps == 0 && c.spills == 0 && c.ghostDeltaMs == null && c.fatigueMax == 0) return
    val ref = remember(c.ghostRefId) { TripHistory.trips.value.firstOrNull { it.id == c.ghostRefId } }
    KCard {
        SectionLabel(stringResource(R.string.copilot_title))
        c.ghostDeltaMs?.let { d ->
            Spacer(Modifier.height(14.dp))
            val rec = d < 0
            val col = if (rec) GaugeColors.green else GaugeColors.red
            Row(
                Modifier.fillMaxWidth().clip(RoundedCornerShape(20.dp))
                    .background(Brush.horizontalGradient(listOf(col.copy(alpha = 0.18f), Color.Transparent))).padding(14.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Icon(painterResource(R.drawable.ic_ghost), null, tint = col, modifier = Modifier.size(30.dp))
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    Text(stringResource(if (rec) R.string.ghost_new_record else R.string.ghost_slower), color = K.text, fontSize = 16.sp, fontWeight = FontWeight.SemiBold)
                    Text(
                        ref?.let { stringResource(R.string.ghost_vs, fmtDate(it.startedAt)) } ?: stringResource(R.string.ghost_vs_best),
                        color = K.muted, fontSize = 12.sp, maxLines = 1,
                    )
                }
                Text(ghostText(d), style = K.numeral, fontSize = 26.sp, letterSpacing = 0.sp, color = col)
            }
        }
        Spacer(Modifier.height(16.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            if (c.roadScore >= 0) CopilotTile(Modifier.weight(1f)) {
                ScoreRing(c.roadScore, Modifier.size(58.dp))
                Spacer(Modifier.height(8.dp))
                Text(stringResource(R.string.copilot_road), color = K.text, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                Text(stringResource(R.string.copilot_bumps, c.bumps, c.hardBumps), color = K.muted, fontSize = 12.sp)
            }
            CopilotTile(Modifier.weight(1f)) {
                WaterGlass(0f, 0f, c.water, c.spills, LocalAccent.current, Modifier.size(58.dp), animated = false, labels = false)
                Spacer(Modifier.height(8.dp))
                Text(stringResource(R.string.glass_label, c.water), color = K.text, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                Text(
                    if (c.spills == 0) stringResource(R.string.glass_clean) else stringResource(R.string.glass_spills, c.spills),
                    color = if (c.spills == 0) GaugeColors.green else K.muted, fontSize = 12.sp,
                )
            }
        }
        if (c.fatigueMax > 0 || c.warnings > 0) {
            Spacer(Modifier.height(12.dp))
            Text(
                stringResource(R.string.copilot_fatigue_max, c.fatigueMax) +
                    (if (c.warnings > 0) " · " + stringResource(R.string.copilot_warnings, c.warnings) else ""),
                color = K.muted, fontSize = 13.sp,
            )
        }
    }
}

@Composable
private fun CopilotTile(modifier: Modifier, content: @Composable () -> Unit) {
    Column(
        modifier.clip(RoundedCornerShape(20.dp)).background(K.surfaceHi).padding(14.dp),
        horizontalAlignment = Alignment.Start,
    ) { content() }
}

// ───────────────────────────── Ayarlar ─────────────────────────────

/** Sürüş sekmesinde: Yardımcı Pilot özellikleri ve yol hafızası. */
@Composable
fun CopilotSettingsCard(prefs: CopilotPrefs, knownBumps: Int, onChange: (CopilotPrefs) -> Unit, onClearRoad: () -> Unit) {
    val accent = LocalAccent.current
    KCard(
        Modifier.border(1.dp, Brush.linearGradient(listOf(accent.copy(alpha = 0.6f), Color.Transparent)), RoundedCornerShape(28.dp)),
    ) {
        SectionLabel(stringResource(R.string.copilot_title))
        Spacer(Modifier.height(8.dp))
        Text(stringResource(R.string.copilot_desc), color = K.muted, fontSize = 13.sp, lineHeight = 18.sp)
        Spacer(Modifier.height(10.dp))
        Toggle(R.drawable.ic_ghost, R.string.copilot_ghost, R.string.copilot_ghost_desc, prefs.ghost) { onChange(prefs.copy(ghost = it)) }
        Toggle(R.drawable.ic_bump, R.string.copilot_bumps_t, R.string.copilot_bumps_desc, prefs.bumps) { onChange(prefs.copy(bumps = it)) }
        Toggle(R.drawable.ic_moon, R.string.copilot_fatigue, R.string.copilot_fatigue_desc, prefs.fatigue) { onChange(prefs.copy(fatigue = it)) }
        Spacer(Modifier.height(6.dp))
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(if (knownBumps == 0) stringResource(R.string.copilot_memory_empty) else stringResource(R.string.copilot_memory, knownBumps), color = K.faint, fontSize = 12.sp, modifier = Modifier.weight(1f))
            if (knownBumps > 0) Text(
                stringResource(R.string.copilot_memory_clear), color = K.muted, fontSize = 12.sp,
                modifier = Modifier.clip(RoundedCornerShape(10.dp)).clickable(onClick = onClearRoad).padding(8.dp),
            )
        }
    }
}

@Composable
private fun Toggle(icon: Int, title: Int, desc: Int, on: Boolean, onChange: (Boolean) -> Unit) {
    Row(Modifier.fillMaxWidth().clickable { onChange(!on) }.padding(vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
        PlaceIcon(icon, size = 38)
        Spacer(Modifier.width(12.dp))
        Column(Modifier.weight(1f)) {
            Text(stringResource(title), color = K.text, fontSize = 15.sp, fontWeight = FontWeight.Medium)
            Text(stringResource(desc), color = K.muted, fontSize = 12.sp, lineHeight = 16.sp)
        }
        Spacer(Modifier.width(8.dp))
        Switch(
            checked = on, onCheckedChange = onChange,
            colors = SwitchDefaults.colors(checkedTrackColor = LocalAccent.current, checkedThumbColor = K.onAccent),
        )
    }
}

/** Yolculuk sona erince sunulacak canlı değer yoksa (önizleme) boş. */
val CopilotLive.hasAnything get() = ghost != null || fatigue >= 40
