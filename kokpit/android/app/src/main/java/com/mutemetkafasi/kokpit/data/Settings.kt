package com.mutemetkafasi.kokpit.data

import android.content.Context
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.longPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.doublePreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map

private val Context.dataStore by preferencesDataStore(name = "kokpit")

/** Kullanıcının seçebildiği vurgu renkleri. Telefon, widget ve araç ekranı aynı rengi kullanır. */
enum class Accent(val argb: Long, val labelRes: Int) {
    AMBER(0xFFFFB547, com.mutemetkafasi.kokpit.R.string.accent_amber),
    MINT(0xFF3EE0A1, com.mutemetkafasi.kokpit.R.string.accent_mint),
    ICE(0xFF6CC6FF, com.mutemetkafasi.kokpit.R.string.accent_ice),
    ROSE(0xFFFF6B8B, com.mutemetkafasi.kokpit.R.string.accent_rose);

    val colorInt: Int get() = argb.toInt()
}

data class UserSettings(
    val accent: Accent = Accent.AMBER,
    val imperial: Boolean = false,
    /** Eşleştirilmiş OBD-II adaptörünün Bluetooth adresi ve adı. */
    val obdAddress: String? = null,
    val obdName: String? = null,
)

data class TripSummary(
    val distanceMeters: Double,
    val durationMillis: Long,
    val maxSpeedMs: Float,
    val endedAt: Long,
) {
    val avgSpeedMs: Double
        get() = if (durationMillis > 0) distanceMeters / (durationMillis / 1000.0) else 0.0
}

class SettingsStore(private val context: Context) {
    private object Keys {
        val accent = stringPreferencesKey("accent")
        val imperial = booleanPreferencesKey("imperial")
        val weatherJson = stringPreferencesKey("weather_json")
        val tripDistance = doublePreferencesKey("trip_distance")
        val tripDuration = longPreferencesKey("trip_duration")
        val tripMax = doublePreferencesKey("trip_max")
        val tripEnded = longPreferencesKey("trip_ended")
        val tripCount = intPreferencesKey("trip_count")
        val obdAddress = stringPreferencesKey("obd_address")
        val obdName = stringPreferencesKey("obd_name")
    }

    val settings: Flow<UserSettings> = context.dataStore.data.map { p ->
        UserSettings(
            accent = p[Keys.accent]?.let { runCatching { Accent.valueOf(it) }.getOrNull() } ?: Accent.AMBER,
            imperial = p[Keys.imperial] ?: false,
            obdAddress = p[Keys.obdAddress],
            obdName = p[Keys.obdName],
        )
    }

    val weather: Flow<WeatherSnapshot?> = context.dataStore.data.map { p ->
        p[Keys.weatherJson]?.let { WeatherSnapshot.fromJson(it) }
    }

    val lastTrip: Flow<TripSummary?> = context.dataStore.data.map { p ->
        val ended = p[Keys.tripEnded] ?: return@map null
        TripSummary(
            distanceMeters = p[Keys.tripDistance] ?: 0.0,
            durationMillis = p[Keys.tripDuration] ?: 0L,
            maxSpeedMs = (p[Keys.tripMax] ?: 0.0).toFloat(),
            endedAt = ended,
        )
    }

    suspend fun current(): UserSettings = settings.first()
    suspend fun currentWeather(): WeatherSnapshot? = weather.first()
    suspend fun currentTrip(): TripSummary? = lastTrip.first()

    suspend fun setAccent(accent: Accent) = context.dataStore.edit { it[Keys.accent] = accent.name }
    suspend fun setImperial(imperial: Boolean) = context.dataStore.edit { it[Keys.imperial] = imperial }
    suspend fun setObd(address: String?, name: String?) = context.dataStore.edit {
        if (address == null) { it.remove(Keys.obdAddress); it.remove(Keys.obdName) }
        else { it[Keys.obdAddress] = address; it[Keys.obdName] = name ?: address }
    }
    suspend fun saveWeather(w: WeatherSnapshot) = context.dataStore.edit { it[Keys.weatherJson] = w.toJson() }

    suspend fun saveTrip(t: TripSummary) = context.dataStore.edit {
        it[Keys.tripDistance] = t.distanceMeters
        it[Keys.tripDuration] = t.durationMillis
        it[Keys.tripMax] = t.maxSpeedMs.toDouble()
        it[Keys.tripEnded] = t.endedAt
        it[Keys.tripCount] = (it[Keys.tripCount] ?: 0) + 1
    }
}
