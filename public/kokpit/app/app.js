// Kokpit Web — iPhone için tarayıcı sürümü. Veriler yalnızca bu cihazda (localStorage) tutulur.
import {
  distanceM, bearing as brg, BumpDetector, SpillMeter, FatigueMonitor, GhostRace,
  addBump, bumpAhead, trusted, score, scoreColor, ghostText, duration,
} from './core.js';
import { C, alpha, fit, dial, glass, gmeter, routeSvg, ring } from './draw.js';

// ───────────────────────── Depolama ─────────────────────────
const KEY = 'kokpit.';
const DEMO = new URLSearchParams(location.search).has('demo');
const load = (k, d) => { try { const v = localStorage.getItem(KEY + k); return v == null ? d : JSON.parse(v); } catch { return d; } };
const save = (k, v) => { if (DEMO) return; try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch { toast('Depolama dolu: eski sürüşleri silmeyi dene'); } };

const ACCENTS = ['#FFB547', '#3EE0A1', '#6CC6FF', '#FF6B8B', '#B79CFF', '#C6F432', '#FF8A5B', '#E6EBF2'];
const S = Object.assign({ accent: ACCENTS[0], speedAlert: 0, ghost: true, bumps: true, fatigue: true, right: 'glass', maps: 'apple', unit: 'kmh' }, load('settings', {}));
let trips = load('trips', []);
let road = load('road', []);
let places = Object.assign({ home: null, work: null, list: [], stops: [] }, load('places', {}));
let park = load('park', null);
const saveS = () => { save('settings', S); applyAccent(); };

function applyAccent() {
  document.documentElement.style.setProperty('--accent', S.accent);
  document.querySelector('meta[name=theme-color]').content = '#0A0C10';
}
applyAccent();

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const mph = () => S.unit === 'mph';
const spd = (ms) => Math.round(ms * (mph() ? 2.23694 : 3.6));
const spdUnit = () => (mph() ? 'mph' : 'km/sa');
const dist = (m) => (mph() ? (m / 1609.34).toFixed(m < 16093 ? 1 : 0) + ' mi' : m < 1000 ? Math.round(m) + ' m' : (m / 1000).toFixed(m < 10000 ? 1 : 0).replace('.', ',') + ' km');
const DAYS = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const hm = (d) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
const fmtDate = (ts) => { const d = new Date(ts); return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${DAYS[d.getDay()]} ${hm(d)}`; };
const compass = (b) => ['K', 'KD', 'D', 'GD', 'G', 'GB', 'B', 'KB'][Math.round(((b % 360) + 360) % 360 / 45) % 8];
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600);
}

// ───────────────────────── Simgeler ─────────────────────────
const I = {
  ghost: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 20V10a7 7 0 0 1 14 0v10l-2.3-1.6L14.4 20 12 18.4 9.6 20l-2.3-1.6z"/><circle cx="9.5" cy="10.5" r="1" fill="currentColor"/><circle cx="14.5" cy="10.5" r="1" fill="currentColor"/></svg>',
  bump: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 17h4c1.5 0 2-3 5-3s3.5 3 5 3h4"/><path d="M12 4v6M9.5 7.5 12 10l2.5-2.5"/></svg>',
  moon: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg>',
  glass: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 3h14l-2 18H7z"/><path d="M6 10c2 1 4-1 6 0s4 1 6 0"/></svg>',
  home: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/></svg>',
  work: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 12h18"/></svg>',
  pin: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 21s7-6.3 7-12a7 7 0 0 0-14 0c0 5.7 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
  star: '<svg class="icon" viewBox="0 0 24 24" fill="currentColor"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
  starO: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
  go: '<svg class="icon" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 4 21l8-4 8 4z"/></svg>',
  trash: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  car: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 16V11l2-5h10l2 5v5M3 16h18v3h-3v-1H6v1H3z"/><circle cx="7.5" cy="13.5" r="1" fill="currentColor"/><circle cx="16.5" cy="13.5" r="1" fill="currentColor"/></svg>',
  back: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5 8 12l7 7"/></svg>',
  share: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4M5 12v8h14v-8"/></svg>',
  clock: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
};

// ───────────────────────── Sürüş motoru ─────────────────────────
const live = {
  active: false, startedAt: 0, t0: 0, speedMs: 0, distanceM: 0, maxSpeedMs: 0, bearing: 0, hasBearing: false,
  harshAccel: 0, harshBrake: 0, overSpeedSec: 0, over: false, points: [], events: [],
  lat: null, lon: null, acc: 999, last: null, lastRoute: null, prevSpeed: null, first: null, traveled: 0,
  // Yardımcı Pilot
  bump: null, spill: null, fatigue: null, ghost: null, ghostLive: null, ghostTried: 0, ghostMilestone: 0,
  fatigueAlerted: 0, fatigueMax: 0, warnings: 0, warned: new Set(), g: { lat: 0, lon: 0 }, trail: [], spilling: false,
  motion: false, geoErr: null,
};
let watchId = null, wakeLock = null;
const elapsed = () => performance.now() - live.t0;

async function keepAwake() {
  try { if ('wakeLock' in navigator && document.visibilityState === 'visible') wakeLock = await navigator.wakeLock.request('screen'); } catch { /* izin yok */ }
}
document.addEventListener('visibilitychange', () => { if (live.active && document.visibilityState === 'visible') keepAwake(); });

function startTrip() {
  if (live.active) return;
  // iOS: hareket izni yalnızca dokunuşun içinde istenebilir; önce bu çağrılmalı
  const DM = window.DeviceMotionEvent;
  if (DM && typeof DM.requestPermission === 'function') {
    DM.requestPermission().then((r) => { if (r === 'granted') listenMotion(); else toast('Hareket izni verilmedi: bardak ve çukur algılama kapalı'); }).catch(() => {});
  } else listenMotion();
  if (!('geolocation' in navigator)) { toast('Bu tarayıcı konum vermiyor'); return; }
  Object.assign(live, {
    active: true, startedAt: Date.now(), t0: performance.now(), speedMs: 0, distanceM: 0, maxSpeedMs: 0, hasBearing: false,
    harshAccel: 0, harshBrake: 0, overSpeedSec: 0, over: false, points: [], events: [], last: null, lastRoute: null, prevSpeed: null,
    first: null, traveled: 0, bump: new BumpDetector(), spill: new SpillMeter(), fatigue: new FatigueMonitor(), ghost: null, ghostLive: null,
    ghostTried: -1e9, ghostMilestone: 0, fatigueAlerted: 0, fatigueMax: 0, warnings: 0, warned: new Set(), trail: [], geoErr: null,
  });
  watchId = navigator.geolocation.watchPosition(onFix, (e) => {
    live.geoErr = e.code === 1 ? 'Konum izni verilmedi. Ayarlar › Gizlilik › Konum Servisleri › Safari Web Siteleri' : 'Konum alınamıyor';
    if (e.code === 1) { toast(live.geoErr); stopTrip(true); }
    render();
  }, { enableHighAccuracy: true, maximumAge: 0, timeout: 30000 });
  keepAwake();
  snapT = setInterval(snapshot, 30000);
  render();
}

function stopTrip(discard = false) {
  if (!live.active) return;
  navigator.geolocation.clearWatch(watchId); watchId = null;
  clearInterval(snapT);
  try { wakeLock?.release(); } catch { /* */ }
  wakeLock = null;
  live.active = false;
  localStorage.removeItem(KEY + 'active');
  const rec = buildRecord();
  if (!discard && rec.distanceM >= 300) {
    trips.unshift(rec); trips = trips.slice(0, 80); save('trips', trips);
    if (live.lat != null) { places.stops = [{ lat: live.lat, lon: live.lon, at: Date.now() }, ...places.stops.filter((s) => distanceM(s.lat, s.lon, live.lat, live.lon) > 150)].slice(0, 12); save('places', places); }
    save('road', road);
    toast(rec.copilot.ghostDeltaMs != null ? (rec.copilot.ghostDeltaMs < 0 ? `Yeni rekor! ${ghostText(rec.copilot.ghostDeltaMs).slice(1)} daha hızlı` : `Rekorunun ${ghostText(rec.copilot.ghostDeltaMs).slice(1)} gerisinde`) : `Sürüş kaydedildi · ${dist(rec.distanceM)}`);
  } else if (!discard) toast('Kısa sürüş kaydedilmedi');
  live.speedMs = 0; live.ghostLive = null;
  render();
}

function buildRecord() {
  const durationMs = Math.round(elapsed());
  const g = live.ghost;
  const ghostDelta = g && live.lat != null ? g.finish(live.lat, live.lon, durationMs) : null;
  const bumpsEv = live.events.filter((e) => e.type === 'bump');
  return {
    id: uid(), startedAt: live.startedAt, endedAt: Date.now(), durationMs, distanceM: Math.round(live.distanceM), maxSpeedMs: live.maxSpeedMs,
    harshAccel: live.harshAccel, harshBrake: live.harshBrake, overSpeedSec: Math.round(live.overSpeedSec),
    points: live.points, events: live.events,
    copilot: {
      bumps: live.bump?.count ?? bumpsEv.length, hardBumps: live.bump?.hardCount ?? 0, roadScore: live.bump?.roadScore ?? -1,
      spills: live.spill?.spills ?? 0, water: live.spill?.water ?? 100, fatigueMax: live.fatigueMax,
      ghostRefId: g?.ref.id ?? null, ghostDeltaMs: ghostDelta, warnings: live.warnings,
    },
  };
}

// Sayfa kapanırsa yarım kalan sürüş kaybolmasın: 30 sn'de bir kopya; açılışta kaydedilir
let snapT;
function snapshot() { if (live.active && live.distanceM >= 300) save('active', buildRecord()); }
(() => {
  const a = load('active', null);
  if (a && a.distanceM >= 300 && !trips.some((t) => t.id === a.id)) { trips.unshift(a); save('trips', trips); }
  localStorage.removeItem(KEY + 'active');
})();
window.addEventListener('pagehide', snapshot);

function onFix(pos) {
  if (!live.active) return;
  const c = pos.coords, t = elapsed(), acc = c.accuracy ?? 999;
  live.acc = acc; live.geoErr = null;
  const prev = live.last;
  let d = 0, dt = prev ? (t - prev.t) / 1000 : 0;
  if (prev) d = distanceM(prev.lat, prev.lon, c.latitude, c.longitude);
  let speed = c.speed != null && c.speed >= 0 ? c.speed : prev && dt > 0.5 && acc <= 35 ? d / dt : live.speedMs;
  if (!Number.isFinite(speed) || speed > 85) speed = live.speedMs;
  if (acc > 50) { live.speedMs = speed; render(); return; }

  // Mesafe: titremeyi süz (duran araçta GPS sapması eklenmesin)
  if (prev && acc <= 35 && (speed > 1 || d > acc) && d / Math.max(dt, 0.5) < 85) {
    live.distanceM += d; live.traveled += d;
  }
  if (c.heading != null && !Number.isNaN(c.heading) && speed > 1.5) { live.bearing = c.heading; live.hasBearing = true; }
  else if (prev && d > 8 && speed > 1.5) { live.bearing = brg(prev.lat, prev.lon, c.latitude, c.longitude); live.hasBearing = true; }

  if (acc <= 35) {
    const lr = live.lastRoute;
    if (!lr || distanceM(lr.lat, lr.lon, c.latitude, c.longitude) > 25 || t - lr.t > 15000) {
      const p = { lat: +c.latitude.toFixed(6), lon: +c.longitude.toFixed(6), v: +speed.toFixed(1), t: Math.round(t) };
      live.points.push(p); live.lastRoute = p;
    }
  }
  // Ani hızlanma / fren (m/s²)
  if (live.prevSpeed) {
    const pdt = (t - live.prevSpeed.t) / 1000;
    if (pdt >= 0.8 && pdt <= 3) {
      const a = (speed - live.prevSpeed.v) / pdt;
      if (a > 3.0) live.harshAccel++;
      if (a < -3.5) live.harshBrake++;
    }
  }
  live.prevSpeed = { v: speed, t };
  const kmh = speed * 3.6;
  live.over = S.speedAlert > 0 && kmh > S.speedAlert;
  if (live.over && prev) live.overSpeedSec += Math.min(3, dt);
  live.speedMs = speed; live.maxSpeedMs = Math.max(live.maxSpeedMs, speed);
  live.lat = c.latitude; live.lon = c.longitude;
  if (!live.first) live.first = { lat: c.latitude, lon: c.longitude };
  live.last = { lat: c.latitude, lon: c.longitude, t };
  copilotFix(c, speed, t, acc);
  render();
}

// ───────────────────────── Hareket sensörü ─────────────────────────
// Yerçekimi yönü (ĝ) yavaş süzgeçle bulunur; doğrusal ivme ĝ'ye izdüşürülerek dikey (çukur)
// ve yatay (bardak) bileşenlere ayrılır. Telefon tutucuda dik duruyorsa x ekseni aracın yanlarıdır.
const M = { g: [0, 0, 9.81], have: false, lastYaw: 0, yawAcc: 0, yawN: 0, sign: 0 };
function listenMotion() {
  if (live.motion) return;
  live.motion = true;
  window.addEventListener('devicemotion', onMotion);
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function onMotion(e) {
  const ag = e.accelerationIncludingGravity, la = e.acceleration, rr = e.rotationRate;
  if (!ag || ag.x == null) return;
  const aig = [ag.x, ag.y, ag.z];
  const k = M.have ? 0.04 : 1;
  M.g = M.g.map((v, i) => v + (aig[i] - v) * k); M.have = true;
  const gn = Math.hypot(...M.g) || 9.81, gh = M.g.map((v) => v / gn);
  let lin;
  if (la && la.x != null) {
    lin = [la.x, la.y, la.z];
    // Bazı tarayıcılar doğrusal ivmeyi ters işaretle verir: (aig − lin) yerçekimiyle aynı yönde olmalı
    if (!M.sign) M.sign = dot(aig.map((v, i) => v - lin[i]), gh) >= 0 ? 1 : -1;
    if (M.sign < 0) lin = lin.map((v) => -v);
  } else lin = aig.map((v, i) => v - M.g[i]);
  const vert = dot(lin, gh);
  const hor = lin.map((v, i) => v - vert * gh[i]);
  // Yanal eksen: cihazın x ekseninin yataya izdüşümü; boyuna: ĝ × yanal
  let x = [1 - gh[0] * gh[0], -gh[0] * gh[1], -gh[0] * gh[2]];
  const xn = Math.hypot(...x) || 1; x = x.map((v) => v / xn);
  const y = [gh[1] * x[2] - gh[2] * x[1], gh[2] * x[0] - gh[0] * x[2], gh[0] * x[1] - gh[1] * x[0]];
  const latG = dot(hor, x) / 9.81, lonG = dot(hor, y) / 9.81;
  live.g.lat += (latG - live.g.lat) * 0.2; live.g.lon += (lonG - live.g.lon) * 0.2;
  const w = rr && rr.alpha != null ? [rr.beta || 0, rr.gamma || 0, rr.alpha || 0] : [0, 0, 0]; // °/s, x-y-z
  const gyroRad = (Math.hypot(...w) * Math.PI) / 180;
  if (!live.active) return;
  const tMs = elapsed(), kmh = live.speedMs * 3.6;
  if (live.bump) {
    const peak = live.bump.onVertical(vert, tMs, kmh, gyroRad);
    if (peak != null && live.lat != null) {
      live.events.push({ type: 'bump', lat: +live.lat.toFixed(6), lon: +live.lon.toFixed(6), t: Math.round(tMs), v: +peak.toFixed(1) });
      if (S.bumps && live.hasBearing) road = addBump(road, live.lat, live.lon, peak, live.bearing, Date.now());
    }
  }
  if (live.spill) live.spill.onHorizontal(Math.hypot(...hor), tMs, kmh);
  live.spilling = Math.abs(live.g.lat) > 0.3 || Math.abs(live.g.lon) > 0.3;
  // Direksiyon düzeltmeleri: 20 Hz sapma hızı (°/s)
  M.yawAcc += dot(w, gh); M.yawN++;
  if (tMs - M.lastYaw >= 50) {
    live.fatigue?.onYaw(M.yawAcc / M.yawN, tMs - M.lastYaw, kmh);
    M.yawAcc = 0; M.yawN = 0; M.lastYaw = tMs;
  }
}

// ───────────────────────── Yardımcı Pilot ─────────────────────────
function copilotFix(c, speed, t, acc) {
  const f = live.fatigue.onTick(t, speed * 3.6, new Date().getHours());
  live.fatigueMax = Math.max(live.fatigueMax, f);
  if (S.fatigue) {
    if (f >= 80 && live.fatigueAlerted < 80) { live.fatigueAlerted = 80; warn('break'); }
    else if (f >= 60 && live.fatigueAlerted < 60) { live.fatigueAlerted = 60; warn('fatigue'); }
    else if (f < 45) live.fatigueAlerted = 0;
  }
  if (S.bumps && speed > 7 && live.hasBearing && acc <= 25) {
    const skip = new Set(road.filter((b) => live.warned.has(bkey(b))));
    const hit = bumpAhead(road, c.latitude, c.longitude, live.bearing, speed, skip);
    if (hit) { live.warned.add(bkey(hit.b)); warn('bump', { m: Math.max(10, Math.floor(hit.d / 10) * 10) }); }
  }
  if (S.ghost && live.first) {
    if (!live.ghost) {
      if (live.traveled > 500 && t - live.ghostTried > 20000) {
        live.ghostTried = t;
        const ref = GhostRace.pick(trips, live.first.lat, live.first.lon, c.latitude, c.longitude);
        if (ref) { live.ghost = new GhostRace(ref); warn('ghostStart'); }
      }
    } else {
      const g = live.ghost.update(c.latitude, c.longitude, t);
      live.ghostLive = g;
      if (g && !g.lost) {
        const step = Math.floor(g.progress * 4);
        if (step >= 1 && step <= 3 && step > live.ghostMilestone) { live.ghostMilestone = step; warn(g.deltaMs < 0 ? 'ghostAhead' : 'ghostBehind', { pct: step * 25, d: g.deltaMs }); }
      }
    }
  }
}
const bkey = (b) => b.lat.toFixed(5) + ',' + b.lon.toFixed(5);

let bannerT;
function warn(kind, x = {}) {
  if (!kind.startsWith('ghost')) live.warnings++;
  const B = {
    bump: [C.yellow, I.bump, 'Yol bozuk', `${x.m} m ileride · daha önce burada sarsıldın`],
    fatigue: [C.yellow, I.moon, 'Yorgunluk belirtisi', 'Dikkatin dağılabilir, molayı düşün'],
    break: [C.red, I.moon, 'Mola zamanı', 'Uygun bir yerde 15 dakika dinlen'],
    ghostStart: [S.accent, I.ghost, 'Hayalet yarış başladı', 'Bu rotadaki en iyi derecenle yarışıyorsun'],
    ghostAhead: [C.green, I.ghost, `Rekorunun ${ghostText(x.d ?? 0).slice(1)} önündesin`, `Rotanın %${x.pct} kadarı geride kaldı`],
    ghostBehind: [C.red, I.ghost, `Rekorunun ${ghostText(x.d ?? 0).slice(1)} gerisindesin`, `Rotanın %${x.pct} kadarı geride kaldı`],
  }[kind];
  const b = $('#banner');
  b.style.setProperty('--bc', B[0]); $('#b-icon').innerHTML = B[1]; $('#b-title').textContent = B[2]; $('#b-sub').textContent = B[3];
  b.classList.add('on');
  clearTimeout(bannerT); bannerT = setTimeout(() => b.classList.remove('on'), kind.startsWith('ghost') ? 4000 : 7000);
  if (!driveOpen && kind !== 'ghostAhead' && kind !== 'ghostBehind') toast(B[2]);
}

// ───────────────────────── Harita uygulamaları ─────────────────────────
function navUrl({ lat, lon, q }, walk = false) {
  const dest = lat != null ? `${lat},${lon}` : q;
  if (S.maps === 'google') return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}&travelmode=${walk ? 'walking' : 'driving'}`;
  if (S.maps === 'yandex') return lat != null ? `yandexnavi://build_route_on_map?lat_to=${lat}&lon_to=${lon}` : `yandexmaps://maps.yandex.com/?text=${encodeURIComponent(q)}`;
  if (S.maps === 'waze') return lat != null ? `https://waze.com/ul?ll=${lat},${lon}&navigate=yes` : `https://waze.com/ul?q=${encodeURIComponent(q)}&navigate=yes`;
  return `https://maps.apple.com/?daddr=${encodeURIComponent(dest)}&dirflg=${walk ? 'w' : 'd'}`;
}
function go(p, walk = false) {
  if (!walk && p.id) {
    places.list = places.list.map((x) => (x.id === p.id ? { ...x, n: (x.n || 0) + 1, last: Date.now() } : x));
    save('places', places);
  }
  location.href = navUrl(p, walk);
}
function here() {
  return new Promise((res, rej) => navigator.geolocation.getCurrentPosition((p) => res(p.coords), (e) => rej(e), { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }));
}

// ───────────────────────── Ekranlar ─────────────────────────
let tab = 'home';
document.querySelectorAll('nav button').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.tab; render(true); scrollTo(0, 0); }));

function render(full = false) {
  document.querySelectorAll('nav button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
  document.querySelectorAll('.tab').forEach((s) => s.classList.toggle('on', s.id === 'tab-' + tab));
  if (tab === 'home') renderHome(full);
  if (full && tab === 'trips') renderTrips();
  if (full && tab === 'route') renderRoute();
  if (full && tab === 'settings') renderSettings();
}

let homeBuilt = false, homeActive = null;
function renderHome(full) {
  const el = $('#tab-home');
  if (!homeBuilt || full || homeActive !== live.active) {
    homeBuilt = true; homeActive = live.active;
    const last = trips[0];
    const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
    el.innerHTML = `
      <div class="title"><div class="label accent">Kokpit Web</div><h1 id="h-date"></h1></div>
      <div class="hero">
        <div class="top"><div><div class="clock num" id="h-clock"></div><div class="muted" id="h-sub" style="font-size:14px;margin-top:6px"></div></div>
          ${live.active ? '<span class="live">KAYITTA</span>' : ''}</div>
        <div class="gauge-wrap"><canvas id="h-gauge"></canvas>
          <div class="gauge-center"><div class="spd num" id="h-spd" style="font-size:64px">0</div><div class="unit">${spdUnit()}</div><div class="cap" id="h-cap"></div></div></div>
        ${live.active ? `<div class="grid3" style="margin:4px 0 14px">
            <div class="stat"><div class="k">Mesafe</div><div class="v num" id="h-dist">0</div></div>
            <div class="stat"><div class="k">Süre</div><div class="v num" id="h-time">0 dk</div></div>
            <div class="stat"><div class="k">En yüksek</div><div class="v num" id="h-max">0</div></div></div>
          <div class="pills" id="h-pills" style="margin-bottom:14px"></div>` : ''}
        <div class="row">
          <button class="btn grow" id="h-main">${live.active ? 'Sürüşü bitir' : 'Sürüşü başlat'}</button>
          <button class="btn ghost" id="h-drive">Sürüş Modu</button>
        </div>
        <p class="note" id="h-geo" style="margin:12px 2px 0"></p>
      </div>
      ${last ? `<div class="sec label" style="margin:8px 4px -2px">Son sürüş</div>${tripCard(last)}` : ''}
      ${!standalone ? `<div class="card install"><div class="tile" style="padding:0;border:0;background:none"><div class="ic">${I.share}</div></div>
        <div><b>Ana ekrana ekle</b><div class="note">Safari'de alttaki <b>Paylaş</b> düğmesine dokun, <b>Ana Ekrana Ekle</b>'yi seç. Kokpit tam ekran, uygulama gibi açılır.</div></div></div>` : ''}
      <div class="card tight"><p class="note" style="margin:0">Kokpit Web, sayfa açık ve ekran açıkken çalışır; iPhone arka planda konum vermez. Telefonu tutucuya dik yerleştir, Sürüş Modu'nu aç. Veriler yalnızca bu iPhone'da saklanır.</p></div>`;
    $('#h-main').onclick = () => (live.active ? stopTrip() : startTrip());
    $('#h-drive').onclick = () => openDrive();
    el.querySelectorAll('[data-trip]').forEach((b) => b.addEventListener('click', () => openTrip(b.dataset.trip)));
  }
  const now = new Date();
  $('#h-date').textContent = `${now.getDate()} ${MONTHS[now.getMonth()]}, ${['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'][now.getDay()]}`;
  $('#h-clock').textContent = hm(now);
  $('#h-sub').textContent = live.active ? `${compass(live.bearing)} · GPS ±${Math.round(live.acc)} m` : 'Hazır';
  $('#h-spd').textContent = spd(live.speedMs);
  $('#h-spd').style.color = live.over ? C.red : '';
  $('#h-cap').textContent = S.speedAlert ? `⚠ ${S.speedAlert}` : '';
  $('#h-geo').textContent = live.geoErr || '';
  if (live.active) {
    $('#h-dist').textContent = dist(live.distanceM);
    $('#h-time').textContent = duration(elapsed());
    $('#h-max').textContent = spd(live.maxSpeedMs);
    const p = [];
    if (live.spill) p.push(`<span class="pill">${I.glass}%${live.spill.water} su</span>`);
    const g = live.ghostLive;
    if (g && !g.lost) p.push(`<span class="pill" style="color:${g.deltaMs < 0 ? C.green : C.red}">${I.ghost}${ghostText(g.deltaMs)}</span>`);
    if (live.fatigue && live.fatigue.level >= 40) p.push(`<span class="pill" style="color:${live.fatigue.level >= 80 ? C.red : C.yellow}"><i class="dot" style="background:currentColor"></i>Yorgunluk %${live.fatigue.level}</span>`);
    if (!live.motion) p.push('<span class="pill muted">Hareket sensörü kapalı</span>');
    $('#h-pills').innerHTML = p.join('');
  }
  drawHomeGauge();
}

const gaugeAnim = { v: 0 };
function drawHomeGauge() {
  const cv = $('#h-gauge'); if (!cv) return;
  const { ctx, w, h } = fit(cv);
  const max = mph() ? 160 : 260;
  dial(ctx, w, h, spd(live.speedMs) / max, live.over ? C.red : S.accent, { max, labelEvery: mph() ? 20 : 40, major: mph() ? 10 : 20 });
}

function tripCard(t) {
  const s = score(t);
  return `<button class="trip" data-trip="${t.id}"><div class="map">${routeSvg(t.points, [], { glow: false, pad: 10 })}</div>
    <div class="grow"><h3>${fmtDate(t.startedAt)}</h3><p>${dist(t.distanceM)} · ${duration(t.durationMs)}${t.copilot?.ghostDeltaMs != null && t.copilot.ghostDeltaMs < 0 ? ' · <span style="color:#3EE0A1">rekor</span>' : ''}</p></div>
    ${ring(s, scoreColor(s), 50)}</button>`;
}

function renderTrips() {
  const el = $('#tab-trips');
  const km = trips.reduce((s, t) => s + t.distanceM, 0);
  const avg = trips.length ? Math.round(trips.reduce((s, t) => s + score(t), 0) / trips.length) : 0;
  el.innerHTML = `<div class="title"><h1>Sürüşler</h1><p>Rota, skor ve Yardımcı Pilot özetleri.</p></div>
    ${trips.length ? `<div class="row" style="padding:0 4px"><span class="muted grow" style="font-size:13px">${trips.length} sürüş · ${dist(km)}</span>
      <span style="font-size:13px;font-weight:600;color:${scoreColor(avg)}">Ortalama skor ${avg}</span></div>${trips.map(tripCard).join('')}`
    : '<div class="card"><p class="empty">Henüz sürüş yok. Gösterge sekmesinden <b>Sürüşü başlat</b>\'a dokun; 300 m\'den uzun sürüşler burada görünür.</p></div>'}`;
  el.querySelectorAll('[data-trip]').forEach((b) => b.addEventListener('click', () => openTrip(b.dataset.trip)));
}

function openTrip(id) {
  const t = trips.find((x) => x.id === id); if (!t) return;
  const s = score(t), c = t.copilot || {};
  const verdict = s >= 85 ? 'Yumuşak ve dikkatli sürüş' : s >= 65 ? 'İyi, ama geliştirilebilir' : 'Sert sürüş';
  const ref = c.ghostRefId ? trips.find((x) => x.id === c.ghostRefId) : null;
  const avgSpeed = t.durationMs > 0 ? t.distanceM / (t.durationMs / 1000) : 0;
  $('#sheet-in').innerHTML = `
    <header><button class="round" id="s-back">${I.back}</button><b class="grow" style="font-size:18px">${fmtDate(t.startedAt)}</b>
      <button class="btn danger sm" id="s-del">Sil</button></header>
    <div class="bigmap">${routeSvg(t.points, t.events || [])}</div>
    <div class="card row"><div>${ring(s, scoreColor(s), 84, 'SKOR')}</div><div class="grow"><b style="font-size:18px">${verdict}</b>
      <div class="note">${t.harshAccel} ani hızlanma · ${t.harshBrake} ani fren${t.overSpeedSec ? `<br>Hız uyarısının üstünde: ${t.overSpeedSec} sn` : ''}</div></div></div>
    <div class="card grid2">
      <div class="stat"><div class="k">Mesafe</div><div class="v num">${dist(t.distanceM)}</div></div>
      <div class="stat"><div class="k">Süre</div><div class="v num">${duration(t.durationMs)}</div></div>
      <div class="stat"><div class="k">Ortalama</div><div class="v num">${spd(avgSpeed)}<small>${spdUnit()}</small></div></div>
      <div class="stat"><div class="k">En yüksek</div><div class="v num">${spd(t.maxSpeedMs)}<small>${spdUnit()}</small></div></div>
    </div>
    <div class="card"><div class="sec label">Yardımcı Pilot</div>
      ${c.ghostDeltaMs != null ? `<div class="ghostres" style="background:linear-gradient(90deg,${alpha(c.ghostDeltaMs < 0 ? C.green : C.red, 0.2)},transparent);color:${c.ghostDeltaMs < 0 ? C.green : C.red}">${I.ghost}
        <div class="grow"><b style="color:var(--text)">${c.ghostDeltaMs < 0 ? 'Yeni rekor!' : 'Rekorun gerisinde'}</b><div class="note">${ref ? 'Rakip: ' + fmtDate(ref.startedAt) : 'Rakip: bu rotadaki en iyi derecen'}</div></div>
        <b class="num" style="font-size:30px">${ghostText(c.ghostDeltaMs)}</b></div>` : ''}
      <div class="grid2" style="margin-top:12px">
        ${c.roadScore >= 0 ? `<div class="tilebox">${ring(c.roadScore, scoreColor(c.roadScore), 58)}<b style="margin-top:6px">Yol kalitesi</b><span class="note">${c.bumps} darbe · ${c.hardBumps} sert</span></div>` : `<div class="tilebox"><b>${c.bumps ?? 0} darbe</b><span class="note">Yol kalitesi için en az 1 dk 20 km/sa üstü gerekir</span></div>`}
        <div class="tilebox"><canvas id="s-glass" style="width:58px;height:58px"></canvas><b style="margin-top:6px">Bardakta %${c.water ?? 100} su</b>
          <span class="note" style="color:${c.spills ? 'var(--muted)' : C.green}">${c.spills ? c.spills + ' kez taştı' : 'Hiç taşmadı'}</span></div>
      </div>
      ${c.fatigueMax || c.warnings ? `<p class="note" style="margin:12px 2px 0">En yüksek yorgunluk: %${c.fatigueMax}${c.warnings ? ' · ' + c.warnings + ' uyarı' : ''}</p>` : ''}
    </div>`;
  $('#sheet').classList.add('on');
  const cv = $('#s-glass');
  requestAnimationFrame(() => { const { ctx, w, h } = fit(cv); glass(ctx, w, h, { level: (c.water ?? 100) / 100, accent: S.accent }); });
  $('#s-back').onclick = closeSheet;
  $('#s-del').onclick = () => { if (confirm('Bu sürüş silinsin mi?')) { trips = trips.filter((x) => x.id !== id); save('trips', trips); closeSheet(); render(true); } };
}
function closeSheet() { $('#sheet').classList.remove('on'); }

function renderRoute() {
  const el = $('#tab-route');
  const fav = [...places.list].sort((a, b) => (b.fav - a.fav) || (b.last || 0) - (a.last || 0));
  const tile = (k, ic, label) => {
    const p = places[k];
    return `<button class="tile" data-slot="${k}"><div class="ic">${ic}</div><div><b>${label}</b><br><span>${p ? esc(p.name) : 'Şu anki konumu kaydet'}</span></div></button>`;
  };
  el.innerHTML = `<div class="title"><h1>Rota</h1><p>Navigasyonların ve park yerin.</p></div>
    <form class="search" id="r-form"><input id="r-q" placeholder="Nereye?" enterkeyhint="go" autocomplete="off"><button class="btn sm" type="submit">${I.go}Git</button></form>
    <div class="tiles">${tile('home', I.home, 'Ev')}${tile('work', I.work, 'İş')}</div>
    ${places.home || places.work ? '<button class="note" id="r-reset" style="align-self:flex-end;margin:-4px 6px 0">Ev / İş konumunu sıfırla</button>' : ''}
    <div class="card"><div class="sec label">Navigasyonlarım</div>
      ${fav.length ? fav.map((p) => `<div class="place"><div class="ic" style="color:${p.fav ? 'var(--accent)' : 'var(--muted)'}">${I.pin}</div>
        <button class="grow" data-go="${p.id}" style="text-align:left;min-width:0"><b>${esc(p.name)}</b><span>${p.n || 1} kez · ${p.last ? fmtDate(p.last) : ''}</span></button>
        <button class="round" data-fav="${p.id}" style="color:${p.fav ? 'var(--accent)' : 'var(--muted)'}">${p.fav ? I.star : I.starO}</button>
        <button class="round" data-del="${p.id}" style="color:var(--muted)">${I.trash}</button></div>`).join('')
      : '<p class="empty">Yukarıdan bir yer ara; Kokpit onu kaydeder ve seçtiğin harita uygulamasında yol tarifini açar.</p>'}</div>
    ${places.stops.length ? `<div class="card"><div class="sec label">Son duraklar</div>${places.stops.map((s, i) => `<div class="place"><div class="ic muted">${I.clock}</div>
      <button class="grow" data-stop="${i}" style="text-align:left"><b>Durak · ${fmtDate(s.at)}</b><span>${s.lat.toFixed(4)}, ${s.lon.toFixed(4)}</span></button>
      <button class="btn ghost sm" data-keep="${i}">Kaydet</button></div>`).join('')}</div>` : ''}
    <div class="card"><div class="sec label">Park yerim</div>
      ${park ? `<div class="row"><div class="tile" style="padding:0;border:0;background:none"><div class="ic">${I.car}</div></div><div class="grow"><b>${fmtDate(park.at)}</b><div class="note">±${Math.round(park.acc)} m doğrulukla kaydedildi</div></div></div>
        <div class="row" style="margin-top:14px"><button class="btn grow" id="p-go">Arabama yürü</button><button class="btn ghost" id="p-clear">Temizle</button></div>`
      : '<p class="note" style="margin:0 0 14px">Park ettiğin yeri kaydet; dönüşte yürüyüş yol tarifiyle arabana götürür.</p><button class="btn" id="p-save" style="width:100%">Park yerimi kaydet</button>'}
    </div>`;
  $('#r-form').onsubmit = (e) => {
    e.preventDefault();
    const q = $('#r-q').value.trim(); if (!q) return;
    let p = places.list.find((x) => x.q.toLocaleLowerCase('tr') === q.toLocaleLowerCase('tr'));
    if (!p) { p = { id: uid(), name: q, q, fav: false, n: 0, last: 0 }; places.list.unshift(p); places.list = places.list.slice(0, 80); }
    save('places', places); go(p);
  };
  el.querySelectorAll('[data-slot]').forEach((b) => b.addEventListener('click', async () => {
    const k = b.dataset.slot, p = places[k];
    if (p) return go(p);
    try {
      toast('Konum alınıyor…');
      const c = await here();
      places[k] = { name: `${c.latitude.toFixed(4)}, ${c.longitude.toFixed(4)} · ${hm(new Date())} kaydı`, lat: c.latitude, lon: c.longitude };
      save('places', places); toast(`${k === 'home' ? 'Ev' : 'İş'} kaydedildi`); renderRoute();
    } catch { toast('Konum alınamadı'); }
  }));
  $('#r-reset')?.addEventListener('click', () => {
    if (!confirm('Ev ve İş konumları sıfırlansın mı? Dokununca yeniden kaydedebilirsin.')) return;
    places.home = null; places.work = null; save('places', places); renderRoute();
  });
  el.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => go(places.list.find((x) => x.id === b.dataset.go))));
  el.querySelectorAll('[data-fav]').forEach((b) => b.addEventListener('click', () => { places.list = places.list.map((x) => (x.id === b.dataset.fav ? { ...x, fav: !x.fav } : x)); save('places', places); renderRoute(); }));
  el.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => { places.list = places.list.filter((x) => x.id !== b.dataset.del); save('places', places); renderRoute(); }));
  el.querySelectorAll('[data-stop]').forEach((b) => b.addEventListener('click', () => go(places.stops[+b.dataset.stop])));
  el.querySelectorAll('[data-keep]').forEach((b) => b.addEventListener('click', () => {
    const s = places.stops[+b.dataset.keep], name = prompt('Bu yere bir ad ver', '');
    if (!name) return;
    places.list.unshift({ id: uid(), name, q: name, lat: s.lat, lon: s.lon, fav: true, n: 0, last: Date.now() });
    save('places', places); renderRoute();
  }));
  $('#p-save')?.addEventListener('click', async () => {
    try { toast('Konum alınıyor…'); const c = await here(); park = { lat: c.latitude, lon: c.longitude, acc: c.accuracy, at: Date.now() }; save('park', park); renderRoute(); }
    catch { toast('Konum alınamadı'); }
  });
  $('#p-go')?.addEventListener('click', () => go(park, true));
  $('#p-clear')?.addEventListener('click', () => { park = null; save('park', park); renderRoute(); });
}

function renderSettings() {
  const el = $('#tab-settings');
  const chips = (key, opts) => `<div class="chips">${opts.map(([v, l]) => `<button class="chip ${S[key] === v ? 'on' : ''}" data-k="${key}" data-v="${v}">${l}</button>`).join('')}</div>`;
  const tg = (key, ic, t, d) => `<div class="toggle"><div class="ic">${ic}</div><div class="grow"><b>${t}</b><span>${d}</span></div><button class="sw ${S[key] ? 'on' : ''}" data-sw="${key}" aria-label="${t}"></button></div>`;
  const known = road.filter(trusted).length;
  el.innerHTML = `<div class="title"><h1>Ayarlar</h1><p>Görünüm, uyarılar ve veriler.</p></div>
    <div class="card"><div class="sec label">Yardımcı Pilot</div>
      ${tg('ghost', I.ghost, 'Hayalet yarış', 'Aynı rotada en iyi derecenle canlı yarış: önde misin, geride mi?')}
      ${tg('bumps', I.bump, 'Yol hafızası', 'Sarsıldığın çukurları hatırlar; bir dahaki geçişte ~10 sn önceden ekranda uyarır.')}
      ${tg('fatigue', I.moon, 'Yorgunluk bekçisi', 'Sürüş süresi, saat ve direksiyon hareketlerinden yorgunluğu tahmin eder, mola önerir.')}
      <div class="row" style="margin-top:6px"><span class="note grow">${known ? `Yol hafızasında ${known} çukur` : 'Yol hafızası boş: sarsıntılı bir yoldan geçince burada birikir'}</span>
        ${road.length ? '<button class="btn ghost sm" id="st-road">Temizle</button>' : ''}</div>
    </div>
    <div class="card"><div class="sec label">Renk</div><div class="swatches">${ACCENTS.map((a) => `<button class="swatch ${S.accent === a ? 'on' : ''}" style="background:${a}" data-acc="${a}"></button>`).join('')}</div></div>
    <div class="card"><div class="sec label">Hız uyarısı</div>${chips('speedAlert', [[0, 'Kapalı'], [50, '50'], [70, '70'], [90, '90'], [110, '110'], [120, '120'], [130, '130'], [150, '150']])}
      <p class="note" style="margin:12px 2px 0">Seçtiğin hız aşılınca gösterge kırmızıya döner; aşım süresi sürüş skoruna yansır.</p></div>
    <div class="card"><div class="sec label">Sürüş Modu sağ gösterge</div>${chips('right', [['glass', 'Su bardağı'], ['g', 'G-kuvvet']])}</div>
    <div class="card"><div class="sec label">Harita uygulaması</div>${chips('maps', [['apple', 'Apple Haritalar'], ['google', 'Google Haritalar'], ['yandex', 'Yandex'], ['waze', 'Waze']])}</div>
    <div class="card"><div class="sec label">Birim</div>${chips('unit', [['kmh', 'km/sa'], ['mph', 'mph']])}</div>
    <div class="card"><div class="sec label">Veriler</div>
      <p class="note" style="margin:0 0 14px">${trips.length} sürüş, ${places.list.length} yer ve yol hafızası yalnızca bu iPhone'da saklanıyor. Yedek dosyasını indirip başka bir cihaza yükleyebilirsin.</p>
      <div class="row"><button class="btn ghost grow" id="st-exp">Yedek indir</button><label class="btn ghost grow">Yedek yükle<input type="file" accept="application/json" id="st-imp" hidden></label></div>
      <div class="row" style="margin-top:10px"><button class="btn danger grow" id="st-wipe">Tüm verileri sil</button><a class="btn ghost grow" href="./cikis" style="text-decoration:none">Çıkış yap</a></div>
    </div>
    <p class="note" style="text-align:center;margin:4px 0">Kokpit Web 3.0 · yalnızca sana özel</p>`;
  el.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => {
    const v = b.dataset.v; S[b.dataset.k] = /^\d+$/.test(v) ? +v : v; saveS(); renderSettings();
  }));
  el.querySelectorAll('[data-sw]').forEach((b) => b.addEventListener('click', () => { S[b.dataset.sw] = !S[b.dataset.sw]; saveS(); renderSettings(); }));
  el.querySelectorAll('[data-acc]').forEach((b) => b.addEventListener('click', () => { S.accent = b.dataset.acc; saveS(); renderSettings(); }));
  $('#st-road')?.addEventListener('click', () => { if (confirm('Yol hafızası silinsin mi?')) { road = []; save('road', road); renderSettings(); } });
  $('#st-exp').onclick = () => {
    const blob = new Blob([JSON.stringify({ v: 1, settings: S, trips, road, places, park }, null, 0)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `kokpit-yedek-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  $('#st-imp').onchange = async (e) => {
    try {
      const d = JSON.parse(await e.target.files[0].text());
      if (d.v !== 1) throw 0;
      const ids = new Set(trips.map((t) => t.id));
      trips = [...trips, ...(d.trips || []).filter((t) => !ids.has(t.id))].sort((a, b) => b.startedAt - a.startedAt).slice(0, 80);
      road = d.road?.length > road.length ? d.road : road;
      places = Object.assign(places, d.places || {}); park = d.park ?? park;
      save('trips', trips); save('road', road); save('places', places); save('park', park);
      toast('Yedek yüklendi'); renderSettings();
    } catch { toast('Bu dosya bir Kokpit yedeği değil'); }
  };
  $('#st-wipe').onclick = () => {
    if (!confirm('Tüm sürüşler, yerler ve yol hafızası silinsin mi? Bu geri alınamaz.')) return;
    trips = []; road = []; places = { home: null, work: null, list: [], stops: [] }; park = null;
    ['trips', 'road', 'places', 'park'].forEach((k) => localStorage.removeItem(KEY + k));
    toast('Veriler silindi'); renderSettings();
  };
}

// ───────────────────────── Sürüş Modu ─────────────────────────
let driveOpen = false, raf = 0, phase = 0, lastFrame = 0;
const anim = { v: 0, tilt: 0, surge: 0, level: 1 };
function openDrive() {
  if (!live.active) startTrip();
  driveOpen = true;
  $('#drive').classList.add('on');
  document.documentElement.style.overflow = 'hidden';
  document.documentElement.requestFullscreen?.()?.catch?.(() => {}); // iPhone desteklemez
  updateDriveChrome();
  cancelAnimationFrame(raf); lastFrame = 0; raf = requestAnimationFrame(frame);
}
function closeDrive() {
  driveOpen = false;
  $('#drive').classList.remove('on', 'hud');
  document.documentElement.style.overflow = '';
  cancelAnimationFrame(raf);
  if (document.fullscreenElement) document.exitFullscreen?.();
  render(true);
}
$('#d-close').onclick = closeDrive;
$('#d-hud').onclick = () => { $('#drive').classList.toggle('hud'); updateDriveChrome(); };
$('#d-right').onclick = () => { S.right = S.right === 'glass' ? 'g' : 'glass'; saveS(); updateDriveChrome(); };
function updateDriveChrome() {
  $('#d-right').textContent = S.right === 'glass' ? 'Sağ: bardak' : 'Sağ: G-kuvvet';
  $('#d-hud').classList.toggle('on', $('#drive').classList.contains('hud'));
  $('#d-unit').textContent = spdUnit();
}

function frame(ts) {
  const dt = lastFrame ? Math.min(0.1, (ts - lastFrame) / 1000) : 0.016;
  lastFrame = ts; phase += dt * 3.2;
  const target = spd(live.speedMs);
  anim.v += (target - anim.v) * Math.min(1, dt * 6);
  // Yaylanan bardak: tilt ve dalga sönümlü takip
  anim.tilt += (Math.max(-0.9, Math.min(0.9, live.g.lat * 1.6)) - anim.tilt) * Math.min(1, dt * 4);
  anim.surge += (Math.min(0.6, Math.abs(live.g.lon)) - anim.surge) * Math.min(1, dt * 3);
  anim.level += (((live.spill?.water ?? 100) / 100) - anim.level) * Math.min(1, dt * 1.5);
  live.trail.push([live.g.lat, live.g.lon]); if (live.trail.length > 90) live.trail.shift();

  const d = $('#drive');
  d.classList.toggle('over', live.over);
  const max = mph() ? 160 : 260;
  if (!d.classList.contains('hud')) {
    const gc = fit($('#d-gauge'));
    dial(gc.ctx, gc.w, gc.h, anim.v / max, live.over ? C.red : S.accent, { max, labelEvery: mph() ? 20 : 40, major: mph() ? 10 : 20 });
    const sp = $('#d-speed'); sp.textContent = Math.round(anim.v);
    sp.style.fontSize = Math.round(gc.w * 0.21) + 'px';
    $('#d-alert').textContent = S.speedAlert ? `⚠ ${S.speedAlert}` : '';
    const rc = fit($('#d-glass'));
    if (S.right === 'glass') {
      glass(rc.ctx, rc.w, rc.h, { tilt: anim.tilt, surge: anim.surge, level: anim.level, phase, spilling: live.spilling, accent: S.accent });
      const sp2 = live.spill?.spills ?? 0;
      $('#d-cap').innerHTML = `<b>Bardakta %${live.spill?.water ?? 100} su</b><span style="color:${sp2 ? C.muted : C.green}">${sp2 ? sp2 + ' kez taştı' : 'Hiç taşmadı'}</span>`;
    } else {
      gmeter(rc.ctx, rc.w, rc.h, live.g.lat, live.g.lon, live.trail, S.accent);
      $('#d-cap').innerHTML = `<b>${Math.hypot(live.g.lat, live.g.lon).toFixed(2).replace('.', ',')} g</b><span class="muted">G-kuvvet</span>`;
    }
    if (Math.floor(ts / 500) !== Math.floor((ts - dt * 1000) / 500)) renderMid();
  } else {
    $('#h-speed').textContent = Math.round(anim.v);
    const g = live.ghostLive;
    $('#h-row').innerHTML = `<span>${hm(new Date())}</span>${g && !g.lost ? `<span style="color:${g.deltaMs < 0 ? C.green : C.red}">${ghostText(g.deltaMs)}</span>` : ''}`;
  }
  raf = requestAnimationFrame(frame);
}

function renderMid() {
  const g = live.ghostLive, f = live.fatigue?.level ?? 0;
  const gcol = !g || g.lost ? C.muted : g.deltaMs < 0 ? C.green : C.red;
  $('#d-mid').innerHTML = `
    <div><div class="num dclock">${hm(new Date())}</div>
      <div class="muted dsub">${live.hasBearing ? compass(live.bearing) + ' · ' + Math.round(live.bearing) + '°' : live.geoErr || 'GPS bekleniyor…'}</div></div>
    <div class="metric"><div class="k">MESAFE</div><div class="v num">${dist(live.distanceM)}</div></div>
    <div class="metric opt"><div class="k">SÜRE</div><div class="v num">${duration(live.active ? elapsed() : 0)}</div></div>
    ${g ? `<div class="metric ghostb"><div class="k" style="color:${gcol}">${I.ghost.replace('class="icon"', 'class="icon" style="width:14px;height:14px"')}HAYALET</div>
        <div class="v num" style="color:${gcol}">${g.lost ? 'Rotadan çıktın' : ghostText(g.deltaMs)}</div>
        <div class="bar2"><i style="width:${Math.round(g.progress * 100)}%;background:${gcol}"></i></div></div>`
      : `<div class="metric"><div class="k">EN YÜKSEK</div><div class="v num">${spd(live.maxSpeedMs)} ${spdUnit()}</div></div>`}
    ${f >= 40 ? `<div class="fpill" style="background:${alpha(f >= 80 ? C.red : C.yellow, 0.14)};color:${f >= 80 ? C.red : C.yellow}"><i style="background:currentColor"></i>Yorgunluk %${f}<span class="fm"> · ${live.fatigue.drivingMinutes} dk</span></div>` : ''}`;
}

// Saat ve süre her saniye tazelenir
setInterval(() => { if (tab === 'home' && !driveOpen) renderHome(false); }, 1000);
addEventListener('resize', () => { if (tab === 'home') drawHomeGauge(); });

// Çevrimdışı açılış
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});

// Ekran görüntüsü ve test için: ?demo=1 örnek verilerle doldurur (gerçek veriye dokunmaz)
if (DEMO) import('./demo.js').then((m) => m.default({ live, trips: (v) => (trips = v), road: (v) => (road = v), places: (v) => (places = v), park: (v) => (park = v), render, openDrive, openTrip, warn, setTab: (t) => { tab = t; render(true); }, S, FatigueMonitor, SpillMeter, BumpDetector }));
else render(true);
