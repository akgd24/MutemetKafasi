import * as C from './cekirdek.js';
import * as D from './depo.js';
import * as O from './okuyucu.js';
import { muhurSvg, ozet } from './muhur.js';
import bekci from '../windows/bekci.ps1';
import kur from '../windows/kur.ps1';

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
  ara: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500 21 21', indir: 'M12 4v11M7 11l5 5 5-5M4 20h16', kamera: 'M4 8h4l2-3h4l2 3h4v11H4zM12 16.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z', klasor: 'M3 6h6l2 2h10v11H3z', pano: 'M8 5H5v16h14V5h-3M9 3h6v4H9z', geri: 'M15 5l-7 7 7 7', cop: 'M5 7h14M10 7V4h4v3M7 7l1 14h8l1-14', yazdir: 'M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z', tik: 'M5 12.500l4.500 4.500L19 7.500', takvim: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
};
const ikon = (ad) => h('span.ikon', { svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IKON[ad]}"/></svg>` });
const dugme = (yazi, on, { tur = '', ik, ...ek } = {}) => h(`button.dugme${tur ? `.${tur}` : ''}`, { type: 'button', onclick: on, ...ek }, ik && ikon(ik), yazi);
const muhur = (hex, boy) => h('span.muhur', { svg: muhurSvg(hex || '00', boy) });
const boyutYaz = (n) => (n < 1024 ? `${n} B` : n < 1048576 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1).replace('.', ',')} MB`);
const bugun = () => C.gunYaz(new Date());
const iki = (n) => String(n).padStart(2, '0');
function indir(veri, ad, tur = 'application/octet-stream') {
  const u = URL.createObjectURL(new Blob([veri], { type: tur })); const a = h('a', { href: u, download: ad }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
}
function bilgi(yazi, { hata = false, eylem, sure = 5000 } = {}) {
  const t = h(`div.not${hata ? '.hata' : ''}`, { role: hata ? 'alert' : 'status' }, h('span', yazi), eylem && h('button', { type: 'button', onclick: () => { t.remove(); eylem[1](); } }, eylem[0]));
  $('#notlar').append(t); setTimeout(() => t.remove(), hata ? 9000 : sure);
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
const AYAR0 = { id: 'ayar', tur: 'sistem', kurum: '', bolumler: C.VARSAYILAN_BOLUMLER, saat: '09:00', ozet: { siklik: 'isgunu', saat: '09:00', haftaGunu: 1 }, ses: true, gizliAd: false, bekci: false, kilitDk: 15, sonYedek: '', sayac: 0 };
const BD0 = { id: 'bildirim', tur: 'sistem', gonderilen: {}, tamam: {}, ertelenen: {}, gecmis: [], sonOzet: '', plan: null };
const liste = (t) => [...S[t].values()];
const kisiler = () => liste('kisi').sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
const kisiAdi = (id) => S.kisi.get(id)?.ad || '';
async function kaydet(k, dosya) {
  try { await D.yaz(k, dosya); if (S[k.tur] instanceof Map) S[k.tur].set(k.id, k); degisti(); return true; }
  catch (e) { bilgi(e?.name === 'QuotaExceededError' ? 'Diskte yer kalmadı; kayıt yapılamadı.' : `Kayıt yapılamadı: ${e?.message || e}`, { hata: true }); return false; }
}
let planBekliyor = 0;
const planIste = () => { clearTimeout(planBekliyor); planBekliyor = setTimeout(() => { if (is.bekleyen) planIste(); else planGonder(); }, 15000); };
const ayarKaydet = () => kaydet(S.ayar); const bdKaydet = () => kaydet(S.bd);
let olayBellek; const degisti = () => { olayBellek = null; planIste(); };
const olaylar = () => (olayBellek ||= C.olaylar({ kisiler: liste('kisi'), evraklar: liste('evrak'), hatirlatmalar: liste('hatirlatma'), bolumler: S.ayar.bolumler, tamam: S.bd.tamam }, bugun()));
const kayitTuru = { kisi: 1, evrak: 1, hatirlatma: 1 };
async function durumOku() {
  const { kayitlar, bozuk } = await D.hepsiniOku();
  for (const k of kayitlar) { if (k.id === 'ayar') S.ayar = { ...AYAR0, ...k }; else if (k.id === 'bildirim') S.bd = { ...BD0, ...k }; else if (kayitTuru[k.tur]) S[k.tur].set(k.id, k); }
  S.ayar ||= structuredClone(AYAR0); S.bd ||= structuredClone(BD0);
  if (bozuk.length) bilgi(`${bozuk.length} kayıt okunamadı (hasarlı). Diğerleri açıldı; yedeğinizi kontrol edin.`, { hata: true });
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
const noVer = () => { S.ayar.sayac++; return `${new Date().getFullYear()}-${String(S.ayar.sayac).padStart(4, '0')}`; };
/** Okunan metinden künyeyi doldurur; kullanıcının girdiği alanlara dokunmaz. */
function metniIsle(e, r) {
  e.metin = r.metin; e.yontem = r.yontem; e.okumaNotu = r.not;
  const s = C.suz(r.metin, e.gelis); e.evrakTuru ||= C.turTahmin(r.metin, `${e.dosya?.ad || e.ad} ${s.kunye.konu}`);
  e.sayi ||= s.kunye.sayi; e.konu ||= s.kunye.konu; e.tarih ||= s.kunye.tarih; e.kisiId ||= C.kisiTahmin(r.metin, liste('kisi'), e.dosya?.ad);
  const t = C.turBul(e.evrakTuru); const bul = (a) => s.bulgu.find((b) => b.anlam === a && b.deger >= e.gelis);
  e.sonGun ||= bul('songun')?.deger || (t.cevap ? C.gunEkle(e.gelis, t.cevap) : '');
  e.gecerlilik ||= bul('gecerlilik')?.deger || (t.gecerlilikYil && e.tarih ? C.ayEkle(e.tarih, t.gecerlilikYil * 12) : '');
}

const girdiSec = (oz) => { const g = h('input', { type: 'file', multiple: true, ...oz, onchange: () => evrakAl(g.files, alKisi()) }); g.click(); };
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
  } catch { bilgi('Tarayıcı pano iznini vermedi. Bunun yerine Ctrl+V ile yapıştırabilirsiniz.', { hata: true }); }
}
const damga = () => { const d = new Date(); return `${C.gunYaz(d)}-${iki(d.getHours())}${iki(d.getMinutes())}${iki(d.getSeconds())}`; };
async function kamera() {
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
  return h('div.al-izgara',
    dugme('Dosya seç', () => girdiSec(), { ik: 'evrak', tur: 'ana' }), dugme('Klasör seç', () => girdiSec({ webkitdirectory: true }), { ik: 'klasor' }),
    dugme('Kamerayla çek', kamera, { ik: 'kamera' }), dugme('Panodan al', panodanAl, { ik: 'pano' }));
}
const birakKutusu = () => h('div.birak', h('div', h('strong', 'Evrakı buraya bırakın'), h('p', 'PDF, Word, Excel, PowerPoint, görüntü, e-posta, UYAP (.udf), e-Yazışma (.eyp), ZIP… Her dosya kabul edilir; okunabilenlerin yazısı taranır.')), alMenusu());

/* ================= Bildirimler ================= */
const bildirimVar = 'Notification' in window;
const izin = () => (bildirimVar ? Notification.permission : 'yok');
function cal() {
  if (!S.ayar.ses) return;
  try { const a = new AudioContext(); [660, 880].forEach((f, i) => { const o = a.createOscillator(); const g = a.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.0001, a.currentTime + i * 0.16); g.gain.exponentialRampToValueAtTime(0.12, a.currentTime + i * 0.16 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + i * 0.16 + 0.35); o.connect(g).connect(a.destination); o.start(a.currentTime + i * 0.16); o.stop(a.currentTime + i * 0.16 + 0.4); }); setTimeout(() => a.close(), 1200); } catch { /* ses yoksa sessiz */ }
}
function bildir(baslik, govde, hedef, etiket) {
  if (S.kilitli || S.ayar.gizliAd) { govde = 'Ayrıntı için Mühürdar\'ı açın.'; baslik = 'Takip ettiğiniz bir evrak için hatırlatma'; }
  let masaustu = false;
  if (izin() === 'granted') try { const n = new Notification(baslik, { body: govde, tag: etiket, requireInteraction: true }); n.onclick = () => { window.focus(); if (!S.kilitli) git(hedef); n.close(); }; masaustu = true; } catch { /* bazı tarayıcılar sayfadan bildirime izin vermez */ }
  if (!S.kilitli && !masaustu) bilgi(`${baslik}${govde ? ` · ${govde}` : ''}`, { eylem: ['Aç', () => git(hedef)], sure: 12000 });
  cal(); return masaustu;
}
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
    if (v.length <= 3) v.forEach((o) => bildir(o.baslik, `${C.tarihYaz(o.tarih)} · ${C.kalanYaz(bugun(), o.tarih)}`, hedefi(o), o.anahtar));
    else bildir(`${v.length} hatırlatmanız var`, v.slice(0, 3).map((o) => o.baslik).join('\n'), 'masa', 'toplu');
    oldu = true;
  }
  const vakit = C.sonOzetVakti(S.ayar.ozet, simdi);
  if (vakit && !b.sonOzet) { b.sonOzet = vakit; oldu = true; } // ilk kurulumda geçmişe dönük özet yok
  else if (vakit && vakit > b.sonOzet) {
    b.sonOzet = vakit; oldu = true; const o = olaylar(); const f = (x) => C.gunFarki(bugun(), x.tarih);
    const g = o.filter((x) => f(x) < 0).length; const bg = o.filter((x) => f(x) === 0).length; const h7 = o.filter((x) => f(x) > 0 && f(x) <= 7).length; const m = liste('evrak').filter((e) => e.masada).length;
    const yazi = [g && `${g} geciken`, `bugün ${bg}`, `7 gün içinde ${h7}`, m && `masada ${m} evrak`, yedekGecikti() && 'yedek alma zamanı'].filter(Boolean).join(' · ');
    bildir('Evrak özetiniz', yazi, 'masa', 'ozet'); b.gecmis.unshift({ z: simdi.toISOString(), baslik: 'Evrak özeti', alt: yazi, hedef: 'masa' });
  }
  if (oldu) {
    b.gecmis = b.gecmis.slice(0, 200); const esik = C.gunEkle(bugun(), -450);
    for (const k in b.gonderilen) if (b.gonderilen[k] < esik) delete b.gonderilen[k];
    await bdKaydet(); if (!S.kilitli && ['masa', 'bildirimler'].includes(rota()[0])) ciz();
  }
  const acil = S.kilitli ? 0 : olaylar().filter((o) => o.tarih <= bugun()).length; if (sonPlanGunu !== bugun()) { sonPlanGunu = bugun(); planIste(); } document.title = `${acil ? `(${acil}) ` : ''}Mühürdar`;
}
const yedekGecikti = () => (S.evrak.size + S.kisi.size > 0) && (!S.ayar.sonYedek || C.gunFarki(S.ayar.sonYedek, bugun()) >= 7);
async function izinIste() {
  if (!bildirimVar) return bilgi('Bu tarayıcı masaüstü bildirimi desteklemiyor. Takvime aktarma seçeneğini kullanın.', { hata: true });
  const r = await Notification.requestPermission(); ciz();
  if (r === 'granted') bildir('Bildirimler açık', 'Süresi yaklaşan evraklar böyle haber verilecek.', 'bildirimler', 'deneme');
  else bilgi('İzin verilmedi. Adres çubuğunun solundaki simgeden bildirimlere izin verin ya da takvime aktarın.', { hata: true });
}
async function tamamla(o) {
  S.bd.tamam[o.anahtar] = new Date().toISOString(); await bdKaydet(); ciz();
  bilgi('Tamamlandı olarak işaretlendi.', { eylem: ['Geri al', async () => { delete S.bd.tamam[o.anahtar]; await bdKaydet(); ciz(); }] });
}
async function ertele(o) {
  const gun = await pencere('Ne zaman yeniden hatırlatılsın?', (k) => { const t = h('input', { type: 'date', min: C.gunEkle(bugun(), 1), value: C.gunEkle(bugun(), 1) }); return h('div', h('div.dizi', [['Yarın', 1], ['3 gün sonra', 3], ['1 hafta sonra', 7]].map(([a, n]) => dugme(a, () => k(C.gunEkle(bugun(), n))))), alan('Başka bir gün', t), h('p.soluk', 'Evrakın son günü değişmez; yalnızca bildirim ertelenir.'), h('div.dizi.son', dugme('Ertele', () => t.value > bugun() && k(t.value), { tur: 'ana' }))); });
  if (!gun) return; S.bd.ertelenen[o.anahtar] = gun; for (const k in S.bd.gonderilen) if (k.startsWith(`${o.anahtar}@`)) delete S.bd.gonderilen[k];
  await bdKaydet(); ciz(); bilgi(`Bildirim ${C.tarihYaz(gun)} gününe ertelendi.`);
}
/* Program kapalıyken: Windows yardımcısı ve ona giden bildirim listesi. */
function yardimciIndir() {
  // Hem toplu iş hem PowerShell dosyası: ilk satırlar, dosyanın kendi içindeki betiği çalıştırır.
  const bas = ['@echo off', 'chcp 65001 >nul', 'title Muhurdar bildirimleri', 'set "MUHURDAR=%~f0"', `powershell -NoProfile -ExecutionPolicy Bypass -Command "[Console]::OutputEncoding=[Text.Encoding]::UTF8; $t=[IO.File]::ReadAllText($env:MUHURDAR,[Text.Encoding]::UTF8); Invoke-Expression $t.Substring($t.IndexOf('#PS'+'1'))"`, 'echo.', 'pause', 'exit /b', ''].join('\n');
  indir(`${bas}#PS1\n$bekci = @'\n${bekci.trim()}\n'@\n${kur}`.replace(/\r?\n/g, '\r\n'), 'Muhurdar-Bildirim-Kur.cmd');
}
/** Tarihler değiştiyse listeyi İndirilenler'e bırakır; yardımcı oradan alıp siler. */
async function planGonder(zorla) {
  if (!S.ayar?.bekci) return; const simdi = new Date(); const son = C.gunEkle(bugun(), 365);
  const o = C.olaylar({ kisiler: liste('kisi'), evraklar: liste('evrak'), hatirlatmalar: liste('hatirlatma'), bolumler: S.ayar.bolumler, tamam: S.bd.tamam }, bugun(), 365, true);
  const l = C.planUret(o, { saat: S.ayar.saat, ozet: S.ayar.ozet, ertelenen: S.bd.ertelenen, simdi, son, metin: (x) => (S.ayar.gizliAd && !/^(Evrak özetiniz|Mühürdar)/.test(x) ? 'Takip ettiğiniz bir evrak için hatırlatma' : x) });
  const y = { gun: bugun(), son, liste: l, ayar: JSON.stringify([S.ayar.ozet, S.ayar.saat, S.ayar.gizliAd]) }; if (!zorla && !C.planDegisti(S.bd.plan, y, simdi)) return;
  indir(JSON.stringify({ tur: 'muhurdar-plan', surumNo: String(Date.now()), liste: l.map((x) => ({ ...x, z: x.z.replace('T', ' ') })) }), 'muhurdar-plan.json', 'application/json');
  S.bd.plan = y; await bdKaydet(); if (zorla) bilgi('Bildirim listesi gönderildi. Yardımcı en geç 5 dakika içinde alır.');
}
const kapaliyken = () => h('section', h('h2', 'Program kapalıyken'), S.ayar.bekci
  ? [h('p.durum.granted', 'Windows yardımcısı açık.'), h('p.ipucu', `Tarihler değişince "muhurdar-plan" adlı küçük bir dosya kendiliğinden iner; yardımcı onu 5 dakika içinde alıp siler.${S.bd.plan ? ` Son gönderim: ${C.tarihYaz(S.bd.plan.gun)}.` : ''} Mühürdar açıkken aynı bildirim iki kez gelebilir.`), h('div.dizi', dugme('Listeyi yeniden gönder', () => planGonder(true)), dugme('Yardımcıyı yeniden indir', yardimciIndir), dugme('Kapat', async () => { S.ayar.bekci = false; await ayarKaydet(); ciz(); bilgi('Liste gönderimi durdu. Bildirimleri tümüyle kesmek için kurulum dosyasını yeniden açıp K yazın.', { sure: 12000 }); }))]
  : [h('p', 'Windows yardımcısını bir kez kurun; tarayıcı kapalı olsa da bildirimler masaüstüne gelir.'), h('ol.adim', h('li', dugme('Yardımcıyı indir', yardimciIndir, { ik: 'indir' })), h('li', 'İnen "Muhurdar-Bildirim-Kur" dosyasına çift tıklayın. Windows uyarırsa "Ek bilgi", ardından "Yine de çalıştır" deyin.'), h('li', 'Deneme bildirimi gelince: ', dugme('Bildirim geldi, başlat', async () => { S.ayar.bekci = true; await ayarKaydet(); await planGonder(true); ciz(); }, { tur: 'ana', ik: 'tik' }))), h('p.ipucu', 'Bilgisayar kapalıysa bildirim, oturum açıldığında gelir. Mac ve telefon için "Takvime aktar"ı kullanın.')]);
async function takvimeAktar() {
  const sonuc = await pencere('Takvime aktar', (k) => {
    const g = h('input', { type: 'checkbox', checked: true }); const oz = h('input', { type: 'checkbox', checked: true });
    return h('div', h('p', 'İndirilen dosyayı Google Takvim, Outlook ya da telefonunuzun takvimine ekleyin. Hatırlatmalar, bu uygulama ve bilgisayar kapalıyken de takviminizden gelir.'),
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
  if (sonuc === 'sil') { await D.sil(r.id); S.hatirlatma.delete(r.id); degisti(); ciz(); return bilgi('Hatırlatma silindi.', { eylem: ['Geri al', async () => { await kaydet(r); ciz(); }] }); }
  if (sonuc && await kaydet(sonuc)) { ciz(); tik(); }
}
const kisiSec = (deger, oz = {}) => secim(Object.fromEntries([['', 'Kişi seçilmedi'], ...kisiler().map((k) => [k.id, k.ad])].map(([a, b]) => [a, b])), deger, oz);

/* ================= Yönlendirme ve çerçeve ================= */
const rota = () => (location.hash.slice(2) || 'masa').split('/').map(decodeURIComponent);
const git = (r) => { if (location.hash === `#/${r}`) ciz(); else location.hash = `#/${r}`; };
const MENU = [['masa', 'Masa'], ['evraklar', 'Evraklar', 'evrak'], ['kisiler', 'Kişiler', 'kisi'], ['bildirimler', 'Bildirimler', 'zil'], ['suzgec', 'Web süzgeci'], ['ayarlar', 'Ayarlar', 'ayar']];
let urller = []; let arama = '';
function cerceve() {
  document.body.replaceChildren(h('a.atla', { href: '#icerik', onclick: (e) => { e.preventDefault(); $('#icerik').focus(); } }, 'İçeriğe geç'),
    h('div.kabuk', h('aside', h('a.marka', { href: '#/masa' }, muhur('c4107a3d0a2f8e51b79a04d6f2137c5e9b60a8d4e3f1257c8896ab4d0e71f3c2', 46), h('span', h('b', 'Mühürdar'), h('small', S.ayar.kurum || 'Dijital evrak'))),
      h('nav', { 'aria-label': 'Bölümler' }, MENU.map(([r, a, i]) => h('a', { href: `#/${r}`, 'data-r': r }, ikon(i || r), h('span', a)))), h('button.kilitle', { type: 'button', onclick: kilitle }, ikon('kilit'), h('span', 'Kilitle'))),
    h('div.sag', h('header', h('div.ara', ikon('ara'), h('input', { type: 'search', id: 'ara', placeholder: 'Evrakta, kişide, belge içinde ara', 'aria-label': 'Ara', value: arama, oninput: (e) => { arama = e.target.value; if (rota()[0] !== 'evraklar') git('evraklar'); else listeCiz(); } })), h('span.is', { id: 'is', hidden: true, role: 'status' }), dugme('Evrak al', () => pencere('Evrak al', (k) => { const m = birakKutusu(); m.addEventListener('click', (e) => e.target.closest('button') && k()); return m; }), { tur: 'ana', ik: 'arti' })), h('main', { id: 'icerik', tabindex: -1 }))),
    h('div', { id: 'notlar' }), h('div.birak-perde', { id: 'perde', hidden: true }, h('strong', 'Bırakın, mühürleyelim')));
}
let listeCiz = () => {};
function ciz() {
  if (S.kilitli || !$('#icerik')) return; urller.forEach((u) => URL.revokeObjectURL(u)); urller = [];
  const [s, id] = rota(); const ana = $('#icerik'); const kaydir = ana.dataset.r === location.hash ? window.scrollY : 0; ana.dataset.r = location.hash;
  const aktif = { evrak: 'evraklar', kisi: 'kisiler' }[s] || s; document.querySelectorAll('aside nav a').forEach((a) => (a.dataset.r === aktif ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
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
  const o = olaylar(); const yakin = o.filter((x) => C.gunFarki(bugun(), x.tarih) <= 30); const g = o.filter((x) => x.tarih < bugun()).length; const masada = liste('evrak').filter((e) => e.masada).sort((a, b) => b.eklenme.localeCompare(a.eklenme));
  const bos = !S.evrak.size && !S.kisi.size;
  return h('div', baslik(new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' }), g ? `${g} işin süresi geçti.` : yakin.length ? `30 gün içinde ${yakin.length} tarih var.` : 'Yaklaşan bir tarih yok.'),
    izin() !== 'granted' && !bos && h('div.serit-uyari', h('span', 'Masaüstü bildirimleri kapalı. Süreler yalnızca bu ekranda görünür.'), dugme('Bildirimleri aç', izinIste)),
    yedekGecikti() && S.evrak.size > 4 && h('div.serit-uyari', h('span', S.ayar.sonYedek ? `Son yedek: ${C.tarihYaz(S.ayar.sonYedek)}.` : 'Henüz yedek almadınız. Evraklar yalnızca bu tarayıcıda duruyor.'), dugme('Yedek al', yedekle)),
    serit(o),
    bos ? h('div.baslangic', birakKutusu(), h('div.dizi', dugme('İlk kişiyi ekle', () => yeniKisi(), { ik: 'kisi' }), dugme('Örnek verilerle dolaş', ornekYukle)))
      : h('div.iki-sutun', h('section', h('h2', 'Yapılacaklar'), yakin.length ? h('ul.olaylar', yakin.map(olaySatiri)) : h('p.bos', 'Önümüzdeki 30 günde iş yok. Evraka son gün ya da kişiye tarih girdiğinizde burada görünür.')),
        h('section', h('h2', `Masada bekleyen${masada.length ? ` (${masada.length})` : ''}`), masada.length ? h('ul.kagitlar', masada.slice(0, 12).map(kagit)) : h('p.bos', 'Tüm evraklar dosyalanmış.'), birakKutusu())));
}
const kagit = (e) => h('li', h('a.kagit', { href: `#/evrak/${e.id}` }, muhur(e.dosya?.hash, 44), h('span', h('strong', e.ad), h('small', [C.turBul(e.evrakTuru).ad, kisiAdi(e.kisiId) || 'kişi seçilmedi', e.no].join(' · ')))));

/* ================= Evraklar ================= */
const suzme = { tur: '', kisi: '', durum: '' };
function evraklarEkrani() {
  const govde = h('div'); let sinir = 100;
  const bul = () => {
    const q = C.sade(arama).split(' ').filter(Boolean);
    return liste('evrak').map((e) => ({ e, a: q.length ? C.sade([e.ad, e.no, e.sayi, e.konu, e.kurum, e.etiket, e.aciklama, kisiAdi(e.kisiId), C.turBul(e.evrakTuru).ad].join(' ')) : '' })).filter(({ e, a }) => (!suzme.tur || e.evrakTuru === suzme.tur) && (!suzme.kisi || e.kisiId === suzme.kisi)
      && (!suzme.durum || (suzme.durum === 'masa' ? e.masada : suzme.durum === 'sureli' ? e.sonGun || e.gecerlilik : e.gecerlilik && e.gecerlilik < bugun())) && (!q.length || q.every((p) => a.includes(p)) || (() => { const m = C.sade(e.metin); return q.every((p) => a.includes(p) || m.includes(p)); })())).map((x) => x.e).sort((x, y) => y.eklenme.localeCompare(x.eklenme));
  };
  const alinti = (e) => { const q = C.sade(arama).split(' ')[0]; if (!q || q.length < 3) return ''; const m = (e.metin || '').replace(/\s+/g, ' '); const i = C.sade(m).indexOf(q); return i < 0 ? '' : `…${m.slice(Math.max(0, i - 40), i + 70)}…`; };
  listeCiz = () => {
    const l = bul(); const q = C.sade(arama); const ks = q ? kisiler().filter((k) => C.sade([k.ad, ...Object.values(k.d || {}).filter((v) => typeof v === 'string')].join(' ')).includes(q)).slice(0, 8) : [];
    govde.replaceChildren(ks.length ? h('div.dizi.kisi-sonuc', ks.map((k) => h('a.cip', { href: `#/kisi/${k.id}` }, ikon('kisi'), k.ad))) : '',
      l.length ? h('div.tablo', h('table', h('thead', h('tr', ['', 'Evrak', 'Kişi', 'Tür', 'Tarih', 'Süre'].map((x) => h('th', { scope: 'col' }, x)))), h('tbody', l.slice(0, sinir).map((e) => { const s = [e.sonGun, e.gecerlilik].filter(Boolean).sort()[0]; const al = alinti(e); return h('tr', { onclick: (o) => { if (!o.target.closest('a')) git(`evrak/${e.id}`); } }, h('td', muhur(e.dosya?.hash, 34)), h('td', h('a', { href: `#/evrak/${e.id}` }, e.ad), h('small', [e.no, e.sayi && `Sayı ${e.sayi}`, e.masada && 'masada'].filter(Boolean).join(' · ')), al && h('small.alinti', al)), h('td', kisiAdi(e.kisiId) || '–'), h('td', C.turBul(e.evrakTuru).ad), h('td.no', C.tarihYaz(e.tarih || e.gelis)), h('td.no', s ? h(`span.sure.${aciliyet(s)}`, C.kalanYaz(bugun(), s)) : '–')); }))), l.length > sinir && dugme(`${l.length - sinir} evrak daha göster`, () => { sinir += 200; listeCiz(); }))
        : h('p.bos', S.evrak.size ? 'Bu ölçütlere uyan evrak yok.' : 'Henüz evrak yok. "Evrak al" ile ilk dosyayı ekleyin.'));
  };
  const f = (ad, deg) => secim(deg, suzme[ad], { 'aria-label': deg[''], onchange: (e) => { suzme[ad] = e.target.value; listeCiz(); } });
  const e = h('div', baslik('Evraklar', `${S.evrak.size} evrak kayıtlı`, dugme('Kayıt defterini indir', defterIndir, { ik: 'indir' })), h('div.suzgecler', f('tur', { '': 'Tüm türler', ...Object.fromEntries(C.TURLER.map((t) => [t.id, t.ad])) }), f('kisi', { '': 'Tüm kişiler', ...Object.fromEntries(kisiler().map((k) => [k.id, k.ad])) }), f('durum', { '': 'Tüm durumlar', masa: 'Masada bekleyen', sureli: 'Süresi olan', dolmus: 'Geçerliliği dolmuş' })), govde);
  listeCiz(); return e;
}
function defterIndir() {
  const l = liste('evrak').sort((a, b) => a.no.localeCompare(b.no)); if (!l.length) return bilgi('Kayıt defteri boş.');
  indir(C.csvYaz([['Kayıt no', 'Evrak', 'Tür', 'Kişi', 'Yön', 'Kurum', 'Sayı', 'Konu', 'Evrak tarihi', 'Geliş tarihi', 'Son gün', 'Geçerlilik', 'Dosya', 'Mühür (SHA-256)'], ...l.map((e) => [e.no, e.ad, C.turBul(e.evrakTuru).ad, kisiAdi(e.kisiId), e.yon, e.kurum, e.sayi, e.konu, e.tarih, e.gelis, e.sonGun, e.gecerlilik, e.dosya?.ad, e.dosya?.hash])]), `evrak-kayit-defteri-${bugun()}.csv`, 'text/csv');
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
  return h('div', baslik(e.ad, `${e.no} · ${e.dosya.ad} · ${boyutYaz(e.dosya.boyut)}`, h('a.dugme', { href: '#/evraklar' }, ikon('geri'), 'Liste'), dugme('İndir', async () => indir(await D.dosyaOku(e.id), e.dosya.ad, e.dosya.tip), { ik: 'indir' }), dugme('Sil', async () => { if (!await onay('Evrak silinsin mi?', `"${e.ad}" ve dosyası kalıcı olarak silinir. Geri alınamaz.`)) return; await D.sil(e.id); S.evrak.delete(e.id); degisti(); git('evraklar'); bilgi('Evrak silindi.'); }, { ik: 'cop' })),
    h('div.evrak-duzen', h('div', onizleme),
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
const kopyala = async (s) => { try { await navigator.clipboard.writeText(s); bilgi('Kopyalandı.'); } catch { bilgi('Tarayıcı kopyalamaya izin vermedi.', { hata: true }); } };
async function onizle(e, kutu) {
  let b; try { b = await D.dosyaOku(e.id); } catch { b = null; }
  if (!b) return kutu.replaceChildren(h('p.bos', 'Dosya okunamadı; hasarlı olabilir.')); if (!kutu.isConnected && rota()[1] !== e.id) return;
  const url = (tip) => { const u = URL.createObjectURL(new Blob([b], { type: tip })); urller.push(u); return u; }; const u = O.uzanti(e.dosya.ad); const c = [];
  if (u === 'pdf') { const p = url('application/pdf'); c.push(h('iframe', { src: p, title: e.ad }), h('a.yeni-sekme', { href: p, target: '_blank' }, 'PDF\'yi ayrı sekmede aç')); }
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
const kisiMuhru = (k, boy) => muhur([...k.id].map((c, i) => ((c.charCodeAt(0) * 37 + i * 91) % 256).toString(16).padStart(2, '0')).join('').repeat(2).slice(0, 64), boy);
function kisilerEkrani() {
  const say = {}; const mas = {}; liste('evrak').forEach((e) => { say[e.kisiId] = (say[e.kisiId] || 0) + 1; }); olaylar().forEach((o) => { if (o.kisiId) mas[o.kisiId] ||= o; }); const l = kisiler();
  const kutu = h('ul.kisiler'); const doldur = (q = '') => kutu.replaceChildren(...l.filter((k) => C.sade(`${k.ad} ${k.d?.unvan || ''} ${k.d?.birim || ''} ${k.d?.sicil || ''}`).includes(C.sade(q))).map((k) => h('li', h('a', { href: `#/kisi/${k.id}` }, kisiMuhru(k, 48), h('span', h('strong', k.ad), h('small', [k.d?.unvan, k.d?.birim].filter(Boolean).join(' · ') || 'Görev bilgisi girilmedi'), h('small', `${say[k.id] || 0} evrak`)), mas[k.id] && h(`span.sure.${aciliyet(mas[k.id].tarih)}`, { title: mas[k.id].baslik }, C.kalanYaz(bugun(), mas[k.id].tarih)))))); doldur();
  return h('div', baslik('Kişiler', `${l.length} kişi`, dugme('Tablodan aktar', tablodanAktar, { ik: 'indir' }), dugme('Yeni kişi', () => yeniKisi(), { tur: 'ana', ik: 'arti' })), l.length ? [h('input.liste-ara', { type: 'search', placeholder: 'Ada, unvana, sicile göre süz', 'aria-label': 'Kişileri süz', oninput: (e) => doldur(e.target.value) }), kutu] : h('p.bos', 'Kişi ekleyin ya da Excel/CSV listenizi "Tablodan aktar" ile bir kerede alın.'));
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
    if (!b.tekrarli) return h('section.bolum', h('h2', b.ad), h('div.izgara', b.alanlar.map((f) => alanGirdisi(f, k.d[f.id], (v) => { k.d[f.id] = v; yaz(); }))));
    const sat = (k.d[b.id] ||= []); return h('section.bolum', h('div.bas', h('h2', b.ad), dugme('Satır ekle', () => { sat.push({ _id: D.yeniId() }); yaz(); ciz(); }, { ik: 'arti' })), sat.length ? sat.map((s) => h('div.satir', h('div.izgara', b.alanlar.map((f) => alanGirdisi(f, s[f.id], (v) => { s[f.id] = v; yaz(); }))), h('button.kucuk', { type: 'button', 'aria-label': 'Satırı sil', onclick: () => { const i = sat.indexOf(s); sat.splice(i, 1); yaz(); ciz(); bilgi('Satır silindi.', { eylem: ['Geri al', () => { sat.splice(i, 0, s); yaz(); ciz(); }] }); } }, 'Satırı sil'))) : h('p.bos', 'Kayıt yok.'));
  };
  const ev = liste('evrak').filter((e) => e.kisiId === id).sort((a, b) => b.eklenme.localeCompare(a.eklenme)); const ol = olaylar().filter((o) => o.kisiId === id);
  return h('div.kisi-ekran', h('div.ekran-bas', h('div.kisi-ad', kisiMuhru(k, 84), h('div', h('input.ad', { value: k.ad, 'aria-label': 'Ad soyad', maxlength: 120, onchange: (e) => { const v = e.target.value.trim(); if (!v) { e.target.value = k.ad; return; } k.ad = v; yaz(); } }), h('p', [k.d.unvan, k.d.birim].filter(Boolean).join(' · ') || 'Görev bilgisi girilmedi', ' ', durum))),
    h('div.dizi', dugme('Hatırlatma', () => hatirlatmaPenceresi({ kisiId: id }), { ik: 'zil' }), dugme('Yazdır', () => window.print(), { ik: 'yazdir' }), dugme('Sil', async () => { if (!await onay('Kişi silinsin mi?', `${k.ad} ve girilen tüm bilgileri silinir. ${ev.length} evrakı silinmez, kişisiz kalır.`)) return; for (const e of ev) { e.kisiId = ''; await kaydet(e); } for (const r of liste('hatirlatma').filter((x) => x.kisiId === id)) { r.kisiId = ''; await kaydet(r); } await D.sil(id); S.kisi.delete(id); degisti(); git('kisiler'); bilgi('Kişi silindi.'); }, { ik: 'cop' }))),
    ol.length ? h('section.bolum', h('h2', 'Yaklaşan tarihler'), h('ul.olaylar', ol.slice(0, 8).map(olaySatiri))) : null,
    S.ayar.bolumler.map(bolum), h('p.ipucu', 'Bölüm ve alanları ', h('a', { href: '#/ayarlar' }, 'Ayarlar'), ' ekranından ekleyip değiştirebilirsiniz. Zil işaretli tarihler bildirim gönderir.'),
    h('section.bolum', h('div.bas', h('h2', `Evrakları (${ev.length})`), dugme('Bu kişiye evrak al', () => girdiSec(), { ik: 'arti' })), ev.length ? h('ul.kagitlar', ev.map(kagit)) : h('p.bos', 'Bu kişiye bağlı evrak yok. Dosyayı bu sayfaya sürükleyip bırakabilirsiniz.')));
}
function tablodanAktar() {
  const g = h('input', { type: 'file', accept: '.xlsx,.csv,.tsv,.txt', onchange: async () => {
    const f = g.files[0]; if (!f) return;
    try {
      const b = new Uint8Array(await f.arrayBuffer()); const t = O.zipMi(b) ? O.xlsxTablolari(b)[0] || [] : C.csvOku(O.yaziCoz(b)); let bi = -1; let es;
      for (let i = 0; i < Math.min(15, t.length); i++) { const x = C.basliklariEsle(t[i], S.ayar.bolumler); if (x.ad >= 0) { bi = i; es = x; break; } }
      if (bi < 0) return bilgi('Tabloda "Ad Soyad" başlıklı bir sütun bulunamadı. Başlık satırını kontrol edin.', { hata: true });
      const tip = Object.fromEntries(S.ayar.bolumler.flatMap((x) => x.alanlar.map((a) => [a.id, a.tip])));
      const l = t.slice(bi + 1).map((s) => ({ ad: [s[es.ad], es.soyad >= 0 && s[es.soyad]].filter(Boolean).map((x) => String(x).trim()).join(' ').trim(), d: Object.fromEntries(Object.entries(es.alanlar).map(([a, i]) => { const v = String(s[i] ?? '').trim(); return [a, tip[a] === 'tarih' ? C.tarihCoz(v) : tip[a] === 'iban' && v ? C.ibanYaz(v) : v]; }).filter(([, v]) => v)) })).filter((x) => x.ad);
      if (!l.length) return bilgi('Tabloda kişi satırı yok.', { hata: true });
      // Aynı kişi yalnızca TC ya da sicil numarasıyla tanınır; ad benzerliği yeterli sayılmaz.
      const es2 = (x) => liste('kisi').find((k) => (x.d.tckn && k.d?.tckn === x.d.tckn) || (x.d.sicil && k.d?.sicil === x.d.sicil)); const guncel = l.filter(es2).length;
      const adlar = S.ayar.bolumler.flatMap((x) => x.alanlar).filter((a) => es.alanlar[a.id] !== undefined).map((a) => a.ad);
      if (!await onay('Kişiler aktarılsın mı?', `${l.length - guncel} yeni kişi eklenecek, ${guncel} kişi güncellenecek. Eşleşen sütunlar: Ad soyad${adlar.length ? `, ${[...new Set(adlar)].join(', ')}` : ''}. Tanınmayan sütunlar alınmaz.`, 'Aktar')) return;
      let n = 0; for (const x of l) { const v = es2(x); const y = v || { id: D.yeniId(), tur: 'kisi', d: {}, eklenme: new Date().toISOString() }; y.ad = x.ad; y.d = { ...y.d, ...x.d }; if (!await kaydet(y)) break; n++; }
      ciz(); bilgi(`${n} kişi aktarıldı.`);
    } catch (e) { bilgi(`Tablo okunamadı: ${e?.message || e}`, { hata: true }); }
  } }); g.click();
}

/* ================= Bildirimler ================= */
function bildirimEkrani() {
  const a = S.ayar; const z = a.ozet; const degis = async (f) => { f(); S.bd.sonOzet = C.sonOzetVakti(a.ozet, new Date()); await ayarKaydet(); await bdKaydet(); ciz(); }; const i = izin(); const o = olaylar(); const h_ = liste('hatirlatma').sort((x, y) => x.tarih.localeCompare(y.tarih));
  return h('div', baslik('Bildirimler', 'Süreler, geçerlilikler ve kendi hatırlatmalarınız', dugme('Takvime aktar', takvimeAktar, { ik: 'takvim' }), dugme('Yeni hatırlatma', () => hatirlatmaPenceresi(), { tur: 'ana', ik: 'arti' })),
    h('div.iki-sutun', h('div', h('section', h('h2', 'Yaklaşanlar'), o.length ? h('ul.olaylar', o.slice(0, 60).map(olaySatiri)) : h('p.bos', 'Takip edilen bir tarih yok.')),
      h('section', h('h2', 'Hatırlatmalarım'), h_.length ? h('ul.sade', h_.map((r) => h('li', h('span', h('strong', r.baslik), h('small', [C.tarihYaz(r.tarih), r.saat, C.TEKRARLAR[r.tekrar], kisiAdi(r.kisiId)].filter(Boolean).join(' · '))), h('button.kucuk', { type: 'button', onclick: () => hatirlatmaPenceresi(r) }, 'Düzenle')))) : h('p.bos', 'Kendi hatırlatmanızı ekleyin: günlük, haftalık, aylık ya da yıllık tekrarlanabilir.'))),
    h('div', h('section', h('h2', 'Düzenli bildirim'), h(`p.durum.${i}`, i === 'granted' ? 'Masaüstü bildirimleri açık.' : i === 'denied' ? 'Tarayıcı bildirimleri engelliyor. Adres çubuğunun solundaki simgeden izin verin.' : i === 'yok' ? 'Bu tarayıcı masaüstü bildirimi desteklemiyor.' : 'Masaüstü bildirimleri henüz açılmadı.'), i === 'granted' ? dugme('Deneme bildirimi gönder', () => bildir('Deneme bildirimi', 'Bildirimler çalışıyor.', 'bildirimler', 'deneme')) : i === 'default' && dugme('Bildirimleri aç', izinIste, { tur: 'ana', ik: 'zil' }),
      h('div.ikili', alan('Özet sıklığı', secim({ gun: 'Her gün', isgunu: 'Hafta içi her gün', hafta: 'Haftada bir', ay: 'Ayın ilk günü', kapali: 'Özet gönderme' }, z.siklik, { onchange: (e) => degis(() => { z.siklik = e.target.value; }) })), z.siklik !== 'kapali' && alan('Özet saati', h('input', { type: 'time', required: true, value: z.saat, onchange: (e) => e.target.value && degis(() => { z.saat = e.target.value; }) }))),
      z.siklik === 'hafta' && alan('Gün', secim({ 1: 'Pazartesi', 2: 'Salı', 3: 'Çarşamba', 4: 'Perşembe', 5: 'Cuma', 6: 'Cumartesi', 0: 'Pazar' }, z.haftaGunu, { onchange: (e) => degis(() => { z.haftaGunu = +e.target.value; }) })),
      alan('Süre bildirimlerinin saati', h('input', { type: 'time', required: true, value: a.saat, onchange: (e) => e.target.value && degis(() => { a.saat = e.target.value; }) }), 'Son gün, geçerlilik ve kişi tarihleri bu saatte haber verilir.'),
      h('label.tik', h('input', { type: 'checkbox', checked: a.ses, onchange: (e) => degis(() => { a.ses = e.target.checked; }) }), 'Sesli uyar'), h('label.tik', h('input', { type: 'checkbox', checked: a.gizliAd, onchange: (e) => degis(() => { a.gizliAd = e.target.checked; }) }), 'Bildirimde ad ve evrak bilgisi gösterme'),
      h('p.ipucu', 'Masaüstü bildirimi için bu sekme açık kalmalı (simge durumunda olabilir). Kapalıyken kaçanlar açılışta topluca gelir. Kapalıyken de haber almak için aşağıdaki yardımcıyı kurun.')), kapaliyken(),
    h('section', h('h2', 'Gönderilenler'), S.bd.gecmis.length ? h('ul.sade', S.bd.gecmis.slice(0, 25).map((g) => h('li', h('a', { href: `#/${g.hedef}` }, h('strong', g.baslik), h('small', `${new Date(g.z).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · ${g.alt}`))))) : h('p.bos', 'Henüz bildirim gönderilmedi.')))));
}

/* ================= Web süzgeci ================= */
const web = { metin: '', url: '', ad: '' };
function suzgeceGonder(yazi) {
  const m = yazi.match(/^KAYNAK: (\S+)\nBAŞLIK: ([^\n]*)\n\n([\s\S]*)$/); Object.assign(web, m ? { url: m[1], ad: m[2], metin: m[3] } : { url: '', ad: '', metin: yazi }); git('suzgec');
}
// Yer imi: sayfanın seçili kısmını ya da ana metnini kaynağıyla birlikte panoya koyar.
const YERIMI = `javascript:(()=>{const s=String(getSelection()).trim(),k=document.querySelector('article,main,[role=main]')||document.body,t='KAYNAK: '+location.href+'\\nBAŞLIK: '+document.title.replace(/\\s+/g,' ')+'\\n\\n'+(s||k.innerText);(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>alert('Alındı. Mühürdar sekmesinde Ctrl+V yapın.'),()=>prompt('Kopyalayın (Ctrl+C):',t))})()`;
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
  return h('div', baslik('Web süzgeci', 'Tarayıcıda bulduğunuz bilginin iş gören kısmını ayıklar'), h('section', alan('Sayfadan yapıştırın', m), h('div.ikili', alan('Kaynak adresi', u), h('div.alan.alt', dugme('Süz', suz_, { tur: 'ana', ik: 'suzgec' }))), h('div.yerimi', yi, h('p', 'Yer imleri çubuğunuza sürükleyin (çubuk gizliyse Ctrl+Shift+B). Herhangi bir sayfada tıkladığınızda yazıyı ve adresini kopyalar; burada Ctrl+V yeterli.'))), sonuc);
}

/* ================= Ayarlar ================= */
async function yedekle() {
  try { indir(await D.yedekAl(), `muhurdar-yedek-${bugun()}.muhurdar`); S.ayar.sonYedek = bugun(); await ayarKaydet(); ciz(); bilgi(parolali ? 'Şifreli yedek indirildi. Açmak için parolanız gerekir.' : 'Yedek indirildi. Parola koymadığınız için dosyayı ele geçiren herkes açabilir.', { sure: 9000 }); } catch (e) { bilgi(`Yedek alınamadı: ${e?.message || e}`, { hata: true }); }
}
let parolali = false;
function yedektenDon() {
  const g = h('input', { type: 'file', onchange: async () => {
    const f = g.files[0]; if (!f) return; const b = new Uint8Array(await f.arrayBuffer());
    if ((S.evrak.size || S.kisi.size) && !await onay('Yedekten dönülsün mü?', `Şu anki ${S.evrak.size} evrak ve ${S.kisi.size} kişi silinir, yerine yedekteki veriler gelir. Emin değilseniz önce yedek alın.`, 'Yedekten dön')) return;
    let p; for (;;) { try { const r = await D.yedektenDon(b, p); if (r === 'tamam') { location.reload(); return; } p = await parolaSor('Yedeğin parolası'); if (!p) return; } catch (e) { bilgi(e.message, { hata: true }); if (!p) return; p = await parolaSor('Yedeğin parolası'); if (!p) return; } }
  } }); g.click();
}
const parolaSor = (b) => pencere(b, (k) => { const p = h('input', { type: 'password', required: true, autocomplete: 'current-password' }); return h('form', { onsubmit: (e) => { e.preventDefault(); k(p.value); } }, alan('Parola', p), h('div.dizi.son', h('button.dugme.ana', { type: 'submit' }, 'Devam'))); });
const yeniParola = (b, dugmeYazi) => pencere(b, (k) => parolaFormu(k, dugmeYazi));
function parolaFormu(k, dugmeYazi) {
  const p = h('input', { type: 'password', required: true, minlength: 10, autocomplete: 'new-password' }); const p2 = h('input', { type: 'password', required: true, autocomplete: 'new-password' }); const u = h('p.uyari', { role: 'alert' });
  return h('form', { onsubmit: (e) => { e.preventDefault(); if (p.value !== p2.value) { u.textContent = 'İki parola aynı değil.'; return; } k(p.value); } }, alan('Parola', p, 'En az 10 karakter. Birkaç sözcükten oluşan bir cümle iyi bir seçimdir.'), alan('Parola, yeniden', p2), h('p.ipucu', 'Parolayı unutursanız evraklar açılamaz; sıfırlama yolu yoktur. Güvenli bir yere yazın.'), u, h('div.dizi.son', h('button.dugme.ana', { type: 'submit' }, dugmeYazi)));
}
async function mevcutParola() { const p = await parolaSor('Şu anki parolanız'); if (!p) return false; if (await D.kilitAc(await D.metaOku('anahtar'), p)) return true; bilgi('Parola yanlış.', { hata: true }); return false; }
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
  const a = S.ayar; const ornek = [...liste('kisi'), ...liste('evrak'), ...liste('hatirlatma')].filter((x) => x.ornek);
  return h('div', baslik('Ayarlar'), h('section', h('h2', 'Kişi bölümleri'), h('p.soluk', 'Her kişinin sayfasında görünecek bölümleri ve alanları siz belirlersiniz. Tarih alanlarına bildirim bağlayabilir, kaç gün önce haber verileceğini virgülle yazabilirsiniz.'), bolumDuzenle()),
    h('div.iki-sutun', h('section', h('h2', 'Gizlilik ve kilit'), h('p', parolali ? 'Parola açık. Evraklar parolanız olmadan okunamaz.' : 'Parola yok. Bu bilgisayarı kullanan herkes evrakları açabilir.'), h('div.dizi', dugme(parolali ? 'Parolayı değiştir' : 'Parola koy', async () => { if (parolali && !await mevcutParola()) return; const p = await yeniParola(parolali ? 'Yeni parola' : 'Parola koy', 'Kaydet'); if (!p) return; await D.parolaDegistir(p); parolali = true; ciz(); bilgi('Parola kaydedildi. Eski yedekler eski hâliyle açılır; yeni bir yedek alın.'); }, { tur: parolali ? '' : 'ana', ik: 'kilit' }), parolali && dugme('Parolayı kaldır', async () => { if (await mevcutParola()) { await D.parolaDegistir(''); parolali = false; ciz(); } })), parolali && alan('Kendiliğinden kilitlenme', secim({ 5: '5 dakika sonra', 15: '15 dakika sonra', 60: '1 saat sonra', 0: 'Kilitlenme' }, a.kilitDk, { onchange: (e) => { a.kilitDk = +e.target.value; ayarKaydet(); } }), 'Kilitliyken bildirimler ad vermeden gelmeye devam eder.')),
      h('section', h('h2', 'Yedek'), h('p', a.sonYedek ? `Son yedek: ${C.tarihYaz(a.sonYedek)}` : 'Henüz yedek alınmadı.'), h('p.soluk', 'Her şey yalnızca bu tarayıcıda durur. Tarayıcı verileri temizlenirse evraklar da silinir; haftada bir yedek alıp başka bir diske koyun.'), h('div.dizi', dugme('Yedek al', yedekle, { tur: 'ana', ik: 'indir' }), dugme('Yedekten dön', yedektenDon)))),
    h('div.iki-sutun', h('section', h('h2', 'Genel'), alan('Kurum adı', h('input', { value: a.kurum, maxlength: 60, onchange: async (e) => { a.kurum = e.target.value.trim(); await ayarKaydet(); cerceve(); ciz(); } }))), h('section', h('h2', 'Temizlik'), h('div.dizi', ornek.length > 0 && dugme('Örnek verileri sil', async () => { for (const x of ornek) { await D.sil(x.id); S[x.tur].delete(x.id); } degisti(); ciz(); bilgi('Örnek veriler silindi.'); }), dugme('Her şeyi sil', async () => { if (await onay('Bütün veriler silinsin mi?', `${S.evrak.size} evrak, ${S.kisi.size} kişi ve tüm ayarlar kalıcı olarak silinir. Yedeğiniz yoksa geri getirilemez.`, 'Hepsini sil')) { await D.herSeyiSil(); location.reload(); } }, { ik: 'cop' })))));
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
const kilitIcerik = (...x) => { document.body.replaceChildren(h('div.giris', h('div.giris-muhur', muhur('c4107a3d0a2f8e51b79a04d6f2137c5e9b60a8d4e3f1257c8896ab4d0e71f3c2', 420)), h('div.giris-kutu', h('h1', 'Mühürdar'), ...x)), h('div', { id: 'notlar' })); };
function parolaEkrani(acinca) {
  const p = h('input', { type: 'password', required: true, autocomplete: 'current-password' }); const u = h('p.uyari', { role: 'alert' });
  const f = h('form', { onsubmit: async (e) => { e.preventDefault(); const d = $('button', f); d.disabled = true; u.textContent = ''; const m = await D.metaOku('anahtar'); if (await D.kilitAc(m, p.value)) acinca(); else { u.textContent = 'Parola yanlış.'; d.disabled = false; p.select(); } } }, alan('Parola', p), u, h('button.dugme.ana', { type: 'submit' }, 'Aç'));
  kilitIcerik(h('p', 'Evraklarınız kilitli.'), f); p.focus();
}
function kilitle() {
  if (S.kilitli) return; if (!parolali) { bilgi('Önce bir parola koyun.', { eylem: ['Ayarlara git', () => git('ayarlar')] }); return; }
  S.kilitli = true; document.title = 'Mühürdar'; urller.forEach((x) => URL.revokeObjectURL(x)); urller = []; document.querySelectorAll('dialog').forEach((d) => d.remove());
  parolaEkrani(() => { S.kilitli = false; sonHareket = Date.now(); cerceve(); ciz(); });
}
let sonHareket = Date.now(); let dinleniyor = false;
async function baslat() {
  await durumOku(); cerceve(); ciz(); tik(); navigator.storage?.persist?.().catch(() => {});
  if (dinleniyor) return; dinleniyor = true;
  addEventListener('hashchange', () => { if (!S.kilitli) { document.querySelectorAll('dialog').forEach((d) => d.close()); ciz(); $('#icerik')?.focus({ preventScroll: true }); } });
  setInterval(() => { tik(); if (parolali && S.ayar.kilitDk && !is.bekleyen && Date.now() - sonHareket > S.ayar.kilitDk * 60000) kilitle(); }, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tik(); });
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
  if (!('DecompressionStream' in window) || !crypto?.subtle || !window.indexedDB) return kilitIcerik(h('p', 'Bu tarayıcı gerekli özellikleri desteklemiyor. Güncel Chrome, Edge ya da Firefox ile açın.'));
  let m; try { m = await D.ac(); } catch (e) { return kilitIcerik(h('p', `Tarayıcı veri saklamaya izin vermiyor (${e?.name || e}). Gizli pencerede olmadığınızdan emin olun.`)); }
  if (!m) return kilitIcerik(h('p', 'Evraklarınız bu bilgisayardan dışarı çıkmaz. Şifrelenip yalnızca bu tarayıcıda saklanır.'), parolaFormu(async (p) => { await D.kur(p); parolali = true; baslat(); }, 'Parolayı koy ve başla'), h('div.dizi', h('button.baglanti', { type: 'button', onclick: async () => { await D.kur(''); baslat(); } }, 'Parolasız başla'), h('button.baglanti', { type: 'button', onclick: yedektenDon }, 'Yedekten dön')));
  parolali = !!m.sarili; if (parolali) return parolaEkrani(baslat);
  await D.kilitAc(m, ''); baslat();
}
// Aynı anda tek sekme: iki sekme birbirinin kaydını ezebilir ve bildirimler çift gelir.
if (navigator.locks) navigator.locks.request('muhurdar', { ifAvailable: true }, (k) => { if (!k) { kilitIcerik(h('p', 'Mühürdar başka bir sekmede açık. O sekmeyi kullanın ya da kapatıp bu sayfayı yenileyin.'), dugme('Yenile', () => location.reload())); return null; } ac(); return new Promise(() => {}); }).catch(ac); else ac();
