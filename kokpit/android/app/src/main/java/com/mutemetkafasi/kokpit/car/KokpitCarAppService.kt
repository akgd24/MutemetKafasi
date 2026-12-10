package com.mutemetkafasi.kokpit.car

import android.content.Intent
import android.content.pm.ApplicationInfo
import androidx.car.app.CarAppService
import androidx.car.app.Screen
import androidx.car.app.Session
import androidx.car.app.hardware.CarHardwareManager
import androidx.car.app.hardware.common.CarValue
import androidx.car.app.hardware.common.OnCarDataAvailableListener
import androidx.car.app.hardware.info.Speed
import androidx.car.app.validation.HostValidator
import androidx.core.content.ContextCompat
import androidx.lifecycle.DefaultLifecycleObserver
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.lifecycleScope
import com.mutemetkafasi.kokpit.data.ObdClient
import com.mutemetkafasi.kokpit.data.CarLink
import com.mutemetkafasi.kokpit.data.GarageStore
import com.mutemetkafasi.kokpit.data.TripTracker
import com.mutemetkafasi.kokpit.data.Vehicle
import kotlinx.coroutines.launch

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
    private var startedObd = false

    /** Aracın kendi hız sensörü. Desteklemeyen araçlarda değer gelmez, GPS kullanılır. */
    private val speedListener = OnCarDataAvailableListener<Speed> { s ->
        val v = s.displaySpeedMetersPerSecond.takeIf { it.status == CarValue.STATUS_SUCCESS }?.value
            ?: s.rawSpeedMetersPerSecond.takeIf { it.status == CarValue.STATUS_SUCCESS }?.value
        Vehicle.setCarSpeed(v?.let { kotlin.math.abs(it) })
    }

    init {
        lifecycle.addObserver(object : DefaultLifecycleObserver {
            override fun onStart(owner: LifecycleOwner) {
                // Araç ekranı açık olduğu sürece yolculuk kaydı tutulur.
                TripTracker.acquire(carContext)
                runCatching {
                    carContext.getCarService(CarHardwareManager::class.java).carInfo
                        .addSpeedListener(ContextCompat.getMainExecutor(carContext), speedListener)
                }
                // Kayıtlı OBD-II adaptörü varsa devir için otomatik bağlan.
                lifecycleScope.launch {
                    val car = GarageStore(carContext).current().active ?: return@launch
                    // Bluetooth bağlantısıyla zaten çaldıysa CarLink ikinci kez çalmaz.
                    CarLink.playStart(carContext, car)
                    val addr = car.obdAddress
                    if (addr != null && !ObdClient.isRunning) {
                        ObdClient.start(carContext, addr, car.obdName)
                        startedObd = true
                    }
                }
            }

            override fun onStop(owner: LifecycleOwner) {
                TripTracker.release()
                runCatching {
                    carContext.getCarService(CarHardwareManager::class.java).carInfo
                        .removeSpeedListener(speedListener)
                }
                Vehicle.setCarSpeed(null)
                if (startedObd) { ObdClient.stop(); startedObd = false }
            }
        })
    }

    override fun onCreateScreen(intent: Intent): Screen = HomeScreen(carContext)
}
