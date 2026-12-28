// Mühürdar çekirdeği: arayüzden bağımsız, saf kurallar (test/cekirdek.test.mjs ile sınanır).

/* ---------- Metin ---------- */
export const kucuk = (s) => String(s ?? '').toLocaleLowerCase('tr-TR');
const SADE = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
/** Arama ve eşleştirme için: küçük harf, Türkçe işaretsiz, tek boşluklu. */
export const sade = (s) => kucuk(s).normalize('NFC').replace(/[çğıöşüâîû]/g, (h) => SADE[h])
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();

/* ---------- Tarih (yerel, 'YYYY-MM-DD') ---------- */
const iki = (n) => String(n).padStart(2, '0');
export const gunYaz = (d) => `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`;
export const gunOku = (s) => { const [y, a, g] = s.split('-').map(Number); return new Date(y, a - 1, g); };
export const gecerliGun = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && gunYaz(gunOku(s)) === s;
export const gunEkle = (s, n) => { const d = gunOku(s); d.setDate(d.getDate() + n); return gunYaz(d); };
export const gunFarki = (a, b) => {
  const u = (s) => { const [y, m, g] = s.split('-').map(Number); return Date.UTC(y, m - 1, g); };
  return Math.round((u(b) - u(a)) / 864e5);
};
/** Ay ekler; ay sonunu taşırmaz (31 Ocak + 1 ay = 28/29 Şubat). */
export const ayEkle = (s, n) => {
  const [y, a, g] = s.split('-').map(Number);
  const son = new Date(y, a - 1 + n + 1, 0).getDate();
  return gunYaz(new Date(y, a - 1 + n, Math.min(g, son)));
};
export const isGunuEkle = (s, n) => {
  let d = s; let kalan = n;
  while (kalan > 0) { d = gunEkle(d, 1); const h = gunOku(d).getDay(); if (h !== 0 && h !== 6) kalan--; }
  return d;
};
const AYLAR = ['ocak', 'şubat', 'mart', 'nisan', 'mayıs', 'haziran', 'temmuz', 'ağustos', 'eylül', 'ekim', 'kasım', 'aralık'];
export const tarihYaz = (s) => {
  if (!gecerliGun(s)) return '';
  const d = gunOku(s);
  return `${d.getDate()} ${['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'][d.getMonth()]} ${d.getFullYear()}`;
};
export const kalanYaz = (bugun, s) => {
  const f = gunFarki(bugun, s);
  return f === 0 ? 'bugün' : f === 1 ? 'yarın' : f === -1 ? 'dün' : f > 0 ? `${f} gün kaldı` : `${-f} gün geçti`;
};
/** Serbest yazılmış tek tarihi okur: 01.02.2027, 1/2/2027, 2027-02-01, 1 Şubat 2027, Excel seri no. */
export function tarihCoz(ham) {
  const s = String(ham ?? '').trim();
  if (!s) return '';
  let m;
  if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) return denet(+m[1], +m[2], +m[3]);
  if ((m = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})/))) return denet(+m[3], +m[2], +m[1]);
  if ((m = s.match(/^(\d{1,2})\s+(\S+)\s+(\d{4})/))) return denet(+m[3], ayBul(m[2]), +m[1]);
  if (/^\d{4,5}(\.\d+)?$/.test(s) && +s > 3650 && +s < 73050) {
    const d = new Date(Date.UTC(1899, 11, 30) + Math.floor(+s) * 864e5);
    return `${d.getUTCFullYear()}-${iki(d.getUTCMonth() + 1)}-${iki(d.getUTCDate())}`;
  }
  return '';
}
const ayBul = (k) => AYLAR.findIndex((a) => sade(a) === sade(k)) + 1;
const denet = (y, a, g) => { const s = `${y}-${iki(a)}-${iki(g)}`; return y >= 1900 && y <= 2150 && gecerliGun(s) ? s : ''; };

/* ---------- Doğrulama ---------- */
export function tcknGecerli(s) {
  if (!/^[1-9]\d{10}$/.test(s)) return false;
  const r = [...s].map(Number);
  const tek = r[0] + r[2] + r[4] + r[6] + r[8]; const cift = r[1] + r[3] + r[5] + r[7];
  return (((tek * 7 - cift) % 10) + 10) % 10 === r[9] && r.slice(0, 10).reduce((a, b) => a + b) % 10 === r[10];
}
export function ibanGecerli(ham) {
  const s = String(ham).replace(/\s/g, '').toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s) || (s.startsWith('TR') && s.length !== 26)) return false;
  let kalan = 0;
  for (const h of s.slice(4) + s.slice(0, 4)) for (const r of (h >= 'A' ? String(h.charCodeAt(0) - 55) : h)) kalan = (kalan * 10 + +r) % 97;
  return kalan === 1;
}
export const ibanYaz = (s) => String(s).replace(/\s/g, '').toUpperCase().replace(/(.{4})(?=.)/g, '$1 ');

/* ---------- Evrak türleri ---------- */
// cevap: geliş tarihinden itibaren gün; gecerlilikYil: belge tarihinden itibaren; saklama: yıl + dayanak.
// Süreler öneridir; kullanıcı her evrakta değiştirebilir.
const BORDRO = { yil: 10, dayanak: '5510 s.K. m.86' };
const VERGI = { yil: 5, dayanak: '213 s. VUK m.253' };
export const TURLER = [
  { id: 'haciz', ad: 'Maaş haczi yazısı', anahtar: ['maas haczi', 'haciz muzekkeresi', 'icra dairesi', 'icra mudurlugu', 'nafaka'], cevap: 7, not: 'Cevap süresi 7 gün (İİK m.355), tebliğ tarihinden başlar.' },
  { id: 'ihbarname', ad: 'Haciz ihbarnamesi', anahtar: ['haciz ihbarnamesi', '89/1', '89/2', '89/3'], cevap: 7, not: 'Birinci ihbarnameye itiraz süresi 7 gün (İİK m.89).' },
  { id: 'kimlik', ad: 'Kimlik kartı', anahtar: ['kimlik karti', 'identity card', 'nufus cuzdani'], gecerlilikYil: 10, not: 'Çipli kimlik 10 yıl geçerlidir; kartın üzerindeki "Son Geçerlilik" tarihi esastır.' },
  { id: 'ehliyet', ad: 'Sürücü belgesi', anahtar: ['surucu belgesi', 'driving licence'], not: 'Sınıfına göre 5 veya 10 yıl; belgenin üzerindeki tarihi girin.' },
  { id: 'pasaport', ad: 'Pasaport', anahtar: ['pasaport', 'passport'], not: 'Bitiş tarihini belgenin üzerinden girin.' },
  { id: 'dil', ad: 'Yabancı dil belgesi', anahtar: ['yds', 'yokdil', 'e-yds', 'yabanci dil'], gecerlilikYil: 5, not: 'Dil tazminatında genellikle 5 yıl kabul edilir; kurumunuzla teyit edin.' },
  { id: 'rapor', ad: 'Sağlık raporu', anahtar: ['is goremezlik', 'istirahat', 'saglik raporu', 'saglik kurulu', 'engelli raporu'] },
  { id: 'izin', ad: 'İzin belgesi', anahtar: ['izin formu', 'yillik izin', 'izin talep', 'mazeret izni', 'ucretsiz izin'] },
  { id: 'bordro', ad: 'Bordro / maaş belgesi', anahtar: ['bordro', 'maas nakil', 'net odenen', 'gelir vergisi matrahi'], saklama: BORDRO },
  { id: 'sgk', ad: 'SGK belgesi', anahtar: ['ise giris bildirgesi', 'sosyal guvenlik kurumu', 'hizmet dokumu', 'isten ayrilis'], saklama: BORDRO },
  { id: 'yolluk', ad: 'Yolluk / görev belgesi', anahtar: ['yolluk', 'harcirah', 'gorevlendirme', 'gundelik'] },
  { id: 'aile', ad: 'Aile durum bildirimi', anahtar: ['aile durum', 'aile yardimi', 'cocuk yardimi'] },
  { id: 'mal', ad: 'Mal bildirimi', anahtar: ['mal bildirimi'], not: 'Sonu 0 ve 5 ile biten yılların Şubat ayı sonuna kadar yenilenir (3628 s.K.).' },
  { id: 'diploma', ad: 'Diploma / sertifika', anahtar: ['diploma', 'mezuniyet', 'sertifika', 'katilim belgesi'] },
  { id: 'sozlesme', ad: 'Sözleşme', anahtar: ['sozlesme', 'taraflar arasinda', 'yururluk suresi'] },
  { id: 'fatura', ad: 'Fatura / makbuz', anahtar: ['fatura', 'e-arsiv', 'makbuz', 'kdv', 'odenecek tutar'], saklama: VERGI },
  { id: 'dilekce', ad: 'Dilekçe', anahtar: ['geregini arz ederim', 'dilekce', 'bilgilerinize arz'] },
  { id: 'resmi', ad: 'Resmî yazı', anahtar: ['t.c.', 'valiligi', 'bakanligi', 'mudurlugu', 'rica ederim'] },
  { id: 'diger', ad: 'Diğer', anahtar: [] },
];
export const turBul = (id) => TURLER.find((t) => t.id === id) || TURLER.at(-1);
export function turTahmin(metin, dosyaAdi = '') {
  const m = sade(metin).slice(0, 20000); const a = sade(dosyaAdi).replace(/[_-]+/g, ' ');
  let en = null; let puan = 0;
  for (const t of TURLER) {
    let p = 0;
    for (const k of t.anahtar) {
      const say = m.split(k).length - 1;
      p += Math.min(say, 3) * (k.length > 7 ? 2 : 1) + (a.includes(k) ? 5 : 0);
    }
    if (t.id === 'resmi') p *= 0.5;
    if (p > puan) { puan = p; en = t; }
  }
  return puan >= 1.5 ? en.id : 'diger';
}

/* ---------- Süzgeç: metnin işe yarar kısmı ---------- */
const SAYI = { bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, 'on bes': 15, 'onbes': 15, yirmi: 20, otuz: 30, kirk: 40, altmis: 60, doksan: 90 };
const SON_GUN = /(son gun|son tarih|son basvuru|en gec|tarihine kadar|gunune kadar|kadar|vade|son odeme|teslim tarihi|deadline)/;
const GECERLILIK = /(gecerlilik|gecerli|valid until|expiry|expires|bitis tarihi|sona er|son kullanma|yururlukte)/;
const DOGUM = /(dogum|birth|d\.\s?tarihi)/;

export function suz(metin, gelis) {
  const t = String(metin || '').replace(/\r/g, '').replace(/\u00a0/g, ' ');
  const bulgu = []; const gorulen = new Set();
  const ekle = (tur, deger, ham, konum, ek = {}) => {
    const k = `${tur}|${deger}`; if (gorulen.has(k)) return; gorulen.add(k);
    bulgu.push({ tur, deger, ham, baglam: cevre(t, konum, ham.length), ...ek });
  };
  // Tarihler: çevresindeki sözcüklere göre anlam kazanır.
  const tarihRe = /(?<![\d.])(\d{1,2}[./-]\d{1,2}[./-]\d{4}|\d{4}-\d{2}-\d{2}|\d{1,2}\s+(?:Ocak|Şubat|Mart|Nisan|Mayıs|Haziran|Temmuz|Ağustos|Eylül|Ekim|Kasım|Aralık)\s+\d{4})(?!\d)/giu;
  for (const m of t.matchAll(tarihRe)) {
    const g = tarihCoz(m[0]); if (!g) continue;
    // Bağlam aynı satırla sınırlı; önceki tarihin sözcüğü sonrakine bulaşmasın.
    const satirBas = t.lastIndexOf('\n', m.index) + 1;
    const once = sade(t.slice(Math.max(satirBas, m.index - 45), m.index).split(/\d{4}/).at(-1));
    const sonra = sade(t.slice(m.index + m[0].length, m.index + m[0].length + 24).split('\n')[0].split(/\d/)[0]);
    const anlam = DOGUM.test(once) ? 'dogum'
      : GECERLILIK.test(once) || /^\S*\s*(tarihine kadar )?gecerli/.test(sonra) ? 'gecerlilik'
        : SON_GUN.test(once) || /^\S*\s*(tarihine |gunune |aksamina )?kadar/.test(sonra) ? 'songun' : 'tarih';
    ekle('tarih', g, m[0], m.index, { anlam });
  }
  // "7 gün içinde" gibi göreli süreler, geliş tarihinden sayılır.
  const sureRe = /(\d{1,3}|bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on\s?beş|on|yirmi|otuz|kırk|altmış|doksan)\s*(?:\([^)]{1,12}\)\s*)?(iş\s*)?(gün|hafta|ay)(?:lük süre|lık süre)?\s*(içinde|içerisinde|zarfında)/giu;
  for (const m of t.matchAll(sureRe)) {
    const n = +m[1] || SAYI[sade(m[1])]; if (!n || !gelis) continue;
    const b = sade(m[3]);
    const g = b === 'ay' ? ayEkle(gelis, n) : b === 'hafta' ? gunEkle(gelis, n * 7) : m[2] ? isGunuEkle(gelis, n) : gunEkle(gelis, n);
    ekle('sure', g, m[0], m.index, { anlam: 'songun' });
  }
  for (const m of t.matchAll(/(?<!\d)[1-9]\d{10}(?!\d)/g)) if (tcknGecerli(m[0])) ekle('tckn', m[0], m[0], m.index);
  for (const m of t.matchAll(/\bTR\s?\d{2}(?:\s?\d){22}(?!\d)/gi)) if (ibanGecerli(m[0])) ekle('iban', ibanYaz(m[0]), m[0], m.index);
  for (const m of t.matchAll(/(?:₺\s?\d{1,3}(?:\.\d{3})*(?:,\d{1,2})?|\d+(?:\.\d{3})*(?:,\d{1,2})?\s?(?:TL|₺|TRY|Türk Lirası))(?![\p{L}])/giu)) ekle('tutar', m[0].trim(), m[0], m.index);
  for (const m of t.matchAll(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g)) ekle('eposta', m[0].toLowerCase(), m[0], m.index);
  for (const m of t.matchAll(/(?<![\d])(?:\+90[\s.-]?|0[\s.-]?)\(?[2-5]\d{2}\)?[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}(?!\d)/g)) ekle('telefon', m[0].trim(), m[0], m.index);

  const alan = (re) => { const m = t.match(re); return m ? m[1].replace(/\s+/g, ' ').trim().slice(0, 160) : ''; };
  const kunye = {
    sayi: alan(/^[ \t]*Say[ıi][ \t]*:[ \t]*(\S[^\n]*?)(?=[ \t]{2,}|[ \t]+\d{1,2}[./]\d{1,2}[./]\d{4}|\n|$)/imu),
    konu: alan(/^[ \t]*Konu[ \t]*:[ \t]*(\S[^\n]*)/imu),
    tarih: '',
  };
  const etiketli = t.match(/^[ \t]*Tarih[ \t]*:[ \t]*(\S+(?:[ \t]+\S+[ \t]+\d{4})?)/imu);
  // Resmî yazıda tarih, "Sayı" satırının sağında durur.
  const sayiSatiri = t.match(/^[ \t]*Say[ıi][ \t]*:[^\n]*?(\d{1,2}[./]\d{1,2}[./]\d{4})/imu);
  kunye.tarih = tarihCoz(etiketli?.[1]) || tarihCoz(sayiSatiri?.[1]);
  return { bulgu, kunye, ozet: ozetle(t) };
}
function cevre(t, i, n) {
  const a = Math.max(0, i - 50); const b = Math.min(t.length, i + n + 40);
  return `${a ? '…' : ''}${t.slice(a, b).replace(/\s+/g, ' ').trim()}${b < t.length ? '…' : ''}`;
}
const ONEMLI = /(zorunlu|gerek(?:ir|li|mektedir)|basvur|belge|son gun|en gec|kadar|icinde|odeme|ucret|teblig|yururluk|gecerli|sart|kosul|yapilmasi|bildir|teslim|itiraz|ceza|tutar)/g;
const COP = /(cerez|cookie|reklam|abone ol|giris yap|uye ol|paylas|tikla|yorum yap|bulten|javascript|telif hakki|tum haklari|ana sayfa|devamini oku)/;
/** Kayda ad olabilecek ilk satır; çerez, menü ve reklam satırlarını atlar. */
export const baslikSatiri = (t) => String(t).split('\n').map((x) => x.trim()).find((x) => x.length > 8 && !COP.test(sade(x))) || '';
/** Uzun metinden iş gören cümleleri, metindeki sırasıyla seçer. */
export function ozetle(t, adet = 6) {
  const c = String(t).split(/\n+|(?<=[.!?])\s+(?=[A-ZÇĞİÖŞÜ"“])/u).map((s) => s.replace(/\s+/g, ' ').trim());
  const tekil = new Set();
  return c.map((s, i) => {
    const k = sade(s);
    if (s.length < 30 || s.length > 420 || COP.test(k) || tekil.has(k)) return null;
    tekil.add(k);
    const p = (k.match(ONEMLI) || []).length + (/\d{1,2}[./]\d{1,2}[./]\d{4}|\d{4}/.test(s) ? 1 : 0) + (/TL|₺|%/.test(s) ? 1 : 0);
    return p ? { s, i, p } : null;
  }).filter(Boolean).sort((a, b) => b.p - a.p || a.i - b.i).slice(0, adet).sort((a, b) => a.i - b.i).map((x) => x.s);
}
/** Metindeki TC no ya da ad-soyada göre kişiyi bulur; belirsizse boş döner. */
export function kisiTahmin(metin, kisiler, dosyaAdi = '') {
  const rakam = new Set(String(metin).match(/(?<!\d)\d{11}(?!\d)/g) || []);
  const tc = kisiler.filter((k) => k.d?.tckn && rakam.has(k.d.tckn));
  if (tc.length === 1) return tc[0].id;
  if (tc.length > 1) return '';
  const m = ` ${sade(`${metin} ${dosyaAdi}`).replace(/[^a-z0-9]+/g, ' ')} `;
  const ad = kisiler.filter((k) => { const a = sade(k.ad).replace(/[^a-z0-9]+/g, ' ').trim(); return a.includes(' ') && m.includes(` ${a} `); });
  return ad.length === 1 ? ad[0].id : '';
}

/* ---------- Kişi bölümleri ---------- */
const A = (id, ad, tip = 'metin', ek = {}) => ({ id, ad, tip, ...ek });
export const VARSAYILAN_BOLUMLER = [
  { id: 'kimlik', ad: 'Kimlik ve iletişim', alanlar: [A('tckn', 'TC kimlik no', 'tckn'), A('dogum', 'Doğum tarihi', 'tarih', { hatirlat: 'yillik', once: [1, 0] }), A('tel', 'Telefon', 'tel'), A('eposta', 'E-posta', 'eposta'), A('adres', 'Adres', 'uzun'), A('yakin', 'Acil durumda aranacak kişi')] },
  { id: 'gorev', ad: 'Görev ve kadro', alanlar: [A('unvan', 'Unvan'), A('birim', 'Birim'), A('sicil', 'Sicil no'), A('baslama', 'Göreve başlama', 'tarih'), A('derece', 'Derece / kademe'), A('terfi', 'Sonraki terfi tarihi', 'tarih', { hatirlat: 'tek', once: [30, 7, 0] })] },
  { id: 'mali', ad: 'Banka ve maaş', alanlar: [A('iban', 'IBAN', 'iban'), A('banka', 'Banka'), A('kesinti', 'Kesinti notları', 'uzun')] },
  { id: 'aile', ad: 'Aile bireyleri', tekrarli: true, alanlar: [A('ad', 'Ad soyad'), A('yakinlik', 'Yakınlık'), A('dogum', 'Doğum tarihi', 'tarih'), A('kontrol', 'Durum kontrol tarihi', 'tarih', { hatirlat: 'tek', once: [30, 7, 0] })] },
  { id: 'izin', ad: 'İzin ve raporlar', tekrarli: true, alanlar: [A('tur', 'Türü'), A('bas', 'Başlangıç', 'tarih'), A('bit', 'Göreve dönüş', 'tarih', { hatirlat: 'tek', once: [1, 0] }), A('gun', 'Gün sayısı', 'sayi')] },
  { id: 'icra', ad: 'İcra dosyaları', tekrarli: true, alanlar: [A('daire', 'İcra dairesi'), A('no', 'Dosya no'), A('teblig', 'Tebliğ tarihi', 'tarih'), A('cevap', 'Cevap son günü', 'tarih', { hatirlat: 'tek', once: [3, 1, 0] }), A('borc', 'Toplam borç (TL)', 'para'), A('kesilen', 'Kesilen (TL)', 'para')] },
  { id: 'egitim', ad: 'Eğitim ve belgeler', tekrarli: true, alanlar: [A('belge', 'Belge / okul'), A('tarih', 'Alındığı tarih', 'tarih'), A('bitis', 'Geçerlilik sonu', 'tarih', { hatirlat: 'tek', once: [60, 30, 7, 0] })] },
];

/* ---------- Olaylar ve bildirimler ---------- */
export const TEKRARLAR = { yok: 'Tekrar yok', gun: 'Her gün', hafta: 'Her hafta', ay: 'Her ay', ucay: '3 ayda bir', yil: 'Her yıl' };
const tekrarN = (bas, tekrar, n) => tekrar === 'gun' ? gunEkle(bas, n) : tekrar === 'hafta' ? gunEkle(bas, n * 7)
  : tekrar === 'ay' ? ayEkle(bas, n) : tekrar === 'ucay' ? ayEkle(bas, n * 3) : ayEkle(bas, n * 12);
/** Tekrarlayan bir tarihin [a, b] aralığına düşen günleri. */
export function tekrarGunleri(bas, tekrar, a, b) {
  if (!gecerliGun(bas)) return [];
  if (!tekrar || tekrar === 'yok') return bas >= a && bas <= b ? [bas] : [];
  const adim = { gun: 1, hafta: 7, ay: 31, ucay: 93, yil: 366 }[tekrar];
  const cikan = [];
  for (let n = Math.max(0, Math.floor(gunFarki(bas, a) / adim) - 1); ; n++) {
    const g = tekrarN(bas, tekrar, n);
    if (g > b) break;
    if (g >= a) cikan.push(g);
  }
  return cikan;
}
/**
 * Veriden, bugünün çevresindeki olayları üretir.
 * Olay: { anahtar, tarih, saat?, baslik, alt, kisiId, evrakId, hatId, once:[gün], tur, gecikir }
 */
export function olaylar({ kisiler, evraklar, hatirlatmalar, bolumler, tamam = {} }, bugun, ufuk = 365, hepsiniAc = false) {
  const cikan = []; const bas = gunEkle(bugun, -400); const son = gunEkle(bugun, ufuk);
  const ad = new Map(kisiler.map((k) => [k.id, k.ad]));
  const koy = (o) => { if (gecerliGun(o.tarih) && o.tarih >= bas && o.tarih <= son && !tamam[o.anahtar]) cikan.push(o); };
  for (const e of evraklar) {
    const ortak = { kisiId: e.kisiId, evrakId: e.id, alt: [ad.get(e.kisiId), turBul(e.evrakTuru).ad].filter(Boolean).join(' · '), gecikir: true };
    if (e.sonGun) koy({ ...ortak, anahtar: `e:${e.id}:son:${e.sonGun}`, tarih: e.sonGun, baslik: `Cevap/işlem son günü: ${e.ad}`, once: [7, 3, 1, 0], tur: 'songun' });
    if (e.gecerlilik) koy({ ...ortak, anahtar: `e:${e.id}:gec:${e.gecerlilik}`, tarih: e.gecerlilik, baslik: `Geçerliliği bitiyor: ${e.ad}`, once: [60, 30, 7, 1, 0], tur: 'gecerlilik' });
  }
  for (const k of kisiler) for (const b of bolumler) {
    const satirlar = b.tekrarli ? (k.d?.[b.id] || []) : [k.d || {}];
    satirlar.forEach((satir) => {
      for (const f of b.alanlar) {
        if (f.tip !== 'tarih' || !f.hatirlat || f.hatirlat === 'yok' || !gecerliGun(satir[f.id])) continue;
        const yillik = f.hatirlat === 'yillik';
        const gunler = yillik ? tekrarGunleri(satir[f.id], 'yil', bugun, son).slice(0, 1) : [satir[f.id]];
        const ek = b.tekrarli ? satir[b.alanlar[0].id] : '';
        for (const g of gunler) koy({ anahtar: `k:${k.id}:${b.id}:${satir._id || ''}:${f.id}:${g}`, tarih: g, baslik: `${f.ad}: ${k.ad}`, alt: [b.ad, ek].filter(Boolean).join(' · '), kisiId: k.id, once: f.once || [7, 1, 0], tur: 'kisi', gecikir: !yillik });
      }
    });
  }
  for (const h of hatirlatmalar) {
    if (h.kapali) continue;
    const hepsi = tekrarGunleri(h.tarih, h.tekrar, bas, son);
    const gecmis = hepsi.filter((g) => g < bugun).slice(-1);
    for (const g of [...gecmis, ...hepsi.filter((x) => x >= bugun).slice(0, hepsiniAc ? undefined : h.tekrar === 'gun' ? 7 : 12)]) {
      koy({ anahtar: `h:${h.id}:${g}`, tarih: g, saat: h.saat, baslik: h.baslik, alt: [ad.get(h.kisiId), h.tekrar && h.tekrar !== 'yok' ? TEKRARLAR[h.tekrar] : ''].filter(Boolean).join(' · '), kisiId: h.kisiId, evrakId: h.evrakId, hatId: h.id, once: h.once?.length ? h.once : [0], tur: 'hatirlatma', gecikir: true });
    }
  }
  return cikan.sort((a, b) => a.tarih.localeCompare(b.tarih) || (a.saat || '').localeCompare(b.saat || ''));
}
const simdiYaz = (d) => `${gunYaz(d)}T${iki(d.getHours())}:${iki(d.getMinutes())}`;
/**
 * Şu an gönderilmesi gereken bildirimler. Her olay için yalnızca en yakın geçmiş eşik gönderilir;
 * geciken işler ilk hafta her gün, sonra haftada bir yinelenir.
 */
export function vadesiGelen(olayListesi, gonderilen, simdi, saat = '09:00') {
  const an = simdiYaz(simdi); const bugun = gunYaz(simdi); const cikan = [];
  for (const o of olayListesi) {
    const f = gunFarki(bugun, o.tarih);
    let esikler;
    if (f >= 0) esikler = [...new Set([...o.once])].sort((a, b) => a - b);
    else if (o.gecikir) { const g = -f; esikler = [-(g <= 7 ? g : g - (g % 7))]; } else continue;
    // Bugün saati gelmemiş eşik sayılmaz; bir üst eşiğe bakılır.
    const uygun = esikler.find((e) => `${gunEkle(o.tarih, -e)}T${e === 0 && o.saat ? o.saat : saat}` <= an);
    if (uygun === undefined) continue;
    const anahtar = `${o.anahtar}@${uygun}`;
    if (!gonderilen[anahtar]) cikan.push({ ...o, bildirim: anahtar });
  }
  return cikan;
}
/** Düzenli özetin en son vakti (YYYY-MM-DDTHH:MM). siklik: gun | isgunu | hafta | ay | kapali */
export function sonOzetVakti(ayar, simdi) {
  if (!ayar || ayar.siklik === 'kapali') return '';
  const an = simdiYaz(simdi);
  for (let i = 0; i < 40; i++) {
    const g = gunEkle(gunYaz(simdi), -i); const d = gunOku(g); const h = d.getDay();
    const olur = ayar.siklik === 'gun' || (ayar.siklik === 'isgunu' && h > 0 && h < 6)
      || (ayar.siklik === 'hafta' && h === (ayar.haftaGunu ?? 1)) || (ayar.siklik === 'ay' && d.getDate() === 1);
    if (olur && `${g}T${ayar.saat}` <= an) return `${g}T${ayar.saat}`;
  }
  return '';
}

/**
 * Program kapalıyken Windows yardımcısının göstereceği bildirimlerin zamanlı listesi.
 * Ekrandaki kurallarla aynıdır: eşikler, bir hafta süren gecikme uyarıları, erteleme ve düzenli özet.
 */
export function planUret(olayListesi, { saat = '09:00', ozet, ertelenen = {}, simdi, son, metin = (x) => x }) {
  const an = simdiYaz(simdi); const bugun = gunYaz(simdi); const cikan = [];
  const koy = (z, b, a, k) => { if (z > an && z.slice(0, 10) <= son) cikan.push({ z, b: metin(b), a, ...(k ? { k } : { ozet: true }) }); };
  const sonraki = new Map(); // tekrarlayan işte gecikme uyarısı bir sonraki güne taşmaz
  for (const o of olayListesi) if (o.hatId) { const l = sonraki.get(o.hatId) || []; l.push(o.tarih); sonraki.set(o.hatId, l); }
  for (const o of olayListesi) {
    const er = ertelenen[o.anahtar] > bugun ? ertelenen[o.anahtar] : ''; const gunler = new Map();
    for (const e of o.once) gunler.set(gunEkle(o.tarih, -e), e === 0 && o.saat ? o.saat : saat);
    if (o.gecikir) { const sinir = sonraki.get(o.hatId)?.find((t) => t > o.tarih); for (let g = 1; g <= 7; g++) { const t = gunEkle(o.tarih, g); if (sinir && t >= sinir) break; gunler.set(t, saat); } }
    if (er && !gunler.has(er)) gunler.set(er, saat);
    for (const [g, s] of gunler) if (!er || g >= er) koy(`${g}T${s}`, o.baslik, `${tarihYaz(o.tarih)} · ${kalanYaz(g, o.tarih)}`, o.anahtar);
  }
  if (ozet && ozet.siklik !== 'kapali') for (let g = bugun; g <= son; g = gunEkle(g, 1)) {
    const [sa, dk] = ozet.saat.split(':').map(Number); const v = gunOku(g); v.setHours(sa, dk);
    if (sonOzetVakti(ozet, v) !== `${g}T${ozet.saat}`) continue;
    const f = olayListesi.map((o) => gunFarki(g, o.tarih)); const say = (k) => f.filter(k).length;
    const gec = olayListesi.filter((o) => o.gecikir && gunFarki(g, o.tarih) < 0 && !sonraki.get(o.hatId)?.some((t) => t > o.tarih && t <= g)).length;
    koy(`${g}T${ozet.saat}`, 'Evrak özetiniz', [gec && `${gec} geciken`, `bugün ${say((x) => x === 0)}`, `7 gün içinde ${say((x) => x > 0 && x <= 7)}`].filter(Boolean).join(' · '));
  }
  koy(`${gunEkle(son, -30)}T${saat}`, 'Mühürdar\'ı açın', 'Bildirim listesinin süresi doluyor; program açılınca yenilenir.');
  return cikan.sort((a, b) => a.z.localeCompare(b.z));
}
/** Listenin yeniden gönderilmesi gerekir mi? Özet sayıları ve ufkun ilerlemesi değişiklik sayılmaz. */
export function planDegisti(eski, yeni, simdi) {
  if (!eski) return true;
  const an = simdiYaz(simdi); const f = (l) => JSON.stringify(l.filter((x) => !x.ozet && x.z > an && x.z.slice(0, 10) <= eski.son).map((x) => [x.z, x.b, x.k]));
  return eski.ayar !== yeni.ayar || gunFarki(eski.gun, yeni.gun) >= 30 || f(eski.liste) !== f(yeni.liste);
}

/* ---------- Takvim dosyası (.ics) ---------- */
const icsKac = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
/** RFC 5545: satır en çok 75 bayt; çok baytlı harfler bölünmez. */
function katla(s) {
  const k = new TextEncoder(); let sonuc = ''; let n = 0;
  for (const h of s) { const b = k.encode(h).length; if (n + b > 74) { sonuc += '\r\n '; n = 1; } sonuc += h; n += b; }
  return sonuc;
}
function rrule(tekrar, g) {
  const gun = +g.slice(8); const ay = +g.slice(5, 7);
  const sonGun = (d) => (d > 28 ? `BYMONTHDAY=${Array.from({ length: d - 27 }, (_, i) => 28 + i).join(',')};BYSETPOS=-1` : `BYMONTHDAY=${d}`);
  return { gun: 'FREQ=DAILY', hafta: 'FREQ=WEEKLY', ay: `FREQ=MONTHLY;${sonGun(gun)}`, ucay: `FREQ=MONTHLY;INTERVAL=3;${sonGun(gun)}`, yil: `FREQ=YEARLY;BYMONTH=${ay};${sonGun(gun)}` }[tekrar];
}
export function icsUret(kayitlar, { saat = '09:00', damga = new Date() } = {}) {
  const z = damga.toISOString().replace(/[-:]|\.\d+/g, '');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Muhurdar//Evrak//TR', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Mühürdar'];
  for (const o of kayitlar) {
    const s = o.saat || saat; const g = o.tarih.replace(/-/g, '');
    const [sa, dk] = s.split(':').map(Number); const son = Math.min(sa * 60 + dk + 30, 1439);
    L.push('BEGIN:VEVENT', `UID:${icsKac(o.anahtar.replace(/[^\w-]/g, '-'))}@muhurdar`, `DTSTAMP:${z}`,
      `DTSTART:${g}T${s.replace(':', '')}00`, `DTEND:${g}T${iki(Math.floor(son / 60))}${iki(son % 60)}00`, `SUMMARY:${icsKac(o.baslik)}`);
    if (o.alt) L.push(`DESCRIPTION:${icsKac(o.alt)}`);
    const r = rrule(o.tekrar, o.tarih); if (r) L.push(`RRULE:${r}`);
    for (const e of new Set(o.once?.length ? o.once : [0])) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsKac(o.baslik)}`, `TRIGGER:${e ? `-P${e}D` : 'PT0S'}`, 'END:VALARM');
    L.push('END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.map(katla).join('\r\n') + '\r\n';
}

/* ---------- CSV ---------- */
/** Excel'de formül olarak çalışabilecek hücreler etkisizleştirilir. */
export const csvYaz = (satirlar) => '\ufeff' + satirlar.map((s) => s.map((h) => {
  let v = String(h ?? ''); if (/^[=+\-@\t]/.test(v)) v = `'${v}`;
  return /[";\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}).join(';')).join('\r\n');
export function csvOku(ham) {
  const t = String(ham).replace(/^\ufeff/, ''); const ilk = t.split('\n')[0];
  const ayr = ['\t', ';', ','].sort((a, b) => ilk.split(b).length - ilk.split(a).length)[0];
  const satirlar = []; let satir = []; let h = ''; let tirnak = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (tirnak) { if (c === '"') { if (t[i + 1] === '"') { h += '"'; i++; } else tirnak = false; } else h += c; }
    else if (c === '"' && !h) tirnak = true;
    else if (c === ayr) { satir.push(h); h = ''; }
    else if (c === '\n') { satir.push(h.replace(/\r$/, '')); satirlar.push(satir); satir = []; h = ''; }
    else h += c;
  }
  if (h || satir.length) { satir.push(h.replace(/\r$/, '')); satirlar.push(satir); }
  return satirlar.filter((s) => s.some((x) => x.trim()));
}
/** Tablo başlıklarını kişi alanlarına eşler. Dönen: { ad: sütun, soyad: sütun, alanlar: {alanId: sütun} } */
export function basliklariEsle(baslik, bolumler) {
  const es = { ad: -1, soyad: -1, alanlar: {} };
  const esAd = { tckn: ['tc', 'tckn', 'tc no', 'tc kimlik', 'kimlik no'], tel: ['tel', 'cep', 'cep telefonu', 'gsm'], eposta: ['email', 'e mail', 'mail', 'eposta'], dogum: ['d tarihi', 'dogum'], birim: ['gorev yeri', 'bolum', 'kurum', 'okul'], unvan: ['gorev', 'gorevi', 'unvani', 'kadro'], sicil: ['sicil', 'personel no'], baslama: ['ise giris', 'ise giris tarihi', 'baslama tarihi'], iban: ['iban no', 'hesap no'] };
  baslik.forEach((b, i) => {
    const s = sade(b).replace(/[^a-z0-9]+/g, ' ').trim().replace(/^t c\b/, 'tc');
    if (['ad soyad', 'adi soyadi', 'ad soyadi', 'adsoyad', 'isim', 'isim soyisim', 'personel', 'calisan', 'kisi'].includes(s)) { es.ad = i; return; }
    if (['ad', 'adi'].includes(s) && es.ad < 0) { es.ad = i; return; }
    if (['soyad', 'soyadi', 'soyisim'].includes(s)) { es.soyad = i; return; }
    for (const bl of bolumler) if (!bl.tekrarli) for (const f of bl.alanlar) {
      if (es.alanlar[f.id] === undefined && (sade(f.ad).replace(/[^a-z0-9]+/g, ' ').trim() === s || esAd[f.id]?.includes(s))) { es.alanlar[f.id] = i; return; }
    }
  });
  return es;
}
