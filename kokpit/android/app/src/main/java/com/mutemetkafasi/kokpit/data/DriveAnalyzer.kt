package com.mutemetkafasi.kokpit.data

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.location.Location
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaRecorder
import android.os.SystemClock
import androidx.core.content.ContextCompat
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlin.math.sqrt

/** Sürüş Modu'nda gösterilen canlı analiz durumu. */
data class AnalyzerLive(
    val running: Boolean = false,
    val signalDetection: Boolean = false,
    val signalActive: Boolean = false,
    val lastEvent: DriveEvent? = null,
    val stats: DriveStats = DriveStats(),
    val copilot: CopilotLive = CopilotLive(),
)

/** Yardımcı Pilot'un ekrana yansıyan uyarısı. */
data class CopilotWarning(val kind: Kind, val distanceM: Int = 0, val id: Long = SystemClock.elapsedRealtime()) {
    enum class Kind { BUMP, FATIGUE, BREAK }
}

data class CopilotLive(
    val ghost: GhostLive? = null,
    val fatigue: Int = 0,
    val drivingMin: Int = 0,
    val water: Int = 100,
    val spills: Int = 0,
    val bumps: Int = 0,
    val knownBumps: Int = 0,
    val warning: CopilotWarning? = null,
)

/** Yolculuk sonunda analizden çıkanlar. */
data class AnalyzerResult(val stats: DriveStats, val events: List<DriveEvent>, val copilot: CopilotStats)

/**
 * Yolculuk boyunca fren, dönüş, şerit değiştirme ve (açıksa) sinyal sesini izler.
 * Yolculuk takibiyle birlikte başlar ve biter; sonuç yolculuk kaydına eklenir.
 */
object DriveAnalyzer : SensorEventListener {
    private val _live = MutableStateFlow(AnalyzerLive())
    val live: StateFlow<AnalyzerLive> = _live.asStateFlow()

    @Volatile var signalDetectionEnabled = false
    @Volatile var prefs = CopilotPrefs()

    private val scope = kotlinx.coroutines.CoroutineScope(kotlinx.coroutines.SupervisorJob() + kotlinx.coroutines.Dispatchers.Default)
    private var appCtx: Context? = null
    // Yardımcı Pilot
    private var bump = BumpDetector()
    private var spill = SpillMeter()
    private var fatigue = FatigueMonitor()
    private var ghost: GhostRace? = null
    private var ghostTried = 0L
    private var ghostMilestone = 0
    private var startFix: Location? = null
    private var traveled = 0.0
    private val warned = HashSet<String>()
    private var warnings = 0
    private var fatigueAlerted = 0
    private var fatigueMax = 0
    private var copilot = CopilotLive()
    @Volatile private var gyroMag = 0f
    private val lin = FloatArray(3)

    private var sm: SensorManager? = null
    private var brakes = BrakeDetector()
    private var maneuvers = ManeuverDetector()
    private val signal = SignalDetector()
    private val events = mutableListOf<DriveEvent>()
    private var stats = DriveStats()
    private var tripStart = 0L
    private var lastLoc: Location? = null
    @Volatile private var speedKmh = 0f

    private val gravity = FloatArray(3)
    private var gInit = false
    private var yawSmooth = 0f
    private var lastYawFeed = 0L

    @Volatile private var audioThread: Thread? = null
    @Volatile private var audioRun = false

    @Synchronized
    fun start(context: Context, tripStartElapsed: Long) {
        stopSensors()
        brakes = BrakeDetector(); maneuvers = ManeuverDetector()
        synchronized(events) { events.clear() }
        tripStart = tripStartElapsed
        gInit = false; yawSmooth = 0f
        appCtx = context.applicationContext
        bump = BumpDetector(); spill = SpillMeter(); fatigue = FatigueMonitor()
        ghost = null; ghostTried = 0; ghostMilestone = 0; startFix = null; traveled = 0.0
        warned.clear(); warnings = 0; fatigueAlerted = 0; fatigueMax = 0
        copilot = CopilotLive()
        val p = prefs
        if (p.voice) Voice.start(context)
        scope.launch {
            RoadMemory.load(context)
            TripHistory.load(context)
            copilot = copilot.copy(knownBumps = RoadMemory.bumps.value.count { it.trusted })
        }
        val wantSignal = signalDetectionEnabled && hasMic(context)
        stats = DriveStats(signalDetection = wantSignal)
        val m = context.getSystemService(SensorManager::class.java)
        sm = m
        m?.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)?.let { m.registerListener(this, it, SensorManager.SENSOR_DELAY_GAME) }
        m?.getDefaultSensor(Sensor.TYPE_GYROSCOPE)?.let { m.registerListener(this, it, SensorManager.SENSOR_DELAY_GAME) }
        if (wantSignal) startAudio()
        _live.value = AnalyzerLive(running = true, signalDetection = wantSignal, stats = stats, copilot = copilot)
    }

    /** Yolculuk bitince çağrılır; özet, olaylar ve Yardımcı Pilot sonuçları. */
    @Synchronized
    fun stop(durationMs: Long = 0): AnalyzerResult {
        stopSensors()
        val end = lastLoc
        val g = ghost
        val ghostDelta = if (g != null && end != null) g.finish(end.latitude, end.longitude, durationMs) else null
        val cp = CopilotStats(
            bumps = bump.count, hardBumps = bump.hardCount, roadScore = bump.roadScore,
            spills = spill.spills, water = spill.water, fatigueMax = fatigueMax,
            ghostRefId = g?.ref?.id, ghostDeltaMs = ghostDelta, warnings = warnings,
        )
        if (_live.value.running && prefs.voice && ghostDelta != null) {
            val tr = isTurkish()
            Voice.say(if (ghostDelta < 0) com.mutemetkafasi.kokpit.R.string.voice_ghost_record else com.mutemetkafasi.kokpit.R.string.voice_ghost_slower,
                spokenDuration(ghostDelta, tr), urgent = true)
        }
        Voice.stop(if (ghostDelta != null) 7000 else 0)
        appCtx?.let { c -> scope.launch { RoadMemory.save(c) } }
        val result = AnalyzerResult(stats, synchronized(events) { events.toList() }, cp)
        _live.value = AnalyzerLive()
        return result
    }

    private fun isTurkish() = (appCtx?.resources?.configuration?.locales?.get(0)?.language ?: "tr") == "tr"

    private fun warn(w: CopilotWarning) {
        warnings++
        copilot = copilot.copy(warning = w)
        _live.value = _live.value.copy(copilot = copilot)
    }

    private fun stopSensors() {
        sm?.unregisterListener(this); sm = null
        audioRun = false
        audioThread?.join(300); audioThread = null
    }

    fun hasMic(context: Context) =
        ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED

    /** TripTracker her GPS okumasında çağırır. */
    fun onFix(loc: Location) {
        if (!_live.value.running) return
        lastLoc = loc
        val v = if (loc.hasSpeed()) loc.speed.toDouble() else 0.0
        speedKmh = (v * 3.6).toFloat()
        val t = loc.elapsedRealtimeNanos / 1_000_000
        brakes.onSpeed(v, t)?.let { (hard, peak) ->
            add(DriveEvent(if (hard) DriveEvent.Type.HARD_BRAKE else DriveEvent.Type.BRAKE, t - tripStart, loc.latitude, loc.longitude, value = peak.toFloat()))
        }
        stats = stats.copy(brakeCount = brakes.count, hardBrakes = brakes.hardCount, brakeTimeMs = brakes.totalMs, maxDecel = brakes.maxDecel.toFloat())
        onCopilotFix(loc, v.toFloat(), t - tripStart)
        _live.value = _live.value.copy(stats = stats, copilot = copilot)
    }

    private fun onCopilotFix(loc: Location, speedMs: Float, elapsed: Long) {
        val p = prefs
        val first = startFix
        if (first == null) { if (loc.accuracy <= 35f) startFix = loc } else if (loc.accuracy <= 35f) {
            lastGood?.let { traveled += it.distanceTo(loc) }
        }
        if (loc.accuracy <= 35f) lastGood = loc

        // Yorgunluk
        val hour = java.time.LocalTime.now().hour
        val f = fatigue.onTick(elapsed, speedKmh, hour)
        fatigueMax = maxOf(fatigueMax, f)
        copilot = copilot.copy(fatigue = f, drivingMin = fatigue.drivingMinutes)
        if (p.fatigue) {
            if (f >= 80 && fatigueAlerted < 80) {
                fatigueAlerted = 80
                warn(CopilotWarning(CopilotWarning.Kind.BREAK))
                if (p.voice) Voice.say(com.mutemetkafasi.kokpit.R.string.voice_break, fatigue.drivingMinutes, urgent = true)
            } else if (f >= 60 && fatigueAlerted < 60) {
                fatigueAlerted = 60
                warn(CopilotWarning(CopilotWarning.Kind.FATIGUE))
                if (p.voice) Voice.say(com.mutemetkafasi.kokpit.R.string.voice_fatigue)
            } else if (f < 45) fatigueAlerted = 0
        }

        // Yol hafızası: önündeki bilinen çukur
        if (p.bumps && speedMs > 7f && loc.hasBearing() && loc.accuracy <= 25f) {
            val skip = RoadMemory.bumps.value.filter { key(it) in warned }.toSet()
            RoadLogic.ahead(RoadMemory.bumps.value, loc.latitude, loc.longitude, loc.bearing, speedMs, skip)?.let { (b, d) ->
                warned += key(b)
                val m = ((d / 10).toInt() * 10).coerceAtLeast(10)
                warn(CopilotWarning(CopilotWarning.Kind.BUMP, m))
                if (p.voice) Voice.say(com.mutemetkafasi.kokpit.R.string.voice_bump, m, urgent = true)
            }
        }

        // Hayalet yarış
        if (p.ghost && first != null) {
            val g = ghost
            if (g == null) {
                if (traveled > 500 && elapsed - ghostTried > 20_000) {
                    ghostTried = elapsed
                    GhostRace.pick(TripHistory.trips.value, first.latitude, first.longitude, loc.latitude, loc.longitude)?.let { ref ->
                        ghost = GhostRace(ref)
                        if (p.voice) Voice.say(com.mutemetkafasi.kokpit.R.string.voice_ghost_start)
                    }
                }
            } else {
                val live = g.update(loc.latitude, loc.longitude, elapsed)
                copilot = copilot.copy(ghost = live)
                if (live != null && !live.lost && p.voice) {
                    val step = (live.progress * 4).toInt()
                    if (step in 1..3 && step > ghostMilestone) {
                        ghostMilestone = step
                        val tr = isTurkish()
                        Voice.say(if (live.deltaMs < 0) com.mutemetkafasi.kokpit.R.string.voice_ghost_ahead else com.mutemetkafasi.kokpit.R.string.voice_ghost_behind,
                            spokenDuration(live.deltaMs, tr))
                    }
                }
            }
        }
    }

    private var lastGood: Location? = null
    private fun key(b: RoadBump) = "%.5f,%.5f".format(java.util.Locale.ROOT, b.lat, b.lon)

    override fun onSensorChanged(e: SensorEvent) {
        when (e.sensor.type) {
            Sensor.TYPE_ACCELEROMETER -> {
                if (!gInit) { e.values.copyInto(gravity, 0, 0, 3); gInit = true }
                for (i in 0..2) gravity[i] = 0.95f * gravity[i] + 0.05f * e.values[i]
                onLinear(e)
            }
            Sensor.TYPE_GYROSCOPE -> {
                gyroMag = sqrt(e.values[0] * e.values[0] + e.values[1] * e.values[1] + e.values[2] * e.values[2])
                if (!gInit) return
                // Dikey eksen etrafındaki dönme: jiroskop vektörünün yerçekimi yönündeki bileşeni
                val g = sqrt(gravity[0] * gravity[0] + gravity[1] * gravity[1] + gravity[2] * gravity[2]).takeIf { it > 1f } ?: return
                val yaw = (e.values[0] * gravity[0] + e.values[1] * gravity[1] + e.values[2] * gravity[2]) / g
                yawSmooth = 0.8f * yawSmooth + 0.2f * Math.toDegrees(yaw.toDouble()).toFloat()
                val t = e.timestamp / 1_000_000
                if (t - lastYawFeed < 50) return
                lastYawFeed = t
                fatigue.onYaw(yawSmooth, 50, speedKmh)
                maneuvers.onYaw(yawSmooth, t, speedKmh)?.let { onManeuver(it) }
            }
        }
    }

    /** Yerçekimi çıkarılmış ivme: dikey bileşen darbeler, yatay büyüklük bardak için. */
    private fun onLinear(e: SensorEvent) {
        val g = sqrt(gravity[0] * gravity[0] + gravity[1] * gravity[1] + gravity[2] * gravity[2]).takeIf { it > 1f } ?: return
        for (i in 0..2) lin[i] = e.values[i] - gravity[i]
        val vert = (lin[0] * gravity[0] + lin[1] * gravity[1] + lin[2] * gravity[2]) / g
        val all = lin[0] * lin[0] + lin[1] * lin[1] + lin[2] * lin[2]
        val horiz = sqrt(maxOf(0f, all - vert * vert))
        val t = e.timestamp / 1_000_000
        bump.onVertical(vert.toDouble(), t, speedKmh, gyroMag)?.let { peak ->
            val loc = lastLoc
            if (loc != null) {
                add(DriveEvent(DriveEvent.Type.BUMP, t - tripStart, loc.latitude, loc.longitude, value = peak.toFloat()))
                if (prefs.bumps && loc.hasBearing()) RoadMemory.add(loc.latitude, loc.longitude, peak.toFloat(), loc.bearing)
            }
            copilot = copilot.copy(bumps = bump.count)
            _live.value = _live.value.copy(copilot = copilot)
        }
        if (spill.onHorizontal(horiz.toDouble(), t, speedKmh)) {
            copilot = copilot.copy(water = spill.water, spills = spill.spills)
            _live.value = _live.value.copy(copilot = copilot)
        }
    }

    private fun onManeuver(r: ManeuverDetector.Result) {
        val loc = lastLoc
        val (type, start) = when (r) {
            is ManeuverDetector.Result.Turn -> (if (r.left) DriveEvent.Type.TURN_LEFT else DriveEvent.Type.TURN_RIGHT) to r.startMs
            is ManeuverDetector.Result.LaneChange -> (if (r.left) DriveEvent.Type.LANE_LEFT else DriveEvent.Type.LANE_RIGHT) to r.startMs
        }
        val signaled = if (stats.signalDetection) signal.activeAt(start) else null
        add(DriveEvent(type, start - tripStart, loc?.latitude ?: 0.0, loc?.longitude ?: 0.0, signaled))
        stats = stats.copy(
            turnsLeft = stats.turnsLeft + if (type == DriveEvent.Type.TURN_LEFT) 1 else 0,
            turnsRight = stats.turnsRight + if (type == DriveEvent.Type.TURN_RIGHT) 1 else 0,
            laneChanges = stats.laneChanges + if (r is ManeuverDetector.Result.LaneChange) 1 else 0,
            signaledManeuvers = stats.signaledManeuvers + if (signaled == true) 1 else 0,
            unsignaledManeuvers = stats.unsignaledManeuvers + if (signaled == false) 1 else 0,
        )
        _live.value = _live.value.copy(stats = stats)
    }

    private fun add(e: DriveEvent) {
        synchronized(events) { if (events.size < 2000) events += e }
        _live.value = _live.value.copy(lastEvent = e)
    }

    override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) = Unit

    /** Mikrofon: 16 kHz, 10 ms çerçeveler; yalnızca enerji hesaplanır, ses saklanmaz. */
    @SuppressLint("MissingPermission")
    private fun startAudio() {
        audioRun = true
        audioThread = Thread {
            val rate = 16_000
            val frame = 160
            val min = AudioRecord.getMinBufferSize(rate, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT)
            val rec = runCatching {
                AudioRecord(MediaRecorder.AudioSource.MIC, rate, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, maxOf(min, frame * 20))
            }.getOrNull()
            if (rec == null || rec.state != AudioRecord.STATE_INITIALIZED) { rec?.release(); return@Thread }
            val buf = ShortArray(frame)
            var last = 0
            try {
                rec.startRecording()
                while (audioRun) {
                    val n = rec.read(buf, 0, frame)
                    if (n <= 0) continue
                    // Birinci fark: tıklar gibi keskin seslere vurgu, uğultuyu bastırır
                    var e = 0.0
                    for (i in 0 until n) { val d = buf[i] - last; last = buf[i].toInt(); e += d.toDouble() * d }
                    val active = signal.onFrame(e / n / (32768.0 * 32768.0), SystemClock.elapsedRealtime())
                    if (active != _live.value.signalActive) _live.value = _live.value.copy(signalActive = active)
                }
            } finally {
                runCatching { rec.stop() }; rec.release()
            }
        }.apply { name = "kokpit-signal"; isDaemon = true; start() }
    }
}
