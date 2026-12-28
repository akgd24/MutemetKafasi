package com.mutemetkafasi.kokpit.work

import android.content.Context
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import com.mutemetkafasi.kokpit.data.WeatherRepository
import java.util.concurrent.TimeUnit

/** Widget'lardaki hava durumunu 30 dakikada bir tazeler. */
class RefreshWorker(context: Context, params: WorkerParameters) : CoroutineWorker(context, params) {
    override suspend fun doWork(): Result =
        if (WeatherRepository.refresh(applicationContext).isSuccess) Result.success() else Result.retry()

    companion object {
        fun schedule(context: Context) {
            val req = PeriodicWorkRequestBuilder<RefreshWorker>(30, TimeUnit.MINUTES)
                .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
                .build()
            WorkManager.getInstance(context)
                .enqueueUniquePeriodicWork("weather", ExistingPeriodicWorkPolicy.KEEP, req)
        }
    }
}
