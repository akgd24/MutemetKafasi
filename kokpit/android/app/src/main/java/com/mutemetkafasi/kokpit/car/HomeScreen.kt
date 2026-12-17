package com.mutemetkafasi.kokpit.car

import androidx.lifecycle.repeatOnLifecycle
import android.Manifest
import androidx.car.app.CarContext
import androidx.car.app.model.Action
import androidx.car.app.model.ActionStrip
import androidx.car.app.model.GridItem
import androidx.car.app.model.GridTemplate
import androidx.car.app.model.ItemList
import androidx.car.app.model.MessageTemplate
import androidx.car.app.model.Template
import androidx.lifecycle.lifecycleScope
import com.mutemetkafasi.kokpit.R
import com.mutemetkafasi.kokpit.data.Fmt
import com.mutemetkafasi.kokpit.data.Locator
import com.mutemetkafasi.kokpit.data.WeatherRepository
import kotlinx.coroutines.launch
import java.time.LocalTime

class HomeScreen(carContext: CarContext) : CarScreenBase(carContext) {

    private var designBitmap: android.graphics.Bitmap? = null
    private var designName: String? = null

    init {
        lifecycleScope.launch {
            if (Locator.hasPermission(carContext)) WeatherRepository.ensureFresh(carContext)
        }
        lifecycleScope.launch { com.mutemetkafasi.kokpit.data.PlaceStore.load(carContext); invalidate() }
        // Tasarım widget'ını dakikada bir yeniden çiz (saat öğesi için).
        lifecycleScope.launch {
            repeatOnLifecycle(androidx.lifecycle.Lifecycle.State.STARTED) {
                val renderer = com.mutemetkafasi.kokpit.design.WidgetRenderer(carContext)
                while (true) {
                    val d = com.mutemetkafasi.kokpit.data.DesignStore(carContext).current().active
                    designName = d?.name
                    designBitmap = d?.let {
                        renderer.render(
                            it, 480,
                            com.mutemetkafasi.kokpit.design.RenderData(
                                weather = weather,
                                car = com.mutemetkafasi.kokpit.data.GarageStore(carContext).current().active,
                            ),
                        )
                    }
                    invalidate()
                    kotlinx.coroutines.delay(60_000 - System.currentTimeMillis() % 60_000)
                }
            }
        }
    }

    override fun onGetTemplate(): Template {
        val c = carContext
        if (!Locator.hasPermission(c)) return permissionTemplate()

        val accent = settings.accent.colorInt
        val imperial = settings.imperial
        val w = weather
        val builder = GridTemplate.Builder()
            .setTitle(c.getString(R.string.app_name))
            .setHeaderAction(Action.APP_ICON)
            .setActionStrip(
                ActionStrip.Builder().addAction(
                    Action.Builder().setTitle(c.getString(R.string.car_refresh))
                        .setOnClickListener { refresh() }.build()
                ).build()
            )
        if (!loaded) return builder.setLoading(true).build()

        val items = ItemList.Builder()

        // Hava
        items.addItem(
            GridItem.Builder()
                .setTitle(if (w != null) "${Fmt.temp(w.temp)} · ${c.getString(w.sky.labelRes)}" else c.getString(R.string.label_weather))
                .setText(w?.place?.ifBlank { null } ?: c.getString(R.string.weather_loading_short))
                .setImage(renderer.weatherTile(w, accent).carIcon(), GridItem.IMAGE_TYPE_LARGE)
                .setOnClickListener { if (weather != null) screenManager.push(WeatherScreen(c)) else refresh() }
                .build()
        )

        // Sürüş
        val speed = Fmt.speed(speedMs, imperial)
        val unit = Fmt.speedUnit(imperial)
        items.addItem(
            GridItem.Builder()
                .setTitle("$speed $unit" + (vehicle.rpm?.let { " · ${Fmt.rpm(it)} ${c.getString(R.string.rpm_unit)}" } ?: ""))
                .setText(
                    if (trip.active) "${Fmt.distance(trip.distanceMeters, imperial)} ${Fmt.distanceUnit(imperial)} · ${Fmt.duration(trip.elapsedMillis())}"
                    else c.getString(R.string.label_drive_title)
                )
                .setImage(
                    renderer.speedTile(speed, if (imperial) 120f else 200f, unit, accent).carIcon(),
                    GridItem.IMAGE_TYPE_LARGE,
                )
                .setOnClickListener { screenManager.push(DriveScreen(c)) }
                .build()
        )

        // Nereye: Ev, İş ve son navigasyonlar
        val home = com.mutemetkafasi.kokpit.data.PlaceStore.places.value.firstOrNull { it.home }
        val lastNav = com.mutemetkafasi.kokpit.data.PlaceStore.places.value.filter { it.navCount > 0 }.maxByOrNull { it.lastNavAt }
        items.addItem(
            GridItem.Builder()
                .setTitle(c.getString(R.string.route_where))
                .setText(lastNav?.name ?: home?.let { c.getString(R.string.nav_home) } ?: c.getString(R.string.car_places_short))
                .setImage(c.tintedIcon(R.drawable.ic_navigate, accent), GridItem.IMAGE_TYPE_LARGE)
                .setOnClickListener { screenManager.push(PlacesScreen(c)) }
                .build()
        )

        // Gün ışığı
        val now = LocalTime.now()
        items.addItem(
            GridItem.Builder()
                .setTitle(c.getString(R.string.car_daylight))
                .setText(w?.let { "${it.sunrise} – ${it.sunset}" } ?: "—")
                .setImage(renderer.sunTile(w, accent, now.hour * 60 + now.minute).carIcon(), GridItem.IMAGE_TYPE_LARGE)
                .build()
        )

        // Kullanıcının tasarladığı widget
        designBitmap?.let { bmp ->
            items.addItem(
                GridItem.Builder()
                    .setTitle(c.getString(R.string.car_my_widget))
                    .setText(designName ?: "")
                    .setImage(bmp.carIcon(), GridItem.IMAGE_TYPE_LARGE)
                    .build()
            )
        }

        return builder.setSingleList(items.build()).build()
    }

    private fun refresh() {
        lifecycleScope.launch { WeatherRepository.refresh(carContext) }
    }

    private fun permissionTemplate(): Template =
        MessageTemplate.Builder(carContext.getString(R.string.car_need_permission))
            .setTitle(carContext.getString(R.string.app_name))
            .setHeaderAction(Action.APP_ICON)
            .addAction(
                Action.Builder()
                    .setTitle(carContext.getString(R.string.location_allow))
                    .setFlags(Action.FLAG_PRIMARY)
                    .setOnClickListener {
                        carContext.requestPermissions(
                            listOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION)
                        ) { _, _ ->
                            refresh()
                            invalidate()
                        }
                    }.build()
            )
            .build()
}
