package com.mutemetkafasi.kokpit.ui

import android.Manifest
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.os.Build
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import com.mutemetkafasi.kokpit.R
import com.mutemetkafasi.kokpit.data.BuiltinSound
import com.mutemetkafasi.kokpit.data.CarProfile
import com.mutemetkafasi.kokpit.data.Garage
import com.mutemetkafasi.kokpit.data.GarageStore
import com.mutemetkafasi.kokpit.data.SoundChoice
import com.mutemetkafasi.kokpit.data.SoundPlayer
import com.mutemetkafasi.kokpit.design.Cutout
import kotlinx.coroutines.launch
import java.io.File

fun androidx.compose.foundation.lazy.LazyListScope.garageTab(
    garage: Garage,
    onActivate: (CarProfile) -> Unit,
    onEdit: (CarProfile) -> Unit,
    onAdd: () -> Unit,
) {
    item { TabTitle(R.string.tab_garage, R.string.garage_subtitle) }
    garage.cars.forEach { car ->
        item(key = car.id) { CarCardItem(car, car.id == garage.active?.id, { onActivate(car) }, { onEdit(car) }) }
    }
    item {
        Row(
            Modifier.fillMaxWidth().clip(RoundedCornerShape(22.dp)).border(1.dp, K.outline, RoundedCornerShape(22.dp))
                .clickable(onClick = onAdd).padding(18.dp),
            horizontalArrangement = Arrangement.Center, verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(painterResource(R.drawable.ic_plus), null, tint = LocalAccent.current, modifier = Modifier.size(20.dp))
            Spacer(Modifier.width(8.dp))
            Text(stringResource(R.string.garage_add), color = K.text, fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
        }
    }
}

@Composable
private fun CarCardItem(car: CarProfile, active: Boolean, onActivate: () -> Unit, onEdit: () -> Unit) {
    val accent = LocalAccent.current
    Column(
        Modifier.fillMaxWidth().clip(RoundedCornerShape(28.dp))
            .background(Brush.linearGradient(listOf(Color(0xFF1B2A4A), Color(0xFF070A12))))
            .border(if (active) 2.dp else 1.dp, if (active) accent else K.outline, RoundedCornerShape(28.dp))
            .clickable(onClick = onActivate).padding(18.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text(car.name, color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.SemiBold)
                if (active) Text(stringResource(R.string.garage_active), color = accent, fontSize = 13.sp)
            }
            Text(
                stringResource(R.string.edit), color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.SemiBold,
                modifier = Modifier.clip(RoundedCornerShape(12.dp)).background(Color(0x33FFFFFF)).clickable(onClick = onEdit)
                    .padding(horizontal = 14.dp, vertical = 8.dp),
            )
        }
        CarPhoto(car.photoPath, Modifier.fillMaxWidth().height(130.dp))
        if (car.plate.isNotBlank()) Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) { PlateChip(car.plate) }
    }
}

@Composable
fun CarPhoto(path: String?, modifier: Modifier) {
    val bmp: Bitmap? = remember(path, path?.let { File(it).lastModified() }) { path?.let { BitmapFactory.decodeFile(it) } }
    Box(modifier, contentAlignment = Alignment.Center) {
        if (bmp != null) Image(bmp.asImageBitmap(), null, contentScale = ContentScale.Fit, modifier = Modifier.fillMaxSize().padding(8.dp))
        else Icon(painterResource(R.drawable.ic_car_silhouette), null, tint = Color(0x66FFFFFF), modifier = Modifier.size(width = 180.dp, height = 82.dp))
    }
}

/** Türk tipi plaka (Compose). */
@Composable
fun PlateChip(text: String) {
    Row(
        Modifier.clip(RoundedCornerShape(5.dp)).background(Color.White).border(2.dp, Color.Black, RoundedCornerShape(5.dp)),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.background(Color(0xFF003399)).padding(horizontal = 5.dp, vertical = 8.dp)) {
            Text("TR", color = Color.White, fontSize = 9.sp, fontWeight = FontWeight.Bold)
        }
        Text(
            text.uppercase(java.util.Locale.ROOT), color = Color.Black, fontSize = 17.sp, fontWeight = FontWeight.Bold,
            letterSpacing = 1.sp, modifier = Modifier.padding(horizontal = 12.dp, vertical = 4.dp),
        )
    }
}

// ───────────────────────────── Araç düzenleme ─────────────────────────────

@Composable
fun CarEditor(initial: CarProfile, canDelete: Boolean, onSave: (CarProfile) -> Unit, onDelete: () -> Unit, onBack: () -> Unit) {
    val ctx = LocalContext.current
    val scope = rememberCoroutineScope()
    var car by remember { mutableStateOf(initial) }
    var cutting by remember { mutableStateOf(false) }
    var cutFailed by remember { mutableStateOf(false) }
    var pickBt by remember { mutableStateOf<String?>(null) } // "car" ya da "obd"
    val accent = LocalAccent.current

    val photoPicker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) {
            cutting = true; cutFailed = false
            scope.launch {
                Cutout.fromUri(ctx, uri)?.let { r ->
                    val f = GarageStore.photoFile(ctx, car.id)
                    Cutout.savePng(r.bitmap, f)
                    car = car.copy(photoPath = f.path)
                    cutFailed = !r.cutOut
                }
                cutting = false
            }
        }
    }
    val btPermission = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { ok ->
        if (!ok) pickBt = null
    }
    fun openBt(kind: String) {
        if (Build.VERSION.SDK_INT >= 31 &&
            ContextCompat.checkSelfPermission(ctx, Manifest.permission.BLUETOOTH_CONNECT) != PackageManager.PERMISSION_GRANTED
        ) btPermission.launch(Manifest.permission.BLUETOOTH_CONNECT)
        pickBt = kind
    }

    val insets = WindowInsets.safeDrawing.asPaddingValues()
    Column(Modifier.fillMaxSize().background(K.bg).padding(top = insets.calculateTopPadding()).imePadding()) {
        Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            RoundIcon(R.drawable.ic_back, stringResource(R.string.back), onBack)
            Spacer(Modifier.width(12.dp))
            Text(stringResource(R.string.garage_edit_title), fontSize = 20.sp, fontWeight = FontWeight.SemiBold, color = K.text, modifier = Modifier.weight(1f))
            if (canDelete) TextButton(onClick = onDelete) { Text(stringResource(R.string.delete), color = K.muted) }
            Text(
                stringResource(R.string.save), color = K.onAccent, fontWeight = FontWeight.SemiBold,
                modifier = Modifier.clip(RoundedCornerShape(14.dp)).background(accent)
                    .clickable { onSave(car.copy(name = car.name.ifBlank { "Aracım" })) }.padding(horizontal = 18.dp, vertical = 10.dp),
            )
        }
        Column(
            Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            // Fotoğraf
            Box(
                Modifier.fillMaxWidth().aspectRatio(16f / 9f).clip(RoundedCornerShape(26.dp))
                    .background(Brush.linearGradient(listOf(Color(0xFF1B2A4A), Color(0xFF070A12))))
                    .clickable { photoPicker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) },
                contentAlignment = Alignment.Center,
            ) {
                if (cutting) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        CircularProgressIndicator(color = accent)
                        Spacer(Modifier.height(10.dp))
                        Text(stringResource(R.string.garage_cutting), color = Color.White, fontSize = 14.sp)
                    }
                } else {
                    CarPhoto(car.photoPath, Modifier.fillMaxSize())
                    Text(
                        stringResource(if (car.photoPath == null) R.string.garage_photo_add else R.string.garage_photo_change),
                        color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.SemiBold,
                        modifier = Modifier.align(Alignment.BottomCenter).padding(12.dp).clip(RoundedCornerShape(12.dp))
                            .background(Color(0x99000000)).padding(horizontal = 14.dp, vertical = 7.dp),
                    )
                }
            }
            Text(
                stringResource(if (cutFailed) R.string.garage_cut_failed else R.string.garage_photo_help),
                color = K.muted, fontSize = 13.sp, lineHeight = 18.sp,
            )

            KCard {
                SectionLabel(stringResource(R.string.garage_info))
                Spacer(Modifier.height(12.dp))
                Field(stringResource(R.string.garage_name), car.name) { car = car.copy(name = it.take(24)) }
                Spacer(Modifier.height(10.dp))
                Field(stringResource(R.string.garage_plate), car.plate, "34 KKP 34") { car = car.copy(plate = it.uppercase(java.util.Locale.ROOT).take(12)) }
            }

            KCard {
                SectionLabel(stringResource(R.string.garage_connection))
                Spacer(Modifier.height(8.dp))
                PickRow(stringResource(R.string.garage_car_bt), car.carBtName ?: stringResource(R.string.value_not_set)) { openBt("car") }
                Text(stringResource(R.string.garage_car_bt_help), color = K.faint, fontSize = 12.sp, lineHeight = 17.sp)
                Spacer(Modifier.height(8.dp))
                PickRow(stringResource(R.string.obd_title), car.obdName ?: stringResource(R.string.value_not_set)) { openBt("obd") }
                Spacer(Modifier.height(6.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text(stringResource(R.string.garage_auto_park), color = K.text, fontSize = 15.sp)
                        Text(stringResource(R.string.garage_auto_park_help), color = K.muted, fontSize = 12.sp, lineHeight = 17.sp)
                    }
                    Switch(
                        checked = car.autoPark, onCheckedChange = { car = car.copy(autoPark = it) },
                        colors = SwitchDefaults.colors(checkedTrackColor = accent, checkedThumbColor = K.onAccent),
                    )
                }
            }

            SoundCard(R.string.garage_start_sound, R.string.garage_start_sound_help, car.startSound) { car = car.copy(startSound = it) }
            SoundCard(R.string.garage_stop_sound, R.string.garage_stop_sound_help, car.stopSound) { car = car.copy(stopSound = it) }
            Spacer(Modifier.height(insets.calculateBottomPadding() + 24.dp))
        }
    }

    pickBt?.let { kind ->
        ObdPickerDialog(
            connectedName = if (kind == "car") car.carBtName else car.obdName,
            title = stringResource(if (kind == "car") R.string.garage_car_bt else R.string.obd_title),
            help = stringResource(if (kind == "car") R.string.garage_car_bt_pick_help else R.string.obd_help),
            onPick = { d ->
                car = if (kind == "car") car.copy(carBtAddress = d.address, carBtName = d.name) else car.copy(obdAddress = d.address, obdName = d.name)
                pickBt = null
            },
            onForget = {
                car = if (kind == "car") car.copy(carBtAddress = null, carBtName = null) else car.copy(obdAddress = null, obdName = null)
                pickBt = null
            },
            onDismiss = { pickBt = null },
        )
    }
}

@Composable
private fun Field(label: String, value: String, placeholder: String? = null, onChange: (String) -> Unit) {
    OutlinedTextField(
        value = value, onValueChange = onChange, label = { Text(label) }, singleLine = true,
        placeholder = placeholder?.let { { Text(it, color = K.faint) } },
        modifier = Modifier.fillMaxWidth(),
        colors = OutlinedTextFieldDefaults.colors(
            focusedBorderColor = LocalAccent.current, unfocusedBorderColor = K.outline, focusedLabelColor = LocalAccent.current,
            unfocusedLabelColor = K.muted, focusedTextColor = K.text, unfocusedTextColor = K.text, cursorColor = LocalAccent.current,
        ),
    )
}

@Composable
private fun PickRow(label: String, value: String, onClick: () -> Unit) {
    Row(
        Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).clickable(onClick = onClick).padding(vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(label, color = K.text, fontSize = 15.sp, modifier = Modifier.weight(1f))
        Text(value, color = K.muted, fontSize = 14.sp, maxLines = 1)
        Spacer(Modifier.width(6.dp))
        Icon(painterResource(R.drawable.ic_bluetooth), null, tint = LocalAccent.current, modifier = Modifier.size(16.dp))
    }
}

/** Ses seçimi: yok, hazır sesler, sesli karşılama (metin) ya da kendi ses dosyan. Her biri dinlenebilir. */
@Composable
private fun SoundCard(title: Int, help: Int, value: SoundChoice, onChange: (SoundChoice) -> Unit) {
    val ctx = LocalContext.current
    val scope = rememberCoroutineScope()
    val accent = LocalAccent.current
    var speech by remember { mutableStateOf((value as? SoundChoice.Speech)?.text ?: "") }
    val filePicker = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uri ->
        if (uri != null) scope.launch {
            val name = uri.lastPathSegment?.substringAfterLast('/') ?: "ses"
            SoundPlayer.importCustom(ctx, uri, name)?.let { onChange(it); SoundPlayer.play(ctx, it) }
        }
    }
    KCard {
        SectionLabel(stringResource(title))
        Text(stringResource(help), color = K.muted, fontSize = 12.sp, lineHeight = 17.sp, modifier = Modifier.padding(top = 4.dp, bottom = 8.dp))

        @Composable
        fun option(selected: Boolean, label: String, onPick: () -> Unit, preview: (() -> Unit)?) {
            Row(
                Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).clickable(onClick = onPick).padding(vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(
                    Modifier.size(20.dp).clip(CircleShape).border(2.dp, if (selected) accent else K.outline, CircleShape).padding(4.dp)
                        .clip(CircleShape).background(if (selected) accent else Color.Transparent),
                )
                Spacer(Modifier.width(12.dp))
                Text(label, color = K.text, fontSize = 15.sp, modifier = Modifier.weight(1f))
                if (preview != null) Icon(
                    painterResource(R.drawable.ic_play), stringResource(R.string.play), tint = accent,
                    modifier = Modifier.size(32.dp).clip(CircleShape).clickable(onClick = preview).padding(8.dp),
                )
            }
        }

        option(value == SoundChoice.None, stringResource(R.string.snd_none), { onChange(SoundChoice.None) }, null)
        BuiltinSound.entries.forEach { s ->
            val choice = SoundChoice.Builtin(s.id)
            option(value == choice, stringResource(s.labelRes), { onChange(choice); SoundPlayer.play(ctx, choice) }) { SoundPlayer.play(ctx, choice) }
        }
        val defaultGreeting = stringResource(R.string.snd_speech_default)
        option(value is SoundChoice.Speech, stringResource(R.string.snd_speech), { onChange(SoundChoice.Speech(speech)) }) {
            SoundPlayer.play(ctx, SoundChoice.Speech(speech.ifBlank { defaultGreeting }))
        }
        if (value is SoundChoice.Speech) {
            Field(stringResource(R.string.snd_speech_text), speech, stringResource(R.string.snd_speech_default)) {
                speech = it.take(80); onChange(SoundChoice.Speech(speech))
            }
        }
        option(
            value is SoundChoice.Custom,
            (value as? SoundChoice.Custom)?.name?.let { stringResource(R.string.snd_custom) + " · " + it } ?: stringResource(R.string.snd_custom),
            { filePicker.launch("audio/*") },
            (value as? SoundChoice.Custom)?.let { { SoundPlayer.play(ctx, it) } },
        )
    }
}
