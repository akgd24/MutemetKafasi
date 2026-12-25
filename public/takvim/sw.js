// Vişne Takvimi: çevrimdışı çalışma ve hatırlatma bildirimleri
const DOSYA = 'visne-dosya-1', VERI = 'visne-veri', LISTE = './_hatirlatmalar.json', GITTI = './_gonderilen.json';
const KABUK = ['./', 'stil.css', 'uygulama.js', 'gunler.js', 'manifest.webmanifest', 'ikon/ikon.svg', 'ikon/ikon-192.png',
  ...['gabarito', 'figtree'].flatMap((y) => [`yazitipi/${y}-latin-wght-normal.woff2`, `yazitipi/${y}-latin-ext-wght-normal.woff2`])];

self.addEventListener('install', (e) => e.waitUntil(caches.open(DOSYA).then((c) => c.addAll(KABUK)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const a of await caches.keys()) if (a.startsWith('visne-dosya-') && a !== DOSYA) await caches.delete(a);
  await self.clients.claim();
})()));
// Önce ağ (güncel sürüm), olmazsa önbellek
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(DOSYA);
    try {
      const y = await fetch(e.request);
      if (y.ok) e.waitUntil(c.put(e.request, y.clone()));
      return y;
    } catch {
      return (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && (await c.match('./'))) || Response.error();
    }
  })());
});

const oku = async (a) => { const y = await (await caches.open(VERI)).match(a); return y ? y.json() : []; };
const yaz = async (a, d) => (await caches.open(VERI)).put(a, new Response(JSON.stringify(d)));
let sira = Promise.resolve(); // iki denetim aynı anda koşup bildirimi çiftlemesin
const denetle = () => (sira = sira.then(async () => {
  if (Notification.permission !== 'granted') return;
  const d = new Date(), bugun = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const gitti = new Set(await oku(GITTI));
  for (const o of await oku(LISTE)) {
    const n = (Date.parse(o.tarih) - bugun) / 864e5;
    if (n < 0 || n > o.hat) continue;
    const k = o.k + (n ? '' : '|bugun'); // önceden bir kez, gününde bir kez
    if (gitti.has(k)) continue;
    await self.registration.showNotification(o.ad, { body: (n === 0 ? 'Bugün' : n === 1 ? 'Yarın' : `${n} gün kaldı`) + ' · ' + o.gun, tag: o.k, icon: 'ikon/ikon-192.png', lang: 'tr' });
    gitti.add(k);
  }
  await yaz(GITTI, [...gitti].slice(-500));
}).catch(() => {}));
self.addEventListener('message', (e) => { if (e.data?.tip === 'hatirlatmalar') e.waitUntil(yaz(LISTE, e.data.liste).then(denetle)); });
self.addEventListener('periodicsync', (e) => { if (e.tag === 'hatirlat') e.waitUntil(denetle()); });
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((l) => (l[0] ? l[0].focus() : self.clients.openWindow('./'))));
});
