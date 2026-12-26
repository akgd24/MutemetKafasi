// Aylıksız izne ayrılan memurun peşin aldığı aylık için kişi borcu ve SGK / kesenek düzeltmesi.
// Hesap çekirdeği: /maas-ve-butce/ayliksiz-izin-kisi-borcu sayfası ve scripts/ayliksiz-izin-excel.py
// (Excel şablonu) bu modülü kullanır. Oranlar src/data/memur.ts'ten gelir; burada oran yazılmaz.
//
// Kurallar (patron, 6 Aralık 2026):
// - Aylık her ayın 15'inde peşin ödenir; maaş dönemi 15'inden ertesi ayın 14'üne kadardır ve 30 gün sayılır.
// - Çalışılan gün = dönem başından izin başlangıcına kadar geçen gün; izin başlangıç günü çalışılmamış sayılır.
//   Bazı kurumlar başlangıç gününü de çalışılmış sayar (seçenek: baslangicCalisilmis).
// - Fazla gün = 30 − çalışılan gün.
// - Kişi borcu (net) = aylık net ödenen ÷ 30 × fazla gün. Net = brüt ödemeler − yasal kesintiler
//   (emeklilik/kesenek kişi payı, GSS kişi payı, gelir vergisi, damga vergisi). İcra, nafaka, sendika,
//   BES gibi özel kesintiler neti azaltmaz; onlar kontrol listesinde ayrıca ele alınır.
// - SGK ve vergi tarafı kurumca düzeltilir; araç bunları bilgi amaçlı gösterir.
// Dayanaklar ve teyit notları DAYANAKLAR dizisindedir.

import { PRIM, KURUM_PAYI, KURUM_TEYIT, AYLIKSIZ_GSS, GUNCEL, AILE, ORNEK as MEMUR_ORNEK, EK70_ORAN, yillik, ek70Katki, donemOf } from './memur';

export type Statu = '5510' | '5434';
export type IzinTuru = 'dogum' | 'diger';

export type KalemGirdi = {
  key: string;
  ad: string;
  tutar: number;        // aylık brüt tutar (TL)
  pek: boolean;         // 5510 prime esas kazanca girer mi
  kesenek: boolean;     // 5434 kesenek matrahına girer mi
};

export type Girdi = {
  izinTarihi: string;            // YYYY-AA-GG, aylıksız iznin başladığı gün
  statu: Statu;
  izinTuru: IzinTuru;
  baslangicCalisilmis: boolean;  // izin başlangıç günü çalışılmış sayılsın mı
  mod: 'kalem' | 'toplam';
  kalemler: KalemGirdi[];
  netToplam: number;             // "toplam" modunda: aylık net ödenen
  matrah: number;                // PEK (5510) / kesenek matrahı (5434); 0 ise kalemlerden bulunur
  /** Yalnız 5434: emekliliğe esas ek gösterge (ek 70/b oranı bunun grubuna göre). 0 veya boşsa
   *  ek gösterge kaleminden bulunur (tutar ÷ aylık katsayı). Matrah girildiyse kullanılmaz. */
  emekliEkGosterge?: number;
  gelirVergisi: number;          // o ayın bordrosunda kesilen
  damgaVergisi: number;
};

/** Varsayılan kalem listesi; PEK / kesenek bayrakları memur.ts'teki hesapla aynıdır. */
export const KALEMLER: Omit<KalemGirdi, 'tutar'>[] = [
  { key: 'aylik', ad: 'Gösterge aylığı', pek: true, kesenek: true },
  { key: 'ekgosterge', ad: 'Ek gösterge aylığı', pek: true, kesenek: true },
  { key: 'taban', ad: 'Taban aylık', pek: true, kesenek: true },
  { key: 'kidem', ad: 'Kıdem aylığı', pek: true, kesenek: true },
  { key: 'oht', ad: 'Özel hizmet tazminatı', pek: true, kesenek: false },
  { key: 'yanodeme', ad: 'Yan ödeme', pek: false, kesenek: false },
  { key: 'ekodeme', ad: 'Ek ödeme (666 KHK)', pek: false, kesenek: false },
  { key: 'aile', ad: 'Aile yardımı (eş)', pek: false, kesenek: false },
  { key: 'cocuk', ad: 'Çocuk yardımı', pek: false, kesenek: false },
  { key: 'diger', ad: 'Diğer ödemeler', pek: false, kesenek: false },
];

export const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

const pad = (n: number) => String(n).padStart(2, '0');
function parse(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return { y, m, d, t: Date.UTC(y, m - 1, d) };
}
const iso = (t: number) => { const x = new Date(t); return `${x.getUTCFullYear()}-${pad(x.getUTCMonth() + 1)}-${pad(x.getUTCDate())}`; };
export const trTarih = (s: string) => { const { y, m, d } = parse(s); return `${pad(d)}.${pad(m)}.${y}`; };

/** İzin tarihinin düştüğü maaş dönemi ile çalışılan ve fazla ödenen gün. */
export function gunler(izinTarihi: string, baslangicCalisilmis: boolean) {
  const { y, m, d, t } = parse(izinTarihi);
  const bas = d >= 15 ? Date.UTC(y, m - 1, 15) : Date.UTC(y, m - 2, 15);
  const sonrakiBas = d >= 15 ? Date.UTC(y, m, 15) : Date.UTC(y, m - 1, 15);
  const takvim = Math.round((t - bas) / 86400000);           // dönem başından izin gününe kadar (izin günü hariç)
  const calisilan = Math.min(30, takvim + (baslangicCalisilmis ? 1 : 0));
  return {
    donemBas: iso(bas),
    donemBit: iso(sonrakiBas - 86400000),
    calisilan,
    fazla: 30 - calisilan,
    // Örnek: 20'sinde izin → 15, 16, 17, 18, 19 = 5 gün (başlangıç çalışılmış sayılırsa 6).
    sonCalisilanGun: iso(t - (baslangicCalisilmis ? 0 : 86400000)),
  };
}

export type Satir = { ad: string; tutar: number; formul: string; pay: number; payFormul: string };
export type SgkSatir = {
  ad: string; taraf: 'Kişi' | 'Kurum'; oran: number;
  eski: number; yeni: number; fark: number;   // fark > 0: iade / mahsup; fark < 0: ek ödeme / ek bildirim
  formul: string; not?: string; teyit?: boolean;
};

export type Sonuc = ReturnType<typeof hesapla>;

const f2 = (n: number) => n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const yuzde = (o: number) => '%' + (o * 100).toLocaleString('tr-TR', { maximumFractionDigits: 2 });

export function hesapla(g: Girdi) {
  const gun = gunler(g.izinTarihi, g.baslangicCalisilmis);
  const { calisilan: w, fazla: f } = gun;
  const kisi = PRIM[g.statu];
  const kurum = KURUM_PAYI[g.statu];
  const kalemModu = g.mod === 'kalem';
  const kalemler = kalemModu ? g.kalemler.filter((k) => k.tutar > 0) : [];

  // 1) Ödeme kalemleri ve izne düşen kısımları
  const odemeler: Satir[] = kalemler.map((k) => ({
    ad: k.ad, tutar: r2(k.tutar), formul: 'Bordrodan',
    pay: r2(k.tutar * f / 30), payFormul: `${f2(k.tutar)} ÷ 30 × ${f}`,
  }));
  const brut = r2(kalemler.reduce((s, k) => s + k.tutar, 0));

  // 2) Matrah: girildiyse o, yoksa kalemlerden
  const bayrak = (k: KalemGirdi) => (g.statu === '5510' ? k.pek : k.kesenek);
  // 5434: kesenek matrahına ödenmeyen ek 70/b tazminat aylığı eklenir (memur.ts ek70Katki; yillik() pek'iyle aynı hesap).
  // KBS uygulamasında %16 kişi, %20 kurum karşılığı ve %12 GSS bu matrah üzerinden hesaplanıyor.
  const e70 = g.statu === '5434' && kalemModu ? ek70Bilgi(g) : null;
  const matrahKalem = r2(kalemler.filter(bayrak).reduce((s, k) => s + k.tutar, 0) + (e70 && kalemler.some(bayrak) ? e70.tutar : 0));
  const matrah = g.matrah > 0 ? r2(g.matrah) : matrahKalem;
  const matrahKaynak = g.matrah > 0 ? 'girdi' : 'kalem';

  // 3) Yasal kesintiler (kalem modunda net bunlardan bulunur)
  const emekliKisi = r2(matrah * kisi.emeklilik);
  const gssKisi = r2(matrah * kisi.gss);
  const kesintiTanim: [string, number, string][] = [
    [g.statu === '5510' ? 'Emeklilik primi kişi payı' : 'Emekli keseneği kişi payı', emekliKisi, `${f2(matrah)} × ${yuzde(kisi.emeklilik)}`],
    ['GSS primi kişi payı', gssKisi, `${f2(matrah)} × ${yuzde(kisi.gss)}`],
    ['Gelir vergisi', r2(g.gelirVergisi), 'Bordrodan'],
    ['Damga vergisi', r2(g.damgaVergisi), 'Bordrodan'],
  ];
  const kesintiler: Satir[] = kalemModu
    ? kesintiTanim.filter(([, t]) => t > 0).map(([ad, t, formul]) => ({ ad, tutar: t, formul, pay: r2(t * f / 30), payFormul: `${f2(t)} ÷ 30 × ${f}` }))
    : [];
  const kesintiToplam = r2(kesintiler.reduce((s, k) => s + k.tutar, 0));
  const net = kalemModu ? r2(brut - kesintiToplam) : r2(g.netToplam);
  const kisiBorcu = r2(net * f / 30);
  const kalemPayToplam = r2(odemeler.reduce((s, k) => s + k.pay, 0) - kesintiler.reduce((s, k) => s + k.pay, 0));
  const yuvarlama = kalemModu ? r2(kisiBorcu - kalemPayToplam) : 0;

  // 4) SGK / kesenek düzeltmesi
  const mYeni = r2(matrah * w / 30);
  const mFazla = r2(matrah - mYeni);
  const satir = (ad: string, taraf: 'Kişi' | 'Kurum', oran: number, extra: Partial<SgkSatir> = {}): SgkSatir => {
    const eski = r2(matrah * oran), yeni = r2(mYeni * oran);
    return { ad, taraf, oran, eski, yeni, fark: r2(eski - yeni), formul: `(${f2(matrah)} − ${f2(mYeni)}) × ${yuzde(oran)}`, ...extra };
  };
  const sgk: SgkSatir[] = [];
  if (matrah > 0) {
    if (g.statu === '5510') {
      sgk.push(satir('Malullük, yaşlılık, ölüm primi', 'Kişi', kisi.emeklilik));
      sgk.push(satir('Malullük, yaşlılık, ölüm primi', 'Kurum', kurum.emeklilik));
      sgk.push(satir('Genel sağlık sigortası primi', 'Kişi', kisi.gss));
      sgk.push(satir('Genel sağlık sigortası primi', 'Kurum', kurum.gss));
      const ek = r2(mFazla * AYLIKSIZ_GSS);
      sgk.push({
        ad: 'Aylıksız izin GSS primi (fazla günler)', taraf: 'Kurum', oran: AYLIKSIZ_GSS,
        eski: 0, yeni: ek, fark: r2(-ek), formul: `${f2(mFazla)} × ${yuzde(AYLIKSIZ_GSS)}`,
        not: 'GSS iptal edilmez: aylıksız izin süresinde %12 GSS primi kurumca ödenmeye devam eder (5510 md. 45 son fıkra). Matrah, izne ayrılış tarihindeki PEK; PEK alt sınırının altında olamaz.',
        teyit: true,
      });
    } else {
      sgk.push(satir('Emekli keseneği', 'Kişi', kisi.emeklilik));
      sgk.push(satir('Kurum karşılığı', 'Kurum', kurum.emeklilik, { teyit: KURUM_TEYIT['5434'], not: KURUM_TEYIT['5434'] ? 'Kurum karşılığı oranı (%20) teyit edilmeli.' : undefined }));
      sgk.push({
        ad: 'Genel sağlık sigortası primi', taraf: 'Kurum', oran: kurum.gss,
        eski: r2(matrah * kurum.gss), yeni: r2(matrah * kurum.gss), fark: 0, formul: 'Değişiklik önerilmez',
        not: '5434\'lülerde GSS primi kurumca ödenir (5510 geç. md. 4). Aylıksız izin süresinde de sürdüğü varsayıldı (5510 md. 45 son fıkra); teyit edilmeli.',
        teyit: true,
      });
    }
  }
  const sgkKisiFark = r2(sgk.filter((s) => s.taraf === 'Kişi').reduce((s, x) => s + x.fark, 0));
  const sgkKurumFark = r2(sgk.filter((s) => s.taraf === 'Kurum').reduce((s, x) => s + x.fark, 0));

  // 5) Vergi (bilgi amaçlı, orantılı yaklaşım)
  const fazlaGv = r2(g.gelirVergisi * f / 30);
  const fazlaDv = r2(g.damgaVergisi * f / 30);

  // GSS süresi
  const gssSure = g.izinTuru === 'dogum'
    ? 'Doğum sonrası aylıksız izinde GSS primi izin boyunca kurumca ödenir (kurum uygulaması). Kanun metninde 1 yıllık sınırın istisnası yalnız askerlik için yazılı; doğum sonrası izin için süre teyit edilmeli.'
    : 'Diğer aylıksız izinlerde GSS primi 1 yıl kurumca ödenir (5510 md. 45 son fıkra: "bir yıl ve daha az süreyle aylıksız izne ayrılanlar"). Bir yıldan uzun izinlerde ilk yılın mı, hiç mi ödeneceği teyit edilmeli.';

  return {
    girdi: g, ...gun, odemeler, kesintiler, brut, kesintiToplam, net, kisiBorcu, yuvarlama,
    matrah, matrahKaynak, matrahYeni: mYeni, matrahFazla: mFazla,
    ek70: matrahKaynak === 'kalem' && e70 && kalemler.some(bayrak) ? e70 : null,
    sgk, sgkKisiFark, sgkKurumFark,
    vergi: { gv: r2(g.gelirVergisi), dv: r2(g.damgaVergisi), fazlaGv, fazlaDv },
    // Kurumun toplam geri alacağı: memurdan net + SGK kişi payı + vergi (brüt izne düşen kısma eşit olmalı)
    mutabakat: r2(kisiBorcu + sgkKisiFark + fazlaGv + fazlaDv),
    gssSure,
    adimlar: adimlar(g, kisiBorcu),
  };
}

/** 5434 ek 70/b tazminat aylığı: izin tarihinin düştüğü maaş döneminin aylık katsayısıyla.
 *  Emekliliğe esas ek gösterge girilmediyse ek gösterge kaleminden (tutar ÷ katsayı) bulunur. */
export function ek70Bilgi(g: Pick<Girdi, 'izinTarihi' | 'kalemler' | 'emekliEkGosterge'>) {
  const bas = gunler(g.izinTarihi, false).donemBas;
  const [y, m] = bas.split('-').map(Number);
  const d = donemOf(m - 1, y);
  const ekgTutar = g.kalemler.find((k) => k.key === 'ekgosterge')?.tutar ?? 0;
  const girilen = Number.isFinite(g.emekliEkGosterge) && (g.emekliEkGosterge as number) > 0 ? (g.emekliEkGosterge as number) : 0;
  const ekGosterge = girilen || Math.round(ekgTutar / d.aylik);
  const k = ek70Katki(ekGosterge, d);
  // Ödemeye esas ek gösterge (kalemden). Emekliliğe esas olandan farklıysa bu araç ek gösterge aylığı farkını
  // ve 5434 ek 67 kurum karşılığını hesaplamaz; kesenek matrahı bordrodan elle girilmelidir.
  const odemeEkGosterge = Math.round(ekgTutar / d.aylik);
  const farkli = girilen > 0 && girilen !== odemeEkGosterge;
  return { ekGosterge, odemeEkGosterge, farkli, kaynak: girilen ? 'girdi' as const : 'kalem' as const, aylik: d.aylik, donem: d.ad, oran: k.oran, tutar: k.tutar, formul: k.formul };
}

/** Mutemedin adım adım işlem listesi. */
export function adimlar(g: Pick<Girdi, 'statu'>, borc?: number): string[] {
  const tl = borc != null ? ` (${f2(borc)} TL)` : '';
  return [
    'İzin onayını ve izin başlangıç tarihini personel biriminden yazılı olarak alın; kurumunuzun başlangıç gününü çalışılmış sayıp saymadığını netleştirin.',
    'KBS\'de personelin durumunu aylıksız izin olarak güncelleyin; izin süresince yeni aylık tahakkuku yapılmamasını sağlayın.',
    'Ayrılış ayının bordrosunu KBS\'de eksiltme / düzeltme bordrosuyla çalışılan gün kadar (kıst) yeniden düzenleyin; fazla gün kadar her kalem eksiltilir.',
    `Kişi borcunu net tutar üzerinden çıkarın${tl}: borcun tutarı, sebebi, doğuş tarihi ve ödeme yeri yazılı olarak personele tebliğ edilir, muhasebe birimine kişi borcu olarak bildirilir.`,
    g.statu === '5510'
      ? 'SGK: ayrılış ayının prim gün sayısını ve prime esas kazancını çalışılan güne indirin; fazla günlerin emeklilik (MYÖ) ve GSS primleri iade veya mahsup edilir. Aylıksız izin GSS primini (%12, kurumca) ayrıca bildirin.'
      : 'Emekli Sandığı (5434): kesenek bildiriminde kesenek matrahını (ek 70 tazminat aylığı dahil) çalışılan güne indirin; fazla günlerin kişi keseneği ve kurum karşılığı iade veya mahsup edilir. GSS priminin izinde sürüp sürmediğini teyit edin.',
    'Vergi: fazla kesilen gelir vergisi muhtasar ve prim hizmet beyannamesi düzeltmesiyle, damga vergisi damga vergisi beyannamesi düzeltmesiyle kurumca düzeltilir. Kümülatif vergi matrahını kıst tutara göre güncelleyin.',
    'Tahsil: borç süresinde peşin ödenirse faiz yoktur; ödenmezse kanuni faiz uygulanır. Memur rızasıyla kurumdan alacağı varsa takas yoluyla mahsup edilebilir (dayanak teyit edilmeli).',
    'Kontrol listesi: icra ve nafaka kesintileri için icra dairesine izin bildirimi (fazla gönderilen kesinti varsa düzeltme); sendikaya aidat kesilmeyeceği bildirimi; BES otomatik katılım kesintisinin durdurulması; aile yardımı bildirimi; dönüşte kıst aylık ve göreve başlama bildirimi.',
  ];
}

/** Sayfada ve Excel'de görünecek dayanaklar; teyit: true olanlar kesin hüküm gibi yazılmaz. */
export const DAYANAKLAR = [
  { konu: 'Aylıksız izin türleri ve süreleri', ref: '657 sayılı DMK md. 108 (doğum sonrası: 24 aya kadar, md. 108/B)', url: 'https://www.mevzuat.gov.tr/mevzuatmetin/1.5.657.pdf', teyit: false },
  { konu: 'Aylıkların peşin ödenmesi', ref: '657 sayılı DMK md. 164: "aylıkları her ayın başında peşin ödenir"; emeklilik ve ölümde geri alınmaz. Ödeme gününün 15 olması ve diğer ayrılışlarda geri alma bu maddenin yorumu ve Bakanlık düzenlemesine dayanır.', url: 'https://www.mevzuat.gov.tr/mevzuatmetin/1.5.657.pdf', teyit: true },
  { konu: 'Aylıksız izinde GSS primi', ref: '5510 sayılı Kanun md. 45 son fıkra (patronun belirttiği md. 81 değil). Doğum sonrası izinde tüm süre kuralı kanun metninde bulunamadı.', url: 'https://www.mevzuat.gov.tr/mevzuatmetin/1.5.5510.pdf', teyit: true },
  { konu: 'Prim oranları', ref: '5510 md. 81: MYÖ %9 kişi + %12 işveren (7566 sayılı Kanunla, Ocak 2026\'dan); GSS %5 kişi + %7,5 işveren', url: 'https://www.mevzuat.gov.tr/mevzuatmetin/1.5.5510.pdf', teyit: false },
  { konu: '5434 kesenek ve kurum karşılığı', ref: '%16 kişi keseneği, %20 kurum karşılığı ve kurumca %12 GSS, aynı kesenek matrahı üzerinden (5434 md. 15 mülga; 5510 geç. md. 4 yollaması). Oranlar KBS uygulamasıyla karşılaştırılarak doğrulandı.', url: 'https://www.mevzuat.gov.tr/mevzuatmetin/1.3.5434.pdf', teyit: false },
  { konu: 'Kişi borcu, faiz ve tahsil', ref: '5018 md. 71 ve Kamu Zararlarının Tahsiline İlişkin Usul ve Esaslar Hakkında Yönetmelik (md. 12: faiziyle tahsil; md. 13/4: aylıktan kesinti net ödemenin 1/4\'ünden az, 1/3\'ünden çok olamaz; md. 14: 6098 TBK\'ya göre takas; md. 18/6: 3095 kanuni faiz). Peşin ödenen aylık iadesinin kamu zararı mı, kişi borcu mu sayılacağı ve "süresinde ödenirse faiz yok" kuralının dayanağı teyit edilmeli.', url: 'https://www.mevzuat.gov.tr/mevzuatmetin/21.5.200611058.pdf', teyit: true },
];

/** Hayali örnek: 20 Aralık 2026'da diğer aylıksız izne ayrılan 5510'lu memur.
 *  Gösterge, ek gösterge, taban, kıdem, yan ödeme ve aile kalemleri memur.ts'teki örnek kadrodan ve
 *  güncel katsayılardan hesaplanır; ÖHT ve ek ödeme hayali tutarlardır. Vergi tutarları memur.ts'teki
 *  hesap motorunun Aralık ayı sonucudur. Gerçek kişi verisi değildir. */
export const ORNEK_OHT = 8000;
export const ORNEK_EK_ODEME = 7500;

export function ornekGirdi(): Girdi {
  // İlave ödeme ve TS ikramiyesi bu aracın kalem listesinde yok; vergi tutarları listedeki kalemlerle tutarlı olsun diye 0.
  const mg = { ...MEMUR_ORNEK, oht: ORNEK_OHT, ekOdeme: ORNEK_EK_ODEME, ilaveOdeme: 0, tsIkramiye: 0, ay: 11 };
  const ay = yillik(mg)[11];
  const t = (key: string) => ay.kalemler.find((x) => x.key === key)?.tutar ?? 0;
  const d = ay.donem.aylik;
  const tutar: Record<string, number> = {
    aylik: t('aylik'), ekgosterge: t('ekgosterge'), taban: t('taban'), kidem: t('kidem'),
    oht: t('oht'), yanodeme: t('yanodeme'), ekodeme: t('ekodeme'),
    aile: mg.es ? r2(AILE.es * d) : 0,
    cocuk: r2((mg.c06 * AILE.cocuk06 + mg.c6 * AILE.cocuk) * d),
    diger: 0,
  };
  return {
    izinTarihi: '2026-12-20', statu: '5510', izinTuru: 'diger', baslangicCalisilmis: false, mod: 'kalem',
    kalemler: KALEMLER.map((k) => ({ ...k, tutar: tutar[k.key] ?? 0 })),
    netToplam: 0, matrah: 0, gelirVergisi: ay.gv, damgaVergisi: ay.dv,
  };
}

/** Örnek kalemlerin formül açıklamaları (sayfadaki hayali örnek tablosu için). */
export function ornekFormuller(): Record<string, string> {
  const a = GUNCEL.aylik, f = (n: number) => n.toLocaleString('tr-TR');
  const k = Math.min(MEMUR_ORNEK.yil, 25);
  return {
    aylik: `${f(MEMUR_ORNEK.gosterge)} × ${a}`,
    ekgosterge: `${f(MEMUR_ORNEK.ekGosterge)} × ${a}`,
    taban: `1.000 × ${GUNCEL.taban}`,
    kidem: `${k} yıl × 20 × ${a}`,
    oht: 'Hayali tutar',
    yanodeme: `${f(MEMUR_ORNEK.yanPuan)} × ${GUNCEL.yan}`,
    ekodeme: 'Hayali tutar',
    aile: `${f(AILE.es)} × ${a}`,
    cocuk: `${f(MEMUR_ORNEK.c06 * AILE.cocuk06 + MEMUR_ORNEK.c6 * AILE.cocuk)} × ${a}`,
  };
}

/** Excel betiği ve testler için parametreler. */
export const PARAMETRELER = { PRIM, KURUM_PAYI, KURUM_TEYIT, AYLIKSIZ_GSS, EK70_ORAN, aylik: GUNCEL.aylik, donem: GUNCEL.ad };

/** Hayali 5434 örneği: aynı kadro, 5434'e tabi; emekliliğe esas ek gösterge ek gösterge kaleminden bulunur.
 *  Gelir ve damga vergisi memur.ts motorunun 5434 Aralık sonucudur. Gerçek kişi verisi değildir. */
export function ornekGirdi5434(): Girdi {
  const g = ornekGirdi();
  const ay = yillik({ ...MEMUR_ORNEK, statu: '5434', oht: ORNEK_OHT, ekOdeme: ORNEK_EK_ODEME, ilaveOdeme: 0, tsIkramiye: 0, ay: 11 })[11];
  return { ...g, statu: '5434', gelirVergisi: ay.gv, damgaVergisi: ay.dv };
}

/** Test yardımcısı: hayali 5434 örneğinin memur.ts yillik() motorundaki Aralık kesenek matrahı (pek). */
export function yillikPek5434(): number {
  return yillik({ ...MEMUR_ORNEK, statu: '5434', oht: ORNEK_OHT, ekOdeme: ORNEK_EK_ODEME, ilaveOdeme: 0, tsIkramiye: 0, ay: 11 })[11].pek;
}
