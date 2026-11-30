package com.mutemetkafasi.kokpit.ui

import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Box
import androidx.compose.runtime.saveable.rememberSaveable
import com.mutemetkafasi.kokpit.data.Scene
import com.mutemetkafasi.kokpit.data.ThemeMode
import com.mutemetkafasi.kokpit.data.WeatherSnapshot
import java.time.LocalTime
import androidx.core.content.ContextCompat
import com.mutemetkafasi.kokpit.data.ObdClient
import com.mutemetkafasi.kokpit.data.Vehicle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.mutemetkafasi.kokpit.data.Locator
import com.mutemetkafasi.kokpit.data.SettingsStore
import com.mutemetkafasi.kokpit.data.TripTracker
import com.mutemetkafasi.kokpit.data.UserSettings
import com.mutemetkafasi.kokpit.data.WeatherRepository
import kotlinx.coroutines.launch

/**
 * Otomatik modda: hava verisindeki gün doğumu/batımına göre; veri yoksa telefonun sistem ayarı.
 * Arabalardaki far sensörlü gösterge paneli gibi davranır.
 */
fun isNight(mode: ThemeMode, weather: WeatherSnapshot?, systemDark: Boolean, now: LocalTime = LocalTime.now()): Boolean =
    when (mode) {
        ThemeMode.DAY -> false
        ThemeMode.NIGHT -> true
        ThemeMode.AUTO -> {
            val rise = weather?.sunrise?.let { runCatching { LocalTime.parse(it) }.getOrNull() }
            val set = weather?.sunset?.let { runCatching { LocalTime.parse(it) }.getOrNull() }
            if (rise != null && set != null) now.isBefore(rise) || !now.isBefore(set) else systemDark
        }
    }

/** Dakikada bir değişen değer; otomatik modun gün doğumu/batımında kendiliğinden geçmesi için. */
@Composable
private fun rememberMinute(): Long {
    var minute by remember { mutableStateOf(System.currentTimeMillis() / 60_000) }
    LaunchedEffect(Unit) {
        while (true) {
            kotlinx.coroutines.delay(60_000 - System.currentTimeMillis() % 60_000)
            minute = System.currentTimeMillis() / 60_000
        }
    }
    return minute
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(NightPalette.bg.toArgb()),
            navigationBarStyle = SystemBarStyle.dark(NightPalette.bg.toArgb()),
        )
        super.onCreate(savedInstanceState)
        setContent { KokpitRoot() }
    }
}

@Composable
fun KokpitRoot() {
    val ctx = LocalContext.current
    val app = ctx.applicationContext
    val store = remember { SettingsStore(app) }
    val settings by store.settings.collectAsStateWithLifecycle(UserSettings())
    val weather by store.weather.collectAsStateWithLifecycle(null)
    val lastTrip by store.lastTrip.collectAsStateWithLifecycle(null)
    val trip by TripTracker.state.collectAsStateWithLifecycle()
    val vehicle by Vehicle.state.collectAsStateWithLifecycle()
    var showObd by remember { mutableStateOf(false) }
    var customizing by rememberSaveable { mutableStateOf(false) }
    val systemDark = isSystemInDarkTheme()
    val now = rememberMinute()
    val night = remember(settings.theme, weather, now, systemDark) { isNight(settings.theme, weather, systemDark) }
    val scene = Scene.of(settings.scene)
    val activity = ctx as? ComponentActivity
    LaunchedEffect(night) {
        val bar = if (night) SystemBarStyle.dark(NightPalette.bg.toArgb())
        else SystemBarStyle.light(DayPalette.bg.toArgb(), NightPalette.bg.toArgb())
        activity?.enableEdgeToEdge(statusBarStyle = bar, navigationBarStyle = bar)
    }
    val scope = rememberCoroutineScope()

    var hasLocation by remember { mutableStateOf(Locator.hasPermission(app)) }
    var loading by remember { mutableStateOf(false) }
    var failed by remember { mutableStateOf(false) }

    fun refresh(force: Boolean) = scope.launch {
        loading = true
        failed = if (force) WeatherRepository.refresh(app).isFailure
        else WeatherRepository.ensureFresh(app) == null
        loading = false
    }

    val permission = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) {
        hasLocation = Locator.hasPermission(app)
        if (hasLocation) refresh(force = true)
    }
    val askLocation = {
        permission.launch(
            arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION)
        )
    }

    val btPermission = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted -> if (granted) showObd = true }
    val openObd = {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S &&
            ContextCompat.checkSelfPermission(app, Manifest.permission.BLUETOOTH_CONNECT) != PackageManager.PERMISSION_GRANTED
        ) btPermission.launch(Manifest.permission.BLUETOOTH_CONNECT) else showObd = true
    }

    // Telefonda sürüş başlarken kayıtlı adaptör varsa devir için bağlan.
    LaunchedEffect(trip.active, settings.obdAddress) {
        val addr = settings.obdAddress
        if (trip.active && addr != null) ObdClient.start(app, addr, settings.obdName)
    }

    LaunchedEffect(hasLocation, settings.imperial) {
        if (hasLocation) refresh(force = false) else askLocation()
    }

    val actions = CustomizeActions(
        onTheme = { scope.launch { store.setTheme(it) } },
        onAccent = { scope.launch { store.setAccent(it); com.mutemetkafasi.kokpit.widget.Widgets.refreshAll(app) } },
        onScene = { scope.launch { store.setScene(it?.name) } },
        onSceneBackground = { scope.launch { store.setSceneBackground(it) } },
        onSceneDim = { scope.launch { store.setSceneDim(it) } },
        onImperial = { scope.launch { store.setImperial(it) } },
    )
    BackHandler(enabled = customizing) { customizing = false }

    KokpitTheme(accent = Color(settings.accent.colorInt), night = night) {
      val background = scene != null && settings.sceneBackground
      K.translucent = background
      if (customizing) {
        CustomizeScreen(settings, actions, onBack = { customizing = false })
      } else Box(Modifier.fillMaxSize().background(K.bg)) {
        if (background && scene != null) {
            androidx.compose.foundation.Image(
                androidx.compose.ui.res.painterResource(scene.posterRes), null,
                contentScale = androidx.compose.ui.layout.ContentScale.Crop, modifier = Modifier.fillMaxSize(),
            )
            VideoLoop(scene.uri(ctx), Modifier.fillMaxSize(), playing = rememberMotionEnabled())
            Box(Modifier.fillMaxSize().background(K.bg.copy(alpha = settings.sceneDim)))
        }
        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(
                start = 16.dp, end = 16.dp,
                top = WindowInsets.safeDrawing.asPaddingValues().calculateTopPadding() + 8.dp,
                bottom = WindowInsets.safeDrawing.asPaddingValues().calculateBottomPadding() + 24.dp,
            ),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            item { Header(onCustomize = { customizing = true }) }
            // Sahne arka plandaysa üstte ikinci kez göstermeye gerek yok.
            item { CarMediaCard(scene = if (background) null else scene, onPickScene = { customizing = true }) }
            item { ClockCard(weather) }
            if (!hasLocation) item { LocationCard(onAllow = askLocation) }
            item {
                WeatherCard(
                    weather = weather,
                    imperial = settings.imperial,
                    loading = loading,
                    failed = failed,
                    onRefresh = { refresh(force = true) },
                )
            }
            item {
                DriveCard(
                    trip = trip,
                    lastTrip = lastTrip,
                    imperial = settings.imperial,
                    canTrack = hasLocation,
                    onToggle = { if (hasLocation) TripTracker.togglePhone(app) else askLocation() },
                    vehicle = vehicle,
                    obdName = settings.obdName,
                    onObd = openObd,
                )
            }
            item { CarCard() }
            item { CustomizeEntryCard(settings, night, onOpen = { customizing = true }) }
            item { Footer() }
        }
      }
        if (showObd) {
            ObdPickerDialog(
                connectedName = settings.obdName,
                onPick = { d ->
                    showObd = false
                    scope.launch {
                        store.setObd(d.address, d.name)
                        ObdClient.stop()
                        ObdClient.start(app, d.address, d.name)
                    }
                },
                onForget = {
                    showObd = false
                    ObdClient.stop()
                    scope.launch { store.setObd(null, null) }
                },
                onDismiss = { showObd = false },
            )
        }
    }
}
