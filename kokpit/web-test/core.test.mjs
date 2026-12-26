// Kokpit Web algılayıcı testleri (Android CopilotTest ile aynı senaryolar).
// Çalıştır: node --test kokpit/web-test/core.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BumpDetector, SpillMeter, FatigueMonitor, GhostRace, addBump, bumpAhead, trusted, score, ghostText } from '../../public/kokpit/app/core.js';

function feed(d, from, to, f, speed = 50, gyro = 0) {
  const out = [];
  for (let t = from; t < to; t += 20) { const p = d.onVertical(f(t), t, speed, gyro); if (p != null) out.push(p); }
  return out;
}

test('darbeler kısa ve sert dikey vuruşlardır', () => {
  const d = new BumpDetector();
  const hits = feed(d, 0, 70000, (t) =>
    t >= 20000 && t <= 20120 ? 5 * Math.sin(((t - 20000) / 120) * Math.PI) + 0.5 : t >= 40000 && t <= 40100 ? -9 : 0.4 * Math.sin(t / 37));
  assert.equal(hits.length, 2);
  assert.equal(d.hardCount, 1);
  assert.ok(d.roadScore > 85, `düz yol: ${d.roadScore}`);
  assert.equal(feed(d, 80000, 81000, () => -9, 10).length, 0);
  assert.equal(feed(d, 90000, 90200, (t) => (t < 90100 ? -9 : 0), 50, 3).length, 0);
  assert.equal(feed(d, 100000, 102000, (t) => (t < 101500 ? 4.5 : 0)).length, 0);
  const rough = new BumpDetector(99);
  feed(rough, 0, 90000, (t) => 2.2 * Math.sin(t / 9));
  assert.ok(rough.roadScore < 25, `bozuk yol: ${rough.roadScore}`);
});

test('bardak yalnızca sert harekette taşar', () => {
  const s = new SpillMeter(); let t = 0;
  for (let i = 0; i < 500; i++) { s.onHorizontal(1.2, t, 50); t += 20; }
  assert.equal(s.spills, 0);
  for (let i = 0; i < 30; i++) { s.onHorizontal(4.5, t, 50); t += 20; }
  assert.equal(s.spills, 1); assert.equal(s.water, 88);
  for (let i = 0; i < 30; i++) { s.onHorizontal(4.5, t, 50); t += 20; }
  assert.equal(s.spills, 1);
});

test('yorgunluk süre, gece ve seyrek düzeltmeyle artar', () => {
  const day = new FatigueMonitor();
  for (let t = 0; t <= 30 * 60000; t += 1000) day.onTick(t, 90, 11);
  assert.ok(day.level >= 8 && day.level <= 14, `gündüz: ${day.level}`);
  const night = new FatigueMonitor(); let t = 0, yawT = 0;
  while (t <= 150 * 60000) {
    night.onTick(t, 100, 3);
    const freq = t < 12 * 60000 ? 0.5 : 0.15;
    for (let i = 0; i < 20; i++) { night.onYaw(1.5 * Math.sin((2 * Math.PI * freq * yawT) / 1000), 50, 100); yawT += 50; }
    t += 1000;
  }
  assert.ok(night.level >= 95, `gece: ${night.level}`);
  for (let i = 0; i < 16 * 60; i++) { night.onTick(t, 0, 3); t += 1000; }
  assert.ok(night.level <= 25);
});

const line = (id, spp, n = 60) => ({ id, startedAt: 0, durationMs: n * spp * 1000, distanceM: n * 100,
  points: Array.from({ length: n }, (_, i) => ({ lat: 41 + i * 0.0009, lon: 29, v: 20, t: i * spp * 1000 })) });

test('hayalet en iyi dereceyi seçer ve farkı izler', () => {
  const slow = line('slow', 8), fast = line('fast', 5);
  const other = { id: 'x', startedAt: 0, durationMs: 1, points: Array.from({ length: 30 }, (_, i) => ({ lat: 40, lon: 28 + i * 0.001, t: i * 1000 })) };
  const ref = GhostRace.pick([slow, other, fast], 41, 29, 41 + 10 * 0.0009, 29);
  assert.equal(ref.id, 'fast');
  const g = new GhostRace(ref);
  assert.ok(Math.abs(g.update(41 + 20 * 0.0009, 29, 90000).deltaMs + 10000) < 600);
  assert.ok(Math.abs(g.update(41 + 20.5 * 0.0009, 29, 100000).deltaMs + 2500) < 800);
  g.update(41 + 59 * 0.0009, 29, 280000);
  assert.equal(g.finish(41 + 59 * 0.0009, 29, 280000), 280000 - fast.durationMs);
  assert.equal(new GhostRace(fast).finish(41, 29, 1), null);
});

test('hayalet rotadan çıkınca kaybolur', () => {
  const g = new GhostRace(line('a', 5));
  assert.ok(g.update(41, 29, 0));
  g.update(41.5, 29.5, 10000); g.update(41.5, 29.5, 60000);
  assert.ok(g.lost);
});

test('yol hafızası yalnızca önde ve kendi yönünde uyarır', () => {
  let mem = [];
  mem = addBump(mem, 41.01, 29, 4.2, 0, 1);
  mem = addBump(mem, 41.01005, 29.00003, 4.8, 2, 2);
  assert.equal(mem.length, 1); assert.equal(mem[0].hits, 2); assert.ok(trusted(mem[0]));
  mem = addBump(mem, 41.01, 29.0001, 4.0, 180, 3);
  assert.equal(mem.length, 2);
  const hit = bumpAhead(mem, 41.009, 29, 0, 13.9);
  assert.ok(hit && Math.abs(hit.d - 111) < 5);
  assert.equal(bumpAhead(mem, 41.009, 29, 180, 13.9), null);
  assert.equal(bumpAhead(mem, 41.005, 29, 0, 13.9), null);
  assert.equal(bumpAhead([{ lat: 41.01, lon: 29, peak: 4, hits: 1, lastAt: 0, bearing: 0 }], 41.0092, 29, 0, 13.9), null);
});

test('skor ve süre metni', () => {
  assert.equal(score({ distanceM: 48300, durationMs: 41 * 60000, harshAccel: 2, harshBrake: 1, overSpeedSec: 40 }), 96);
  assert.equal(ghostText(-72000), '−1:12');
  assert.equal(ghostText(8000), '+0:08');
});
