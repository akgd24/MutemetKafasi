package com.mutemetkafasi.kokpit.data

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.location.Location
import android.net.Uri
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.UUID
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.sin
import kotlin.math.sqrt

/** Yerin Kokpit'e nasıl geldiği. */
enum class PlaceSource { SEARCH, SHARED, LINK, VISIT }

/**
 * Kayıtlı bir hedef: Kokpit'ten başlatılan navigasyonlar, paylaşılan/açılan konumlar ve
 * yolculuk sonunda varılan yerler.
 * Koordinat ya da arama metni ([query]) en az biri bulunur; [url] paylaşılan kısa bağlantıdır.
 */
data class Place(
    val id: String = UUID.randomUUID().toString(),
    val name: String,
    val address: String = "",
    val lat: Double? = null,
    val lon: Double? = null,
    val query: String? = null,
    val url: String? = null,
    val source: PlaceSource = PlaceSource.SEARCH,
    val home: Boolean = false,
    val work: Boolean = false,
    val favorite: Boolean = false,
    val navCount: Int = 0,
    val visitCount: Int = 0,
    val lastNavAt: Long = 0,
    val lastVisitAt: Long = 0,
) {
    val hasCoords get() = lat != null && lon != null
    val lastAt get() = maxOf(lastNavAt, lastVisitAt)
    val pinned get() = home || work || favorite

    /** Navigasyon uygulamasına verilecek arama metni (koordinat yoksa). */
    val searchText: String get() = query ?: listOf(name, address).filter { it.isNotBlank() }.joinToString(", ")

    fun toJson(): JSONObject = JSONObject().apply {
        put("id", id); put("n", name); put("a", address)
        lat?.let { put("lat", it) }; lon?.let { put("lon", it) }
        putOpt("q", query); putOpt("u", url); put("src", source.name)
        put("h", home); put("w", work); put("f", favorite)
        put("nc", navCount); put("vc", visitCount); put("ln", lastNavAt); put("lv", lastVisitAt)
    }

    companion object {
        fun from(o: JSONObject) = Place(
            o.getString("id"), o.getString("n"), o.optString("a"),
            if (o.has("lat")) o.getDouble("lat") else null, if (o.has("lon")) o.getDouble("lon") else null,
            o.optString("q").ifBlank { null }, o.optString("u").ifBlank { null },
            runCatching { PlaceSource.valueOf(o.getString("src")) }.getOrDefault(PlaceSource.SEARCH),
            o.optBoolean("h"), o.optBoolean("w"), o.optBoolean("f"),
            o.optInt("nc"), o.optInt("vc"), o.optLong("ln"), o.optLong("lv"),
        )
    }
}

/** Saf liste işlemleri (birim testleri için Android'den bağımsız). */
object PlaceLogic {
    const val MAX = 80
    /** Bu mesafenin altındaki iki nokta aynı yer sayılır. */
    const val SAME_PLACE_M = 150.0
    /** Yolculuk bu mesafede bittiyse navigasyon hedefine varılmış sayılır. */
    const val ARRIVED_M = 500.0

    fun distanceM(lat1: Double, lon1: Double, lat2: Double, lon2: Double): Double {
        val r = 6_371_000.0
        val dLat = Math.toRadians(lat2 - lat1); val dLon = Math.toRadians(lon2 - lon1)
        val a = sin(dLat / 2).let { it * it } +
            cos(Math.toRadians(lat1)) * cos(Math.toRadians(lat2)) * sin(dLon / 2).let { it * it }
        return 2 * r * atan2(sqrt(a), sqrt(1 - a))
    }

    private fun near(a: Place, lat: Double, lon: Double, m: Double) =
        a.hasCoords && distanceM(a.lat!!, a.lon!!, lat, lon) < m

    /** Aynı yer mi: aynı kimlik, yakın koordinat ya da aynı bağlantı/arama. */
    fun same(a: Place, b: Place): Boolean = when {
        a.id == b.id -> true
        a.hasCoords && b.hasCoords -> near(a, b.lat!!, b.lon!!, SAME_PLACE_M)
        a.url != null && a.url == b.url -> true
        a.query != null && b.query != null -> a.query.trim().equals(b.query.trim(), ignoreCase = true)
        else -> false
    }

    /** Navigasyon başlatıldı: varsa birleştir (sayacı artır), yoksa ekle. */
    fun withNavigation(list: List<Place>, p: Place, now: Long): Pair<List<Place>, Place> {
        val old = list.firstOrNull { same(it, p) }
        val merged = if (old == null) p.copy(navCount = 1, lastNavAt = now)
        else old.copy(
            // Varılan yerin otomatik adı yerine kullanıcının seçtiği/paylaştığı ad
            name = if (old.source == PlaceSource.VISIT && p.name.isNotBlank()) p.name else old.name.ifBlank { p.name },
            address = p.address.ifBlank { old.address },
            lat = old.lat ?: p.lat, lon = old.lon ?: p.lon,
            query = old.query ?: p.query, url = old.url ?: p.url,
            source = if (old.source == PlaceSource.VISIT) p.source else old.source,
            navCount = old.navCount + 1, lastNavAt = now,
        )
        return trim(listOf(merged) + list.filterNot { it.id == merged.id || (old != null && it.id == old.id) }) to merged
    }

    /** Yolculuk bitti, araç burada durdu. */
    fun withVisit(list: List<Place>, lat: Double, lon: Double, name: String, address: String, now: Long): Pair<List<Place>, Place> {
        val old = list.filter { near(it, lat, lon, SAME_PLACE_M) }
            .minByOrNull { distanceM(it.lat!!, it.lon!!, lat, lon) }
        val merged = old?.copy(visitCount = old.visitCount + 1, lastVisitAt = now)
            ?: Place(name = name.ifBlank { "%.4f, %.4f".format(java.util.Locale.ROOT, lat, lon) }, address = address,
                lat = lat, lon = lon, source = PlaceSource.VISIT, visitCount = 1, lastVisitAt = now)
        return trim(listOf(merged) + list.filterNot { it.id == merged.id }) to merged
    }

    /**
     * Yolculuğun bittiği yer, yolculuk sırasında (ya da başlamadan en çok 30 dk önce) başlatılan
     * bir navigasyonun hedefine yakınsa o hedefi döndürür.
     */
    fun arrivedAt(list: List<Place>, lat: Double, lon: Double, tripStart: Long): Place? =
        list.filter { it.hasCoords && it.lastNavAt >= tripStart - 30 * 60_000 }
            .filter { distanceM(it.lat!!, it.lon!!, lat, lon) < ARRIVED_M }
            .maxByOrNull { it.lastNavAt }

    fun setHome(list: List<Place>, id: String?) = list.map { it.copy(home = it.id == id) }
    fun setWork(list: List<Place>, id: String?) = list.map { it.copy(work = it.id == id) }

    /** Ev, iş ve favoriler her zaman kalır; geri kalan en yeni [MAX] yer tutulur. */
    fun trim(list: List<Place>): List<Place> {
        val pinned = list.filter { it.pinned }
        val rest = list.filterNot { it.pinned }.sortedByDescending { it.lastAt }.take((MAX - pinned.size).coerceAtLeast(10))
        return (pinned + rest).sortedByDescending { it.lastAt }
    }

    /** Widget ve araç ekranı için: ev, iş, favoriler, sonra en son kullanılanlar. */
    fun quick(list: List<Place>, n: Int): List<Place> {
        val home = list.firstOrNull { it.home }; val work = list.firstOrNull { it.work }
        val rest = list.filterNot { it.home || it.work }
            .sortedWith(compareByDescending<Place> { it.favorite }.thenByDescending { it.lastAt })
        return (listOfNotNull(home, work) + rest).take(n)
    }
}

/**
 * Paylaşılan metin ya da açılan konum bağlantısından yer çıkarır.
 * Google Haritalar, Waze, Yandex, Apple Haritalar ve geo: bağlantılarını tanır.
 */
object PlaceParser {
    private val urlRe = Regex("""(https?://\S+|geo:\S+|google\.navigation:\S+)""")
    private const val NUM = """(-?\d{1,3}\.\d+)"""
    private val coordPatterns = listOf(
        Regex("""[?&](?:q|ll|daddr|destination|query|center|sll)=$NUM(?:,|%2C)\s*$NUM""", RegexOption.IGNORE_CASE),
        Regex("""lat_to=$NUM&lon_to=$NUM"""),
        Regex("""@$NUM,$NUM"""),
        Regex("""^geo:$NUM,$NUM"""),
        Regex("""!3d$NUM!4d$NUM"""),
        Regex("""^\s*$NUM\s*,\s*$NUM\s*$"""),
    )

    fun coords(s: String): Pair<Double, Double>? {
        for (re in coordPatterns) {
            val m = re.find(s) ?: continue
            val lat = m.groupValues[1].toDouble(); val lon = m.groupValues[2].toDouble()
            if (lat == 0.0 && lon == 0.0) continue
            if (lat in -90.0..90.0 && lon in -180.0..180.0) return lat to lon
        }
        return null
    }

    /** geo:/google.navigation: bağlantısındaki "q" ya da etiket. */
    private fun label(uri: String): String? {
        val q = Regex("""[?&]q=([^&]+)""").find(uri)?.groupValues?.get(1)?.let { Uri.decode(it).replace('+', ' ') }
            ?: Regex("""^google\.navigation:q=([^&]+)""").find(uri)?.groupValues?.get(1)?.let { Uri.decode(it).replace('+', ' ') }
            ?: return null
        Regex("""\(([^)]+)\)\s*$""").find(q)?.let { return it.groupValues[1].trim() }
        return q.takeUnless { coords(it) != null }?.trim()
    }

    /** Bir harita uygulamasının ACTION_VIEW bağlantısı (geo:, google.navigation:). */
    fun fromUri(uri: String): Place? {
        val c = coords(uri) ?: coords(uri.substringAfter("q=", "").substringBefore('&').substringBefore('('))
        val l = label(uri)
        if (c == null && l.isNullOrBlank()) return null
        return Place(
            name = l ?: "", lat = c?.first, lon = c?.second,
            query = if (c == null) l else null, source = PlaceSource.LINK,
        )
    }

    /** "Paylaş" ile gelen metin: çoğunlukla "Ad\nAdres\nhttps://maps.app.goo.gl/…". */
    fun fromShare(text: String, subject: String? = null): Place? {
        val t = text.trim()
        if (t.isEmpty()) return null
        val url = urlRe.find(t)?.value?.trimEnd('.', ',', ')')
        val lines = t.lines().map { it.trim().trim('"', '“', '”') }
            .filter { it.isNotEmpty() && urlRe.find(it)?.value != it }
            .map { it.replace(urlRe, "").trim() }.filter { it.isNotEmpty() }
        val c = url?.let { coords(Uri.decode(it)) } ?: lines.firstNotNullOfOrNull { coords(it) }
        val fromUrl = url?.takeIf { it.startsWith("geo:") || it.startsWith("google.navigation:") }?.let { fromUri(it) }
        val name = subject?.trim()?.takeIf { it.isNotEmpty() && !it.startsWith("http") }
            ?: lines.firstOrNull()?.takeUnless { coords(it) != null }
            ?: fromUrl?.name.orEmpty()
        val address = lines.drop(if (subject.isNullOrBlank()) 1 else 0).filterNot { it == name || coords(it) != null }
            .joinToString(", ").take(160)
        if (c == null && url == null && name.isBlank()) return null
        return Place(
            name = name.ifBlank { address }.take(80), address = address,
            lat = c?.first ?: fromUrl?.lat, lon = c?.second ?: fromUrl?.lon,
            // Koordinatsız kısa bağlantılarda ad + adres aramaya yedek olur.
            query = if (c == null && fromUrl?.hasCoords != true) listOf(name, address).filter { it.isNotBlank() }.joinToString(", ").ifBlank { null } else null,
            url = url?.takeIf { it.startsWith("http") }, source = PlaceSource.SHARED,
        )
    }
}

/** Navigasyon uygulamaları. */
enum class NavApp(val pkg: String?) {
    AUTO(null), GOOGLE("com.google.android.apps.maps"), YANDEX("ru.yandex.yandexnavi"), WAZE("com.waze"), ASK(null);

    fun installed(ctx: Context): Boolean = pkg == null || runCatching {
        ctx.packageManager.getPackageInfo(pkg!!, 0); true
    }.getOrDefault(false)
}

object Navigator {
    private val appKey = stringPreferencesKey("nav_app")
    const val ACTION_GO = "com.mutemetkafasi.kokpit.GO"
    const val EXTRA_ID = "place_id"
    const val EXTRA_SLOT = "slot"

    fun appFlow(ctx: Context): Flow<NavApp> = ctx.dataStore.data.map { p ->
        p[appKey]?.let { runCatching { NavApp.valueOf(it) }.getOrNull() } ?: NavApp.AUTO
    }

    suspend fun setApp(ctx: Context, app: NavApp) = ctx.dataStore.edit { it[appKey] = app.name }

    fun installedApps(ctx: Context) = NavApp.entries.filter { it.pkg != null && it.installed(ctx) }

    /** Seçili uygulama; "Otomatik"te yüklü olan ilk uygulama (Google Haritalar, Yandex, Waze). */
    fun resolve(ctx: Context, chosen: NavApp): NavApp = when {
        chosen == NavApp.AUTO -> installedApps(ctx).firstOrNull() ?: NavApp.ASK
        chosen.installed(ctx) -> chosen
        else -> installedApps(ctx).firstOrNull() ?: NavApp.ASK
    }

    fun intent(app: NavApp, p: Place): Intent {
        val lat = p.lat; val lon = p.lon
        val q = Uri.encode(p.searchText)
        return when (app) {
            NavApp.GOOGLE -> when {
                lat != null && lon != null -> view("google.navigation:q=$lat,$lon")
                p.url != null && p.query == null -> view(p.url)
                else -> view("google.navigation:q=$q")
            }.setPackage(app.pkg)
            NavApp.WAZE -> when {
                lat != null && lon != null -> view("https://waze.com/ul?ll=$lat,$lon&navigate=yes")
                else -> view("https://waze.com/ul?q=$q&navigate=yes")
            }.setPackage(app.pkg)
            NavApp.YANDEX -> when {
                lat != null && lon != null -> view("yandexnavi://build_route_on_map?lat_to=$lat&lon_to=$lon")
                else -> view("yandexnavi://map_search?text=$q")
            }.setPackage(app.pkg)
            NavApp.AUTO, NavApp.ASK -> when {
                lat != null && lon != null -> view("geo:$lat,$lon?q=$lat,$lon(${Uri.encode(p.name)})")
                p.url != null && p.query == null -> view(p.url)
                else -> view("geo:0,0?q=$q")
            }
        }
    }

    private fun view(u: String) = Intent(Intent.ACTION_VIEW, Uri.parse(u))

    /** Android Auto: araç ekranındaki navigasyon uygulamasına verilecek adres. */
    fun carUri(p: Place): Uri =
        if (p.hasCoords) Uri.parse("geo:${p.lat},${p.lon}") else Uri.parse("geo:0,0?q=${Uri.encode(p.searchText)}")

    /**
     * Navigasyonu başlatır ve kaydeder. Kokpit'in kendi konum yakalayıcısı seçicide görünmesin diye
     * "Sor" seçeneğinde dışarıda bırakılır (döngü olmaz).
     */
    suspend fun go(ctx: Context, p: Place): Boolean {
        val saved = PlaceStore.recordNavigation(ctx, p)
        val app = resolve(ctx, appFlow(ctx).first())
        val base = intent(app, saved)
        val launch = if (app.pkg != null) base else Intent.createChooser(base, null).apply {
            putExtra(Intent.EXTRA_EXCLUDE_COMPONENTS, arrayOf(ComponentName(ctx, "com.mutemetkafasi.kokpit.ui.NavActivity")))
        }
        launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        return runCatching { ctx.startActivity(launch); true }.recoverCatching {
            // Seçili uygulama açılamadıysa herhangi bir harita uygulaması.
            ctx.startActivity(Intent.createChooser(intent(NavApp.ASK, saved), null).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); true
        }.getOrDefault(false)
    }

    fun hasAnyMapApp(ctx: Context): Boolean =
        ctx.packageManager.queryIntentActivities(Intent(Intent.ACTION_VIEW, Uri.parse("geo:0,0?q=x")), PackageManager.MATCH_DEFAULT_ONLY)
            .any { it.activityInfo.packageName != ctx.packageName }
}

/** Kayıtlı yerler: uygulama klasöründe tek JSON dosyası. */
object PlaceStore {
    private val _places = MutableStateFlow<List<Place>>(emptyList())
    val places: StateFlow<List<Place>> = _places.asStateFlow()
    @Volatile private var loaded = false

    private fun file(ctx: Context) = File(ctx.filesDir, "places.json")

    suspend fun load(ctx: Context) = withContext(Dispatchers.IO) {
        if (loaded) return@withContext
        _places.value = runCatching {
            val arr = JSONArray(file(ctx).readText())
            (0 until arr.length()).mapNotNull { runCatching { Place.from(arr.getJSONObject(it)) }.getOrNull() }
        }.getOrDefault(emptyList())
        loaded = true
    }

    private suspend fun save(ctx: Context, list: List<Place>) = withContext(Dispatchers.IO) {
        _places.value = list
        val tmp = File(ctx.filesDir, "places.json.tmp")
        tmp.writeText(JSONArray().apply { list.forEach { put(it.toJson()) } }.toString())
        tmp.renameTo(file(ctx))
        com.mutemetkafasi.kokpit.widget.Widgets.refreshPlaces(ctx)
    }

    private suspend fun update(ctx: Context, f: (List<Place>) -> List<Place>) { load(ctx); save(ctx, f(_places.value)) }

    suspend fun recordNavigation(ctx: Context, p: Place): Place {
        load(ctx)
        val (list, saved) = PlaceLogic.withNavigation(_places.value, p, System.currentTimeMillis())
        save(ctx, list)
        return saved
    }

    suspend fun add(ctx: Context, p: Place) = update(ctx) { l ->
        if (l.any { PlaceLogic.same(it, p) }) l.map { if (PlaceLogic.same(it, p)) it.copy(favorite = true) else it }
        else listOf(p.copy(favorite = true, lastNavAt = System.currentTimeMillis())) + l
    }

    suspend fun setHome(ctx: Context, id: String?) = update(ctx) { PlaceLogic.setHome(it, id) }
    suspend fun setWork(ctx: Context, id: String?) = update(ctx) { PlaceLogic.setWork(it, id) }
    suspend fun toggleFavorite(ctx: Context, id: String) = update(ctx) { l -> l.map { if (it.id == id) it.copy(favorite = !it.favorite) else it } }
    suspend fun delete(ctx: Context, id: String) = update(ctx) { l -> l.filterNot { it.id == id } }

    /** Hızlı erişim için (ör. widget, Ev yap) koordinatı olmayan yeri de kaydeder. */
    suspend fun upsert(ctx: Context, p: Place): Place {
        load(ctx)
        val old = _places.value.firstOrNull { PlaceLogic.same(it, p) }
        val saved = old ?: p.copy(lastNavAt = System.currentTimeMillis())
        if (old == null) save(ctx, listOf(saved) + _places.value)
        return saved
    }

    fun byId(id: String) = _places.value.firstOrNull { it.id == id }

    /**
     * Yolculuk bitti: navigasyon hedefine varıldıysa onun adını döndürür;
     * yoksa durulan yeri "Gittiğin yerler"e ekler.
     */
    suspend fun onTripEnded(ctx: Context, end: Location, tripStart: Long): String? {
        load(ctx)
        val now = System.currentTimeMillis()
        PlaceLogic.arrivedAt(_places.value, end.latitude, end.longitude, tripStart)?.let { dest ->
            save(ctx, _places.value.map { if (it.id == dest.id) it.copy(visitCount = it.visitCount + 1, lastVisitAt = now) else it })
            return dest.name
        }
        val (name, address) = runCatching { Locator.address(ctx, end) }.getOrDefault("" to "")
        val (list, visit) = PlaceLogic.withVisit(_places.value, end.latitude, end.longitude, name, address, now)
        save(ctx, list)
        return visit.name.takeIf { visit.home || visit.work || visit.favorite || visit.navCount > 0 || name.isNotBlank() }
    }
}
