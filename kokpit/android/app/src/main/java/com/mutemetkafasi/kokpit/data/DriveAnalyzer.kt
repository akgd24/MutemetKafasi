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
import kotlin.math.sqrt

/** Sürüş Modu'nda gösterilen canlı analiz durumu. */
data class AnalyzerLive(
    val running: Boolean = false,
    val signalDetection: Boolean = false,
    val signalActive: Boolean = false,
    val lastEvent: DriveEvent? = null,
    val stats: DriveStats = DriveStats(),
)

/**
 * Yolculuk boyunca fren, dönüş, şerit değiştirme ve (açıksa) sinyal sesini izler.
 * Yolculuk takibiyle birlikte başlar ve biter; sonuç yolculuk kaydına eklenir.
 */
object DriveAnalyzer : SensorEventListener {
    private val _live = MutableStateFlow(AnalyzerLive())
    val live: StateFlow<AnalyzerLive> = _live.asStateFlow()

    @Volatile var signalDetectionEnabled = false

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
        val wantSignal = signalDetectionEnabled && hasMic(context)
        stats = DriveStats(signalDetection = wantSignal)
        val m = context.getSystemService(SensorManager::class.java)
        sm = m
        m?.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)?.let { m.registerListener(this, it, SensorManager.SENSOR_DELAY_GAME) }
        m?.getDefaultSensor(Sensor.TYPE_GYROSCOPE)?.let { m.registerListener(this, it, SensorManager.SENSOR_DELAY_GAME) }
        if (wantSignal) startAudio()
        _live.value = AnalyzerLive(running = true, signalDetection = wantSignal, stats = stats)
    }

    /** Yolculuk bitince çağrılır; özet ve olayları döndürür. */
    @Synchronized
    fun stop(): Pair<DriveStats, List<DriveEvent>> {
        stopSensors()
        val result = stats to synchronized(events) { events.toList() }
        _live.value = AnalyzerLive()
        return result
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
        _live.value = _live.value.copy(stats = stats)
    }

    override fun onSensorChanged(e: SensorEvent) {
        when (e.sensor.type) {
            Sensor.TYPE_ACCELEROMETER -> {
                if (!gInit) { e.values.copyInto(gravity, 0, 0, 3); gInit = true }
                for (i in 0..2) gravity[i] = 0.95f * gravity[i] + 0.05f * e.values[i]
            }
            Sensor.TYPE_GYROSCOPE -> {
                if (!gInit) return
                // Dikey eksen etrafındaki dönme: jiroskop vektörünün yerçekimi yönündeki bileşeni
                val g = sqrt(gravity[0] * gravity[0] + gravity[1] * gravity[1] + gravity[2] * gravity[2]).takeIf { it > 1f } ?: return
                val yaw = (e.values[0] * gravity[0] + e.values[1] * gravity[1] + e.values[2] * gravity[2]) / g
                yawSmooth = 0.8f * yawSmooth + 0.2f * Math.toDegrees(yaw.toDouble()).toFloat()
                val t = e.timestamp / 1_000_000
                if (t - lastYawFeed < 50) return
                lastYawFeed = t
                maneuvers.onYaw(yawSmooth, t, speedKmh)?.let { onManeuver(it) }
            }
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
