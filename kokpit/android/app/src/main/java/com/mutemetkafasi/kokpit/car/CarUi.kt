package com.mutemetkafasi.kokpit.car

import android.graphics.Bitmap
import androidx.car.app.CarContext
import androidx.car.app.model.CarColor
import androidx.car.app.model.CarIcon
import androidx.core.graphics.drawable.IconCompat

internal fun Bitmap.carIcon(): CarIcon = CarIcon.Builder(IconCompat.createWithBitmap(this)).build()

internal fun CarContext.tintedIcon(res: Int, argb: Int): CarIcon =
    CarIcon.Builder(IconCompat.createWithResource(this, res))
        .setTint(CarColor.createCustom(argb, argb))
        .build()

internal fun accentColor(argb: Int): CarColor = CarColor.createCustom(argb, argb)
