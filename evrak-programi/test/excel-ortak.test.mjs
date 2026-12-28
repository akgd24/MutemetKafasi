import { test } from 'node:test'; import assert from 'node:assert/strict';
import { unzipSync, strFromU8 } from 'fflate'; import * as X from '../src/excel.js'; import * as C from '../src/cekirdek.js'; import { birlestir, esitle, sifre, esit } from '../src/ortak.js';
let n = 0; const yid = () => `yeni${++n}`; const B = C.VARSAYILAN_BOLUMLER;
const V = () => ({ bolumler: B, kisiler: [{ id: 'k1', tur: 'kisi', ad: 'Şule Çağrı', d: { tckn: '10000000146', dogum: '1985-03-07', iban: 'TR33 0006', icra: [{ _id: 'r1', daire: 'Örnek 1. İcra', teblig: '2027-01-04', borc: '45.250,75' }] } }], evraklar: [{ id: 'e1', tur: 'evrak', no: '2026-0001', ad: '=1+1 <b>&', evrakTuru: C.TURLER[0].id, yon: 'gelen', tarih: '2026-12-01', kisiId: 'k1', dosya: { ad: 'a.pdf' } }], hatirlatmalar: [{ id: 'h1', tur: 'hatirlatma', baslik: 'Puantaj', tarih: '2027-01-06', saat: '10:00', tekrar: 'ay', once: [1, 0], kisiId: 'k1' }] });
const HEP = new Set(['kisi', 'evrak', 'hatirlatma']);
const okur = (s) => s.map((x) => ({ ad: x.ad, satirlar: [x.sutunlar.map((c) => c.ad), ...x.satirlar.map((r) => r.map((v) => v ?? ''))] }));
test('excel: çıktı geri alınınca hiçbir şey değişmez', () => { const p = X.tablodanPlan(okur(X.sayfalariKur(V(), HEP)), V(), yid, 'z'); assert.equal(p.degisen.length, 0); assert.equal(p.evrakYeni.length, 0); assert.deepEqual(p.uyari, []); });
test('excel: dosya biçimi', () => {
  const z = unzipSync(X.excelYaz(X.sayfalariKur(V(), HEP))); const kisi = strFromU8(z['xl/worksheets/sheet1.xml']); assert.ok(kisi.includes('<v>31113</v>')); assert.ok(kisi.includes('10000000146</t>'));
  const icra = Object.entries(z).filter(([a]) => a.includes('sheet')).map(([, b]) => strFromU8(b)).find((s) => s.includes('İcra dairesi')); assert.ok(icra.includes('<v>45250.75</v>')); assert.ok(Object.values(z).some((b) => strFromU8(b).includes('=1+1 &lt;b&gt;&amp;')));
  assert.equal(X.sayiCoz('45.250'), 45250); assert.equal(X.sayiCoz('45250.75'), 45250.75);
});
test('excel: değişiklik, yeni satır, boş hücre', () => {
  const s = okur(X.sayfalariKur(V(), HEP)); const bul = (ad) => s.find((x) => x.ad === ad).satirlar; const kb = bul('Kişiler'); const i = kb[0].indexOf('Telefon'); kb[1][i] = '0555'; kb[1][kb[0].indexOf('Doğum tarihi')] = ''; kb.push(['Ali Yeni', ...Array(kb[0].length - 1).fill('')]);
  bul('İcra dosyaları').push(['Ali Yeni', '2. İcra', '5', '04.01.2027', '', '1000', '', '', '']); bul('Evraklar').push(['', 'Yeni yazı', '', '', 'Valilik', '12', '05.01.2027', ...Array(12).fill('')]);
  const p = X.tablodanPlan(s, V(), yid, 'z'); const sule = p.degisen.find((x) => x.id === 'k1'); assert.equal(sule.d.tel, '0555'); assert.equal(sule.d.dogum, '1985-03-07'); const ali = p.degisen.find((x) => x.ad === 'Ali Yeni'); assert.equal(ali.d.icra[0].borc, '1.000,00'); assert.equal(ali.d.icra[0].teblig, '2027-01-04');
  assert.equal(p.evrakYeni[0].alanlar.tarih, '2027-01-05'); assert.equal(p.say.kisiYeni, 1);
});
test('excel: kullanıcının kendi listesi', () => {
  const p = X.tablodanPlan([{ ad: 'Sayfa1', satirlar: [['2027 PERSONEL LİSTESİ'], ['Sıra', 'Adı', 'Soyadı', 'T.C. Kimlik No', 'Görev Yeri'], ['1', 'Şule', 'Çağrı', '10000000146', 'Merkez'], ['2', 'Can', 'Örnek', '', 'Okul']] }], V(), yid, 'z'); assert.equal(p.say.kisiYeni, 1); assert.equal(p.degisen.find((x) => x.id === 'k1').d.birim, 'Merkez');
  const e = X.tablodanPlan([{ ad: 'Defter', satirlar: [['Tarih', 'Sayı', 'Konu', 'Gönderen'], ['05.01.2027', '44', 'Yolluk', 'Müdürlük']] }], V(), yid, 'z'); assert.equal(e.evrakYeni[0].alanlar.kurum, 'Müdürlük');
});
test('birleştirme', () => {
  const t = { ad: 'A', d: { tel: '1', izin: [{ _id: 'a', g: 1 }, { _id: 'b', g: 1 }] } }; const y = structuredClone(t); y.d.tel = '2'; y.d.izin.push({ _id: 'y', g: 9 }); const u = structuredClone(t); u.ad = 'B'; u.d.izin = [{ _id: 'a', g: 5 }, { _id: 'u', g: 3 }];
  const m = birlestir(t, y, u); assert.equal(m.ad, 'B'); assert.equal(m.d.tel, '2'); assert.deepEqual(m.d.izin.map((x) => [x._id, x.g]).sort(), [['a', 5], ['u', 3], ['y', 9]]); assert.equal(birlestir('x', 'y', 'z'), 'y'); assert.equal(birlestir(undefined, 'y', 'z', 'uzak'), 'z');
});
// İki bilgisayar, bellekte bir ortak klasör
const klasorKur = () => { const m = new Map(); return { m, async liste() { return [...m].map(([ad, x]) => ({ ad, z: x.z })); }, async oku(ad) { return m.get(ad)?.b || null; }, async zaman(ad) { return m.get(ad)?.z || 0; }, async yaz(ad, b) { if (m.has(ad)) return false; m.set(ad, { b, z: Date.now() }); return true; }, async sil(ad) { m.delete(ad); } }; };
const pc = async (kim, klasor, ham) => { const y = new Map(); const d = new Map(); const taban = new Map(); const o = { klasor, sifre: await sifre(ham, 'g'), kim, yerel: () => y, taban, tabanYaz: async (t) => { taban.set(t.id, t); }, uygula: async (id, k, b) => { if (!k) { y.delete(id); d.delete(id); } else { y.set(id, k); if (b) d.set(id, b); } }, dosyaOku: async (id) => d.get(id), kirli: null }; return { y, d, taban, esitle: async () => { let r; for (let i = 0; i < 4; i++) { r = await esitle({ ...o, simdi: Date.now() }); if (!r.yeniden) break; } return r; }, sil(id) { y.delete(id); taban.get(id).silindi = true; } }; };
test('ortak klasör: iki bilgisayar', async () => {
  const ham = crypto.getRandomValues(new Uint8Array(32)); const f = klasorKur(); const a = await pc('Ayşe', f, ham); const b = await pc('Can', f, ham); const ev = (id, no) => ({ id, tur: 'evrak', no, ad: id });
  a.y.set('k1', { id: 'k1', tur: 'kisi', ad: 'Gizli Ad', d: { tel: '1' } }); a.y.set('e1', ev('e1', '2026-0001')); a.d.set('e1', new Uint8Array([1, 2])); b.y.set('e2', ev('e2', '2026-0001')); b.d.set('e2', new Uint8Array([3]));
  await Promise.all([a.esitle(), b.esitle()]); await a.esitle(); await b.esitle(); await a.esitle(); assert.ok(esit([...a.y].sort(), [...b.y].sort())); assert.deepEqual([...b.d.get('e1')], [1, 2]); assert.notEqual(a.y.get('e1').no, a.y.get('e2').no); assert.ok(![...f.m.values()].some((x) => Buffer.from(x.b).includes('Gizli')));
  a.y.get('k1').d.tel = '2'; b.y.get('k1').d.birim = 'X'; await Promise.all([a.esitle(), b.esitle()]); await a.esitle(); await b.esitle(); assert.deepEqual(a.y.get('k1').d, { tel: '2', birim: 'X' }); assert.ok(esit(a.y.get('k1'), b.y.get('k1')));
  a.sil('e1'); b.y.get('k1').ad = 'Yeni'; a.sil('k1'); await b.esitle(); await a.esitle(); await b.esitle(); assert.ok(!b.y.has('e1')); assert.equal(a.y.get('k1').ad, 'Yeni'); // başkasının değişikliği silmeye üstün gelir
  a.y.delete('e2'); await a.esitle(); await b.esitle(); assert.ok(b.y.has('e2')); // okunamayan kayıt silinmiş sayılmaz
  assert.equal((await a.esitle()).giden + (await b.esitle()).giden, 0);
  f.m.set('k-k1.99.mhr', { b: new Uint8Array(5), z: 0 }); a.y.get('k1').ad = 'Son'; await a.esitle(); await b.esitle(); assert.equal(b.y.get('k1').ad, 'Son'); // yarım kalmış eski dosya engel olmaz
  const c = await pc('X', f, crypto.getRandomValues(new Uint8Array(32))); await c.esitle(); assert.equal(c.y.size, 0);
});
