package com.mutemetkafasi.kokpit.ui

import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import android.content.Intent
import android.os.Bundle
import androidx.compose.foundation.layout.Column
import androidx.compose.ui.res.stringResource
import com.mutemetkafasi.kokpit.R
import com.mutemetkafasi.kokpit.data.CarProfile
import com.mutemetkafasi.kokpit.data.DesignStore
import com.mutemetkafasi.kokpit.data.Garage
import com.mutemetkafasi.kokpit.data.GarageStore
import com.mutemetkafasi.kokpit.data.ParkStore
import com.mutemetkafasi.kokpit.data.WidgetDesign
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
        handle(intent)
        setContent { KokpitRoot() }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        handle(intent)
    }

    private fun handle(i: Intent?) {
        val tab = i?.getStringExtra(EXTRA_TAB)?.let { runCatching { Tab.valueOf(it) }.getOrNull() } ?: return
        request.value = tab to (i.getStringExtra(EXTRA_SLOT) != null || i.getBooleanExtra(EXTRA_SEARCH, false))
        i.removeExtra(EXTRA_TAB)
    }

    companion object {
        const val EXTRA_TAB = "kokpit.tab"
        const val EXTRA_SLOT = "kokpit.slot"
        const val EXTRA_SEARCH = "kokpit.search"
        /** Widget'tan gelen istek: açılacak sekme ve arama kutusuna odaklanılsın mı. */
        val request = kotlinx.coroutines.flow.MutableStateFlow<Pair<Tab, Boolean>?>(null)
    }
}

/** Ana ekranın üstünde açılan tam ekran sayfalar. */
private sealed interface Overlay {
    data object Customize : Overlay
    data class Design(val design: WidgetDesign, val isNew: Boolean) : Overlay
    data class Car(val car: CarProfile, val isNew: Boolean) : Overlay
    data class Drive(val hud: Boolean) : Overlay
    data object Performance : Overlay
    data class Trip(val trip: com.mutemetkafasi.kokpit.data.TripRecord) : Overlay
}

@Composable
fun KokpitRoot() {
    val ctx = LocalContext.current
    val app = ctx.applicationContext
    val store = remember { SettingsStore(app) }
    val garageStore = remember { GarageStore(app) }
    val designStore = remember { DesignStore(app) }
    val parkStore = remember { ParkStore(app) }
    val settings by store.settings.collectAsStateWithLifecycle(UserSettings())
    val weather by store.weather.collectAsStateWithLifecycle(null)
    val lastTrip by store.lastTrip.collectAsStateWithLifecycle(null)
    val garage by garageStore.garage.collectAsStateWithLifecycle(Garage(emptyList(), null))
    val designs by designStore.state.collectAsStateWithLifecycle(DesignStore.State(emptyList(), null))
    val parkSpot by parkStore.spot.collectAsStateWithLifecycle(null)
    val trip by TripTracker.state.collectAsStateWithLifecycle()
    val trips by com.mutemetkafasi.kokpit.data.TripHistory.trips.collectAsStateWithLifecycle()
    val perfResults by com.mutemetkafasi.kokpit.data.PerfHistory.results.collectAsStateWithLifecycle()
    val roadBumps by com.mutemetkafasi.kokpit.data.RoadMemory.bumps.collectAsStateWithLifecycle()
    LaunchedEffect(Unit) { com.mutemetkafasi.kokpit.data.RoadMemory.load(app) }
    val places by com.mutemetkafasi.kokpit.data.PlaceStore.places.collectAsStateWithLifecycle()
    val navApp by remember { com.mutemetkafasi.kokpit.data.Navigator.appFlow(app) }.collectAsStateWithLifecycle(com.mutemetkafasi.kokpit.data.NavApp.AUTO)
    val installedNavApps = remember { com.mutemetkafasi.kokpit.data.Navigator.installedApps(app) }
    val request by MainActivity.request.collectAsStateWithLifecycle()
    var focusSearch by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) {
        com.mutemetkafasi.kokpit.data.PlaceStore.load(app)
        com.mutemetkafasi.kokpit.data.TripHistory.load(app)
        com.mutemetkafasi.kokpit.data.PerfHistory.load(app)
    }
    val vehicle by Vehicle.state.collectAsStateWithLifecycle()
    val car = garage.active
    var showObd by remember { mutableStateOf(false) }
    var overlay by remember { mutableStateOf<Overlay?>(null) }
    var tab by rememberSaveable { mutableStateOf(Tab.HOME) }
    LaunchedEffect(request) {
        request?.let { (t, focus) -> overlay = null; tab = t; focusSearch = focus; MainActivity.request.value = null }
    }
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
    val defaultCarName = stringResource(R.string.garage_default_name)
    LaunchedEffect(Unit) { garageStore.ensureDefault(defaultCarName) }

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

    val micPermission = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted -> if (granted) scope.launch { store.setSignalDetection(true) } }

    val btPermission = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted -> if (granted) showObd = true }
    val openObd = {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S &&
            ContextCompat.checkSelfPermission(app, Manifest.permission.BLUETOOTH_CONNECT) != PackageManager.PERMISSION_GRANTED
        ) btPermission.launch(Manifest.permission.BLUETOOTH_CONNECT) else showObd = true
    }

    // Telefonda sürüş başlarken etkin aracın OBD adaptörü varsa devir için bağlan.
    LaunchedEffect(trip.active, car?.obdAddress) {
        val addr = car?.obdAddress
        if (trip.active && addr != null) ObdClient.start(app, addr, car.obdName)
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
    BackHandler(enabled = overlay != null) { overlay = null }
    BackHandler(enabled = overlay == null && tab != Tab.HOME) { tab = Tab.HOME }

    KokpitTheme(accent = Color(settings.accent.colorInt), night = night) {
      val background = scene != null && settings.sceneBackground
      K.translucent = background && tab == Tab.HOME
      when (val o = overlay) {
        is Overlay.Drive -> DriveModeHost(
            hud = o.hud,
            weather = weather, imperial = settings.imperial, speedAlert = settings.speedAlert, car = car,
            onHud = { on -> scope.launch { store.setHud(on) }; overlay = Overlay.Drive(on) },
            onClose = { overlay = null },
        )
        Overlay.Performance -> PerformanceHost(
            results = perfResults, carName = car?.name, hasLocation = hasLocation,
            acknowledged = settings.perfAck, onAcknowledge = { scope.launch { store.setPerfAck() } },
            onBack = { overlay = null },
        )
        is Overlay.Trip -> TripDetailScreen(
            o.trip, settings.imperial,
            onDelete = { scope.launch { com.mutemetkafasi.kokpit.data.TripHistory.delete(app, o.trip.id) }; overlay = null },
            onBack = { overlay = null },
        )
        Overlay.Customize -> CustomizeScreen(settings, actions, onBack = { overlay = null })
        is Overlay.Design -> DesignEditor(
            initial = o.design,
            isActive = designs.activeId == o.design.id || designs.designs.isEmpty(),
            weather = weather, car = car,
            onSave = { d, active ->
                scope.launch {
                    designStore.upsert(d)
                    if (active) designStore.setActive(d.id)
                    com.mutemetkafasi.kokpit.widget.Widgets.refreshAll(app)
                }
                overlay = null
            },
            onDelete = if (o.isNew) null else ({
                scope.launch { designStore.remove(o.design.id); com.mutemetkafasi.kokpit.widget.Widgets.refreshAll(app) }
                overlay = null
            }),
            onBack = { overlay = null },
        )
        is Overlay.Car -> CarEditor(
            initial = o.car,
            canDelete = !o.isNew && garage.cars.size > 1,
            onSave = { c ->
                scope.launch { garageStore.upsert(c); com.mutemetkafasi.kokpit.widget.Widgets.refreshAll(app) }
                overlay = null
            },
            onDelete = { scope.launch { garageStore.remove(o.car.id) }; overlay = null },
            onBack = { overlay = null },
        )
        null -> Column(Modifier.fillMaxSize().background(K.bg)) {
          Box(Modifier.weight(1f)) {
            if (tab == Tab.HOME && background && scene != null) {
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
                    bottom = 24.dp,
                ),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
              when (tab) {
                Tab.HOME -> {
                    item { Header(onCustomize = { overlay = Overlay.Customize }) }
                    // Sahne arka plandaysa üstte ikinci kez göstermeye gerek yok.
                    item { CarMediaCard(scene = if (background) null else scene, onPickScene = { overlay = Overlay.Customize }) }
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
                            obdName = car?.obdName,
                            onObd = openObd,
                            onFullscreen = { if (hasLocation) overlay = Overlay.Drive(settings.hud) else askLocation() },
                        )
                    }
                    item { CarCard() }
                    item { CustomizeEntryCard(settings, night, onOpen = { overlay = Overlay.Customize }) }
                    item { Footer() }
                }
                Tab.DRIVE -> driveTab(
                    speedKmh = trip.speedMs * 3.6f, imperial = settings.imperial, trips = trips, perf = perfResults,
                    speedAlert = settings.speedAlert,
                    onDriveMode = { hud -> if (hasLocation) overlay = Overlay.Drive(hud || settings.hud) else askLocation() },
                    onPerformance = { overlay = Overlay.Performance },
                    onSpeedAlert = { v -> scope.launch { store.setSpeedAlert(v) } },
                    onTrip = { overlay = Overlay.Trip(it) },
                    signalDetection = settings.signalDetection,
                    onSignalDetection = { on ->
                        if (on && ContextCompat.checkSelfPermission(app, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                            micPermission.launch(Manifest.permission.RECORD_AUDIO)
                        } else scope.launch { store.setSignalDetection(on) }
                    },
                    copilot = settings.copilot,
                    knownBumps = roadBumps.count { it.trusted },
                    onCopilot = { c -> scope.launch { store.setCopilot(c) } },
                    onClearRoad = { scope.launch { com.mutemetkafasi.kokpit.data.RoadMemory.clear(app) } },
                )
                Tab.WIDGETS -> designsTab(
                    designs, weather, car,
                    onOpen = { overlay = Overlay.Design(it, isNew = false) },
                    onNewFromTemplate = { overlay = Overlay.Design(it, isNew = true) },
                )
                Tab.ROUTE -> routeTab(
                    places, navApp, installedNavApps, focusSearch, parkSpot, car, hasLocation, askLocation,
                    onNavApp = { scope.launch { com.mutemetkafasi.kokpit.data.Navigator.setApp(app, it) } },
                )
                Tab.GARAGE -> garageTab(
                    garage,
                    onActivate = { c -> scope.launch { garageStore.setActive(c.id); com.mutemetkafasi.kokpit.widget.Widgets.refreshAll(app) } },
                    onEdit = { overlay = Overlay.Car(it, isNew = false) },
                    onAdd = { overlay = Overlay.Car(CarProfile(name = ""), isNew = true) },
                )
              }
            }
          }
          BottomBar(tab, WindowInsets.safeDrawing.asPaddingValues().calculateBottomPadding()) { tab = it }
        }
      }
        if (showObd && car != null) {
            ObdPickerDialog(
                connectedName = car.obdName,
                onPick = { d ->
                    showObd = false
                    scope.launch {
                        garageStore.upsert(car.copy(obdAddress = d.address, obdName = d.name))
                        ObdClient.stop()
                        ObdClient.start(app, d.address, d.name)
                    }
                },
                onForget = {
                    showObd = false
                    ObdClient.stop()
                    scope.launch { garageStore.upsert(car.copy(obdAddress = null, obdName = null)) }
                },
                onDismiss = { showObd = false },
            )
        }
    }
}

/** Sürüş Modu açıkken yolculuk takibi, G-kuvvet ölçer ve (varsa) OBD adaptörü çalışır. */
@Composable
private fun DriveModeHost(
    hud: Boolean,
    weather: WeatherSnapshot?,
    imperial: Boolean,
    speedAlert: Int,
    car: CarProfile?,
    onHud: (Boolean) -> Unit,
    onClose: () -> Unit,
) {
    val app = LocalContext.current.applicationContext
    androidx.compose.runtime.DisposableEffect(Unit) {
        TripTracker.acquire(app)
        com.mutemetkafasi.kokpit.data.GForce.acquire(app)
        val obd = car?.obdAddress
        val startedObd = obd != null && !ObdClient.isRunning
        if (startedObd) ObdClient.start(app, obd!!, car.obdName)
        onDispose {
            com.mutemetkafasi.kokpit.data.GForce.release()
            TripTracker.release()
            if (startedObd) ObdClient.stop()
        }
    }
    BackHandler(onBack = onClose)
    val trip by TripTracker.state.collectAsStateWithLifecycle()
    val vehicle by Vehicle.state.collectAsStateWithLifecycle()
    val g by com.mutemetkafasi.kokpit.data.GForce.state.collectAsStateWithLifecycle()
    val minute = rememberMinute()
    val live by com.mutemetkafasi.kokpit.data.DriveAnalyzer.live.collectAsStateWithLifecycle()
    DriveModeScreen(
        DriveData(trip, vehicle, g, weather, imperial, speedAlert, now = remember(minute) { LocalTime.now() }, live = live),
        hud = hud, onHud = onHud, onClose = onClose,
        onCalibrate = { com.mutemetkafasi.kokpit.data.GForce.calibrate() },
    )
}

/** Performans ekranı açıkken GPS okumaları ölçüm motoruna akar; sonuçlar kaydedilir. */
@Composable
private fun PerformanceHost(
    results: List<com.mutemetkafasi.kokpit.data.PerfResult>,
    carName: String?,
    hasLocation: Boolean,
    acknowledged: Boolean,
    onAcknowledge: () -> Unit,
    onBack: () -> Unit,
) {
    val app = LocalContext.current.applicationContext
    androidx.compose.runtime.DisposableEffect(Unit) {
        TripTracker.acquire(app)
        onDispose { com.mutemetkafasi.kokpit.data.PerfEngine.cancel(); TripTracker.release() }
    }
    LaunchedEffect(Unit) {
        TripTracker.fixes.collect { loc ->
            com.mutemetkafasi.kokpit.data.PerfEngine.onFix(loc, carName)?.let {
                com.mutemetkafasi.kokpit.data.PerfHistory.add(app, it)
            }
        }
    }
    BackHandler(onBack = onBack)
    val state by com.mutemetkafasi.kokpit.data.PerfEngine.state.collectAsStateWithLifecycle()
    PerformanceScreen(
        state, results, gpsReady = hasLocation,
        onSelect = { com.mutemetkafasi.kokpit.data.PerfEngine.select(it) },
        onArm = { com.mutemetkafasi.kokpit.data.PerfEngine.arm() },
        onCancel = { com.mutemetkafasi.kokpit.data.PerfEngine.cancel() },
        onBack = onBack, acknowledged = acknowledged, onAcknowledge = onAcknowledge,
    )
}
