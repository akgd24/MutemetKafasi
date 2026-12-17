package com.mutemetkafasi.kokpit.ui

import android.os.SystemClock
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.runtime.withFrameMillis
import com.mutemetkafasi.kokpit.R
import com.mutemetkafasi.kokpit.data.PerfHint
import com.mutemetkafasi.kokpit.data.PerfHistory
import com.mutemetkafasi.kokpit.data.PerfPhase
import com.mutemetkafasi.kokpit.data.PerfResult
import com.mutemetkafasi.kokpit.data.PerfState
import com.mutemetkafasi.kokpit.data.PerfTest
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale

fun PerfTest.labelRes() = when (this) {
    PerfTest.ZERO_100 -> R.string.perf_0_100
    PerfTest.MID_80_120 -> R.string.perf_80_120
    PerfTest.QUARTER_MILE -> R.string.perf_402
    PerfTest.BRAKE_100_0 -> R.string.perf_brake
}

private fun fmtSec(s: Double) = String.format(Locale.getDefault(), "%.2f", s)

/** Sonucun ana değeri: fren testinde mesafe, diğerlerinde süre. */
@Composable
fun perfHeadline(r: PerfResult): String =
    if (r.test == PerfTest.BRAKE_100_0) "${String.format(currentLocale(), "%.1f", r.meters ?: 0.0)} m"
    else "${fmtSec(r.seconds)} ${stringResource(R.string.unit_sec)}"

/**
 * Performans ölçümü: test seçimi, dev sayaç, aşama ipuçları, sonuç ve en iyi dereceler.
 * İlk açılışta güvenlik uyarısı gösterilir.
 */
@Composable
fun PerformanceScreen(
    state: PerfState,
    results: List<PerfResult>,
    gpsReady: Boolean,
    onSelect: (PerfTest) -> Unit,
    onArm: () -> Unit,
    onCancel: () -> Unit,
    onBack: () -> Unit,
    acknowledged: Boolean,
    onAcknowledge: () -> Unit,
) {
    val accent = LocalAccent.current
    val insets = WindowInsets.safeDrawing.asPaddingValues()
    // Koşu sırasında sayaç kare kare akar
    var nowMs by remember { mutableLongStateOf(SystemClock.elapsedRealtime()) }
    LaunchedEffect(state.phase) {
        while (state.phase == PerfPhase.RUNNING) withFrameMillis { nowMs = SystemClock.elapsedRealtime() }
    }
    val elapsed = when (state.phase) {
        PerfPhase.RUNNING -> (nowMs - state.startedAt).coerceAtLeast(0) / 1000.0
        PerfPhase.DONE -> state.result?.seconds ?: 0.0
        else -> 0.0
    }

    Column(Modifier.fillMaxSize().background(Color.Black).padding(top = insets.calculateTopPadding())) {
        Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            RoundIcon(R.drawable.ic_back, stringResource(R.string.back), onBack)
            Spacer(Modifier.width(12.dp))
            Text(stringResource(R.string.perf_title), fontSize = 22.sp, fontWeight = FontWeight.SemiBold, color = GaugeColors.text)
        }
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(horizontal = 16.dp)) {
            Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                PerfTest.entries.forEach { t ->
                    val on = t == state.test
                    Text(
                        stringResource(t.labelRes()), color = if (on) Color.Black else GaugeColors.text, fontSize = 15.sp,
                        fontWeight = if (on) FontWeight.Bold else FontWeight.Normal,
                        modifier = Modifier.clip(RoundedCornerShape(14.dp)).background(if (on) accent else Color(0xFF15181E))
                            .clickable(enabled = state.phase != PerfPhase.RUNNING) { onSelect(t) }
                            .padding(horizontal = 16.dp, vertical = 10.dp),
                    )
                }
            }
            Spacer(Modifier.height(22.dp))

            // Sayaç
            val phaseColor = when (state.phase) {
                PerfPhase.RUNNING -> accent
                PerfPhase.DONE -> GaugeColors.green
                PerfPhase.WAITING -> GaugeColors.yellow
                PerfPhase.IDLE -> GaugeColors.muted
            }
            Column(
                Modifier.fillMaxWidth().clip(RoundedCornerShape(32.dp))
                    .background(Brush.verticalGradient(listOf(phaseColor.copy(alpha = 0.14f), Color(0xFF0B0D11))))
                    .border(1.dp, phaseColor.copy(alpha = 0.35f), RoundedCornerShape(32.dp))
                    .padding(vertical = 28.dp, horizontal = 20.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(Modifier.size(10.dp).clip(CircleShape).background(phaseColor))
                    Spacer(Modifier.width(8.dp))
                    Text(hintText(state), color = phaseColor, fontSize = 15.sp, fontWeight = FontWeight.SemiBold, letterSpacing = 1.sp)
                }
                Spacer(Modifier.height(10.dp))
                val big = if (state.test == PerfTest.BRAKE_100_0 && state.phase == PerfPhase.DONE)
                    String.format(currentLocale(), "%.1f", state.result?.meters ?: 0.0) else fmtSec(elapsed)
                Text(big, style = K.numeral.copy(fontWeight = FontWeight.Bold), fontSize = 96.sp, lineHeight = 96.sp, color = GaugeColors.text)
                Text(
                    if (state.test == PerfTest.BRAKE_100_0 && state.phase == PerfPhase.DONE) stringResource(R.string.unit_meters)
                    else stringResource(R.string.unit_seconds), color = GaugeColors.muted, fontSize = 15.sp,
                )
                Spacer(Modifier.height(18.dp))
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly) {
                    LiveStat(stringResource(R.string.perf_speed), "${state.speedKmh.toInt()}", stringResource(R.string.unit_kmh))
                    if (state.test == PerfTest.QUARTER_MILE || state.test == PerfTest.BRAKE_100_0)
                        LiveStat(stringResource(R.string.drive_distance), "${state.distance.toInt()}", "m")
                    state.result?.trapKmh?.let { LiveStat(stringResource(R.string.perf_trap), "${it.toInt()}", stringResource(R.string.unit_kmh)) }
                }
                if (state.phase == PerfPhase.DONE) state.result?.let { r ->
                    val best = PerfHistory.best(results, r.test)
                    if (best?.id == r.id) {
                        Spacer(Modifier.height(14.dp))
                        Text(
                            "★ " + stringResource(R.string.perf_new_best), color = Color.Black, fontWeight = FontWeight.Bold,
                            modifier = Modifier.clip(RoundedCornerShape(10.dp)).background(GaugeColors.yellow).padding(horizontal = 14.dp, vertical = 6.dp),
                        )
                    }
                }
            }
            Spacer(Modifier.height(16.dp))
            if (!gpsReady) {
                Text(stringResource(R.string.perf_need_location), color = GaugeColors.yellow, fontSize = 14.sp)
                Spacer(Modifier.height(10.dp))
            }
            val running = state.phase == PerfPhase.WAITING || state.phase == PerfPhase.RUNNING
            Text(
                stringResource(if (running) R.string.cancel else if (state.phase == PerfPhase.DONE) R.string.perf_again else R.string.perf_start),
                color = if (running) GaugeColors.text else Color.Black, fontWeight = FontWeight.Bold, fontSize = 17.sp,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth().height(58.dp).clip(RoundedCornerShape(29.dp))
                    .background(if (running) Color(0xFF22262E) else accent)
                    .clickable(enabled = gpsReady) { if (running) onCancel() else onArm() }
                    .padding(top = 17.dp),
            )
            Spacer(Modifier.height(10.dp))
            Text(stringResource(R.string.perf_accuracy), color = GaugeColors.muted, fontSize = 12.sp, lineHeight = 17.sp)

            // En iyi dereceler ve geçmiş
            Spacer(Modifier.height(24.dp))
            Text(stringResource(R.string.perf_best).upper(), style = K.label, color = GaugeColors.muted)
            Spacer(Modifier.height(10.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                PerfTest.entries.forEach { t ->
                    val b = PerfHistory.best(results, t)
                    Column(
                        Modifier.weight(1f).clip(RoundedCornerShape(18.dp)).background(Color(0xFF12151A)).padding(12.dp),
                    ) {
                        Text(stringResource(t.labelRes()), color = GaugeColors.muted, fontSize = 11.sp, maxLines = 1)
                        Text(b?.let { perfHeadline(it) } ?: "—", style = K.numeral, fontSize = 17.sp, letterSpacing = 0.sp, color = GaugeColors.text, maxLines = 1)
                    }
                }
            }
            val mine = results.filter { it.test == state.test }.take(10)
            if (mine.isNotEmpty()) {
                Spacer(Modifier.height(20.dp))
                Text(stringResource(R.string.perf_history).upper(), style = K.label, color = GaugeColors.muted)
                val fmt = DateTimeFormatter.ofPattern("d MMM, HH:mm", currentLocale())
                mine.forEach { r ->
                    Row(Modifier.fillMaxWidth().padding(vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                        Column(Modifier.weight(1f)) {
                            Text(Instant.ofEpochMilli(r.at).atZone(ZoneId.systemDefault()).format(fmt), color = GaugeColors.text, fontSize = 14.sp)
                            r.carName?.let { Text(it, color = GaugeColors.muted, fontSize = 12.sp) }
                        }
                        Text(perfHeadline(r), style = K.numeral, fontSize = 18.sp, letterSpacing = 0.sp, color = GaugeColors.text)
                    }
                }
            }
            Spacer(Modifier.height(insets.calculateBottomPadding() + 24.dp))
        }
    }

    if (!acknowledged) {
        AlertDialog(
            onDismissRequest = onBack,
            containerColor = Color(0xFF14171D),
            title = { Text(stringResource(R.string.perf_safety_title), color = GaugeColors.text) },
            text = { Text(stringResource(R.string.perf_safety_body), color = GaugeColors.muted, lineHeight = 20.sp) },
            confirmButton = { TextButton(onClick = onAcknowledge) { Text(stringResource(R.string.perf_safety_ok), color = accent) } },
            dismissButton = { TextButton(onClick = onBack) { Text(stringResource(R.string.back), color = GaugeColors.muted) } },
        )
    }
}

@Composable
private fun LiveStat(label: String, value: String, unit: String) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(label.upper(), fontSize = 10.sp, letterSpacing = 1.4.sp, color = GaugeColors.muted)
        Row(verticalAlignment = Alignment.Bottom) {
            Text(value, style = K.numeral, fontSize = 26.sp, letterSpacing = 0.sp, color = GaugeColors.text)
            Spacer(Modifier.width(3.dp))
            Text(unit, fontSize = 12.sp, color = GaugeColors.muted, modifier = Modifier.padding(bottom = 4.dp))
        }
    }
}

@Composable
private fun hintText(s: PerfState): String = when (s.phase) {
    PerfPhase.IDLE -> stringResource(R.string.perf_hint_idle)
    PerfPhase.DONE -> stringResource(R.string.perf_hint_done)
    PerfPhase.RUNNING -> stringResource(R.string.perf_hint_running)
    PerfPhase.WAITING -> when (s.hint) {
        PerfHint.STOP -> stringResource(R.string.perf_hint_stop)
        PerfHint.GO -> stringResource(R.string.perf_hint_go)
        PerfHint.BRAKE -> stringResource(R.string.perf_hint_brake)
        else -> stringResource(R.string.perf_hint_reach, s.test.from.toInt())
    }
}
