package com.mutemetkafasi.kokpit.data

import android.annotation.SuppressLint
import android.content.Context
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.os.Looper
import android.os.SystemClock
import com.mutemetkafasi.kokpit.widget.Widgets
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class TripState(
    val active: Boolean = false,
    val speedMs: Float = 0f,
    val distanceMeters: Double = 0.0,
    val startedAtElapsed: Long = 0L,
    val maxSpeedMs: Float = 0f,
    val bearing: Float? = null,
    val harshAccel: Int = 0,
    val harshBrake: Int = 0,
    val overSpeedSec: Int = 0,
    /** Hız uyarısı eşiğinin üstünde mi (km/sa). */
    val overSpeed: Boolean = false,
) {
    fun elapsedMillis(now: Long = SystemClock.elapsedRealtime()): Long =
        if (active) now - startedAtElapsed else 0L
}

/**
 * Telefonun GPS'inden anlık hız ve mesafe hesaplar.
 * Hem telefondaki sürüş kartı hem de Android Auto ekranı aynı akışı dinler;
 * kaç ekran bağlıysa sayılır, sonuncusu ayrılınca yolculuk kaydedilir.
 */
object TripTracker {
    /** Ani hızlanma eşiği ≈ 0,3 g; ani fren ≈ 0,36 g. */
    private const val HARSH_ACCEL = 3.0
    private const val HARSH_BRAKE = 3.5

    private val _state = MutableStateFlow(TripState())
    val state: StateFlow<TripState> = _state.asStateFlow()

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default)
    private var holders = 0
    private var lastFix: Location? = null
    private var lastPersist = 0L
    private var manager: LocationManager? = null
    private var appContext: Context? = null

    private val listener = LocationListener { onFix(it) }

    /** Ham GPS okumaları (performans testleri bunları dinler). */
    private val _fixes = kotlinx.coroutines.flow.MutableSharedFlow<Location>(extraBufferCapacity = 16)
    val fixes: kotlinx.coroutines.flow.SharedFlow<Location> = _fixes

    /** Hız uyarısı eşiği (km/sa, 0 = kapalı). Ayarlardan güncellenir. */
    @Volatile var speedAlertKmh: Int = 0

    private val route = mutableListOf<RoutePoint>()
    private var lastRoutePoint: Location? = null
    private var startedWall = 0L
    private var prevSpeed: Pair<Float, Long>? = null

    /** Telefondaki "Sürüşü başlat" düğmesinin tuttuğu kayıt; araç ekranından bağımsızdır. */
    var phoneHold: Boolean = false
        private set

    fun togglePhone(context: Context) {
        if (phoneHold) { phoneHold = false; release() } else { phoneHold = true; acquire(context) }
        if (phoneHold && !_state.value.active) phoneHold = false
    }

    @SuppressLint("MissingPermission")
    @Synchronized
    fun acquire(context: Context) {
        holders++
        if (_state.value.active) return
        if (!Locator.hasPermission(context)) { holders--; return }
        appContext = context.applicationContext
        val lm = context.getSystemService(LocationManager::class.java) ?: return
        manager = lm
        lastFix = null
        synchronized(route) { route.clear() }
        lastRoutePoint = null
        prevSpeed = null
        startedWall = System.currentTimeMillis()
        _state.value = TripState(active = true, startedAtElapsed = SystemClock.elapsedRealtime())
        DriveAnalyzer.start(context.applicationContext, _state.value.startedAtElapsed)
        val provider = if (LocationManager.GPS_PROVIDER in lm.getProviders(true))
            LocationManager.GPS_PROVIDER else LocationManager.NETWORK_PROVIDER
        runCatching { lm.requestLocationUpdates(provider, 1000L, 0f, listener, Looper.getMainLooper()) }
    }

    @Synchronized
    fun release() {
        if (holders == 0) return
        holders--
        if (holders > 0 || !_state.value.active) return
        manager?.removeUpdates(listener)
        val res = DriveAnalyzer.stop(_state.value.elapsedMillis())
        val analysis = res.stats; val events = res.events
        val s = _state.value
        val ctx = appContext
        _state.value = TripState()
        // Sürüş bitti: araç park edildi sayılır; son iyi konumu park yeri olarak kaydet.
        if (ctx != null && s.distanceMeters >= 200) {
            scope.launch {
                val car = GarageStore(ctx).current().active
                if (car?.autoPark != false) ParkStore(ctx).saveFromLastFix(car)
            }
        }
        // 200 m altındaki "yolculuklar" (ör. uygulamayı açıp kapatmak) kaydedilmez.
        if (ctx != null && s.distanceMeters >= 200) {
            val pts = synchronized(route) { route.toList() }
            val endFix = lastFix
            scope.launch {
                // Navigasyon hedefine varıldı mı; yoksa durulan yer "Gittiğin yerler"e eklenir.
                val end = endFix ?: pts.lastOrNull()?.let { rp -> Location("route").apply { latitude = rp.lat; longitude = rp.lon } }
                val dest = end?.let { runCatching { PlaceStore.onTripEnded(ctx, it, startedWall) }.getOrNull() }
                TripHistory.add(
                    ctx,
                    TripRecord(
                        startedAt = startedWall, endedAt = System.currentTimeMillis(), distanceMeters = s.distanceMeters,
                        durationMs = s.elapsedMillis(), maxSpeedMs = s.maxSpeedMs, points = pts,
                        harshAccel = s.harshAccel, harshBrake = maxOf(s.harshBrake, analysis.hardBrakes), overSpeedSec = s.overSpeedSec,
                        carName = GarageStore(ctx).current().active?.name,
                        analysis = analysis, events = events, dest = dest, copilot = res.copilot,
                    ),
                )
                SettingsStore(ctx).saveTrip(
                    TripSummary(s.distanceMeters, s.elapsedMillis(), s.maxSpeedMs, System.currentTimeMillis())
                )
                Widgets.refreshAll(ctx)
            }
        }
    }

    private fun onFix(loc: Location) {
        val s = _state.value
        if (!s.active) return
        // Doğruluğu düşük okumaları mesafeye katmıyoruz; şehir içinde GPS sıçramalarını eler.
        val prev = lastFix
        var added = 0.0
        if (loc.accuracy <= 35f) {
            if (prev != null) {
                val d = prev.distanceTo(loc).toDouble()
                val dt = (loc.elapsedRealtimeNanos - prev.elapsedRealtimeNanos) / 1e9
                // 70 m/s (~250 km/s) üzerindeki atlamalar ölçüm hatasıdır.
                if (dt > 0 && d / dt < 70 && d > 2) added = d
            }
            lastFix = loc
            val now = SystemClock.elapsedRealtime()
            val ctx = appContext
            if (ctx != null && now - lastPersist > 20_000) {
                lastPersist = now
                scope.launch { ParkStore(ctx).rememberFix(loc) }
            }
        }
        val speed = if (loc.hasSpeed()) loc.speed else 0f
        _fixes.tryEmit(loc)
        DriveAnalyzer.onFix(loc)

        // Rota: 25 m'de ya da 15 sn'de bir nokta
        if (loc.accuracy <= 35f) {
            val lr = lastRoutePoint
            val t = SystemClock.elapsedRealtime() - s.startedAtElapsed
            if (lr == null || lr.distanceTo(loc) > 25 || (loc.time - lr.time) > 15_000) {
                synchronized(route) { route += RoutePoint(loc.latitude, loc.longitude, speed, t) }
                lastRoutePoint = loc
            }
        }

        // Ani hızlanma / fren: ardışık okumalar arasındaki hız değişimi (m/s²)
        var ha = s.harshAccel; var hb = s.harshBrake
        val nowNs = loc.elapsedRealtimeNanos
        prevSpeed?.let { (v0, t0) ->
            val dt = (nowNs - t0) / 1e9
            if (dt in 0.8..3.0) {
                val a = (speed - v0) / dt
                if (a > HARSH_ACCEL) ha++
                if (a < -HARSH_BRAKE) hb++
            }
        }
        prevSpeed = speed to nowNs

        val limit = speedAlertKmh
        val over = limit > 0 && speed * 3.6f > limit
        _state.value = s.copy(
            speedMs = speed,
            distanceMeters = s.distanceMeters + added,
            maxSpeedMs = maxOf(s.maxSpeedMs, speed),
            bearing = if (loc.hasBearing() && speed > 1.5f) loc.bearing else s.bearing,
            harshAccel = ha, harshBrake = hb,
            overSpeed = over,
            overSpeedSec = s.overSpeedSec + if (over) 1 else 0,
        )
    }
}
