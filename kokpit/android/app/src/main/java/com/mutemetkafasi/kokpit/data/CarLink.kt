package com.mutemetkafasi.kokpit.data

import android.bluetooth.BluetoothDevice
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/**
 * Telefon aracın Bluetooth'una bağlanınca / bağlantı kopunca çalışır:
 *  - bağlanınca: o aracın profilini etkin yapar ve başlangıç sesini çalar,
 *  - kopunca: bitiş sesini çalar ve park yerini kaydeder.
 * Hangi Bluetooth cihazının araç olduğunu kullanıcı Garaj ekranında seçer.
 */
class CarLinkReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val device: BluetoothDevice = (if (Build.VERSION.SDK_INT >= 33)
            intent.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE, BluetoothDevice::class.java)
        else @Suppress("DEPRECATION") intent.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE)) ?: return
        val connected = when (intent.action) {
            BluetoothDevice.ACTION_ACL_CONNECTED -> true
            BluetoothDevice.ACTION_ACL_DISCONNECTED -> false
            else -> return
        }
        val pending = goAsync()
        CarLink.scope.launch {
            try {
                CarLink.onLink(context.applicationContext, device.address, connected)
            } finally {
                pending.finish()
            }
        }
    }
}

object CarLink {
    internal val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default)
    @Volatile private var lastStartSound = 0L

    suspend fun onLink(context: Context, address: String, connected: Boolean) {
        val store = GarageStore(context)
        val car = store.current().cars.firstOrNull { it.carBtAddress.equals(address, ignoreCase = true) } ?: return
        if (connected) {
            store.setActive(car.id)
            // Ses kanalının (A2DP) araca geçmesi birkaç saniye sürer; ses araçtan duyulsun diye bekliyoruz.
            delay(3_000)
            playStart(context, car)
        } else {
            SoundPlayer.play(context, car.stopSound)
            if (car.autoPark) ParkStore(context).saveFromLastFix(car)
        }
    }

    /** Android Auto oturumu açılınca da çağrılır; iki tetikleyici aynı anda gelirse ses bir kez çalar. */
    fun playStart(context: Context, car: CarProfile) {
        val now = System.currentTimeMillis()
        if (now - lastStartSound < 90_000) return
        lastStartSound = now
        SoundPlayer.play(context, car.startSound)
    }
}
