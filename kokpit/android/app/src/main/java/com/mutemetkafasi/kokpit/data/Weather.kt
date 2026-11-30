package com.mutemetkafasi.kokpit.data

import com.mutemetkafasi.kokpit.R
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.Locale

/** Hava durumu ikon ailesi; WMO hava kodlarından türetilir. */
enum class Sky(val iconRes: Int, val labelRes: Int) {
    CLEAR(R.drawable.ic_sun, R.string.sky_clear),
    CLEAR_NIGHT(R.drawable.ic_moon, R.string.sky_clear),
    PARTLY(R.drawable.ic_partly, R.string.sky_partly),
    CLOUDY(R.drawable.ic_cloud, R.string.sky_cloudy),
    FOG(R.drawable.ic_fog, R.string.sky_fog),
    DRIZZLE(R.drawable.ic_rain, R.string.sky_drizzle),
    RAIN(R.drawable.ic_rain, R.string.sky_rain),
    SNOW(R.drawable.ic_snow, R.string.sky_snow),
    STORM(R.drawable.ic_storm, R.string.sky_storm);

    companion object {
        fun fromWmo(code: Int, isDay: Boolean = true): Sky = when (code) {
            0, 1 -> if (isDay) CLEAR else CLEAR_NIGHT
            2 -> PARTLY
            3 -> CLOUDY
            45, 48 -> FOG
            51, 53, 55, 56, 57 -> DRIZZLE
            61, 63, 65, 66, 67, 80, 81, 82 -> RAIN
            71, 73, 75, 77, 85, 86 -> SNOW
            95, 96, 99 -> STORM
            else -> CLOUDY
        }
    }
}

data class HourPoint(val hour: Int, val temp: Double, val code: Int)

data class WeatherSnapshot(
    val place: String,
    val temp: Double,
    val feelsLike: Double,
    val humidity: Int,
    val wind: Double,
    val code: Int,
    val isDay: Boolean,
    val high: Double,
    val low: Double,
    val sunrise: String,
    val sunset: String,
    val hours: List<HourPoint>,
    val imperial: Boolean,
    val fetchedAt: Long,
) {
    val sky: Sky get() = Sky.fromWmo(code, isDay)

    fun toJson(): String = JSONObject().apply {
        put("place", place); put("temp", temp); put("feels", feelsLike); put("hum", humidity)
        put("wind", wind); put("code", code); put("day", isDay); put("hi", high); put("lo", low)
        put("rise", sunrise); put("set", sunset); put("imp", imperial); put("at", fetchedAt)
        put("hours", JSONArray().apply {
            hours.forEach { put(JSONObject().put("h", it.hour).put("t", it.temp).put("c", it.code)) }
        })
    }.toString()

    companion object {
        fun fromJson(s: String): WeatherSnapshot? = runCatching {
            val o = JSONObject(s)
            val arr = o.getJSONArray("hours")
            WeatherSnapshot(
                place = o.getString("place"), temp = o.getDouble("temp"), feelsLike = o.getDouble("feels"),
                humidity = o.getInt("hum"), wind = o.getDouble("wind"), code = o.getInt("code"),
                isDay = o.getBoolean("day"), high = o.getDouble("hi"), low = o.getDouble("lo"),
                sunrise = o.getString("rise"), sunset = o.getString("set"),
                hours = (0 until arr.length()).map {
                    val h = arr.getJSONObject(it)
                    HourPoint(h.getInt("h"), h.getDouble("t"), h.getInt("c"))
                },
                imperial = o.optBoolean("imp", false), fetchedAt = o.getLong("at"),
            )
        }.getOrNull()
    }
}

/**
 * Open-Meteo istemcisi. API anahtarı gerektirmez, ticari olmayan kullanımda ücretsizdir.
 * Ticari yayın için https://open-meteo.com/en/pricing sayfasına bakın.
 */
object WeatherApi {
    suspend fun fetch(lat: Double, lon: Double, place: String, imperial: Boolean): WeatherSnapshot =
        withContext(Dispatchers.IO) {
            val units = if (imperial) "&temperature_unit=fahrenheit&wind_speed_unit=mph" else ""
            val url = URL(
                String.format(
                    Locale.US,
                    "https://api.open-meteo.com/v1/forecast?latitude=%.4f&longitude=%.4f" +
                        "&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day" +
                        "&hourly=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset" +
                        "&timezone=auto&forecast_days=2%s",
                    lat, lon, units,
                )
            )
            val conn = (url.openConnection() as HttpURLConnection).apply {
                connectTimeout = 10_000
                readTimeout = 10_000
            }
            val body = try {
                if (conn.responseCode !in 200..299) error("HTTP ${conn.responseCode}")
                conn.inputStream.bufferedReader().use { it.readText() }
            } finally {
                conn.disconnect()
            }
            parse(JSONObject(body), place, imperial)
        }

    internal fun parse(o: JSONObject, place: String, imperial: Boolean): WeatherSnapshot {
        val cur = o.getJSONObject("current")
        val daily = o.getJSONObject("daily")
        val hourly = o.getJSONObject("hourly")
        val times = hourly.getJSONArray("time")
        val temps = hourly.getJSONArray("temperature_2m")
        val codes = hourly.getJSONArray("weather_code")
        // "2026-11-30T14:00" -> mevcut saatten itibaren sonraki 6 saat
        val nowKey = cur.getString("time").take(13)
        var start = 0
        for (i in 0 until times.length()) {
            if (times.getString(i).take(13) == nowKey) { start = i; break }
        }
        val hours = (1..6).mapNotNull { off ->
            val i = start + off
            if (i >= times.length()) null
            else HourPoint(times.getString(i).substring(11, 13).toInt(), temps.getDouble(i), codes.getInt(i))
        }
        return WeatherSnapshot(
            place = place,
            temp = cur.getDouble("temperature_2m"),
            feelsLike = cur.getDouble("apparent_temperature"),
            humidity = cur.getInt("relative_humidity_2m"),
            wind = cur.getDouble("wind_speed_10m"),
            code = cur.getInt("weather_code"),
            isDay = cur.getInt("is_day") == 1,
            high = daily.getJSONArray("temperature_2m_max").getDouble(0),
            low = daily.getJSONArray("temperature_2m_min").getDouble(0),
            sunrise = daily.getJSONArray("sunrise").getString(0).takeLast(5),
            sunset = daily.getJSONArray("sunset").getString(0).takeLast(5),
            hours = hours,
            imperial = imperial,
            fetchedAt = System.currentTimeMillis(),
        )
    }
}
