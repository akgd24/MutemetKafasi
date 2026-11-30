package com.mutemetkafasi.kokpit.car

import androidx.car.app.CarContext
import androidx.car.app.model.Action
import androidx.car.app.model.Pane
import androidx.car.app.model.PaneTemplate
import androidx.car.app.model.Row
import androidx.car.app.model.Template
import androidx.lifecycle.lifecycleScope
import com.mutemetkafasi.kokpit.R
import com.mutemetkafasi.kokpit.data.Fmt
import com.mutemetkafasi.kokpit.data.WeatherRepository
import kotlinx.coroutines.launch

class WeatherScreen(carContext: CarContext) : CarScreenBase(carContext) {
    override val followsSpeed = false

    override fun onGetTemplate(): Template {
        val c = carContext
        val w = weather
        val pane = Pane.Builder()
        if (w == null) {
            pane.setLoading(true)
        } else {
            val accent = settings.accent.colorInt
            pane.setImage(renderer.weatherPanel(w, accent).carIcon())
            pane.addRow(
                Row.Builder().setTitle(c.getString(R.string.weather_feels))
                    .addText("${Fmt.temp(w.feelsLike)}  ·  ↑ ${Fmt.temp(w.high)}  ↓ ${Fmt.temp(w.low)}")
                    .setImage(c.tintedIcon(w.sky.iconRes, accent)).build()
            )
            pane.addRow(
                Row.Builder().setTitle(c.getString(R.string.weather_wind))
                    .addText("${w.wind.toInt()} ${Fmt.windUnit(settings.imperial)}  ·  ${c.getString(R.string.weather_humidity)} ${c.getString(R.string.weather_humidity_value, w.humidity)}")
                    .setImage(c.tintedIcon(R.drawable.ic_wind, accent)).build()
            )
            pane.addRow(
                Row.Builder().setTitle(c.getString(R.string.car_daylight))
                    .addText("${w.sunrise} – ${w.sunset}")
                    .setImage(c.tintedIcon(R.drawable.ic_sunrise, accent)).build()
            )
            pane.addAction(
                Action.Builder().setTitle(c.getString(R.string.car_refresh))
                    .setBackgroundColor(accentColor(accent))
                    .setOnClickListener { lifecycleScope.launch { WeatherRepository.refresh(c) } }
                    .build()
            )
        }
        val title = w?.place?.ifBlank { null } ?: c.getString(R.string.label_weather_title)
        return PaneTemplate.Builder(pane.build())
            .setTitle(title)
            .setHeaderAction(Action.BACK)
            .build()
    }
}
