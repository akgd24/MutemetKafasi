package com.mutemetkafasi.kokpit.ui

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mutemetkafasi.kokpit.R
import com.mutemetkafasi.kokpit.data.CarProfile
import com.mutemetkafasi.kokpit.data.DesignStore
import com.mutemetkafasi.kokpit.data.WeatherSnapshot
import com.mutemetkafasi.kokpit.data.WidgetDesign
import com.mutemetkafasi.kokpit.design.RenderData
import com.mutemetkafasi.kokpit.design.TemplateGroup
import com.mutemetkafasi.kokpit.design.Templates
import com.mutemetkafasi.kokpit.design.WidgetRenderer

/** Küçük, durağan önizleme (liste ve galeri için). */
@Composable
fun DesignThumb(design: WidgetDesign, data: RenderData, modifier: Modifier = Modifier) {
    val ctx = LocalContext.current
    val bmp = remember(design, data) { WidgetRenderer(ctx).render(design, 360, data) }
    Image(
        bmp.asImageBitmap(), design.name, contentScale = ContentScale.Crop,
        modifier = modifier.aspectRatio(1f).clip(RoundedCornerShape(22.dp)),
    )
}

fun TemplateGroup.labelRes() = when (this) {
    TemplateGroup.VEHICLE -> R.string.tplg_vehicle
    TemplateGroup.CLOCK -> R.string.tplg_clock
    TemplateGroup.COUNTDOWN -> R.string.tplg_countdown
    TemplateGroup.HOLIDAY -> R.string.tplg_holiday
    TemplateGroup.PHOTO -> R.string.tplg_photo
}

/** "Widget" sekmesi: kendi tasarımların ve şablon galerisi. */
fun androidx.compose.foundation.lazy.LazyListScope.designsTab(
    state: DesignStore.State,
    weather: WeatherSnapshot?,
    car: CarProfile?,
    onOpen: (WidgetDesign) -> Unit,
    onNewFromTemplate: (WidgetDesign) -> Unit,
) {
    val data = RenderData(weather = weather, car = car)
    item { TabTitle(R.string.tab_widgets, R.string.widgets_subtitle) }
    if (state.designs.isNotEmpty()) {
        item { SectionLabel(stringResource(R.string.widgets_mine)) }
        state.designs.chunked(2).forEach { row ->
            item {
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    row.forEach { d ->
                        Column(Modifier.weight(1f).clickable { onOpen(d) }) {
                            Box {
                                DesignThumb(d, data, Modifier.fillMaxWidth())
                                if (d.id == state.active?.id) {
                                    Text(
                                        stringResource(R.string.widgets_on_widget), color = K.onAccent, fontSize = 11.sp,
                                        fontWeight = FontWeight.SemiBold,
                                        modifier = Modifier.padding(8.dp).clip(RoundedCornerShape(8.dp))
                                            .background(LocalAccent.current).padding(horizontal = 8.dp, vertical = 3.dp),
                                    )
                                }
                            }
                            Spacer(Modifier.height(6.dp))
                            Text(d.name, color = K.text, fontSize = 14.sp, maxLines = 1)
                        }
                    }
                    if (row.size == 1) Spacer(Modifier.weight(1f))
                }
            }
        }
    }
    item { Spacer(Modifier.height(6.dp)); SectionLabel(stringResource(R.string.widgets_templates)) }
    item { TemplateGallery(data, onNewFromTemplate) }
}

@Composable
private fun TemplateGallery(data: RenderData, onPick: (WidgetDesign) -> Unit) {
    var group by remember { mutableStateOf<TemplateGroup?>(null) }
    Column {
        Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            (listOf<TemplateGroup?>(null) + TemplateGroup.entries).forEach { g ->
                val on = g == group
                Text(
                    g?.let { stringResource(it.labelRes()) } ?: stringResource(R.string.tplg_all),
                    color = if (on) K.onAccent else K.muted, fontSize = 14.sp,
                    fontWeight = if (on) FontWeight.SemiBold else FontWeight.Normal,
                    modifier = Modifier.clip(RoundedCornerShape(12.dp))
                        .background(if (on) LocalAccent.current else K.surfaceHi)
                        .clickable { group = g }.padding(horizontal = 14.dp, vertical = 8.dp),
                )
            }
        }
        Spacer(Modifier.height(12.dp))
        val list = Templates.all.filter { group == null || it.group == group }
        // Şablonların önizlemesi bir kez üretilir; yeniden seçimde aynı tasarım kopyalanır.
        val built = remember { Templates.all.associateWith { it.build() } }
        list.chunked(2).forEach { row ->
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.padding(bottom = 12.dp)) {
                row.forEach { t ->
                    Column(Modifier.weight(1f).clickable { onPick(t.build()) }) {
                        DesignThumb(built.getValue(t), data, Modifier.fillMaxWidth())
                        Spacer(Modifier.height(6.dp))
                        Text(stringResource(t.nameRes), color = K.text, fontSize = 14.sp, maxLines = 1)
                    }
                }
                if (row.size == 1) Spacer(Modifier.weight(1f))
            }
        }
    }
}

/** Sekme başlığı: büyük başlık ve kısa açıklama. */
@Composable
fun TabTitle(title: Int, subtitle: Int) {
    Column(Modifier.padding(horizontal = 4.dp, vertical = 8.dp)) {
        Text(stringResource(title), fontSize = 28.sp, fontWeight = FontWeight.SemiBold, color = K.text)
        Text(stringResource(subtitle), fontSize = 14.sp, color = K.muted)
    }
}

/** Alt gezinme çubuğu. */
enum class Tab(val labelRes: Int, val iconRes: Int) {
    HOME(R.string.tab_home, R.drawable.ic_home),
    DRIVE(R.string.tab_drive, R.drawable.ic_gauge),
    WIDGETS(R.string.tab_widgets, R.drawable.ic_widgets),
    ROUTE(R.string.tab_route, R.drawable.ic_navigate),
    GARAGE(R.string.tab_garage, R.drawable.ic_garage),
}

@Composable
fun BottomBar(tab: Tab, bottomInset: androidx.compose.ui.unit.Dp, onTab: (Tab) -> Unit) {
    Row(
        Modifier.fillMaxWidth().background(K.surface).border(1.dp, K.outline)
            .padding(top = 8.dp, bottom = bottomInset + 8.dp),
    ) {
        Tab.entries.forEach { t ->
            val on = t == tab
            Column(
                Modifier.weight(1f).clickable { onTab(t) }.padding(vertical = 4.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Box(
                    Modifier.clip(RoundedCornerShape(14.dp))
                        .background(if (on) LocalAccent.current.copy(alpha = 0.16f) else Color.Transparent)
                        .padding(horizontal = 14.dp, vertical = 5.dp),
                ) {
                    Icon(painterResource(t.iconRes), null, tint = if (on) LocalAccent.current else K.muted, modifier = Modifier.size(22.dp))
                }
                Spacer(Modifier.height(4.dp))
                Text(stringResource(t.labelRes), fontSize = 12.sp, color = if (on) K.text else K.muted,
                    fontWeight = if (on) FontWeight.SemiBold else FontWeight.Normal)
            }
        }
    }
}
