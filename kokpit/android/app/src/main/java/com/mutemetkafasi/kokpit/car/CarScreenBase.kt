package com.mutemetkafasi.kokpit.car

import androidx.car.app.CarContext
import androidx.car.app.Screen
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import com.mutemetkafasi.kokpit.data.SettingsStore
import com.mutemetkafasi.kokpit.data.TripState
import com.mutemetkafasi.kokpit.data.TripTracker
import com.mutemetkafasi.kokpit.data.UserSettings
import com.mutemetkafasi.kokpit.data.WeatherSnapshot
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.launch

/**
 * Ortak veri akışı: ayarlar, hava ve yolculuk değiştikçe şablon yenilenir.
 * Hız akışı en fazla 1,5 sn'de bir yenileme tetikler; araç sunucusunun kotasını aşmamak için.
 */
abstract class CarScreenBase(carContext: CarContext) : Screen(carContext) {
    protected val store = SettingsStore(carContext)
    protected val renderer = CardRenderer(carContext)
    protected var settings = UserSettings()
    protected var weather: WeatherSnapshot? = null
    protected var trip = TripState()
    protected var loaded = false

    /** Ekranın hızla ilgilenip ilgilenmediği; ilgilenmiyorsa hız değişimi yenileme tetiklemez. */
    protected open val followsSpeed = true

    /** Görünen değerin anahtarı; aynıysa gereksiz yenileme yapılmaz. */
    protected open fun tripKey(t: TripState): Any = Triple(t.active, (t.speedMs * 3.6f).toInt(), (t.distanceMeters / 100).toInt())

    init {
        lifecycleScope.launch {
            repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    combine(store.settings, store.weather) { s, w -> s to w }.collect { (s, w) ->
                        settings = s; weather = w; loaded = true
                        invalidate()
                    }
                }
                if (followsSpeed) launch {
                    var lastKey: Any? = null
                    TripTracker.state.collect {
                        trip = it
                        val key = tripKey(it)
                        if (key != lastKey) { lastKey = key; invalidate() }
                        delay(1500)
                    }
                }
            }
        }
    }
}
