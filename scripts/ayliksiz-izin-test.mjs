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
  process.stdout.write(JSON.stringify({ parametreler: M.PARAMETRELER, kalemler: M.KALEMLER, ornek, sonuc: s, dayanaklar: M.DAYANAKLAR, adimlar: M.adimlar({ statu: '5510' }) }, null, 1));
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

// 4) 5434
const k = M.hesapla({ ...ornek, statu: '5434' });
assert.equal(k.sgk.length, 3);
assert.equal(k.matrah, M.r2(ornek.kalemler.filter((x) => x.kesenek).reduce((a, x) => a + x.tutar, 0)));

const TL = (n) => n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
console.log(`Hayali örnek: izin ${s.girdi.izinTarihi}, dönem ${s.donemBas} – ${s.donemBit}, çalışılan ${s.calisilan}, fazla ${s.fazla}`);
for (const o of s.odemeler) console.log(`  ${o.ad.padEnd(28)} ${TL(o.tutar).padStart(12)}  → ${TL(o.pay).padStart(12)}`);
for (const o of s.kesintiler) console.log(`  − ${o.ad.padEnd(26)} ${TL(o.tutar).padStart(12)}  → ${TL(o.pay).padStart(12)}`);
console.log(`  Brüt ${TL(s.brut)} | net ${TL(s.net)} | KİŞİ BORCU ${TL(s.kisiBorcu)} | yuvarlama ${TL(s.yuvarlama)}`);
console.log(`  Matrah ${TL(s.matrah)} → ${TL(s.matrahYeni)} (fazla ${TL(s.matrahFazla)})`);
for (const x of s.sgk) console.log(`  ${x.taraf.padEnd(5)} ${x.ad.padEnd(40)} eski ${TL(x.eski).padStart(10)} yeni ${TL(x.yeni).padStart(10)} fark ${TL(x.fark).padStart(10)}`);
console.log(`  SGK kişi fark ${TL(s.sgkKisiFark)} | kurum fark ${TL(s.sgkKurumFark)} | fazla GV ${TL(s.vergi.fazlaGv)} DV ${TL(s.vergi.fazlaDv)} | mutabakat ${TL(s.mutabakat)} / brüt payı ${TL(brutPay)}`);
console.log('Tüm testler geçti.');
