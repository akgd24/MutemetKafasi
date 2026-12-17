package com.mutemetkafasi.kokpit.car

import android.content.Intent
import androidx.car.app.CarContext
import androidx.car.app.CarToast
import androidx.car.app.Screen
import androidx.car.app.model.Action
import androidx.car.app.model.ItemList
import androidx.car.app.model.ListTemplate
import androidx.car.app.model.Row
import androidx.car.app.model.Template
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import com.mutemetkafasi.kokpit.R
import com.mutemetkafasi.kokpit.data.Navigator
import com.mutemetkafasi.kokpit.data.Place
import com.mutemetkafasi.kokpit.data.PlaceLogic
import com.mutemetkafasi.kokpit.data.PlaceStore
import com.mutemetkafasi.kokpit.data.SettingsStore
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.launch

/** Araç ekranında hedefler: Ev, İş, favoriler ve son navigasyonlar; dokununca araçtaki navigasyon başlar. */
class PlacesScreen(carContext: CarContext) : Screen(carContext) {
    private var places: List<Place> = emptyList()
    private var accent = 0
    private var loaded = false

    init {
        lifecycleScope.launch {
            PlaceStore.load(carContext)
            repeatOnLifecycle(Lifecycle.State.STARTED) {
                combine(PlaceStore.places, SettingsStore(carContext).settings) { p, s -> p to s.accent.colorInt }.collect { (p, a) ->
                    places = p; accent = a; loaded = true
                    invalidate()
                }
            }
        }
    }

    override fun onGetTemplate(): Template {
        val c = carContext
        val b = ListTemplate.Builder().setTitle(c.getString(R.string.route_where)).setHeaderAction(Action.BACK)
        if (!loaded) return b.setLoading(true).build()
        val list = ItemList.Builder().setNoItemsMessage(c.getString(R.string.car_places_empty))
        PlaceLogic.quick(places, 6).forEach { p ->
            val icon = when {
                p.home -> R.drawable.ic_home
                p.work -> R.drawable.ic_car
                p.favorite -> R.drawable.ic_flag
                else -> R.drawable.ic_history
            }
            val title = when {
                p.home -> c.getString(R.string.nav_home)
                p.work -> c.getString(R.string.nav_work)
                else -> p.name
            }
            val sub = if (p.home || p.work) p.name else p.address.ifBlank { p.name }
            list.addItem(
                Row.Builder().setTitle(title).addText(sub)
                    .setImage(c.tintedIcon(icon, accent))
                    .setBrowsable(false)
                    .setOnClickListener { navigate(p) }
                    .build(),
            )
        }
        return b.setSingleList(list.build()).build()
    }

    private fun navigate(p: Place) {
        lifecycleScope.launch { PlaceStore.recordNavigation(carContext, p) }
        runCatching {
            carContext.startCarApp(Intent(CarContext.ACTION_NAVIGATE, Navigator.carUri(p)))
        }.onFailure {
            CarToast.makeText(carContext, R.string.car_nav_failed, CarToast.LENGTH_LONG).show()
        }
    }
}
