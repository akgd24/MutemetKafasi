package com.mutemetkafasi.kokpit.ui

import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.lifecycleScope
import com.mutemetkafasi.kokpit.R
import com.mutemetkafasi.kokpit.data.Navigator
import com.mutemetkafasi.kokpit.data.Place
import com.mutemetkafasi.kokpit.data.PlaceParser
import com.mutemetkafasi.kokpit.data.PlaceStore
import com.mutemetkafasi.kokpit.data.SettingsStore
import com.mutemetkafasi.kokpit.data.UserSettings
import kotlinx.coroutines.launch

/**
 * Kokpit'in navigasyon kapısı:
 * - Widget/kısayol dokunuşu → kayıtlı yere navigasyonu başlatır.
 * - Bir harita bağlantısı (geo:, google.navigation:) → kaydeder, seçili navigasyon uygulamasına aktarır.
 * - Haritalar'dan "Paylaş → Kokpit" → yeri gösterir: başlat, Ev/İş yap ya da kaydet.
 */
class NavActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val i = intent
        when (i?.action) {
            Navigator.ACTION_GO -> lifecycleScope.launch {
                PlaceStore.load(applicationContext)
                val slot = i.getStringExtra(Navigator.EXTRA_SLOT)
                val p = i.getStringExtra(Navigator.EXTRA_ID)?.let { PlaceStore.byId(it) }
                    ?: when (slot) {
                        "home" -> PlaceStore.places.value.firstOrNull { it.home }
                        "work" -> PlaceStore.places.value.firstOrNull { it.work }
                        else -> null
                    }
                if (p != null) Navigator.go(this@NavActivity, p) else openRoute(this@NavActivity, slot)
                finish()
            }
            Intent.ACTION_VIEW -> {
                val p = i.dataString?.let { PlaceParser.fromUri(it) }
                if (p == null) { finish(); return }
                lifecycleScope.launch { Navigator.go(this@NavActivity, p); finish() }
            }
            Intent.ACTION_SEND -> {
                val p = PlaceParser.fromShare(i.getStringExtra(Intent.EXTRA_TEXT).orEmpty(), i.getStringExtra(Intent.EXTRA_SUBJECT))
                if (p == null) {
                    Toast.makeText(this, R.string.nav_share_unknown, Toast.LENGTH_LONG).show()
                    finish(); return
                }
                setContent { ShareSheet(p) }
            }
            else -> finish()
        }
    }

    @Composable
    private fun ShareSheet(p: Place) {
        val app = applicationContext
        val settings by remember { SettingsStore(app).settings }.collectAsState(UserSettings())
        fun act(block: suspend () -> Unit) = lifecycleScope.launch { block(); finish() }
        KokpitTheme(Color(settings.accent.colorInt), night = true) {
            Box(
                Modifier.fillMaxSize().background(Color.Black.copy(alpha = 0.5f)).clickable { finish() },
                contentAlignment = Alignment.BottomCenter,
            ) {
                Column(
                    Modifier.fillMaxWidth().clip(RoundedCornerShape(topStart = 30.dp, topEnd = 30.dp)).background(K.surface)
                        .clickable(enabled = false) {}
                        .padding(start = 20.dp, end = 20.dp, top = 22.dp)
                        .padding(bottom = WindowInsets.navigationBars.asPaddingValues().calculateBottomPadding() + 18.dp),
                ) {
                    SectionLabel(stringResource(R.string.nav_share_title))
                    Spacer(Modifier.height(14.dp))
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        PlaceIcon(R.drawable.ic_pin)
                        Spacer(Modifier.width(14.dp))
                        Column(Modifier.weight(1f)) {
                            Text(p.name.ifBlank { stringResource(R.string.nav_unnamed) }, color = K.text, fontSize = 18.sp, fontWeight = FontWeight.SemiBold, maxLines = 2)
                            val sub = p.address.ifBlank { if (p.hasCoords) "%.5f, %.5f".format(p.lat, p.lon) else p.url.orEmpty() }
                            if (sub.isNotBlank()) Text(sub, color = K.muted, fontSize = 13.sp, maxLines = 2)
                        }
                    }
                    Spacer(Modifier.height(20.dp))
                    PrimaryButton(stringResource(R.string.nav_start), R.drawable.ic_navigate) { act { Navigator.go(app, p) } }
                    Spacer(Modifier.height(10.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        SecondaryButton(stringResource(R.string.nav_set_home), R.drawable.ic_home, Modifier.weight(1f)) {
                            act { PlaceStore.setHome(app, PlaceStore.upsert(app, p).id); toast(R.string.nav_saved_home) }
                        }
                        SecondaryButton(stringResource(R.string.nav_set_work), R.drawable.ic_car, Modifier.weight(1f)) {
                            act { PlaceStore.setWork(app, PlaceStore.upsert(app, p).id); toast(R.string.nav_saved_work) }
                        }
                        SecondaryButton(stringResource(R.string.nav_save), R.drawable.ic_plus, Modifier.weight(1f)) {
                            act { PlaceStore.add(app, p); toast(R.string.nav_saved) }
                        }
                    }
                }
            }
        }
    }

    private fun toast(res: Int) = Toast.makeText(applicationContext, res, Toast.LENGTH_SHORT).show()

    companion object {
        /** Ev/İş henüz yoksa uygulamayı Rota sekmesinde açar. */
        fun openRoute(ctx: Context, slot: String? = null) {
            ctx.startActivity(
                Intent(ctx, MainActivity::class.java).putExtra(MainActivity.EXTRA_TAB, Tab.ROUTE.name)
                    .putExtra(MainActivity.EXTRA_SLOT, slot)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP),
            )
        }
    }
}

@Composable
fun PlaceIcon(icon: Int, tint: Color = LocalAccent.current, size: Int = 46) {
    Box(
        Modifier.size(size.dp).clip(RoundedCornerShape((size * 0.3f).dp)).background(tint.copy(alpha = 0.14f)),
        contentAlignment = Alignment.Center,
    ) { Icon(painterResource(icon), null, tint = tint, modifier = Modifier.size((size * 0.48f).dp)) }
}
