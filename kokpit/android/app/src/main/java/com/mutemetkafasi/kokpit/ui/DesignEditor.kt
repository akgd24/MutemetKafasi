package com.mutemetkafasi.kokpit.ui

import android.graphics.Bitmap
import android.graphics.ImageDecoder
import android.net.Uri
import android.os.Build
import android.provider.MediaStore
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectTransformGestures
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.material3.DatePicker
import androidx.compose.material3.DatePickerDialog
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberDatePickerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mutemetkafasi.kokpit.R
import com.mutemetkafasi.kokpit.data.CarProfile
import com.mutemetkafasi.kokpit.data.ElementType
import com.mutemetkafasi.kokpit.data.FONT_COUNT
import com.mutemetkafasi.kokpit.data.Gradients
import com.mutemetkafasi.kokpit.data.Scene
import com.mutemetkafasi.kokpit.data.WElement
import com.mutemetkafasi.kokpit.data.WeatherSnapshot
import com.mutemetkafasi.kokpit.data.WidgetDesign
import com.mutemetkafasi.kokpit.design.RenderData
import com.mutemetkafasi.kokpit.design.WidgetRenderer
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneOffset

/** Seçilebilir öğe renkleri. */
private val ElementColors = listOf(
    0xFFFFFFFF, 0xFF0A0C10, 0xFFFFB547, 0xFFFFD27A, 0xFF3EE0A1, 0xFF6CC6FF,
    0xFFFF6B8B, 0xFFB79CFF, 0xFFC6F432, 0xFFFF8A5B, 0xFFC9D0DA, 0xFFE53935,
).map { it.toInt() }

/** Sticker olarak kullanılabilecek sistem emojileri. */
private val Stickers = listOf(
    "🚗", "🏎️", "🚙", "🏍️", "⛽", "🛣️", "🗺️", "🏁", "⭐", "✨", "🔥", "❤️", "💞", "🎉", "🎄", "🎁",
    "🎈", "🎂", "🌙", "☀️", "⛅", "🌧️", "❄️", "🌊", "🏖️", "🏔️", "🌸", "🍂", "🐶", "🐱", "🇹🇷", "⚽",
)

private val TextTypes = setOf(
    ElementType.TEXT, ElementType.CLOCK, ElementType.DATE, ElementType.LOCATION,
    ElementType.WEATHER, ElementType.COUNTDOWN,
)

fun ElementType.labelRes(): Int = when (this) {
    ElementType.VEHICLE -> R.string.el_vehicle
    ElementType.PLATE -> R.string.el_plate
    ElementType.TEXT -> R.string.el_text
    ElementType.CLOCK -> R.string.el_clock
    ElementType.DATE -> R.string.el_date
    ElementType.LOCATION -> R.string.el_location
    ElementType.WEATHER -> R.string.el_weather
    ElementType.COUNTDOWN -> R.string.el_countdown
    ElementType.STICKER -> R.string.el_sticker
}

fun ElementType.iconRes(): Int = when (this) {
    ElementType.VEHICLE -> R.drawable.ic_car
    ElementType.PLATE -> R.drawable.ic_plate
    ElementType.TEXT -> R.drawable.ic_text
    ElementType.CLOCK -> R.drawable.ic_clock
    ElementType.DATE -> R.drawable.ic_calendar
    ElementType.LOCATION -> R.drawable.ic_route
    ElementType.WEATHER -> R.drawable.ic_partly
    ElementType.COUNTDOWN -> R.drawable.ic_hourglass
    ElementType.STICKER -> R.drawable.ic_sticker
}

private fun defaultElement(t: ElementType): WElement = when (t) {
    ElementType.VEHICLE -> WElement(type = t, y = 0.6f, size = 0.32f)
    ElementType.PLATE -> WElement(type = t, y = 0.85f, size = 0.09f)
    ElementType.TEXT -> WElement(type = t, size = 0.07f, text = "Kokpit")
    ElementType.CLOCK -> WElement(type = t, y = 0.3f, size = 0.14f, font = 2)
    ElementType.DATE -> WElement(type = t, y = 0.42f, size = 0.05f)
    ElementType.LOCATION -> WElement(type = t, y = 0.15f, size = 0.05f)
    ElementType.WEATHER -> WElement(type = t, size = 0.1f)
    ElementType.COUNTDOWN -> WElement(type = t, size = 0.2f, targetDay = LocalDate.now().plusDays(30).toEpochDay())
    ElementType.STICKER -> WElement(type = t, x = 0.8f, y = 0.2f, size = 0.12f, text = "⭐")
}

/** Kare önizleme: dokununca öğe seçilir, sürükleyince taşınır, iki parmakla büyütülür. */
@Composable
fun DesignCanvas(
    design: WidgetDesign,
    data: RenderData,
    selectedId: String?,
    modifier: Modifier = Modifier,
    onSelect: (String?) -> Unit = {},
    onChange: (WElement) -> Unit = {},
) {
    val ctx = LocalContext.current
    val renderer = remember { WidgetRenderer(ctx) }
    val renderPx = 720
    val bmp = remember(design, data) { renderer.render(design, renderPx, data) }
    val bounds = remember(bmp) { renderer.bounds.toMap() }
    var viewSize by remember { mutableStateOf(IntSize.Zero) }
    val accent = LocalAccent.current
    val current by rememberUpdatedState(design)
    val sel by rememberUpdatedState(selectedId)
    val bnds by rememberUpdatedState(bounds)

    fun hit(pos: Offset): String? {
        if (viewSize.width == 0) return null
        val k = renderPx.toFloat() / viewSize.width
        val p = Offset(pos.x * k, pos.y * k)
        // Üstteki öğe önce: listede sondan başa
        return current.elements.asReversed().firstOrNull { e ->
            bnds[e.id]?.let { r -> p.x in (r.left - 24)..(r.right + 24) && p.y in (r.top - 24)..(r.bottom + 24) } == true
        }?.id
    }

    Box(
        modifier.aspectRatio(1f).clip(RoundedCornerShape(26.dp)).onSizeChanged { viewSize = it }
            .pointerInput(Unit) { detectTapGestures { onSelect(hit(it)) } }
            .pointerInput(Unit) {
                detectTransformGestures { centroid, pan, zoom, _ ->
                    val id = sel ?: hit(centroid)?.also { onSelect(it) } ?: return@detectTransformGestures
                    val e = current.elements.firstOrNull { it.id == id } ?: return@detectTransformGestures
                    onChange(
                        e.copy(
                            x = (e.x + pan.x / viewSize.width).coerceIn(0f, 1f),
                            y = (e.y + pan.y / viewSize.height).coerceIn(0f, 1f),
                            size = (e.size * zoom).coerceIn(0.03f, 0.8f),
                        )
                    )
                }
            },
    ) {
        Image(bmp.asImageBitmap(), null, Modifier.fillMaxSize(), contentScale = ContentScale.FillBounds)
        val r = selectedId?.let { bounds[it] }
        if (r != null) {
            Canvas(Modifier.fillMaxSize()) {
                val k = size.width / renderPx
                val pad = 8.dp.toPx()
                drawRoundRect(
                    accent, Offset(r.left * k - pad, r.top * k - pad), Size(r.width() * k + pad * 2, r.height() * k + pad * 2),
                    androidx.compose.ui.geometry.CornerRadius(10.dp.toPx()),
                    style = Stroke(2.dp.toPx(), pathEffect = PathEffect.dashPathEffect(floatArrayOf(14f, 10f))),
                )
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DesignEditor(
    initial: WidgetDesign,
    isActive: Boolean,
    weather: WeatherSnapshot?,
    car: CarProfile?,
    onSave: (WidgetDesign, Boolean) -> Unit,
    onDelete: (() -> Unit)?,
    onBack: () -> Unit,
) {
    val ctx = LocalContext.current
    val scope = rememberCoroutineScope()
    var design by remember { mutableStateOf(initial) }
    var selected by remember { mutableStateOf<String?>(null) }
    var tab by remember { mutableStateOf(1) } // 0 öğe, 1 ekle, 2 arka plan
    var active by remember { mutableStateOf(isActive) }
    var datePickFor by remember { mutableStateOf<WElement?>(null) }
    val data = remember(weather, car) { RenderData(weather = weather, car = car) }
    val sel = design.elements.firstOrNull { it.id == selected }

    fun update(e: WElement) { design = design.copy(elements = design.elements.map { if (it.id == e.id) e else it }) }

    val photoPicker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) scope.launch {
            val f = File(File(ctx.filesDir, "designs").apply { mkdirs() }, "${design.id}-bg-${System.currentTimeMillis()}.jpg")
            if (copyScaled(ctx, uri, f)) {
                design.background.photoPath?.let { File(it).delete() }
                design = design.copy(background = design.background.copy(photoPath = f.path, scene = null))
            }
        }
    }

    val insets = WindowInsets.safeDrawing.asPaddingValues()
    Column(
        Modifier.fillMaxSize().background(K.bg).padding(top = insets.calculateTopPadding()).imePadding(),
    ) {
        // Üst çubuk
        Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            RoundIcon(R.drawable.ic_back, stringResource(R.string.back), onBack)
            Spacer(Modifier.width(12.dp))
            Text(design.name, fontSize = 20.sp, fontWeight = FontWeight.SemiBold, color = K.text, modifier = Modifier.weight(1f), maxLines = 1)
            if (onDelete != null) {
                TextButton(onClick = onDelete) { Text(stringResource(R.string.delete), color = K.muted) }
            }
            Text(
                stringResource(R.string.save), color = K.onAccent, fontWeight = FontWeight.SemiBold,
                modifier = Modifier.clip(RoundedCornerShape(14.dp)).background(LocalAccent.current)
                    .clickable { onSave(design, active) }.padding(horizontal = 18.dp, vertical = 10.dp),
            )
        }
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(horizontal = 16.dp)) {
            DesignCanvas(
                design, data, selected, Modifier.fillMaxWidth(),
                onSelect = { selected = it; if (it != null) tab = 0 },
                onChange = { update(it) },
            )
            Spacer(Modifier.height(10.dp))
            Text(stringResource(R.string.editor_hint), fontSize = 12.sp, color = K.faint)
            Spacer(Modifier.height(12.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(stringResource(R.string.editor_use_on_widget), color = K.text, fontSize = 15.sp, modifier = Modifier.weight(1f))
                Switch(
                    checked = active, onCheckedChange = { active = it },
                    colors = SwitchDefaults.colors(checkedTrackColor = LocalAccent.current, checkedThumbColor = K.onAccent),
                )
            }
            Spacer(Modifier.height(12.dp))
            EditorTabs(tab) { tab = it }
            Spacer(Modifier.height(14.dp))
            when (tab) {
                1 -> AddPanel { t ->
                    val e = defaultElement(t)
                    design = design.copy(elements = design.elements + e)
                    selected = e.id; tab = 0
                }
                2 -> BackgroundPanel(
                    design,
                    onChange = { design = design.copy(background = it) },
                    onPickPhoto = { photoPicker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) },
                )
                else -> if (sel == null) {
                    Text(stringResource(R.string.editor_select_hint), color = K.muted, fontSize = 14.sp)
                } else ElementPanel(
                    sel, car,
                    onChange = { update(it) },
                    onDelete = { design = design.copy(elements = design.elements - sel); selected = null },
                    onFront = { design = design.copy(elements = design.elements - sel + sel) },
                    onPickDate = { datePickFor = sel },
                )
            }
            Spacer(Modifier.height(insets.calculateBottomPadding() + 24.dp))
        }
    }

    datePickFor?.let { e ->
        val state = rememberDatePickerState(
            initialSelectedDateMillis = (e.targetDay ?: LocalDate.now().toEpochDay()) * 86_400_000L,
        )
        DatePickerDialog(
            onDismissRequest = { datePickFor = null },
            confirmButton = {
                TextButton(onClick = {
                    state.selectedDateMillis?.let { ms ->
                        val day = Instant.ofEpochMilli(ms).atZone(ZoneOffset.UTC).toLocalDate().toEpochDay()
                        update(e.copy(targetDay = day))
                    }
                    datePickFor = null
                }) { Text(stringResource(R.string.ok)) }
            },
            dismissButton = { TextButton(onClick = { datePickFor = null }) { Text(stringResource(R.string.cancel)) } },
        ) { DatePicker(state) }
    }
}

@Composable
private fun EditorTabs(tab: Int, onTab: (Int) -> Unit) {
    Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(K.surfaceHi).padding(4.dp)) {
        listOf(R.string.editor_tab_element, R.string.editor_tab_add, R.string.editor_tab_background).forEachIndexed { i, label ->
            val on = i == tab
            Text(
                stringResource(label), color = if (on) K.onAccent else K.muted, fontSize = 14.sp,
                fontWeight = if (on) FontWeight.SemiBold else FontWeight.Normal,
                textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                modifier = Modifier.weight(1f).clip(RoundedCornerShape(12.dp))
                    .background(if (on) LocalAccent.current else Color.Transparent)
                    .clickable { onTab(i) }.padding(vertical = 10.dp),
            )
        }
    }
}

@Composable
private fun AddPanel(onAdd: (ElementType) -> Unit) {
    ElementType.entries.chunked(3).forEach { row ->
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.padding(bottom = 10.dp)) {
            row.forEach { t ->
                Row(
                    Modifier.weight(1f).clip(RoundedCornerShape(14.dp)).background(K.surface)
                        .border(1.dp, K.outline, RoundedCornerShape(14.dp)).clickable { onAdd(t) }
                        .padding(horizontal = 12.dp, vertical = 14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Icon(painterResource(t.iconRes()), null, tint = LocalAccent.current, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(8.dp))
                    Text(stringResource(t.labelRes()), color = K.text, fontSize = 13.sp, maxLines = 1)
                }
            }
            repeat(3 - row.size) { Spacer(Modifier.weight(1f)) }
        }
    }
}

@Composable
private fun PanelLabel(res: Int) {
    Text(stringResource(res), color = K.muted, fontSize = 13.sp, modifier = Modifier.padding(top = 14.dp, bottom = 8.dp))
}

@Composable
private fun ElementPanel(
    e: WElement,
    car: CarProfile?,
    onChange: (WElement) -> Unit,
    onDelete: () -> Unit,
    onFront: () -> Unit,
    onPickDate: () -> Unit,
) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Icon(painterResource(e.type.iconRes()), null, tint = LocalAccent.current, modifier = Modifier.size(20.dp))
        Spacer(Modifier.width(8.dp))
        Text(stringResource(e.type.labelRes()), color = K.text, fontSize = 17.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
        TextButton(onClick = onFront) { Text(stringResource(R.string.editor_front), color = K.muted) }
        TextButton(onClick = onDelete) { Text(stringResource(R.string.delete), color = Color(0xFFFF5A5F)) }
    }

    if (e.type == ElementType.VEHICLE && car?.photoPath == null) {
        Text(stringResource(R.string.editor_vehicle_hint), color = K.muted, fontSize = 13.sp, lineHeight = 18.sp)
    }

    val textField: Int? = when (e.type) {
        ElementType.TEXT -> R.string.editor_text
        ElementType.PLATE -> R.string.editor_plate
        ElementType.COUNTDOWN -> R.string.editor_countdown_label
        else -> null
    }
    if (textField != null) {
        PanelLabel(textField)
        OutlinedTextField(
            value = e.text, onValueChange = { onChange(e.copy(text = it.take(40))) },
            singleLine = true, modifier = Modifier.fillMaxWidth(),
            placeholder = { if (e.type == ElementType.PLATE) Text(car?.plate?.ifBlank { null } ?: "34 KKP 34", color = K.faint) },
            colors = OutlinedTextFieldDefaults.colors(
                focusedBorderColor = LocalAccent.current, unfocusedBorderColor = K.outline,
                focusedTextColor = K.text, unfocusedTextColor = K.text, cursorColor = LocalAccent.current,
            ),
        )
    }

    if (e.type == ElementType.COUNTDOWN) {
        PanelLabel(R.string.editor_target_date)
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(
                e.targetDay?.let { LocalDate.ofEpochDay(it).toString() } ?: "—", color = K.text, fontSize = 16.sp,
                modifier = Modifier.clip(RoundedCornerShape(12.dp)).background(K.surfaceHi).clickable(onClick = onPickDate)
                    .padding(horizontal = 14.dp, vertical = 10.dp),
            )
            Spacer(Modifier.width(14.dp))
            Text(stringResource(R.string.editor_yearly), color = K.text, fontSize = 14.sp, modifier = Modifier.weight(1f))
            Switch(
                checked = e.yearly, onCheckedChange = { onChange(e.copy(yearly = it)) },
                colors = SwitchDefaults.colors(checkedTrackColor = LocalAccent.current, checkedThumbColor = K.onAccent),
            )
        }
    }

    if (e.type == ElementType.STICKER) {
        PanelLabel(R.string.el_sticker)
        Stickers.chunked(8).forEach { row ->
            Row(Modifier.fillMaxWidth()) {
                row.forEach { s ->
                    Text(
                        s, fontSize = 24.sp,
                        modifier = Modifier.weight(1f).clip(RoundedCornerShape(10.dp))
                            .background(if (s == e.text) K.surfaceHi else Color.Transparent)
                            .clickable { onChange(e.copy(text = s)) }.padding(vertical = 6.dp),
                        textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                    )
                }
            }
        }
    }

    PanelLabel(R.string.editor_size)
    Slider(
        value = e.size, onValueChange = { onChange(e.copy(size = it)) }, valueRange = 0.03f..0.6f,
        colors = SliderDefaults.colors(thumbColor = LocalAccent.current, activeTrackColor = LocalAccent.current, inactiveTrackColor = K.surfaceHi),
    )

    if (e.type in TextTypes) {
        PanelLabel(R.string.editor_font)
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            val fams = listOf(
                Triple(FontFamily.SansSerif, FontWeight.Black, FontStyle.Normal),
                Triple(FontFamily.Serif, FontWeight.Bold, FontStyle.Italic),
                Triple(FontFamily.Monospace, FontWeight.Bold, FontStyle.Normal),
                Triple(FontFamily.SansSerif, FontWeight.Thin, FontStyle.Normal),
            )
            repeat(FONT_COUNT) { i ->
                val on = e.font == i
                val (fam, w, st) = fams[i]
                Text(
                    "Aa 12", fontFamily = fam, fontWeight = w, fontStyle = st, fontSize = 17.sp,
                    color = if (on) K.onAccent else K.text,
                    textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                    modifier = Modifier.weight(1f).clip(RoundedCornerShape(12.dp))
                        .background(if (on) LocalAccent.current else K.surfaceHi)
                        .clickable { onChange(e.copy(font = i)) }.padding(vertical = 10.dp),
                )
            }
        }
    }

    if (e.type != ElementType.VEHICLE && e.type != ElementType.PLATE && e.type != ElementType.STICKER) {
        PanelLabel(R.string.editor_color)
        Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            ElementColors.forEach { c ->
                Box(
                    Modifier.size(36.dp).clip(CircleShape)
                        .border(2.dp, if (c == e.color) LocalAccent.current else K.outline, CircleShape)
                        .padding(4.dp).clip(CircleShape).background(Color(c))
                        .clickable { onChange(e.copy(color = c)) },
                )
            }
        }
    }
}

@Composable
private fun BackgroundPanel(design: WidgetDesign, onChange: (com.mutemetkafasi.kokpit.data.WBackground) -> Unit, onPickPhoto: () -> Unit) {
    val bg = design.background
    PanelLabel(R.string.editor_bg_gradient)
    Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        Gradients.forEachIndexed { i, (a, b) ->
            val on = bg.photoPath == null && bg.scene == null && bg.gradient == i
            Box(
                Modifier.size(52.dp).clip(RoundedCornerShape(14.dp))
                    .background(Brush.linearGradient(listOf(Color(a), Color(b))))
                    .border(if (on) 3.dp else 1.dp, if (on) LocalAccent.current else K.outline, RoundedCornerShape(14.dp))
                    .clickable { onChange(bg.copy(gradient = i, scene = null, photoPath = null)) },
            )
        }
    }
    PanelLabel(R.string.editor_bg_scene)
    Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        Scene.entries.forEach { s ->
            val on = bg.photoPath == null && bg.scene == s.name
            Image(
                painterResource(s.posterRes), stringResource(s.labelRes), contentScale = ContentScale.Crop,
                modifier = Modifier.size(width = 84.dp, height = 56.dp).clip(RoundedCornerShape(12.dp))
                    .border(if (on) 3.dp else 1.dp, if (on) LocalAccent.current else K.outline, RoundedCornerShape(12.dp))
                    .clickable { onChange(bg.copy(scene = s.name, photoPath = null)) },
            )
        }
    }
    Spacer(Modifier.height(14.dp))
    Row(
        Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(K.surface)
            .border(1.dp, if (bg.photoPath != null) LocalAccent.current else K.outline, RoundedCornerShape(14.dp))
            .clickable(onClick = onPickPhoto).padding(14.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(painterResource(R.drawable.ic_photo), null, tint = LocalAccent.current, modifier = Modifier.size(20.dp))
        Spacer(Modifier.width(10.dp))
        Text(stringResource(R.string.editor_bg_photo), color = K.text, fontSize = 15.sp)
    }
    if (bg.photoPath != null || bg.scene != null) {
        PanelLabel(R.string.bg_dim)
        Slider(
            value = bg.dim, onValueChange = { onChange(bg.copy(dim = it)) }, valueRange = 0f..0.8f,
            colors = SliderDefaults.colors(thumbColor = LocalAccent.current, activeTrackColor = LocalAccent.current, inactiveTrackColor = K.surfaceHi),
        )
    }
}

@Composable
fun RoundIcon(icon: Int, description: String?, onClick: () -> Unit) {
    Box(
        Modifier.size(44.dp).clip(CircleShape).background(K.surfaceHi).clickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { Icon(painterResource(icon), description, tint = K.text, modifier = Modifier.size(20.dp)) }
}

/** Seçilen görseli en fazla 1440 px olacak şekilde küçültüp JPEG olarak kopyalar. */
suspend fun copyScaled(context: android.content.Context, uri: Uri, out: File): Boolean = withContext(Dispatchers.IO) {
    runCatching {
        val bmp: Bitmap = if (Build.VERSION.SDK_INT >= 28) {
            ImageDecoder.decodeBitmap(ImageDecoder.createSource(context.contentResolver, uri)) { d, info, _ ->
                d.allocator = ImageDecoder.ALLOCATOR_SOFTWARE
                val l = maxOf(info.size.width, info.size.height)
                if (l > 1440) d.setTargetSampleSize(l / 1440 + 1)
            }
        } else @Suppress("DEPRECATION") MediaStore.Images.Media.getBitmap(context.contentResolver, uri)
        out.outputStream().use { bmp.compress(Bitmap.CompressFormat.JPEG, 88, it) }
        true
    }.getOrDefault(false)
}
