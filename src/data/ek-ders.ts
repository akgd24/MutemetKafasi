// Ek ders ücreti: saat ücreti = gösterge × aylık katsayı (gündüz 140, gece 150); artırımlı derslerde %100 ya da %25 fazlası.
// Kadrolu öğretmende SGK kesilmez; gelir vergisi (seçilen dilim) ve damga vergisi kesilir. Ayrıntı: /blog/ek-ders-ucreti-hesaplama
export const EK_DERS_GOSTERGE = { gunduz: 140, gece: 150 };
export type EkDersSaat = { g: number; n: number; g100: number; n100: number; g25: number; n25: number };

const r2 = (x: number) => Math.round(x * 100) / 100;

export function ekDers(s: EkDersSaat, aylik: number, dilim: number, damga: number) {
  const gunduz = r2(EK_DERS_GOSTERGE.gunduz * aylik);
  const gece = r2(EK_DERS_GOSTERGE.gece * aylik);
  const brut = r2(
    (s.g + s.g100 * 2 + s.g25 * 1.25) * gunduz +
    (s.n + s.n100 * 2 + s.n25 * 1.25) * gece,
  );
  const gv = r2(brut * dilim);
  const dv = r2(brut * damga);
  return { gunduz, gece, saat: s.g + s.n + s.g100 + s.n100 + s.g25 + s.n25, brut, gv, dv, net: r2(brut - gv - dv) };
}
