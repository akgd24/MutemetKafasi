package com.mutemetkafasi.kokpit.ui

import android.annotation.SuppressLint
import android.bluetooth.BluetoothManager
import android.content.Context
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.layout.heightIn
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mutemetkafasi.kokpit.R

data class BtDevice(val name: String, val address: String)

@SuppressLint("MissingPermission")
fun bondedDevices(context: Context): List<BtDevice> = runCatching {
    context.getSystemService(BluetoothManager::class.java)?.adapter?.bondedDevices.orEmpty()
        .map { BtDevice(it.name ?: it.address, it.address) }
        // OBD adaptörleri genelde "OBD", "ELM", "Vgate", "Veepeak" gibi adlar taşır; onları başa al.
        .sortedByDescending { d -> listOf("OBD", "ELM", "VGATE", "VEEPEAK", "KONNWEI").any { d.name.uppercase(java.util.Locale.ROOT).contains(it) } }
}.getOrDefault(emptyList())

/** Eşleştirilmiş Bluetooth cihazlarından OBD-II adaptörünü seçtiren pencere. */
@Composable
fun ObdPickerDialog(
    connectedName: String?,
    onPick: (BtDevice) -> Unit,
    onForget: () -> Unit,
    onDismiss: () -> Unit,
    title: String? = null,
    help: String? = null,
) {
    val ctx = LocalContext.current
    val devices = remember { bondedDevices(ctx) }
    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = K.surface,
        title = { Text(title ?: stringResource(R.string.obd_title), color = K.text) },
        text = {
            Column {
                Text(help ?: stringResource(R.string.obd_help), color = K.muted, fontSize = 14.sp, lineHeight = 20.sp)
                if (devices.isEmpty()) {
                    Text(
                        stringResource(R.string.obd_no_devices), color = K.text, fontSize = 14.sp,
                        modifier = Modifier.padding(top = 16.dp),
                    )
                } else {
                    LazyColumn(Modifier.padding(top = 12.dp).heightIn(max = 280.dp)) {
                        items(devices, key = { it.address }) { d ->
                            Column(
                                Modifier.fillMaxWidth().clickable { onPick(d) }.padding(vertical = 12.dp),
                            ) {
                                Text(d.name, color = K.text, fontSize = 16.sp)
                                Text(d.address, color = K.faint, fontSize = 12.sp)
                            }
                        }
                    }
                }
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss) { Text(stringResource(R.string.close), color = LocalAccent.current) }
        },
        dismissButton = if (connectedName != null) {
            { TextButton(onClick = onForget) { Text(stringResource(R.string.forget), color = K.muted) } }
        } else null,
    )
}
