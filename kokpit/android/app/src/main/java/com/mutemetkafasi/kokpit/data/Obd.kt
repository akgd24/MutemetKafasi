package com.mutemetkafasi.kokpit.data

import android.annotation.SuppressLint
import android.bluetooth.BluetoothManager
import android.bluetooth.BluetoothSocket
import android.content.Context
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import java.io.IOException
import java.io.InputStream
import java.io.OutputStream
import java.util.UUID

/**
 * ELM327 uyumlu OBD-II Bluetooth adaptörü istemcisi.
 * Adaptör aracın OBD soketine (genelde direksiyonun altında) takılır ve telefonla
 * sistem Bluetooth ayarlarından bir kez eşleştirilir. Kokpit motor devrini (PID 0C)
 * ve araç hızını (PID 0D) saniyede birkaç kez okur.
 */
object ObdClient {
    private val SPP = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB")
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private var job: Job? = null
    @Volatile private var socket: BluetoothSocket? = null

    val isRunning: Boolean get() = job?.isActive == true

    /** Kayıtlı adaptöre bağlanır; koparsa 5 sn'de bir yeniden dener. */
    fun start(context: Context, address: String, name: String?) {
        if (isRunning) return
        val app = context.applicationContext
        job = scope.launch {
            while (isActive) {
                Vehicle.setObd(ObdStatus.CONNECTING, name)
                try {
                    session(app, address)
                } catch (e: IOException) {
                    Vehicle.setObd(ObdStatus.ERROR, name)
                } catch (e: SecurityException) {
                    Vehicle.setObd(ObdStatus.ERROR, name)
                    return@launch
                } finally {
                    runCatching { socket?.close() }
                    socket = null
                }
                delay(5_000)
            }
        }
    }

    fun stop() {
        job?.cancel()
        job = null
        runCatching { socket?.close() }
        socket = null
        Vehicle.setObd(ObdStatus.OFF)
    }

    @SuppressLint("MissingPermission")
    private suspend fun session(context: Context, address: String) {
        val adapter = context.getSystemService(BluetoothManager::class.java)?.adapter
            ?: throw IOException("bluetooth yok")
        val device = adapter.getRemoteDevice(address)
        runCatching { adapter.cancelDiscovery() }
        val s = device.createRfcommSocketToServiceRecord(SPP)
        socket = s
        s.connect()
        val input = s.inputStream
        val output = s.outputStream
        // Yankıyı, satır sonlarını, boşlukları ve başlıkları kapat; protokolü otomatik seç.
        for (cmd in listOf("ATZ", "ATE0", "ATL0", "ATS0", "ATH0", "ATSP0")) {
            command(output, input, cmd)
        }
        Vehicle.setObd(ObdStatus.CONNECTED)
        while (scope.isActive && socket === s) {
            val rpm = Elm.parseRpm(command(output, input, "010C"))
            val speed = Elm.parseSpeed(command(output, input, "010D"))
            Vehicle.setObdReadings(rpm, speed)
            delay(250)
        }
    }

    /** Komutu gönderir ve ELM327'nin '>' istemine kadar yanıtı okur. */
    private fun command(out: OutputStream, input: InputStream, cmd: String): String {
        out.write("$cmd\r".toByteArray())
        out.flush()
        val sb = StringBuilder()
        while (true) {
            val b = input.read()
            if (b < 0) throw IOException("bağlantı kapandı")
            val c = b.toChar()
            if (c == '>') break
            sb.append(c)
        }
        return sb.toString()
    }
}

/** ELM327 yanıt ayrıştırıcıları (saf fonksiyonlar, birim testli). */
object Elm {
    private fun payload(resp: String, pid: String): String? {
        val clean = resp.uppercase().replace(" ", "").replace("\r", "").replace("\n", "")
        val i = clean.indexOf("41$pid")
        return if (i < 0) null else clean.substring(i + 4)
    }

    /** "41 0C 1A F8" → (0x1A*256 + 0xF8) / 4 = 1726 d/dk */
    fun parseRpm(resp: String): Int? {
        val p = payload(resp, "0C") ?: return null
        if (p.length < 4) return null
        val a = p.substring(0, 2).toIntOrNull(16) ?: return null
        val b = p.substring(2, 4).toIntOrNull(16) ?: return null
        return (a * 256 + b) / 4
    }

    /** "41 0D 55" → 85 km/sa */
    fun parseSpeed(resp: String): Int? {
        val p = payload(resp, "0D") ?: return null
        if (p.length < 2) return null
        return p.substring(0, 2).toIntOrNull(16)
    }
}
