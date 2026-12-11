package com.mutemetkafasi.kokpit.ui

import android.graphics.Bitmap
import android.os.SystemClock
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.unit.dp
import androidx.test.core.app.ApplicationProvider
import com.mutemetkafasi.kokpit.car.CardRenderer
import com.mutemetkafasi.kokpit.data.Accent
import com.mutemetkafasi.kokpit.data.ObdStatus
import com.mutemetkafasi.kokpit.data.TripState
import com.mutemetkafasi.kokpit.data.VehicleState
import org.junit.Assume.assumeTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import java.io.File
import kotlin.math.max
import kotlin.math.min

/**
 * Tanıtım videosu için uygulamanın kendi çizimlerinden kare dizisi üretir.
 * Yalnızca KOKPIT_FRAMES ortam değişkeni verilince çalışır (normal test koşusunu yavaşlatmaz).
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "tr-rTR-w411dp-h1600dp-xhdpi", application = android.app.Application::class)
class DemoFramesTest {
    @get:Rule val compose = createComposeRule()

    private val out: File? = System.getenv("KOKPIT_FRAMES")?.let { File(it).apply { mkdirs() } }

    /** Sürüş profili: 30 fps'de (hız km/sa, devir). Kontak, rölanti, vites geçişli hızlanma, seyir. */
    private fun profile(): List<Pair<Float, Int>> {
        val f = mutableListOf<Pair<Float, Int>>()
        repeat(60) { f += 0f to 880 }                       // kontak süpürmesi + rölanti
        val gears = listOf(0f to 22f, 22f to 48f, 48f to 76f, 76f to 104f, 104f to 122f)
        for ((i, g) in gears.withIndex()) {
            val n = 36 + i * 4
            for (k in 0 until n) {
                val t = k / (n - 1f)
                val speed = g.first + (g.second - g.first) * t
                val rpm = (1700 + (if (i < 4) 4300 else 2000) * t).toInt()
                f += speed to rpm
            }
            if (i < 4) repeat(6) { f += g.second to 2900 }  // vites geçişi: devir düşer
        }
        repeat(45) { f += 122f - it * 0.1f to 3050 }        // seyir
        return f
    }

    @Test
    fun driveFrames() {
        val dir = out ?: return assumeTrue(false)
        val frames = profile()
        IgnitionState.done = false
        compose.mainClock.autoAdvance = false
        var trip by mutableStateOf(TripState(active = true, startedAtElapsed = SystemClock.elapsedRealtime()))
        var vehicle by mutableStateOf(VehicleState(rpm = 880, obd = ObdStatus.CONNECTED, obdDevice = "OBDII", obdSpeedMs = 0f))
        compose.setContent {
            KokpitTheme(Color(Accent.AMBER.colorInt)) {
                Column(Modifier.width(411.dp).background(K.bg).padding(16.dp)) {
                    DriveCard(trip, null, false, true, onToggle = {}, vehicle = vehicle, obdName = "OBDII")
                }
            }
        }
        var dist = 0.0
        var maxMs = 0f
        val renderer = CardRenderer(ApplicationProvider.getApplicationContext())
        frames.forEachIndexed { i, (kmh, rpm) ->
            val ms = kmh / 3.6f
            dist += ms / 30.0 * 40 // videoda mesafe daha hızlı aksın
            maxMs = max(maxMs, ms)
            trip = trip.copy(speedMs = ms, distanceMeters = dist, maxSpeedMs = maxMs, bearing = 40f)
            vehicle = vehicle.copy(rpm = rpm, obdSpeedMs = ms)
            compose.mainClock.advanceTimeBy(if (i < 70) 17 else 33)
            save(dir, "drive_%04d".format(i), compose.onRoot().captureToImage().asAndroidBitmap())
            // Android Auto sürüş ekranı (aynı değerler)
            save(dir, "car_%04d".format(i), renderer.speedPanel(kotlin.math.round(kmh).toInt(), 200f, "km/sa", "KD", Accent.AMBER.colorInt, rpm))
        }
    }

    /** Editör: "Aracım" şablonuna 🔥 sticker'ı eklenip parmakla sürükleniyor (yol, videoda parmak imleciyle eşlenir). */
    @Test
    fun editorFrames() {
        val dir = out ?: return assumeTrue(false)
        val ctx = ApplicationProvider.getApplicationContext<android.content.Context>()
        val r = com.mutemetkafasi.kokpit.design.WidgetRenderer(ctx)
        val base = com.mutemetkafasi.kokpit.design.Templates.all.first().build()
        val weather = com.mutemetkafasi.kokpit.data.WeatherSnapshot(
            "Kadıköy", 18.0, 17.0, 64, 12.0, 2, true, 21.0, 13.0, "07:11", "16:39", emptyList(), false, 0L,
        )
        val car = com.mutemetkafasi.kokpit.data.CarProfile(name = "Clio", plate = "34 KKP 34")
        val path = StringBuilder()
        for (i in 0 until 90) {
            val t = min(1f, i / 70f)
            val e = (1 - (1 - t) * (1 - t))           // yavaşlayarak dur
            val x = 0.80f - 0.62f * e
            val y = 0.20f + 0.50f * e - 0.18f * kotlin.math.sin(e * Math.PI).toFloat()
            val size = 0.10f + 0.04f * e
            val d = base.copy(elements = base.elements + com.mutemetkafasi.kokpit.data.WElement(
                id = "fire", type = com.mutemetkafasi.kokpit.data.ElementType.STICKER, x = x, y = y, size = size, text = "🔥"))
            save(dir, "editor_%04d".format(i), r.render(d, 720, com.mutemetkafasi.kokpit.design.RenderData(weather = weather, car = car)))
            path.append("$x,$y\n")
        }
        File(dir, "editor_path.csv").writeText(path.toString())
    }

    private fun save(dir: File, name: String, b: Bitmap) =
        File(dir, "$name.png").outputStream().use { b.compress(Bitmap.CompressFormat.PNG, 100, it) }
}
