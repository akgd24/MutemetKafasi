// Sayfanın iPhone'dan isteyebileceği işlerin tamamı. Windows'taki kopru.cjs ile aynı adları kullanır.
(() => {
  const sor = (is, ...x) => window.webkit.messageHandlers.kopru.postMessage({ is, x });
  const b64 = (u) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => no(r.error); r.readAsDataURL(new Blob([u])); });
  const coz = (s) => { const d = atob(s); const u = new Uint8Array(d.length); for (let i = 0; i < d.length; i++) u[i] = d.charCodeAt(i); return u; };
  const olay = {}; const dinle = (ad) => (f) => { olay[ad] = f; };
  window.muhurdarOlay = (ad, x) => olay[ad]?.(ad === 'gelen' ? x.map(([a, b]) => [a, coz(b)]) : x);
  window.masaustu = Object.freeze({
    telefon: true,
    koru: (m) => sor('koru', String(m)), coz: (m) => sor('coz', m),
    plan: (p) => sor('plan', p.liste, p.ses !== false), acildi: () => sor('acildi'), deneme: () => sor('deneme'), izin: () => sor('izin'), ayarlar: () => sor('ayarlar'),
    otomatik: async () => false, yuzKilidi: (v) => sor('yuzKilidi', v ?? null),
    kaydet: async (ad, u) => sor('kaydet', ad, await b64(u)), goster: async (ad, u) => sor('goster', ad, await b64(u)), kapak: async (ad, u) => sor('kapak', ad, await b64(u)),
    tara: async () => { const r = await sor('tara'); return typeof r === 'string' ? coz(r) : r; },
    ortak: async (is, ...x) => { if (is === 'yaz') x[1] = await b64(x[1]); const r = await sor(`ortak.${is}`, ...x); return is === 'oku' && r ? coz(r) : r; },
    git: dinle('git'), kilitlenince: dinle('kilitle'), gelen: dinle('gelen'),
  });
})();
