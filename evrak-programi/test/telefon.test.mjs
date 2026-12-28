import test from 'node:test'; import assert from 'node:assert/strict'; import { telefonPlani } from '../src/telefon.js';
const gun = (i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10); const is = (i, k = `k${i}`) => ({ z: `${gun(i)}T09:00`, b: `Mehmet ${i}`, a: 'x', h: 'masa', k }); const oz = (i) => ({ z: `${gun(i)}T09:00`, b: 'Evrak özetiniz', a: 'bugün 1', h: 'masa', ozet: true });
test('sığan liste aynen kurulur', () => { const l = [is(1), oz(1), is(2)]; assert.deepEqual(telefonPlani(l), l); });
test('iOS sınırı aşılmaz, en yakın işler kalır, kesildiği gün haber verilir', () => {
  const l = []; for (let i = 0; i < 300; i++) l.push(is(i), oz(i)); const c = telefonPlani(l); assert.ok(c.length <= 60); assert.equal(c.filter((x) => x.ozet).length, 15); assert.ok(c.some((x) => x.b === 'Mehmet 43')); assert.equal(c.find((x) => x.k === 'yenile').z, `${gun(15)}T09:00`); assert.deepEqual(c, [...c].sort((a, b) => a.z.localeCompare(b.z)));
});
test('aynı dakikadaki çok iş tek bildirimdir', () => { const c = telefonPlani([1, 2, 3, 4].map((n) => is(5, `a${n}`))); assert.equal(c.length, 1); assert.equal(c[0].b, '4 hatırlatmanız var'); });
test('gizli kipte ad yazılmaz', () => { for (const l of [[is(1)], [1, 2, 3, 4].map((n) => is(5, `a${n}`))]) assert.ok(!JSON.stringify(telefonPlani(l, true)).includes('Mehmet')); });
