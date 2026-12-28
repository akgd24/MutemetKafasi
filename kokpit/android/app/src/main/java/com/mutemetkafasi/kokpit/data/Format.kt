package com.mutemetkafasi.kokpit.data

import java.util.Locale
import kotlin.math.roundToInt

/** Birim dönüşümleri ve sayı biçimleri tek yerde. */
object Fmt {
    private val tr get() = Locale.getDefault().language == "tr"

    fun speed(ms: Float, imperial: Boolean): Int =
        (if (imperial) ms * 2.23694f else ms * 3.6f).roundToInt()

    fun speedUnit(imperial: Boolean) = if (imperial) "mph" else if (tr) "km/sa" else "km/h"

    fun distance(m: Double, imperial: Boolean): String {
        val v = if (imperial) m / 1609.344 else m / 1000.0
        return if (v < 10) String.format(Locale.getDefault(), "%.1f", v) else v.roundToInt().toString()
    }

    fun distanceUnit(imperial: Boolean) = if (imperial) "mi" else "km"

    /** Bir dakikanın altında saniye gösterir ("40 sn"), üstünde [duration] gibi. */
    fun shortDuration(ms: Long): String =
        if (ms < 60_000) "${ms / 1000} ${if (tr) "sn" else "s"}" else duration(ms)

    fun duration(ms: Long): String {
        val totalMin = ms / 60_000
        val h = totalMin / 60
        val m = totalMin % 60
        return if (h > 0) String.format(Locale.getDefault(), "%d:%02d", h, m) else if (tr) "$m dk" else "$m min"
    }

    /** 2350 → "2.350" (tr) / "2,350" (en) */
    fun rpm(v: Int): String = String.format(Locale.getDefault(), "%,d", v)

    fun temp(t: Double): String = "${t.roundToInt()}°"

    fun windUnit(imperial: Boolean) = speedUnit(imperial)

    private val dirsTr = listOf("K", "KD", "D", "GD", "G", "GB", "B", "KB")
    private val dirsEn = listOf("N", "NE", "E", "SE", "S", "SW", "W", "NW")
    /** 0°'den başlayarak 45°'lik sekiz yönün harfleri. */
    fun compassLetters(): List<String> = if (tr) dirsTr else dirsEn

    fun compass(bearing: Float?): String =
        bearing?.let { (if (tr) dirsTr else dirsEn)[(((it % 360) + 360) % 360 / 45f).roundToInt() % 8] } ?: "—"
}
