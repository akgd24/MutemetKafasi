package com.mutemetkafasi.kokpit.data

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.location.Geocoder
import android.location.Location
import android.location.LocationManager
import android.os.Build
import android.os.CancellationSignal
import androidx.core.content.ContextCompat
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull
import java.util.Locale
import kotlin.coroutines.resume

/** Google Play Hizmetleri gerektirmeyen, sade konum yardımcıları. */
object Locator {
    fun hasPermission(context: Context): Boolean =
        ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_COARSE_LOCATION) ==
            PackageManager.PERMISSION_GRANTED ||
            ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION) ==
            PackageManager.PERMISSION_GRANTED

    @SuppressLint("MissingPermission")
    suspend fun locate(context: Context): Location? {
        if (!hasPermission(context)) return null
        val lm = context.getSystemService(LocationManager::class.java) ?: return null
        val providers = lm.getProviders(true)
        val last = providers.mapNotNull { runCatching { lm.getLastKnownLocation(it) }.getOrNull() }
            .maxByOrNull { it.time }
        if (last != null && System.currentTimeMillis() - last.time < 30 * 60_000) return last
        val provider = when {
            LocationManager.NETWORK_PROVIDER in providers -> LocationManager.NETWORK_PROVIDER
            LocationManager.GPS_PROVIDER in providers -> LocationManager.GPS_PROVIDER
            else -> return last
        }
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) return last
        val fresh = withTimeoutOrNull(15_000) {
            suspendCancellableCoroutine<Location?> { cont ->
                val signal = CancellationSignal()
                cont.invokeOnCancellation { signal.cancel() }
                lm.getCurrentLocation(provider, signal, ContextCompat.getMainExecutor(context)) { loc ->
                    if (cont.isActive) cont.resume(loc)
                }
            }
        }
        return fresh ?: last
    }

    @Suppress("DEPRECATION")
    suspend fun placeName(context: Context, loc: Location): String = withContext(Dispatchers.IO) {
        if (!Geocoder.isPresent()) return@withContext ""
        runCatching {
            val a = Geocoder(context, Locale.getDefault()).getFromLocation(loc.latitude, loc.longitude, 1)
                ?.firstOrNull()
            a?.subLocality ?: a?.locality ?: a?.subAdminArea ?: a?.adminArea ?: ""
        }.getOrDefault("")
    }

    /** Durulan yer için kısa ad (cadde/mekân) ve semt. */
    @Suppress("DEPRECATION")
    suspend fun address(context: Context, loc: Location): Pair<String, String> = withContext(Dispatchers.IO) {
        if (!Geocoder.isPresent()) return@withContext "" to ""
        runCatching {
            val a = Geocoder(context, Locale.getDefault()).getFromLocation(loc.latitude, loc.longitude, 1)?.firstOrNull()
                ?: return@runCatching "" to ""
            val street = listOfNotNull(a.thoroughfare, a.subThoroughfare).joinToString(" ")
            val feature = a.featureName?.takeIf { it != a.subThoroughfare && it.any { c -> c.isLetter() } }
            val area = listOfNotNull(a.subLocality, a.subAdminArea ?: a.locality).distinct().joinToString(", ")
            (feature ?: street.ifBlank { area }) to area
        }.getOrDefault("" to "")
    }

    /** Adres/mekân araması; konum biliniyorsa çevresi öne alınır. */
    @Suppress("DEPRECATION")
    suspend fun search(context: Context, text: String, near: Location?): List<Place> = withContext(Dispatchers.IO) {
        if (!Geocoder.isPresent() || text.isBlank()) return@withContext emptyList()
        val g = Geocoder(context, Locale.getDefault())
        val res = runCatching {
            near?.let {
                g.getFromLocationName(text, 8, it.latitude - 1.0, it.longitude - 1.3, it.latitude + 1.0, it.longitude + 1.3)
            }?.takeIf { it.isNotEmpty() } ?: g.getFromLocationName(text, 8)
        }.getOrNull().orEmpty()
        res.map { a ->
            val line = a.getAddressLine(0).orEmpty()
            val name = a.featureName?.takeIf { it.any { c -> c.isLetter() } && it != a.subThoroughfare }
                ?: listOfNotNull(a.thoroughfare, a.subThoroughfare).joinToString(" ").ifBlank { line.substringBefore(',') }
            Place(name = name.ifBlank { text }, address = line, lat = a.latitude, lon = a.longitude, source = PlaceSource.SEARCH)
        }.distinctBy { "%.4f,%.4f".format(Locale.ROOT, it.lat, it.lon) }
    }
}
