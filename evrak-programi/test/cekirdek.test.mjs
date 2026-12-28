import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../src/cekirdek.js';

const tc = (ilk9) => { const r = [...ilk9].map(Number); const o = (((r[0] + r[2] + r[4] + r[6] + r[8]) * 7 - (r[1] + r[3] + r[5] + r[7])) % 10 + 10) % 10; return ilk9 + o + ((r.reduce((a, b) => a + b) + o) % 10); };
const TC = tc('123456789');

test('tarih: yaz, oku, ekle', () => {
  assert.equal(c.tarihCoz('31.12.2026'), '2026-12-31');
  assert.equal(c.tarihCoz('5 Ağustos 2027'), '2027-08-05');
  assert.equal(c.tarihCoz('31.02.2026'), '');
  assert.equal(c.tarihCoz('46388'), '2027-01-01'); // Excel seri numarası
  assert.equal(c.ayEkle('2027-01-31', 1), '2027-02-28');
  assert.equal(c.ayEkle('2024-02-29', 12), '2025-02-28');
  assert.equal(c.gunFarki('2026-12-28', '2027-01-04'), 7);
  assert.equal(c.isGunuEkle('2027-01-01', 1), '2027-01-04');
});
test('TC kimlik ve IBAN denetimi', () => {
  assert.ok(c.tcknGecerli(TC)); assert.ok(!c.tcknGecerli('12345678901')); assert.ok(!c.tcknGecerli('0' + TC.slice(1)));
  assert.ok(c.ibanGecerli('TR33 0006 1005 1978 6457 8413 26')); assert.ok(!c.ibanGecerli('TR33 0006 1005 1978 6457 8413 27'));
});
test('süzgeç: haciz yazısı', () => {
  const y = `T.C.\nANKARA 5. İCRA DAİRESİ\nSayı : 2026/1234 E.      21.12.2026\nKonu : Maaş haczi müzekkeresi\n${TC} T.C. kimlik numaralı Ayşe Örnek hakkında, tebliğden itibaren yedi (7) gün içinde cevap verilmesi gerekir. Borç 45.250,75 TL olup TR330006100519786457841326 hesabına yatırılacaktır. Tel: 0312 555 12 34`;
  const s = c.suz(y, '2026-12-28'); const bul = (t) => s.bulgu.find((b) => b.tur === t)?.deger;
  assert.equal(s.kunye.sayi, '2026/1234 E.'); assert.equal(s.kunye.konu, 'Maaş haczi müzekkeresi'); assert.equal(s.kunye.tarih, '2026-12-21');
  assert.equal(bul('sure'), '2027-01-04'); assert.equal(bul('tckn'), TC); assert.equal(bul('tutar'), '45.250,75 TL');
  assert.equal(bul('iban'), 'TR33 0006 1005 1978 6457 8413 26'); assert.equal(bul('telefon'), '0312 555 12 34');
  assert.equal(c.turTahmin(y), 'haciz'); assert.ok(s.ozet.some((x) => x.includes('yedi (7) gün')));
});
test('süzgeç: tarihlerin anlamı karışmaz', () => {
  const s = c.suz('Doğum Tarihi: 01.02.1990 Son Geçerlilik: 05.06.2031\nBaşvurular 15 Ocak 2027 tarihine kadar yapılır.\nToplantı 20.01.2027 günüdür.', '2026-12-28');
  assert.deepEqual(Object.fromEntries(s.bulgu.filter((b) => b.tur === 'tarih').map((b) => [b.deger, b.anlam])),
    { '1990-02-01': 'dogum', '2031-06-05': 'gecerlilik', '2027-01-15': 'songun', '2027-01-20': 'tarih' });
});
test('kişi eşleştirme: TC öncelikli, belirsizse boş', () => {
  const k = [{ id: 'a', ad: 'Ayşe Işık', d: { tckn: TC } }, { id: 'b', ad: 'Ali Can', d: {} }, { id: 'c', ad: 'Ali Canan', d: {} }];
  assert.equal(c.kisiTahmin(`no ${TC}`, k), 'a'); assert.equal(c.kisiTahmin('Sayın AYŞE IŞIK,', k), 'a');
  assert.equal(c.kisiTahmin('ali canan', k), 'c'); assert.equal(c.kisiTahmin('Ayşe Işık ve Ali Can', k), '');
});
test('tekrar günleri', () => {
  assert.deepEqual(c.tekrarGunleri('2026-10-31', 'ay', '2026-11-01', '2027-02-28'), ['2026-11-30', '2026-12-31', '2027-01-31', '2027-02-28']);
  assert.deepEqual(c.tekrarGunleri('1990-01-05', 'yil', '2026-12-28', '2027-12-28'), ['2027-01-05']);
  assert.equal(c.tekrarGunleri('2020-01-01', 'gun', '2026-12-28', '2026-12-31').length, 4);
});
const veri = (h, ek = {}) => ({ kisiler: [], evraklar: [], hatirlatmalar: h, bolumler: c.VARSAYILAN_BOLUMLER, ...ek });
test('bildirim: her eşik bir kez, yalnızca en yakını', () => {
  const o = c.olaylar(veri([{ id: '1', baslik: 'x', tarih: '2027-01-04', once: [30, 7, 1, 0] }]), '2026-12-28');
  const an = new Date(2026, 11, 28, 10, 0); const g = {};
  const v = c.vadesiGelen(o, g, an); assert.equal(v.length, 1); assert.match(v[0].bildirim, /@7$/);
  g[v[0].bildirim] = 1; assert.equal(c.vadesiGelen(o, g, an).length, 0);
  assert.match(c.vadesiGelen(o, g, new Date(2027, 0, 3, 9, 0))[0].bildirim, /@1$/);
});
test('bildirim: saati gelmeden gönderilmez, gecikince yinelenir', () => {
  const o = c.olaylar(veri([{ id: '1', baslik: 'x', tarih: '2026-12-28', saat: '14:30' }]), '2026-12-28');
  assert.equal(c.vadesiGelen(o, {}, new Date(2026, 11, 28, 14, 29)).length, 0);
  assert.equal(c.vadesiGelen(o, {}, new Date(2026, 11, 28, 14, 30)).length, 1);
  const g = c.olaylar(veri([{ id: '1', baslik: 'x', tarih: '2026-12-18' }]), '2026-12-28');
  assert.match(c.vadesiGelen(g, {}, new Date(2026, 11, 28, 10))[0].bildirim, /@-7$/);
});
test('kişi ve evrak tarihleri olay üretir; tamamlanan düşer', () => {
  const v = veri([], { kisiler: [{ id: 'k', ad: 'Ayşe Örnek', d: { dogum: '1990-01-02', icra: [{ _id: 's', daire: 'Ankara 5', cevap: '2026-12-30' }] } }], evraklar: [{ id: 'e', ad: 'Kimlik', evrakTuru: 'kimlik', kisiId: 'k', gecerlilik: '2027-01-10' }] });
  const o = c.olaylar(v, '2026-12-28'); assert.deepEqual(o.map((x) => x.tarih), ['2026-12-30', '2027-01-02', '2027-01-10']);
  assert.equal(c.olaylar({ ...v, tamam: { [o[0].anahtar]: 1 } }, '2026-12-28').length, 2);
});
test('düzenli özet vakti', () => {
  const p = new Date(2026, 11, 28, 8, 0); // Pazartesi
  assert.equal(c.sonOzetVakti({ siklik: 'isgunu', saat: '09:00' }, p), '2026-12-25T09:00');
  assert.equal(c.sonOzetVakti({ siklik: 'hafta', haftaGunu: 1, saat: '08:00' }, p), '2026-12-28T08:00');
  assert.equal(c.sonOzetVakti({ siklik: 'kapali', saat: '08:00' }, p), '');
});
test('takvim dosyası', () => {
  const s = c.icsUret([{ anahtar: 'h:1', tarih: '2027-01-31', baslik: 'Maaş; kontrol, ' + 'ğ'.repeat(60), tekrar: 'ay', once: [7, 0] }]);
  assert.match(s, /RRULE:FREQ=MONTHLY;BYMONTHDAY=28,29,30,31;BYSETPOS=-1/); assert.match(s, /TRIGGER:-P7D/); assert.match(s, /Maaş\\; kontrol\\,/);
  for (const l of s.split('\r\n')) assert.ok(Buffer.byteLength(l) <= 75);
});
test('CSV ve başlık eşleme', () => {
  assert.deepEqual(c.csvOku('Ad;TC\n"A;b";1\n'), [['Ad', 'TC'], ['A;b', '1']]);
  assert.ok(c.csvYaz([['=1+1']]).includes("'=1+1"));
  const e = c.basliklariEsle(['Sıra', 'Adı Soyadı', 'T.C. Kimlik No', 'Doğum Tarihi', 'Görevi'], c.VARSAYILAN_BOLUMLER);
  assert.equal(e.ad, 1); assert.equal(e.alanlar.tckn, 2); assert.equal(e.alanlar.dogum, 3); assert.equal(e.alanlar.unvan, 4);
});

test('kapalıyken plan: eşik, gecikme, erteleme, özet', () => {
  const an = new Date(2026, 11, 28, 10); const son = '2027-12-28';
  const o = c.olaylar(veri([{ id: '1', baslik: 'A', tarih: '2027-01-04', saat: '14:30', once: [7, 1, 0] }, { id: '2', baslik: 'H', tarih: '2026-12-29', tekrar: 'hafta' }]), '2026-12-28', 365, true);
  const p = c.planUret(o, { simdi: an, son }); const a = p.filter((x) => x.b === 'A').map((x) => x.z);
  assert.deepEqual(a.slice(0, 3), ['2027-01-03T09:00', '2027-01-04T14:30', '2027-01-05T09:00']); assert.equal(a.length, 9); // bugünkü eşik geçti
  assert.ok(p.filter((x) => x.b === 'H' && x.a.includes('bugün')).length >= 52);
  const e = c.planUret(o, { simdi: an, son, ertelenen: { 'h:1:2027-01-04': '2027-01-06' } }).filter((x) => x.b === 'A'); assert.equal(e[0].z, '2027-01-06T09:00');
  const z = c.planUret(o, { simdi: an, son, ozet: { siklik: 'isgunu', saat: '08:30' } }).filter((x) => x.b === 'Evrak özetiniz'); assert.equal(z[0].z, '2026-12-29T08:30'); assert.ok(!z.some((x) => x.z.startsWith('2027-01-02')));
  const kayit = (l, gun) => ({ liste: l, son, gun, ayar: '' });
  assert.ok(!c.planDegisti(kayit(p, '2026-12-28'), kayit(p, '2026-12-29'), an)); assert.ok(c.planDegisti(kayit(p, '2026-12-28'), kayit(p.filter((x) => x.b !== 'A'), '2026-12-28'), an));
});
