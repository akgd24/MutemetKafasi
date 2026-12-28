package com.mutemetkafasi.kokpit.data

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update

/** Hızın nereden geldiği; ekranda küçük bir etiketle gösterilir. */
enum class SpeedSource { GPS, CAR, OBD }

enum class ObdStatus { OFF, CONNECTING, CONNECTED, ERROR }

data class VehicleState(
    /** Android Auto'nun araçtan okuduğu hız (m/s). Araç desteklemiyorsa null. */
    val carSpeedMs: Float? = null,
    /** OBD-II adaptöründen gelen hız (m/s). */
    val obdSpeedMs: Float? = null,
    /** Motor devri (d/dk). Yalnızca OBD-II adaptörüyle. */
    val rpm: Int? = null,
    val obd: ObdStatus = ObdStatus.OFF,
    val obdDevice: String? = null,
)

/** Araçtan gelen canlı veriler. GPS verisi [TripTracker]'da; burada araç kaynaklı olanlar. */
object Vehicle {
    private val _state = MutableStateFlow(VehicleState())
    val state: StateFlow<VehicleState> = _state.asStateFlow()

    fun setCarSpeed(ms: Float?) = _state.update { it.copy(carSpeedMs = ms) }
    fun setObd(status: ObdStatus, device: String? = _state.value.obdDevice) =
        _state.update {
            if (status == ObdStatus.CONNECTED) it.copy(obd = status, obdDevice = device)
            else it.copy(obd = status, obdDevice = device, rpm = null, obdSpeedMs = null)
        }
    fun setObdReadings(rpm: Int?, speedKmh: Int?) =
        _state.update { it.copy(rpm = rpm ?: it.rpm, obdSpeedMs = speedKmh?.let { s -> s / 3.6f } ?: it.obdSpeedMs) }

    /** En güvenilir kaynak: OBD > araç sensörü > GPS. */
    fun bestSpeed(v: VehicleState, gpsMs: Float): Pair<Float, SpeedSource> = when {
        v.obdSpeedMs != null -> v.obdSpeedMs to SpeedSource.OBD
        v.carSpeedMs != null -> v.carSpeedMs to SpeedSource.CAR
        else -> gpsMs to SpeedSource.GPS
    }
}
