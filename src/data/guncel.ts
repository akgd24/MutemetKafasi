// Sitedeki güncel rakamlar — ana sayfadaki "Güncel rakamlar" paneli, Ocak 2027 zam hesaplayıcı ve haber grafikleri
// buradan okur. Yeni veri açıklandığında yalnızca bu dosyayı güncellemek yeterli.

export const GUNCELLEME = '3 Aralık 2026';

// TÜİK TÜFE aylık değişim oranları (%), Temmuz–Kasım 2026 (3 Aralık 2026 itibarıyla)
export const AYLIK_TUFE = [
  { ay: 'Temmuz', oran: 1.78 },
  { ay: 'Ağustos', oran: 1.84 },
  { ay: 'Eylül', oran: 1.84 },
  { ay: 'Ekim', oran: 2.58 },
  { ay: 'Kasım', oran: 1.11 },
];
export const YILLIK_TUFE = { oran: 30.08, ay: 'Kasım 2026' };

export const TEMMUZ_ZAMMI = 7;      // 2026 ikinci yarı toplu sözleşme zammı (%)
export const OCAK_TS_ZAMMI = 5;     // 2027 birinci yarı toplu sözleşme zammı (%)

// Memur maaş katsayıları ve asgari ücret src/data/memur.ts'den gelir (hesaplayıcılarla aynı kaynak).
import { GUNCEL, VERGI, VERGI_2027 } from './memur';
export const KATSAYI = { donem: GUNCEL.ad, aylik: GUNCEL.aylik, taban: GUNCEL.taban, yanOdeme: GUNCEL.yan };

// 2026 asgari ücret (aylık, TL). Brüt memur.ts'den gelir; net brütten hesaplanır:
// net = brüt × 0,85 (SGK işçi payı %14 + işsizlik sigortası %1 kesilir; asgari ücret
// gelir vergisi ve damga vergisinden istisna olduğu için başka kesinti yoktur). Kuruşa yuvarlanır.
// 2026: 33.030 × 0,85 = 28.075,50 TL
export const ASGARI_UCRET = { brut: VERGI.asgariBrut, net: Math.round(VERGI.asgariBrut * 0.85 * 100) / 100 };
// 1 Ocak 2027'den geçerli asgari ücret: 42.965,88 × 0,85 = 36.521,00 TL
export const ASGARI_UCRET_2027 = { brut: VERGI_2027.asgariBrut, net: Math.round(VERGI_2027.asgariBrut * 0.85 * 100) / 100 };

// Temmuz'dan bu yana birikimli enflasyon ve buna göre ocak zammları (%)
export function zamHesabi(aylik = AYLIK_TUFE) {
  const k = aylik.reduce((acc, m) => acc * (1 + m.oran / 100), 1);
  const fark = Math.max(0, k / (1 + TEMMUZ_ZAMMI / 100) - 1);
  return {
    birikimli: (k - 1) * 100,
    fark: fark * 100,
    memur: ((1 + fark) * (1 + OCAK_TS_ZAMMI / 100) - 1) * 100,
    ssk: (k - 1) * 100,
  };
}
