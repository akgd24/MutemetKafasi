// Vişne Takvimi tarih hesaplarının testi: node scripts/takvim-test.mjs
import assert from 'node:assert/strict';
import * as T from '../public/takvim/gunler.js';
const S = '2026-12-25', MOD = { resmi: 'hatirlat', dini: 'hatirlat', ozel: 'hatirlat' };
const bul = (y, ad) => T.hazirGunler(y).filter((g) => g.ad === ad).map((g) => g.tarih + ' ' + T.GUNLER[T.haftaGunu(g.tarih)]);

// Diyanet listesindeki haftanın günleriyle karşılaştırma
assert.deepEqual(bul(2027, 'Ramazan Bayramı'), ['2027-03-09 Salı']);
assert.deepEqual(bul(2027, 'Kurban Bayramı arifesi'), ['2027-05-15 Cumartesi']);
assert.deepEqual(bul(2028, 'Ramazan Bayramı'), ['2028-02-26 Cumartesi']);
assert.deepEqual(bul(2029, 'Kurban Bayramı'), ['2029-04-24 Salı']);
assert.deepEqual(bul(2030, 'Ramazan Bayramı arifesi'), ['2030-02-03 Pazar']);
assert.deepEqual(bul(2030, 'Ramazan başlangıcı'), ['2030-01-05 Cumartesi', '2030-12-26 Perşembe']);
assert.deepEqual(bul(2031, 'Kurban Bayramı 4. gün'), ['2031-04-05 Cumartesi']);
assert.deepEqual(bul(2032, 'Kurban Bayramı'), ['2032-03-22 Pazartesi']);
for (let y = 2027; y <= 2032; y++) for (const t of bul(y, 'Regaip Kandili')) assert.match(t, /Perşembe/); // Regaip hep perşembe
assert.deepEqual(bul(2027, 'Anneler Günü'), ['2027-05-09 Pazar']);
assert.deepEqual(bul(2027, 'Babalar Günü'), ['2027-06-20 Pazar']);
assert.deepEqual(bul(2028, 'Anneler Günü'), ['2028-05-14 Pazar']);

const c = (s) => { const k = T.satirCoz(s, S); return k && [k.ad, k.tarih, k.tur, k.tekrar, k.yilli]; };
assert.deepEqual(c('12 Mart annemin doğum günü'), ['Annemin doğum günü', '2027-03-12', 'dogum', 'yil', false]);
assert.deepEqual(c('Annemin doğum günü 12 Mart 1965'), ['Annemin doğum günü', '1965-03-12', 'dogum', 'yil', true]);
assert.deepEqual(c("3 Ağustos'ta evlilik yıldönümü"), ['Evlilik yıldönümü', '2027-08-03', 'yildonum', 'yil', false]);
assert.deepEqual(c('30.12 araç muayenesi'), ['Araç muayenesi', '2026-12-30', 'odeme', 'yil', false]);
assert.deepEqual(c('15/06/2027 kasko'), ['Kasko', '2027-06-15', 'odeme', 'yil', false]);
assert.deepEqual(c("Her ayın 5'i kira"), ['Kira', '2027-01-05', 'odeme', 'ay', false]);
assert.deepEqual(c('20 OCAK DOKTOR RANDEVUSU'), ['DOKTOR RANDEVUSU', '2027-01-20', 'randevu', 'yok', false]);
assert.deepEqual(c('29 şubat Ece doğum günü'), ['Ece doğum günü', '2024-02-29', 'dogum', 'yil', false]);
assert.deepEqual(c('1 Mayıs 2027 tek sefer taşınma'), ['Taşınma', '2027-05-01', 'diger', 'yok', false]);
for (const s of ['merhaba', '32 Ocak x', '30 Şubat x', '12 Mart', '12.13 x', '']) assert.equal(c(s), null, s);

const kay = (o) => ({ id: 'a', ad: 'X', yilli: false, tur: 'diger', tekrar: 'yil', hat: 5, not: '', ...o });
assert.equal(T.kisiselGunler(kay({ tarih: '2024-02-29' }), 2027)[0].tarih, '2027-02-28');
assert.equal(T.kisiselGunler(kay({ tarih: '2024-02-29' }), 2028)[0].tarih, '2028-02-29');
assert.equal(T.kisiselGunler(kay({ tarih: '1965-03-12', yilli: true, tur: 'dogum' }), 2027)[0].not, '62 yaşına giriyor');
assert.equal(T.kisiselGunler(kay({ tarih: '2027-01-31', tekrar: 'ay' }), 2027)[1].tarih, '2027-02-28');
for (let y = 2027; y <= 2031; y++) assert.equal(T.kisiselGunler(kay({ tarih: '2027-03-12' }), y).length, 1); // 5 yıl

const ol = T.yilGunleri(2027, [kay({ tarih: '2027-03-12', ad: 'Uzun, ad; ' + 'ğ'.repeat(60) })], MOD);
const ics = T.icsYap(ol, S);
assert.ok(ics.includes('DTSTART:20270304T090000') && ics.includes('5 gün kaldı: Ramazan Bayramı')); // 9 Mart - 5 gün
assert.ok(!ics.includes('gün kaldı: Ramazan Bayramı arifesi'));
assert.ok(ics.split('\r\n').every((s) => Buffer.byteLength(s) <= 75));
assert.ok(ics.includes('Uzun\\, ad\\; '));
console.log('Takvim testleri geçti,', ol.length, 'gün (2027)');
