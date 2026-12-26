// Kokpit Web — Android sürümündeki algılayıcıların aynısı (Copilot.kt, TripHistory.kt).
// Tarayıcıdan bağımsızdır; node ile test edilir (kokpit/web-test/core.test.mjs).

const R = 6371000;
const rad = (d) => (d * Math.PI) / 180;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function distanceM(lat1, lon1, lat2, lon2) {
  const dp = rad(lat2 - lat1), dl = rad(lon2 - lon1);
  const a = Math.sin(dp / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dl / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

export function bearing(lat1, lon1, lat2, lon2) {
  const p1 = rad(lat1), p2 = rad(lat2), dl = rad(lon2 - lon1);
  const y = Math.sin(dl) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

export function angleDiff(a, b) { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; }

// ───────────── Yol darbeleri ─────────────
export class BumpDetector {
  constructor(threshold = 3.6, hard = 6.5) {
    Object.assign(this, { threshold, hard, count: 0, hardCount: 0, sumSq: 0, samples: 0, inEvent: false,
      startMs: 0, lastLoudMs: 0, peak: 0, lastEndMs: -1e12, tainted: false });
  }
  get roadScore() {
    if (this.samples < 50 * 60) return -1;
    const rms = Math.sqrt(this.sumSq / this.samples);
    return Math.round(clamp(100 - ((rms - 0.45) / 1.4) * 100, 0, 100));
  }
  /** @returns tepe değeri (m/s²) darbe bitince, yoksa null */
  onVertical(a, tMs, speedKmh, gyroRad) {
    if (speedKmh < 20) { this.inEvent = false; return null; }
    this.sumSq += Math.min(a * a, 100); this.samples++;
    const loud = Math.abs(a) > this.threshold;
    if (!this.inEvent) {
      if (loud && tMs - this.lastEndMs > 1000) {
        this.inEvent = true; this.startMs = tMs; this.lastLoudMs = tMs; this.peak = Math.abs(a); this.tainted = gyroRad > 1.5;
      }
      return null;
    }
    if (gyroRad > 1.5) this.tainted = true;
    if (Math.abs(a) > 1.5) this.lastLoudMs = tMs;
    this.peak = Math.max(this.peak, Math.abs(a));
    if (tMs - this.lastLoudMs < 150) return null;
    this.inEvent = false; this.lastEndMs = tMs;
    if (this.tainted || this.lastLoudMs - this.startMs > 700) return null;
    this.count++;
    if (this.peak >= this.hard) this.hardCount++;
    return this.peak;
  }
}

// ───────────── Su bardağı ─────────────
export class SpillMeter {
  constructor(limit = 3.0) { Object.assign(this, { limit, spills: 0, water: 100, smooth: 0, lastSpill: -1e12, slosh: 0 }); }
  onHorizontal(a, tMs, speedKmh) {
    this.smooth = 0.85 * this.smooth + 0.15 * a;
    this.slosh = clamp(this.smooth / this.limit, 0, 1.2);
    if (speedKmh < 5 || this.smooth < this.limit || tMs - this.lastSpill < 2000) return false;
    this.lastSpill = tMs; this.spills++;
    this.water -= 12; if (this.water <= 0) this.water = 100;
    return true;
  }
}

// ───────────── Yorgunluk ─────────────
export class FatigueMonitor {
  constructor() {
    Object.assign(this, { drivingMs: 0, stoppedMs: 0, lastT: -1, lastExtreme: 0, dir: 0, reversals: 0, minuteMs: 0, perMinute: [], level: 0 });
  }
  get drivingMinutes() { return Math.floor(this.drivingMs / 60000); }
  onTick(tMs, speedKmh, hour) {
    const dt = this.lastT < 0 ? 0 : clamp(tMs - this.lastT, 0, 10000);
    this.lastT = tMs;
    if (speedKmh > 5) { this.drivingMs += dt; this.stoppedMs = 0; } else {
      this.stoppedMs += dt;
      if (this.stoppedMs > 15 * 60000) { this.drivingMs = 0; this.perMinute = []; }
    }
    const time = Math.min(this.drivingMs / (150 * 60000), 1) * 55;
    const circ = hour >= 2 && hour <= 5 ? 25 : [0, 1, 13, 14, 15].includes(hour) ? 10 : 0;
    this.level = Math.round(clamp(time + circ + this.steering(), 0, 100));
    return this.level;
  }
  onYaw(rate, dtMs, speedKmh) {
    if (speedKmh < 50) return;
    const d = rate > this.lastExtreme ? 1 : rate < this.lastExtreme ? -1 : 0;
    if (this.dir === 0) { this.dir = d; this.lastExtreme = rate; }
    else if (d === this.dir) this.lastExtreme = rate;
    else if (Math.abs(rate - this.lastExtreme) >= 0.6) { this.reversals++; this.dir = d; this.lastExtreme = rate; }
    this.minuteMs += dtMs;
    if (this.minuteMs >= 60000) { this.perMinute.push(this.reversals); this.reversals = 0; this.minuteMs = 0; }
  }
  steering() {
    const p = this.perMinute;
    if (p.length < 15) return 0;
    const avg = (a) => a.reduce((s, x) => s + x, 0) / a.length;
    const base = avg(p.slice(2, 12)), now = avg(p.slice(-5));
    if (base < 5) return 0;
    return clamp((0.75 - now / base) / 0.35, 0, 1) * 30;
  }
}

// ───────────── Hayalet yarış ─────────────
export class GhostRace {
  constructor(ref) { Object.assign(this, { ref, pts: ref.points, idx: 0, offSince: -1, lost: false, last: null }); }
  update(lat, lon, elapsedMs) {
    const pts = this.pts;
    if (this.lost || pts.length < 2) return null;
    let best = -1, bestD = Infinity;
    for (let j = Math.max(0, this.idx - 5); j <= Math.min(pts.length - 1, this.idx + 120); j++) {
      const d = distanceM(lat, lon, pts[j].lat, pts[j].lon);
      if (d < bestD) { bestD = d; best = j; }
    }
    if (bestD > 120) {
      if (this.offSince < 0) this.offSince = elapsedMs;
      if (elapsedMs - this.offSince > 45000) this.lost = true;
      return this.last ? { ...this.last, lost: this.lost } : null;
    }
    this.offSince = -1;
    this.idx = Math.max(this.idx, best);
    const a = pts[this.idx], b = pts[this.idx + 1];
    let t = a.t;
    if (b) {
      const ab = distanceM(a.lat, a.lon, b.lat, b.lon);
      if (ab > 1) {
        const ap = distanceM(a.lat, a.lon, lat, lon), bp = distanceM(b.lat, b.lon, lat, lon);
        t += clamp((ap * ap - bp * bp + ab * ab) / (2 * ab * ab), 0, 1) * (b.t - a.t);
      }
    }
    this.last = { refId: this.ref.id, refStartedAt: this.ref.startedAt, deltaMs: Math.round(elapsedMs - t), progress: this.idx / (pts.length - 1), lost: false };
    return this.last;
  }
  finish(lat, lon, durationMs) {
    const pts = this.pts;
    if (this.lost || !pts.length || this.idx < pts.length * 0.85) return null;
    const e = pts[pts.length - 1];
    if (distanceM(lat, lon, e.lat, e.lon) > 300) return null;
    return durationMs - this.ref.durationMs;
  }
  static pick(trips, startLat, startLon, lat, lon) {
    let best = null, bestT = Infinity;
    for (const t of trips) {
      if (!t.points || t.points.length < 20) continue;
      if (distanceM(startLat, startLon, t.points[0].lat, t.points[0].lon) >= 300) continue;
      let hit = Infinity;
      for (const p of t.points) if (p.t < hit && distanceM(lat, lon, p.lat, p.lon) < 60) hit = p.t;
      if (hit < bestT) { bestT = hit; best = t; }
    }
    return best;
  }
}

// ───────────── Yol hafızası ─────────────
export const trusted = (b) => b.hits >= 2 || b.peak >= 6.5;

export function addBump(list, lat, lon, peak, brg, now) {
  const i = list.findIndex((o) => distanceM(o.lat, o.lon, lat, lon) < 20 && angleDiff(o.bearing, brg) < 60);
  if (i < 0) return [...list, { lat, lon, peak, hits: 1, lastAt: now, bearing: brg }].slice(-3000);
  const o = list[i], out = list.slice();
  out[i] = { ...o, lat: (o.lat * o.hits + lat) / (o.hits + 1), lon: (o.lon * o.hits + lon) / (o.hits + 1),
    peak: Math.max(o.peak, peak), hits: o.hits + 1, lastAt: now };
  return out;
}

export function bumpAhead(list, lat, lon, heading, speedMs, skip = new Set()) {
  const range = Math.min(300, Math.max(80, speedMs * 10));
  let best = null;
  for (const b of list) {
    if (!trusted(b) || skip.has(b)) continue;
    const d = distanceM(lat, lon, b.lat, b.lon);
    if (d < 15 || d > range) continue;
    if (angleDiff(bearing(lat, lon, b.lat, b.lon), heading) >= 25 || angleDiff(b.bearing, heading) >= 45) continue;
    if (!best || d < best.d) best = { b, d };
  }
  return best;
}

// ───────────── Skor ve biçim ─────────────
export function score(t) {
  const per10km = 10 / Math.max(t.distanceM / 1000, 2);
  const events = (t.harshAccel * 4 + t.harshBrake * 6) * per10km;
  const speeding = t.durationMs > 0 ? ((t.overSpeedSec * 1000) / t.durationMs) * 60 : 0;
  return Math.round(clamp(100 - events - speeding, 0, 100));
}

export const scoreColor = (s) => (s >= 85 ? '#3EE0A1' : s >= 65 ? '#FFD34D' : '#FF4D57');

export function ghostText(ms) {
  const s = Math.floor(Math.abs(ms) / 1000);
  return (ms < 0 ? '−' : '+') + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

export function duration(ms) {
  const m = Math.floor(ms / 60000);
  return m >= 60 ? `${Math.floor(m / 60)} sa ${m % 60} dk` : `${m} dk`;
}
