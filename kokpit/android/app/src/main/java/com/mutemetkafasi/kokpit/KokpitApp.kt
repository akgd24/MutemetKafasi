package com.mutemetkafasi.kokpit

import android.app.Application
import com.mutemetkafasi.kokpit.work.RefreshWorker

class KokpitApp : Application() {
    override fun onCreate() {
        super.onCreate()
        RefreshWorker.schedule(this)
    }
}
