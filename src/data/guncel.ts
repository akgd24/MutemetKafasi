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

// Memur maaş katsayıları (Hazine ve Maliye Bakanlığı genelgesi)
export const KATSAYI = { donem: 'Temmuz–Aralık 2026', aylik: 1.575512, taban: 25.794915, yanOdeme: 0.499649 };

// 2026 asgari ücret (aylık, TL)
export const ASGARI_UCRET = { brut: 33030, net: 28075.5 };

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
