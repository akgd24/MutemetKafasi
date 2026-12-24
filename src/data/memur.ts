// Memur maaşı parametreleri ve hesap motoru.
// Hesaplayıcı, "Bordromu Anlat" sayfası ve güncellik etiketleri bu dosyayı kullanır.
// Yeni dönem katsayıları açıklandığında yalnızca DONEMLER dizisine bir satır eklemek yeterli.

export type Donem = {
  ad: string;             // "Temmuz–Aralık 2026"
  bas: string;            // ISO başlangıç
  bit: string;            // ISO bitiş
  aylik: number;          // Aylık katsayı
  taban: number;          // Taban aylık katsayısı
  yan: number;            // Yan ödeme katsayısı
};

// Kaynak: Hazine ve Maliye Bakanlığı mali ve sosyal haklar genelgeleri (2026).
export const DONEMLER: Donem[] = [
  { ad: 'Ocak–Haziran 2026', bas: '2026-01-01', bit: '2026-06-30', aylik: 1.387871, taban: 22.722793, yan: 0.440141 },
  { ad: 'Temmuz–Aralık 2026', bas: '2026-07-01', bit: '2026-12-31', aylik: 1.575512, taban: 25.794915, yan: 0.499649 },
];

/** Hesaplayıcıların ve rakam içeren yazıların dayandığı güncel dönem. */
export const GUNCEL = DONEMLER[DONEMLER.length - 1];

// 2026 vergi parametreleri
export const VERGI = {
  yil: 2026,
  asgariBrut: 33030,
  damga: 0.00759,
  dilim: [[190000, 0.15], [400000, 0.20], [1500000, 0.27], [5300000, 0.35], [Infinity, 0.40]] as [number, number][],
};
export type VergiParam = { yil: number; asgariBrut: number; damga: number; dilim: [number, number][]; dilimKesin?: boolean };

// 2027 vergi parametreleri (işçi ve 4/B hesapları 1 Ocak 2027'den geçerli rakamlarla bunu kullanır).
// Asgari ücret: Asgari Ücret Tespit Komisyonu kararı, net 36.521 TL (22.12.2026'da açıklandı); net 36.521,10 TL (ÇSGB duyurusu); brüt = net / 0,85 = 42.966,00.
// Gelir vergisi dilimleri: 2027 Gelir Vergisi Genel Tebliği yayımlanana kadar 2026 dilimleri kullanılır (dilimKesin: false).
// Memur hesapları ocak 2027 katsayıları açıklanınca 2027'ye geçer (VERGI ile birlikte).
export const VERGI_2027: VergiParam = {
  yil: 2027,
  asgariBrut: 42966.00,
  damga: 0.00759,
  dilim: VERGI.dilim,
  dilimKesin: false,
};

// 657 sayılı Kanun md. 43 gösterge tablosu (derece → kademe 1, 2, 3). 4. değer bir üst derecenin 1. kademesidir.
export const GOSTERGE: Record<number, number[]> = {
  1: [1320, 1380, 1440], 2: [1155, 1210, 1265], 3: [1020, 1065, 1110], 4: [915, 950, 985],
  5: [835, 865, 895], 6: [760, 785, 810], 7: [705, 720, 740], 8: [660, 675, 690],
  9: [620, 630, 645], 10: [590, 600, 610], 11: [560, 570, 580], 12: [545, 550, 555],
  13: [530, 535, 540], 14: [515, 520, 525], 15: [500, 505, 510],
};

// Aile yardımı göstergeleri (657 md. 202; tutar = gösterge × aylık katsayı)
export const AILE = { es: 2273, cocuk06: 500, cocuk: 250, engelli06: 800, engelli: 400 };

// Kişi payları
export const PRIM = {
  '5510': { emeklilik: 0.09, gss: 0.05 },
  // 5434: %16 kişi keseneği tek başına uygulanır; GSS kişi payı kesilmez (%12 GSS primi kurumca ödenir, 5510 geç. md. 4).
  '5434': { emeklilik: 0.16, gss: 0 },
} as const;

// İşveren (kurum) payları. Aylıksız izin kişi borcu aracı (src/data/ayliksiz-izin.ts) kullanır.
// 5510: 5510 sayılı Kanun md. 81, mevzuat.gov.tr güncel metni (6 Aralık 2026'da okundu):
//   (a) MYÖ işveren hissesi %12. 7566 sayılı Kanun md. 23 ile %11'den %12'ye çıktı (RG 19.12.2025/33112,
//       Ocak 2026 bildirgesinden itibaren). (f) GSS işveren hissesi %7,5.
// 5434: kurum karşılığı %20; 5434 md. 15 mülga olup geç. md. 4 yollamasıyla uygulanıyor. GSS %12 kurumca ödenir
//   (5510 geç. md. 4). KBS uygulamasıyla karşılaştırılarak doğrulandı (06.12.2026): kurum karşılığı %20 ve GSS %12,
//   kişi keseneğiyle aynı matrah (gösterge + emekliliğe esas ek gösterge + taban + kıdem + ek 70/b) üzerinden.
export const KURUM_PAYI = {
  '5510': { emeklilik: 0.12, gss: 0.075 },
  '5434': { emeklilik: 0.20, gss: 0.12 },
} as const;
export const KURUM_TEYIT: Record<'5510' | '5434', boolean> = { '5510': false, '5434': false };

// Aylıksız izinde kurumca ödenen GSS primi: 5510 md. 45 son fıkra (6111 ile eklenen cümleler).
// "Aylıksız izne ayrıldıkları tarihteki prime esas kazançları üzerinden %12" (PEK alt sınırının altında olmamak kaydıyla).
export const AYLIKSIZ_GSS = 0.12;

export const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

export type Girdi = {
  gosterge: number;       // derece-kademe göstergesi
  ekGosterge: number;
  yil: number;            // hizmet yılı (kıdem)
  yanPuan: number;        // yan ödeme puanı
  oht: number;            // özel hizmet tazminatı (TL, güncel dönem bordrosundan)
  ekOdeme: number;        // 666 KHK ek ödeme (TL, güncel dönem bordrosundan)
  diger: number;          // vergiye tabi diğer ödemeler (TL)
  es: boolean;            // çalışmayan eş
  c06: number; c6: number; // 0-6 yaş ve 6 yaş üstü çocuk
  statu: '5510' | '5434';
  /** Yalnız 5434: emekliliğe esas ek gösterge (KBS "Emekliliğe Esas Ek Gösterge"; 5434 mülga ek 67).
   *  Boş veya 0 ise ekGosterge kullanılır. */
  emekliEkGosterge?: number;
  sendika: number;        // sendika aidatı (TL)
  /** Şahıs sigortası primi indirimi (GVK md. 63/3), aylık TL: ölüm, kaza, sağlık vb. poliçelerde primin tamamı,
   *  hayat sigortasında primin %50'si. Boşsa 0. Yalnız gelir vergisi matrahından düşülür; nete etkisi vergi üzerindendir. */
  sigorta?: number;
  /** İlave ödeme (375 KHK ek md. 40), güncel dönem TL. Boşsa 0. Varsayılan: ILAVE_GOSTERGE × aylık katsayı. */
  ilaveOdeme?: number;
  /** Toplu sözleşme ikramiyesi (375 KHK ek md. 4), güncel dönem TL. Boşsa 0. Sendika üyelerine TS_IKRAMIYE_GOSTERGE × aylık katsayı. */
  tsIkramiye?: number;
  ay: number;             // 0-11
};

// İlave ödeme: 375 sayılı KHK ek md. 40 (7456 s. K. md. 28 ile eklendi, 14.07.2023). Tutar = 15.965 gösterge × memur aylık
//   katsayısı; unvandan bağımsız, kapsamdakilere aynı tutar. "Damga vergisi hariç herhangi bir vergi ve sigorta prim
//   kesintisine tabi tutulmaz" ve başka ödemelerin hesabına girmez → gelir vergisi matrahına ve PEK'e girmez, damgaya girer.
//   Kaynak: mevzuat.gov.tr 375 KHK metni (MevzuatMetin/4.5.375.pdf), 06.12.2026'da okundu.
export const ILAVE_GOSTERGE = 15965;
// Toplu sözleşme ikramiyesi: 375 sayılı KHK ek md. 4 (birinci fıkra 7524 s. K. md. 59 ile değişik): aidatı kesilen sendika
//   üyelerine her ay, toplu sözleşmeyle belirlenen tutarda. Aynı maddeye göre damga vergisi hariç vergi ve kesintiye tabi değil.
//   Tutar: Kamu Görevlileri Hakem Kurulu 26.08.2025 tarihli 2025/1 sayılı Kararı md. 22 (RG 27.08.2025/32999; 2026–2027):
//   aylık 707 gösterge × memur aylık katsayısı.
export const TS_IKRAMIYE_GOSTERGE = 707;

export const ORNEK: Girdi = {
  gosterge: 1110, ekGosterge: 2200, yil: 10, yanPuan: 800, oht: 0, ekOdeme: 0, diger: 0,
  es: true, c06: 1, c6: 0, statu: '5510', sendika: 0, ay: 11,
  ilaveOdeme: Math.round(ILAVE_GOSTERGE * GUNCEL.aylik * 100) / 100, tsIkramiye: 0, sigorta: 0,
};

const r2 = (n: number) => Math.round(n * 100) / 100;
/** İsteğe bağlı TL alanı: tanımsız, NaN veya negatifse 0. */
const tl = (n: number | undefined) => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : 0);

// 5434 iştirakçileri: kesenek/karşılık matrahına eklenen "tazminat aylığı". Memura ödenmez; brüte, vergiye, damgaya girmez.
// Dayanak: 5434 s. K. mülga ek md. 70/(b); bent metni 7417 s. K. md. 2 (RG 05.07.2022/31887), yürürlük 15.01.2023
//   (7417 md. 65/1-a). 5510 geç. md. 4 gereği uygulanır. Ek 70'in ikinci fıkrası AYM E.2022/110, K.2023/115 ile
//   iptal (RG 19.09.2023/32314); oran tablosu yürürlükte. Kontrol: mevzuat.gov.tr 5434 metni, 18.08.2026 sürümü.
// Oranlar 2015/8057 BKK ile 15'er puan artırılmış hâlidir; 7417 yalnız grup sınırlarını değiştirdi.
// Araştırma: sanal-ofis/isler/2026-12-hafta-2/is3-5434-kesenek-unsuru.md (Can Öztürk, 2. tur, 06.12.2026).
// [ek gösterge alt sınırı (dahil), oran], azalan sırada.
export const EK70_ORAN: [number, number][] = [
  [8400, 2.55], [7800, 2.15], [7000, 1.95], [5400, 1.65], [3600, 1.45], [2800, 0.85], [0, 0.55],
];

/** 5434 kurum karşılığı oranı (%20). Yalnız mülga ek 67 farkının kişiden kesilen karşılık kısmında kullanılır.
 *  Kaynak: SGK Kesenek Bilgi Sistemi Kullanma Kılavuzu (2008) ve SGK 2023/1 Genelgesi (%16 kişi / %20 kurum). */
export const KURUM_KARSILIGI_5434 = 0.20;

/** Ek 70/b'deki "en yüksek Devlet memuru aylığı (ek gösterge dahil) brüt tutarı" = (1500 + 8000) × aylık katsayı.
 *  Taban ve kıdem aylığı dahil DEĞİLDİR (SGK 2023/1 Genelgesi örnekleri). ÖHT/ek ödeme hesabında kullanmayın. */
export const enYuksekMemurAyligiEk70 = (d: Pick<Donem, 'aylik'>) => 9500 * d.aylik;

/** Ek göstergeye bağlı kesenek katkı unsuru (5434 mülga ek 70/b). */
export function ek70Katki(ekGosterge: number, d: Pick<Donem, 'aylik'>): { oran: number; tutar: number; formul: string } {
  const eg = Number.isFinite(ekGosterge) ? Math.max(0, ekGosterge) : 0;
  const oran = EK70_ORAN.find(([alt]) => eg >= alt)![1];
  return { oran, tutar: r2(enYuksekMemurAyligiEk70(d) * oran), formul: `9.500 × ${d.aylik} × %${Math.round(oran * 100)}` };
}

/** 5434 kesenek hesabındaki ek gösterge: emekliEkGosterge > 0 ise o, değilse ekGosterge. */
export const emekliEkGostergesi = (g: Girdi): number =>
  Number.isFinite(g.emekliEkGosterge) && (g.emekliEkGosterge as number) > 0 ? (g.emekliEkGosterge as number) : g.ekGosterge;

export function donemOf(ay: number, yil = VERGI.yil): Donem {
  const d = `${yil}-${String(ay + 1).padStart(2, '0')}-15`;
  return DONEMLER.find((x) => x.bas <= d && d <= x.bit) ?? GUNCEL;
}

export function vergi(matrah: number, dilim: [number, number][] = VERGI.dilim) {
  let t = 0, prev = 0;
  for (const [lim, oran] of dilim) { if (matrah > prev) t += (Math.min(matrah, lim) - prev) * oran; prev = lim; }
  return t;
}

export type Kalem = { key: string; ad: string; tutar: number; formul: string };

/** Bir ayın brüt kalemleri. */
export function kalemler(g: Girdi, d: Donem): Kalem[] {
  const f = (n: number) => n.toLocaleString('tr-TR');
  const k = Math.min(Math.max(g.yil, 0), 25);
  const aileG = (g.es ? AILE.es : 0) + g.c06 * AILE.cocuk06 + g.c6 * AILE.cocuk;
  // ÖHT ve ek ödeme en yüksek devlet memuru aylığına bağlıdır; kullanıcı güncel dönem tutarını girer,
  // diğer dönemler katsayı oranıyla ölçeklenir.
  const olcek = d.aylik / GUNCEL.aylik;
  const bordro = d === GUNCEL ? 'Bordronuzdan' : `Bordronuzdan, ${d.ad} katsayısına göre`;
  const list: Kalem[] = [
    { key: 'aylik', ad: 'Gösterge aylığı', tutar: r2(g.gosterge * d.aylik), formul: `${f(g.gosterge)} × ${d.aylik}` },
    { key: 'ekgosterge', ad: 'Ek gösterge aylığı', tutar: r2(g.ekGosterge * d.aylik), formul: `${f(g.ekGosterge)} × ${d.aylik}` },
    { key: 'taban', ad: 'Taban aylık', tutar: r2(1000 * d.taban), formul: `1.000 × ${d.taban}` },
    { key: 'kidem', ad: 'Kıdem aylığı', tutar: r2(k * 20 * d.aylik), formul: `${k} yıl × 20 × ${d.aylik}` },
    { key: 'yanodeme', ad: 'Yan ödeme', tutar: r2(g.yanPuan * d.yan), formul: `${f(g.yanPuan)} × ${d.yan}` },
    { key: 'oht', ad: 'Özel hizmet tazminatı', tutar: r2(g.oht * olcek), formul: bordro },
    { key: 'ekodeme', ad: 'Ek ödeme (666 KHK)', tutar: r2(g.ekOdeme * olcek), formul: bordro },
    { key: 'ilave', ad: 'İlave ödeme (375 KHK ek 40)', tutar: r2(tl(g.ilaveOdeme) * olcek), formul: bordro },
    { key: 'tsikramiye', ad: 'Toplu sözleşme ikramiyesi', tutar: r2(tl(g.tsIkramiye) * olcek), formul: bordro },
    { key: 'diger', ad: 'Diğer ödemeler', tutar: r2(g.diger), formul: 'Bordronuzdan' },
    { key: 'aile', ad: 'Aile yardımı', tutar: r2(aileG * d.aylik), formul: `${f(aileG)} × ${d.aylik}` },
  ];
  return list.filter((x) => x.tutar > 0 || ['aylik', 'taban'].includes(x.key));
}

export type AySonuc = {
  ay: number; donem: Donem; kalemler: Kalem[]; brut: number;
  pek: number;            // prime/keseneğe esas kazanç
  ek70: number;           // 5434: matraha eklenen tazminat aylığı (ödenmez); 5510'da 0
  ek67: number;           // 5434: yüksek emekli ek göstergesi farkının kişiden kesilen kurum karşılığı; diğerlerinde 0
  emeklilik: number; gss: number; sendika: number;
  sigorta: number;        // GVK 63/3 kapsamında matrahtan düşülen şahıs sigortası primi (sınırlar uygulanmış)
  matrah: number; kumMatrah: number;
  gv: number; dv: number; kesinti: number; net: number; dilim: number;
};

/** Ocak'tan Aralık'a 12 ayı kümülatif matrahla hesaplar. */
export function yillik(g: Girdi): AySonuc[] {
  const p = PRIM[g.statu];
  const asgMatrah = VERGI.asgariBrut * (1 - 0.14 - 0.01);
  const dvIst = r2(VERGI.asgariBrut * VERGI.damga);
  let kum = 0;
  let sigKum = 0;
  // GVK md. 63/3 (6327 s. K. ile değişik; mevzuat.gov.tr 193 metni, 01.07.2026 PDF'i, 06.12.2026'da okundu):
  //   indirim konusu primler "ödendiği ayda elde edilen ücretin %15'ini ve yıllık olarak asgari ücretin yıllık tutarını aşamaz".
  //   Cumhurbaşkanı oranları değiştirmeye yetkili; değiştirilmediği varsayıldı (kontrol edilmeli).
  //   "Ücret" tabanı olarak aile yardımı dışındaki brüt ödemeler alındı (kontrol edilmeli: vergiden istisna kalemlerin
  //   %15 tabanına girip girmediği). BES katkı payı bu bende girmez (2013'ten beri devlet katkısı sistemi).
  const sigYillikSinir = VERGI.asgariBrut * 12;
  const out: AySonuc[] = [];
  for (let ay = 0; ay < 12; ay++) {
    const d = donemOf(ay);
    const ks = kalemler(g, d);
    const t = (key: string) => ks.find((x) => x.key === key)?.tutar ?? 0;
    const brut = r2(ks.reduce((s, x) => s + x.tutar, 0));
    // Prime/keseneğe esas kazanç.
    // 5510 (4/1-c), md. 80/(a): gösterge, ek gösterge, taban, kıdem aylığı, makam/temsil/görev tazminatı
    //   ve özel hizmet tazminatı dahil; yan ödeme, 666 KHK ek ödemesi, aile ve çocuk yardımı hariç.
    //   ÖHT'nin 5510 PEK'ine girdiği patron tarafından teyit edildi (6 Aralık 2026). Makam/temsil/görev
    //   tazminatı için girdi alanı yok; bu tazminatları alanlar hesaplayıcının kapsamı dışında.
    //   Oranlar: emeklilik %9 kişi + %12 devlet (Ocak 2026'dan beri; KURUM_PAYI), GSS %5 kişi + %7,5 devlet (burada yalnızca kişi payı kesilir).
    // 5434: gösterge, emekliliğe esas ek gösterge, taban ve kıdem aylığı + ek 70/b tazminat aylığı;
    //   yan ödeme, ÖHT ve ek ödeme girmez (SGK Kesenek Bilgi Sistemi kılavuzu; SGK 2023/1 Genelgesi).
    let pek: number, ek70 = 0, ek67 = 0;
    if (g.statu === '5434') {
      const eeg = emekliEkGostergesi(g);
      ek70 = ek70Katki(eeg, d).tutar;
      pek = r2(t('aylik') + r2(eeg * d.aylik) + t('taban') + t('kidem') + ek70);
      if (eeg > g.ekGosterge) {
        // Mülga ek 67: ek gösterge farkından doğan kesenek ve karşılığın tamamı kişiden kesilir.
        // Kesenek (%16) zaten pek üzerinden alınıyor; burada farkın karşılık (%20) kısmı eklenir.
        const pekOdeme = r2(t('aylik') + t('ekgosterge') + t('taban') + t('kidem') + ek70Katki(g.ekGosterge, d).tutar);
        ek67 = r2((pek - pekOdeme) * KURUM_KARSILIGI_5434);
      }
    } else {
      pek = t('aylik') + t('ekgosterge') + t('taban') + t('kidem') + t('oht');
    }
    const emeklilik = r2(pek * p.emeklilik);
    const gss = r2(pek * p.gss);
    // Gelir vergisine tabi olmayanlar: aile yardımı (657 md. 202), 666 KHK ek ödemesi (375 KHK ek 9: "damga vergisi hariç
    //   herhangi bir vergiye tabi tutulmaz"), özel hizmet tazminatı (657 md. 152 III son paragraf: "Bu maddenin ikinci
    //   bölümünde yer alan tazminatlar damga vergisi hariç herhangi bir vergiye tabi değildir"; mevzuat.gov.tr 657 metni,
    //   26.11.2026 PDF'i, 06.12.2026'da okundu), ilave ödeme (375 KHK ek 40) ve toplu sözleşme ikramiyesi (375 KHK ek 4).
    //   ÖHT yine de 5510 PEK'ine girer; emeklilik ve GSS kişi payları matrahtan tam olarak düşülür (GVK md. 63).
    const vergiye = brut - t('aile') - t('ekodeme') - t('oht') - t('ilave') - t('tsikramiye');
    const sigorta = r2(Math.max(0, Math.min(tl(g.sigorta), (brut - t('aile')) * 0.15, sigYillikSinir - sigKum)));
    sigKum = r2(sigKum + sigorta);
    const matrah = Math.max(0, r2(vergiye - emeklilik - gss - g.sendika - sigorta));
    const onceki = kum; kum = r2(kum + matrah);
    const ist = vergi(asgMatrah * (ay + 1)) - vergi(asgMatrah * ay);
    const gv = Math.max(0, r2(vergi(kum) - vergi(onceki) - ist));
    const dv = Math.max(0, r2((brut - t('aile')) * VERGI.damga - dvIst));
    // ek67 gelir vergisi matrahından düşülmez: GVK md. 63 kapsamında olup olmadığı teyit edilmedi (ihtiyatlı).
    const kesinti = r2(emeklilik + ek67 + gss + gv + dv + g.sendika);
    let dilim = 0.15; for (const [lim, o] of VERGI.dilim) if (kum <= lim) { dilim = o; break; }
    out.push({ ay, donem: d, kalemler: ks, brut, pek, ek70, ek67, emeklilik, gss, sendika: g.sendika, sigorta, matrah, kumMatrah: kum, gv, dv, kesinti, net: r2(brut - kesinti), dilim });
  }
  return out;
}

/** URL parametreleri ↔ girdi (hesap sonucunu bağlantıyla paylaşmak için). */
const KEYS: (keyof Girdi)[] = ['gosterge', 'ekGosterge', 'emekliEkGosterge', 'yil', 'yanPuan', 'oht', 'ekOdeme', 'ilaveOdeme', 'tsIkramiye', 'diger', 'es', 'c06', 'c6', 'statu', 'sendika', 'sigorta', 'ay'];
export function toQuery(g: Girdi) {
  const q = new URLSearchParams();
  for (const k of KEYS) { const v = g[k]; if (v !== ORNEK[k] || k === 'gosterge' || k === 'ay') q.set(k, typeof v === 'boolean' ? (v ? '1' : '0') : String(v)); }
  return q.toString();
}
export function fromQuery(s: string, base: Girdi = ORNEK): Girdi {
  const q = new URLSearchParams(s);
  const g: any = { ...base };
  for (const k of KEYS) {
    const v = q.get(k); if (v == null) continue;
    if (k === 'es') g.es = v === '1';
    else if (k === 'statu') g.statu = v === '5434' ? '5434' : '5510';
    else { const n = parseFloat(v); if (Number.isFinite(n) && n >= 0) g[k] = n; }
  }
  g.ay = Math.min(11, Math.round(g.ay));
  return g;
}
