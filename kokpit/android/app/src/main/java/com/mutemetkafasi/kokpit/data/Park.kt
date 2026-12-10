package com.mutemetkafasi.kokpit.data

import android.content.Context
import android.location.Location
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map
import org.json.JSONObject

data class ParkSpot(
    val lat: Double,
    val lon: Double,
    val accuracy: Float,
    val savedAt: Long,
    val carId: String?,
    val carName: String?,
    val note: String = "",
    val address: String = "",
    /** true: araçtan ayrılınca kendiliğinden kaydedildi; false: kullanıcı kaydetti. */
    val auto: Boolean = false,
) {
    fun toJson(): String = JSONObject().apply {
        put("lat", lat); put("lon", lon); put("acc", accuracy.toDouble()); put("at", savedAt)
        putOpt("car", carId); putOpt("carName", carName); put("note", note); put("addr", address); put("auto", auto)
    }.toString()

    fun location() = Location("park").also { it.latitude = lat; it.longitude = lon }

    companion object {
        fun from(s: String): ParkSpot? = runCatching {
            val o = JSONObject(s)
            ParkSpot(
                o.getDouble("lat"), o.getDouble("lon"), o.optDouble("acc", 0.0).toFloat(), o.getLong("at"),
                o.optString("car").ifBlank { null }, o.optString("carName").ifBlank { null },
                o.optString("note"), o.optString("addr"), o.optBoolean("auto"),
            )
        }.getOrNull()
    }
}

/** Son park yeri ve sürüş sırasındaki son konum (araçtan inince park yeri olarak kullanılır). */
class ParkStore(private val context: Context) {
    private val spotKey = stringPreferencesKey("park_spot")
    private val fixKey = stringPreferencesKey("last_fix")

    val spot: Flow<ParkSpot?> = context.dataStore.data.map { p -> p[spotKey]?.let { ParkSpot.from(it) } }

    suspend fun current(): ParkSpot? = spot.first()

    suspend fun save(s: ParkSpot) = context.dataStore.edit { it[spotKey] = s.toJson() }
    suspend fun clear() = context.dataStore.edit { it.remove(spotKey) }
    suspend fun setNote(note: String) = context.dataStore.edit { p ->
        p[spotKey]?.let { ParkSpot.from(it) }?.let { p[spotKey] = it.copy(note = note).toJson() }
    }

    /** Sürüşte son iyi konum; uygulama kapansa da kaybolmasın diye saklanır. */
    suspend fun rememberFix(loc: Location) = context.dataStore.edit {
        it[fixKey] = JSONObject().put("lat", loc.latitude).put("lon", loc.longitude)
            .put("acc", loc.accuracy.toDouble()).put("at", System.currentTimeMillis()).toString()
    }

    suspend fun lastFix(maxAgeMs: Long = 15 * 60_000): Location? {
        val s = context.dataStore.data.first()[fixKey] ?: return null
        return runCatching {
            val o = JSONObject(s)
            if (System.currentTimeMillis() - o.getLong("at") > maxAgeMs) null
            else Location("fix").apply {
                latitude = o.getDouble("lat"); longitude = o.getDouble("lon"); accuracy = o.getDouble("acc").toFloat()
            }
        }.getOrNull()
    }

    /**
     * Aracın park yerini, sürüşteki son konumdan kaydeder.
     * Arka planda konum izni istemiyoruz; bu yüzden yalnızca yakın zamanda (15 dk) alınmış konum kullanılır.
     */
    suspend fun saveFromLastFix(car: CarProfile?): Boolean {
        val fix = lastFix() ?: return false
        val addr = runCatching { Locator.placeName(context, fix) }.getOrDefault("")
        save(ParkSpot(fix.latitude, fix.longitude, fix.accuracy, System.currentTimeMillis(), car?.id, car?.name, address = addr, auto = true))
        return true
    }
}
