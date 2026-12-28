package com.mutemetkafasi.kokpit.ui

import com.mutemetkafasi.kokpit.data.DriveEvent.Type as ET
import android.graphics.Bitmap
import android.os.SystemClock
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.unit.dp
import com.mutemetkafasi.kokpit.data.Accent
import com.mutemetkafasi.kokpit.data.GState
import com.mutemetkafasi.kokpit.data.ObdStatus
import com.mutemetkafasi.kokpit.data.PerfHint
import com.mutemetkafasi.kokpit.data.PerfPhase
import com.mutemetkafasi.kokpit.data.PerfResult
import com.mutemetkafasi.kokpit.data.PerfState
import com.mutemetkafasi.kokpit.data.PerfTest
import com.mutemetkafasi.kokpit.data.RoutePoint
import com.mutemetkafasi.kokpit.data.TripRecord
import com.mutemetkafasi.kokpit.data.TripState
import com.mutemetkafasi.kokpit.data.VehicleState
import com.mutemetkafasi.kokpit.data.WeatherSnapshot
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.annotation.Config
import java.io.File
import java.time.LocalTime
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "tr-rTR-w411dp-h891dp-xhdpi", application = android.app.Application::class)
class DriveScreensTest {
    @get:Rule val compose = createComposeRule()
    private val out = File(System.getProperty("kokpit.screenshotDir") ?: "build/screenshots").apply { mkdirs() }
    private fun save(name: String) = File(out, "$name.png").outputStream().use {
        compose.onRoot().captureToImage().asAndroidBitmap().compress(Bitmap.CompressFormat.PNG, 100, it)
    }

    private val weather = WeatherSnapshot("Kadıköy", 18.0, 17.0, 64, 12.0, 2, true, 21.0, 13.0, "07:11", "16:39", emptyList(), false, 0L)
    private val trip = TripState(active = true, speedMs = 112 / 3.6f, distanceMeters = 48_300.0,
        startedAtElapsed = SystemClock.elapsedRealtime() - 41 * 60_000L, maxSpeedMs = 131 / 3.6f, bearing = 52f)
    private val g = GState(lat = -0.22f, lon = 0.31f, peakAccel = 0.42f, peakBrake = 0.61f, peakLeft = 0.38f, peakRight = 0.44f, calibrated = true,
        trail = (0 until 30).map { i -> (-0.22f * i / 30f + 0.05f * sin(i / 3f)) to (0.31f * i / 30f) })

    /** Şehir içi ve otoyol bölümleri olan yapay bir rota. */
    private fun route(): List<RoutePoint> {
        val pts = mutableListOf<RoutePoint>()
        var lat = 40.990; var lon = 29.030; var t = 0L
        for (i in 0 until 260) {
            val phase = i / 260.0
            val speed = when { phase < 0.2 -> 8 + 6 * sin(i / 3.0); phase < 0.75 -> 26 + 6 * sin(i / 9.0); else -> 11 + 5 * cos(i / 4.0) }.toFloat()
            val ang = 2 * PI * phase * 1.3 + 0.6 * sin(i / 17.0)
            lat += 0.00055 * sin(ang); lon += 0.0008 * cos(ang)
            t += 15_000
            pts += RoutePoint(lat, lon, speed, t)
        }
        return pts
    }

    private fun theme(night: Boolean = true, content: @androidx.compose.runtime.Composable () -> Unit) =
        compose.setContent { KokpitTheme(Color(Accent.AMBER.colorInt), night) { content() } }

    private fun settle() { repeat(8) { Thread.sleep(60); compose.waitForIdle() } }

    /** Su bardağı sürekli dalgalanır: saati elle ilerletmek gerekir. */
    private fun settleLive() { repeat(8) { compose.mainClock.advanceTimeBy(250); Thread.sleep(40) } }

    @Test
    fun clusterLandscapeRpm() {
        RuntimeEnvironment.setQualifiers("tr-rTR-w891dp-h411dp-land-xhdpi")
        theme {
            DriveModeScreen(
                DriveData(trip, VehicleState(rpm = 5650, obd = ObdStatus.CONNECTED, obdSpeedMs = 112 / 3.6f), g, weather, false, 120, LocalTime.of(18, 42),
                    live = com.mutemetkafasi.kokpit.data.AnalyzerLive(running = true, signalDetection = true, signalActive = true,
                        lastEvent = com.mutemetkafasi.kokpit.data.DriveEvent(com.mutemetkafasi.kokpit.data.DriveEvent.Type.LANE_LEFT, 0, 0.0, 0.0, true))),
                hud = false, onHud = {}, onClose = {}, onCalibrate = {}, immersive = false,
            )
        }
        settle(); save("drive_cluster_land")
    }

    @Test
    fun clusterPortraitG() {
        compose.mainClock.autoAdvance = false
        theme {
            DriveModeScreen(
                DriveData(trip.copy(speedMs = 128 / 3.6f, overSpeed = true), VehicleState(), g, weather, false, 120, LocalTime.of(18, 42),
                    live = com.mutemetkafasi.kokpit.data.AnalyzerLive(running = true, copilot = com.mutemetkafasi.kokpit.data.CopilotLive(
                        ghost = com.mutemetkafasi.kokpit.data.GhostLive("x", 1_765_800_000_000, -22_000, 0.5f, false),
                        warning = com.mutemetkafasi.kokpit.data.CopilotWarning(com.mutemetkafasi.kokpit.data.CopilotWarning.Kind.GHOST_AHEAD, 50, -22_000, 1)))),
                hud = false, onHud = {}, onClose = {}, onCalibrate = {}, immersive = false,
            )
        }
        settleLive(); save("drive_cluster_port")
    }

    @Test
    fun clusterCopilot() {
        RuntimeEnvironment.setQualifiers("tr-rTR-w891dp-h411dp-land-xhdpi")
        val cp = com.mutemetkafasi.kokpit.data.CopilotLive(
            ghost = com.mutemetkafasi.kokpit.data.GhostLive("x", 1_765_800_000_000, -14_000, 0.42f, false),
            fatigue = 62, drivingMin = 128, water = 64, spills = 3, bumps = 2, knownBumps = 41,
            warning = com.mutemetkafasi.kokpit.data.CopilotWarning(com.mutemetkafasi.kokpit.data.CopilotWarning.Kind.BUMP, 140, 1),
        )
        compose.mainClock.autoAdvance = false
        theme {
            DriveModeScreen(
                DriveData(trip.copy(speedMs = 74 / 3.6f), VehicleState(), g.copy(lat = 0.22f, lon = -0.12f), weather, false, 0, LocalTime.of(18, 42),
                    live = com.mutemetkafasi.kokpit.data.AnalyzerLive(running = true, copilot = cp)),
                hud = false, onHud = {}, onClose = {}, onCalibrate = {}, immersive = false,
            )
        }
        settleLive(); save("drive_copilot")
    }

    @Test
    fun hud() {
        RuntimeEnvironment.setQualifiers("tr-rTR-w891dp-h411dp-land-xhdpi")
        theme {
            DriveModeScreen(
                DriveData(trip, VehicleState(rpm = 2400, obd = ObdStatus.CONNECTED), g, weather, false, 0, LocalTime.of(18, 42)),
                hud = true, onHud = {}, onClose = {}, onCalibrate = {}, immersive = false,
            )
        }
        settle(); save("drive_hud")
    }

    @Test
    fun performance() {
        val r = PerfResult(test = PerfTest.ZERO_100, seconds = 7.84, carName = "Clio")
        val hist = listOf(r, PerfResult(test = PerfTest.ZERO_100, seconds = 8.21), PerfResult(test = PerfTest.QUARTER_MILE, seconds = 15.9, meters = 402.3, trapKmh = 148f),
            PerfResult(test = PerfTest.BRAKE_100_0, seconds = 2.9, meters = 37.6), PerfResult(test = PerfTest.MID_80_120, seconds = 5.12))
        theme {
            PerformanceScreen(
                PerfState(PerfTest.ZERO_100, PerfPhase.DONE, 0L, 0.0, 101f, r, PerfHint.DONE), hist, true,
                {}, {}, {}, {}, acknowledged = true, onAcknowledge = {},
            )
        }
        settle(); save("perf_done")
    }

    @Test
    fun driveTabAndTrip() {
        RuntimeEnvironment.setQualifiers("tr-rTR-w411dp-h1900dp-xhdpi")
        val trips = listOf(
            TripRecord(startedAt = 1_765_900_000_000, endedAt = 1_765_903_000_000, distanceMeters = 48_300.0, durationMs = 41 * 60_000L,
                maxSpeedMs = 131 / 3.6f, points = route(), harshAccel = 2, harshBrake = 1, overSpeedSec = 40, carName = "Clio", analysis = analysis),
            TripRecord(startedAt = 1_765_800_000_000, endedAt = 1_765_801_000_000, distanceMeters = 12_100.0, durationMs = 22 * 60_000L,
                maxSpeedMs = 82 / 3.6f, points = route().take(120), harshAccel = 0, harshBrake = 0, carName = "Clio"),
        )
        theme(night = true) {
            LazyColumn(Modifier.fillMaxSize().background(K.bg).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                driveTab(64f, false, trips, listOf(PerfResult(test = PerfTest.ZERO_100, seconds = 7.84)), 120, {}, {}, {}, {}, signalDetection = true)
            }
        }
        settle(); save("tab_drive")
    }

    private val analysis = com.mutemetkafasi.kokpit.data.DriveStats(
        brakeCount = 34, hardBrakes = 2, brakeTimeMs = 151_000, maxDecel = 4.6f, turnsLeft = 7, turnsRight = 9, laneChanges = 11,
        signalDetection = true, signaledManeuvers = 22, unsignaledManeuvers = 5,
    )

    private fun events(r: List<RoutePoint>): List<com.mutemetkafasi.kokpit.data.DriveEvent> {
        fun at(i: Int, type: com.mutemetkafasi.kokpit.data.DriveEvent.Type, sig: Boolean? = null, v: Float = 0f) =
            com.mutemetkafasi.kokpit.data.DriveEvent(type, r[i].tMs, r[i].lat, r[i].lon, sig, v)
        return listOf(at(20, ET.TURN_RIGHT, true), at(48, ET.HARD_BRAKE, v = 4.6f), at(80, ET.LANE_LEFT, true), at(105, ET.LANE_RIGHT, false),
            at(140, ET.LANE_LEFT, true), at(176, ET.HARD_BRAKE, v = 3.8f), at(205, ET.LANE_RIGHT, false), at(230, ET.TURN_LEFT, true),
            at(62, ET.BUMP, v = 5.1f), at(160, ET.BUMP, v = 7.2f))
    }

    @Test
    fun tripDetail() {
        RuntimeEnvironment.setQualifiers("tr-rTR-w411dp-h1900dp-xhdpi")
        val r = route()
        val t = TripRecord(startedAt = 1_765_900_000_000, endedAt = 1_765_903_000_000, distanceMeters = 48_300.0, durationMs = 41 * 60_000L,
            maxSpeedMs = 131 / 3.6f, points = r, harshAccel = 2, harshBrake = 2, overSpeedSec = 40, carName = "Clio",
            analysis = analysis, events = events(r),
            copilot = com.mutemetkafasi.kokpit.data.CopilotStats(bumps = 6, hardBumps = 1, roadScore = 71, spills = 2, water = 76, fatigueMax = 34,
                ghostRefId = "x", ghostDeltaMs = -48_000, warnings = 3))
        theme { Box(Modifier.fillMaxSize()) { TripDetailScreen(t, false, {}, {}) } }
        settle(); save("trip_detail")
    }
}
