package com.mutemetkafasi.kokpit.ui

import android.app.Activity
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.mutemetkafasi.kokpit.R
import com.mutemetkafasi.kokpit.data.BuiltinSound
import com.mutemetkafasi.kokpit.data.Fmt
import com.mutemetkafasi.kokpit.data.GState
import com.mutemetkafasi.kokpit.data.SoundChoice
import com.mutemetkafasi.kokpit.data.SoundPlayer
import com.mutemetkafasi.kokpit.data.TripState
import com.mutemetkafasi.kokpit.data.Vehicle
import com.mutemetkafasi.kokpit.data.VehicleState
import com.mutemetkafasi.kokpit.data.WeatherSnapshot
import kotlinx.coroutines.delay
import com.mutemetkafasi.kokpit.data.ghostText
import java.time.LocalTime
import java.time.format.DateTimeFormatter

/** Sürüş Modu'nun sağ göstergesi. */
enum class RightGauge { AUTO, RPM, G, GLASS }

/** Sürüş Modu'nda gösterilen anlık veriler (test ve önizleme için dışarıdan verilebilir). */
data class DriveData(
    val trip: TripState,
    val vehicle: VehicleState,
    val g: GState,
    val weather: WeatherSnapshot?,
    val imperial: Boolean,
    val speedAlert: Int,
    val now: LocalTime = LocalTime.now(),
    val live: com.mutemetkafasi.kokpit.data.AnalyzerLive = com.mutemetkafasi.kokpit.data.AnalyzerLive(),
)

/**
 * Tam ekran Sürüş Modu: dijital gösterge paneli ya da ön cama yansıtılan HUD.
 * Ekran açık kalır, sistem çubukları gizlenir; dokununca kontroller 4 sn görünür.
 */
@Composable
fun DriveModeScreen(
    data: DriveData,
    hud: Boolean,
    onHud: (Boolean) -> Unit,
    onClose: () -> Unit,
    onCalibrate: () -> Unit,
    immersive: Boolean = true,
) {
    val accent = LocalAccent.current
    val view = LocalView.current
    val ctx = LocalContext.current
    if (immersive) DisposableEffect(Unit) {
        view.keepScreenOn = true
        val window = (ctx as? Activity)?.window
        val ctl = window?.let { WindowCompat.getInsetsController(it, view) }
        ctl?.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        ctl?.hide(WindowInsetsCompat.Type.systemBars())
        onDispose {
            view.keepScreenOn = false
            ctl?.show(WindowInsetsCompat.Type.systemBars())
        }
    }

    // Hız uyarısı eşiği aşılınca bir kez ikaz çanı
    LaunchedEffect(data.trip.overSpeed) {
        if (data.trip.overSpeed) SoundPlayer.play(ctx, SoundChoice.Builtin(BuiltinSound.COCKPIT.id))
    }

    var controls by remember { mutableStateOf(true) }
    var poke by remember { mutableIntStateOf(0) }
    var right by remember { mutableStateOf(RightGauge.AUTO) }
    LaunchedEffect(poke) { controls = true; delay(4000); controls = false }

    Box(
        Modifier.fillMaxSize().background(Color.Black)
            .clickable(remember { MutableInteractionSource() }, null) { poke++ },
    ) {
        if (hud) HudLayout(data, accent)
        else ClusterLayout(data, accent, right)

        // Yardımcı Pilot uyarısı (üst orta): bilinen çukur, yorgunluk, mola
        CopilotBanner(data.live.copilot.warning, Modifier.align(Alignment.TopCenter).padding(top = 72.dp), mirrored = hud)

        // Sinyal göstergesi ve son olay bildirimi (alt orta)
        LiveBadges(data.live, Modifier.align(Alignment.BottomCenter).padding(bottom = 14.dp), mirrored = hud)

        AnimatedVisibility(controls, enter = fadeIn(), exit = fadeOut(), modifier = Modifier.fillMaxWidth()) {
            Row(
                Modifier.fillMaxWidth().background(Brush.verticalGradient(listOf(Color.Black.copy(alpha = 0.8f), Color.Transparent)))
                    .padding(horizontal = 20.dp, vertical = 14.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                DriveButton(R.drawable.ic_close, stringResource(R.string.drive_mode_close), onClick = onClose)
                Spacer(Modifier.weight(1f))
                if (!hud) {
                    DriveChip(
                        stringResource(
                            when (right) {
                                RightGauge.AUTO -> R.string.drive_mode_right_auto
                                RightGauge.RPM -> R.string.rpm_label
                                RightGauge.G -> R.string.drive_mode_g
                                RightGauge.GLASS -> R.string.drive_mode_glass
                            }
                        ),
                    ) { right = RightGauge.entries[(right.ordinal + 1) % RightGauge.entries.size]; poke++ }
                    Spacer(Modifier.width(10.dp))
                    DriveChip(stringResource(R.string.drive_mode_calibrate)) { onCalibrate(); poke++ }
                    Spacer(Modifier.width(10.dp))
                }
                DriveChip(stringResource(if (hud) R.string.drive_mode_cluster else R.string.drive_mode_hud), highlight = !hud) {
                    onHud(!hud); poke++
                }
            }
        }
    }
}

@Composable
private fun DriveButton(icon: Int, desc: String, onClick: () -> Unit) {
    Box(
        Modifier.size(48.dp).clip(CircleShape).background(Color(0x33FFFFFF)).clickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { Icon(painterResource(icon), desc, tint = Color.White, modifier = Modifier.size(20.dp)) }
}

@Composable
private fun DriveChip(text: String, highlight: Boolean = false, onClick: () -> Unit) {
    Text(
        text, color = if (highlight) Color.Black else Color.White, fontSize = 14.sp, fontWeight = FontWeight.SemiBold,
        modifier = Modifier.clip(RoundedCornerShape(24.dp))
            .background(if (highlight) LocalAccent.current else Color(0x33FFFFFF))
            .clickable(onClick = onClick).padding(horizontal = 18.dp, vertical = 12.dp),
    )
}

// ───────────────────────────── Gösterge paneli ─────────────────────────────

@Composable
private fun ClusterLayout(d: DriveData, accent: Color, right: RightGauge) {
    val (speedMs, _) = Vehicle.bestSpeed(d.vehicle, d.trip.speedMs)
    val speed = Fmt.speed(speedMs, d.imperial).toFloat()
    val max = if (d.imperial) 160f else 260f
    val alert = d.trip.overSpeed
    val rpm = d.vehicle.rpm
    val showRpm = when (right) { RightGauge.RPM -> true; RightGauge.G, RightGauge.GLASS -> false; RightGauge.AUTO -> rpm != null }
    // OBD yoksa varsayılan sağ gösterge su bardağı
    val showGlass = right == RightGauge.GLASS || (right == RightGauge.AUTO && rpm == null)
    val gLabels = listOf(
        stringResource(R.string.g_accel), stringResource(R.string.g_brake),
        stringResource(R.string.g_left), stringResource(R.string.g_right),
    )
    val letters = Fmt.compassLetters()

    BoxWithConstraints(Modifier.fillMaxSize()) {
        val landscape = maxWidth > maxHeight
        val centerW = maxWidth * 0.22f
        // Ortam ışığı: hızla birlikte vurgu rengi biraz yoğunlaşır
        Box(Modifier.fillMaxSize().background(
            Brush.radialGradient(listOf((if (alert) GaugeColors.red else accent).copy(alpha = 0.06f + 0.10f * (speed / max).coerceIn(0f, 1f)), Color.Transparent))
        ))
        val speedo: @Composable (Modifier) -> Unit = { m ->
            Speedometer2(
                speed, max, Fmt.speedUnit(d.imperial), accent, alert, m,
                caption = if (d.speedAlert > 0) "⚠ ${d.speedAlert}" else null,
            )
        }
        val rightGauge: @Composable (Modifier) -> Unit = { m ->
            if (showRpm) Tachometer(rpm ?: 0, accent, m, unit = stringResource(R.string.rpm_unit))
            else if (showGlass) WaterGlass(d.g.lat, d.g.lon, d.live.copilot.water, d.live.copilot.spills, accent, m.padding(vertical = 12.dp))
            else GMeter(d.g.lat, d.g.lon, d.g.trail, listOf(d.g.peakAccel, d.g.peakBrake, d.g.peakLeft, d.g.peakRight), gLabels, accent, m)
        }
        val center: @Composable (Modifier) -> Unit = { m -> CenterStack(d, accent, letters, m) }

        if (landscape) {
            Column(Modifier.fillMaxSize().padding(horizontal = 24.dp, vertical = 18.dp)) {
                if (showRpm && rpm != null) ShiftLights(rpm, Modifier.fillMaxWidth(0.42f).height(10.dp).align(Alignment.CenterHorizontally))
                Row(Modifier.fillMaxSize(), verticalAlignment = Alignment.CenterVertically) {
                    speedo(Modifier.fillMaxHeight().weight(1f))
                    center(Modifier.width(centerW))
                    rightGauge(Modifier.fillMaxHeight(0.82f).weight(1f))
                }
            }
        } else {
            Column(
                Modifier.fillMaxSize().padding(horizontal = 16.dp, vertical = 76.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                if (showRpm && rpm != null) ShiftLights(rpm, Modifier.fillMaxWidth(0.8f).height(10.dp))
                speedo(Modifier.fillMaxWidth())
                Row(Modifier.fillMaxWidth().weight(1f), verticalAlignment = Alignment.CenterVertically) {
                    center(Modifier.weight(1f))
                    rightGauge(Modifier.weight(1.1f))
                }
            }
        }
    }
}

@Composable
private fun CenterStack(d: DriveData, accent: Color, letters: List<String>, modifier: Modifier) {
    Column(modifier, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
        Text(d.now.format(DateTimeFormatter.ofPattern("HH:mm")), style = K.numeral, fontSize = 40.sp, color = GaugeColors.text)
        d.weather?.let {
            Text("${Fmt.temp(it.temp)}  ${it.place}", fontSize = 13.sp, color = GaugeColors.muted, maxLines = 1)
        }
        Spacer(Modifier.height(14.dp))
        HeadingTape(d.trip.bearing, accent, letters, Modifier.fillMaxWidth().height(44.dp))
        Spacer(Modifier.height(14.dp))
        val cp = d.live.copilot
        Metric(stringResource(R.string.drive_distance), "${Fmt.distance(d.trip.distanceMeters, d.imperial)} ${Fmt.distanceUnit(d.imperial)}")
        Metric(stringResource(R.string.drive_time), Fmt.duration(d.trip.elapsedMillis()))
        val ghost = cp.ghost
        if (ghost != null) GhostBadge(ghost, Modifier.padding(top = 6.dp))
        else Metric(stringResource(R.string.drive_max), "${Fmt.speed(d.trip.maxSpeedMs, d.imperial)} ${Fmt.speedUnit(d.imperial)}")
        if (cp.fatigue >= 40) FatiguePill(cp.fatigue, cp.drivingMin, Modifier.padding(top = 10.dp))
    }
}

@Composable
private fun Metric(label: String, value: String) {
    Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.padding(vertical = 5.dp)) {
        Text(label.upper(), fontSize = 10.sp, letterSpacing = 1.4.sp, color = GaugeColors.muted)
        Text(value, style = K.numeral, fontSize = 20.sp, letterSpacing = 0.sp, color = GaugeColors.text)
    }
}

// ───────────────────────────── HUD ─────────────────────────────

/**
 * HUD: telefon torpidoya ekranı yukarı bakacak şekilde konur; ön cama yansıyan görüntü
 * doğru okunsun diye her şey yatay aynalanır. Sade, dev rakamlar, saf siyah zemin.
 */
@Composable
private fun HudLayout(d: DriveData, accent: Color) {
    val (speedMs, _) = Vehicle.bestSpeed(d.vehicle, d.trip.speedMs)
    val speed = Fmt.speed(speedMs, d.imperial)
    val color = if (d.trip.overSpeed) GaugeColors.red else accent
    BoxWithConstraints(Modifier.fillMaxSize().graphicsLayer { scaleX = -1f }, contentAlignment = Alignment.Center) {
        val big = (minOf(maxWidth.value, maxHeight.value * 1.4f) * 0.42f).sp
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text("$speed", style = K.numeral.copy(fontWeight = FontWeight.Bold), fontSize = big, lineHeight = big, color = color)
            Text(Fmt.speedUnit(d.imperial), fontSize = 28.sp, color = color.copy(alpha = 0.8f))
            Spacer(Modifier.height(16.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(Fmt.compass(d.trip.bearing), fontSize = 34.sp, fontWeight = FontWeight.Bold, color = Color.White)
                d.vehicle.rpm?.let {
                    Spacer(Modifier.width(28.dp))
                    Text("${Fmt.rpm(it)} ${stringResource(R.string.rpm_unit)}", fontSize = 30.sp, color = Color.White, style = K.numeral)
                }
                d.live.copilot.ghost?.takeIf { !it.lost }?.let { g ->
                    Spacer(Modifier.width(28.dp))
                    Text(ghostText(g.deltaMs), fontSize = 34.sp, style = K.numeral, color = if (g.deltaMs < 0) GaugeColors.green else GaugeColors.red)
                }
            }
        }
    }
}

@Composable
private fun LiveBadges(live: com.mutemetkafasi.kokpit.data.AnalyzerLive, modifier: Modifier, mirrored: Boolean) {
    var shown by remember { mutableStateOf<com.mutemetkafasi.kokpit.data.DriveEvent?>(null) }
    LaunchedEffect(live.lastEvent) {
        val e = live.lastEvent ?: return@LaunchedEffect
        if (e.type == com.mutemetkafasi.kokpit.data.DriveEvent.Type.BRAKE) return@LaunchedEffect
        shown = e; delay(2500); shown = null
    }
    Row(modifier.graphicsLayer { if (mirrored) scaleX = -1f }, verticalAlignment = Alignment.CenterVertically) {
        if (live.signalDetection) {
            val on = live.signalActive
            Text(
                "◀ " + stringResource(R.string.signal_short) + " ▶", fontSize = 13.sp, fontWeight = FontWeight.SemiBold,
                color = if (on) Color.Black else GaugeColors.muted,
                modifier = Modifier.clip(RoundedCornerShape(12.dp)).background(if (on) GaugeColors.green else Color(0x22FFFFFF))
                    .padding(horizontal = 12.dp, vertical = 6.dp),
            )
        }
        shown?.let { e ->
            val col = when {
                e.type == com.mutemetkafasi.kokpit.data.DriveEvent.Type.HARD_BRAKE -> GaugeColors.red
                e.signaled == false -> GaugeColors.yellow
                else -> GaugeColors.green
            }
            Spacer(Modifier.width(10.dp))
            Text(
                stringResource(e.labelRes()) + when (e.signaled) { false -> " · " + stringResource(R.string.ev_unsignaled); true -> " · " + stringResource(R.string.ev_signaled); null -> "" },
                fontSize = 13.sp, fontWeight = FontWeight.SemiBold, color = Color.Black,
                modifier = Modifier.clip(RoundedCornerShape(12.dp)).background(col).padding(horizontal = 12.dp, vertical = 6.dp),
            )
        }
    }
}
