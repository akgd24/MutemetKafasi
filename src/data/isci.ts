// İşçi (5510 md. 4/1-a) bordro motoru: brütten nete, kümülatif matrah ve asgari ücret istisnasıyla.
// Parametreler araclar/hesap-araclari/index.html ile aynıdır (2026). 4/B sözleşmeli personel de 4/1-a
// sigortalısı olduğu için aynı motoru kullanır (SGK duyurusu: "4/B ... 5510 sayılı Kanunun 4/1-a bendi kapsamında").
import { VERGI, vergi, type VergiParam } from './memur';

export const ISCI = { sgk: 0.14, issiz: 0.01, tavan: 297270 };
/** SGK prime esas kazanç üst sınırı: brüt asgari ücretin 9 katı (5510 md. 82). */
export const sgkTavan = (p: VergiParam) => Math.round(p.asgariBrut * 9 * 100) / 100;
const r2 = (n: number) => Math.round(n * 100) / 100;

export type IsciAy = { ay: number; brut: number; vergisiz: number; sgk: number; iss: number; gv: number; dv: number; net: number; kum: number };

/** brut: vergiye ve SGK'ya tabi aylık brüt; vergisiz: yalnız damga vergisine tabi ek ödemeler (ilave ödeme vb.);
 *  muaf: hiçbir kesintiye tabi olmayan ödemeler (aile yardımı). */
export function isciYillik(brut: number, vergisiz = 0, muaf = 0, P: VergiParam = VERGI): IsciAy[] {
  const asgMatrah = r2(P.asgariBrut * (1 - ISCI.sgk - ISCI.issiz));
  const dvIst = r2(P.asgariBrut * P.damga);
  const tavan = sgkTavan(P);
  let kum = 0, kumA = 0; const out: IsciAy[] = [];
  for (let ay = 0; ay < 12; ay++) {
    const pek = Math.min(brut, tavan);
    const sgk = r2(pek * ISCI.sgk), iss = r2(pek * ISCI.issiz);
    const matrah = Math.max(0, r2(brut - sgk - iss));
    const gvHam = r2(vergi(kum + matrah, P.dilim) - vergi(kum, P.dilim));
    const gvIst = r2(vergi(kumA + asgMatrah, P.dilim) - vergi(kumA, P.dilim));
    kum = r2(kum + matrah); kumA = r2(kumA + asgMatrah);
    const gv = Math.max(0, r2(gvHam - gvIst));
    const dv = Math.max(0, r2((brut + vergisiz) * P.damga - dvIst));
    out.push({ ay, brut, vergisiz: r2(vergisiz + muaf), sgk, iss, gv, dv, kum, net: r2(brut + vergisiz + muaf - sgk - iss - gv - dv) });
  }
  return out;
}

/** 4/B sözleşmeli personel brüt sözleşme ücreti tavanı (Sözleşmeli Personel Çalıştırılmasına İlişkin Esaslar md. 3/2),
 *  1 Temmuz–31 Aralık 2026. Kaynak: Hazine ve Maliye Bakanlığı Temmuz 2026 genelgesi, alomaliye.com özeti (03.07.2026);
 *  resmî metinle karşılaştırılmalı. */
export const SOZLESMELI_TAVAN = 76873.55;
