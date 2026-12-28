package com.mutemetkafasi.kokpit

import android.app.Application
import kotlinx.coroutines.launch
import com.mutemetkafasi.kokpit.work.RefreshWorker

class KokpitApp : Application() {
    override fun onCreate() {
        super.onCreate()
        RefreshWorker.schedule(this)
        // Hız uyarısı eşiğini yolculuk takibine aktar
        kotlinx.coroutines.CoroutineScope(kotlinx.coroutines.SupervisorJob() + kotlinx.coroutines.Dispatchers.Default).launch {
            com.mutemetkafasi.kokpit.data.SettingsStore(this@KokpitApp).settings.collect {
                com.mutemetkafasi.kokpit.data.TripTracker.speedAlertKmh = it.speedAlert
                com.mutemetkafasi.kokpit.data.DriveAnalyzer.signalDetectionEnabled = it.signalDetection
                com.mutemetkafasi.kokpit.data.DriveAnalyzer.prefs = it.copilot
            }
        }
    }
}
