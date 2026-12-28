package com.mutemetkafasi.kokpit.data

import android.content.Context
import com.mutemetkafasi.kokpit.widget.Widgets

object WeatherRepository {
    /** Konumu bulur, hava durumunu çeker, saklar ve widget'ları günceller. */
    suspend fun refresh(context: Context): Result<WeatherSnapshot> = runCatching {
        val store = SettingsStore(context)
        val settings = store.current()
        val loc = Locator.locate(context) ?: error("location")
        val place = Locator.placeName(context, loc)
        val w = WeatherApi.fetch(loc.latitude, loc.longitude, place, settings.imperial)
        store.saveWeather(w)
        Widgets.refreshAll(context)
        w
    }

    /** Önbellek 20 dakikadan eskiyse veya birim değiştiyse yeniler. */
    suspend fun ensureFresh(context: Context): WeatherSnapshot? {
        val store = SettingsStore(context)
        val cached = store.currentWeather()
        val imperial = store.current().imperial
        val stale = cached == null || cached.imperial != imperial ||
            System.currentTimeMillis() - cached.fetchedAt > 20 * 60_000
        return if (stale) refresh(context).getOrNull() ?: cached else cached
    }
}
