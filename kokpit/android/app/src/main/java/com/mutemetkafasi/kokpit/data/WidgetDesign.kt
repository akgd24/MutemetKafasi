package com.mutemetkafasi.kokpit.data

import android.content.Context
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map
import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID

/** Widget'a eklenebilen öğeler. */
enum class ElementType { VEHICLE, PLATE, TEXT, CLOCK, DATE, LOCATION, WEATHER, COUNTDOWN, STICKER }

/** Yazı biçimleri: 0 kalın, 1 zarif (italik serif), 2 dijital (mono), 3 ince. */
const val FONT_COUNT = 4

/**
 * Tasarımdaki tek öğe. Konum ve boyut tuvale göre orandır (0..1), böylece tasarım
 * telefon widget'ında, Android Auto'da ve CarPlay'de aynı görünür.
 */
data class WElement(
    val id: String = UUID.randomUUID().toString(),
    val type: ElementType,
    /** Öğenin merkezi. */
    val x: Float = 0.5f,
    val y: Float = 0.5f,
    /** Yükseklik / tuval yüksekliği. */
    val size: Float = 0.12f,
    val color: Int = 0xFFFFFFFF.toInt(),
    val font: Int = 0,
    val text: String = "",
    /** Geri sayım hedefi (epoch gün). Geçmişteyse "… gündür" olarak sayar. */
    val targetDay: Long? = null,
    /** Her yıl tekrarlanan gün (doğum günü, yılbaşı…): geçince bir sonraki yıla kayar. */
    val yearly: Boolean = false,
) {
    fun toJson(): JSONObject = JSONObject().apply {
        put("id", id); put("type", type.name); put("x", x.toDouble()); put("y", y.toDouble())
        put("size", size.toDouble()); put("color", color); put("font", font); put("text", text)
        targetDay?.let { put("day", it) }; put("yearly", yearly)
    }

    companion object {
        fun from(o: JSONObject) = WElement(
            o.getString("id"), ElementType.valueOf(o.getString("type")),
            o.getDouble("x").toFloat(), o.getDouble("y").toFloat(), o.getDouble("size").toFloat(),
            o.getInt("color"), o.optInt("font"), o.optString("text"),
            if (o.has("day")) o.getLong("day") else null, o.optBoolean("yearly"),
        )
    }
}

/** Arka plan: renk geçişi, canlı sahnenin bir karesi ya da kullanıcının fotoğrafı. */
data class WBackground(
    val gradient: Int = 0,
    val scene: String? = null,
    val photoPath: String? = null,
    /** Fotoğraf/sahne üzerindeki karartma (0..1). */
    val dim: Float = 0.25f,
) {
    fun toJson(): JSONObject = JSONObject().put("g", gradient).putOpt("scene", scene).putOpt("photo", photoPath).put("dim", dim.toDouble())

    companion object {
        fun from(o: JSONObject?) = if (o == null) WBackground() else WBackground(
            o.optInt("g"), o.optString("scene").ifBlank { null }, o.optString("photo").ifBlank { null },
            o.optDouble("dim", 0.25).toFloat(),
        )
    }
}

data class WidgetDesign(
    val id: String = UUID.randomUUID().toString(),
    val name: String,
    val background: WBackground = WBackground(),
    val elements: List<WElement> = emptyList(),
) {
    fun toJson(): JSONObject = JSONObject().put("id", id).put("name", name).put("bg", background.toJson())
        .put("el", JSONArray().apply { elements.forEach { put(it.toJson()) } })

    companion object {
        fun from(o: JSONObject): WidgetDesign {
            val arr = o.getJSONArray("el")
            return WidgetDesign(
                o.getString("id"), o.getString("name"), WBackground.from(o.optJSONObject("bg")),
                (0 until arr.length()).mapNotNull { runCatching { WElement.from(arr.getJSONObject(it)) }.getOrNull() },
            )
        }
    }
}

/** Arka plan renk geçişleri (üst, alt). */
val Gradients: List<Pair<Int, Int>> = listOf(
    0xFF1B2A4A.toInt() to 0xFF070A12.toInt(), // gece mavisi
    0xFF3B1E54.toInt() to 0xFF0C0716.toInt(), // mor
    0xFFFF8A5B.toInt() to 0xFF5B1A3A.toInt(), // gün batımı
    0xFF0F4C5C.toInt() to 0xFF061A20.toInt(), // petrol
    0xFF2E2E2E.toInt() to 0xFF0A0A0A.toInt(), // grafit
    0xFFE9EEF5.toInt() to 0xFFBFCAD8.toInt(), // buz
    0xFF7A1E2C.toInt() to 0xFF1E070B.toInt(), // bordo
    0xFF1E5631.toInt() to 0xFF07170D.toInt(), // orman
)

/** Kullanıcının tasarımları ve widget'ta gösterilen ("etkin") tasarım. */
class DesignStore(private val context: Context) {
    private val key = stringPreferencesKey("designs")

    data class State(val designs: List<WidgetDesign>, val activeId: String?) {
        val active: WidgetDesign? get() = designs.firstOrNull { it.id == activeId } ?: designs.firstOrNull()
    }

    val state: Flow<State> = context.dataStore.data.map { p -> p[key]?.let { parse(it) } ?: State(emptyList(), null) }

    suspend fun current() = state.first()

    suspend fun upsert(d: WidgetDesign) = update { s ->
        val list = if (s.designs.any { it.id == d.id }) s.designs.map { if (it.id == d.id) d else it } else s.designs + d
        s.copy(designs = list, activeId = s.activeId ?: d.id)
    }

    suspend fun remove(id: String) = update { s ->
        val list = s.designs.filterNot { it.id == id }
        s.copy(designs = list, activeId = if (s.activeId == id) list.firstOrNull()?.id else s.activeId)
    }

    suspend fun setActive(id: String) = update { it.copy(activeId = id) }

    private suspend fun update(f: (State) -> State) = context.dataStore.edit { p ->
        val s = p[key]?.let { parse(it) } ?: State(emptyList(), null)
        p[key] = serialize(f(s))
    }

    companion object {
        fun serialize(s: State): String = JSONObject().put("active", s.activeId ?: "")
            .put("d", JSONArray().apply { s.designs.forEach { put(it.toJson()) } }).toString()

        fun parse(str: String): State? = runCatching {
            val o = JSONObject(str)
            val arr = o.getJSONArray("d")
            State((0 until arr.length()).map { WidgetDesign.from(arr.getJSONObject(it)) }, o.optString("active").ifBlank { null })
        }.getOrNull()
    }
}
