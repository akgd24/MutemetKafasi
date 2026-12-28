package com.mutemetkafasi.kokpit.ui

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.widget.Toast
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mutemetkafasi.kokpit.R
import com.mutemetkafasi.kokpit.data.CarProfile
import com.mutemetkafasi.kokpit.data.Locator
import com.mutemetkafasi.kokpit.data.NavApp
import com.mutemetkafasi.kokpit.data.Navigator
import com.mutemetkafasi.kokpit.data.ParkSpot
import com.mutemetkafasi.kokpit.data.Place
import com.mutemetkafasi.kokpit.data.PlaceSource
import com.mutemetkafasi.kokpit.data.PlaceStore
import com.mutemetkafasi.kokpit.widget.NavWidgetReceiver
import kotlinx.coroutines.launch

/** Rota sekmesi: nereye, ev/iş, navigasyon geçmişi, gidilen yerler ve park yeri. */
fun LazyListScope.routeTab(
    places: List<Place>,
    navApp: NavApp,
    installedApps: List<NavApp>,
    focusSearch: Boolean,
    parkSpot: ParkSpot?,
    car: CarProfile?,
    hasLocation: Boolean,
    askLocation: () -> Unit,
    onNavApp: (NavApp) -> Unit,
) {
    item { TabTitle(R.string.tab_route, R.string.route_subtitle) }
    item { SearchCard(navApp, installedApps, focusSearch, onNavApp) }
    item { HomeWork(places) }
    val navs = places.filter { it.navCount > 0 || it.favorite }.filterNot { it.home || it.work }
    val visits = places.filter { it.source == PlaceSource.VISIT && it.navCount == 0 && !it.pinned }
    item { Spacer(Modifier.height(2.dp)); SectionLabel(stringResource(R.string.route_navs)) }
    if (navs.isEmpty()) item { Hint(stringResource(R.string.route_navs_empty)) }
    navs.take(25).forEach { p -> item(key = "n" + p.id) { PlaceRow(p) } }
    if (visits.isNotEmpty()) {
        item { Spacer(Modifier.height(2.dp)); SectionLabel(stringResource(R.string.route_visits)) }
        visits.take(15).forEach { p -> item(key = "v" + p.id) { PlaceRow(p) } }
    }
    item { WidgetPromo() }
    item { Hint(stringResource(R.string.route_share_help)) }
    parkItems(parkSpot, car, hasLocation, askLocation)
}

@Composable
private fun Hint(text: String) =
    Text(text, color = K.faint, fontSize = 12.sp, lineHeight = 17.sp, modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp))

@Composable
private fun SearchCard(navApp: NavApp, installed: List<NavApp>, focus: Boolean, onNavApp: (NavApp) -> Unit) {
    val ctx = LocalContext.current
    val scope = rememberCoroutineScope()
    val focusManager = LocalFocusManager.current
    val requester = remember { FocusRequester() }
    var text by remember { mutableStateOf("") }
    var results by remember { mutableStateOf<List<Place>?>(null) }
    var busy by remember { mutableStateOf(false) }
    LaunchedEffect(focus) { if (focus) runCatching { requester.requestFocus() } }

    fun search() {
        if (text.isBlank()) return
        focusManager.clearFocus()
        busy = true
        scope.launch {
            val near = if (Locator.hasPermission(ctx)) Locator.locate(ctx) else null
            results = Locator.search(ctx, text.trim(), near).ifEmpty {
                // Bulunamazsa yazılanı doğrudan navigasyon uygulamasına arama olarak ver.
                listOf(Place(name = text.trim(), query = text.trim(), source = PlaceSource.SEARCH))
            }
            busy = false
        }
    }

    KCard {
        SectionLabel(stringResource(R.string.route_where))
        Spacer(Modifier.height(12.dp))
        OutlinedTextField(
            value = text, onValueChange = { text = it; if (it.isBlank()) results = null },
            placeholder = { Text(stringResource(R.string.route_search_hint), color = K.faint) },
            leadingIcon = { Icon(painterResource(R.drawable.ic_navigate), null, tint = LocalAccent.current, modifier = Modifier.size(20.dp)) },
            trailingIcon = {
                if (busy) CircularProgressIndicator(Modifier.size(20.dp), strokeWidth = 2.dp, color = LocalAccent.current)
                else if (text.isNotEmpty()) Icon(
                    painterResource(R.drawable.ic_close), stringResource(R.string.close), tint = K.muted,
                    modifier = Modifier.size(20.dp).clickable { text = ""; results = null },
                )
            },
            singleLine = true,
            shape = RoundedCornerShape(18.dp),
            keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
            keyboardActions = KeyboardActions(onSearch = { search() }),
            colors = OutlinedTextFieldDefaults.colors(
                focusedTextColor = K.text, unfocusedTextColor = K.text, focusedBorderColor = LocalAccent.current,
                unfocusedBorderColor = K.outline, cursorColor = LocalAccent.current,
                focusedContainerColor = K.surfaceHi, unfocusedContainerColor = K.surfaceHi,
            ),
            modifier = Modifier.fillMaxWidth().focusRequester(requester),
        )
        results?.let { list ->
            Spacer(Modifier.height(10.dp))
            list.forEach { p ->
                Row(
                    Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).clickable {
                        scope.launch { Navigator.go(ctx, p); text = ""; results = null }
                    }.padding(vertical = 10.dp, horizontal = 4.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Icon(painterResource(R.drawable.ic_pin), null, tint = K.muted, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Text(p.name, color = K.text, fontSize = 15.sp, maxLines = 1)
                        if (p.address.isNotBlank() && p.address != p.name) Text(p.address, color = K.muted, fontSize = 12.sp, maxLines = 1)
                    }
                    Icon(painterResource(R.drawable.ic_navigate), null, tint = LocalAccent.current, modifier = Modifier.size(18.dp))
                }
            }
        }
        Spacer(Modifier.height(14.dp))
        Text(stringResource(R.string.route_app), color = K.muted, fontSize = 12.sp)
        Spacer(Modifier.height(8.dp))
        Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            (listOf(NavApp.AUTO) + installed + NavApp.ASK).forEach { a ->
                val on = a == navApp
                Text(
                    stringResource(a.labelRes()), fontSize = 13.sp,
                    color = if (on) K.onAccent else K.text, fontWeight = if (on) FontWeight.SemiBold else FontWeight.Normal,
                    modifier = Modifier.clip(RoundedCornerShape(16.dp))
                        .background(if (on) LocalAccent.current else K.surfaceHi)
                        .clickable { onNavApp(a) }.padding(horizontal = 14.dp, vertical = 8.dp),
                )
            }
        }
    }
}

fun NavApp.labelRes() = when (this) {
    NavApp.AUTO -> R.string.nav_app_auto
    NavApp.GOOGLE -> R.string.nav_app_google
    NavApp.YANDEX -> R.string.nav_app_yandex
    NavApp.WAZE -> R.string.nav_app_waze
    NavApp.ASK -> R.string.nav_app_ask
}

@Composable
private fun HomeWork(places: List<Place>) {
    val home = places.firstOrNull { it.home }
    val work = places.firstOrNull { it.work }
    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        QuickTile(R.drawable.ic_home, R.string.nav_home, home, Modifier.weight(1f))
        QuickTile(R.drawable.ic_car, R.string.nav_work, work, Modifier.weight(1f))
    }
}

@Composable
private fun QuickTile(icon: Int, label: Int, p: Place?, modifier: Modifier) {
    val ctx = LocalContext.current
    val scope = rememberCoroutineScope()
    val accent = LocalAccent.current
    val unset = stringResource(R.string.nav_slot_help)
    Column(
        modifier.clip(RoundedCornerShape(26.dp))
            .background(Brush.linearGradient(listOf(accent.copy(alpha = if (p != null) 0.20f else 0.06f), K.surface)))
            .border(1.dp, if (p != null) accent.copy(alpha = 0.35f) else K.outline, RoundedCornerShape(26.dp))
            .clickable {
                if (p != null) scope.launch { Navigator.go(ctx, p) }
                else Toast.makeText(ctx, unset, Toast.LENGTH_LONG).show()
            }
            .padding(16.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            PlaceIcon(icon, size = 40)
            Spacer(Modifier.weight(1f))
            if (p != null) Icon(painterResource(R.drawable.ic_navigate), null, tint = accent, modifier = Modifier.size(20.dp))
        }
        Spacer(Modifier.height(12.dp))
        Text(stringResource(label), color = K.text, fontSize = 17.sp, fontWeight = FontWeight.SemiBold)
        Text(p?.name ?: stringResource(R.string.nav_slot_empty), color = K.muted, fontSize = 13.sp, maxLines = 1)
    }
}

@Composable
private fun PlaceRow(p: Place) {
    val ctx = LocalContext.current
    val scope = rememberCoroutineScope()
    var menu by remember { mutableStateOf(false) }
    Box {
        Row(
            Modifier.fillMaxWidth().clip(RoundedCornerShape(22.dp)).background(K.surface)
                .border(1.dp, K.outline, RoundedCornerShape(22.dp))
                .combinedClickable(onClick = { scope.launch { Navigator.go(ctx, p) } }, onLongClick = { menu = true })
                .padding(14.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            PlaceIcon(
                when { p.favorite -> R.drawable.ic_flag; p.source == PlaceSource.VISIT -> R.drawable.ic_pin; else -> R.drawable.ic_route },
                tint = if (p.source == PlaceSource.VISIT && p.navCount == 0) K.muted else LocalAccent.current, size = 42,
            )
            Spacer(Modifier.width(14.dp))
            Column(Modifier.weight(1f)) {
                Text(p.name, color = K.text, fontSize = 15.sp, fontWeight = FontWeight.Medium, maxLines = 1)
                Text(placeMeta(p), color = K.muted, fontSize = 12.sp, maxLines = 1)
            }
            Icon(
                painterResource(R.drawable.ic_more), stringResource(R.string.route_more), tint = K.faint,
                modifier = Modifier.size(34.dp).clip(RoundedCornerShape(17.dp)).clickable { menu = true }.padding(8.dp),
            )
        }
        DropdownMenu(expanded = menu, onDismissRequest = { menu = false }) {
            DropdownMenuItem(text = { Text(stringResource(R.string.nav_start)) }, onClick = { menu = false; scope.launch { Navigator.go(ctx, p) } })
            DropdownMenuItem(text = { Text(stringResource(R.string.nav_set_home)) }, onClick = { menu = false; scope.launch { PlaceStore.setHome(ctx, p.id) } })
            DropdownMenuItem(text = { Text(stringResource(R.string.nav_set_work)) }, onClick = { menu = false; scope.launch { PlaceStore.setWork(ctx, p.id) } })
            DropdownMenuItem(
                text = { Text(stringResource(if (p.favorite) R.string.nav_unfavorite else R.string.nav_favorite)) },
                onClick = { menu = false; scope.launch { PlaceStore.toggleFavorite(ctx, p.id) } },
            )
            DropdownMenuItem(text = { Text(stringResource(R.string.delete)) }, onClick = { menu = false; scope.launch { PlaceStore.delete(ctx, p.id) } })
        }
    }
}

@Composable
private fun placeMeta(p: Place): String {
    val parts = mutableListOf<String>()
    if (p.address.isNotBlank() && p.address != p.name) parts += p.address
    if (p.navCount > 0) parts += stringResource(R.string.route_nav_count, p.navCount)
    if (p.visitCount > 0) parts += stringResource(R.string.route_visit_count, p.visitCount)
    if (p.lastAt > 0) parts += agoText(p.lastAt)
    return parts.joinToString(" · ")
}

@Composable
private fun agoText(t: Long): String {
    val min = ((System.currentTimeMillis() - t) / 60_000).coerceAtLeast(0)
    return when {
        min < 1 -> stringResource(R.string.ago_now)
        min < 60 -> stringResource(R.string.ago_min, min)
        min < 60 * 24 -> stringResource(R.string.ago_hour, min / 60)
        else -> stringResource(R.string.ago_day, min / 1440)
    }
}

@Composable
private fun WidgetPromo() {
    val ctx = LocalContext.current
    val unsupported = stringResource(R.string.car_pin_unsupported)
    val accent = LocalAccent.current
    Row(
        Modifier.fillMaxWidth().clip(RoundedCornerShape(24.dp))
            .background(Brush.horizontalGradient(listOf(accent.copy(alpha = 0.16f), Color.Transparent)))
            .border(1.dp, accent.copy(alpha = 0.3f), RoundedCornerShape(24.dp))
            .clickable {
                val mgr = AppWidgetManager.getInstance(ctx)
                if (!mgr.isRequestPinAppWidgetSupported ||
                    !mgr.requestPinAppWidget(ComponentName(ctx, NavWidgetReceiver::class.java), null, null)
                ) Toast.makeText(ctx, unsupported, Toast.LENGTH_LONG).show()
            }
            .padding(16.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        PlaceIcon(R.drawable.ic_widgets, size = 42)
        Spacer(Modifier.width(14.dp))
        Column(Modifier.weight(1f)) {
            Text(stringResource(R.string.route_widget_title), color = K.text, fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
            Text(stringResource(R.string.route_widget_body), color = K.muted, fontSize = 12.sp, lineHeight = 16.sp)
        }
        Text("+", color = accent, fontSize = 24.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(start = 8.dp))
    }
}
