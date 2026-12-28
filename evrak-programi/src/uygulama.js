import * as C from './cekirdek.js';
import * as D from './depo.js';
import * as O from './okuyucu.js';
import * as X from './excel.js';
import * as P from './ortak.js';
import { muhurSvg, ozet } from './muhur.js';
import { telefonPlani } from './telefon.js';

const M = window.masaustu; // programın köprüsü: Windows'ta masaustu/kopru.cjs, iPhone'da iphone/Kaynak/kopru.js
const TEL = !!M?.telefon; if (TEL) document.documentElement.classList.add('telefon');

/* ================= Araçlar ================= */
const $ = (s, k = document) => k.querySelector(s);
/** h('div.sinif', {özellik}, ...çocuklar): metinler her zaman metin düğümüdür, HTML olarak yorumlanmaz. */
function h(tarif, oz, ...cocuk) {
  const [ad, ...sinif] = tarif.split('.'); const e = document.createElement(ad || 'div'); if (sinif.length) e.className = sinif.join(' ');
  if (oz instanceof Node || typeof oz !== 'object' || oz === null || Array.isArray(oz)) { cocuk.unshift(oz); oz = {}; }
  let deger;
  for (const [k, v] of Object.entries(oz)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'svg') e.innerHTML = v; // yalnızca kendi ürettiğimiz SVG
    else if (k === 'value') deger = v; else if (k in e && !['list', 'form'].includes(k) && typeof v === 'boolean') e[k] = v; else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...cocuk.flat(9).filter((c) => c !== null && c !== undefined && c !== false));
  if (deger !== undefined) e.value = deger;
  return e;
}
const IKON = {
  masa: 'M3 13h5l1.5 3h5L16 13h5M5 5h14l2 8v6H3v-6z', evrak: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6', kisi: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4.5 3.5-7 8-7s8 2.500 8 7',
  zil: 'M6 17V11a6 6 0 0 1 12 0v6l1.500 2h-15zM10 21h4', suzgec: 'M3 5h18l-7 8v7l-4-2v-5z', ayar: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6', arti: 'M12 5v14M5 12h14', kilit: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3',
  ara: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500 21 21', indir: 'M12 4v11M7 11l5 5 5-5M4 20h16', kamera: 'M4 8h4l2-3h4l2 3h4v11H4zM12 16.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z', klasor: 'M3 6h6l2 2h10v11H3z', pano: 'M8 5H5v16h14V5h-3M9 3h6v4H9z', geri: 'M15 5l-7 7 7 7', ileri: 'M9 5l7 7-7 7', liste: 'M4 6h16M4 12h16M4 18h16', kapak: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', cop: 'M5 7h14M10 7V4h4v3M7 7l1 14h8l1-14', yazdir: 'M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z', tik: 'M5 12.500l4.500 4.500L19 7.500', takvim: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
};
const ikon = (ad) => h('span.ikon', { svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IKON[ad]}"/></svg>` });
const dugme = (yazi, on, { tur = '', ik, ...ek } = {}) => h(`button.dugme${tur ? `.${tur}` : ''}`, { type: 'button', onclick: on, ...ek }, ik && ikon(ik), yazi);
const muhur = (hex, boy) => h('span.muhur', { svg: muhurSvg(hex || '00', boy) });
const boyutYaz = (n) => (n < 1024 ? `${n} B` : n < 1048576 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1).replace('.', ',')} MB`);
const bugun = () => C.gunYaz(new Date());
const iki = (n) => String(n).padStart(2, '0');
function indir(veri, ad, tur = 'application/octet-stream') {
  if (TEL) return M.kaydet(ad, typeof veri === 'string' ? new TextEncoder().encode(veri) : veri);
  const u = URL.createObjectURL(new Blob([veri], { type: tur })); const a = h('a', { href: u, download: ad }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
}
function bilgi(yazi, { hata = false, eylem, sure = 5000 } = {}) {
  const t = h(`div.not${hata ? '.hata' : ''}`, { 'data-ac': eylem?.[0] === 'Aç' ? '1' : null, role: hata ? 'alert' : 'status' }, h('span', yazi), eylem && h('button', { type: 'button', onclick: () => { t.remove(); eylem[1](); } }, eylem[0]));
  const n = $('#notlar'); n.append(t); /* Yer açmak için önce hatırlatmalar kalkar; işlem sonucu ve "Geri al" kalır. */ while (n.children.length > 3) { const eski = [...n.children].slice(0, -1); (eski.find((x) => x.dataset.ac) || eski[0]).remove(); } setTimeout(() => t.remove(), hata ? 9000 : sure);
}
/** Pencere açar; `kapat(deger)` ile çözülür, Esc ve çarpı undefined verir. */
function pencere(baslik, icerik, { genis } = {}) {
  return new Promise((ok) => {
    const d = h(`dialog${genis ? '.genis' : ''}`, { 'aria-label': baslik }); let sonuc;
    const kapat = (v) => { sonuc = v; d.close(); };
    d.append(h('div.pencere-bas', h('h2', baslik), h('button.kapat', { type: 'button', 'aria-label': 'Kapat', onclick: () => kapat() }, '×')), icerik(kapat));
    d.addEventListener('close', () => { d.remove(); ok(sonuc); });
    document.body.append(d); d.showModal();
  });
}
const onay = (baslik, yazi, evet = 'Sil') => pencere(baslik, (k) => h('div', h('p', yazi), h('div.dizi.son', dugme('Vazgeç', () => k(false)), dugme(evet, () => k(true), { tur: 'ana' }))));
const alan = (ad, girdi, ipucu) => h('label.alan', h('span', ad), girdi, ipucu && h('small', ipucu));
const secim = (degerler, deger, oz = {}) => h('select', { ...oz, value: deger ?? '' }, Object.entries(degerler).map(([v, a]) => h('option', { value: v }, a)));

/* ================= Durum ================= */
const S = { kisi: new Map(), evrak: new Map(), hatirlatma: new Map(), ayar: null, bd: null, kilitli: false };
const AYAR0 = { id: 'ayar', tur: 'sistem', kurum: '', bolumler: C.VARSAYILAN_BOLUMLER, saat: '09:00', ozet: { siklik: 'isgunu', saat: '09:00', haftaGunu: 1 }, ses: true, gizliAd: false, kilitDk: 15, sonYedek: '', sayac: 0, ortak: null };
const BD0 = { id: 'bildirim', tur: 'sistem', gonderilen: {}, tamam: {}, ertelenen: {}, gecmis: [], sonOzet: '' };
const liste = (t) => [...S[t].values()];
const kisiler = () => liste('kisi').sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
const kisiAdi = (id) => S.kisi.get(id)?.ad || '';
async function kaydet(k, dosya) {
  try { await D.yaz(k, dosya); if (S[k.tur] instanceof Map) S[k.tur].set(k.id, k); degisti(); ortakKirlet(kayitTuru[k.tur] ? k.id : 'ortak'); return true; }
  catch (e) { bilgi(e?.name === 'QuotaExceededError' ? 'Diskte yer kalmadı; kayıt yapılamadı.' : `Kayıt yapılamadı: ${e?.message || e}`, { hata: true }); return false; }
}
let planBekliyor = 0;
const planIste = () => { clearTimeout(planBekliyor); planBekliyor = setTimeout(planGonder, 800); };
const ayarKaydet = () => kaydet(S.ayar); const bdKaydet = () => kaydet(S.bd);
let olayBellek; const degisti = () => { olayBellek = null; planIste(); };
const olaylar = () => (olayBellek ||= C.olaylar({ kisiler: liste('kisi'), evraklar: liste('evrak'), hatirlatmalar: liste('hatirlatma'), bolumler: S.ayar.bolumler, tamam: S.bd.tamam }, bugun()));
const kayitTuru = { kisi: 1, evrak: 1, hatirlatma: 1 };
async function durumOku() {
  const { kayitlar, bozuk } = await D.hepsiniOku();
  for (const k of kayitlar) { if (k.id === 'ayar') S.ayar = { ...AYAR0, ...k }; else if (k.id === 'bildirim') S.bd = { ...BD0, ...k }; else if (k.tur === 'taban') T.taban.set(k.kid, k); else if (kayitTuru[k.tur]) S[k.tur].set(k.id, k); }
  S.ayar ||= structuredClone(AYAR0); S.bd ||= structuredClone(BD0);
  if (bozuk.length) bilgi(`${bozuk.length} kayıt okunamadı (hasarlı). Diğerleri açıldı; yedeğinizi kontrol edin.`, { hata: true });
}

/** Kaydı siler; ortak klasör açıksa silme bilgisi diğer bilgisayarlara da gider. */
async function kaldir(k) {
  await D.sil(k.id); S[k.tur].delete(k.id); degisti(); const t = T.taban.get(k.id); if (t && S.ayar.ortak) { await tabanYaz({ id: k.id, v: t.v, veri: t.veri, silindi: true }); ortakKirlet(k.id); }
}

/* ================= Ortak klasör ================= */
const T = { taban: new Map(), kirli: null, sifre: null, calisiyor: false, durum: null, bekle: 0 };
const tabanYaz = async (t) => { const y = { kid: t.id, tur: 'taban', v: t.v, veri: t.veri, ...(t.silindi && { silindi: true }), id: `t_${t.id}` }; await D.yaz(y); T.taban.set(t.id, y); };
function ortakKirlet(id) { if (!S.ayar?.ortak || T.uyguluyor) return; T.kirli?.add(id); clearTimeout(T.bekle); T.bekle = setTimeout(ortakEsitle, 2500); }
const ortakKayit = () => ({ id: 'ortak', tur: 'ortak', bolumler: S.ayar.bolumler, tamam: S.bd.tamam });
const ortakYerel = () => new Map([...['kisi', 'evrak', 'hatirlatma'].flatMap(liste).filter((x) => !x.ornek).map((x) => [x.id, x]), ['ortak', ortakKayit()]]);
async function ortakUygula(id, k, dosya, tur) {
  T.uyguluyor = true;
  try {
    if (id === 'ortak') { S.ayar.bolumler = k.bolumler; S.bd.tamam = k.tamam; await ayarKaydet(); await bdKaydet(); return; }
    if (!k) { await D.sil(id); S[tur].delete(id); degisti(); return; }
    const eski = S[k.tur].get(id); if (eski) { for (const a in eski) delete eski[a]; Object.assign(eski, k); } // açık ekran aynı nesneyi kullanır
    if (!await kaydet(eski || k, dosya || undefined)) throw new Error('kayıt yazılamadı');
  } finally { T.uyguluyor = false; }
}
async function ortakEsitle(elle) {
  const a = S.ayar?.ortak; if (!a || S.kilitli) return; if (T.calisiyor) { T.tekrar = true; return; } T.calisiyor = true; clearTimeout(T.bekle); let sonuc; const gonderilen = T.kirli;
  try {
    T.sifre ||= await P.sifre(D.u8(a.anahtar), a.grup); await M.ortak('ac', a.yol); T.kirli = new Set(); let gelen = 0; let giden = 0; const kim = new Set(); let kirli = gonderilen && new Set(gonderilen);
    for (let i = 0; i < 5; i++) {
      sonuc = await P.esitle({ klasor: { liste: () => M.ortak('liste'), oku: (x) => M.ortak('oku', x), zaman: (x) => M.ortak('zaman', x), yaz: (x, b) => M.ortak('yaz', x, b), sil: (x) => M.ortak('sil', x) }, sifre: T.sifre, kim: a.kim, yerel: ortakYerel, taban: T.taban, tabanYaz, uygula: ortakUygula, dosyaOku: D.dosyaOku, kirli, simdi: Date.now() });
      gelen += sonuc.gelen; giden += sonuc.giden; sonuc.kimler.forEach((x) => kim.add(x)); if (!sonuc.yeniden) break; kirli = null; await new Promise((ok) => setTimeout(ok, 200 + Math.random() * 600));
    }
    T.durum = { z: new Date(), eksik: sonuc.eksik }; if (sonuc.yeniden) T.kirli = null;
    if (gelen) { degisti(); bilgi(`${[...kim].filter(Boolean).join(', ') || 'Ortak klasör'}: ${gelen} kayıt güncellendi.`); if (!document.activeElement?.matches?.('#icerik input,#icerik textarea,#icerik select') && !$('dialog')) ciz(); }
    else if (elle) bilgi(giden ? `${giden} kayıt gönderildi.` : 'Her şey güncel.');
  } catch (e) {
    T.kirli = null; const ilk = !T.durum?.hata; T.durum = { ...T.durum, hata: String(e?.message || e).replace(/^Error invoking.*?: (Error: )?/, '') };
    if (elle || ilk) bilgi('Ortak klasöre ulaşılamıyor. Çalışmaya devam edebilirsiniz; değişiklikler bağlantı gelince gönderilir.', { hata: true });
  } finally { T.calisiyor = false; const d = $('#ortak-durum'); if (d) d.textContent = ortakDurumYazi(); if (T.tekrar) { T.tekrar = false; ortakKirlet('ortak'); } }
}
const ortakDurumYazi = () => (!T.durum ? 'İlk eşitleme bekleniyor.' : T.durum.hata ? `Klasöre ulaşılamıyor: ${T.durum.hata}` : `Son eşitleme ${T.durum.z.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}${T.durum.eksik ? ` · ${T.durum.eksik} kayıt henüz tamamlanmadı` : ''}`);
const BAG = 'muhurdar-ortak:';
async function ortakBaslat(ayar) { await tabanSil(); S.ayar.ortak = ayar; T.sifre = null; T.kirli = null; T.durum = null; await ayarKaydet(); ciz(); await ortakEsitle(true); ciz(); }
async function tabanSil() { for (const t of T.taban.values()) await D.sil(t.id); T.taban.clear(); }
async function ortakPenceresi(katil) {
  const s = await pencere(katil ? 'Ortak çalışmaya katıl' : 'Ortak çalışma başlat', (k) => {
    const kim = h('input', { required: true, maxlength: 60, value: S.ayar.ortak?.kim || '' }); const yol = h('input', { required: !TEL, readonly: TEL, placeholder: TEL ? 'Henüz seçilmedi' : katil ? `${BAG}\\\\sunucu\\ortak\\Muhurdar-Ortak` : '\\\\sunucu\\ortak' }); const p = h('input', { type: 'password', required: true, ...(!katil && { minlength: 10 }), autocomplete: 'off' }); const p2 = h('input', { type: 'password', required: true, autocomplete: 'off' }); const u = h('p.uyari', { role: 'alert' });
    return h('form', { onsubmit: async (e) => {
      e.preventDefault(); u.textContent = ''; const d = $('button[type=submit]', e.target); d.disabled = true;
      try {
        const y = yol.value.trim().replace(/^"|"$/g, '').replace(BAG, ''); if (TEL && !y) throw new Error('Önce ortak klasörü seçin.'); const v = await M.ortak('bak', y);
        if (katil) {
          if (!v.ayar) throw new Error('Bu klasörde ortak çalışma yok. Bağlantıyı kontrol edin.'); const c = JSON.parse(v.ayar); if (c.tur !== 'muhurdar-ortak' || c.surum !== 1) throw new Error('Bu ortak çalışma daha yeni bir sürümle kurulmuş. Programı güncelleyin.');
          let ham; try { ham = await D.anahtarCoz(c.anahtar, p.value); } catch { throw new Error('Grup parolası yanlış.'); } return k({ yol: v.yol, grup: c.grup, kim: kim.value.trim(), anahtar: D.b64(ham) });
        }
        if (v.ayar) throw new Error('Bu klasörde zaten bir ortak çalışma var; "Bağlantıyla katıl"ı seçin.'); if (p.value !== p2.value) throw new Error('İki parola aynı değil.');
        const ham = crypto.getRandomValues(new Uint8Array(32)); const grup = D.yeniId(); const son = await M.ortak('kur', y, JSON.stringify({ tur: 'muhurdar-ortak', surum: 1, grup, anahtar: await D.anahtarSar(ham, p.value) })); k({ yol: son, grup, kim: kim.value.trim(), anahtar: D.b64(ham) });
      } catch (x) { u.textContent = /ENOENT|ENOTFOUND|EACCES|EPERM|UNKNOWN|ENETUNREACH/.test(x.message) ? 'Klasöre ulaşılamadı. Ağ bağlantınızı ve klasöre yazma izninizi kontrol edin.' : x.message.replace(/^Error invoking.*?: (Error: )?/, ''); d.disabled = false; }
    } }, h('p', TEL ? 'Bilgisayarın ortak klasörünü (Muhurdar-Ortak) seçin. Kurum ağındaki klasör için önce Dosyalar uygulamasında ••• > Sunucuya Bağlan ile smb://sunucu adresini ekleyin.' : katil ? 'Arkadaşınızın gönderdiği bağlantıyı yapıştırın ve grup parolasını yazın.' : 'Diğer bilgisayarların da yazabildiği bir ağ klasörü seçin. İçine yalnızca şifreli dosyalar konur.'),
      alan(katil && !TEL ? 'Bağlantı' : 'Klasör', yol), dugme('Klasör seç', async () => { const y = await M.ortak('sec'); if (y) yol.value = y; }, { ik: 'klasor' }), alan('Adınız', kim, 'Değişikliği kimin yaptığı bu adla görünür.'), alan('Grup parolası', p, katil ? '' : 'En az 10 karakter. Bağlantıyla aynı mesajda göndermeyin.'), !katil && alan('Grup parolası, yeniden', p2), h('p.ipucu', TEL ? 'Bu telefondaki bütün kişiler, evraklar ve hatırlatmalar grupla paylaşılır; gruptakiler de telefona gelir. Örnek veriler paylaşılmaz.' : 'Bu bilgisayardaki bütün kişiler, evraklar ve hatırlatmalar grupla paylaşılır. Örnek veriler paylaşılmaz.'), u, h('div.dizi.son', h('button.dugme.ana', { type: 'submit' }, katil ? 'Katıl' : 'Başlat')));
  }); if (s) await ortakBaslat(s);
}
function ortakBolumu() {
  const a = S.ayar.ortak; if (!a && TEL) return h('section', h('h2', 'Bilgisayarla ortak çalışma'), h('p', 'Bilgisayardaki Mühürdar\'da başlattığınız ortak klasöre katılın; kişiler, evraklar ve hatırlatmalar telefona da gelir. Eşitleme uygulama açıkken yapılır.'), h('div.dizi', dugme('Klasöre katıl', () => ortakPenceresi(true), { tur: 'ana' })));
  if (!a) return h('section', h('h2', 'Ortak çalışma'), h('p', 'Kurum ağındaki ortak bir klasör üzerinden aynı evrakları birden çok bilgisayarda kullanın. İnternet ve sunucu programı gerekmez.'), h('div.dizi', dugme('Ortak çalışma başlat', () => ortakPenceresi(false), { tur: 'ana' }), dugme('Bağlantıyla katıl', () => ortakPenceresi(true))));
  return h('section', h('h2', 'Ortak çalışma'), h('p.durum.granted', 'Açık'), h('p', { id: 'ortak-durum', role: 'status' }, ortakDurumYazi()), TEL ? h('p.soluk', `Klasör: ${a.yol.split('/').slice(-2).join('/')}`) : alan('Ortak bağlantı', h('input', { readonly: true, value: BAG + a.yol, onfocus: (e) => e.target.select() }), 'Diğer bilgisayarda "Bağlantıyla katıl"a yapıştırın. Grup parolasını ayrıca iletin.'),
    h('div.dizi', !TEL && dugme('Bağlantıyı kopyala', () => kopyala(BAG + a.yol), { tur: 'ana' }), dugme('Şimdi eşitle', () => ortakEsitle(true)), dugme('Ayrıl', async () => { if (!await onay('Ortak çalışmadan ayrılınsın mı?', 'Kayıtlar burada kalır, artık güncellenmez. Klasördekiler ve diğer bilgisayarlar etkilenmez.', 'Ayrıl')) return; S.ayar.ortak = null; await ayarKaydet(); await tabanSil(); ciz(); })));
}

/* ================= Evrak alma ================= */
const is = { bekleyen: 0, toplam: 0, yazi: '' };
function isGoster() { const e = $('#is'); if (!e) return; e.hidden = !is.bekleyen; e.textContent = `${is.toplam - is.bekleyen + 1}/${is.toplam} · ${is.yazi}`; }
let almaKuyrugu = Promise.resolve();
function evrakAl(dosyalar, ek = {}) {
  const l = [...dosyalar].filter((f) => f.size !== 0 || f.name); if (!l.length) return Promise.resolve([]);
  if (!is.bekleyen) is.toplam = 0; is.toplam += l.length; is.bekleyen += l.length;
  const p = almaKuyrugu.then(async () => {
    const yeni = []; let ayni = 0;
    for (const f of l) {
      is.yazi = f.name; isGoster();
      try { const r = await birDosya(f, ek); if (r) yeni.push(r); else ayni++; } catch (e) { bilgi(`${f.name} alınamadı: ${e?.message || e}`, { hata: true }); }
      is.bekleyen--; isGoster();
    }
    if (ayni) bilgi(`${ayni} dosya zaten kayıtlı (mührü aynı), yeniden eklenmedi.`);
    if (yeni.length === 1) { git(`evrak/${yeni[0].id}`); bilgi('Evrak mühürlendi. Bulunan bilgileri kontrol edip dosyalayın.'); }
    else if (yeni.length) { git('masa'); bilgi(`${yeni.length} evrak mühürlendi, masanızda bekliyor.`); }
    ciz(); tik(); return yeni;
  });
  almaKuyrugu = p.catch(() => {}); return p;
}
async function birDosya(f, ek) {
  if (f.size > 200e6) throw new Error('200 MB sınırını aşıyor');
  const bayt = new Uint8Array(await f.arrayBuffer()); if (!bayt.length) throw new Error('dosya boş');
  const hash = await ozet(bayt); const var_ = liste('evrak').find((e) => e.dosya?.hash === hash);
  if (var_) { if (is.toplam === 1) git(`evrak/${var_.id}`); return null; }
  const r = await O.oku(bayt, f.name, { ilerle: (y) => { is.yazi = `${f.name} · ${y}`; isGoster(); } });
  const e = { id: D.yeniId(), tur: 'evrak', no: noVer(), ad: ek.ad || f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() || f.name, masada: true, yon: 'gelen', gelis: bugun(), eklenme: new Date().toISOString(), kisiId: ek.kisiId || '', etiket: '', aciklama: '', kaynak: ek.kaynak || '', sonGun: '', gecerlilik: '', ...(ek.ornek && { ornek: true }), dosya: { ad: f.name, tip: f.type || '', boyut: bayt.length, hash } };
  metniIsle(e, r); if (!ek.ad && e.konu) e.ad = e.konu;
  if (ek.kisiId) e.kisiId = ek.kisiId;
  if (!await kaydet(e, bayt)) throw new Error('kayıt yapılamadı');
  await ayarKaydet(); return e;
}
const noVer = () => { const yil = `${new Date().getFullYear()}-`; S.ayar.sayac = Math.max(S.ayar.sayac, ...liste('evrak').filter((e) => e.no?.startsWith(yil)).map((e) => +e.no.slice(5) || 0)) + 1; return yil + String(S.ayar.sayac).padStart(4, '0'); };
/** Okunan metinden künyeyi doldurur; kullanıcının girdiği alanlara dokunmaz. */
function metniIsle(e, r) {
  e.metin = r.metin; e.yontem = r.yontem; e.okumaNotu = r.not;
  const s = C.suz(r.metin, e.gelis); e.evrakTuru ||= C.turTahmin(r.metin, `${e.dosya?.ad || e.ad} ${s.kunye.konu}`);
  e.sayi ||= s.kunye.sayi; e.konu ||= s.kunye.konu; e.tarih ||= s.kunye.tarih; e.kisiId ||= C.kisiTahmin(r.metin, liste('kisi'), e.dosya?.ad);
  const t = C.turBul(e.evrakTuru); const bul = (a) => s.bulgu.find((b) => b.anlam === a && b.deger >= e.gelis);
  e.sonGun ||= bul('songun')?.deger || (t.cevap ? C.gunEkle(e.gelis, t.cevap) : '');
  e.gecerlilik ||= bul('gecerlilik')?.deger || (t.gecerlilikYil && e.tarih ? C.ayEkle(e.tarih, t.gecerlilikYil * 12) : '');
}

const secTikla = (g) => { if (TEL) { document.querySelectorAll('input.sec').forEach((x) => x.remove()); g.classList.add('sec'); g.hidden = true; document.body.append(g); } g.click(); };
const girdiSec = (oz) => { const g = h('input', { type: 'file', multiple: true, ...oz, onchange: () => evrakAl(g.files, alKisi()) }); secTikla(g); };
const alKisi = () => { const [s, id] = rota(); return s === 'kisi' ? { kisiId: id } : {}; };
async function panodanAl() {
  try {
    const f = []; let yazi = '';
    for (const o of await navigator.clipboard.read()) {
      const g = o.types.find((t) => t.startsWith('image/'));
      if (g) { const b = await o.getType(g); f.push(new File([b], `pano-${damga()}.${g.split('/')[1].replace('jpeg', 'jpg')}`, { type: g })); }
      else if (o.types.includes('text/plain')) yazi = await (await o.getType('text/plain')).text();
    }
    if (f.length) evrakAl(f, alKisi()); else if (yazi.trim()) suzgeceGonder(yazi); else bilgi('Panoda alınacak bir şey yok.');
  } catch { bilgi(TEL ? 'Pano okunamadı.' : 'Pano okunamadı. Bunun yerine Ctrl+V ile yapıştırabilirsiniz.', { hata: true }); }
}
const damga = () => { const d = new Date(); return `${C.gunYaz(d)}-${iki(d.getHours())}${iki(d.getMinutes())}${iki(d.getSeconds())}`; };
async function kamera() {
  if (TEL) { const r = await M.tara(); if (r) return evrakAl([new File([r], `tarama-${damga()}.pdf`, { type: 'application/pdf' })], alKisi()); if (r === null) return; return girdiSec({ accept: 'image/*', capture: 'environment' }); }
  let akis;
  try { akis = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 2560 }, height: { ideal: 1920 } } }); }
  catch { return girdiSec({ accept: 'image/*', capture: 'environment' }); }
  const cekilen = [];
  await pencere('Kamerayla evrak al', (kapat) => {
    const v = h('video', { autoplay: true, playsinline: true }); v.muted = true; v.srcObject = akis; const say = h('p.soluk', 'Belgeyi düz ve aydınlık bir yüzeye koyun.');
    return h('div', v, say, h('div.dizi.son', dugme('Çek', async () => {
      const c = h('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; if (!c.width) return; c.getContext('2d').drawImage(v, 0, 0);
      const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.92)); cekilen.push(new File([b], `kamera-${damga()}-${cekilen.length + 1}.jpg`, { type: 'image/jpeg' })); say.textContent = `${cekilen.length} sayfa çekildi.`;
    }, { ik: 'kamera' }), dugme('Bitir ve al', () => kapat(), { tur: 'ana' })));
  }, { genis: true });
  akis.getTracks().forEach((t) => t.stop()); evrakAl(cekilen, alKisi());
}
function alMenusu() {
  if (TEL) return h('div.al-izgara', dugme('Belge tara', kamera, { ik: 'kamera', tur: 'ana' }), dugme('Dosya ya da fotoğraf', () => girdiSec(), { ik: 'evrak' }), dugme('Panodan al', panodanAl, { ik: 'pano' }));
  return h('div.al-izgara',
    dugme('Dosya seç', () => girdiSec(), { ik: 'evrak', tur: 'ana' }), dugme('Klasör seç', () => girdiSec({ webkitdirectory: true }), { ik: 'klasor' }),
    dugme('Kamerayla çek', kamera, { ik: 'kamera' }), dugme('Panodan al', panodanAl, { ik: 'pano' }));
}
const birakKutusu = () => h('div.birak', h('div', h('strong', TEL ? 'Evrak ekleyin' : 'Evrakı buraya bırakın'), h('p', 'PDF, Word, Excel, PowerPoint, görüntü, e-posta, UYAP (.udf), e-Yazışma (.eyp), ZIP… Her dosya kabul edilir; okunabilenlerin yazısı taranır.')), alMenusu());

/* ================= Bildirimler ================= */
// Masaüstü bildirimini, pencere kapalıyken de çalışan ana program gösterir; burada yalnızca ekran içi uyarı vardır.
const bildir = (baslik, govde, hedef) => { if (!S.kilitli && !TEL) bilgi(`${baslik}${govde ? ` · ${govde}` : ''}`, { eylem: ['Aç', () => git(hedef)], sure: 12000 }); };
const hedefi = (o) => (o.evrakId ? `evrak/${o.evrakId}` : o.kisiId ? `kisi/${o.kisiId}` : 'bildirimler');
let sonGunu = ''; let sonPlanGunu = '';
/** Yarım dakikada bir: vadesi gelenleri ve düzenli özeti gönderir. */
async function tik() {
  if (!S.bd) return; const simdi = new Date(); const b = S.bd; let oldu = false;
  if (sonGunu && sonGunu !== bugun()) { degisti(); if (!S.kilitli) ciz(); } sonGunu = bugun();
  const uygun = olaylar().filter((o) => !(b.ertelenen[o.anahtar] > bugun()));
  const v = C.vadesiGelen(uygun, b.gonderilen, simdi, S.ayar.saat);
  if (v.length) {
    for (const o of v) { b.gonderilen[o.bildirim] = bugun(); b.gecmis.unshift({ z: simdi.toISOString(), baslik: o.baslik, alt: `${C.tarihYaz(o.tarih)} · ${C.kalanYaz(bugun(), o.tarih)}`, hedef: hedefi(o) }); }
    if (v.length <= 3) v.forEach((o) => bildir(o.baslik, `${C.tarihYaz(o.tarih)} · ${C.kalanYaz(bugun(), o.tarih)}`, hedefi(o)));
    else bildir(`${v.length} hatırlatmanız var`, v.slice(0, 3).map((o) => o.baslik).join('\n'), 'masa');
    oldu = true;
  }
  const vakit = C.sonOzetVakti(S.ayar.ozet, simdi);
  if (vakit && !b.sonOzet) { b.sonOzet = vakit; oldu = true; } // ilk kurulumda geçmişe dönük özet yok
  else if (vakit && vakit > b.sonOzet) {
    b.sonOzet = vakit; oldu = true; const o = olaylar(); const f = (x) => C.gunFarki(bugun(), x.tarih);
    const g = o.filter((x) => f(x) < 0).length; const bg = o.filter((x) => f(x) === 0).length; const h7 = o.filter((x) => f(x) > 0 && f(x) <= 7).length; const m = liste('evrak').filter((e) => e.masada).length;
    const yazi = [g && `${g} geciken`, `bugün ${bg}`, `7 gün içinde ${h7}`, m && `masada ${m} evrak`, yedekGecikti() && 'yedek alma zamanı'].filter(Boolean).join(' · ');
    bildir('Evrak özetiniz', yazi, 'masa'); b.gecmis.unshift({ z: simdi.toISOString(), baslik: 'Evrak özeti', alt: yazi, hedef: 'masa' });
  }
  if (oldu) {
    b.gecmis = b.gecmis.slice(0, 200); const esik = C.gunEkle(bugun(), -450);
    for (const k in b.gonderilen) if (b.gonderilen[k] < esik) delete b.gonderilen[k];
    await bdKaydet(); if (!S.kilitli && ['masa', 'bildirimler'].includes(rota()[0])) ciz();
  }
  const acil = S.kilitli ? 0 : olaylar().filter((o) => o.tarih <= bugun()).length; if (sonPlanGunu !== bugun()) { sonPlanGunu = bugun(); planIste(); } document.title = `${acil ? `(${acil}) ` : ''}Mühürdar`;
}
const yedekGecikti = () => (S.evrak.size + S.kisi.size > 0) && (!S.ayar.sonYedek || C.gunFarki(S.ayar.sonYedek, bugun()) >= 7);
async function tamamla(o) {
  S.bd.tamam[o.anahtar] = new Date().toISOString(); await bdKaydet(); ciz();
  bilgi('Tamamlandı olarak işaretlendi.', { eylem: ['Geri al', async () => { delete S.bd.tamam[o.anahtar]; await bdKaydet(); ciz(); }] });
}
async function ertele(o) {
  const gun = await pencere('Ne zaman yeniden hatırlatılsın?', (k) => { const t = h('input', { type: 'date', min: C.gunEkle(bugun(), 1), value: C.gunEkle(bugun(), 1) }); return h('div', h('div.dizi', [['Yarın', 1], ['3 gün sonra', 3], ['1 hafta sonra', 7]].map(([a, n]) => dugme(a, () => k(C.gunEkle(bugun(), n))))), alan('Başka bir gün', t), h('p.soluk', 'Evrakın son günü değişmez; yalnızca bildirim ertelenir.'), h('div.dizi.son', dugme('Ertele', () => t.value > bugun() && k(t.value), { tur: 'ana' }))); });
  if (!gun) return; S.bd.ertelenen[o.anahtar] = gun; for (const k in S.bd.gonderilen) if (k.startsWith(`${o.anahtar}@`)) delete S.bd.gonderilen[k];
  await bdKaydet(); ciz(); bilgi(`Bildirim ${C.tarihYaz(gun)} gününe ertelendi.`);
}
/** Bir yıllık bildirim listesini ana programa verir; orada şifreli saklanır. */
async function planGonder() {
  clearTimeout(planBekliyor); if (!S.ayar || S.kilitli) return; const son = C.gunEkle(bugun(), 365);
  const o = C.olaylar({ kisiler: liste('kisi'), evraklar: liste('evrak'), hatirlatmalar: liste('hatirlatma'), bolumler: S.ayar.bolumler, tamam: S.bd.tamam }, bugun(), 365, true);
  const l = C.planUret(o, { saat: S.ayar.saat, ozet: S.ayar.ozet, ertelenen: S.bd.ertelenen, simdi: new Date(), son, hedef: hedefi });
  await M.plan({ liste: TEL ? telefonPlani(l, S.ayar.gizliAd) : l, gizli: S.ayar.gizliAd, ses: S.ayar.ses, parolali });
}
async function takvimeAktar() {
  const sonuc = await pencere('Takvime aktar', (k) => {
    const g = h('input', { type: 'checkbox', checked: true }); const oz = h('input', { type: 'checkbox', checked: true });
    return h('div', h('p', TEL ? 'Bildirimler için buna gerek yoktur; Mühürdar kendisi haber verir. Dosyayı başka bir takvime eklemek isterseniz kullanın.' : 'İndirilen dosyayı Google Takvim, Outlook ya da telefonunuzun takvimine ekleyin. Hatırlatmalar, bu uygulama ve bilgisayar kapalıyken de takviminizden gelir.'),
      h('label.tik', g, 'Kişi adlarını baş harfleriyle yaz (takvim başkalarının sunucusunda durabilir)'), h('label.tik', oz, 'Düzenli "evrak kontrolü" hatırlatmasını da ekle'),
      h('p.soluk', 'Takvim kendiliğinden güncellenmez. Yeni tarihler girdikçe yeniden aktarın; aynı kayıtlar yinelenmez, takvim programları kaydı kimliğinden tanır.'), h('div.dizi.son', dugme('Takvim dosyasını indir', () => k({ gizle: g.checked, ozet: oz.checked }), { tur: 'ana', ik: 'takvim' })));
  });
  if (!sonuc) return;
  const adlar = kisiler().map((k) => [k.ad, k.ad.split(/\s+/).map((p) => `${p[0]}.`).join('')]).sort((a, b) => b[0].length - a[0].length);
  const ort = (s) => (sonuc.gizle ? adlar.reduce((x, [a, b]) => x.split(a).join(b), s || '') : s);
  const hat = new Set(); const k = [];
  for (const o of olaylar()) {
    if (o.hatId) { const r = S.hatirlatma.get(o.hatId); if (r.tekrar && r.tekrar !== 'yok') { if (hat.has(r.id)) continue; hat.add(r.id); k.push({ ...o, anahtar: `h:${r.id}`, tarih: r.tarih, tekrar: r.tekrar }); continue; } }
    if (o.tarih >= bugun()) k.push(o);
  }
  const z = S.ayar.ozet;
  if (sonuc.ozet && z.siklik !== 'kapali') { let t = bugun(); const uy = (g) => { const d = C.gunOku(g); return z.siklik === 'hafta' ? d.getDay() === z.haftaGunu : z.siklik === 'ay' ? d.getDate() === 1 : true; }; while (!uy(t)) t = C.gunEkle(t, 1);
    if (z.siklik === 'isgunu') for (let i = 0; i < 7; i++) { const g = C.gunEkle(t, i); const w = C.gunOku(g).getDay(); if (w && w < 6) k.push({ anahtar: `ozet:${w}`, tarih: g, saat: z.saat, baslik: 'Mühürdar: evrak kontrolü', tekrar: 'hafta' }); }
    else k.push({ anahtar: 'ozet', tarih: t, saat: z.saat, baslik: 'Mühürdar: evrak kontrolü', tekrar: z.siklik }); }
  if (!k.length) return bilgi('Aktarılacak tarih yok.');
  indir(C.icsUret(k.map((o) => ({ ...o, baslik: ort(o.baslik), alt: ort(o.alt) })), { saat: S.ayar.saat }), `muhurdar-${bugun()}.ics`, 'text/calendar'); bilgi(`${k.length} kayıt takvim dosyasına yazıldı.`);
}
async function hatirlatmaPenceresi(h0 = {}) {
  const r = { id: D.yeniId(), tur: 'hatirlatma', baslik: '', tarih: C.gunEkle(bugun(), 1), saat: S.ayar.saat, tekrar: 'yok', once: [0], kisiId: '', evrakId: '', ...h0 };
  const sonuc = await pencere(h0.id ? 'Hatırlatmayı düzenle' : 'Yeni hatırlatma', (k) => {
    const b = h('input', { required: true, value: r.baslik, maxlength: 200, placeholder: 'Örneğin: SGK bildirgesini gönder' }); const t = h('input', { type: 'date', required: true, value: r.tarih }); const s = h('input', { type: 'time', required: true, value: r.saat }); const te = secim(C.TEKRARLAR, r.tekrar); const ki = kisiSec(r.kisiId);
    const on = [[0, 'Günü geldiğinde'], [1, '1 gün önce'], [3, '3 gün önce'], [7, '1 hafta önce'], [30, '1 ay önce']].map(([n, a]) => { const c = h('input', { type: 'checkbox', value: n }); c.checked = r.once.includes(n); return h('label.tik', c, a); });
    const f = h('form', { onsubmit: (e) => { e.preventDefault(); const once = on.map((l) => $('input', l)).filter((c) => c.checked).map((c) => +c.value); k({ ...r, baslik: b.value.trim(), tarih: t.value, saat: s.value, tekrar: te.value, kisiId: ki.value, once: once.length ? once : [0] }); } },
      alan('Ne hatırlatılsın?', b), h('div.uclu', alan('Tarih', t), alan('Saat', s), alan('Tekrar', te)), alan('Kişi', ki), h('fieldset', h('legend', 'Ne zaman haber verilsin?'), h('div.dizi', on)), h('div.dizi.son', h0.id && dugme('Sil', () => k('sil')), h('button.dugme.ana', { type: 'submit' }, 'Kaydet')));
    return f;
  });
  if (sonuc === 'sil') { await kaldir(r); ciz(); return bilgi('Hatırlatma silindi.', { eylem: ['Geri al', async () => { await kaydet(r); ciz(); }] }); }
  if (sonuc && await kaydet(sonuc)) { ciz(); tik(); }
}
const kisiSec = (deger, oz = {}) => secim(Object.fromEntries([['', 'Kişi seçilmedi'], ...kisiler().map((k) => [k.id, k.ad])].map(([a, b]) => [a, b])), deger, oz);

/* ================= Yönlendirme ve çerçeve ================= */
const rota = () => (location.hash.slice(2) || 'masa').split('/').map(decodeURIComponent);
const git = (r) => { if (location.hash === `#/${r}`) ciz(); else location.hash = `#/${r}`; };
const MENU = [['masa', 'Masa'], ['evraklar', 'Arşiv', 'klasor'], ['kisiler', 'Kişiler', 'kisi'], ['bildirimler', 'Bildirimler', 'zil'], ['suzgec', 'Web süzgeci'], ['ayarlar', 'Ayarlar', 'ayar']];
let urller = []; let arama = '';
function cerceve() {
  document.body.replaceChildren(h('a.atla', { href: '#icerik', onclick: (e) => { e.preventDefault(); $('#icerik').focus(); } }, 'İçeriğe geç'),
    h('div.kabuk', h('header', h('a.marka', { href: '#/masa' }, h('b', 'Mühürdar'), h('small', S.ayar.kurum || 'Dijital arşiv')),
      h('div.ara', ikon('ara'), h('input', { type: 'search', id: 'ara', placeholder: 'Arşivde ara: ad, sayı, kişi ya da belgenin içindeki bir söz', 'aria-label': 'Arşivde ara', value: arama, oninput: (e) => { arama = e.target.value; if (rota()[0] !== 'evraklar') git('evraklar'); else listeCiz(); } })),
      h('span.is', { id: 'is', hidden: true, role: 'status' }), dugme('Evrak al', () => pencere('Evrak al', (k) => { const m = birakKutusu(); m.addEventListener('click', (e) => e.target.closest('button') && k()); return m; }), { tur: 'al', ik: 'arti' }), h('button.kilitle', { type: 'button', onclick: kilitle }, ikon('kilit'), h('span', 'Kilitle'))),
      h('nav', { 'aria-label': 'Bölümler' }, MENU.map(([r, a, i]) => h('a', { href: `#/${r}`, 'data-r': r }, ikon(i || r), h('span', a)))), h('main', { id: 'icerik', tabindex: -1 })),
    h('div', { id: 'notlar' }), h('div.birak-perde', { id: 'perde', hidden: true }, h('strong', 'Bırakın, mühürleyelim')));
}
let listeCiz = () => {};
function ciz() {
  if (S.kilitli || !$('#icerik')) return; urller.forEach((u) => URL.revokeObjectURL(u)); urller = [];
  const [s, id] = rota(); const ana = $('#icerik'); const kaydir = ana.dataset.r === location.hash ? window.scrollY : 0; ana.dataset.r = location.hash;
  const aktif = { evrak: 'evraklar', kisi: 'kisiler' }[s] || s; document.querySelectorAll('nav a').forEach((a) => (a.dataset.r === aktif ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  const S_ = { masa: masaEkrani, evraklar: evraklarEkrani, evrak: () => evrakEkrani(id), kisiler: kisilerEkrani, kisi: () => kisiEkrani(id), bildirimler: bildirimEkrani, suzgec: suzgecEkrani, ayarlar: ayarEkrani }[s] || masaEkrani;
  ana.replaceChildren(S_()); window.scrollTo(0, kaydir);
}
const baslik = (a, alt, ...eylem) => h('div.ekran-bas', h('div', h('h1', a), alt && h('p', alt)), eylem.length ? h('div.dizi', eylem) : null);

/* ================= Masa ================= */
const aciliyet = (t) => { const f = C.gunFarki(bugun(), t); return f < 0 ? 'gecti' : f <= 3 ? 'yakin' : f <= 14 ? 'orta' : 'uzak'; };
function olaySatiri(o) {
  const er = S.bd.ertelenen[o.anahtar];
  return h(`li.olay.${aciliyet(o.tarih)}`, h('div.gun', h('b', String(C.gunOku(o.tarih).getDate())), h('span', C.tarihYaz(o.tarih).split(' ')[1])), h('a', { href: `#/${hedefi(o)}` }, h('strong', o.baslik), h('span', [C.kalanYaz(bugun(), o.tarih), o.saat, o.alt, er > bugun() && `bildirim ${C.tarihYaz(er)} gününe ertelendi`].filter(Boolean).join(' · '))),
    h('div.dizi', h('button.kucuk', { type: 'button', onclick: () => tamamla(o) }, 'Tamam'), h('button.kucuk', { type: 'button', onclick: () => ertele(o) }, 'Ertele')));
}
/** Süre şeridi: önümüzdeki 60 günün tarihleri tek çizgide. */
function serit(l) {
  const GUN = 60; const x = (t) => (C.gunFarki(bugun(), t) / GUN) * 100; const g = {}; l.filter((o) => o.tarih >= bugun() && x(o.tarih) <= 100).forEach((o) => (g[o.tarih] ||= []).push(o));
  const hafta = []; for (let i = 0; i <= GUN; i += 10) hafta.push(h('span.cetvel', { style: `left:${(i / GUN) * 100}%` }, i ? C.tarihYaz(C.gunEkle(bugun(), i)).split(' ').slice(0, 2).join(' ') : 'Bugün'));
  return h('div.serit', { role: 'group', 'aria-label': 'Önümüzdeki 60 gün' }, h('div.yol', hafta, Object.entries(g).map(([t, os]) => h(`a.igne.${aciliyet(t)}`, { href: os.length === 1 ? `#/${hedefi(os[0])}` : '#/bildirimler', style: `left:${x(t)}%`, title: `${C.tarihYaz(t)}\n${os.map((o) => o.baslik).join('\n')}`, 'aria-label': `${C.tarihYaz(t)}: ${os.map((o) => o.baslik).join(', ')}` }, os.length > 1 ? os.length : ''))));
}
function masaEkrani() {
  const o = olaylar(); const f = (x) => C.gunFarki(bugun(), x.tarih); const yakin = o.filter((x) => f(x) <= 30); const masada = liste('evrak').filter((e) => e.masada).sort((a, b) => b.eklenme.localeCompare(a.eklenme)); const geciken = yakin.filter((x) => f(x) < 0).length;
  const bos = !S.evrak.size && !S.kisi.size; const obek = [['Süresi geçenler', yakin.filter((x) => f(x) < 0)], ['Bu hafta', yakin.filter((x) => f(x) >= 0 && f(x) <= 7)], ['Sonraki üç hafta', yakin.filter((x) => f(x) > 7)]].filter(([, l]) => l.length);
  return h('div.masa', baslik(new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' }), bos ? 'Arşiviniz boş. İlk evrakı ekleyerek başlayın.' : `Arşivde ${S.evrak.size} evrak ve ${S.kisi.size} kişi var. ${geciken ? `${geciken} işin süresi geçti.` : yakin.length ? `30 gün içinde ${yakin.length} tarih var.` : 'Yaklaşan bir tarih yok.'}`),
    yedekGecikti() && S.evrak.size > 4 && h('div.serit-uyari', h('span', S.ayar.sonYedek ? `Son yedek: ${C.tarihYaz(S.ayar.sonYedek)}.` : `Henüz yedek almadınız. Evraklar yalnızca bu ${TEL ? 'telefonda' : 'bilgisayarda'} duruyor.`), dugme('Yedek al', yedekle)),
    bos ? h('div.baslangic', birakKutusu(), h('div.dizi', dugme('İlk kişiyi ekle', () => yeniKisi(), { ik: 'kisi' }), dugme('Örnek verilerle dolaş', ornekYukle)))
      : [serit(o), h('div.masa-duzen', h('section', h('h2', 'Süreler'), obek.length ? obek.map(([ad, l]) => h('div.obek', h('h3', ad, h('span', String(l.length))), h('ul.olaylar', l.map(olaySatiri)))) : h('p.bos', 'Önümüzdeki 30 günde iş yok. Evraka son gün ya da kişiye tarih girdiğinizde burada görünür.')),
        h('section.bekleyen', h('h2', 'Dosyalanmayı bekleyen', masada.length > 0 && h('span', String(masada.length))), masada.length ? h('ul.kapaklar', masada.slice(0, 9).map(kapak)) : h('p.bos', 'Tüm evraklar dosyalanmış.'), masada.length > 9 && dugme('Tümünü arşivde göster', () => suzVeGit({ durum: 'masa' })), birakKutusu()))]);
}
const kagit = (e) => h('li', h('a.kagit', { href: `#/evrak/${e.id}` }, yaprak(e), h('span', h('strong', e.ad), h('small', [e.no, C.turBul(e.evrakTuru).ad, C.tarihYaz(e.tarih || e.gelis)].join(' · ')))));
const kapak = (e) => h('li', h('a.kapak', { href: `#/evrak/${e.id}` }, yaprak(e, true), h('strong', e.ad), h('small', kisiAdi(e.kisiId) || 'Kişi seçilmedi'), h('small.no', e.no)));
/** Evrakın küçük görünümü: görüntüyse kendisi, değilse okunan yazısından bir sayfa. */
const gorunce = new IntersectionObserver((l) => l.forEach(async (g) => {
  if (!g.isIntersecting) return; gorunce.unobserve(g.target); const e = S.evrak.get(g.target.dataset.id); const b = e && await D.dosyaOku(e.id).catch(() => null); if (!b || !g.target.isConnected) return;
  const u = URL.createObjectURL(new Blob([b], { type: e.dosya.tip || 'image/png' })); urller.push(u); g.target.prepend(h('img', { src: u, alt: '', onerror: (x) => x.target.remove() }));
}));
function yaprak(e, buyuk) {
  const y = h(`span.yaprak${buyuk ? '.buyuk' : ''}`, { 'aria-hidden': 'true', 'data-id': e.id }, h('span.yaprak-yazi', (e.metin || '').trim().slice(0, buyuk ? 700 : 160)), h('span.bicim', O.uzanti(e.dosya?.ad || '').slice(0, 4).toUpperCase() || '?'));
  if (O.gorselMi(e.dosya?.ad || '') && !/\.(tiff?|heic|heif)$/i.test(e.dosya.ad)) gorunce.observe(y); return y;
}

/* ================= Evraklar ================= */
const suzme = { durum: '', tur: '', kisi: '', yil: '' }; let gorunum = 'liste'; let sirala = 'yeni'; let secili = ''; let sonListe = [];
const suzVeGit = (x) => { Object.assign(suzme, { durum: '', tur: '', kisi: '', yil: '' }, x); arama = ''; const a = $('#ara'); if (a) a.value = ''; git('evraklar'); };
const evrakYili = (e) => (e.tarih || e.gelis || '').slice(0, 4);
const DURUM = { masa: ['Dosyalanmayı bekleyen', (e) => e.masada], sureli: ['Süresi olan', (e) => e.sonGun || e.gecerlilik], dolmus: ['Geçerliliği dolmuş', (e) => e.gecerlilik && e.gecerlilik < bugun()] };
const SIRA = { yeni: ['Son eklenen', (a, b) => b.eklenme.localeCompare(a.eklenme)], tarih: ['Evrak tarihi', (a, b) => (b.tarih || b.gelis).localeCompare(a.tarih || a.gelis)], sure: ['Süresi en yakın', (a, b) => (enYakin(a) || '9').localeCompare(enYakin(b) || '9')], ad: ['Ada göre', (a, b) => a.ad.localeCompare(b.ad, 'tr')] };
const enYakin = (e) => [e.sonGun, e.gecerlilik].filter(Boolean).sort()[0];
const sureYaz = (e) => { const s = enYakin(e); return s ? h(`span.sure.${aciliyet(s)}`, C.kalanYaz(bugun(), s)) : null; };
const saklamaSonu = (e) => { const t = C.turBul(e.evrakTuru); return t.saklama ? +(e.tarih || e.gelis).slice(0, 4) + t.saklama.yil : 0; };
function evraklarEkrani() {
  const sonuc = h('div.sonuc'); const sol = h('div.faset-ic'); const sag = h('aside.onbakis', { 'aria-label': 'Seçili evrak' }); let sinir = 100; let hepsi = false; let l = [];
  const genis = matchMedia('(min-width:1240px)');
  const alinti = (e) => { const q = C.sade(arama).split(' ')[0]; if (!q || q.length < 3) return ''; const m = (e.metin || '').replace(/\s+/g, ' '); const i = C.sade(m).indexOf(q); return i < 0 ? '' : `…${m.slice(Math.max(0, i - 40), i + 70)}…`; };
  const uyar = { durum: (e, v) => DURUM[v][1](e), tur: (e, v) => e.evrakTuru === v, kisi: (e, v) => (v === '-' ? !e.kisiId : e.kisiId === v), yil: (e, v) => evrakYili(e) === v };
  const ad = { durum: (v) => DURUM[v][0], tur: (v) => C.turBul(v).ad, kisi: (v) => (v === '-' ? 'Kişi seçilmemiş' : kisiAdi(v)), yil: (v) => v };
  const degis = (k, v) => { suzme[k] = suzme[k] === v ? '' : v; sinir = 100; listeCiz(); };
  /** Her süzgecin yanındaki sayı, öteki seçimlere uyan evrak sayısıdır. */
  const faset = (bas, k, esles, deger, sirali) => {
    const say = new Map(); for (const e of esles) if (Object.keys(uyar).every((a) => a === k || !suzme[a] || uyar[a](e, suzme[a]))) for (const v of deger(e)) say.set(v, (say.get(v) || 0) + 1);
    if (suzme[k] && !say.has(suzme[k])) say.set(suzme[k], 0); let g = [...say]; if (!g.length) return null; g.sort(sirali || ((a, b) => b[1] - a[1] || ad[k](a[0]).localeCompare(ad[k](b[0]), 'tr'))); const cok = k === 'kisi' && !hepsi && g.length > 8; const kalan = g.length - 8; if (cok) g = g.filter(([v], i) => i < 8 || v === suzme[k]);
    return h('fieldset', h('legend', bas), g.map(([v, n]) => h('button', { type: 'button', 'aria-pressed': String(suzme[k] === v), onclick: () => degis(k, v) }, h('span', ad[k](v)), h('b', String(n)))), cok && h('button.baglanti', { type: 'button', onclick: () => { hepsi = true; listeCiz(); } }, `${kalan} kişi daha`));
  };
  const goster = (e) => {
    secili = e?.id || ''; sonuc.querySelectorAll('[data-id].satir-e').forEach((x) => x.classList.toggle('secili', x.dataset.id === secili)); if (!genis.matches) return;
    if (!e) return sag.replaceChildren(h('p.bos', 'Bir evrak seçin; özeti burada görünür.'));
    const y = yaprak(e, true); const bilgiler = [['Arşiv no', e.no], ['Kişi', kisiAdi(e.kisiId) || 'Seçilmedi'], ['Tür', C.turBul(e.evrakTuru).ad], ['Tarih', C.tarihYaz(e.tarih || e.gelis)], ['Sayı', e.sayi], ['Kurum', e.kurum], ['Son işlem günü', e.sonGun && C.tarihYaz(e.sonGun)], ['Geçerlilik', e.gecerlilik && C.tarihYaz(e.gecerlilik)], ['Saklama', saklamaSonu(e) && `${saklamaSonu(e)} sonuna kadar`]].filter(([, v]) => v);
    sag.replaceChildren(h('a.onbakis-yaprak', { href: `#/evrak/${e.id}`, 'aria-label': `${e.ad}, aç` }, y), h('h2', e.ad), sureYaz(e), h('dl', bilgiler.map(([a, v]) => [h('dt', a), h('dd', v)])), h('div.dizi', h('a.dugme.ana', { href: `#/evrak/${e.id}` }, 'Evrakı aç'), dugme(TEL ? 'Paylaş' : 'İndir', async () => indir(await D.dosyaOku(e.id), e.dosya.ad, e.dosya.tip), { ik: 'indir' })));
    if (O.uzanti(e.dosya.ad) === 'pdf') setTimeout(async () => { if (secili !== e.id || !y.isConnected) return; try { const c = await O.pdfKapak(await D.dosyaOku(e.id)); if (y.isConnected) y.prepend(c); } catch { /* yazılı görünüm kalır */ } }, 180);
  };
  const sec = (e) => (o) => { if (o.target.closest('a,button')) return; if (genis.matches) goster(e); else git(`evrak/${e.id}`); };
  listeCiz = () => {
    const q = C.sade(arama).split(' ').filter(Boolean);
    const esles = liste('evrak').filter((e) => { if (!q.length) return true; const a = C.sade([e.ad, e.no, e.sayi, e.konu, e.kurum, e.etiket, e.aciklama, kisiAdi(e.kisiId), C.turBul(e.evrakTuru).ad].join(' ')); if (q.every((p) => a.includes(p))) return true; const m = C.sade(e.metin); return q.every((p) => a.includes(p) || m.includes(p)); });
    l = esles.filter((e) => Object.keys(uyar).every((k) => !suzme[k] || uyar[k](e, suzme[k]))).sort(SIRA[sirala][1]); sonListe = l.map((e) => e.id);
    const fas = [faset('Durum', 'durum', esles, (e) => Object.keys(DURUM).filter((d) => DURUM[d][1](e))), faset('Tür', 'tur', esles, (e) => [C.turBul(e.evrakTuru).id]), faset('Kişi', 'kisi', esles, (e) => [e.kisiId && S.kisi.has(e.kisiId) ? e.kisiId : '-']), faset('Yıl', 'yil', esles, (e) => [evrakYili(e)], (a, b) => b[0].localeCompare(a[0]))].filter(Boolean); sol.replaceChildren(...fas);
    const ks = q.length ? kisiler().filter((k) => { const a = C.sade([k.ad, ...Object.values(k.d || {}).filter((v) => typeof v === 'string')].join(' ')); return q.every((p) => a.includes(p)); }).slice(0, 8) : [];
    const secilen = Object.keys(uyar).filter((k) => suzme[k]); const dugum = (g, i) => h('button', { type: 'button', 'aria-pressed': String(gorunum === g), 'aria-label': i, title: i, onclick: () => { gorunum = g; listeCiz(); } }, ikon(g));
    const parca = l.slice(0, sinir);
    sonuc.replaceChildren(h('div.sonuc-bas', h('p', { role: 'status' }, h('b', `${l.length} evrak`), arama.trim() && ` “${arama.trim()}” için`), secilen.map((k) => h('button.secilen', { type: 'button', 'aria-label': `${ad[k](suzme[k])} süzgecini kaldır`, onclick: () => degis(k, suzme[k]) }, ad[k](suzme[k]), h('span', '×'))), secilen.length > 1 && h('button.baglanti', { type: 'button', onclick: () => { secilen.forEach((k) => { suzme[k] = ''; }); listeCiz(); } }, 'Temizle'),
      h('div.gorunum', secim(Object.fromEntries(Object.entries(SIRA).map(([k, [a]]) => [k, a])), sirala, { 'aria-label': 'Sıralama', onchange: (e) => { sirala = e.target.value; listeCiz(); } }), h('div.ikiz', dugum('liste', 'Liste görünümü'), dugum('kapak', 'Kapak görünümü')))),
    ks.length ? h('div.dizi.kisi-sonuc', ks.map((k) => h('a.cip', { href: `#/kisi/${k.id}` }, ikon('kisi'), k.ad))) : '',
    !l.length ? h('p.bos', S.evrak.size ? 'Bu ölçütlere uyan evrak yok. Bir süzgeci kaldırmayı deneyin.' : 'Henüz evrak yok. "Evrak al" ile ilk dosyayı ekleyin.')
      : gorunum === 'kapak' ? h('ul.kapaklar.genis', parca.map(kapak))
        : h('table', h('thead', h('tr', ['Arşiv no', 'Evrak', 'Kişi', 'Tarih', 'Süre'].map((x) => h('th', { scope: 'col' }, x)))), h('tbody', parca.map((e) => { const al = alinti(e); return h('tr.satir-e', { 'data-id': e.id, onclick: sec(e), ondblclick: () => git(`evrak/${e.id}`) }, h('td.no', e.no), h('td', h('div.ad-hucre', yaprak(e), h('span', h('a', { href: `#/evrak/${e.id}` }, e.ad), h('small', [C.turBul(e.evrakTuru).ad, e.sayi && `Sayı ${e.sayi}`, e.masada && 'dosyalanmadı'].filter(Boolean).join(' · ')), al && h('small.alinti', al)))), h('td', e.kisiId && S.kisi.has(e.kisiId) ? h('a.duz', { href: `#/kisi/${e.kisiId}` }, kisiAdi(e.kisiId)) : '–'), h('td.no', C.tarihYaz(e.tarih || e.gelis)), h('td.no', sureYaz(e) || '–')); }))),
    l.length > sinir ? dugme(`${l.length - sinir} evrak daha göster`, () => { sinir += 200; listeCiz(); }) : '');
    sag.hidden = !l.length; sag.parentElement?.classList.toggle('kapakli', gorunum === 'kapak'); goster(l.find((e) => e.id === secili) || (genis.matches ? l[0] : null));
  };
  const e = h('div.arsiv', baslik('Arşiv', '', dugme('Excel\'den al', excelAl, { ik: 'klasor' }), dugme('Excel\'e aktar', () => excelVer('evrak'), { ik: 'indir' })), h(`div.arsiv-duzen${gorunum === 'kapak' ? '.kapakli' : ''}`, h('details.fasetler', { open: innerWidth > 900 }, h('summary', 'Süzgeçler'), sol), sonuc, sag));
  listeCiz(); return e;
}
async function excelVer(...parca) {
  const s = X.sayfalariKur({ kisiler: kisiler(), evraklar: liste('evrak').sort((a, b) => a.no.localeCompare(b.no)), hatirlatmalar: liste('hatirlatma'), bolumler: S.ayar.bolumler }, new Set(parca)); if (!s.some((x) => x.satirlar.length)) return bilgi('Aktarılacak kayıt yok.');
  try { if (await M.kaydet(`muhurdar-${parca.length > 1 ? 'tum-kayitlar' : { kisi: 'kisiler', evrak: 'evrak-defteri', hatirlatma: 'hatirlatmalar' }[parca[0]]}-${bugun()}.xlsx`, X.excelYaz(s))) bilgi('Excel dosyası kaydedildi. Bu dosya şifreli değildir; paylaşırken dikkat edin.', { sure: 9000 }); } catch (e) { bilgi(`Excel dosyası kaydedilemedi: ${e?.message || e}`, { hata: true }); }
}
function excelAl() {
  const g = h('input', { type: 'file', accept: '.xlsx,.xlsm,.csv,.tsv,.txt', onchange: async () => {
    const f = g.files[0]; if (!f) return;
    try {
      const b = new Uint8Array(await f.arrayBuffer()); if (b[0] === 0xd0 && b[1] === 0xcf) return bilgi('Eski .xls ya da parolalı Excel dosyası okunamıyor. Excel\'de "Farklı kaydet" ile parolasız .xlsx yapın.', { hata: true });
      const p = X.tablodanPlan(O.zipMi(b) ? O.xlsxSayfalari(b) : [{ ad: '', satirlar: C.csvOku(O.yaziCoz(b)) }], { kisiler: liste('kisi'), evraklar: liste('evrak'), hatirlatmalar: liste('hatirlatma'), bolumler: S.ayar.bolumler }, D.yeniId, new Date().toISOString()); const y = p.say;
      const ne = [[y.kisiYeni, 'yeni kişi'], [y.kisi, 'kişide değişiklik'], [y.satir, 'izin, icra, aile gibi bölüm satırı'], [y.evrakYeni, 'yeni evrak satırı'], [y.evrak, 'evrakta değişiklik'], [y.hatYeni, 'yeni hatırlatma'], [y.hat, 'hatırlatmada değişiklik']].filter(([n]) => n);
      if (!ne.length) return bilgi(p.uyari[0] || 'Tabloda yeni ya da değişmiş bilgi yok.', { hata: !!p.uyari.length });
      if (!await pencere('Excel\'den alınsın mı?', (k) => h('div', h('ul', ne.map(([n, a]) => h('li', `${n} ${a}`))), p.uyari.map((x) => h('p.uyari', x)), h('p.soluk', 'Boş hücreler mevcut bilgiyi silmez; tabloda olmayan kayıtlara dokunulmaz.'), h('div.dizi.son', dugme('Vazgeç', () => k(false)), dugme('Al', () => k(true), { tur: 'ana' }))))) return;
      for (const x of p.degisen) { const e = S[x.tur].get(x.id); if (e) Object.assign(e, x); if (!await kaydet(e || x)) return; }
      let ayni = 0; for (const x of p.evrakYeni) { const bayt = new TextEncoder().encode(`${x.metin}\n`); const hash = await ozet(bayt); if (liste('evrak').some((e) => e.dosya?.hash === hash)) { ayni++; continue; } const ad = `${x.alanlar.ad.replace(/[\\/:*?"<>|]+/g, ' ').slice(0, 80)}.txt`; if (!await kaydet({ id: D.yeniId(), tur: 'evrak', no: noVer(), masada: false, yon: 'gelen', gelis: bugun(), eklenme: new Date().toISOString(), kisiId: '', etiket: '', aciklama: '', kaynak: f.name, sonGun: '', gecerlilik: '', evrakTuru: C.turTahmin(x.metin, x.alanlar.ad), metin: x.metin, ...x.alanlar, dosya: { ad, tip: 'text/plain', boyut: bayt.length, hash } }, bayt)) return; }
      await ayarKaydet(); ciz(); tik(); bilgi(`Excel'den alındı.${ayni ? ` ${ayni} evrak satırı zaten kayıtlıydı.` : ''}`);
    } catch (e) { bilgi(`Tablo okunamadı: ${e?.message || e}`, { hata: true }); }
  } }); secTikla(g);
}
const BULGU_AD = { tarih: 'Tarih', sure: 'Süre', tckn: 'TC kimlik no', iban: 'IBAN', tutar: 'Tutar', eposta: 'E-posta', telefon: 'Telefon' };
const KISIYE = { tckn: 'tckn', iban: 'iban', eposta: 'eposta', telefon: 'tel' };
function evrakEkrani(id) {
  const e = S.evrak.get(id); if (!e) return h('p.bos', 'Bu evrak bulunamadı. Silinmiş olabilir.');
  const t = C.turBul(e.evrakTuru); const durum = h('span.soluk', { role: 'status' });
  const yaz = async (a, v) => { if (e[a] === v) return; e[a] = v; if (await kaydet(e)) durum.textContent = 'Kaydedildi'; tik(); };
  const g = (ad, a, oz = {}, ip) => alan(ad, h(oz.uzun ? 'textarea' : 'input', { value: e[a] || '', ...oz, uzun: null, onchange: async (x) => { if (!x.target.checkValidity()) return; const v = x.target.value.trim(); if (a === 'ad' && !v) { x.target.value = e.ad; return; } await yaz(a, v); if (['sonGun', 'gecerlilik'].includes(a)) ciz(); } }), ip);
  const ks = kisiSec(e.kisiId, { onchange: async (x) => { if (x.target.value === '+') { const k = await yeniKisi('', false); if (k) await yaz('kisiId', k.id); ciz(); } else { await yaz('kisiId', x.target.value); ciz(); } } }); ks.append(h('option', { value: '+' }, '+ Yeni kişi ekle')); ks.value = e.kisiId || '';
  const s = C.suz(e.metin, e.gelis); const saklama = t.saklama && `En az ${t.saklama.yil} yıl (${t.saklama.dayanak}), yani ${+(e.tarih || e.gelis).slice(0, 4) + t.saklama.yil} sonuna kadar. Kurumunuzun saklama planı daha uzun süre öngörebilir.`;
  const onizleme = h('div.onizleme', h('p.soluk', 'Açılıyor…')); onizle(e, onizleme);
  const sira = sonListe.indexOf(id); const komsu = (n, ad_, ik) => { const x = sira >= 0 && S.evrak.has(sonListe[sira + n]) ? sonListe[sira + n] : ''; return sonListe.length > 1 && sira >= 0 && h('a.dugme.kare', { ...(x ? { href: `#/evrak/${x}` } : { 'aria-disabled': 'true' }), 'aria-label': ad_, title: ad_ }, ikon(ik)); };
  const yer = h('nav.yer', { 'aria-label': 'Arşivdeki yeri' }, h('button', { type: 'button', onclick: () => suzVeGit({}) }, 'Arşiv'), kisiAdi(e.kisiId) && h('a', { href: `#/kisi/${e.kisiId}` }, kisiAdi(e.kisiId)), h('button', { type: 'button', onclick: () => suzVeGit({ kisi: S.kisi.has(e.kisiId) ? e.kisiId : '', tur: t.id }) }, t.ad), h('span', e.no));
  const omur = [['Geldi', e.gelis, C.tarihYaz(e.gelis)], ['Son işlem', e.sonGun, C.tarihYaz(e.sonGun)], ['Geçerlilik', e.gecerlilik, C.tarihYaz(e.gecerlilik)], ['Saklama sonu', saklamaSonu(e) && `${saklamaSonu(e)}-12-31`, saklamaSonu(e)]].filter(([, g]) => g).sort((a, b) => a[1].localeCompare(b[1]));
  return h('div.evrak-ekran', yer, baslik(e.ad, `${e.dosya.ad} · ${boyutYaz(e.dosya.boyut)}`, komsu(-1, 'Önceki evrak', 'geri'), komsu(1, 'Sonraki evrak', 'ileri'), dugme(TEL ? 'Paylaş' : 'İndir', async () => indir(await D.dosyaOku(e.id), e.dosya.ad, e.dosya.tip), { ik: 'indir' }), dugme('Sil', async () => { if (!await onay('Evrak silinsin mi?', `"${e.ad}" ve dosyası kalıcı olarak silinir${S.ayar.ortak ? ', ortak çalışan bilgisayarlardan da kalkar' : ''}. Geri alınamaz.`)) return; await kaldir(e); git('evraklar'); bilgi('Evrak silindi.'); }, { ik: 'cop' })),
    omur.length > 1 && h('ol.omur', { 'aria-label': 'Evrakın süreleri' }, omur.map(([a, g, v]) => h(`li${g < bugun() ? '.gecmis' : ''}`, h('small', a), h('b', String(v)), g >= bugun() && a !== 'Geldi' && h('small', C.kalanYaz(bugun(), g))))),
    h('div.evrak-duzen', h('div.okuma', onizleme),
      h('div.kunye', e.masada && h('div.dosyala', h('p', 'Okunan bilgiler aşağıya yazıldı. Kontrol edip dosyalayın.'), dugme('Dosyala', async () => { await yaz('masada', false); const s2 = liste('evrak').find((x) => x.masada); git(s2 ? `evrak/${s2.id}` : 'masa'); bilgi(s2 ? 'Dosyalandı. Sıradaki evrak açıldı.' : 'Dosyalandı. Masanız boş.'); }, { tur: 'ana', ik: 'tik' })),
        h('section', h('div.bas', h('h2', 'Künye'), durum), g('Evrak adı', 'ad', { maxlength: 200 }), h('div.ikili', alan('Kişi', ks), alan('Tür', secim(Object.fromEntries(C.TURLER.map((x) => [x.id, x.ad])), e.evrakTuru, { onchange: async (x) => { await yaz('evrakTuru', x.target.value); ciz(); } }))),
          h('div.ikili', g('Son işlem günü', 'sonGun', { type: 'date' }), g('Geçerlilik bitişi', 'gecerlilik', { type: 'date' })), t.not && h('p.ipucu', t.not), saklama && h('p.ipucu', `Saklama: ${saklama}`),
          h('div.ikili', g('Evrak tarihi', 'tarih', { type: 'date' }), g('Geliş / tebliğ tarihi', 'gelis', { type: 'date', required: true })), h('div.ikili', g('Sayı', 'sayi'), g('Kurum', 'kurum')), g('Konu', 'konu'),
          h('div.ikili', alan('Yön', secim({ gelen: 'Gelen', giden: 'Giden', ic: 'Kurum içi' }, e.yon, { onchange: (x) => yaz('yon', x.target.value) })), g('Etiketler', 'etiket', { placeholder: 'acil, 2027…' })), g('Notlar', 'aciklama', { uzun: true, rows: 3 }), e.kaynak && h('p.ipucu', 'Kaynak: ', /^https?:\/\//.test(e.kaynak) ? h('a', { href: e.kaynak, target: '_blank', rel: 'noopener noreferrer' }, e.kaynak) : e.kaynak),
          dugme('Bu evrak için hatırlatma kur', () => hatirlatmaPenceresi({ baslik: e.ad, evrakId: e.id, kisiId: e.kisiId }), { ik: 'zil' })),
        h('section', h('h2', 'Belgede bulunanlar'), e.okumaNotu && h('p.ipucu', e.okumaNotu), s.bulgu.length ? bulguListesi(s.bulgu, { tarih: async (a, d) => { await yaz(a, d); ciz(); }, kisi: S.kisi.get(e.kisiId) }) : h('p.bos', 'Tarih, tutar, TC no gibi bir bilgi bulunamadı.')),
        s.ozet.length ? h('section', h('h2', 'İşe yarar satırlar'), h('ul.ozet', s.ozet.map((x) => h('li', x)))) : null,
        h('section.muhur-kutu', muhur(e.dosya.hash, 132), h('div', h('h2', 'Mühür'), h('p.soluk', 'Bu desen dosyanın içeriğinden üretildi. İçerik değişirse desen de değişir.'), h('code', e.dosya.hash), dugme('Mührü doğrula', async () => { const b = await D.dosyaOku(e.id).catch(() => null); const ok = b && await ozet(b) === e.dosya.hash; bilgi(ok ? 'Mühür sağlam: dosya alındığı günkü gibi.' : 'Mühür tutmuyor: dosya hasarlı.', { hata: !ok }); }))))));
}
function bulguListesi(l, { tarih, kisi }) {
  return h('ul.bulgular', l.slice(0, 40).map((b) => h('li', h('div', h('span', BULGU_AD[b.tur]), h('strong', ['tarih', 'sure'].includes(b.tur) ? C.tarihYaz(b.deger) : b.deger), h('small', b.baglam)), h('div.dizi',
    ['tarih', 'sure'].includes(b.tur) && b.anlam !== 'dogum' && b.deger >= bugun() && tarih && [h('button.kucuk', { type: 'button', onclick: () => tarih('sonGun', b.deger) }, 'Son gün yap'), h('button.kucuk', { type: 'button', onclick: () => tarih('gecerlilik', b.deger) }, 'Geçerlilik yap')],
    ['tarih', 'sure'].includes(b.tur) && !tarih && b.deger >= bugun() && h('button.kucuk', { type: 'button', onclick: () => hatirlatmaPenceresi({ baslik: b.baglam.replace(/…/g, '').slice(0, 120), tarih: b.deger, once: [7, 1, 0] }) }, 'Hatırlat'),
    KISIYE[b.tur] && kisi && kisi.d?.[KISIYE[b.tur]] !== b.deger && h('button.kucuk', { type: 'button', onclick: async (e) => { const a = KISIYE[b.tur]; if (kisi.d?.[a] && !await onay('Üzerine yazılsın mı?', `${kisi.ad} için kayıtlı ${BULGU_AD[b.tur]}: ${kisi.d[a]}. Yerine ${b.deger} yazılacak.`, 'Üzerine yaz')) return; kisi.d = { ...kisi.d, [a]: b.deger }; if (await kaydet(kisi)) { e.target.remove(); bilgi(`${kisi.ad} kaydına işlendi.`); } } }, 'Kişiye işle'),
    h('button.kucuk', { type: 'button', onclick: () => kopyala(b.deger) }, 'Kopyala')))));
}
const kopyala = async (s) => { try { await navigator.clipboard.writeText(s); bilgi('Kopyalandı.'); } catch { bilgi('Kopyalanamadı.', { hata: true }); } };
async function onizle(e, kutu) {
  let b; try { b = await D.dosyaOku(e.id); } catch { b = null; }
  if (!b) return kutu.replaceChildren(h('p.bos', 'Dosya okunamadı; hasarlı olabilir.')); if (!kutu.isConnected && rota()[1] !== e.id) return;
  const url = (tip) => { const u = URL.createObjectURL(new Blob([b], { type: tip })); urller.push(u); return u; }; const u = O.uzanti(e.dosya.ad); const c = [];
  if (TEL && !O.gorselMi(e.dosya.ad)) { const d = dugme('Belgeyi aç', () => M.goster(e.dosya.ad, b), { ik: 'evrak' }); c.push(d); M.kapak(e.dosya.ad, b).then((k) => { if (k && d.isConnected) { const i = h('img.kapak-resmi', { src: `data:image/png;base64,${k}`, alt: `${e.ad}, ilk sayfa`, onclick: () => M.goster(e.dosya.ad, b) }); d.before(i); } }).catch(() => {}); }
  else if (u === 'pdf') { const p = url('application/pdf'); c.push(h('iframe', { src: p, title: e.ad }), h('a.yeni-sekme', { href: p, target: '_blank' }, 'PDF\'yi ayrı pencerede aç')); }
  else if (O.gorselMi(e.dosya.ad)) c.push(h('img', { src: url(e.dosya.tip || `image/${u === 'jpg' ? 'jpeg' : u}`), alt: e.ad }));
  else if (/^(mp4|webm|mov)$/.test(u)) c.push(h('video', { src: url(e.dosya.tip || 'video/mp4'), controls: true })); else if (/^(mp3|wav|ogg|m4a|opus)$/.test(u)) c.push(h('audio', { src: url(e.dosya.tip || 'audio/mpeg'), controls: true }));
  let ic = []; try { ic = O.icindekiler(b, e.dosya.ad); } catch { /* bozuk arşiv: liste boş kalır */ }
  if (ic.length) c.push(h('details.icindekiler', { open: true }, h('summary', `Paketin içinde ${ic.length} dosya`), h('ul', ic.map((f) => h('li', h('span', f.ad, h('small', boyutYaz(f.boyut))), h('button.kucuk', { type: 'button', onclick: () => evrakAl([new File([f.al()], f.ad.split('/').pop())], { kisiId: e.kisiId, kaynak: `${e.no} içinden` }) }, 'Ayrı evrak yap'))))));
  if (e.metin?.trim()) c.push(h('details.metin', { open: !['pdf'].includes(u) && !O.gorselMi(e.dosya.ad) }, h('summary', 'Belgenin yazısı'), h('pre', e.metin.slice(0, 60000)), dugme('Yazıyı kopyala', () => kopyala(e.metin))));
  if (!c.length) c.push(h('p.bos', e.okumaNotu || 'Bu biçim burada gösterilemiyor. İndirip kendi programında açabilirsiniz.'));
  kutu.replaceChildren(...c);
}

/* ================= Kişiler ================= */
function yeniKisi(ad = '', gitsin = true) {
  return pencere('Yeni kişi', (k) => { const a = h('input', { required: true, value: ad, maxlength: 120, autocomplete: 'off' }); return h('form', { onsubmit: async (e) => { e.preventDefault(); const y = { id: D.yeniId(), tur: 'kisi', ad: a.value.trim(), d: {}, eklenme: new Date().toISOString() }; if (y.ad && await kaydet(y)) k(y); } }, alan('Ad soyad', a), h('div.dizi.son', h('button.dugme.ana', { type: 'submit' }, 'Kişiyi ekle'))); }).then((k) => { if (k && gitsin) git(`kisi/${k.id}`); return k; });
}
const basHarf = (k) => h('span.bas-harf', { 'aria-hidden': 'true' }, k.ad.split(/\s+/).filter(Boolean).map((x) => x[0]).slice(0, 2).join('').toLocaleUpperCase('tr'));
function kisilerEkrani() {
  const say = {}; const mas = {}; liste('evrak').forEach((e) => { say[e.kisiId] = (say[e.kisiId] || 0) + 1; }); olaylar().forEach((o) => { if (o.kisiId) mas[o.kisiId] ||= o; }); const l = kisiler();
  const kutu = h('div.kisi-dizin'); const harf = (k) => (k.ad[0] || '#').toLocaleUpperCase('tr'); const satir = (k) => h('li', h('a', { href: `#/kisi/${k.id}` }, basHarf(k), h('strong', k.ad), h('span.gorev', [k.d?.unvan, k.d?.birim].filter(Boolean).join(', ') || 'Görev bilgisi girilmedi'), h('span.no', k.d?.sicil ? `Sicil ${k.d.sicil}` : ''), h('span.no', `${say[k.id] || 0} evrak`), h('span.no', mas[k.id] && h(`span.sure.${aciliyet(mas[k.id].tarih)}`, { title: mas[k.id].baslik }, C.kalanYaz(bugun(), mas[k.id].tarih)))));
  const doldur = (q = '') => { const g = new Map(); for (const k of l) if (C.sade(`${k.ad} ${k.d?.unvan || ''} ${k.d?.birim || ''} ${k.d?.sicil || ''}`).includes(C.sade(q))) g.set(harf(k), [...(g.get(harf(k)) || []), k]);
    kutu.replaceChildren(g.size > 3 ? h('div.harfler', { role: 'group', 'aria-label': 'Harfe git' }, [...g.keys()].map((x) => h('button', { type: 'button', onclick: () => $(`#harf-${x.codePointAt(0)}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, x))) : '', ...[...g].map(([x, ks]) => h('section.harf', { id: `harf-${x.codePointAt(0)}` }, h('h2', x), h('ul.kisiler', ks.map(satir)))), g.size ? '' : h('p.bos', 'Bu ada uyan kişi yok.')); }; doldur();
  return h('div', baslik('Kişiler', `${l.length} kişi`, dugme('Excel\'den al', excelAl, { ik: 'klasor' }), dugme('Excel\'e aktar', () => excelVer('kisi'), { ik: 'indir' }), dugme('Yeni kişi', () => yeniKisi(), { tur: 'ana', ik: 'arti' })), l.length ? [h('input.liste-ara', { type: 'search', placeholder: 'Ada, unvana, sicile göre süz', 'aria-label': 'Kişileri süz', oninput: (e) => doldur(e.target.value) }), kutu] : h('p.bos', 'Kişi ekleyin ya da Excel/CSV listenizi "Excel\'den al" ile bir kerede alın.'));
}
const GIRDI = { metin: {}, uzun: {}, tarih: { type: 'date' }, sayi: { type: 'number', step: 'any' }, para: { inputmode: 'decimal' }, tckn: { inputmode: 'numeric', maxlength: 11 }, iban: { maxlength: 32 }, tel: { type: 'tel' }, eposta: { type: 'email' } };
const TIPLER = { metin: 'Yazı', uzun: 'Uzun yazı', tarih: 'Tarih', sayi: 'Sayı', para: 'Tutar', tckn: 'TC kimlik no', iban: 'IBAN', tel: 'Telefon', eposta: 'E-posta' };
function alanGirdisi(f, deger, yaz) {
  const uyari = h('small.uyari', { role: 'alert' });
  const g = h(f.tip === 'uzun' ? 'textarea' : 'input', { ...GIRDI[f.tip], rows: f.tip === 'uzun' ? 2 : null, value: deger || '', onchange: () => {
    let v = g.value.trim(); if (g.validity.badInput) { uyari.textContent = 'Bu değer geçerli değil, kaydedilmedi.'; return; }
    uyari.textContent = v && f.tip === 'tckn' && !C.tcknGecerli(v) ? 'Bu TC kimlik numarası denetimden geçmiyor; rakamları kontrol edin.' : v && f.tip === 'iban' && !C.ibanGecerli(v) ? 'IBAN denetimden geçmiyor; rakamları kontrol edin.' : v && f.tip === 'eposta' && !g.validity.valid ? 'E-posta adresi eksik görünüyor.' : '';
    if (f.tip === 'iban' && C.ibanGecerli(v)) g.value = v = C.ibanYaz(v); yaz(v);
  } });
  return h('label.alan', h('span', f.ad, f.tip === 'tarih' && f.hatirlat && f.hatirlat !== 'yok' && h('span.zil', { title: 'Bu tarih bildirim gönderir' }, ikon('zil'))), g, uyari);
}
function kisiEkrani(id) {
  const k = S.kisi.get(id); if (!k) return h('p.bos', 'Bu kişi bulunamadı. Silinmiş olabilir.'); k.d ||= {};
  const durum = h('span.soluk', { role: 'status' }); const yaz = async () => { if (await kaydet(k)) { durum.textContent = 'Kaydedildi'; tik(); } };
  const bolum = (b) => {
    if (!b.tekrarli) return h('section.bolum', { id: `b-${b.id}` }, h('h2', b.ad), h('div.izgara', b.alanlar.map((f) => alanGirdisi(f, k.d[f.id], (v) => { k.d[f.id] = v; yaz(); }))));
    const sat = (k.d[b.id] ||= []); return h('section.bolum', { id: `b-${b.id}` }, h('div.bas', h('h2', b.ad), dugme('Satır ekle', () => { sat.push({ _id: D.yeniId() }); yaz(); ciz(); }, { ik: 'arti' })), sat.length ? sat.map((s) => h('div.satir', h('div.izgara', b.alanlar.map((f) => alanGirdisi(f, s[f.id], (v) => { s[f.id] = v; yaz(); }))), h('button.kucuk', { type: 'button', 'aria-label': 'Satırı sil', onclick: () => { const i = sat.indexOf(s); sat.splice(i, 1); yaz(); ciz(); bilgi('Satır silindi.', { eylem: ['Geri al', () => { sat.splice(i, 0, s); yaz(); ciz(); }] }); } }, 'Satırı sil'))) : h('p.bos', 'Kayıt yok.'));
  };
  const ev = liste('evrak').filter((e) => e.kisiId === id).sort((a, b) => b.eklenme.localeCompare(a.eklenme)); const ol = olaylar().filter((o) => o.kisiId === id);
  return h('div.kisi-ekran', h('div.ekran-bas', h('div.kisi-ad', basHarf(k), h('div', h('input.ad', { value: k.ad, 'aria-label': 'Ad soyad', maxlength: 120, onchange: (e) => { const v = e.target.value.trim(); if (!v) { e.target.value = k.ad; return; } k.ad = v; yaz(); } }), h('p', [k.d.unvan, k.d.birim].filter(Boolean).join(' · ') || 'Görev bilgisi girilmedi', ' ', durum))),
    h('div.dizi', dugme('Hatırlatma', () => hatirlatmaPenceresi({ kisiId: id }), { ik: 'zil' }), !TEL && dugme('Yazdır', () => window.print(), { ik: 'yazdir' }), dugme('Sil', async () => { if (!await onay('Kişi silinsin mi?', `${k.ad} ve girilen tüm bilgileri silinir. ${ev.length} evrakı silinmez, kişisiz kalır.`)) return; for (const e of ev) { e.kisiId = ''; await kaydet(e); } for (const r of liste('hatirlatma').filter((x) => x.kisiId === id)) { r.kisiId = ''; await kaydet(r); } await kaldir(k); git('kisiler'); bilgi('Kişi silindi.'); }, { ik: 'cop' }))),
    h('div.kisi-duzen', h('div.icindekiler-kisi', { role: 'group', 'aria-label': 'Dosyanın bölümleri' }, [['b-evrak', 'Evrakları', ev.length], ol.length && ['b-tarih', 'Yaklaşan tarihler', ol.length], ...S.ayar.bolumler.map((b) => [`b-${b.id}`, b.ad, b.tekrarli ? (k.d[b.id] || []).length : ''])].filter(Boolean).map(([i, a, n]) => h('button', { type: 'button', onclick: () => document.getElementById(i)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, h('span', a), n !== '' && h('b', String(n))))), h('div',
    h('section.bolum', { id: 'b-evrak' }, h('div.bas', h('h2', 'Evrakları'), dugme('Bu kişiye evrak al', () => girdiSec(), { ik: 'arti' })), ev.length ? h('ul.kagitlar', ev.map(kagit)) : h('p.bos', TEL ? 'Bu kişiye bağlı evrak yok.' : 'Bu kişiye bağlı evrak yok. Dosyayı bu sayfaya sürükleyip bırakabilirsiniz.')),
    ol.length ? h('section.bolum', { id: 'b-tarih' }, h('h2', 'Yaklaşan tarihler'), h('ul.olaylar', ol.slice(0, 8).map(olaySatiri))) : null,
    S.ayar.bolumler.map(bolum), h('p.ipucu', 'Bölüm ve alanları ', h('a', { href: '#/ayarlar' }, 'Ayarlar'), ' ekranından ekleyip değiştirebilirsiniz. Zil işaretli tarihler bildirim gönderir.'))));
}
/* ================= Bildirimler ================= */
function bildirimEkrani() {
  const a = S.ayar; const z = a.ozet; const degis = async (f) => { f(); S.bd.sonOzet = C.sonOzetVakti(a.ozet, new Date()); await ayarKaydet(); await bdKaydet(); ciz(); }; const o = olaylar(); const oto = h('input', { type: 'checkbox', onchange: () => M.otomatik(oto.checked) }); if (!TEL) M.otomatik().then((v) => { oto.checked = v; }); const izin = h('p.durum', 'Bildirim izni denetleniyor…'); if (TEL) M.izin().then((v) => { izin.className = v ? 'durum granted' : 'uyari'; izin.textContent = v ? 'Bildirimler açık.' : 'Bildirimler kapalı. iPhone Ayarlar > Mühürdar > Bildirimler bölümünden izin verin.'; if (!v) izin.after(dugme('iPhone ayarlarını aç', () => M.ayarlar())); }); const h_ = liste('hatirlatma').sort((x, y) => x.tarih.localeCompare(y.tarih));
  return h('div', baslik('Bildirimler', 'Süreler, geçerlilikler ve kendi hatırlatmalarınız', dugme('Takvime aktar', takvimeAktar, { ik: 'takvim' }), dugme('Yeni hatırlatma', () => hatirlatmaPenceresi(), { tur: 'ana', ik: 'arti' })),
    h('div.iki-sutun', h('div', h('section', h('h2', 'Yaklaşanlar'), o.length ? h('ul.olaylar', o.slice(0, 60).map(olaySatiri)) : h('p.bos', 'Takip edilen bir tarih yok.')),
      h('section', h('h2', 'Hatırlatmalarım'), h_.length ? h('ul.sade', h_.map((r) => h('li', h('span', h('strong', r.baslik), h('small', [C.tarihYaz(r.tarih), r.saat, C.TEKRARLAR[r.tekrar], kisiAdi(r.kisiId)].filter(Boolean).join(' · '))), h('button.kucuk', { type: 'button', onclick: () => hatirlatmaPenceresi(r) }, 'Düzenle')))) : h('p.bos', 'Kendi hatırlatmanızı ekleyin: günlük, haftalık, aylık ya da yıllık tekrarlanabilir.'))),
    h('div', h('section', h('h2', 'Düzenli bildirim'), TEL ? izin : h('p.durum.granted', 'Masaüstü bildirimleri açık.'), h('p', TEL ? 'Bildirimler uygulama kapalıyken ve internet yokken de gelir. iPhone en çok 64 bildirimi sıraya aldığı için uygulamayı arada bir açmanız yeterli; liste yenilenir.' : 'Pencereyi kapatsanız da Mühürdar saatin yanındaki simgede çalışır ve haber verir. Bilgisayar kapalıysa bildirim, oturum açıldığında gelir.'), dugme('Deneme bildirimi gönder', () => M.deneme(), { ik: 'zil' }), !TEL && h('label.tik', oto, 'Windows açılınca kendiliğinden başla'),
      h('div.ikili', alan('Özet sıklığı', secim({ gun: 'Her gün', isgunu: 'Hafta içi her gün', hafta: 'Haftada bir', ay: 'Ayın ilk günü', kapali: 'Özet gönderme' }, z.siklik, { onchange: (e) => degis(() => { z.siklik = e.target.value; }) })), z.siklik !== 'kapali' && alan('Özet saati', h('input', { type: 'time', required: true, value: z.saat, onchange: (e) => e.target.value && degis(() => { z.saat = e.target.value; }) }))),
      z.siklik === 'hafta' && alan('Gün', secim({ 1: 'Pazartesi', 2: 'Salı', 3: 'Çarşamba', 4: 'Perşembe', 5: 'Cuma', 6: 'Cumartesi', 0: 'Pazar' }, z.haftaGunu, { onchange: (e) => degis(() => { z.haftaGunu = +e.target.value; }) })),
      alan('Süre bildirimlerinin saati', h('input', { type: 'time', required: true, value: a.saat, onchange: (e) => e.target.value && degis(() => { a.saat = e.target.value; }) }), 'Son gün, geçerlilik ve kişi tarihleri bu saatte haber verilir.'),
      h('label.tik', h('input', { type: 'checkbox', checked: a.ses, onchange: (e) => degis(() => { a.ses = e.target.checked; }) }), 'Sesli uyar'), h('label.tik', h('input', { type: 'checkbox', checked: a.gizliAd, onchange: (e) => degis(() => { a.gizliAd = e.target.checked; }) }), 'Bildirimde ad ve evrak bilgisi gösterme')),
    h('section', h('h2', 'Gönderilenler'), S.bd.gecmis.length ? h('ul.sade', S.bd.gecmis.slice(0, 25).map((g) => h('li', h('a', { href: `#/${g.hedef}` }, h('strong', g.baslik), h('small', `${new Date(g.z).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · ${g.alt}`))))) : h('p.bos', 'Henüz bildirim gönderilmedi.')))));
}

/* ================= Web süzgeci ================= */
const web = { metin: '', url: '', ad: '' };
function suzgeceGonder(yazi) {
  const m = yazi.match(/^KAYNAK: (\S+)\nBAŞLIK: ([^\n]*)\n\n([\s\S]*)$/); Object.assign(web, m ? { url: m[1], ad: m[2], metin: m[3] } : { url: '', ad: '', metin: yazi }); git('suzgec');
}
// Yer imi: sayfanın seçili kısmını ya da ana metnini kaynağıyla birlikte panoya koyar.
const YERIMI = `javascript:(()=>{const s=String(getSelection()).trim(),k=document.querySelector('article,main,[role=main]')||document.body,t='KAYNAK: '+location.href+'\\nBAŞLIK: '+document.title.replace(/\\s+/g,' ')+'\\n\\n'+(s||k.innerText);(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>alert('Alındı. Mühürdar programında Ctrl+V yapın.'),()=>prompt('Kopyalayın (Ctrl+C):',t))})()`;
function suzgecEkrani() {
  const sonuc = h('div'); const m = h('textarea', { rows: 10, value: web.metin, placeholder: 'Web sayfasında Ctrl+A, Ctrl+C yapıp buraya yapıştırın.', oninput: () => { web.metin = m.value; }, onpaste: (e) => {
    const ht = e.clipboardData.getData('text/html'); const d = e.clipboardData.getData('text/plain'); if (d.startsWith('KAYNAK: ')) { e.preventDefault(); return suzgeceGonder(d); }
    if (ht) { const src = ht.match(/SourceURL:(\S+)/)?.[1]; if (src && !u.value) web.url = u.value = src; } setTimeout(suz_, 0);
  } }); const u = h('input', { type: 'url', value: web.url, placeholder: 'https://…', oninput: () => { web.url = u.value.trim(); } });
  const suz_ = () => {
    web.metin = m.value; if (!web.metin.trim()) return sonuc.replaceChildren(h('p.bos', 'Süzülecek yazı yok.'));
    const s = C.suz(web.metin, bugun()); const kutular = s.ozet.map((x) => { const c = h('input', { type: 'checkbox', checked: true }); return [c, x]; }); const ad = h('input', { value: web.ad || (C.baslikSatiri(web.metin) || 'Web notu').slice(0, 120), maxlength: 200, oninput: () => { web.ad = ad.value; } }); const ki = kisiSec('');
    const kaydetWeb = (tam) => { const p = kutular.filter(([c]) => c.checked).map(([, x]) => `• ${x}`); const govde = tam ? web.metin : [p.join('\n'), s.bulgu.length ? `Bulunanlar\n${s.bulgu.map((b) => `${BULGU_AD[b.tur]}: ${['tarih', 'sure'].includes(b.tur) ? `${C.tarihYaz(b.deger)} (${b.baglam})` : b.deger}`).join('\n')}` : ''].filter(Boolean).join('\n\n');
      if (!govde.trim()) return bilgi('Kaydedilecek satır seçilmedi.'); const a = ad.value.trim() || 'Web notu'; evrakAl([new File([`${a}\n${web.url ? `Kaynak: ${web.url}\n` : ''}\n${govde}\n`], `${a.replace(/[\\/:*?"<>|]+/g, ' ').slice(0, 80)}.txt`, { type: 'text/plain' })], { ad: a, kaynak: web.url, kisiId: ki.value }); };
    sonuc.replaceChildren(h('div.iki-sutun', h('section', h('h2', 'İşe yarar satırlar'), kutular.length ? h('ul.sade.secmeli', kutular.map(([c, x]) => h('li', h('label.tik', c, x)))) : h('p.bos', 'Süre, ücret, belge ya da başvuru bilgisi içeren cümle bulunamadı.'), alan('Kayıt adı', ad), alan('Kişi', ki), h('div.dizi', dugme('Süzüleni evrak yap', () => kaydetWeb(false), { tur: 'ana' }), dugme('Tüm metni sakla', () => kaydetWeb(true)))), h('section', h('h2', 'Bulunan bilgiler'), s.bulgu.length ? bulguListesi(s.bulgu, {}) : h('p.bos', 'Tarih, tutar, iletişim bilgisi bulunamadı.'))));
  };
  const yi = h('a.dugme', { draggable: true, onclick: (e) => { e.preventDefault(); bilgi('Bu düğmeyi yer imleri çubuğuna sürükleyin.'); } }, ikon('suzgec'), 'Mühürdar\'a topla'); yi.setAttribute('href', YERIMI);
  if (web.metin) setTimeout(suz_, 0);
  return h('div', baslik('Web süzgeci', 'Tarayıcıda bulduğunuz bilginin iş gören kısmını ayıklar'), h('section', alan('Sayfadan yapıştırın', m), h('div.ikili', alan('Kaynak adresi', u), h('div.alan.alt', dugme('Süz', suz_, { tur: 'ana', ik: 'suzgec' }))), !TEL && h('div.yerimi', yi, h('p', 'Yer imleri çubuğunuza sürükleyin (çubuk gizliyse Ctrl+Shift+B). Herhangi bir sayfada tıkladığınızda yazıyı ve adresini kopyalar; burada Ctrl+V yeterli.'))), sonuc);
}

/* ================= Ayarlar ================= */
async function yedekle() {
  let p; if (!parolali) { p = await pencere('Yedeğe parola koyun', (k) => h('div', h('p', TEL ? 'Yedek telefondan çıkacağı için parolayla korunması iyi olur. Bu parola yalnızca bu yedek dosyasını açar.' : 'Yedek bilgisayardan çıkabileceği için parolayla korunması iyi olur. Bu parola yalnızca bu yedek dosyasını açar.'), parolaFormu(k, 'Parolalı yedek al'), h('button.baglanti', { type: 'button', onclick: () => k('') }, 'Parolasız al'))); if (p === undefined) return; }
  try {
    const r = await M.kaydet(`muhurdar-yedek-${bugun()}.muhurdar`, await D.yedekAl(p)); if (!r) return;
    S.ayar.sonYedek = bugun(); await ayarKaydet(); ciz(); bilgi(parolali || p ? 'Şifreli yedek kaydedildi. Açmak için parolanız gerekir.' : 'Yedek kaydedildi. Parolasız olduğu için dosyayı ele geçiren herkes açabilir.', { sure: 9000 });
  } catch (e) { bilgi(`Yedek alınamadı: ${e?.message || e}`, { hata: true }); }
}
let parolali = false;
function yedektenDon() {
  const g = h('input', { type: 'file', onchange: async () => {
    const f = g.files[0]; if (!f) return; const b = new Uint8Array(await f.arrayBuffer());
    if ((S.evrak.size || S.kisi.size) && !await onay('Yedekten dönülsün mü?', `Şu anki ${S.evrak.size} evrak ve ${S.kisi.size} kişi silinir, yerine yedekteki veriler gelir. Emin değilseniz önce yedek alın.`, 'Yedekten dön')) return;
    let p; for (;;) { try { const r = await D.yedektenDon(b, p); if (r === 'tamam') { location.reload(); return; } p = await parolaSor('Yedeğin parolası'); if (!p) return; } catch (e) { bilgi(e.message, { hata: true }); if (!p) return; p = await parolaSor('Yedeğin parolası'); if (!p) return; } }
  } }); secTikla(g);
}
const parolaSor = (b) => pencere(b, (k) => { const p = h('input', { type: 'password', required: true, autocomplete: 'current-password' }); return h('form', { onsubmit: (e) => { e.preventDefault(); k(p.value); } }, alan('Parola', p), h('div.dizi.son', h('button.dugme.ana', { type: 'submit' }, 'Devam'))); });
const yeniParola = (b, dugmeYazi) => pencere(b, (k) => parolaFormu(k, dugmeYazi));
function parolaFormu(k, dugmeYazi) {
  const p = h('input', { type: 'password', required: true, minlength: 10, autocomplete: 'new-password' }); const p2 = h('input', { type: 'password', required: true, autocomplete: 'new-password' }); const u = h('p.uyari', { role: 'alert' });
  return h('form', { onsubmit: (e) => { e.preventDefault(); if (p.value !== p2.value) { u.textContent = 'İki parola aynı değil.'; return; } k(p.value); } }, alan('Parola', p, 'En az 10 karakter. Birkaç sözcükten oluşan bir cümle iyi bir seçimdir.'), alan('Parola, yeniden', p2), h('p.ipucu', 'Parolayı unutursanız evraklar açılamaz; sıfırlama yolu yoktur. Güvenli bir yere yazın.'), u, h('div.dizi.son', h('button.dugme.ana', { type: 'submit' }, dugmeYazi)));
}
async function mevcutParola() { const p = await parolaSor('Şu anki parolanız'); if (!p) return false; if (await D.kilitAc(await D.anahtarOku(), p)) return true; bilgi('Parola yanlış.', { hata: true }); return false; }
function bolumDuzenle() {
  const a = S.ayar; const k = async (y = true) => { await ayarKaydet(); if (y) ciz(); }; const tasi = (d, i, n) => { const [x] = d.splice(i, 1); d.splice(i + n, 0, x); k(); };
  return h('div.sema', a.bolumler.map((b, bi) => h('details', { open: b.id === bolumDuzenle.acik, ontoggle: (e) => { if (e.target.open) bolumDuzenle.acik = b.id; } }, h('summary', b.ad, h('small', `${b.alanlar.length} alan${b.tekrarli ? ' · çok satırlı' : ''}`)),
    h('div.ikili', alan('Bölüm adı', h('input', { value: b.ad, maxlength: 60, onchange: (e) => { b.ad = e.target.value.trim() || b.ad; k(); } })), h('div.alan.alt', h('div.dizi', h('button.kucuk', { type: 'button', disabled: !bi, onclick: () => tasi(a.bolumler, bi, -1) }, 'Yukarı'), h('button.kucuk', { type: 'button', disabled: bi === a.bolumler.length - 1, onclick: () => tasi(a.bolumler, bi, 1) }, 'Aşağı'), h('button.kucuk', { type: 'button', onclick: async () => { if (await onay('Bölüm kaldırılsın mı?', `"${b.ad}" tüm kişilerde görünmez olur ve bildirim göndermez.`, 'Kaldır')) { a.bolumler.splice(bi, 1); k(); } } }, 'Bölümü kaldır')))),
    h('ul.alanlar', b.alanlar.map((f, i) => h('li', h('input', { value: f.ad, 'aria-label': 'Alan adı', maxlength: 60, onchange: (e) => { f.ad = e.target.value.trim() || f.ad; k(false); } }), secim(TIPLER, f.tip, { 'aria-label': 'Alan türü', onchange: (e) => { f.tip = e.target.value; k(); } }),
      f.tip === 'tarih' ? secim({ yok: 'Bildirim yok', tek: 'Günü gelince bildir', yillik: 'Her yıl bildir' }, f.hatirlat || 'yok', { 'aria-label': 'Bildirim', onchange: (e) => { f.hatirlat = e.target.value; f.once ||= [7, 1, 0]; k(); } }) : h('span'),
      f.tip === 'tarih' && f.hatirlat && f.hatirlat !== 'yok' ? h('input', { value: (f.once || []).join(', '), 'aria-label': 'Kaç gün önce', title: 'Kaç gün önce haber verilsin? Virgülle ayırın; 0 aynı gün.', onchange: (e) => { const v = [...new Set(e.target.value.split(/[\s,;]+/).filter((x) => /^\d{1,3}$/.test(x)).map(Number))].sort((x, y) => y - x); f.once = v.length ? v : [0]; e.target.value = f.once.join(', '); k(false); } }) : h('span'),
      h('div.dizi', h('button.kucuk', { type: 'button', disabled: !i, 'aria-label': 'Alanı yukarı taşı', onclick: () => tasi(b.alanlar, i, -1) }, '↑'), h('button.kucuk', { type: 'button', disabled: b.alanlar.length < 2, onclick: async () => { if (await onay('Alan kaldırılsın mı?', `"${f.ad}" tüm kişilerde görünmez olur.`, 'Kaldır')) { b.alanlar.splice(i, 1); k(); } } }, 'Kaldır'))))),
    dugme('Alan ekle', () => { b.alanlar.push({ id: `o${D.yeniId()}`, ad: 'Yeni alan', tip: 'metin' }); k(); }, { ik: 'arti' }))),
  h('div.dizi', dugme('Bölüm ekle', () => { const id = `b${D.yeniId()}`; bolumDuzenle.acik = id; a.bolumler.push({ id, ad: 'Yeni bölüm', alanlar: [{ id: `o${D.yeniId()}`, ad: 'Yeni alan', tip: 'metin' }] }); k(); }, { ik: 'arti' }), dugme('Çok satırlı bölüm ekle', () => { const id = `b${D.yeniId()}`; bolumDuzenle.acik = id; a.bolumler.push({ id, ad: 'Yeni liste', tekrarli: true, alanlar: [{ id: `o${D.yeniId()}`, ad: 'Yeni alan', tip: 'metin' }] }); k(); }, { ik: 'arti' })));
}
function ayarEkrani() {
  const a = S.ayar; const yuz = h('input', { type: 'checkbox', onchange: async () => { yuz.checked = await M.yuzKilidi(yuz.checked); } }); if (TEL) M.yuzKilidi().then((v) => { yuz.checked = v; }); const ornek = [...liste('kisi'), ...liste('evrak'), ...liste('hatirlatma')].filter((x) => x.ornek);
  return h('div.ayar-ekran', baslik('Ayarlar'), h('section', h('h2', 'Kişi bölümleri'), h('p.soluk', 'Her kişinin sayfasında görünecek bölümleri ve alanları siz belirlersiniz. Tarih alanlarına bildirim bağlayabilir, kaç gün önce haber verileceğini virgülle yazabilirsiniz.'), bolumDuzenle()),
    h('div.iki-sutun', h('section', h('h2', 'Gizlilik ve kilit'), h('p', parolali ? 'Parola açık. Evraklar parolanız olmadan okunamaz.' : TEL ? 'Ek parola yok. Evraklar bu telefonun Anahtar Zinciri ile şifrelidir.' : 'Parola yok. Bu Windows hesabını kullanan herkes evrakları açabilir.'), TEL && h('label.tik', yuz, 'Açarken Face ID, Touch ID ya da telefon parolasını sor'), h('div.dizi', TEL && parolali && dugme('Şimdi kilitle', kilitle, { ik: 'kilit' }), dugme(parolali ? 'Parolayı değiştir' : 'Parola koy', async () => { if (parolali && !await mevcutParola()) return; const p = await yeniParola(parolali ? 'Yeni parola' : 'Parola koy', 'Kaydet'); if (!p) return; await D.parolaDegistir(p); parolali = true; ciz(); bilgi('Parola kaydedildi. Eski yedekler eski hâliyle açılır; yeni bir yedek alın.'); }, { tur: parolali ? '' : 'ana', ik: 'kilit' }), parolali && dugme('Parolayı kaldır', async () => { if (await mevcutParola()) { await D.parolaDegistir(''); parolali = false; ciz(); } })), parolali && alan('Kendiliğinden kilitlenme', secim({ 5: '5 dakika sonra', 15: '15 dakika sonra', 60: '1 saat sonra', 0: 'Kilitlenme' }, a.kilitDk, { onchange: (e) => { a.kilitDk = +e.target.value; ayarKaydet(); } }), TEL ? 'Uygulama iki dakikadan uzun arka planda kalırsa da kilitlenir.' : 'Windows kilitlenince Mühürdar da kilitlenir. Kilitliyken bildirimler ad vermeden gelir.')),
      h('section', h('h2', 'Yedek'), h('p', a.sonYedek ? `Son yedek: ${C.tarihYaz(a.sonYedek)}` : 'Henüz yedek alınmadı.'), h('p.soluk', TEL ? 'Her şey yalnızca bu telefonda durur; iCloud yedeği evrakları başka telefonda açamaz. Telefon kaybolursa ya da uygulama silinirse evraklar yalnızca yedekten döner. Bilgisayardaki Mühürdar\'ın yedeği burada, buranınki orada açılır.' : 'Her şey yalnızca bu bilgisayarda, bu Windows hesabında açılacak biçimde durur. Bilgisayar bozulursa ya da Windows yeniden kurulursa evraklar yalnızca yedekten döner; haftada bir yedek alıp başka bir diske koyun.'), h('div.dizi', dugme('Yedek al', yedekle, { tur: 'ana', ik: 'indir' }), dugme('Yedekten dön', yedektenDon)))),
    h('div.iki-sutun', ortakBolumu(), h('section', h('h2', 'Excel'), h('p', 'Kişileri, bölüm satırlarını, evrak defterini ve hatırlatmaları tek Excel dosyası olarak alın. Excel\'de düzenleyip geri yükleyebilirsiniz.'), h('div.dizi', dugme('Tümünü Excel\'e aktar', () => excelVer('kisi', 'evrak', 'hatirlatma'), { tur: 'ana', ik: 'indir' }), dugme('Excel\'den al', excelAl, { ik: 'klasor' })))),
    h('div.iki-sutun', h('section', h('h2', 'Genel'), alan('Kurum adı', h('input', { value: a.kurum, maxlength: 60, onchange: async (e) => { a.kurum = e.target.value.trim(); await ayarKaydet(); cerceve(); ciz(); } }))), h('section', h('h2', 'Temizlik'), h('div.dizi', ornek.length > 0 && dugme('Örnek verileri sil', async () => { for (const x of ornek) await kaldir(x); ciz(); bilgi('Örnek veriler silindi.'); }), dugme('Her şeyi sil', async () => { if (await onay('Bütün veriler silinsin mi?', `${S.evrak.size} evrak, ${S.kisi.size} kişi ve tüm ayarlar bu ${TEL ? 'telefondan' : 'bilgisayardan'} kalıcı olarak silinir.${S.ayar.ortak ? ' Ortak klasördeki kopyalara dokunulmaz.' : ''} Yedeğiniz yoksa geri getirilemez.`, 'Hepsini sil')) { clearTimeout(planBekliyor); await M.plan({ liste: [] }); await D.herSeyiSil(); location.reload(); } }, { ik: 'cop' })))));
}

/* ================= Örnek veri ================= */
async function ornekYukle() {
  const g = (n) => C.gunEkle(bugun(), n); const tr = (s) => { const [y, a, d] = s.split('-'); return `${d}.${a}.${y}`; }; const K = (ad, d) => ({ id: D.yeniId(), tur: 'kisi', ornek: true, ad, d, eklenme: new Date().toISOString() });
  const k = [K('Ayşe Örnek', { unvan: 'Öğretmen', birim: 'Örnek Ortaokulu', sicil: '1001', dogum: C.ayEkle(g(12), -444), terfi: g(41) }), K('Mehmet Deneme', { unvan: 'Memur', birim: 'Mali Hizmetler', sicil: '1002', egitim: [{ _id: 'a1', belge: 'Yabancı dil belgesi', bitis: g(26) }] }), K('Zeynep Taslak', { unvan: 'Hemşire', birim: 'Örnek Hastanesi', sicil: '1003', izin: [{ _id: 'a2', tur: 'Yıllık izin', bas: g(-6), bit: g(5), gun: '10' }] })];
  for (const x of k) await kaydet(x); const f = (ad, s) => new File([s], ad, { type: 'text/plain' });
  await evrakAl([f('haciz-yazisi-ornek.txt', `T.C.\nÖRNEK 1. İCRA DAİRESİ\n\nSayı : 2026/0000 E.        ${tr(g(-3))}\nKonu : Maaş haczi müzekkeresi\n\nKurumunuzda görevli Mehmet Deneme hakkında yürütülen takipte borç tutarı 45.250,75 TL olup, tebliğden itibaren yedi (7) gün içinde cevap verilmesi gerekmektedir.\n`), f('gorevlendirme-ornek.txt', `T.C.\nÖRNEK İL MÜDÜRLÜĞÜ\n\nSayı : E-12345-900        ${tr(g(-1))}\nKonu : Geçici görevlendirme ve yolluk\n\nAyşe Örnek görevlendirilmiştir. Yolluk bildirimi ve belgelerin ${tr(g(18))} tarihine kadar teslim edilmesi gerekir.\n`), f('hizmet-sozlesmesi-ornek.txt', `HİZMET SÖZLEŞMESİ\n\nTaraflar arasında imzalanan bu sözleşme ile Zeynep Taslak görevlendirilmiştir. Aylık ücret 38.500,00 TL olarak ödenir.\nSözleşmenin bitiş tarihi ${tr(g(52))} olup yenileme talebi yazılı yapılır.\n`)], { ornek: true });
  await kaydet({ id: D.yeniId(), tur: 'hatirlatma', ornek: true, baslik: 'Aylık puantajları kontrol et', tarih: g(9), saat: '10:00', tekrar: 'ay', once: [1, 0], kisiId: '', evrakId: '' }); git('masa'); ciz();
}

/* ================= Kilit ve açılış ================= */
const RAF = ['Bordro', 'İzin ve rapor', 'İcra', 'Terfi', 'Sözleşme', 'Yolluk', 'Aile', 'Resmî yazı'];
const kilitIcerik = (...x) => { document.body.replaceChildren(h('div.giris', h('div.raf', { 'aria-hidden': 'true' }, RAF.map((a, i) => h('div.klasor', { style: `--i:${i}` }, h('span', a)))), h('div.giris-kutu', h('h1', 'Mühürdar'), h('p.alt-ad', 'Dijital arşiv'), ...x)), h('div', { id: 'notlar' })); };
function parolaEkrani(acinca) {
  const p = h('input', { type: 'password', required: true, autocomplete: 'current-password' }); const u = h('p.uyari', { role: 'alert' });
  const f = h('form', { onsubmit: async (e) => { e.preventDefault(); const d = $('button', f); d.disabled = true; u.textContent = ''; const m = await D.anahtarOku(); if (await D.kilitAc(m, p.value)) acinca(); else { u.textContent = 'Parola yanlış.'; d.disabled = false; p.select(); } } }, alan('Parola', p), u, h('button.dugme.ana', { type: 'submit' }, 'Aç'));
  kilitIcerik(h('p', 'Evraklarınız kilitli.'), f); p.focus();
}
async function kilitle() {
  if (S.kilitli) return; if (!parolali) { bilgi('Önce bir parola koyun.', { eylem: ['Ayarlara git', () => git('ayarlar')] }); return; }
  if (is.bekleyen) return bilgi('Dosyalar işleniyor; bitince kilitleyebilirsiniz.');
  // Sayfa yeniden yüklenir: anahtar ve açık evraklar bellekten silinir.
  await planGonder(); S.kilitli = true; location.reload();
}
let sonHareket = Date.now(); let dinleniyor = false;
async function baslat() {
  await durumOku(); cerceve(); ciz(); tik(); M.acildi(); navigator.storage?.persist?.().catch(() => {});
  if (dinleniyor) return; dinleniyor = true; if (TEL) M.gelen((l) => { if (!S.kilitli) evrakAl(l.map(([ad, b]) => new File([b], ad))); }); M.kilitlenince(() => { if (parolali && !is.bekleyen) kilitle(); });
  addEventListener('hashchange', () => { if (!S.kilitli) { document.querySelectorAll('dialog').forEach((d) => d.close()); ciz(); $('#icerik')?.focus({ preventScroll: true }); } });
  ortakEsitle(); setInterval(() => { tik(); ortakEsitle(); if (parolali && S.ayar.kilitDk && !is.bekleyen && Date.now() - sonHareket > S.ayar.kilitDk * 60000) kilitle(); }, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { tik(); if (TEL) ortakEsitle(); } });
  ['pointerdown', 'keydown', 'wheel'].forEach((o) => addEventListener(o, () => { sonHareket = Date.now(); }, { passive: true }));
  let derin = 0; const dosyali = (e) => !S.kilitli && e.dataTransfer?.types.includes('Files'); const perde = (v) => { const p = $('#perde'); if (p) p.hidden = !v; };
  addEventListener('dragenter', (e) => { if (dosyali(e)) { derin++; perde(true); } }); addEventListener('dragleave', (e) => { if (dosyali(e) && --derin <= 0) { derin = 0; perde(false); } });
  addEventListener('dragover', (e) => { if (e.dataTransfer?.types.includes('Files')) e.preventDefault(); });
  addEventListener('drop', async (e) => {
    if (!e.dataTransfer?.types.includes('Files')) return; e.preventDefault(); derin = 0; perde(false); if (S.kilitli) return; document.querySelectorAll('dialog').forEach((d) => d.close());
    const g = [...e.dataTransfer.items].map((i) => i.webkitGetAsEntry?.()).filter(Boolean); const duz = [...e.dataTransfer.files]; const l = [];
    const gez = async (x) => { if (x.isFile) l.push(await new Promise((ok, no) => x.file(ok, no))); else { const r = x.createReader(); for (;;) { const p = await new Promise((ok, no) => r.readEntries(ok, no)); if (!p.length) break; for (const y of p) await gez(y); } } };
    try { if (g.some((x) => x.isDirectory)) { for (const x of g) await gez(x); evrakAl(l, alKisi()); } else evrakAl(duz, alKisi()); } catch { bilgi('Klasör okunamadı. "Klasör seç" düğmesini deneyin.', { hata: true }); }
  });
  addEventListener('paste', (e) => {
    if (S.kilitli) return; if (e.clipboardData.files.length) { e.preventDefault(); return evrakAl([...e.clipboardData.files].map((f) => (f.name === 'image.png' ? new File([f], `pano-${damga()}.png`, { type: f.type }) : f)), alKisi()); }
    if (e.target.closest?.('input,textarea,dialog')) return; const y = e.clipboardData.getData('text/plain'); if (y.trim()) { e.preventDefault(); suzgeceGonder(y); }
  });
  addEventListener('beforeunload', (e) => { if (is.bekleyen) e.preventDefault(); });
}
async function ac() {
  if (!M) return kilitIcerik(h('p', 'Mühürdar tarayıcıda açılmaz. Masaüstündeki Mühürdar simgesini kullanın.'));
  if (!('DecompressionStream' in window) || !crypto?.subtle || !window.indexedDB) return kilitIcerik(h('p', 'Program dosyaları eksik görünüyor. Mühürdar\'ı yeniden kurun.'));
  let m; try { m = await D.ac(); } catch (e) { return kilitIcerik(h('p', `Kayıtlar açılamadı (${e?.message || e}). ${TEL ? 'Telefon başka bir telefonun yedeğinden kurulduysa evraklar yalnızca Mühürdar yedeğinden döner.' : 'Bu veriler başka bir Windows hesabında oluşturulduysa orada açın ya da yedekten dönün.'}`), TEL && dugme('Yedekten dön', yedektenDon)); }
  if (!m) return kilitIcerik(h('p', TEL ? 'Evraklarınız bu telefondan dışarı çıkmaz. Şifrelenir, Face ID ile açılır. Uygulamanın internete çıkışı yoktur.' : 'Evraklarınız bu bilgisayardan dışarı çıkmaz. Şifrelenir ve yalnızca sizin Windows hesabınızda açılır. Programın internete çıkışı yoktur.'), !TEL && parolaFormu(async (p) => { await D.kur(p); parolali = true; baslat(); }, 'Parolayı koy ve başla'), TEL && dugme('Başla', async () => { await D.kur(''); baslat(); }, { tur: 'ana' }), h('div.dizi', !TEL && h('button.baglanti', { type: 'button', onclick: async () => { await D.kur(''); baslat(); } }, 'Parolasız başla'), h('button.baglanti', { type: 'button', onclick: yedektenDon }, 'Yedekten dön')));
  parolali = !!m.sarili; if (parolali) return parolaEkrani(baslat);
  await D.kilitAc(m, ''); baslat();
}
M?.git((x) => git(x)); ac();
