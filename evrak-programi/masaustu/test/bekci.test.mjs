import { test } from 'node:test'; import assert from 'node:assert/strict'; import b from '../bekci.cjs';
const x = (z, k, ozet) => ({ z, b: k, a: 'alt', h: 'masa', ...(ozet ? { ozet } : { k }) }); const d = (s) => new Date(`${s}:20`);
const l = [x('2027-01-04T09:00', 'A'), x('2027-01-04T14:30', 'B'), x('2027-01-05T09:00', 'A')];
test('vakti gelen bir kez gösterilir', () => {
  assert.deepEqual(b.sec(l, '2027-01-04T08:59', d('2027-01-04T09:00')).map((y) => y.b), ['A']);
  assert.equal(b.sec(l, '2027-01-04T09:00', d('2027-01-04T09:01')).length, 0); assert.equal(b.sec(l, '', d('2027-01-06T09:00')).length, 0);
});
test('kapalıyken birikenler toparlanır, iki haftadan eskisi atılır', () => {
  assert.deepEqual(b.sec(l, '2027-01-03T10:00', d('2027-01-06T08:00')).map((y) => y.b), ['A', 'B']); assert.equal(b.sec(l, '2026-12-01T10:00', d('2027-02-01T08:00')).length, 0);
  const c = b.sec([...'ABCDE'].map((k) => x('2027-01-04T09:00', k)).concat(x('2027-01-04T09:00', 'özet1', true), x('2027-01-05T09:00', 'özet2', true)), '2027-01-03T10:00', d('2027-01-06T08:00'));
  assert.deepEqual(c.map((y) => y.b), ['5 hatırlatmanız var', 'özet2']);
});
test('gizli bildirimde ad geçmez', () => { assert.ok(!JSON.stringify(b.gizle({ ...x('z', 'k'), b: 'Ayşe', a: 'Ayşe' })).includes('Ayşe')); });
