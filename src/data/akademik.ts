// Öğretim elemanı (akademisyen) maaşı: 2914 sayılı Yükseköğretim Personel Kanunu.
// Kaynak: mevzuat.gov.tr 2914 metni (MevzuatMetin/1.5.2914.pdf, 18.12.2026'da okundu).
//   Ek gösterge cetveli (7417 md. 10 ile değişik, 15.01.2023): Prof (rektör vb. ya da profesörlükte 4 yıl) 7000,
//     diğer Prof 5900, Doç (1-3. derece) 5400, Dr. Öğr. Üyesi (1-5) 4200, Öğr. Gör. ve Arş. Gör.: 1. derece 4200,
//     2. derece 3300, 3-7. derece 2900.
//   md. 12 üniversite ödeneği (en yüksek Devlet memuru brüt aylığı, ek gösterge dahil, üzerinden): Prof 3 yıl %245,
//     diğer Prof %215, Doç %175, Dr. Öğr. Üyesi %175; diğerleri 1. derece %130, 2. %117, 3. %110, 4-5. %104, diğer %98.
//     Damga dışında vergiye tabi değil. 5510 md. 80 (4/1-c) PEK'ine girer.
//   md. 14 geliştirme ödeneği: (gösterge + ek gösterge) × aylık katsayı × kurum oranı (2005/8681 Karar cetveli;
//     kullanıcı girer). Damga dışında vergi ve kesintiye tabi değil.
//   Ek md. 1 eğitim-öğretim ödeneği: en yüksek Devlet memuru brüt aylığının 1/12'si. Damga dışında vergi ve kesinti yok.
//   Ek md. 2 makam tazminatı cetveli: Prof (3 yıl) 6000, Prof 4500, Doç (kazanılmış hak 1. derece) 2000 gösterge
//     × aylık katsayı. Damga dışında vergiye tabi değil. 5510 md. 80'e göre PEK'e girer (makam tazminatı).
//   Ek md. 3 yükseköğretim tazminatı: Prof, Doç, Dr. Öğr. Üyesi %100; Arş. Gör. ve Öğr. Gör. %115. Damga dışında vergi yok.
//   Ek md. 4 akademik teşvik: Prof %100, Doç %90, Dr. Öğr. Üyesi %80, Arş. Gör. ve Öğr. Gör. %70, × puan/100 (puan ≥ 30).
// "En yüksek Devlet memuru brüt aylığı (ek gösterge dahil)" = (1500 + 8000) × aylık katsayı (memur.ts, ek 70 notu).
// Öğretim elemanlarına yan ödeme ve 666 KHK ek ödemesi uygulanmaz; ilave ödeme (375 KHK ek 40) eklenir.
import { GUNCEL, GOSTERGE, type Girdi } from './memur';

export type Unvan = {
  ad: string; kod: 'prof4' | 'prof' | 'doc' | 'dou' | 'ogr' | 'ars';
  derece: number; kademe: number;   // varsayılan kadro derecesi ve kademesi (kademe 4 = 1. derecenin üstü: 1500)
};

export const AKADEMIK = {
  unvanlar: [
    { ad: 'Profesör (profesörlükte 4 yılını doldurmuş)', kod: 'prof4', derece: 1, kademe: 4 },
    { ad: 'Profesör (ilk 3 yıl)', kod: 'prof', derece: 1, kademe: 4 },
    { ad: 'Doçent', kod: 'doc', derece: 1, kademe: 3 },
    { ad: 'Doktor Öğretim Üyesi', kod: 'dou', derece: 3, kademe: 1 },
    { ad: 'Öğretim Görevlisi', kod: 'ogr', derece: 5, kademe: 1 },
    { ad: 'Araştırma Görevlisi', kod: 'ars', derece: 7, kademe: 1 },
  ] as Unvan[],
  gelistirmeVarsayilan: 0,
  not: 'Geliştirme ödeneği oranı üniversiteye göre değişir; bordronuzdaki oranı yazın. Kadro derecesi unvana göre varsayılmıştır (Prof 1/4, Doç 1/3, Dr. Öğr. Üyesi 3/1, Öğr. Gör. 5/1, Arş. Gör. 7/1).',
};

const r2 = (n: number) => Math.round(n * 100) / 100;
export const enYuksek = (aylik = GUNCEL.aylik) => 9500 * aylik;

export function akademikGirdi(u: Unvan, yil: number, gelistirmeOrani: number, tesvik: boolean, puan = 100, derece = u.derece, kademe = u.kademe) {
  const k = GUNCEL.aylik, E = enYuksek(k);
  const gosterge = kademe === 4 && derece === 1 ? 1500 : GOSTERGE[derece][Math.min(kademe, 3) - 1];
  const prof = u.kod === 'prof4' || u.kod === 'prof';
  const ekGosterge = u.kod === 'prof4' ? 7000 : u.kod === 'prof' ? 5900
    : u.kod === 'doc' ? (derece <= 3 ? 5400 : 0)
    : u.kod === 'dou' ? (derece <= 5 ? 4200 : 0)
    : derece === 1 ? 4200 : derece === 2 ? 3300 : derece <= 7 ? 2900 : 0;
  const univOran = u.kod === 'prof4' ? 2.45 : u.kod === 'prof' ? 2.15 : u.kod === 'doc' || u.kod === 'dou' ? 1.75
    : derece === 1 ? 1.30 : derece === 2 ? 1.17 : derece === 3 ? 1.10 : derece <= 5 ? 1.04 : 0.98;
  // Makam tazminatı: "profesörlükte 3 yıl" şartı prof4 seçeneğinde sağlanmış sayılır.
  const makamG = u.kod === 'prof4' ? 6000 : u.kod === 'prof' ? 4500 : u.kod === 'doc' && derece === 1 ? 2000 : 0;
  const ytOran = prof || u.kod === 'doc' || u.kod === 'dou' ? 1.00 : 1.15;
  const tesvikOran = prof ? 1.00 : u.kod === 'doc' ? 0.90 : u.kod === 'dou' ? 0.80 : 0.70;

  const univ = r2(E * univOran), makam = r2(makamG * k), yt = r2(E * ytOran), egitim = r2(E / 12);
  const gelistirme = r2((gosterge + ekGosterge) * k * Math.max(0, gelistirmeOrani) / 100);
  const p = Math.min(100, Math.max(0, puan));
  const tesvikT = tesvik && p >= 30 ? r2(E * tesvikOran * p / 100) : 0;

  // Hesap motoruna eşleme: PEK'e giren ve gelir vergisinden istisna kalemler "oht" alanına
  // (üniversite ödeneği, makam tazminatı); PEK'e girmeyen, yalnız damgalı kalemler "ekOdeme" alanına.
  const girdi: Partial<Girdi> = { gosterge, ekGosterge, yil, yanPuan: 0, oht: r2(univ + makam), ekOdeme: r2(yt + egitim + gelistirme + tesvikT) };
  const ozet: [string, number][] = [
    ['Üniversite ödeneği', univ], ...(makam ? [['Makam tazminatı', makam] as [string, number]] : []),
    ['Yükseköğretim tazminatı', yt], ['Eğitim-öğretim ödeneği', egitim],
    ...(gelistirme ? [['Geliştirme ödeneği', gelistirme] as [string, number]] : []),
    ...(tesvikT ? [['Akademik teşvik', tesvikT] as [string, number]] : []),
  ];
  return { girdi, ozet, gosterge, ekGosterge };
}
