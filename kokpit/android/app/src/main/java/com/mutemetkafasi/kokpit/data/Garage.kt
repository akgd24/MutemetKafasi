package com.mutemetkafasi.kokpit.data

import android.content.Context
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.UUID

/** Başlangıç / bitiş sesinin kaynağı. */
sealed interface SoundChoice {
    data object None : SoundChoice
    /** Uygulamayla gelen, Kokpit için sentezlenmiş ses (res/raw/snd_*). */
    data class Builtin(val id: String) : SoundChoice
    /** Yazılan metnin sesli okunması. */
    data class Speech(val text: String) : SoundChoice
    /** Kullanıcının seçtiği ses dosyası (uygulama klasörüne kopyalanır). */
    data class Custom(val path: String, val name: String) : SoundChoice

    fun toJson(): JSONObject = when (this) {
        None -> JSONObject().put("t", "none")
        is Builtin -> JSONObject().put("t", "builtin").put("id", id)
        is Speech -> JSONObject().put("t", "speech").put("text", text)
        is Custom -> JSONObject().put("t", "custom").put("path", path).put("name", name)
    }

    companion object {
        fun from(o: JSONObject?): SoundChoice = when (o?.optString("t")) {
            "builtin" -> Builtin(o.getString("id"))
            "speech" -> Speech(o.getString("text"))
            "custom" -> Custom(o.getString("path"), o.optString("name"))
            else -> None
        }
    }
}

/** Bir aracın profili: adı, plakası, fotoğrafı, Bluetooth'u, OBD adaptörü ve sesleri. */
data class CarProfile(
    val id: String = UUID.randomUUID().toString(),
    val name: String,
    val plate: String = "",
    /** Kesilmiş (arka planı silinmiş) araç fotoğrafı, PNG. */
    val photoPath: String? = null,
    /** Aracın multimedya sisteminin Bluetooth adresi: bağlanınca ses, kopunca park kaydı. */
    val carBtAddress: String? = null,
    val carBtName: String? = null,
    val obdAddress: String? = null,
    val obdName: String? = null,
    val startSound: SoundChoice = SoundChoice.Builtin("ignition"),
    val stopSound: SoundChoice = SoundChoice.None,
    val autoPark: Boolean = true,
) {
    fun toJson(): JSONObject = JSONObject().apply {
        put("id", id); put("name", name); put("plate", plate)
        putOpt("photo", photoPath); putOpt("btAddr", carBtAddress); putOpt("btName", carBtName)
        putOpt("obdAddr", obdAddress); putOpt("obdName", obdName)
        put("start", startSound.toJson()); put("stop", stopSound.toJson()); put("autoPark", autoPark)
    }

    companion object {
        fun from(o: JSONObject) = CarProfile(
            id = o.getString("id"), name = o.getString("name"), plate = o.optString("plate"),
            photoPath = o.optString("photo").ifBlank { null },
            carBtAddress = o.optString("btAddr").ifBlank { null }, carBtName = o.optString("btName").ifBlank { null },
            obdAddress = o.optString("obdAddr").ifBlank { null }, obdName = o.optString("obdName").ifBlank { null },
            startSound = SoundChoice.from(o.optJSONObject("start")),
            stopSound = SoundChoice.from(o.optJSONObject("stop")),
            autoPark = o.optBoolean("autoPark", true),
        )
    }
}

data class Garage(val cars: List<CarProfile>, val activeId: String?) {
    val active: CarProfile? get() = cars.firstOrNull { it.id == activeId } ?: cars.firstOrNull()
}

/** Araç profilleri. İlk açılışta eski tek araçlı ayarlardan (OBD) bir profil oluşturur. */
class GarageStore(private val context: Context) {
    private val key = stringPreferencesKey("garage")

    val garage: Flow<Garage> = context.dataStore.data.map { p ->
        p[key]?.let { parse(it) } ?: Garage(emptyList(), null)
    }

    suspend fun current(): Garage = garage.first()

    /** Hiç profil yoksa varsayılan "Aracım" profilini oluşturur. */
    suspend fun ensureDefault(defaultName: String) {
        if (current().cars.isNotEmpty()) return
        val s = SettingsStore(context).current()
        save(Garage(listOf(CarProfile(name = defaultName, obdAddress = s.obdAddress, obdName = s.obdName)), null))
    }

    suspend fun upsert(car: CarProfile) = update { g ->
        val list = if (g.cars.any { it.id == car.id }) g.cars.map { if (it.id == car.id) car else it } else g.cars + car
        g.copy(cars = list, activeId = g.activeId ?: car.id)
    }

    suspend fun remove(id: String) = update { g ->
        g.cars.firstOrNull { it.id == id }?.photoPath?.let { File(it).delete() }
        val list = g.cars.filterNot { it.id == id }
        g.copy(cars = list, activeId = if (g.activeId == id) list.firstOrNull()?.id else g.activeId)
    }

    suspend fun setActive(id: String) = update { it.copy(activeId = id) }

    private suspend fun update(f: (Garage) -> Garage) = context.dataStore.edit { p ->
        val g = p[key]?.let { parse(it) } ?: Garage(emptyList(), null)
        p[key] = serialize(f(g))
    }

    private suspend fun save(g: Garage) = context.dataStore.edit { it[key] = serialize(g) }

    companion object {
        fun serialize(g: Garage): String = JSONObject()
            .put("active", g.activeId ?: JSONObject.NULL)
            .put("cars", JSONArray().apply { g.cars.forEach { put(it.toJson()) } })
            .toString()

        fun parse(s: String): Garage? = runCatching {
            val o = JSONObject(s)
            val arr = o.getJSONArray("cars")
            Garage((0 until arr.length()).map { CarProfile.from(arr.getJSONObject(it)) }, o.optString("active").ifBlank { null }.takeUnless { it == "null" })
        }.getOrNull()

        /** Araç fotoğraflarının klasörü. */
        fun photoFile(context: Context, id: String) =
            File(File(context.filesDir, "cars").apply { mkdirs() }, "$id.png")
    }
}
