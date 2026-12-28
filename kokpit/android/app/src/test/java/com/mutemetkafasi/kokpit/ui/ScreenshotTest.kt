package com.mutemetkafasi.kokpit.ui

import com.mutemetkafasi.kokpit.data.Place
import com.mutemetkafasi.kokpit.data.PlaceSource
import android.graphics.Bitmap
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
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
                    CustomizeEntryCard(UserSettings(accent = accent, scene = "FIRE"), night = true, onOpen = {})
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
    fun carMediaEmpty() {
        com.mutemetkafasi.kokpit.data.CarMedia.clear(ApplicationProvider.getApplicationContext())
        compose.setContent {
            KokpitTheme(Color(Accent.AMBER.colorInt)) {
                Column(Modifier.width(411.dp).background(K.bg).padding(16.dp)) { CarMediaCard() }
            }
        }
        save("phone_media_empty", compose.onRoot().captureToImage().asAndroidBitmap())
    }

    @Test
    fun carMediaWithPhoto() {
        // Örnek "fotoğraf": gün batımı degradesi ve yol çizgisi
        val ctx = ApplicationProvider.getApplicationContext<android.content.Context>()
        val bmp = Bitmap.createBitmap(1280, 800, Bitmap.Config.ARGB_8888)
        val c = android.graphics.Canvas(bmp)
        val p = android.graphics.Paint()
        p.shader = android.graphics.LinearGradient(0f, 0f, 0f, 800f, 0xFFFF8A3D.toInt(), 0xFF1A1030.toInt(), android.graphics.Shader.TileMode.CLAMP)
        c.drawRect(0f, 0f, 1280f, 800f, p)
        p.shader = null; p.color = 0xFF0B0B10.toInt()
        val road = android.graphics.Path().apply { moveTo(560f, 420f); lineTo(720f, 420f); lineTo(1180f, 800f); lineTo(100f, 800f); close() }
        c.drawPath(road, p)
        p.color = 0xFFFFD27A.toInt()
        for (i in 0..4) c.drawRect(632f, 440f + i * 75f, 648f, 470f + i * 80f, p)
        val dir = java.io.File(ctx.filesDir, "car_media").apply { mkdirs(); listFiles()?.forEach { it.delete() } }
        val f = java.io.File(dir, "image-1")
        f.outputStream().use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }
        org.junit.Assert.assertNotNull("görsel çözülemedi", decode(f))
        compose.setContent {
            KokpitTheme(Color(Accent.AMBER.colorInt)) {
                Column(Modifier.width(411.dp).background(K.bg).padding(16.dp)) { CarMediaCard() }
            }
        }
        // Görsel arka planda çözülür; bitene kadar bekle.
        repeat(20) { Thread.sleep(100); compose.waitForIdle() }
        save("phone_media_photo", compose.onRoot().captureToImage().asAndroidBitmap())
    }

    @Test
    fun ignitionSweepMidway() {
        IgnitionState.done = false
        compose.mainClock.autoAdvance = false
        compose.setContent {
            KokpitTheme(Color(Accent.AMBER.colorInt)) {
                Column(Modifier.width(411.dp).background(K.bg).padding(16.dp)) {
                    DriveCard(
                        TripState(), null, false, true, onToggle = {},
                        vehicle = VehicleState(rpm = 900, obd = ObdStatus.CONNECTED), obdName = "OBDII",
                    )
                }
            }
        }
        compose.mainClock.advanceTimeBy(950) // 250 ms gecikme + 700 ms yükseliş: tepe noktası
        save("phone_ignition_peak", compose.onRoot().captureToImage().asAndroidBitmap())
    }

    private fun customize(night: Boolean, name: String) {
        compose.setContent {
            KokpitTheme(Color(Accent.AMBER.colorInt), night = night) {
                Box(Modifier.width(411.dp)) {
                    CustomizeScreen(
                        UserSettings(scene = com.mutemetkafasi.kokpit.data.Scene.FIRE.name, sceneBackground = true,
                            theme = if (night) com.mutemetkafasi.kokpit.data.ThemeMode.NIGHT else com.mutemetkafasi.kokpit.data.ThemeMode.DAY),
                        CustomizeActions({}, {}, {}, {}, {}, {}), onBack = {},
                    )
                }
            }
        }
        save(name, compose.onRoot().captureToImage().asAndroidBitmap())
    }

    @Test fun customizeNight() = customize(true, "customize_night")

    @Test fun customizeDay() = customize(false, "customize_day")

    @Test
    fun phoneDay() {
        com.mutemetkafasi.kokpit.data.CarMedia.clear(ApplicationProvider.getApplicationContext())
        compose.setContent {
            KokpitTheme(Color(Accent.CORAL.colorInt), night = false) {
                Column(
                    Modifier.width(411.dp).background(K.bg).padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Header()
                    CarMediaCard(scene = com.mutemetkafasi.kokpit.data.Scene.SKY)
                    ClockCard(weather)
                    WeatherCard(weather, imperial = false, loading = false, failed = false, onRefresh = {})
                    CustomizeEntryCard(UserSettings(accent = Accent.CORAL, scene = "SKY"), night = false, onOpen = {})
                }
            }
        }
        repeat(10) { Thread.sleep(100); compose.waitForIdle() }
        save("phone_day", compose.onRoot().captureToImage().asAndroidBitmap())
    }

    private fun shot(name: String, night: Boolean = true, content: @androidx.compose.runtime.Composable () -> Unit) {
        compose.setContent {
            KokpitTheme(Color(Accent.AMBER.colorInt), night = night) {
                Box(Modifier.width(411.dp).background(K.bg)) { content() }
            }
        }
        repeat(5) { Thread.sleep(60); compose.waitForIdle() }
        save(name, compose.onRoot().captureToImage().asAndroidBitmap())
    }

    /** Test için kesilmiş araç fotoğrafı yerine yarı saydam bir PNG (silüet) üretir. */
    private fun fakeCar(): com.mutemetkafasi.kokpit.data.CarProfile {
        val ctx = ApplicationProvider.getApplicationContext<android.content.Context>()
        val d = androidx.core.content.ContextCompat.getDrawable(ctx, com.mutemetkafasi.kokpit.R.drawable.ic_car_silhouette)!!.mutate()
        d.setTint(0xFFD8DEE8.toInt())
        val b = Bitmap.createBitmap(880, 400, Bitmap.Config.ARGB_8888)
        d.setBounds(0, 0, 880, 400); d.draw(android.graphics.Canvas(b))
        val f = java.io.File(ctx.filesDir, "car-test.png")
        f.outputStream().use { b.compress(Bitmap.CompressFormat.PNG, 100, it) }
        return com.mutemetkafasi.kokpit.data.CarProfile(name = "Clio", plate = "34 KKP 34", photoPath = f.path, carBtName = "MEDIA-NAV")
    }

    @Test
    fun designEditor() {
        val design = com.mutemetkafasi.kokpit.design.Templates.all.first().build()
        shot("editor") {
            DesignEditor(design, true, weather, fakeCar(), { _, _ -> }, null, {})
        }
    }

    @Test
    fun widgetsTab() {
        val car = fakeCar()
        shot("tab_widgets") {
            androidx.compose.foundation.lazy.LazyColumn(
                Modifier.fillMaxWidth().padding(16.dp).height(2400.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                designsTab(com.mutemetkafasi.kokpit.data.DesignStore.State(emptyList(), null), weather, car, {}, {})
            }
        }
    }

    @Test
    fun routeTab() {
        val spot = com.mutemetkafasi.kokpit.data.ParkSpot(41.0, 29.0, 8f, System.currentTimeMillis() - 154 * 60_000L,
            null, "Clio", "B2 kat, 14 numara", "Kadıköy", auto = true)
        val now = System.currentTimeMillis()
        val places = listOf(
            Place(name = "Moda Sahili", address = "Caferağa, Kadıköy", lat = 40.98, lon = 29.02, home = true, navCount = 14, lastNavAt = now - 3 * 3600_000L),
            Place(name = "Levent Plaza", address = "Büyükdere Cd., Beşiktaş", lat = 41.08, lon = 29.01, work = true, navCount = 31, lastNavAt = now - 26 * 3600_000L),
            Place(name = "Sabiha Gökçen Havalimanı", address = "Pendik, İstanbul", lat = 40.9, lon = 29.3, source = PlaceSource.SHARED, favorite = true, navCount = 3, visitCount = 2, lastNavAt = now - 40 * 60_000L),
            Place(name = "Bağdat Caddesi", address = "Suadiye, Kadıköy", lat = 40.96, lon = 29.08, navCount = 5, lastNavAt = now - 2 * 86400_000L),
            Place(name = "Kanyon AVM", address = "Esentepe, Şişli", lat = 41.07, lon = 29.01, source = PlaceSource.LINK, navCount = 1, lastNavAt = now - 5 * 86400_000L),
            Place(name = "Atatürk Cd. 42", address = "Ataşehir, İstanbul", lat = 40.99, lon = 29.12, source = PlaceSource.VISIT, visitCount = 6, lastVisitAt = now - 20 * 3600_000L),
            Place(name = "Fenerbahçe Parkı", address = "Kadıköy, İstanbul", lat = 40.97, lon = 29.04, source = PlaceSource.VISIT, visitCount = 2, lastVisitAt = now - 4 * 86400_000L),
        )
        shot("tab_route") {
            androidx.compose.foundation.lazy.LazyColumn(
                Modifier.fillMaxWidth().padding(16.dp).height(2600.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                routeTab(
                    places, com.mutemetkafasi.kokpit.data.NavApp.AUTO,
                    listOf(com.mutemetkafasi.kokpit.data.NavApp.GOOGLE, com.mutemetkafasi.kokpit.data.NavApp.YANDEX),
                    false, spot, null, false, {}, {},
                )
            }
        }
    }

    @Test
    fun garage() {
        val car = fakeCar()
        shot("tab_garage") {
            androidx.compose.foundation.lazy.LazyColumn(
                Modifier.fillMaxWidth().padding(16.dp).height(1000.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) { garageTab(com.mutemetkafasi.kokpit.data.Garage(listOf(car), car.id), {}, {}, {}) }
        }
    }

    @Test
    fun carEditor() {
        val car = fakeCar()
        shot("car_editor") { CarEditor(car.copy(startSound = com.mutemetkafasi.kokpit.data.SoundChoice.Speech("Hoş geldin Ahmet")), true, {}, {}, {}) }
    }

    @Test
    fun templatesRender() {
        val ctx = ApplicationProvider.getApplicationContext<android.content.Context>()
        val r = com.mutemetkafasi.kokpit.design.WidgetRenderer(ctx)
        val data = com.mutemetkafasi.kokpit.design.RenderData(weather = weather, car = fakeCar())
        val tiles = com.mutemetkafasi.kokpit.design.Templates.all.map { r.render(it.build(), 300, data) }
        val sheet = Bitmap.createBitmap(4 * 310, ((tiles.size + 3) / 4) * 310, Bitmap.Config.ARGB_8888)
        val c = android.graphics.Canvas(sheet); c.drawColor(0xFF0A0C10.toInt())
        tiles.forEachIndexed { i, b -> c.drawBitmap(b, (i % 4) * 310f, (i / 4) * 310f, null) }
        save("templates", sheet)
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
