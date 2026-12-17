package com.mutemetkafasi.kokpit.data

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.sqrt

/**
 * Araç ivmesi, g cinsinden: [lon] boyuna (+ gaz, − fren), [lat] yanal (+ sağa, − sola).
 * [trail] son ~2 sn'nin noktaları (ölçerde iz olarak çizilir).
 */
data class GState(
    val lon: Float = 0f,
    val lat: Float = 0f,
    val peakAccel: Float = 0f,
    val peakBrake: Float = 0f,
    val peakLeft: Float = 0f,
    val peakRight: Float = 0f,
    val calibrated: Boolean = false,
    val trail: List<Pair<Float, Float>> = emptyList(),
)

/**
 * İvmeölçerden araç ivmesini çıkarır. Telefonun tutucudaki duruşu bilinmediği için
 * "Kalibre et" anındaki yerçekimi yönü dikey eksen kabul edilir; ileri yön, ekranın içine
 * doğru (telefon dikse) ya da telefonun üstüne doğru (telefon yatıksa) eksenin yatay izdüşümüdür.
 */
object GForce : SensorEventListener {
    private val _state = MutableStateFlow(GState())
    val state: StateFlow<GState> = _state.asStateFlow()

    private var manager: SensorManager? = null
    private var holders = 0
    private val gravity = FloatArray(3)
    private var gInit = false
    // Kalibrasyonda belirlenen birim vektörler (telefon koordinatlarında)
    private var up = floatArrayOf(0f, 0f, 1f)
    private var fwd = floatArrayOf(0f, 1f, 0f)
    private var right = floatArrayOf(1f, 0f, 0f)
    private var lon = 0f
    private var lat = 0f
    private val trail = ArrayDeque<Pair<Float, Float>>()
    private var lastTrail = 0L

    @Synchronized
    fun acquire(context: Context) {
        holders++
        if (holders > 1) return
        val sm = context.getSystemService(SensorManager::class.java) ?: return
        manager = sm
        sm.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)?.let { sm.registerListener(this, it, SensorManager.SENSOR_DELAY_GAME) }
    }

    @Synchronized
    fun release() {
        if (holders == 0) return
        holders--
        if (holders == 0) { manager?.unregisterListener(this); manager = null; gInit = false }
    }

    /** O anki duruşu "araç düz duruyor" kabul eder ve tepe değerleri sıfırlar. */
    fun calibrate() {
        if (!gInit) return
        up = norm(gravity.copyOf())
        // Ekranın içine doğru eksen (−Z) ve telefonun üstü (+Y): yatay izdüşümü büyük olan ileri yöndür.
        val candZ = horiz(floatArrayOf(0f, 0f, -1f))
        val candY = horiz(floatArrayOf(0f, 1f, 0f))
        fwd = norm(if (len(candZ) > len(candY)) candZ else candY)
        right = norm(cross(fwd, up))
        trail.clear()
        _state.value = GState(calibrated = true)
    }

    fun resetPeaks() { _state.value = _state.value.copy(peakAccel = 0f, peakBrake = 0f, peakLeft = 0f, peakRight = 0f) }

    override fun onSensorChanged(e: SensorEvent) {
        val a = e.values
        // Düşük geçiren süzgeç: yerçekimi; kalan doğrusal ivme
        val k = 0.92f
        if (!gInit) { a.copyInto(gravity); gInit = true; calibrate() }
        for (i in 0..2) gravity[i] = k * gravity[i] + (1 - k) * a[i]
        val lin = floatArrayOf(a[0] - gravity[0], a[1] - gravity[1], a[2] - gravity[2])
        // Yumuşatma (titreşimi bastırır) ve g'ye çevirme
        val g = SensorManager.GRAVITY_EARTH
        lon = 0.85f * lon + 0.15f * (dot(lin, fwd) / g)
        lat = 0.85f * lat + 0.15f * (dot(lin, right) / g)
        val s = _state.value
        val now = System.currentTimeMillis()
        if (now - lastTrail > 50) {
            lastTrail = now
            trail.addLast(lat to lon)
            while (trail.size > 40) trail.removeFirst()
        }
        _state.value = s.copy(
            lon = lon, lat = lat,
            peakAccel = max(s.peakAccel, lon), peakBrake = max(s.peakBrake, -lon),
            peakRight = max(s.peakRight, lat), peakLeft = max(s.peakLeft, -lat),
            trail = trail.toList(),
        )
    }

    override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) = Unit

    private fun dot(a: FloatArray, b: FloatArray) = a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
    private fun len(a: FloatArray) = sqrt(dot(a, a))
    private fun norm(a: FloatArray): FloatArray { val l = len(a).takeIf { it > 1e-6f } ?: 1f; return floatArrayOf(a[0] / l, a[1] / l, a[2] / l) }
    private fun horiz(v: FloatArray): FloatArray { val d = dot(v, up); return floatArrayOf(v[0] - d * up[0], v[1] - d * up[1], v[2] - d * up[2]) }
    private fun cross(a: FloatArray, b: FloatArray) = floatArrayOf(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])

    /** Test ve önizleme için. */
    internal fun inject(s: GState) { _state.value = s }
    @Suppress("unused") private fun absMax(a: Float, b: Float) = if (abs(a) > abs(b)) a else b
}
