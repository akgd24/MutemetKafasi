// Memur maaşı ve emekli ikramiyesi hesap motoru testleri (5434 ek 70 / ek 67 değişikliği, 06.12.2026).
// Çalıştırma: node scripts/test-memur.mjs   (bağımlılık: devDependency gerektirmez; Astro ile gelen esbuild kullanılır)
// Beklenen değerlerin kaynağı: sanal-ofis/isler/2026-12-hafta-2/is3-5434-kesenek-unsuru.md
//   (Can Öztürk; 1. tur bölüm 4 elle hesaplar, 2. tur "Denenen testler" tablosu). Kişisel veri yoktur; girdiler hayalidir.
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const kok = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const r = await build({
  stdin: { contents: "export * from './src/data/memur.ts'; export * as ikr from './src/data/ikramiye.ts';", resolveDir: kok, loader: 'ts' },
  bundle: true, format: 'esm', write: false, logLevel: 'silent',
});
const m = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
const { ek70Katki, yillik, toQuery, fromQuery, ORNEK, GUNCEL, DONEMLER, ikr } = m;

let gecti = 0, kaldi = 0;
function kontrol(ad, ok, detay = '') {
  if (ok) { gecti++; console.log('  ok   ' + ad); } else { kaldi++; console.log('  HATA ' + ad + (detay ? ' → ' + detay : '')); }
}
const r2t = (n) => Math.round(n * 100) / 100;
const esit = (ad, gercek, beklenen) => kontrol(ad, gercek === beklenen, `beklenen ${beklenen}, gelen ${gercek}`);

console.log('1) ek70Katki grup sınırları (Temmuz–Aralık 2026)');
for (const [eg, oran, tutar] of [
  [0, 0.55, 8232.05], [2799, 0.55, 8232.05], [2800, 0.85, 12722.26], [3599, 0.85, 12722.26],
  [3600, 1.45, 21702.68], [5399, 1.45, 21702.68], [5400, 1.65, 24696.15], [6999, 1.65, 24696.15],
  [7000, 1.95, 29186.36], [7799, 1.95, 29186.36], [7800, 2.15, 32179.83], [8399, 2.15, 32179.83],
  [8400, 2.55, 38166.78], [9000, 2.55, 38166.78],
]) {
  const k = ek70Katki(eg, GUNCEL);
  kontrol(`ek70Katki(${eg}) → %${Math.round(oran * 100)}, ${tutar}`, k.oran === oran && k.tutar === tutar, `gelen %${k.oran * 100}, ${k.tutar}`);
}

console.log('2) Hatalı girdiler');
esit('ek70Katki(-5) → diğerleri', ek70Katki(-5, GUNCEL).tutar, 8232.05);
esit('ek70Katki(NaN) → diğerleri', ek70Katki(NaN, GUNCEL).tutar, 8232.05);

console.log('3) Ocak–Haziran 2026');
esit('ek70Katki(0, Ocak–Haziran) = 9500 × 1,387871 × 0,55', ek70Katki(0, DONEMLER[0]).tutar, 7251.63);

console.log('4) 5510 regresyonu (değişiklik öncesi koddan alınmış anlık görüntü; ilave ödeme ve TS ikramiyesi 0)');
// 06.12.2026: ÖHT gelir vergisi matrahından çıkarıldı (657 md. 152 III son paragraf). ÖHT'li durumlarda (1 ve 3)
// emeklilik, GSS ve damga eskisiyle aynı kalmalı; matrah her ay tam ÖHT kalemi kadar düşmeli. ÖHT'siz durum 2 birebir aynı.
const ESKI_5510 = [[[34304.42,3197.01,1776.12,423.87,21.59,30901.31],[34304.42,3197.01,1776.12,423.87,21.59,30901.31],[34304.42,3197.01,1776.12,423.87,21.59,30901.31],[34304.42,3197.01,1776.12,423.87,21.59,30901.31],[34304.42,3197.01,1776.12,423.87,21.59,30901.31],[34304.42,3197.01,1776.12,423.87,21.59,30901.31],[37141.2,3629.25,2016.25,2248.48,58.4,35079.19],[37988.94,3629.25,2016.25,1400.74,58.4,35079.19],[37988.94,3629.25,2016.25,1400.74,58.4,35079.19],[37988.94,3629.25,2016.25,1400.74,58.4,35079.19],[37988.94,3629.25,2016.25,1400.74,58.4,35079.19],[37988.94,3629.25,2016.25,1400.74,58.4,35079.19]],[[27931.71,2483.48,1379.71,0,0,24083.14],[27931.71,2483.48,1379.71,0,0,24083.14],[27931.71,2483.48,1379.71,0,0,24083.14],[27931.71,2483.48,1379.71,0,0,24083.14],[27931.71,2483.48,1379.71,0,0,24083.14],[27931.71,2483.48,1379.71,0,0,24083.14],[31708.08,2819.25,1566.25,0,0,27339.19],[31708.08,2819.25,1566.25,0,0,27339.19],[31708.08,2819.25,1566.25,0,0,27339.19],[31708.08,2819.25,1566.25,0,0,27339.19],[31708.08,2819.25,1566.25,0,0,27339.19],[31708.08,2819.25,1566.25,0,0,27339.19]],[[61517.58,4307.68,2393.15,2752.05,255.83,46422.47],[61517.58,4307.68,2393.15,2752.05,255.83,46422.47],[61517.58,4307.68,2393.15,2752.05,255.83,46422.47],[61517.58,4307.68,2393.15,2752.05,255.83,46422.47],[59411.97,4307.68,2393.15,4857.66,255.83,46422.47],[59196.46,4307.68,2393.15,5073.17,255.83,46422.47],[66430.59,4890.08,2716.71,5877.63,319.19,52076.88],[67507.94,4890.08,2716.71,4800.28,319.19,52076.88],[65074.36,4890.08,2716.71,7233.86,319.19,52076.88],[63862.56,4890.08,2716.71,8445.66,319.19,52076.88],[63862.56,4890.08,2716.71,8445.66,319.19,52076.88],[63862.56,4890.08,2716.71,8445.66,319.19,52076.88]]];
const YENI0 = { ilaveOdeme: 0, tsIkramiye: 0 };
const durumlar = [
  { ...ORNEK, ...YENI0, oht: 9000 },
  { ...ORNEK, ...YENI0 },
  { ...ORNEK, ...YENI0, gosterge: 1320, ekGosterge: 3600, yil: 30, yanPuan: 1500, oht: 20000, ekOdeme: 15000, diger: 5000, sendika: 400, c06: 2, c6: 1 },
];
const alanlar = (g) => yillik(g).map((x) => [x.net, x.emeklilik, x.gss, x.gv, x.dv, x.matrah]);
const ohtKalem = (x) => x.kalemler.find((k) => k.key === 'oht')?.tutar ?? 0;
function ohtFarkiTutarli(g, eski) {
  return yillik(g).every((x, i) => {
    const [, em, gs, , dv, mat] = eski[i];
    return x.emeklilik === em && x.gss === gs && x.dv === dv && Math.abs(x.matrah - (mat - ohtKalem(x))) < 0.005
      && x.net === Math.round((x.brut - x.kesinti) * 100) / 100;
  });
}
kontrol('5510 durum 1 (ÖHT 9.000): emeklilik/GSS/damga aynı, matrah her ay tam ÖHT kadar düşük', ohtFarkiTutarli(durumlar[0], ESKI_5510[0]));
kontrol('5510 durum 2 (ÖHT yok): 12 ay net/kesinti/vergi eski kodla birebir aynı', JSON.stringify(alanlar(durumlar[1])) === JSON.stringify(ESKI_5510[1]));
kontrol('5510 durum 3 (ÖHT 20.000): emeklilik/GSS/damga aynı, matrah her ay tam ÖHT kadar düşük', ohtFarkiTutarli(durumlar[2], ESKI_5510[2]));
kontrol('5510: emekliEkGosterge 8400 verilse de sonuç değişmez',
  JSON.stringify(alanlar({ ...durumlar[0], emekliEkGosterge: 8400 })) === JSON.stringify(alanlar(durumlar[0])));
kontrol('5510: ek70 ve ek67 her ay 0', yillik({ ...ORNEK, oht: 9000 }).every((x) => x.ek70 === 0 && x.ek67 === 0));

console.log('5) 5434 Aralık keseneği (gösterge 1110, 10 yıl)');
for (const [eg, kes] of [[0, 5774.54], [2200, 6329.12], [2800, 7198.80], [3600, 8837.34], [8400, 12681.59]]) {
  esit(`5434 EG ${eg} → kesenek ${kes}`, yillik({ ...ORNEK, statu: '5434', ekGosterge: eg })[11].emeklilik, kes);
}

console.log('6) 5434 Ocak, EG 2200');
const ocak = yillik({ ...ORNEK, statu: '5434' })[0];
kontrol('matrah 34.845,85 ve kesenek 5.575,34', ocak.pek === 34845.85 && ocak.emeklilik === 5575.34, `gelen ${ocak.pek}, ${ocak.emeklilik}`);

console.log('7) Ek 67 senaryosu (ödemeye esas 2200, emekliliğe esas 3600, Aralık)');
const e67 = yillik({ ...ORNEK, statu: '5434', ekGosterge: 2200, emekliEkGosterge: 3600 })[11];
kontrol('matrah 55.233,36 · kesenek 8.837,34 · ek67 3.135,27', e67.pek === 55233.36 && e67.emeklilik === 8837.34 && e67.ek67 === 3135.27, `gelen ${e67.pek}, ${e67.emeklilik}, ${e67.ek67}`);
const s5434 = yillik({ ...ORNEK, statu: '5434' })[11];
kontrol('ek67 kesintiye eklenir, vergi matrahından düşülmez', e67.kesinti === Math.round((e67.emeklilik + e67.ek67 + e67.gss + e67.gv + e67.dv + e67.sendika) * 100) / 100
  && e67.matrah === Math.max(0, Math.round((e67.brut - e67.kalemler.filter((k) => ['aile', 'ekodeme', 'oht', 'ilave', 'tsikramiye'].includes(k.key)).reduce((s, k) => s + k.tutar, 0) - e67.emeklilik - e67.gss - e67.sendika) * 100) / 100));
kontrol('ek 70 brüt, damga ve kalemleri değiştirmez', e67.brut === s5434.brut && e67.dv === s5434.dv && !e67.kalemler.some((k) => k.key === 'ek70'));

console.log('8) emekliEkGosterge 0 veya ekGosterge ile aynı');
const tabanSonuc = JSON.stringify(yillik({ ...ORNEK, statu: '5434' }));
kontrol('emekliEkGosterge 0 → sonuç aynı, ek67 0', JSON.stringify(yillik({ ...ORNEK, statu: '5434', emekliEkGosterge: 0 })) === tabanSonuc);
kontrol('emekliEkGosterge = ekGosterge → sonuç aynı, ek67 0', JSON.stringify(yillik({ ...ORNEK, statu: '5434', emekliEkGosterge: 2200 })) === tabanSonuc);

console.log('9) URL parametreleri');
kontrol('alan yoksa URL\'ye eklenmez', !toQuery({ ...ORNEK, statu: '5434' }).includes('emekliEkGosterge'));
const q = toQuery({ ...ORNEK, statu: '5434', emekliEkGosterge: 3600 });
kontrol('3600 verilince geri okunur', fromQuery(q).emekliEkGosterge === 3600 && fromQuery(q).statu === '5434');

console.log('10) Emekli ikramiyesi (1320 gösterge, 3600 ek gösterge, 30 yıl, Temmuz–Aralık 2026)');
const ik = ikr.ikramiyeToplam(1320, 3600, 30, GUNCEL);
// Değişiklik öncesi sayfa formülü: kalemler kuruşa yuvarlanıp toplanıyordu, ek 70 yoktu.
const eskiYil = Math.round((ik.gost + ik.ek + ik.taban + ik.kidem) * 100) / 100;
const artis = Math.round((ik.toplamIkramiye - eskiYil * 30) * 100) / 100;
esit('ek 70 kalemi (bir yıl için) 21.702,68', ik.ek70, 21702.68);
console.log(`       eski toplam ${(eskiYil * 30).toFixed(2)} · yeni toplam ${ik.toplamIkramiye.toFixed(2)} · artış ${artis.toFixed(2)}`);
// Can'ın raporu: 21.702,68 × 30 = 651.080,40. Yeni motor toplamı tek seferde yuvarladığı için kuruş farkı olabilir.
kontrol('toplamdaki artış Can\'ın 651.080,40 TL rakamıyla 1 TL içinde', Math.abs(artis - 651080.40) < 1, `gelen ${artis}`);
const tavan = ikr.ikramiyeYil(1500, 8000, 25, GUNCEL).toplam;
esit('ÇSGB/HMB kıdem tazminatı tavanı çapraz kontrolü (1500/8000/25 yıl) = 73.729,87', tavan, 73729.87);
esit('ÇSGB 2026/1 tavanı (Ocak–Haziran) = 64.948,77', ikr.ikramiyeYil(1500, 8000, 25, DONEMLER[0]).toplam, 64948.77);
kontrol('karşılaştırma tablosu yeni sınırlarla', JSON.stringify(ikr.KARSILASTIRMA_EK_GOSTERGE) === JSON.stringify([0, 2800, 3600, 5400, 7000, 7800, 8400]));
esit('30 yıl sınırı', ikr.ikramiyeToplam(1320, 3600, 35, GUNCEL).sure, 30);

console.log('11) İlave ödeme (375 KHK ek 40) ve toplu sözleşme ikramiyesi (375 KHK ek 4) — hayali girdiler');
const { ILAVE_GOSTERGE, TS_IKRAMIYE_GOSTERGE } = m;
esit('ilave ödeme göstergesi 15.965', ILAVE_GOSTERGE, 15965);
esit('TS ikramiyesi göstergesi 707 (Hakem Kurulu 2025/1 md. 22)', TS_IKRAMIYE_GOSTERGE, 707);
esit('varsayılan ilave ödeme = 15.965 × 1,575512 = 25.153,05', ORNEK.ilaveOdeme, 25153.05);
const ilaveKalem = (g, ay) => yillik(g)[ay].kalemler.find((k) => k.key === 'ilave')?.tutar ?? 0;
esit('Ocak 2026 ilave ödeme = 15.965 × 1,387871 = 22.157,36', ilaveKalem({ ...ORNEK }, 0), 22157.36);
const sifir = JSON.stringify(yillik({ ...ORNEK, ...YENI0 }));
const tanimsiz = { ...ORNEK }; delete tanimsiz.ilaveOdeme; delete tanimsiz.tsIkramiye;
kontrol('alanlar 0 ile alanlar hiç yok aynı sonucu verir', JSON.stringify(yillik(tanimsiz)) === sifir);
kontrol('hatalı girdi (negatif, NaN) 0 sayılır', JSON.stringify(yillik({ ...ORNEK, ilaveOdeme: -5, tsIkramiye: NaN })) === sifir);
// Hayali kişi: 3/3 (1110), EG 2200, 10 yıl, 800 puan, ÖHT 9.000, eş + 1 küçük çocuk, sendika 300, Aralık.
const hayali = { ...ORNEK, oht: 9000, sendika: 300 };
const a0 = yillik({ ...hayali, ...YENI0 })[11];
const a1 = yillik({ ...hayali, ilaveOdeme: 25153.05, tsIkramiye: 1113.89 })[11];
kontrol('ilave + TS: PEK, emeklilik, GSS, matrah ve gelir vergisi değişmez',
  a1.pek === a0.pek && a1.emeklilik === a0.emeklilik && a1.gss === a0.gss && a1.matrah === a0.matrah && a1.gv === a0.gv);
// Elle: damga farkı = (25.153,05 + 1.113,89) × 0,00759 = 199,368… ≈ 199,37 (her iki ayın damgası istisnayı aşıyor)
kontrol('ilave + TS damgaya girer: damga farkı 199,37 (±0,01)', Math.abs(r2t(a1.dv - a0.dv) - 199.37) <= 0.011, `gelen ${r2t(a1.dv - a0.dv)}`);
kontrol('ilave + TS: brüt 26.266,94 artar, net 26.266,94 − damga farkı kadar artar',
  r2t(a1.brut - a0.brut) === 26266.94 && r2t(a1.net - a0.net) === r2t(26266.94 - (a1.dv - a0.dv)), `gelen ${r2t(a1.brut - a0.brut)} / ${r2t(a1.net - a0.net)}`);
// Elle (Aralık, hayali): vergiye tabi = 1.748,82 + 3.466,13 + 25.794,92 + 315,10 + 399,72 = 31.724,69;
// PEK = 31.724,69 − 399,72 + 9.000 = 40.324,97 → emeklilik %9 = 3.629,25, GSS %5 = 2.016,25;
// matrah = 31.724,69 − 3.629,25 − 2.016,25 − 300 = 25.779,19 (ÖHT dahil değil).
kontrol('ÖHT gelir vergisi matrahına girmez: Aralık matrahı 25.779,19, PEK 40.324,97',
  a0.matrah === 25779.19 && a0.pek === 40324.97 && a0.emeklilik === 3629.25 && a0.gss === 2016.25, `gelen ${a0.matrah}, ${a0.pek}`);
// Damga (ilave+TS dahil): (31.724,69 + 9.000 + 25.153,05 + 1.113,89) × 0,00759 − 250,70 = 66.991,63 × 0,00759 − 250,70 = 257,77
esit('damga matrahı aile yardımı hariç her şey: Aralık damgası 257,77', a1.dv, 257.77);
const q2 = toQuery({ ...ORNEK, ilaveOdeme: 1000, tsIkramiye: 1113.89 });
kontrol('URL: yeni alanlar yazılır ve geri okunur', fromQuery(q2).ilaveOdeme === 1000 && fromQuery(q2).tsIkramiye === 1113.89);
kontrol('URL: varsayılan ilave ödeme URL\'ye yazılmaz, eski bağlantıda varsayılan gelir',
  !toQuery({ ...ORNEK }).includes('ilaveOdeme') && fromQuery('gosterge=1110').ilaveOdeme === 25153.05);

console.log('12) Şahıs sigortası primi indirimi (GVK md. 63/3) — hayali girdiler');
const tanimsiz2 = { ...ORNEK }; delete tanimsiz2.sigorta;
kontrol('sigorta 0, tanımsız ve hatalı (−5, NaN) aynı sonucu verir',
  [{ ...ORNEK, sigorta: 0 }, { ...ORNEK, sigorta: -5 }, { ...ORNEK, sigorta: NaN }].every((g) => JSON.stringify(yillik(g)) === JSON.stringify(yillik(tanimsiz2))));
const s0 = yillik({ ...hayali, sigorta: 0 })[11], s1 = yillik({ ...hayali, sigorta: 1000 })[11];
kontrol('1.000 TL prim: Aralık matrahı tam 1.000 düşer; PEK, primler ve damga değişmez',
  r2t(s0.matrah - s1.matrah) === 1000 && s1.sigorta === 1000 && s1.pek === s0.pek && s1.emeklilik === s0.emeklilik && s1.gss === s0.gss && s1.dv === s0.dv);
kontrol('prim maaştan kesilmez: net farkı yalnızca gelir vergisi farkı kadar', r2t(s1.net - s0.net) === r2t(s0.gv - s1.gv));
const ocakS = yillik({ ...hayali, sigorta: 1e6 })[0];
esit('aylık sınır: indirim ayın ücretinin (aile yardımı hariç brüt) %15\'i', ocakS.sigorta,
  r2t((ocakS.brut - (ocakS.kalemler.find((k) => k.key === 'aile')?.tutar ?? 0)) * 0.15));
const yilS = yillik({ ...hayali, diger: 300000, sigorta: 1e6 });
esit('yıllık sınır: 12 ayın indirim toplamı 33.030 × 12 = 396.360', r2t(yilS.reduce((t, x) => t + x.sigorta, 0)), 396360);
const q3 = toQuery({ ...ORNEK, sigorta: 750 });
kontrol('URL: sigorta yazılır ve geri okunur', fromQuery(q3).sigorta === 750 && !toQuery({ ...ORNEK }).includes('sigorta'));

console.log(`\n${gecti} kontrol geçti, ${kaldi} kontrol başarısız.`);
process.exit(kaldi ? 1 : 0);
