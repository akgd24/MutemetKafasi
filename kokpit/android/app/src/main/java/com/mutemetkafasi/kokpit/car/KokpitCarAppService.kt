package com.mutemetkafasi.kokpit.car

import android.content.Intent
import android.content.pm.ApplicationInfo
import androidx.car.app.CarAppService
import androidx.car.app.Screen
import androidx.car.app.Session
import androidx.car.app.validation.HostValidator
import androidx.lifecycle.DefaultLifecycleObserver
import androidx.lifecycle.LifecycleOwner
import com.mutemetkafasi.kokpit.data.TripTracker

class KokpitCarAppService : CarAppService() {
    override fun createHostValidator(): HostValidator =
        if (applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE != 0) {
            HostValidator.ALLOW_ALL_HOSTS_VALIDATOR
        } else {
            HostValidator.Builder(applicationContext)
                .addAllowedHosts(com.mutemetkafasi.kokpit.R.array.car_hosts_allowlist)
                .build()
        }

    override fun onCreateSession(): Session = KokpitSession()
}

class KokpitSession : Session() {
    init {
        // Araç ekranı açık olduğu sürece yolculuk kaydı tutulur.
        lifecycle.addObserver(object : DefaultLifecycleObserver {
            override fun onStart(owner: LifecycleOwner) = TripTracker.acquire(carContext)
            override fun onStop(owner: LifecycleOwner) = TripTracker.release()
        })
    }

    override fun onCreateScreen(intent: Intent): Screen = HomeScreen(carContext)
}
