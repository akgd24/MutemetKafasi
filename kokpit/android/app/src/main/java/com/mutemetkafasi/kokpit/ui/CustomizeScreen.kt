package com.mutemetkafasi.kokpit.ui

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mutemetkafasi.kokpit.R
import com.mutemetkafasi.kokpit.data.Accent
import com.mutemetkafasi.kokpit.data.Scene
import com.mutemetkafasi.kokpit.data.ThemeMode
import com.mutemetkafasi.kokpit.data.UserSettings

/** Kişiselleştirme ekranında yapılabilecek değişiklikler. */
class CustomizeActions(
    val onTheme: (ThemeMode) -> Unit,
    val onAccent: (Accent) -> Unit,
    val onScene: (Scene?) -> Unit,
    val onSceneBackground: (Boolean) -> Unit,
    val onSceneDim: (Float) -> Unit,
    val onImperial: (Boolean) -> Unit,
)

@Composable
fun CustomizeScreen(settings: UserSettings, actions: CustomizeActions, onBack: () -> Unit) {
    val insets = WindowInsets.safeDrawing.asPaddingValues()
    LazyColumn(
        Modifier.fillMaxSize().background(K.bg),
        contentPadding = PaddingValues(
            start = 16.dp, end = 16.dp,
            top = insets.calculateTopPadding() + 8.dp, bottom = insets.calculateBottomPadding() + 32.dp,
        ),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Row(Modifier.fillMaxWidth().padding(vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(
                    Modifier.size(44.dp).clip(CircleShape).background(K.surfaceHi).clickable(onClick = onBack),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        painterResource(R.drawable.ic_back), stringResource(R.string.back),
                        tint = K.text, modifier = Modifier.size(20.dp),
                    )
                }
                Spacer(Modifier.width(14.dp))
                Text(stringResource(R.string.customize_title), fontSize = 26.sp, fontWeight = FontWeight.SemiBold, color = K.text)
            }
        }

        // ── Görünüm ──
        item {
            KCard {
                SectionLabel(stringResource(R.string.theme_title))
                Spacer(Modifier.height(12.dp))
                Segmented(
                    options = listOf(
                        ThemeMode.AUTO to R.string.theme_auto,
                        ThemeMode.DAY to R.string.theme_day,
                        ThemeMode.NIGHT to R.string.theme_night,
                    ),
                    selected = settings.theme,
                    onSelect = actions.onTheme,
                )
                Spacer(Modifier.height(10.dp))
                Text(stringResource(R.string.theme_auto_help), fontSize = 13.sp, color = K.muted, lineHeight = 18.sp)
            }
        }

        // ── Vurgu rengi ──
        item {
            KCard {
                SectionLabel(stringResource(R.string.settings_accent))
                Spacer(Modifier.height(12.dp))
                Accent.entries.chunked(4).forEach { row ->
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        row.forEach { a ->
                            val selected = a == settings.accent
                            val c = if (K.palette.isNight) Color(a.colorInt) else Color(a.colorInt).forDay()
                            Column(
                                Modifier.weight(1f).clip(RoundedCornerShape(16.dp)).clickable { actions.onAccent(a) }
                                    .padding(vertical = 8.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                            ) {
                                Box(
                                    Modifier.size(44.dp).clip(CircleShape)
                                        .border(2.dp, if (selected) c else Color.Transparent, CircleShape)
                                        .padding(5.dp).clip(CircleShape).background(c),
                                )
                                Spacer(Modifier.height(6.dp))
                                Text(
                                    stringResource(a.labelRes), fontSize = 12.sp,
                                    color = if (selected) K.text else K.muted,
                                    fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Normal,
                                )
                            }
                        }
                    }
                }
            }
        }

        // ── Canlı sahne ──
        item {
            KCard {
                SectionLabel(stringResource(R.string.scene_title))
                Spacer(Modifier.height(4.dp))
                Text(stringResource(R.string.scene_help), fontSize = 13.sp, color = K.muted, lineHeight = 18.sp)
                Spacer(Modifier.height(14.dp))
                val tiles: List<Scene?> = listOf<Scene?>(null) + Scene.entries
                tiles.chunked(2).forEach { row ->
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.padding(bottom = 10.dp)) {
                        row.forEach { sc ->
                            SceneTile(sc, selected = settings.scene == sc?.name, Modifier.weight(1f)) { actions.onScene(sc) }
                        }
                        if (row.size == 1) Spacer(Modifier.weight(1f))
                    }
                }
            }
        }

        // ── Arka plan ──
        item {
            val enabled = settings.scene != null
            KCard {
                SectionLabel(stringResource(R.string.bg_title))
                Spacer(Modifier.height(10.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text(stringResource(R.string.bg_switch), fontSize = 16.sp, color = if (enabled) K.text else K.faint)
                        Text(
                            stringResource(if (enabled) R.string.bg_switch_help else R.string.bg_needs_scene),
                            fontSize = 13.sp, color = K.muted, lineHeight = 18.sp,
                        )
                    }
                    Spacer(Modifier.width(12.dp))
                    Switch(
                        checked = settings.sceneBackground && enabled,
                        onCheckedChange = actions.onSceneBackground,
                        enabled = enabled,
                        colors = SwitchDefaults.colors(
                            checkedTrackColor = LocalAccent.current, checkedThumbColor = K.onAccent,
                            uncheckedTrackColor = K.surfaceHi, uncheckedBorderColor = K.outline,
                        ),
                    )
                }
                if (enabled && settings.sceneBackground) {
                    Spacer(Modifier.height(14.dp))
                    // Sürüklerken anında, bırakınca kaydedilir.
                    var dim by remember(settings.sceneDim) { mutableFloatStateOf(settings.sceneDim) }
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(stringResource(R.string.bg_dim), fontSize = 14.sp, color = K.text, modifier = Modifier.weight(1f))
                        Text("%${(dim * 100).toInt()}", style = K.numeral, fontSize = 14.sp, letterSpacing = 0.sp, color = K.muted)
                    }
                    Slider(
                        value = dim, onValueChange = { dim = it }, onValueChangeFinished = { actions.onSceneDim(dim) },
                        valueRange = 0.2f..0.85f,
                        colors = SliderDefaults.colors(
                            thumbColor = LocalAccent.current, activeTrackColor = LocalAccent.current,
                            inactiveTrackColor = K.surfaceHi,
                        ),
                    )
                }
            }
        }

        // ── Birimler ──
        item {
            KCard {
                SectionLabel(stringResource(R.string.settings_units))
                Spacer(Modifier.height(12.dp))
                Segmented(
                    options = listOf(false to R.string.units_metric, true to R.string.units_imperial),
                    selected = settings.imperial,
                    onSelect = actions.onImperial,
                )
            }
        }

        // ── Kaynaklar ──
        item {
            Column(Modifier.padding(horizontal = 8.dp, vertical = 8.dp)) {
                Text(stringResource(R.string.scene_credits), style = K.label, color = K.faint)
                Spacer(Modifier.height(6.dp))
                Scene.entries.forEach { sc ->
                    Text(
                        "${stringResource(sc.labelRes)}: ${sc.author} · ${sc.license} · Wikimedia Commons",
                        fontSize = 11.sp, color = K.faint, lineHeight = 16.sp,
                    )
                }
            }
        }
    }
}

@Composable
private fun <T> Segmented(options: List<Pair<T, Int>>, selected: T, onSelect: (T) -> Unit) {
    Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(K.surfaceHi).padding(4.dp)) {
        options.forEach { (value, label) ->
            val on = value == selected
            Text(
                stringResource(label),
                textAlign = TextAlign.Center,
                fontWeight = if (on) FontWeight.SemiBold else FontWeight.Normal,
                fontSize = 14.sp,
                color = if (on) K.onAccent else K.muted,
                modifier = Modifier.weight(1f).clip(RoundedCornerShape(12.dp))
                    .background(if (on) LocalAccent.current else Color.Transparent)
                    .clickable { onSelect(value) }.padding(vertical = 10.dp),
            )
        }
    }
}

/**
 * Sahne kutucuğu. Seçili olan canlı oynar; diğerleri afiş karesini gösterir
 * (yedi videoyu aynı anda oynatmak pil ve bellek israfı olurdu).
 */
@Composable
private fun SceneTile(scene: Scene?, selected: Boolean, modifier: Modifier, onClick: () -> Unit) {
    val ctx = LocalContext.current
    val accent = LocalAccent.current
    val motion = rememberMotionEnabled()
    Column(modifier) {
        Box(
            Modifier.fillMaxWidth().aspectRatio(16f / 10f).clip(RoundedCornerShape(18.dp))
                .background(K.surfaceHi)
                .border(if (selected) 2.dp else 1.dp, if (selected) accent else K.outline, RoundedCornerShape(18.dp))
                .clickable(onClick = onClick),
        ) {
            if (scene == null) {
                Text(
                    stringResource(R.string.scene_none), color = K.muted, fontSize = 14.sp,
                    modifier = Modifier.align(Alignment.Center),
                )
            } else {
                Image(
                    painterResource(scene.posterRes), null, contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize(),
                )
                if (selected) VideoLoop(scene.uri(ctx), Modifier.fillMaxSize(), playing = motion)
                Box(
                    Modifier.fillMaxWidth().height(40.dp).align(Alignment.BottomCenter)
                        .background(Brush.verticalGradient(listOf(Color.Transparent, Color(0xB30A0C10)))),
                )
            }
            if (selected) {
                Box(
                    Modifier.align(Alignment.TopEnd).padding(8.dp).size(22.dp).clip(CircleShape).background(accent),
                    contentAlignment = Alignment.Center,
                ) { Text("✓", color = K.onAccent, fontSize = 13.sp, fontWeight = FontWeight.Bold) }
            }
        }
        Spacer(Modifier.height(6.dp))
        Text(
            scene?.let { stringResource(it.labelRes) } ?: stringResource(R.string.scene_none_label),
            fontSize = 13.sp, color = if (selected) K.text else K.muted,
            fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Normal,
        )
    }
}
