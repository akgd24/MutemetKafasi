// Aylıksız izin kişi borcu hesap çekirdeğini (src/data/ayliksiz-izin.ts) Node'da çalıştırır ve doğrular.
//   node scripts/ayliksiz-izin-test.mjs          → testleri çalıştırır, örnek senaryoyu yazdırır
//   node scripts/ayliksiz-izin-test.mjs --json   → Excel betiği için örnek ve parametreleri JSON olarak verir
import { build } from 'esbuild';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const kok = fileURLToPath(new URL('..', import.meta.url));
const out = await build({ entryPoints: [join(kok, 'src/data/ayliksiz-izin.ts')], bundle: true, format: 'esm', platform: 'node', write: false });
const dosya = join(mkdtempSync(join(tmpdir(), 'ayliksiz-')), 'm.mjs');
writeFileSync(dosya, out.outputFiles[0].text);
const M = await import(pathToFileURL(dosya).href);

const ornek = M.ornekGirdi();
const s = M.hesapla(ornek);

if (process.argv.includes('--json')) {
  const ornek5434 = M.ornekGirdi5434();
  process.stdout.write(JSON.stringify({ parametreler: M.PARAMETRELER, kalemler: M.KALEMLER, ornek, sonuc: s, ornek5434, sonuc5434: M.hesapla(ornek5434), dayanaklar: M.DAYANAKLAR, adimlar: M.adimlar({ statu: '5510' }) }, null, 1));
  process.exit(0);
}

// 1) Gün sayıları
const g = (t, b = false) => M.gunler(t, b);
assert.deepEqual([g('2026-12-20').calisilan, g('2026-12-20').fazla], [5, 25], '20 Aralık: 5 / 25');
assert.deepEqual([g('2026-12-20', true).calisilan, g('2026-12-20', true).fazla], [6, 24], 'başlangıç çalışılmış: 6 / 24');
assert.equal(g('2026-12-20').donemBas, '2026-12-15');
assert.equal(g('2026-12-20').donemBit, '2027-01-14');
assert.equal(g('2026-12-15').fazla, 30, 'dönemin ilk günü izin: 30 gün fazla');
assert.equal(g('2027-01-10').donemBas, '2026-12-15', 'ayın 15\'inden önce: önceki ayın 15\'i');
assert.equal(g('2027-01-10').calisilan, 26);
assert.equal(g('2027-03-14').calisilan, 27, 'şubat dönemi (28 gün)');
assert.equal(g('2027-01-14').calisilan, 30, '31 çeken ay: en çok 30');

// 2) Örnek senaryo tutarlılığı
assert.equal(s.calisilan, 5); assert.equal(s.fazla, 25);
assert.equal(s.kisiBorcu, M.r2(s.net * 25 / 30), 'kişi borcu = net ÷ 30 × fazla');
assert.ok(Math.abs(s.yuvarlama) <= 0.05, 'kalem toplamı ile formül arasında en çok birkaç kuruş fark');
const brutPay = M.r2(s.brut * 25 / 30);
assert.ok(Math.abs(s.mutabakat - brutPay) <= 0.05, 'memurdan net + SGK kişi + vergi ≈ brütün izne düşen kısmı');
const gssSatir = s.sgk.find((x) => x.ad.startsWith('Aylıksız izin GSS'));
assert.ok(gssSatir && gssSatir.yeni > 0, 'GSS satırı var');

// 3) Toplam modu aynı neti verirse aynı borç
const t = M.hesapla({ ...ornek, mod: 'toplam', netToplam: s.net, matrah: s.matrah });
assert.equal(t.kisiBorcu, s.kisiBorcu);

// 4) 5434 (hayali): kesenek matrahı = işaretli kalemler + ek 70/b tazminat aylığı (memur.ts yillik() pek'iyle aynı)
const ornek5434 = M.ornekGirdi5434();
const k = M.hesapla(ornek5434);
assert.equal(k.sgk.length, 3);
const kalemToplam = M.r2(ornek.kalemler.filter((x) => x.kesenek).reduce((a, x) => a + x.tutar, 0));
// Elle (Aralık 2026, ek gösterge 2.200 → grup "diğerleri" %55): 9.500 × 1,575512 × 0,55 = 8.232,05
assert.equal(k.ek70.ekGosterge, 2200, 'emekliliğe esas ek gösterge kalemden: 3.466,13 ÷ 1,575512 = 2.200');
assert.equal(k.ek70.oran, 0.55);
assert.equal(k.ek70.tutar, 8232.05, 'ek 70 = 9.500 × 1,575512 × %55');
assert.equal(k.matrah, M.r2(kalemToplam + 8232.05), 'kesenek matrahı = kalemler + ek 70');
// Elle: 1.748,82 + 3.466,13 + 25.794,92 + 315,10 + 8.232,05 = 39.557,02
assert.equal(k.matrah, 39557.02, 'kesenek matrahı 39.557,02');
assert.equal(k.matrah, M.yillikPek5434(), 'memur.ts yillik() pek ile aynı');
const satir5434 = (taraf, bas) => k.sgk.find((x) => x.taraf === taraf && x.ad.startsWith(bas));
assert.equal(satir5434('Kişi', 'Emekli keseneği').eski, M.r2(39557.02 * 0.16), '%16 kişi keseneği tam ay: 6.329,12');
assert.equal(satir5434('Kişi', 'Emekli keseneği').eski, 6329.12);
assert.equal(satir5434('Kurum', 'Kurum karşılığı').eski, 7911.40, '%20 kurum karşılığı: 39.557,02 × 0,20');
assert.equal(satir5434('Kurum', 'Genel sağlık').eski, 4746.84, '%12 GSS: 39.557,02 × 0,12 = 4.746,84');
// Çalışılan 5 gün: 39.557,02 × 5 ÷ 30 = 6.592,84; fazla 32.964,18 → kişi farkı 32.964,18 × 0,16 = 5.274,27 (yuvarlamayla 5.274,26–5.274,27)
assert.equal(k.matrahYeni, 6592.84);
assert.ok(Math.abs(k.sgkKisiFark - 5274.27) <= 0.01, `kişi keseneği farkı ≈ 5.274,27 (gelen ${k.sgkKisiFark})`);
// Emekliliğe esas ek gösterge 3.600 girilirse oran %145: 9.500 × 1,575512 × 1,45 = 21.702,68
const k36 = M.hesapla({ ...ornek5434, emekliEkGosterge: 3600 });
assert.equal(k36.ek70.tutar, 21702.68);
assert.equal(k36.matrah, M.r2(kalemToplam + 21702.68));
// Matrah elle girilirse ek 70 eklenmez (girilen tutar esas)
const kM = M.hesapla({ ...ornek5434, matrah: 50000 });
assert.equal(kM.matrah, 50000); assert.equal(kM.ek70, null);
// 5510'da ek 70 yok
assert.equal(s.ek70, null);

const TL = (n) => n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
console.log(`Hayali örnek: izin ${s.girdi.izinTarihi}, dönem ${s.donemBas} – ${s.donemBit}, çalışılan ${s.calisilan}, fazla ${s.fazla}`);
for (const o of s.odemeler) console.log(`  ${o.ad.padEnd(28)} ${TL(o.tutar).padStart(12)}  → ${TL(o.pay).padStart(12)}`);
for (const o of s.kesintiler) console.log(`  − ${o.ad.padEnd(26)} ${TL(o.tutar).padStart(12)}  → ${TL(o.pay).padStart(12)}`);
console.log(`  Brüt ${TL(s.brut)} | net ${TL(s.net)} | KİŞİ BORCU ${TL(s.kisiBorcu)} | yuvarlama ${TL(s.yuvarlama)}`);
console.log(`  Matrah ${TL(s.matrah)} → ${TL(s.matrahYeni)} (fazla ${TL(s.matrahFazla)})`);
for (const x of s.sgk) console.log(`  ${x.taraf.padEnd(5)} ${x.ad.padEnd(40)} eski ${TL(x.eski).padStart(10)} yeni ${TL(x.yeni).padStart(10)} fark ${TL(x.fark).padStart(10)}`);
console.log(`  SGK kişi fark ${TL(s.sgkKisiFark)} | kurum fark ${TL(s.sgkKurumFark)} | fazla GV ${TL(s.vergi.fazlaGv)} DV ${TL(s.vergi.fazlaDv)} | mutabakat ${TL(s.mutabakat)} / brüt payı ${TL(brutPay)}`);
console.log('Tüm testler geçti.');
