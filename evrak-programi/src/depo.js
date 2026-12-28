// Şifreli yerel depo: her kayıt ve dosya AES-256-GCM ile IndexedDB'ye yazılır.
// Veri anahtarı rastgeledir; parola konduğunda PBKDF2 ile sarılır, her durumda ayrıca Windows hesabına bağlanır (DPAPI).
import { zipSync, unzipSync, strToU8, strFromU8 } from 'fflate';

const kasa = window.masaustu; // yalnızca bu Windows kullanıcısının açabildiği koruma
const TUR = 600000; const SURUM = 1;
let db; let anahtar;
const istek = (r) => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const bitti = (t) => new Promise((ok, no) => { t.oncomplete = () => ok(); t.onerror = t.onabort = () => no(t.error || new Error('Yazma iptal edildi')); });
const rast = (n) => crypto.getRandomValues(new Uint8Array(n));
const b64 = (u) => { let s = ''; for (const b of u) s += String.fromCharCode(b); return btoa(s); };
const u8 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export const yeniId = () => [...rast(9)].map((b) => b.toString(36).padStart(2, '0')).join('').slice(0, 16);

export async function ac() {
  const r = indexedDB.open('muhurdar', 1);
  r.onupgradeneeded = () => ['meta', 'kayit', 'dosya'].forEach((a) => r.result.createObjectStore(a));
  db = await istek(r);
  return anahtarOku(); // yoksa undefined: ilk açılış
}
const koru = async (m) => { const k = await kasa.koru(JSON.stringify(m)); return k ? { kasa: k } : m; };
export async function anahtarOku() { const m = await istek(db.transaction('meta').objectStore('meta').get('anahtar')); return m?.kasa ? JSON.parse(await kasa.coz(m.kasa)) : m; }
const ice = (ham, cikarilabilir = true) => crypto.subtle.importKey('raw', ham, 'AES-GCM', cikarilabilir, ['encrypt', 'decrypt']);
async function parolaAnahtari(parola, tuz, tur = TUR) {
  const k = await crypto.subtle.importKey('raw', strToU8(parola.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: tuz, iterations: tur }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function metaYaz(ad, deger) { const t = db.transaction('meta', 'readwrite'); t.objectStore('meta').put(deger, ad); await bitti(t); }

async function sar(ham, parola) {
  if (!parola) return { surum: SURUM, duz: b64(ham) };
  const tuz = rast(16); const iv = rast(12); const pk = await parolaAnahtari(parola, tuz);
  return { surum: SURUM, tur: TUR, tuz: b64(tuz), iv: b64(iv), sarili: b64(new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, pk, ham))) };
}
async function coz(m, parola) {
  if (m.duz) return u8(m.duz);
  const pk = await parolaAnahtari(parola, u8(m.tuz), m.tur);
  return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u8(m.iv) }, pk, u8(m.sarili)));
}
export { sar as anahtarSar, coz as anahtarCoz, b64, u8 };
export async function kur(parola) { const ham = rast(32); await metaYaz('anahtar', await koru(await sar(ham, parola))); anahtar = await ice(ham); }
/** Yanlış parolada false döner. */
export async function kilitAc(m, parola) { try { anahtar = await ice(await coz(m, parola)); return true; } catch { return false; } }
export async function parolaDegistir(yeni) { await metaYaz('anahtar', await koru(await sar(new Uint8Array(await crypto.subtle.exportKey('raw', anahtar)), yeni))); }

async function sifrele(veri) { const iv = rast(12); return { iv, veri: new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, anahtar, veri)) }; }
const cozVeri = async (k) => new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: k.iv }, anahtar, k.veri));

export async function hepsiniOku() {
  const t = db.transaction('kayit').objectStore('kayit');
  const [anahtarlar, degerler] = await Promise.all([istek(t.getAllKeys()), istek(t.getAll())]);
  const cikan = []; const bozuk = [];
  await Promise.all(degerler.map(async (d, i) => { try { cikan.push(JSON.parse(strFromU8(await cozVeri(d)))); } catch { bozuk.push(anahtarlar[i]); } }));
  return { kayitlar: cikan, bozuk };
}
// Aynı kayda art arda yapılan yazmalar sırayla işlenir; eski sürüm yenisinin üstüne geçemez.
let kuyruk = Promise.resolve();
const sirala = (is) => { const p = kuyruk.then(is); kuyruk = p.catch(() => {}); return p; };
/** Kaydı (ve varsa dosyasını) tek işlemde yazar. */
export function yaz(kayit, dosya) {
  const metin = strToU8(JSON.stringify(kayit));
  return sirala(async () => {
    const k = await sifrele(metin); const d = dosya && await sifrele(dosya);
    const t = db.transaction(['kayit', 'dosya'], 'readwrite');
    t.objectStore('kayit').put(k, kayit.id); if (d) t.objectStore('dosya').put(d, kayit.id);
    await bitti(t);
  });
}
export const sil = (id) => sirala(async () => {
  const t = db.transaction(['kayit', 'dosya'], 'readwrite');
  t.objectStore('kayit').delete(id); t.objectStore('dosya').delete(id); await bitti(t);
});
export async function dosyaOku(id) { const d = await istek(db.transaction('dosya').objectStore('dosya').get(id)); return d ? cozVeri(d) : null; }

/** Yedek: şifreli satırların aynısı + anahtar. Başka bilgisayarda açılabilsin diye Windows bağı yedeğe yazılmaz. */
export async function yedekAl(parola) {
  await kuyruk; const m = parola ? await sar(new Uint8Array(await crypto.subtle.exportKey('raw', anahtar)), parola) : await anahtarOku();
  const t = db.transaction(['kayit', 'dosya']); const p = {}; const is = [];
  p['muhurdar.json'] = strToU8(JSON.stringify({ tur: 'muhurdar-yedek', surum: SURUM, anahtar: m }));
  for (const s of ['kayit', 'dosya']) {
    const o = t.objectStore(s);
    is.push(Promise.all([istek(o.getAllKeys()), istek(o.getAll())]).then(([a, d]) => a.forEach((k, i) => {
      const b = new Uint8Array(12 + d[i].veri.length); b.set(d[i].iv); b.set(d[i].veri, 12); p[`${s}/${k}`] = b;
    })));
  }
  await Promise.all(is);
  return zipSync(p, { level: 0 });
}
/** Yedeği denetler; geçerliyse mevcut her şeyin yerine koyar (tek işlem: ya hep ya hiç). */
export async function yedektenDon(bayt, parola) {
  let z; let m;
  try { z = unzipSync(bayt); m = JSON.parse(strFromU8(z['muhurdar.json'])); } catch { throw new Error('Bu dosya bir Mühürdar yedeği değil.'); }
  if (m.tur !== 'muhurdar-yedek' || m.surum > SURUM) throw new Error('Yedek sürümü tanınmıyor.');
  if (m.anahtar.sarili && !parola) return 'parola';
  let k; try { k = await ice(await coz(m.anahtar, parola)); } catch { throw new Error('Yedeğin parolası yanlış.'); }
  const satirlar = Object.entries(z).filter(([a]) => /^(kayit|dosya)\/[\w-]+$/.test(a)).map(([a, b]) => [...a.split('/'), { iv: b.slice(0, 12), veri: b.slice(12) }]);
  try { for (const [, , d] of satirlar) await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.iv }, k, d.veri); } catch { throw new Error('Yedek dosyası hasarlı; hiçbir şey değiştirilmedi.'); }
  await kuyruk; const korunan = await koru(m.anahtar);
  const t = db.transaction(['meta', 'kayit', 'dosya'], 'readwrite');
  t.objectStore('kayit').clear(); t.objectStore('dosya').clear(); t.objectStore('meta').put(korunan, 'anahtar');
  for (const [s, id, d] of satirlar) t.objectStore(s).put(d, id);
  await bitti(t);
  return 'tamam';
}
export async function herSeyiSil() { db.close(); await istek(indexedDB.deleteDatabase('muhurdar')); }
