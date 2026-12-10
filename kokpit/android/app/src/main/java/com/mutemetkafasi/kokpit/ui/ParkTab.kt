package com.mutemetkafasi.kokpit.ui

import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.net.Uri
import android.os.Looper
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mutemetkafasi.kokpit.R
import com.mutemetkafasi.kokpit.data.CarProfile
import com.mutemetkafasi.kokpit.data.Locator
import com.mutemetkafasi.kokpit.data.ParkSpot
import com.mutemetkafasi.kokpit.data.ParkStore
import kotlinx.coroutines.launch
import java.util.Locale
import kotlin.math.cos
import kotlin.math.ln
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sin

fun androidx.compose.foundation.lazy.LazyListScope.parkTab(
    spot: ParkSpot?,
    car: CarProfile?,
    hasLocation: Boolean,
    askLocation: () -> Unit,
) {
    item { TabTitle(R.string.tab_park, R.string.park_subtitle) }
    item { ParkCard(spot, car, hasLocation, askLocation) }
    item {
        Text(
            stringResource(R.string.park_auto_help), color = K.faint, fontSize = 12.sp, lineHeight = 17.sp,
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
        )
    }
}

@Composable
private fun ParkCard(spot: ParkSpot?, car: CarProfile?, hasLocation: Boolean, askLocation: () -> Unit) {
    val ctx = LocalContext.current
    val scope = rememberCoroutineScope()
    val store = remember { ParkStore(ctx.applicationContext) }
    val accent = LocalAccent.current
    val here = rememberLiveLocation(hasLocation)
    val azimuth = rememberAzimuth()
    var saving by remember { mutableStateOf(false) }

    fun parkHere() {
        if (!hasLocation) { askLocation(); return }
        saving = true
        scope.launch {
            Locator.locate(ctx)?.let { loc ->
                store.save(
                    ParkSpot(loc.latitude, loc.longitude, loc.accuracy, System.currentTimeMillis(), car?.id, car?.name,
                        address = Locator.placeName(ctx, loc))
                )
            }
            saving = false
        }
    }

    KCard {
        SectionLabel(stringResource(R.string.park_title)) {
            if (spot != null) Text(
                stringResource(if (spot.auto) R.string.park_auto else R.string.park_manual), fontSize = 11.sp, color = K.muted,
                modifier = Modifier.clip(RoundedCornerShape(6.dp)).background(K.surfaceHi).padding(horizontal = 8.dp, vertical = 3.dp),
            )
        }
        if (spot == null) {
            Spacer(Modifier.height(14.dp))
            Text(stringResource(R.string.park_none), color = K.muted, fontSize = 15.sp, lineHeight = 21.sp)
            Spacer(Modifier.height(16.dp))
            PrimaryButton(stringResource(if (saving) R.string.park_saving else R.string.park_here), R.drawable.ic_pin) { parkHere() }
            return@KCard
        }
        val target = spot.location()
        val dist = here?.distanceTo(target)
        val bearing = here?.bearingTo(target)
        val rel = if (bearing != null && azimuth != null) bearing - azimuth else null
        Spacer(Modifier.height(10.dp))
        ParkRadar(rel, dist, Modifier.fillMaxWidth().aspectRatio(1.25f))
        Row(Modifier.fillMaxWidth().padding(top = 4.dp), verticalAlignment = Alignment.Bottom) {
            Column(Modifier.weight(1f)) {
                Text(stringResource(R.string.park_distance), fontSize = 12.sp, color = K.muted)
                Text(dist?.let { formatDistance(it) } ?: "—", style = K.numeral, fontSize = 30.sp, color = K.text)
            }
            Column(Modifier.weight(1f)) {
                Text(stringResource(R.string.park_since), fontSize = 12.sp, color = K.muted)
                Text(formatAgo(spot.savedAt), style = K.numeral, fontSize = 22.sp, letterSpacing = 0.sp, color = K.text)
            }
        }
        if (spot.address.isNotBlank() || spot.carName != null) {
            Spacer(Modifier.height(8.dp))
            Text(listOfNotNull(spot.carName, spot.address.ifBlank { null }).joinToString(" · "), color = K.muted, fontSize = 14.sp)
        }
        Spacer(Modifier.height(12.dp))
        var note by remember(spot.savedAt) { mutableStateOf(spot.note) }
        OutlinedTextField(
            value = note, onValueChange = { note = it.take(80); scope.launch { store.setNote(note) } },
            placeholder = { Text(stringResource(R.string.park_note_hint), color = K.faint) },
            singleLine = true, modifier = Modifier.fillMaxWidth(),
            colors = OutlinedTextFieldDefaults.colors(
                focusedBorderColor = accent, unfocusedBorderColor = K.outline,
                focusedTextColor = K.text, unfocusedTextColor = K.text, cursorColor = accent,
            ),
        )
        Spacer(Modifier.height(14.dp))
        PrimaryButton(stringResource(R.string.park_navigate), R.drawable.ic_navigate) { navigate(ctx, spot) }
        Spacer(Modifier.height(10.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            SecondaryButton(stringResource(R.string.park_share), R.drawable.ic_share, Modifier.weight(1f)) { share(ctx, spot) }
            SecondaryButton(stringResource(R.string.park_here_short), R.drawable.ic_pin, Modifier.weight(1f)) { parkHere() }
        }
        Spacer(Modifier.height(6.dp))
        Text(
            stringResource(R.string.park_clear), color = K.muted, fontSize = 13.sp,
            modifier = Modifier.align(Alignment.CenterHorizontally).clickable { scope.launch { store.clear() } }.padding(10.dp),
        )
    }
}

/** Radar: ortada sen, araç yönünde ve (logaritmik) uzaklığına göre konumlanmış nokta. */
@Composable
private fun ParkRadar(relBearing: Float?, distance: Float?, modifier: Modifier) {
    val accent = LocalAccent.current
    val angle by animateFloatAsState(relBearing ?: 0f, label = "bearing")
    Box(modifier, contentAlignment = Alignment.Center) {
        Canvas(Modifier.matchParentSize()) {
            val c = Offset(size.width / 2, size.height / 2)
            val r = min(size.width, size.height) / 2 - 6.dp.toPx()
            for (i in 1..3) drawCircle(K.outline, r * i / 3, c, style = Stroke(1.dp.toPx()))
            drawLine(K.outline, Offset(c.x - r, c.y), Offset(c.x + r, c.y), 1.dp.toPx())
            drawLine(K.outline, Offset(c.x, c.y - r), Offset(c.x, c.y + r), 1.dp.toPx())
            if (relBearing != null && distance != null) {
                // 10 m → iç halka, 2 km → dış halka
                val k = ((ln(distance.coerceIn(10f, 2000f)) - ln(10f)) / (ln(2000f) - ln(10f))).coerceIn(0.08f, 1f)
                val a = Math.toRadians((angle - 90).toDouble())
                val p = Offset(c.x + (r * k * cos(a)).toFloat(), c.y + (r * k * sin(a)).toFloat())
                drawLine(accent.copy(alpha = 0.5f), c, p, 2.dp.toPx())
                drawCircle(accent.copy(alpha = 0.18f), 22.dp.toPx(), p)
                drawCircle(accent, 9.dp.toPx(), p)
            }
            // Sen: yön oku
            rotate(0f, c) {
                val path = Path().apply {
                    moveTo(c.x, c.y - 12.dp.toPx()); lineTo(c.x + 8.dp.toPx(), c.y + 9.dp.toPx())
                    lineTo(c.x, c.y + 4.dp.toPx()); lineTo(c.x - 8.dp.toPx(), c.y + 9.dp.toPx()); close()
                }
                drawPath(path, K.text)
            }
        }
        if (relBearing == null) {
            Text(
                stringResource(R.string.park_finding), color = K.muted, fontSize = 13.sp,
                modifier = Modifier.align(Alignment.BottomCenter).padding(bottom = 4.dp),
            )
        } else {
            Icon(
                painterResource(R.drawable.ic_navigate), null, tint = accent,
                modifier = Modifier.align(Alignment.TopEnd).size(28.dp).rotate(angle - 45f),
            )
        }
    }
}

@Composable
fun PrimaryButton(text: String, icon: Int, onClick: () -> Unit) {
    Row(
        Modifier.fillMaxWidth().height(52.dp).clip(RoundedCornerShape(26.dp)).background(LocalAccent.current).clickable(onClick = onClick),
        horizontalArrangement = Arrangement.Center, verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(painterResource(icon), null, tint = K.onAccent, modifier = Modifier.size(18.dp))
        Spacer(Modifier.width(8.dp))
        Text(text, color = K.onAccent, fontWeight = FontWeight.SemiBold, fontSize = 15.sp)
    }
}

@Composable
fun SecondaryButton(text: String, icon: Int, modifier: Modifier = Modifier, onClick: () -> Unit) {
    Row(
        modifier.height(46.dp).clip(RoundedCornerShape(23.dp)).background(K.surfaceHi).clickable(onClick = onClick),
        horizontalArrangement = Arrangement.Center, verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(painterResource(icon), null, tint = K.text, modifier = Modifier.size(16.dp))
        Spacer(Modifier.width(8.dp))
        Text(text, color = K.text, fontSize = 14.sp)
    }
}

private fun formatDistance(m: Float): String =
    if (m < 1000) "${(m / 5).roundToInt() * 5} m" else String.format(Locale.getDefault(), "%.1f km", m / 1000)

private fun formatAgo(t: Long): String {
    val min = ((System.currentTimeMillis() - t) / 60_000).coerceAtLeast(0)
    val tr = Locale.getDefault().language == "tr"
    return when {
        min < 60 -> if (tr) "$min dk" else "$min min"
        min < 60 * 24 -> if (tr) "${min / 60} sa ${min % 60} dk" else "${min / 60} h ${min % 60} min"
        else -> if (tr) "${min / 1440} gün" else "${min / 1440} d"
    }
}

/** Yürüyüş yol tarifi: önce Google Haritalar, yoksa herhangi bir harita uygulaması. */
private fun navigate(ctx: Context, s: ParkSpot) {
    val gm = Intent(Intent.ACTION_VIEW, Uri.parse("google.navigation:q=${s.lat},${s.lon}&mode=w")).setPackage("com.google.android.apps.maps")
    val geo = Intent(Intent.ACTION_VIEW, Uri.parse("geo:${s.lat},${s.lon}?q=${s.lat},${s.lon}(${Uri.encode(s.carName ?: "Kokpit")})"))
    runCatching { ctx.startActivity(gm) }.onFailure { runCatching { ctx.startActivity(geo) } }
}

private fun share(ctx: Context, s: ParkSpot) {
    val text = "${s.carName ?: "Aracım"}: https://maps.google.com/?q=${s.lat},${s.lon}" +
        (if (s.note.isNotBlank()) "\n${s.note}" else "")
    ctx.startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text), null))
}

/** Ekran açıkken konumu 3 sn'de bir yeniler. */
@SuppressLint("MissingPermission")
@Composable
private fun rememberLiveLocation(enabled: Boolean): Location? {
    val ctx = LocalContext.current
    var loc by remember { mutableStateOf<Location?>(null) }
    DisposableEffect(enabled) {
        val lm = ctx.getSystemService(LocationManager::class.java)
        val listener = LocationListener { loc = it }
        if (enabled && lm != null && Locator.hasPermission(ctx)) {
            val providers = lm.getProviders(true)
            loc = providers.mapNotNull { runCatching { lm.getLastKnownLocation(it) }.getOrNull() }.maxByOrNull { it.time }
            providers.filter { it == LocationManager.GPS_PROVIDER || it == LocationManager.NETWORK_PROVIDER }.forEach {
                runCatching { lm.requestLocationUpdates(it, 3000L, 1f, listener, Looper.getMainLooper()) }
            }
        }
        onDispose { lm?.removeUpdates(listener) }
    }
    return loc
}

/** Telefonun baktığı yön (derece, kuzey = 0). Pusula sensörü yoksa null. */
@Composable
private fun rememberAzimuth(): Float? {
    val ctx = LocalContext.current
    var az by remember { mutableStateOf<Float?>(null) }
    var smooth by remember { mutableFloatStateOf(0f) }
    DisposableEffect(Unit) {
        val sm = ctx.getSystemService(SensorManager::class.java)
        val sensor = sm?.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR)
        val rot = FloatArray(9); val ori = FloatArray(3)
        val l = object : SensorEventListener {
            override fun onSensorChanged(e: SensorEvent) {
                SensorManager.getRotationMatrixFromVector(rot, e.values)
                SensorManager.getOrientation(rot, ori)
                val deg = Math.toDegrees(ori[0].toDouble()).toFloat()
                // Titremeyi azaltmak için yumuşatma (açı sarmasını hesaba katarak)
                var d = deg - smooth
                if (d > 180) d -= 360; if (d < -180) d += 360
                smooth += d * 0.15f
                az = smooth
            }
            override fun onAccuracyChanged(s: Sensor?, a: Int) = Unit
        }
        if (sensor != null) sm.registerListener(l, sensor, SensorManager.SENSOR_DELAY_UI)
        onDispose { sm?.unregisterListener(l) }
    }
    return az
}
