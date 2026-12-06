// Memur emekli ikramiyesi hesap motoru. Emekli İkramiyesi Hesaplayıcı sayfası ve testler bu dosyayı kullanır.
//
// Bir hizmet yılı için ikramiye = emekliliğe esas
//   gösterge aylığı + ek gösterge aylığı + taban aylık + kıdem aylığı + ek 70 "tazminat yansıtma tutarı".
// Kaynak: ÇSGB kıdem tazminatı tavanı hesabı 2026/1 (https://csgb.gov.tr/Media/zbzj0lwz/kıdem-tazminatı-2026.pdf).
//   Bu resmi hesap, en yüksek devlet memuruna bir hizmet yılı için ödenecek emekli ikramiyesini beş kalemle verir;
//   5. kalem "Tazminat Yansıtma Tutarı" = 9.500 × aylık katsayı × ek gösterge oranı (5434 mülga ek md. 70/b).
//   Çapraz kontrol (Temmuz–Aralık 2026): 1500×a + 8000×a + 500×a + 1000×t + 9500×a×%215 = 73.729,87 TL;
//   HMB'nin açıkladığı tavanla birebir aynı (Can Öztürk, is3-5434-kesenek-unsuru.md, 2. tur, bölüm G ve H).
// Kıdem aylığı: her hizmet yılı 20 gösterge, en çok 25 yıl (500 gösterge). İkramiye en çok 30 yıl için ödenir
//   (5434 md. 89, mevcut hesaplayıcının kuralı korunmuştur).
// Ek 70 oran grubu: 7417 s. K. md. 2 sınırları (15.01.2023'ten itibaren); tablo memur.ts EK70_ORAN'da.
// KONTROL EDİLMELİ: 5510'a tabi (Ekim 2008 sonrası) memurların ikramiyesinde de bu kalemin aynı şekilde
//   kullanıldığı birincil kaynakla teyit edilmedi; ÇSGB notu "Devlet memurlarına" diye genel yazıyor.

import { ek70Katki, EK70_ORAN, type Donem } from './memur';

const r2 = (n: number) => Math.round(n * 100) / 100;

export type IkramiyeYil = {
  a: number; t: number;            // kullanılan aylık ve taban katsayısı (zam senaryosu uygulanmış)
  gost: number; ek: number; taban: number; kidem: number;
  ek70: number; ek70Oran: number; ek70Formul: string;
  toplam: number;                  // bir hizmet yılı için ikramiye
};

/** Bir hizmet yılı için ikramiye tutarı. `zamCarpani` katsayıları senaryo için artırır (1 = zam yok). */
export function ikramiyeYil(gosterge: number, ekGosterge: number, yil: number, d: Pick<Donem, 'aylik' | 'taban'>, zamCarpani = 1): IkramiyeYil {
  const a = d.aylik * zamCarpani, t = d.taban * zamCarpani;
  const k = ek70Katki(ekGosterge, { aylik: a });
  const ham = {
    gost: gosterge * a,
    ek: ekGosterge * a,
    taban: 1000 * t,
    kidem: Math.min(Math.max(yil, 0), 25) * 20 * a,
    ek70: 9500 * a * k.oran,
  };
  // Kalemler gösterim için kuruşa yuvarlanır; toplam ise yuvarlanmamış kalemlerden bulunup bir kez yuvarlanır.
  // ÇSGB 2026/1 hesabı bu şekilde 64.948,77 verir (kalem kalem yuvarlansa 64.948,78 çıkardı); 2026/2 tavanı 73.729,87.
  const toplam = r2(ham.gost + ham.ek + ham.taban + ham.kidem + ham.ek70);
  return {
    a, t, gost: r2(ham.gost), ek: r2(ham.ek), taban: r2(ham.taban), kidem: r2(ham.kidem), ek70: k.tutar,
    ek70Oran: k.oran, ek70Formul: k.formul, toplam,
  };
}

/** İkramiyeye esas yıl: tam yıl, en çok 30. */
export const ikramiyeSure = (yil: number) => Math.min(Math.max(Math.floor(yil), 0), 30);

/** Toplam emekli ikramiyesi. */
export function ikramiyeToplam(gosterge: number, ekGosterge: number, yil: number, d: Pick<Donem, 'aylik' | 'taban'>, zamCarpani = 1) {
  const y = ikramiyeYil(gosterge, ekGosterge, yil, d, zamCarpani);
  const sure = ikramiyeSure(yil);
  return { ...y, sure, toplamIkramiye: r2(y.toplam * sure) };
}

/** Karşılaştırma tablosu için ek gösterge değerleri: 0 ve ek 70 grup alt sınırları (7417 md. 2). */
export const KARSILASTIRMA_EK_GOSTERGE = EK70_ORAN.map(([alt]) => alt).sort((x, y) => x - y); // 0, 2800, …, 8400
