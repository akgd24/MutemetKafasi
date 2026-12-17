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

internal val Context.dataStore by preferencesDataStore(name = "kokpit")

/** Kullanıcının seçebildiği vurgu renkleri. Telefon, widget ve araç ekranı aynı rengi kullanır. */
enum class Accent(val argb: Long, val labelRes: Int) {
    AMBER(0xFFFFB547, com.mutemetkafasi.kokpit.R.string.accent_amber),
    MINT(0xFF3EE0A1, com.mutemetkafasi.kokpit.R.string.accent_mint),
    ICE(0xFF6CC6FF, com.mutemetkafasi.kokpit.R.string.accent_ice),
    ROSE(0xFFFF6B8B, com.mutemetkafasi.kokpit.R.string.accent_rose),
    LAVENDER(0xFFB79CFF, com.mutemetkafasi.kokpit.R.string.accent_lavender),
    LIME(0xFFC6F432, com.mutemetkafasi.kokpit.R.string.accent_lime),
    CORAL(0xFFFF8A5B, com.mutemetkafasi.kokpit.R.string.accent_coral),
    SNOW(0xFFE6EBF2, com.mutemetkafasi.kokpit.R.string.accent_snow);

    val colorInt: Int get() = argb.toInt()
}

/** Gündüz / gece görünümü. Otomatik: gün doğumu–batımına göre (hava verisi yoksa sistem ayarı). */
enum class ThemeMode { AUTO, DAY, NIGHT }

data class UserSettings(
    val theme: ThemeMode = ThemeMode.AUTO,
    /** Seçili canlı sahne (Scene.name) veya null. */
    val scene: String? = null,
    /** Sahne tüm ekranın arka planında oynasın mı. */
    val sceneBackground: Boolean = false,
    /** Arka plan sahnesinin karartma oranı (0 = hiç, 1 = tamamen). */
    val sceneDim: Float = 0.55f,
    /** Hız uyarısı (km/sa); 0 = kapalı. */
    val speedAlert: Int = 0,
    /** Sürüş Modu'nda HUD (ön cama yansıtma) görünümü. */
    val hud: Boolean = false,
    /** Performans testlerinin güvenlik uyarısı okundu mu. */
    val perfAck: Boolean = false,
    /** Mikrofonla sinyal sesi algılama (deneysel, varsayılan kapalı). */
    val signalDetection: Boolean = false,
    val copilot: CopilotPrefs = CopilotPrefs(),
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
        val theme = stringPreferencesKey("theme")
        val scene = stringPreferencesKey("scene")
        val sceneBg = booleanPreferencesKey("scene_bg")
        val sceneDim = androidx.datastore.preferences.core.floatPreferencesKey("scene_dim")
        val speedAlert = intPreferencesKey("speed_alert")
        val hud = booleanPreferencesKey("hud")
        val perfAck = booleanPreferencesKey("perf_ack")
        val signalDetection = booleanPreferencesKey("signal_detection")
        val cpVoice = booleanPreferencesKey("copilot_voice")
        val cpBumps = booleanPreferencesKey("copilot_bumps")
        val cpFatigue = booleanPreferencesKey("copilot_fatigue")
        val cpGhost = booleanPreferencesKey("copilot_ghost")
    }

    val settings: Flow<UserSettings> = context.dataStore.data.map { p ->
        UserSettings(
            accent = p[Keys.accent]?.let { runCatching { Accent.valueOf(it) }.getOrNull() } ?: Accent.AMBER,
            imperial = p[Keys.imperial] ?: false,
            obdAddress = p[Keys.obdAddress],
            obdName = p[Keys.obdName],
            theme = p[Keys.theme]?.let { runCatching { ThemeMode.valueOf(it) }.getOrNull() } ?: ThemeMode.AUTO,
            scene = p[Keys.scene],
            sceneBackground = p[Keys.sceneBg] ?: false,
            sceneDim = p[Keys.sceneDim] ?: 0.55f,
            speedAlert = p[Keys.speedAlert] ?: 0,
            hud = p[Keys.hud] ?: false,
            perfAck = p[Keys.perfAck] ?: false,
            signalDetection = p[Keys.signalDetection] ?: false,
            copilot = CopilotPrefs(
                voice = p[Keys.cpVoice] ?: true, bumps = p[Keys.cpBumps] ?: true,
                fatigue = p[Keys.cpFatigue] ?: true, ghost = p[Keys.cpGhost] ?: true,
            ),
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
    suspend fun setTheme(t: ThemeMode) = context.dataStore.edit { it[Keys.theme] = t.name }
    suspend fun setScene(scene: String?) = context.dataStore.edit {
        if (scene == null) it.remove(Keys.scene) else it[Keys.scene] = scene
    }
    suspend fun setSceneBackground(on: Boolean) = context.dataStore.edit { it[Keys.sceneBg] = on }
    suspend fun setSceneDim(v: Float) = context.dataStore.edit { it[Keys.sceneDim] = v }
    suspend fun setSpeedAlert(kmh: Int) = context.dataStore.edit { it[Keys.speedAlert] = kmh }
    suspend fun setSignalDetection(on: Boolean) = context.dataStore.edit { it[Keys.signalDetection] = on }
    suspend fun setCopilot(c: CopilotPrefs) = context.dataStore.edit {
        it[Keys.cpVoice] = c.voice; it[Keys.cpBumps] = c.bumps; it[Keys.cpFatigue] = c.fatigue; it[Keys.cpGhost] = c.ghost
    }
    suspend fun setPerfAck() = context.dataStore.edit { it[Keys.perfAck] = true }
    suspend fun setHud(on: Boolean) = context.dataStore.edit { it[Keys.hud] = on }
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
