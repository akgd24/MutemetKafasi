// ?demo=<ekran> : ekran görüntüleri ve deneme için örnek veri. Hiçbir şey kaydedilmez.
export default function demo(k) {
  const which = new URLSearchParams(location.search).get('demo') || 'home';
  const route = (n = 260, phase = 0) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + phase;
    return { lat: 41.02 + 0.03 * Math.sin(a) + 0.006 * Math.sin(3 * a), lon: 29.03 + 0.016 * Math.cos(a), v: 8 + 14 * (0.5 + 0.5 * Math.sin(a * 2)), t: i * 9500 };
  });
  const r = route();
  const ev = [62, 160, 205].map((i, j) => ({ type: 'bump', lat: r[i].lat, lon: r[i].lon, t: r[i].t, v: j === 1 ? 7.2 : 5.1 }));
  const base = Date.now() - 86400000;
  const trips = [
    { id: 'a', startedAt: base, endedAt: base + 2460000, durationMs: 41 * 60000, distanceM: 48300, maxSpeedMs: 131 / 3.6, harshAccel: 2, harshBrake: 1, overSpeedSec: 40, points: r, events: ev,
      copilot: { bumps: 6, hardBumps: 1, roadScore: 71, spills: 2, water: 76, fatigueMax: 34, ghostRefId: 'b', ghostDeltaMs: -48000, warnings: 3 } },
    { id: 'b', startedAt: base - 86400000 * 2, endedAt: 0, durationMs: 44 * 60000, distanceM: 47900, maxSpeedMs: 118 / 3.6, harshAccel: 5, harshBrake: 4, overSpeedSec: 220, points: route(240, 0.4), events: [],
      copilot: { bumps: 9, hardBumps: 2, roadScore: 64, spills: 6, water: 28, fatigueMax: 12, warnings: 1 } },
    { id: 'c', startedAt: base - 86400000 * 3, endedAt: 0, durationMs: 22 * 60000, distanceM: 12100, maxSpeedMs: 82 / 3.6, harshAccel: 0, harshBrake: 0, overSpeedSec: 0, points: route(120, 1.2), events: [], copilot: {} },
  ];
  k.trips(trips);
  k.road([{ lat: 41.01, lon: 29, peak: 5, hits: 2, lastAt: 0, bearing: 0 }]);
  k.places({
    home: { name: 'Ev · Kadıköy', lat: 40.99, lon: 29.03 }, work: { name: 'İş · Levent', lat: 41.08, lon: 29.01 },
    list: [
      { id: 'p1', name: 'Sabiha Gökçen Havalimanı', q: 'Sabiha Gökçen Havalimanı', fav: true, n: 4, last: base },
      { id: 'p2', name: 'Moda Sahili', q: 'Moda Sahili', fav: false, n: 2, last: base - 3600e3 * 30 },
      { id: 'p3', name: 'Bağdat Caddesi', q: 'Bağdat Caddesi', fav: false, n: 1, last: base - 3600e3 * 70 },
    ],
    stops: [{ lat: 40.9876, lon: 29.0281, at: base + 2460000 }],
  });
  k.park({ lat: 41, lon: 29, acc: 6, at: Date.now() - 3600e3 * 2 });

  if (['home', 'drive', 'hud', 'ghost'].includes(which)) {
    const L = k.live;
    const f = new k.FatigueMonitor(); f.level = 62; f.drivingMs = 128 * 60000;
    const s = new k.SpillMeter(); s.water = 64; s.spills = 3;
    Object.assign(L, {
      active: true, startedAt: Date.now() - 41 * 60000, t0: performance.now() - 41 * 60000, speedMs: 74 / 3.6, distanceM: 48300, maxSpeedMs: 131 / 3.6,
      bearing: 45, hasBearing: true, acc: 5, fatigue: f, spill: s, bump: new k.BumpDetector(), motion: true, g: { lat: 0.22, lon: -0.12 }, points: [], events: [],
      ghostLive: { refId: 'b', deltaMs: -14000, progress: 0.42, lost: false }, lat: 41, lon: 29,
    });
  }
  if (which === 'drive' || which === 'hud' || which === 'ghost') {
    k.render(true); k.openDrive();
    if (which === 'hud') document.getElementById('d-hud').click();
    else setTimeout(() => (which === 'ghost' ? k.warn('ghostAhead', { pct: 50, d: -22000 }) : k.warn('bump', { m: 140 })), 300);
  } else if (which === 'trip') { k.setTab('trips'); k.openTrip('a'); }
  else if (['trips', 'route', 'settings'].includes(which)) k.setTab(which);
  else k.render(true);
}
