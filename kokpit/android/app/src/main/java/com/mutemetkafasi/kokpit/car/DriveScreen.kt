package com.mutemetkafasi.kokpit.car

import androidx.car.app.CarContext
import androidx.car.app.model.Action
import androidx.car.app.model.Pane
import androidx.car.app.model.PaneTemplate
import androidx.car.app.model.Row
import androidx.car.app.model.Template
import com.mutemetkafasi.kokpit.R
import com.mutemetkafasi.kokpit.data.DriveAnalyzer
import com.mutemetkafasi.kokpit.data.Fmt
import com.mutemetkafasi.kokpit.data.ghostText
import com.mutemetkafasi.kokpit.data.TripState

class DriveScreen(carContext: CarContext) : CarScreenBase(carContext) {

    override fun tripKey(t: TripState): Any =
        listOf(t.active, (t.speedMs * 3.6f).toInt(), (t.distanceMeters / 100).toInt(), t.elapsedMillis() / 60_000, Fmt.compass(t.bearing),
            DriveAnalyzer.live.value.copilot.let { listOf(it.ghost?.deltaMs?.div(1000), it.ghost?.lost, it.fatigue / 20) })

    override fun onGetTemplate(): Template {
        val c = carContext
        val imperial = settings.imperial
        val accent = settings.accent.colorInt
        val unit = Fmt.speedUnit(imperial)
        val speed = Fmt.speed(speedMs, imperial)
        val cp = DriveAnalyzer.live.value.copilot
        val pane = Pane.Builder()
            .setImage(
                renderer.speedPanel(speed, if (imperial) 120f else 200f, unit, Fmt.compass(trip.bearing), accent, vehicle.rpm).carIcon()
            )
            .addRow(
                Row.Builder().setTitle(c.getString(R.string.drive_distance))
                    .addText("${Fmt.distance(trip.distanceMeters, imperial)} ${Fmt.distanceUnit(imperial)}")
                    .setImage(c.tintedIcon(R.drawable.ic_route, accent)).build()
            )
            .addRow(
                Row.Builder().setTitle(c.getString(R.string.drive_time))
                    .addText(Fmt.duration(trip.elapsedMillis()))
                    .apply { if (cp.fatigue >= 40) addText(c.getString(R.string.fatigue_pill, cp.fatigue, cp.drivingMin)) }
                    .setImage(c.tintedIcon(R.drawable.ic_clock, accent)).build()
            )
        vehicle.rpm?.let { rpm ->
            pane.addRow(
                Row.Builder().setTitle(c.getString(R.string.rpm_title))
                    .addText("${Fmt.rpm(rpm)} ${c.getString(R.string.rpm_unit)}")
                    .setImage(c.tintedIcon(R.drawable.ic_gauge, accent)).build()
            )
        }
        // Hayalet yarışı sürerken en yüksek hız satırının yerini rakip alır (Pane en fazla 4 satır)
        val ghost = cp.ghost
        pane.addRow(
            if (ghost != null) Row.Builder().setTitle(c.getString(R.string.ghost_label))
                .addText(if (ghost.lost) c.getString(R.string.ghost_lost) else ghostText(ghost.deltaMs))
                .setImage(c.tintedIcon(R.drawable.ic_ghost, if (ghost.lost || ghost.deltaMs >= 0) accent else 0xFF3DDC97.toInt())).build()
            else Row.Builder().setTitle(c.getString(R.string.drive_max))
                .addText("${Fmt.speed(trip.maxSpeedMs, imperial)} $unit")
                .setImage(c.tintedIcon(R.drawable.ic_gauge, accent)).build()
        )
        return PaneTemplate.Builder(pane.build())
            .setTitle(c.getString(R.string.label_drive_title))
            .setHeaderAction(Action.BACK)
            .build()
    }
}
