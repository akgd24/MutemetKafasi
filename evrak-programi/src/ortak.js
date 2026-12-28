// Ortak klasör eşitlemesi. Klasörde yalnızca şifreli dosyalar durur; sunucu programı gerekmez.
//   k-<kayıt>.<sürüm>.mhr  kaydın bir sürümü (silindiyse silme işareti)   d-<kayıt>.1.mhr  evrakın dosyası   n-<no>.1.mhr  ayrılmış kayıt no
// Her sürüm yeni bir dosyadır ve "yoksa oluştur" ile yazılır: iki bilgisayar aynı anda yazarsa biri geri çevrilir, birleştirip yeniden dener.
const nesne = (x) => x && typeof x === 'object' && !Array.isArray(x);
const duzenli = (x) => (Array.isArray(x) ? x.map(duzenli) : nesne(x) ? Object.fromEntries(Object.keys(x).sort().filter((k) => x[k] !== undefined).map((k) => [k, duzenli(x[k])])) : x);
export const esit = (a, b) => a === b || JSON.stringify(duzenli(a)) === JSON.stringify(duzenli(b));
const kimlik = (x) => nesne(x) && (x._id || x.id);

/** Üç yollu birleştirme: yalnızca bir tarafın değiştirdiği alan o taraftan gelir; ikisi de değiştirdiyse `kazan`. */
export function birlestir(taban, yerel, uzak, kazan = 'yerel') {
  if (esit(yerel, uzak) || esit(taban, uzak)) return yerel; if (esit(taban, yerel)) return uzak;
  if (nesne(yerel) && nesne(uzak)) {
    const c = {}; for (const k of new Set([...Object.keys(uzak), ...Object.keys(yerel)])) { const r = birlestir(nesne(taban) ? taban[k] : undefined, yerel[k], uzak[k], kazan); if (r !== undefined) c[k] = r; } return c;
  }
  if (Array.isArray(yerel) && Array.isArray(uzak) && [...yerel, ...uzak].every(kimlik)) {
    const m = (l) => new Map((Array.isArray(l) ? l : []).map((x) => [kimlik(x), x])); const [t, y, u] = [taban, yerel, uzak].map(m);
    const once = esit([...t.keys()], [...u.keys()]) ? [y, u] : [u, y];
    return [...new Set([...once[0].keys(), ...once[1].keys()])].map((k) => birlestir(t.get(k), y.get(k), u.get(k), kazan)).filter((x) => x !== undefined);
  }
  return kazan === 'yerel' ? yerel : uzak;
}

const kopya = (x) => JSON.parse(JSON.stringify(x)); const kod = new TextEncoder(); const coz = new TextDecoder();
/** Klasördeki her dosya AES-256-GCM ile şifrelenir; dosya adı da doğrulanır, dosyalar yer değiştiremez. */
export async function sifre(ham, grup) {
  const k = await crypto.subtle.importKey('raw', ham, 'AES-GCM', false, ['encrypt', 'decrypt']); const ek = (ad) => kod.encode(`${grup}/${ad}`);
  return {
    async sar(ad, b) { const iv = crypto.getRandomValues(new Uint8Array(12)); const v = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: ek(ad) }, k, b)); const c = new Uint8Array(12 + v.length); c.set(iv); c.set(v, 12); return c; },
    async ac(ad, b) { return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12), additionalData: ek(ad) }, k, b.slice(12))); },
  };
}

/**
 * Bir tur eşitleme.
 * o: { klasor: {liste, oku, zaman, yaz, sil}, sifre, kim, yerel(): Map, taban: Map, tabanYaz(t), uygula(id, kayit|null, dosya, tur), dosyaOku(id), kirli: Set|null (null: hepsi), simdi }
 */
export async function esitle(o) {
  const r = { gelen: 0, giden: 0, kimler: new Set(), yeniden: false, eksik: 0 }; const son = new Map(); const nolar = new Set();
  for (const { ad } of await o.klasor.liste()) { const m = ad.match(/^([kdn])-([\w-]+)\.(\d+)\.mhr$/); if (!m) continue; if (m[1] === 'd') continue; if (m[1] === 'n') nolar.add(m[2]); else { const l = son.get(m[2]) || []; l.push({ v: +m[3] }); son.set(m[2], l); } }
  for (const l of son.values()) l.sort((a, b) => b.v - a.v);
  const oku = async (ad) => { const b = await o.klasor.oku(ad); if (!b) return null; try { return await o.sifre.ac(ad, b); } catch { return null; } };
  const kirli = o.kirli && new Set(o.kirli);
  for (const [id, surumler] of son) {
    let t = o.taban.get(id); if (surumler[0].v <= (t?.v || 0)) continue; let p; let v; let yaziliyor = false;
    for (const s of surumler) {
      if (s.v <= (t?.v || 0)) break; const b = await oku(`k-${id}.${s.v}.mhr`); if (b) { p = JSON.parse(coz.decode(b)); v = s.v; break; }
      if (o.simdi - await o.klasor.zaman(`k-${id}.${s.v}.mhr`) < 600000) { yaziliyor = true; break; } // başka bilgisayar tam şu an yazıyor olabilir; 10 dakikadan eskiyse yarım kalmıştır
    }
    if (!p) { if (yaziliyor) r.eksik++; continue; }
    let dosya; if (!p.sil && p.kayit.tur === 'evrak' && !o.yerel().has(id)) { dosya = await oku(`d-${id}.1.mhr`); if (!dosya) { r.eksik++; continue; } }
    t = o.taban.get(id); const y = o.yerel().get(id); const degisti = y && !esit(y, t?.veri); r.kimler.add(p.kim);
    if (p.sil) { if (y && !degisti) { await o.uygula(id, null, null, y.tur); r.gelen++; } await o.tabanYaz({ id, v, veri: null }); if (degisti) kirli?.add(id); continue; }
    const yeni = y ? birlestir(t?.veri || undefined, y, p.kayit, t?.veri ? 'yerel' : 'uzak') : p.kayit;
    if (!y || !esit(y, yeni)) { await o.uygula(id, kopya(yeni), dosya, p.kayit.tur); r.gelen++; } await o.tabanYaz({ id, v, veri: p.kayit }); if (!esit(yeni, p.kayit)) kirli?.add(id);
  }
  const yaz = async (ad, veri) => o.klasor.yaz(ad, await o.sifre.sar(ad, veri)); const metin = (x) => kod.encode(JSON.stringify(x));
  const noAyir = async (id, no) => {
    const m = String(no).match(/^(\d{4})-(\d+)$/); if (!m) return no; let n = +m[2];
    for (;; n++) { const a = `${m[1]}-${String(n).padStart(4, '0')}`; const ad = `n-${a}.1.mhr`; if (!nolar.has(a) && await yaz(ad, kod.encode(id))) return a; nolar.add(a); const b = await oku(ad); if (b && coz.decode(b) === id) return a; }
  };
  for (const id of kirli || new Set([...o.yerel().keys(), ...o.taban.keys()])) {
    const t = o.taban.get(id); let y = o.yerel().get(id); const v = Math.max(t?.v || 0, son.get(id)?.[0].v || 0) + 1; const ad = `k-${id}.${v}.mhr`; const z = new Date(o.simdi).toISOString();
    if (!y) {
      if (!t?.silindi || !t.veri) continue;
      if (!await yaz(ad, metin({ kim: o.kim, z, sil: true }))) { r.yeniden = true; continue; } await o.tabanYaz({ id, v, veri: null }); await o.klasor.sil(`d-${id}.1.mhr`);
    } else {
      if (t && esit(y, t.veri)) continue;
      if (y.tur === 'evrak' && !t?.veri) {
        { const b = await o.dosyaOku(id); if (!b) continue; const da = `d-${id}.1.mhr`; if (!await yaz(da, b) && !await oku(da)) { if (o.simdi - await o.klasor.zaman(da) >= 600000) await o.klasor.sil(da); r.yeniden = true; continue; } } // yarım kalmış dosya yeniden yazılır
        const no = await noAyir(id, y.no); if (no !== y.no) { y = { ...kopya(y), no }; await o.uygula(id, y, null, 'evrak'); }
      }
      const an = kopya(y); if (!await yaz(ad, metin({ kim: o.kim, z, kayit: an }))) { r.yeniden = true; continue; } await o.tabanYaz({ id, v, veri: an });
    }
    r.giden++; for (const e of son.get(id) || []) if (e.v < v - 1) await o.klasor.sil(`k-${id}.${e.v}.mhr`);
  }
  return r;
}
