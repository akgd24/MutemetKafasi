package com.mutemetkafasi.kokpit.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mutemetkafasi.kokpit.R
import com.mutemetkafasi.kokpit.data.Fmt
import com.mutemetkafasi.kokpit.data.PerfHistory
import com.mutemetkafasi.kokpit.data.PerfResult
import com.mutemetkafasi.kokpit.data.PerfTest
import com.mutemetkafasi.kokpit.data.TripRecord

private val SpeedAlerts = listOf(0, 50, 70, 90, 110, 120, 130, 150)

fun LazyListScope.driveTab(
    speedKmh: Float,
    imperial: Boolean,
    trips: List<TripRecord>,
    perf: List<PerfResult>,
    speedAlert: Int,
    onDriveMode: (hud: Boolean) -> Unit,
    onPerformance: () -> Unit,
    onSpeedAlert: (Int) -> Unit,
    onTrip: (TripRecord) -> Unit,
    signalDetection: Boolean = false,
    onSignalDetection: (Boolean) -> Unit = {},
    copilot: com.mutemetkafasi.kokpit.data.CopilotPrefs = com.mutemetkafasi.kokpit.data.CopilotPrefs(),
    knownBumps: Int = 0,
    onCopilot: (com.mutemetkafasi.kokpit.data.CopilotPrefs) -> Unit = {},
    onClearRoad: () -> Unit = {},
) {
    item { TabTitle(R.string.tab_drive, R.string.drive_tab_subtitle) }
    item { DriveHero(speedKmh, imperial, speedAlert, onDriveMode) }
    item { CopilotSettingsCard(copilot, knownBumps, onCopilot, onClearRoad) }
    item { PerformanceCard(perf, onPerformance) }
    item { SpeedAlertCard(speedAlert, onSpeedAlert) }
    item { SignalCard(signalDetection, onSignalDetection) }
    if (trips.any { it.analysis.brakeCount + it.analysis.maneuvers > 0 }) item { HabitsCard(trips, imperial) }
    item { Spacer(Modifier.height(4.dp)); SectionLabel(stringResource(R.string.trips_title)) }
    if (trips.isEmpty()) {
        item { Text(stringResource(R.string.trips_empty), color = K.muted, fontSize = 14.sp, lineHeight = 20.sp, modifier = Modifier.padding(horizontal = 4.dp)) }
    } else {
        // Özet: toplam mesafe ve ortalama skor
        item {
            val km = trips.sumOf { it.distanceMeters }
            val avg = trips.map { it.score }.average().toInt()
            Row(Modifier.fillMaxWidth().padding(horizontal = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                Text(stringResource(R.string.trips_summary, trips.size, Fmt.distance(km, imperial) + " " + Fmt.distanceUnit(imperial)), color = K.muted, fontSize = 13.sp, modifier = Modifier.weight(1f))
                Text(stringResource(R.string.trips_avg_score, avg), color = scoreColor(avg), fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
            }
        }
        trips.take(30).forEach { t -> item(key = t.id) { TripCard(t, imperial) { onTrip(t) } } }
    }
}

/** Vitrin: siyah, ışıldayan bir kart; içinde canlı küçük gösterge. */
@Composable
private fun DriveHero(speedKmh: Float, imperial: Boolean, speedAlert: Int, onDriveMode: (Boolean) -> Unit) {
    val accent = LocalAccent.current
    Column(
        Modifier.fillMaxWidth().clip(RoundedCornerShape(32.dp))
            .background(Brush.radialGradient(listOf(accent.copy(alpha = 0.22f), Color(0xFF07080B)), radius = 900f))
            .border(1.dp, accent.copy(alpha = 0.35f), RoundedCornerShape(32.dp))
            .clickable { onDriveMode(false) }.padding(20.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text(stringResource(R.string.drive_mode_title).upper(), style = K.label, color = accent, letterSpacing = 3.sp)
                Spacer(Modifier.height(6.dp))
                Text(stringResource(R.string.drive_mode_tagline), color = Color.White, fontSize = 22.sp, fontWeight = FontWeight.SemiBold, lineHeight = 27.sp)
                Spacer(Modifier.height(6.dp))
                Text(stringResource(R.string.drive_mode_desc), color = GaugeColors.muted, fontSize = 13.sp, lineHeight = 18.sp)
            }
            Spacer(Modifier.width(8.dp))
            Speedometer2(
                Fmt.speed(speedKmh / 3.6f, imperial).toFloat(), if (imperial) 160f else 260f,
                Fmt.speedUnit(imperial), accent, false, Modifier.size(150.dp),
            )
        }
        Spacer(Modifier.height(16.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(
                stringResource(R.string.drive_mode_open), color = Color.Black, fontWeight = FontWeight.Bold, fontSize = 15.sp,
                modifier = Modifier.weight(1f).clip(RoundedCornerShape(24.dp)).background(accent)
                    .clickable { onDriveMode(false) }.padding(vertical = 14.dp),
                textAlign = androidx.compose.ui.text.style.TextAlign.Center,
            )
            Text(
                stringResource(R.string.drive_mode_hud), color = Color.White, fontWeight = FontWeight.SemiBold, fontSize = 15.sp,
                modifier = Modifier.clip(RoundedCornerShape(24.dp)).background(Color(0x26FFFFFF))
                    .clickable { onDriveMode(true) }.padding(horizontal = 22.dp, vertical = 14.dp),
            )
        }
    }
}

@Composable
private fun PerformanceCard(perf: List<PerfResult>, onOpen: () -> Unit) {
    val accent = LocalAccent.current
    KCard(Modifier.clickable(onClick = onOpen)) {
        SectionLabel(stringResource(R.string.perf_title)) {
            Icon(painterResource(R.drawable.ic_flag), null, tint = accent, modifier = Modifier.size(18.dp))
        }
        Spacer(Modifier.height(12.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            PerfTest.entries.forEach { t ->
                val b = PerfHistory.best(perf, t)
                Column(Modifier.weight(1f).clip(RoundedCornerShape(16.dp)).background(K.surfaceHi).padding(10.dp)) {
                    Text(stringResource(t.labelRes()), color = K.muted, fontSize = 11.sp, maxLines = 1)
                    Text(b?.let { perfHeadline(it) } ?: "—", style = K.numeral, fontSize = 15.sp, letterSpacing = 0.sp, color = K.text, maxLines = 1)
                }
            }
        }
        Spacer(Modifier.height(10.dp))
        Text(stringResource(R.string.perf_card_desc), color = K.muted, fontSize = 13.sp, lineHeight = 18.sp)
    }
}

@Composable
private fun SpeedAlertCard(value: Int, onChange: (Int) -> Unit) {
    KCard {
        SectionLabel(stringResource(R.string.speed_alert_title))
        Spacer(Modifier.height(10.dp))
        Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            SpeedAlerts.forEach { v ->
                val on = v == value
                Text(
                    if (v == 0) stringResource(R.string.off) else "$v",
                    color = if (on) K.onAccent else K.text, fontSize = 15.sp, fontWeight = if (on) FontWeight.Bold else FontWeight.Normal,
                    modifier = Modifier.clip(RoundedCornerShape(12.dp)).background(if (on) LocalAccent.current else K.surfaceHi)
                        .clickable { onChange(v) }.padding(horizontal = 16.dp, vertical = 10.dp),
                )
            }
        }
        Spacer(Modifier.height(10.dp))
        Text(stringResource(R.string.speed_alert_desc), color = K.muted, fontSize = 13.sp, lineHeight = 18.sp)
    }
}


@Composable
private fun SignalCard(on: Boolean, onChange: (Boolean) -> Unit) {
    KCard {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                SectionLabel(stringResource(R.string.signal_title))
                Spacer(Modifier.height(8.dp))
                Text(stringResource(R.string.signal_desc), color = K.muted, fontSize = 13.sp, lineHeight = 18.sp)
            }
            Spacer(Modifier.width(12.dp))
            androidx.compose.material3.Switch(
                checked = on, onCheckedChange = onChange,
                colors = androidx.compose.material3.SwitchDefaults.colors(checkedTrackColor = LocalAccent.current, checkedThumbColor = K.onAccent),
            )
        }
    }
}

/** Tüm yolculuklardan çıkan alışkanlıklar: 100 km'de fren, ani fren, şerit değiştirme ve sinyal kullanımı. */
@Composable
private fun HabitsCard(trips: List<TripRecord>, imperial: Boolean) {
    val km = trips.sumOf { it.distanceMeters } / 1000.0
    val per100 = if (km > 0) 100.0 / km else 0.0
    val brakes = trips.sumOf { it.analysis.brakeCount }
    val hard = trips.sumOf { it.analysis.hardBrakes }
    val lanes = trips.sumOf { it.analysis.laneChanges }
    val sig = trips.filter { it.analysis.signalDetection }
    val signaled = sig.sumOf { it.analysis.signaledManeuvers }
    val unsignaled = sig.sumOf { it.analysis.unsignaledManeuvers }
    val loc = currentLocale()
    KCard {
        SectionLabel(stringResource(R.string.habits_title))
        Spacer(Modifier.height(12.dp))
        Row {
            Habit(stringResource(R.string.habits_brakes_100), String.format(loc, "%.0f", brakes * per100), Modifier.weight(1f))
            Habit(stringResource(R.string.habits_hard_100), String.format(loc, "%.1f", hard * per100), Modifier.weight(1f))
            Habit(stringResource(R.string.habits_lanes_100), String.format(loc, "%.0f", lanes * per100), Modifier.weight(1f))
            Habit(
                stringResource(R.string.habits_signal), if (signaled + unsignaled > 0) "%${signaled * 100 / (signaled + unsignaled)}" else "—",
                Modifier.weight(1f),
            )
        }
        Spacer(Modifier.height(8.dp))
        Text(stringResource(R.string.habits_based_on, trips.size, Fmt.distance(km * 1000, imperial) + " " + Fmt.distanceUnit(imperial)), color = K.faint, fontSize = 12.sp)
    }
}

@Composable
private fun Habit(label: String, value: String, modifier: Modifier) {
    Column(modifier) {
        Text(value, style = K.numeral, fontSize = 22.sp, letterSpacing = 0.sp, color = K.text)
        Text(label, color = K.muted, fontSize = 11.sp, lineHeight = 14.sp)
    }
}
