// Kokpit Web'i (/kokpit/app) yalnızca site sahibine açan şifre kilidi.
// Netlify'ın sunucusunda çalışır: şifre bilinmeden sayfanın tek baytı bile gönderilmez.
// Şifre, Netlify panelinde ortam değişkeni olarak ayarlanır: KOKPIT_SIFRE (README'de anlatıldı).
// Değişken yoksa kilit kapalı kalır (hiç kimse giremez).

const COOKIE = 'kk_oturum';
const BASE = '/kokpit/app';
const YEAR = 60 * 60 * 24 * 365;

async function tokenFor(secret) {
  const data = new TextEncoder().encode('kokpit-web-v1:' + secret);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Uzunluğa ve içeriğe göre erken çıkmayan karşılaştırma
function same(a, b) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

function readCookie(req, name) {
  const raw = req.headers.get('cookie') || '';
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return '';
}

const PRIVATE = {
  'X-Robots-Tag': 'noindex, nofollow',
  'Cache-Control': 'private, no-store',
  'Referrer-Policy': 'no-referrer',
};

function page(title, body, status) {
  const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#0A0C10">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<title>${title}</title><style>
:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;min-height:100dvh;display:grid;place-items:center;background:radial-gradient(120% 80% at 50% 0%,#2a1d07 0%,#0A0C10 60%);color:#F2F4F7;font:16px/1.45 -apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,sans-serif;padding:24px}
form{width:min(360px,100%);background:#13161C;border:1px solid #262B35;border-radius:28px;padding:28px}
.k{font-size:12px;letter-spacing:3px;color:#FFB547;font-weight:600}h1{margin:6px 0 4px;font-size:26px}p{margin:0 0 20px;color:#8A93A3;font-size:14px}
input{width:100%;font:inherit;font-size:17px;color:#F2F4F7;background:#0A0C10;border:1px solid #262B35;border-radius:16px;padding:14px 16px;outline:none}
input:focus{border-color:#FFB547}button{margin-top:14px;width:100%;font:inherit;font-weight:700;font-size:16px;border:0;border-radius:18px;padding:15px;background:#FFB547;color:#0A0C10}
.e{color:#FF4D57;font-size:14px;margin:12px 0 0}</style></head><body>${body}</body></html>`;
  return new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', ...PRIVATE } });
}

function loginPage(error = false, status = 401) {
  return page('Kokpit · Giriş', `<form method="post" action="${BASE}/giris">
<div class="k">KOKPIT WEB</div><h1>Özel alan</h1><p>Bu sayfa yalnızca site sahibine açık.</p>
<input type="password" name="sifre" autocomplete="current-password" placeholder="Şifre" required autofocus>
${error ? '<div class="e">Şifre yanlış.</div>' : ''}<button>Giriş</button></form>`, status);
}

export default async function kilit(request, context) {
  const url = new URL(request.url);
  const secret = (globalThis.Netlify?.env?.get?.('KOKPIT_SIFRE') ?? globalThis.process?.env?.KOKPIT_SIFRE ?? '').trim();
  if (secret.length < 6) {
    return page('Kokpit · Kilitli', '<form><div class="k">KOKPIT WEB</div><h1>Kilitli</h1><p>Şifre henüz ayarlanmadı. Netlify panelinde <b>KOKPIT_SIFRE</b> ortam değişkenini (en az 6 karakter) ekleyip siteyi yeniden yayınla.</p></form>', 503);
  }
  const token = await tokenFor(secret);
  const cookieBase = `${COOKIE}=%v; Path=${BASE}; HttpOnly; Secure; SameSite=Lax`;

  if (url.pathname === `${BASE}/cikis`) {
    return new Response(null, { status: 303, headers: { Location: `${BASE}/`, 'Set-Cookie': cookieBase.replace('%v', '') + '; Max-Age=0', ...PRIVATE } });
  }

  if (url.pathname === `${BASE}/giris`) {
    if (request.method !== 'POST') return Response.redirect(new URL(`${BASE}/`, url), 303);
    const form = await request.formData().catch(() => null);
    const given = String(form?.get('sifre') ?? '');
    if (!same(await tokenFor(given), token)) {
      await new Promise((r) => setTimeout(r, 800)); // tahmin denemelerini yavaşlat
      return loginPage(true);
    }
    return new Response(null, { status: 303, headers: { Location: `${BASE}/`, 'Set-Cookie': cookieBase.replace('%v', token) + `; Max-Age=${YEAR}`, ...PRIVATE } });
  }

  if (!same(readCookie(request, COOKIE), token)) return loginPage();

  const res = await context.next();
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(PRIVATE)) out.headers.set(k, v);
  return out;
}

export const config = { path: [BASE, `${BASE}/*`] };
