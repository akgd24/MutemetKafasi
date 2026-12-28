package com.mutemetkafasi.kokpit.ui

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.widget.Toast
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mutemetkafasi.kokpit.R
import com.mutemetkafasi.kokpit.data.Accent
import com.mutemetkafasi.kokpit.data.Fmt
import com.mutemetkafasi.kokpit.data.ObdStatus
import com.mutemetkafasi.kokpit.data.Scene
import com.mutemetkafasi.kokpit.data.Sky
import com.mutemetkafasi.kokpit.data.ThemeMode
import com.mutemetkafasi.kokpit.data.SpeedSource
import com.mutemetkafasi.kokpit.data.Vehicle
import com.mutemetkafasi.kokpit.data.VehicleState
import com.mutemetkafasi.kokpit.data.TripState
import com.mutemetkafasi.kokpit.data.TripSummary
import com.mutemetkafasi.kokpit.data.UserSettings
import com.mutemetkafasi.kokpit.data.WeatherSnapshot
import com.mutemetkafasi.kokpit.widget.ClockWidgetReceiver
import com.mutemetkafasi.kokpit.widget.TripWidgetReceiver
import com.mutemetkafasi.kokpit.widget.WeatherWidgetReceiver
import kotlinx.coroutines.delay
import java.time.LocalDateTime
import java.time.format.DateTimeFormatter
import kotlin.math.cos
import kotlin.math.sin

// ───────────────────────────── Temel parçalar ─────────────────────────────

@Composable
fun KCard(modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) {
    Column(
        modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(28.dp))
            .background(if (K.translucent) K.surface.copy(alpha = 0.80f) else K.surface)
            .border(1.dp, K.outline, RoundedCornerShape(28.dp))
            .padding(20.dp),
        content = content,
    )
}

@Composable
fun SectionLabel(text: String, trailing: @Composable (() -> Unit)? = null) {
    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.size(6.dp).clip(CircleShape).background(LocalAccent.current))
        Spacer(Modifier.width(8.dp))
        Text(text.upper(), style = K.label, color = K.muted, modifier = Modifier.weight(1f))
        trailing?.invoke()
    }
}

@Composable
private fun Stat(label: String, value: String, unit: String? = null, modifier: Modifier = Modifier) {
    Column(modifier) {
        Text(label, fontSize = 12.sp, color = K.muted)
        Row(verticalAlignment = Alignment.Bottom) {
            Text(value, style = K.numeral, fontSize = 22.sp, color = K.text)
            if (unit != null) {
                Spacer(Modifier.width(3.dp))
                Text(unit, fontSize = 12.sp, color = K.muted, modifier = Modifier.padding(bottom = 3.dp))
            }
        }
    }
}

@Composable
private fun rememberNow(periodMs: Long = 1000): LocalDateTime {
    var tick by remember { mutableLongStateOf(0L) }
    LaunchedEffect(Unit) {
        while (true) {
            delay(periodMs - System.currentTimeMillis() % periodMs)
            tick++
        }
    }
    return remember(tick) { LocalDateTime.now() }
}

// ───────────────────────────── Başlık ─────────────────────────────

@Composable
fun Header(onCustomize: () -> Unit = {}) {
    val now = rememberNow(60_000)
    val greeting = when (now.hour) {
        in 5..11 -> R.string.greeting_morning
        in 12..17 -> R.string.greeting_afternoon
        in 18..22 -> R.string.greeting_evening
        else -> R.string.greeting_night
    }
    Row(
        Modifier.fillMaxWidth().padding(horizontal = 4.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Column(Modifier.weight(1f)) {
            Text("KOKPİT", style = K.label, color = LocalAccent.current, letterSpacing = 4.sp)
            Text(stringResource(greeting), fontSize = 26.sp, fontWeight = FontWeight.SemiBold, color = K.text)
        }
        Box(
            Modifier.size(44.dp).clip(CircleShape).background(K.surfaceHi).clickable(onClick = onCustomize),
            contentAlignment = Alignment.Center,
        ) {
            Icon(
                painterResource(R.drawable.ic_tune), stringResource(R.string.customize_title),
                tint = LocalAccent.current, modifier = Modifier.size(22.dp),
            )
        }
    }
}

// ───────────────────────────── Saat ─────────────────────────────

@Composable
fun ClockCard(weather: WeatherSnapshot?) {
    val now = rememberNow()
    val locale = LocalConfiguration.current.locales[0]
    val accent = LocalAccent.current
    KCard {
        Row(verticalAlignment = Alignment.Bottom) {
            Text(
                now.format(DateTimeFormatter.ofPattern("HH:mm", locale)),
                style = K.numeral, fontSize = 84.sp, lineHeight = 84.sp, color = K.text,
            )
            Text(
                now.format(DateTimeFormatter.ofPattern("ss", locale)),
                style = K.numeral, fontSize = 22.sp, color = accent,
                modifier = Modifier.padding(start = 6.dp, bottom = 14.dp),
            )
        }
        Text(
            now.format(DateTimeFormatter.ofPattern("EEEE, d MMMM", locale)).replaceFirstChar { it.titlecase(locale) },
            fontSize = 17.sp, color = K.muted,
        )
        if (weather != null) {
            Spacer(Modifier.height(16.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Pill(R.drawable.ic_sunrise, weather.sunrise, Modifier.weight(1f))
                Pill(R.drawable.ic_sunset, weather.sunset, Modifier.weight(1f))
            }
        }
    }
}

@Composable
private fun Pill(icon: Int, text: String, modifier: Modifier = Modifier) {
    Row(
        modifier.clip(RoundedCornerShape(16.dp)).background(K.surfaceHi).padding(horizontal = 14.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(painterResource(icon), null, tint = LocalAccent.current, modifier = Modifier.size(18.dp))
        Spacer(Modifier.width(8.dp))
        Text(text, style = K.numeral, fontSize = 16.sp, letterSpacing = 0.sp, color = K.text)
    }
}

// ───────────────────────────── Konum izni ─────────────────────────────

@Composable
fun LocationCard(onAllow: () -> Unit) {
    KCard {
        SectionLabel(stringResource(R.string.location_title))
        Spacer(Modifier.height(10.dp))
        Text(stringResource(R.string.location_body), color = K.muted, fontSize = 15.sp, lineHeight = 21.sp)
        Spacer(Modifier.height(14.dp))
        Button(
            onClick = onAllow,
            colors = ButtonDefaults.buttonColors(containerColor = LocalAccent.current, contentColor = K.onAccent),
        ) { Text(stringResource(R.string.location_allow), fontWeight = FontWeight.SemiBold) }
    }
}

// ───────────────────────────── Hava ─────────────────────────────

@Composable
fun WeatherCard(
    weather: WeatherSnapshot?,
    imperial: Boolean,
    loading: Boolean,
    failed: Boolean,
    onRefresh: () -> Unit,
) {
    val accent = LocalAccent.current
    KCard(Modifier.clickable(onClick = onRefresh)) {
        SectionLabel(
            stringResource(R.string.label_weather) + (weather?.place?.takeIf { it.isNotBlank() }?.let { " · $it" } ?: ""),
        ) {
            if (loading) CircularProgressIndicator(Modifier.size(16.dp), color = accent, strokeWidth = 2.dp)
            else Icon(painterResource(R.drawable.ic_refresh), null, tint = K.faint, modifier = Modifier.size(18.dp))
        }
        if (weather == null) {
            Spacer(Modifier.height(14.dp))
            Text(
                stringResource(if (failed && !loading) R.string.weather_error else R.string.weather_loading),
                color = K.muted, fontSize = 15.sp,
            )
            return@KCard
        }
        Spacer(Modifier.height(8.dp))
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(Fmt.temp(weather.temp), style = K.numeral, fontSize = 72.sp, color = K.text)
            Spacer(Modifier.weight(1f))
            Box(
                Modifier.size(76.dp).clip(CircleShape).background(accent.copy(alpha = 0.12f)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(painterResource(weather.sky.iconRes), null, tint = accent, modifier = Modifier.size(42.dp))
            }
        }
        Text(
            stringResource(weather.sky.labelRes) + "  ·  ↑ ${Fmt.temp(weather.high)}  ↓ ${Fmt.temp(weather.low)}",
            color = K.muted, fontSize = 16.sp,
        )
        Spacer(Modifier.height(16.dp))
        Row {
            Stat(stringResource(R.string.weather_feels), Fmt.temp(weather.feelsLike), modifier = Modifier.weight(1f))
            Stat(stringResource(R.string.weather_humidity), stringResource(R.string.weather_humidity_value, weather.humidity), modifier = Modifier.weight(1f))
            Stat(
                stringResource(R.string.weather_wind), "${weather.wind.toInt()}", Fmt.windUnit(imperial),
                Modifier.weight(1f),
            )
        }
        if (weather.hours.isNotEmpty()) {
            Spacer(Modifier.height(16.dp))
            Row(
                Modifier.fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(K.surfaceHi)
                    .padding(vertical = 12.dp),
            ) {
                weather.hours.forEach { h ->
                    Column(Modifier.weight(1f), horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("%02d".format(h.hour), fontSize = 12.sp, color = K.muted)
                        Spacer(Modifier.height(6.dp))
                        Icon(
                            painterResource(Sky.fromWmo(h.code, h.hour in 7..18).iconRes), null,
                            tint = K.text, modifier = Modifier.size(20.dp),
                        )
                        Spacer(Modifier.height(6.dp))
                        Text(Fmt.temp(h.temp), style = K.numeral, fontSize = 15.sp, letterSpacing = 0.sp, color = K.text)
                    }
                }
            }
        }
    }
}

// ───────────────────────────── Sürüş ─────────────────────────────

@Composable
fun DriveCard(
    trip: TripState,
    lastTrip: TripSummary?,
    imperial: Boolean,
    canTrack: Boolean,
    onToggle: () -> Unit,
    vehicle: VehicleState = VehicleState(),
    obdName: String? = null,
    onObd: () -> Unit = {},
    onFullscreen: (() -> Unit)? = null,
) {
    val accent = LocalAccent.current
    val now = rememberNow()
    val (speedMs, source) = Vehicle.bestSpeed(vehicle, trip.speedMs)
    val sweep = rememberIgnitionSweep()
    KCard {
        SectionLabel(stringResource(R.string.label_drive)) {
            if (trip.active || source != SpeedSource.GPS) SourceChip(source)
            if (onFullscreen != null) {
                Spacer(Modifier.width(8.dp))
                Text(
                    stringResource(R.string.drive_mode_title) + " ↗", fontSize = 12.sp, fontWeight = FontWeight.SemiBold,
                    color = K.onAccent,
                    modifier = Modifier.clip(RoundedCornerShape(8.dp)).background(accent).clickable(onClick = onFullscreen)
                        .padding(horizontal = 10.dp, vertical = 4.dp),
                )
            }
        }
        Spacer(Modifier.height(8.dp))
        val maxScale = if (imperial) 120f else 200f
        Speedometer(
            value = Fmt.speed(speedMs, imperial),
            max = maxScale,
            unit = Fmt.speedUnit(imperial),
            heading = if (trip.active) Fmt.compass(trip.bearing) else null,
            modifier = Modifier.fillMaxWidth().aspectRatio(1.3f),
            sweep = sweep,
        )
        ObdRow(vehicle, obdName, onObd, sweep)
        Spacer(Modifier.height(16.dp))
        if (trip.active) {
            val elapsedMs = remember(now, trip) { trip.elapsedMillis() }
            Row {
                Stat(stringResource(R.string.drive_distance), Fmt.distance(trip.distanceMeters, imperial), Fmt.distanceUnit(imperial), Modifier.weight(1f))
                Stat(stringResource(R.string.drive_time), Fmt.duration(elapsedMs), modifier = Modifier.weight(1f))
                Stat(stringResource(R.string.drive_max), "${Fmt.speed(trip.maxSpeedMs, imperial)}", Fmt.speedUnit(imperial), Modifier.weight(1f))
            }
        } else if (lastTrip != null) {
            Text(stringResource(R.string.drive_last), fontSize = 13.sp, color = K.muted)
            Spacer(Modifier.height(6.dp))
            Row {
                Stat(stringResource(R.string.drive_distance), Fmt.distance(lastTrip.distanceMeters, imperial), Fmt.distanceUnit(imperial), Modifier.weight(1f))
                Stat(stringResource(R.string.drive_time), Fmt.duration(lastTrip.durationMillis), modifier = Modifier.weight(1f))
                Stat(stringResource(R.string.drive_avg), "${Fmt.speed(lastTrip.avgSpeedMs.toFloat(), imperial)}", Fmt.speedUnit(imperial), Modifier.weight(1f))
            }
        } else {
            Text(stringResource(R.string.drive_none), color = K.muted, fontSize = 14.sp, lineHeight = 20.sp)
        }
        Spacer(Modifier.height(16.dp))
        if (trip.active) {
            OutlinedButton(
                onClick = onToggle, modifier = Modifier.fillMaxWidth().height(52.dp),
                border = BorderStroke(1.dp, accent),
            ) { Text(stringResource(R.string.drive_stop), color = accent, fontWeight = FontWeight.SemiBold) }
        } else {
            Button(
                onClick = onToggle, modifier = Modifier.fillMaxWidth().height(52.dp),
                colors = ButtonDefaults.buttonColors(containerColor = accent, contentColor = K.onAccent),
            ) {
                Icon(painterResource(R.drawable.ic_play), null, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(8.dp))
                Text(
                    stringResource(if (canTrack) R.string.drive_start else R.string.location_allow),
                    fontWeight = FontWeight.SemiBold,
                )
            }
        }
    }
}

@Composable
private fun SourceChip(source: SpeedSource) {
    val label = when (source) {
        SpeedSource.GPS -> R.string.source_gps
        SpeedSource.CAR -> R.string.source_car
        SpeedSource.OBD -> R.string.source_obd
    }
    Text(
        stringResource(label), fontSize = 11.sp, fontWeight = FontWeight.SemiBold, letterSpacing = 0.8.sp,
        color = K.muted,
        modifier = Modifier.clip(RoundedCornerShape(6.dp)).background(K.surfaceHi)
            .padding(horizontal = 8.dp, vertical = 3.dp),
    )
}

/** Devir satırı: adaptör bağlıysa devir çubuğu, değilse bağlantı düğmesi. */
@Composable
private fun ObdRow(vehicle: VehicleState, obdName: String?, onObd: () -> Unit, sweep: Float) {
    val rpm = vehicle.rpm
    if (vehicle.obd == ObdStatus.CONNECTED && rpm != null) {
        RevBar(rpm, Modifier.fillMaxWidth().clickable(onClick = onObd), sweep = sweep)
        return
    }
    val status = when {
        obdName == null -> stringResource(R.string.obd_connect)
        vehicle.obd == ObdStatus.CONNECTING -> stringResource(R.string.obd_connecting, obdName)
        vehicle.obd == ObdStatus.ERROR -> stringResource(R.string.obd_error, obdName)
        vehicle.obd == ObdStatus.CONNECTED -> stringResource(R.string.obd_waiting, obdName)
        else -> stringResource(R.string.obd_saved, obdName)
    }
    Row(
        Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(K.surfaceHi)
            .clickable(onClick = onObd).padding(horizontal = 14.dp, vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(stringResource(R.string.rpm_label), fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = K.faint, letterSpacing = 1.sp)
        Spacer(Modifier.width(12.dp))
        Text(status, fontSize = 13.sp, color = K.muted, modifier = Modifier.weight(1f))
        Icon(painterResource(R.drawable.ic_bluetooth), null, tint = LocalAccent.current, modifier = Modifier.size(18.dp))
    }
}

/**
 * Yarış arabalarındaki vites ışığı gibi parçalı devir çubuğu.
 * Kırmızı bölge 6.500 d/dk'nın üstü; çubuk yanıp sönmez (sürüşte dikkat dağıtmasın diye).
 */
@Composable
fun RevBar(rpm: Int, modifier: Modifier = Modifier, max: Int = 8000, redline: Int = 6500, sweep: Float = 0f) {
    val accent = LocalAccent.current
    val red = Color(0xFFFF5A5F)
    val segments = 24
    val actualLit by animateFloatAsState((rpm.toFloat() / max).coerceIn(0f, 1f) * segments, tween(250), label = "rpm")
    val lit = maxOf(actualLit, sweep * segments)
    Column(modifier) {
        Row(verticalAlignment = Alignment.Bottom) {
            Text(stringResource(R.string.rpm_label), fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = K.muted, letterSpacing = 1.sp)
            Spacer(Modifier.weight(1f))
            Text(
                "%,d".format(rpm).replace(',', '.'), style = K.numeral, fontSize = 22.sp, letterSpacing = 0.sp,
                color = if (rpm >= redline) red else K.text,
            )
            Spacer(Modifier.width(4.dp))
            Text(stringResource(R.string.rpm_unit), fontSize = 12.sp, color = K.muted, modifier = Modifier.padding(bottom = 3.dp))
        }
        Spacer(Modifier.height(8.dp))
        Row(Modifier.fillMaxWidth().height(14.dp), horizontalArrangement = Arrangement.spacedBy(3.dp)) {
            for (i in 0 until segments) {
                val inRed = (i + 1f) / segments * max > redline
                val on = i < lit
                Box(
                    Modifier.weight(1f).fillMaxHeight().clip(RoundedCornerShape(3.dp))
                        .background(
                            when {
                                on && inRed -> red
                                on -> accent
                                inRed -> red.copy(alpha = 0.18f)
                                else -> K.outline
                            }
                        )
                )
            }
        }
        Spacer(Modifier.height(4.dp))
        Row(Modifier.fillMaxWidth()) {
            listOf("0", "2", "4", "6", "8").forEachIndexed { i, t ->
                Text(t, fontSize = 10.sp, color = K.faint, modifier = Modifier.weight(if (i == 4) 0.01f else 1f))
            }
        }
    }
}

/** 240°'lik gösterge kadranı; ibre yerine dolan bir yay ve ortada büyük rakam. */
@Composable
fun Speedometer(value: Int, max: Float, unit: String, heading: String?, modifier: Modifier = Modifier, sweep: Float = 0f) {
    val accent = LocalAccent.current
    val actual by animateFloatAsState((value / max).coerceIn(0f, 1f), tween(600), label = "speed")
    val progress = maxOf(actual, sweep)
    BoxWithConstraints(modifier) {
        // 240°'lik yayın yüksekliği çapın 0,75'i kadardır; çapı kutuya sığacak şekilde seçiyoruz.
        val strokeDp = 14.dp
        val diameter = minOf(maxWidth * 0.86f, (maxHeight - strokeDp) / 0.75f)
        val centerY = strokeDp / 2 + diameter / 2
        Canvas(Modifier.matchParentSize()) {
            val stroke = strokeDp.toPx()
            val d = diameter.toPx()
            val topLeft = Offset((size.width - d) / 2, stroke / 2)
            val arc = Size(d, d)
            val center = Offset(size.width / 2, topLeft.y + d / 2)
            drawArc(K.outline, 150f, 240f, false, topLeft, arc, style = Stroke(stroke, cap = StrokeCap.Round))
            if (progress > 0.001f) {
                rotate(150f, center) {
                    drawArc(
                        Brush.sweepGradient(
                            0f to accent.copy(alpha = 0.35f), (240f * progress / 360f) to accent, 1f to accent,
                            center = center,
                        ),
                        0f, 240f * progress, false, topLeft, arc, style = Stroke(stroke, cap = StrokeCap.Round),
                    )
                }
            }
            // Ölçek çentikleri: yayın hemen içinde
            val r = d / 2 - stroke * 1.25f
            for (i in 0..12) {
                val a = Math.toRadians((150 + i * 20).toDouble())
                val len = if (i % 2 == 0) 9.dp.toPx() else 4.dp.toPx()
                val p1 = Offset(center.x + (r * cos(a)).toFloat(), center.y + (r * sin(a)).toFloat())
                val p2 = Offset(center.x + ((r - len) * cos(a)).toFloat(), center.y + ((r - len) * sin(a)).toFloat())
                drawLine(if (i / 12f <= progress) accent else K.faint, p1, p2, 2.dp.toPx(), StrokeCap.Round)
            }
        }
        Column(
            Modifier.align(Alignment.TopCenter).offset(y = centerY - 52.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Text("$value", style = K.numeral, fontSize = 68.sp, lineHeight = 68.sp, color = K.text)
            Text(unit, fontSize = 15.sp, color = K.muted)
            if (heading != null) {
                Spacer(Modifier.height(8.dp))
                Text(
                    heading, fontSize = 13.sp, fontWeight = FontWeight.SemiBold, color = accent,
                    modifier = Modifier.clip(RoundedCornerShape(8.dp)).background(accent.copy(alpha = 0.12f))
                        .padding(horizontal = 10.dp, vertical = 3.dp),
                )
            }
        }
    }
}

// ───────────────────────────── Araç ve widget'lar ─────────────────────────────

@Composable
fun CarCard() {
    val ctx = LocalContext.current
    val accent = LocalAccent.current
    val unsupported = stringResource(R.string.car_pin_unsupported)
    fun pin(cls: Class<*>) {
        val mgr = AppWidgetManager.getInstance(ctx)
        if (!mgr.isRequestPinAppWidgetSupported ||
            !mgr.requestPinAppWidget(ComponentName(ctx, cls), null, null)
        ) Toast.makeText(ctx, unsupported, Toast.LENGTH_LONG).show()
    }
    KCard {
        SectionLabel(stringResource(R.string.label_car))
        Spacer(Modifier.height(12.dp))
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
                Modifier.size(48.dp).clip(RoundedCornerShape(14.dp)).background(accent.copy(alpha = 0.12f)),
                contentAlignment = Alignment.Center,
            ) { Icon(painterResource(R.drawable.ic_car), null, tint = accent, modifier = Modifier.size(26.dp)) }
            Spacer(Modifier.width(14.dp))
            Text(stringResource(R.string.car_title), fontSize = 18.sp, fontWeight = FontWeight.SemiBold, color = K.text)
        }
        Spacer(Modifier.height(10.dp))
        Text(stringResource(R.string.car_body), color = K.muted, fontSize = 15.sp, lineHeight = 21.sp)
        Spacer(Modifier.height(18.dp))
        Text(stringResource(R.string.car_widgets), fontSize = 13.sp, color = K.muted)
        Spacer(Modifier.height(8.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            WidgetChip(R.drawable.ic_clock, R.string.widget_clock_short, Modifier.weight(1f)) { pin(ClockWidgetReceiver::class.java) }
            WidgetChip(R.drawable.ic_partly, R.string.widget_weather_short, Modifier.weight(1f)) { pin(WeatherWidgetReceiver::class.java) }
            WidgetChip(R.drawable.ic_gauge, R.string.widget_trip_short, Modifier.weight(1f)) { pin(TripWidgetReceiver::class.java) }
        }
    }
}

@Composable
private fun WidgetChip(icon: Int, label: Int, modifier: Modifier, onClick: () -> Unit) {
    Column(
        modifier.clip(RoundedCornerShape(18.dp)).background(K.surfaceHi).clickable(onClick = onClick)
            .padding(vertical = 14.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Icon(painterResource(icon), null, tint = K.text, modifier = Modifier.size(22.dp))
        Spacer(Modifier.height(6.dp))
        Text(stringResource(label), fontSize = 13.sp, color = K.text)
        Text("+", fontSize = 13.sp, color = LocalAccent.current, fontWeight = FontWeight.Bold)
    }
}

// ───────────────────────────── Ayarlar ─────────────────────────────

/** Ana ekrandaki kısayol: o anki görünüm, renk ve sahne; dokununca Kişiselleştir açılır. */
@Composable
fun CustomizeEntryCard(settings: UserSettings, night: Boolean, onOpen: () -> Unit) {
    val scene = Scene.of(settings.scene)
    KCard(Modifier.clickable(onClick = onOpen)) {
        SectionLabel(stringResource(R.string.customize_title))
        Spacer(Modifier.height(14.dp))
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
                Modifier.size(width = 72.dp, height = 48.dp).clip(RoundedCornerShape(12.dp)).background(K.surfaceHi),
            ) {
                if (scene != null) {
                    androidx.compose.foundation.Image(
                        painterResource(scene.posterRes), null, contentScale = androidx.compose.ui.layout.ContentScale.Crop,
                        modifier = Modifier.matchParentSize(),
                    )
                }
            }
            Spacer(Modifier.width(14.dp))
            Column(Modifier.weight(1f)) {
                Text(
                    scene?.let { stringResource(it.labelRes) } ?: stringResource(R.string.scene_none),
                    fontSize = 16.sp, fontWeight = FontWeight.SemiBold, color = K.text,
                )
                Text(
                    stringResource(
                        when (settings.theme) {
                            ThemeMode.AUTO -> R.string.theme_auto
                            ThemeMode.DAY -> R.string.theme_day
                            ThemeMode.NIGHT -> R.string.theme_night
                        }
                    ) + " · " + stringResource(if (night) R.string.theme_night else R.string.theme_day).lowercase() +
                        " · " + stringResource(settings.accent.labelRes),
                    fontSize = 13.sp, color = K.muted,
                )
            }
            Box(Modifier.size(14.dp).clip(CircleShape).background(LocalAccent.current))
        }
    }
}

@Composable
fun Footer() {
    Text(
        stringResource(R.string.footer_attribution),
        fontSize = 12.sp, color = K.faint, textAlign = TextAlign.Center,
        modifier = Modifier.fillMaxWidth().padding(top = 8.dp),
    )
}
