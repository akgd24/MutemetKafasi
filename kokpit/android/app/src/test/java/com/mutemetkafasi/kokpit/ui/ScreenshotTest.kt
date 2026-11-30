package com.mutemetkafasi.kokpit.ui

import android.graphics.Bitmap
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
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
import com.mutemetkafasi.kokpit.data.HourPoint
import com.mutemetkafasi.kokpit.data.ObdStatus
import com.mutemetkafasi.kokpit.data.VehicleState
import com.mutemetkafasi.kokpit.data.TripState
import com.mutemetkafasi.kokpit.data.TripSummary
import com.mutemetkafasi.kokpit.data.UserSettings
import com.mutemetkafasi.kokpit.data.WeatherSnapshot
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import java.io.File

/** Tasarımı emülatörsüz görmek için ekranları PNG olarak build/screenshots altına çizer. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "tr-rTR-w411dp-h1600dp-xhdpi", application = android.app.Application::class)
class ScreenshotTest {
    @get:Rule val compose = createComposeRule()

    init {
        java.util.Locale.setDefault(java.util.Locale.forLanguageTag("tr-TR"))
    }

    private val outDir = File(System.getProperty("kokpit.screenshotDir") ?: "build/screenshots").apply { mkdirs() }

    private val weather = WeatherSnapshot(
        place = "Kadıköy", temp = 18.0, feelsLike = 17.0, humidity = 64, wind = 12.0, code = 2, isDay = true,
        high = 21.0, low = 13.0, sunrise = "07:11", sunset = "16:39",
        hours = listOf(HourPoint(15, 18.0, 2), HourPoint(16, 17.0, 3), HourPoint(17, 16.0, 61),
            HourPoint(18, 15.0, 61), HourPoint(19, 14.0, 3), HourPoint(20, 13.0, 0)),
        imperial = false, fetchedAt = 0L,
    )

    private fun save(name: String, bmp: Bitmap) =
        File(outDir, "$name.png").outputStream().use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }

    private fun phone(accent: Accent, name: String) {
        compose.setContent {
            KokpitTheme(Color(accent.colorInt)) {
                Column(
                    Modifier.width(411.dp).background(K.bg).padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Header()
                    ClockCard(weather)
                    WeatherCard(weather, imperial = false, loading = false, failed = false, onRefresh = {})
                    DriveCard(
                        trip = TripState(active = true, speedMs = 23.6f, distanceMeters = 18_400.0, maxSpeedMs = 31f, bearing = 40f),
                        lastTrip = null, imperial = false, canTrack = true, onToggle = {},
                        vehicle = VehicleState(carSpeedMs = 23.6f, obdSpeedMs = 23.6f, rpm = 2350, obd = ObdStatus.CONNECTED, obdDevice = "OBDII"),
                        obdName = "OBDII",
                    )
                    CarCard()
                    SettingsCard(UserSettings(accent = accent), {}, {})
                }
            }
        }
        save(name, compose.onRoot().captureToImage().asAndroidBitmap())
    }

    @Test fun phoneAmber() = phone(Accent.AMBER, "phone_amber")

    @Test fun phoneMint() = phone(Accent.MINT, "phone_mint")

    @Test
    fun lastTripCard() {
        compose.setContent {
            KokpitTheme(Color(Accent.ICE.colorInt)) {
                Column(Modifier.width(411.dp).background(K.bg).padding(16.dp)) {
                    DriveCard(TripState(), TripSummary(42_300.0, 47 * 60_000L, 33f, 0L), false, true, onToggle = {})
                }
            }
        }
        save("phone_last_trip", compose.onRoot().captureToImage().asAndroidBitmap())
    }

    @Test
    fun carCards() {
        val r = CardRenderer(ApplicationProvider.getApplicationContext())
        val a = Accent.AMBER.colorInt
        save("car_tile_weather", r.weatherTile(weather, a))
        save("car_tile_speed", r.speedTile(85, 200f, "km/sa", a))
        save("car_tile_sun", r.sunTile(weather, a, 14 * 60))
        save("car_panel_weather", r.weatherPanel(weather, a))
        save("car_panel_speed", r.speedPanel(85, 200f, "km/sa", "KD", a, rpm = 2350))
    }
}
