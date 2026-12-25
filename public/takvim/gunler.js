// Vişne Takvimi: tarih hesapları. Ekrandan bağımsızdır; test: node scripts/takvim-test.mjs
// Tarihler 'YYYY-AA-GG' metnidir; saat dilimi kaymasın diye hesaplar UTC gün sayısıyla yapılır.

export const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export const GUNLER = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

const iki = (n) => String(n).padStart(2, '0');
export const anahtar = (y, a, g) => `${y}-${iki(a)}-${iki(g)}`;
export const parca = (k) => k.split('-').map(Number);
export const gunNo = (k) => { const [y, a, g] = parca(k); return Date.UTC(y, a - 1, g) / 864e5; };
export const noGun = (n) => new Date(n * 864e5).toISOString().slice(0, 10);
export const ekle = (k, n) => noGun(gunNo(k) + n);
export const fark = (a, b) => gunNo(b) - gunNo(a);
export const haftaGunu = (k) => (((gunNo(k) + 3) % 7) + 7) % 7; // 0 = Pazartesi
export const aySonu = (y, a) => new Date(Date.UTC(y, a, 0)).getUTCDate();
export const gecerli = (y, a, g) => y >= 1900 && y <= 2200 && a >= 1 && a <= 12 && g >= 1 && g <= aySonu(y, a);
export function bugun() { const d = new Date(); return anahtar(d.getFullYear(), d.getMonth() + 1, d.getDate()); }
export function uzun(k, yilla = true) {
  const [y, a, g] = parca(k);
  return `${g} ${AYLAR[a - 1]}${yilla ? ' ' + y : ''} ${GUNLER[haftaGunu(k)]}`;
}

/* Dini günler: Diyanet İşleri Başkanlığı yıllık listeleri
   https://vakithesaplama.diyanet.gov.tr/icerik.php?icerik=154 (2027), 185-189 (2028-2032). Okunma: 25.12.2026.
   Kandiller ve Kadir Gecesi, gecenin başladığı akşamın tarihiyle yazılır. */
export const DINI_ILK = 2027, DINI_SON = 2032;
const RAMAZAN_B = ['2027-03-09', '2028-02-26', '2029-02-14', '2030-02-04', '2031-01-24', '2032-01-14'];
const KURBAN_B = ['2027-05-16', '2028-05-05', '2029-04-24', '2030-04-13', '2031-04-02', '2032-03-22'];
const DINI = {
  'Miraç Kandili': ['2027-01-04', '2027-12-24', '2028-12-13', '2029-12-02', '2030-11-22', '2031-11-11', '2032-10-31'],
  'Berat Kandili': ['2027-01-22', '2028-01-11', '2028-12-30', '2029-12-20', '2030-12-09', '2031-11-29', '2032-11-17'],
  'Ramazan başlangıcı': ['2027-02-08', '2028-01-28', '2029-01-16', '2030-01-05', '2030-12-26', '2031-12-15', '2032-12-04'],
  'Kadir Gecesi': ['2027-03-05', '2028-02-22', '2029-02-10', '2030-01-30', '2031-01-20', '2032-01-09', '2032-12-29'],
  'Hicri yılbaşı': ['2027-06-06', '2028-05-25', '2029-05-14', '2030-05-03', '2031-04-23', '2032-04-11'],
  'Aşure Günü': ['2027-06-15', '2028-06-03', '2029-05-23', '2030-05-12', '2031-05-02', '2032-04-20'],
  'Mevlit Kandili': ['2027-08-13', '2028-08-02', '2029-07-23', '2030-07-12', '2031-07-01', '2032-06-19'],
  'Üç ayların başlangıcı': ['2027-11-29', '2028-11-18', '2029-11-07', '2030-10-28', '2031-10-17', '2032-10-06'],
  'Regaip Kandili': ['2027-12-02', '2028-11-23', '2029-11-08', '2030-10-31', '2031-10-16', '2032-10-07'],
};
// Resmî tatiller: 2429 sayılı Kanun. Üçüncü alan: not.
const RESMI = [
  [1, 1, 'Yılbaşı'], [4, 23, 'Ulusal Egemenlik ve Çocuk Bayramı'], [5, 1, 'Emek ve Dayanışma Günü'],
  [5, 19, "Atatürk'ü Anma, Gençlik ve Spor Bayramı"], [7, 15, 'Demokrasi ve Millî Birlik Günü'],
  [8, 30, 'Zafer Bayramı'], [10, 29, 'Cumhuriyet Bayramı'],
];
const OZEL = [
  [2, 14, 'Sevgililer Günü'], [3, 8, 'Dünya Kadınlar Günü'], [3, 14, 'Tıp Bayramı'],
  [3, 18, 'Çanakkale Zaferi ve Şehitleri Anma Günü'], [3, 21, 'Nevruz'],
  [11, 10, "Atatürk'ü Anma Günü"], [11, 24, 'Öğretmenler Günü'],
  [11, 25, 'Kadına Yönelik Şiddete Karşı Mücadele Günü'], [12, 3, 'Dünya Engelliler Günü'], [12, 31, 'Yılbaşı gecesi'],
];
const kacinciPazar = (y, a, n) => anahtar(y, a, 7 - haftaGunu(anahtar(y, a, 1)) + (n - 1) * 7);

// Bir yılın hazır günleri. ana:false olanlar takvimde görünür ama ayrıca hatırlatılmaz (arefe, bayramın 2. günü gibi).
export function hazirGunler(y) {
  const l = [];
  const koy = (tarih, ad, tur, ek = {}) => { if (tarih.startsWith(y + '-')) l.push({ id: `${tur}:${ad}`, tarih, ad, tur, ana: true, not: '', ...ek }); };
  for (const [a, g, ad] of RESMI) koy(anahtar(y, a, g), ad, 'resmi', { not: 'Resmî tatil' });
  koy(anahtar(y, 10, 28), 'Cumhuriyet Bayramı arifesi', 'resmi', { ana: false, not: 'Öğleden sonra resmî tatil' });
  for (const [liste, ad, gun] of [[RAMAZAN_B, 'Ramazan Bayramı', 3], [KURBAN_B, 'Kurban Bayramı', 4]]) for (const t of liste) {
    koy(ekle(t, -1), `${ad} arifesi`, 'dini', { ana: false, not: 'Öğleden sonra resmî tatil' });
    for (let i = 0; i < gun; i++) koy(ekle(t, i), i ? `${ad} ${i + 1}. gün` : ad, 'dini', { ana: !i, not: i ? 'Resmî tatil' : `Resmî tatil, ${gun} gün` });
  }
  for (const [ad, tarihler] of Object.entries(DINI)) for (const t of tarihler) koy(t, ad, 'dini', { not: /Kandili|Gecesi/.test(ad) ? 'Akşam başlar' : '' });
  for (const [a, g, ad] of OZEL) koy(anahtar(y, a, g), ad, 'ozel');
  koy(kacinciPazar(y, 5, 2), 'Anneler Günü', 'ozel');
  koy(kacinciPazar(y, 6, 3), 'Babalar Günü', 'ozel');
  return l;
}

// Kişisel kayıt: { id, ad, tarih, yilli, tur, tekrar: 'yil'|'ay'|'yok', hat, not }
export function kisiselGunler(k, y) {
  const [by, ba, bg] = parca(k.tarih);
  const yap = (tarih, ek = '') => ({ id: k.id, tarih, ad: k.ad, tur: 'kisisel', alt: k.tur, ana: true, hat: k.hat, not: [ek, k.not].filter(Boolean).join(' · ') });
  if (k.tekrar === 'yok') return by === y ? [yap(k.tarih)] : [];
  if (y < by) return [];
  if (k.tekrar === 'ay') {
    const l = [];
    for (let a = y === by ? ba : 1; a <= 12; a++) l.push(yap(anahtar(y, a, Math.min(bg, aySonu(y, a)))));
    return l;
  }
  const n = y - by;
  const ek = k.yilli && n > 0 ? (k.tur === 'dogum' ? `${n} yaşına giriyor` : k.tur === 'yildonum' ? `${n}. yıl` : '') : '';
  return [yap(anahtar(y, ba, Math.min(bg, aySonu(y, ba))), ek)];
}

const SIRA = { kisisel: 0, resmi: 1, dini: 2, ozel: 3 };
// mod: { resmi|dini|ozel: 'hatirlat'|'goster'|'gizle' }
export function yilGunleri(y, kayitlar, mod, varsayilanHat = 5) {
  const hazir = hazirGunler(y).filter((g) => mod[g.tur] !== 'gizle')
    .map((g) => ({ ...g, hat: g.ana && mod[g.tur] === 'hatirlat' ? varsayilanHat : null }));
  return [...hazir, ...kayitlar.flatMap((k) => kisiselGunler(k, y))]
    .sort((a, b) => (a.tarih < b.tarih ? -1 : a.tarih > b.tarih ? 1 : SIRA[a.tur] - SIRA[b.tur]));
}

const sade = (s) => s.toLocaleLowerCase('tr').replace(/[ıİ]/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/â/g, 'a').replace(/î/g, 'i').replace(/’/g, "'");
const AY_SADE = AYLAR.map(sade);
export function turTahmin(ad) {
  const s = sade(ad);
  if (/dogum ?gun|dogdu|yas gunu/.test(s)) return 'dogum';
  if (/yil ?donum|evlilik|nikah|nisan yil/.test(s)) return 'yildonum';
  if (/odeme|kira|fatura|sigorta|vergi|taksit|aidat|kredi|kasko|muayene|abonelik/.test(s)) return 'odeme';
  if (/randevu|sinav|toplanti|doktor|ucus|bilet/.test(s)) return 'randevu';
  return 'diger';
}

// Tek satırlık serbest yazıyı kayda çevirir; tarih bulunamazsa null döner.
export function satirCoz(satir, simdi, hat = 5) {
  const ham = satir.trim();
  if (!ham) return null;
  const s = sade(ham); // harf sayısı aynı kalır; konumlar ham metinle eşleşir
  const [sy] = parca(simdi);
  let m, g, a, y, tekrar = 'yil';
  const EK = "(?:'?[a-z]{1,4})?(?=$|[\\s,:;.\\-])";
  if ((m = s.match(new RegExp(`(?:^|\\s)her ayin (\\d{1,2})${EK}`)))) {
    g = +m[1]; tekrar = 'ay';
    if (g < 1 || g > 31) return null;
    let [yy, aa] = parca(simdi);
    let t = anahtar(yy, aa, Math.min(g, aySonu(yy, aa)));
    if (t < simdi) { aa++; if (aa > 12) { aa = 1; yy++; } }
    // Ayın 31'i kısa aylarda kaybolmasın diye başlangıç, o günü olan bir aya kurulur
    while (g > aySonu(yy, aa)) { aa--; if (!aa) { aa = 12; yy--; } }
    [y, a] = [yy, aa];
  } else if ((m = s.match(/(?:^|[^\d])(\d{1,2})[./-](\d{1,2})(?:[./-](\d{4}))?(?!\d)/))) {
    [g, a, y] = [+m[1], +m[2], m[3] ? +m[3] : null];
  } else if ((m = s.match(new RegExp(`(?:^|[^\\d])(\\d{1,2})\\s+(${AY_SADE.join('|')})(?:\\s+(\\d{4}))?${EK}`)))) {
    [g, a, y] = [+m[1], AY_SADE.indexOf(m[2]) + 1, m[3] ? +m[3] : null];
  } else return null;
  const yilVar = tekrar === 'yil' && y !== null;
  if (y === null) {
    if (!gecerli(2028, a, g)) return null; // 29 Şubat kabul
    y = sy;
    if (anahtar(y, a, Math.min(g, aySonu(y, a))) < simdi) y++;
    if (g > aySonu(y, a)) while (!gecerli(y, a, g)) y--;
  }
  if (!gecerli(y, a, g)) return null;
  let ad = (ham.slice(0, m.index) + ' ' + ham.slice(m.index + m[0].length));
  const tekSefer = /(tek|bir) (sefer|kere)(lik)?/i;
  if (tekrar === 'yil' && tekSefer.test(ad)) { tekrar = 'yok'; ad = ad.replace(tekSefer, ''); }
  ad = ad.replace(/\s+/g, ' ').replace(/^[\s,:;.\-–]+|[\s,:;\-–]+$/g, '');
  if (!ad) return null;
  ad = (ad[0].toLocaleUpperCase('tr') + ad.slice(1)).slice(0, 80);
  const tur = turTahmin(ad);
  if (tur === 'randevu' && tekrar === 'yil') tekrar = 'yok';
  return { ad, tarih: anahtar(y, a, g), yilli: yilVar && y < sy, tur, tekrar, hat, not: '' };
}

/* Telefonun kendi takvimi için .ics. Her gün için iki kayıt yazılır: günün kendisi ve hatırlatma günü
   saat 09.00'da bir uyarı. Bazı takvimler içe aktarırken alarmı attığı için hatırlatma ayrı kayıttır. */
export function icsYap(olaylar, simdi) {
  const kac = (s) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  const kod = new TextEncoder();
  const katla = (s) => { // satır en çok 75 bayt
    let cikti = '', n = 0;
    for (const h of s) { const b = kod.encode(h).length; if (n + b > 74) { cikti += '\r\n '; n = 1; } cikti += h; n += b; }
    return cikti;
  };
  const duz = (k) => k.replace(/-/g, '');
  const damga = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  const l = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Visne Takvimi//TR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Vişne Takvimi'];
  for (const o of olaylar) {
    const uid = `${encodeURIComponent(o.id)}-${duz(o.tarih)}`;
    l.push('BEGIN:VEVENT', `UID:${uid}@visne`, `DTSTAMP:${damga}`, `DTSTART;VALUE=DATE:${duz(o.tarih)}`, `DTEND;VALUE=DATE:${duz(ekle(o.tarih, 1))}`,
      `SUMMARY:${kac(o.ad)}`, ...(o.not ? [`DESCRIPTION:${kac(o.not)}`] : []), 'TRANSP:TRANSPARENT', 'END:VEVENT');
    if (o.hat === null || o.hat === undefined) continue;
    const h = ekle(o.tarih, -o.hat);
    if (h < simdi) continue;
    const bas = o.hat ? `${o.hat} gün kaldı: ${o.ad}` : `Bugün: ${o.ad}`;
    l.push('BEGIN:VEVENT', `UID:${uid}-h@visne`, `DTSTAMP:${damga}`, `DTSTART:${duz(h)}T090000`, `DTEND:${duz(h)}T091500`,
      `SUMMARY:${kac(bas)}`, `DESCRIPTION:${kac(uzun(o.tarih))}`, 'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0S', `DESCRIPTION:${kac(bas)}`, 'END:VALARM', 'END:VEVENT');
  }
  l.push('END:VCALENDAR');
  return l.map(katla).join('\r\n') + '\r\n';
}
