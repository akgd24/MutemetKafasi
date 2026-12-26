// Kokpit Web çizimleri: Android Gauges.kt / CopilotUi.kt ile aynı görünüm.

export const C = {
  track: '#1A1E26', tick: '#3A4150', tickBright: '#9AA3B2', text: '#F2F4F7', muted: '#8A93A3',
  red: '#FF4D57', green: '#3EE0A1', yellow: '#FFD34D', bump: '#B98CFF', waterTop: '#8FD8FF', waterDeep: '#1C6FD1',
};

export function alpha(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/** Tuvali ekran yoğunluğuna göre boyutlar; çizim mantıksal piksellerle yapılır. */
export function fit(canvas) {
  const r = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
  if (canvas.width !== w * dpr || canvas.height !== h * dpr) { canvas.width = w * dpr; canvas.height = h * dpr; }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}

const START = 135, SWEEP = 270;
const rad = (d) => (d * Math.PI) / 180;

/** Kadran: iz, parlayan dolum yayı, çentikler, sayılar ve uçtaki ibre. */
export function dial(ctx, w, h, fraction, accent, { max = 260, major = 20, minorPerMajor = 2, labelEvery = 40 } = {}) {
  const s = Math.min(w, h), stroke = s * 0.034, r = s / 2 - stroke * 1.6;
  const cx = w / 2, cy = h / 2;
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 1.15);
  glow.addColorStop(0, alpha(accent, 0.1)); glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, r * 1.15, 0, Math.PI * 2); ctx.fill();

  ctx.lineCap = 'round';
  ctx.strokeStyle = C.track; ctx.lineWidth = stroke;
  ctx.beginPath(); ctx.arc(cx, cy, r, rad(START), rad(START + SWEEP)); ctx.stroke();

  const f = Math.min(1, Math.max(0, fraction));
  if (f > 0.002) {
    const end = rad(START + SWEEP * f);
    for (const [wd, a] of [[3.2, 0.1], [1.9, 0.18]]) {
      ctx.strokeStyle = alpha(accent, a); ctx.lineWidth = stroke * wd;
      ctx.beginPath(); ctx.arc(cx, cy, r, rad(START), end); ctx.stroke();
    }
    const g = ctx.createConicGradient ? ctx.createConicGradient(rad(START), cx, cy) : null;
    if (g) { g.addColorStop(0, alpha(accent, 0.15)); g.addColorStop(Math.min(1, (SWEEP * f) / 360), accent); g.addColorStop(1, accent); }
    ctx.strokeStyle = g || accent; ctx.lineWidth = stroke;
    ctx.beginPath(); ctx.arc(cx, cy, r, rad(START), end); ctx.stroke();
  }

  const minor = major / minorPerMajor, count = Math.round(max / minor);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `500 ${s * 0.055}px -apple-system, "SF Pro Text", system-ui, sans-serif`;
  for (let i = 0; i <= count; i++) {
    const v = i * minor, isMajor = i % minorPerMajor === 0;
    const a = rad(START + (SWEEP * v) / max);
    const r1 = r - stroke * 1.4, r2 = r1 - (isMajor ? s * 0.05 : s * 0.022);
    const lit = v / max <= f;
    ctx.strokeStyle = lit ? accent : isMajor ? C.tickBright : C.tick;
    ctx.lineWidth = isMajor ? s * 0.008 : s * 0.004;
    ctx.beginPath(); ctx.moveTo(cx + r1 * Math.cos(a), cy + r1 * Math.sin(a)); ctx.lineTo(cx + r2 * Math.cos(a), cy + r2 * Math.sin(a)); ctx.stroke();
    if (isMajor && v % labelEvery < 0.01) {
      const rt = r2 - s * 0.055;
      ctx.fillStyle = lit ? C.text : C.muted;
      ctx.fillText(String(Math.round(v)), cx + rt * Math.cos(a), cy + rt * Math.sin(a));
    }
  }
  const a = rad(START + SWEEP * f);
  const p1 = [cx + (r + stroke * 1.1) * Math.cos(a), cy + (r + stroke * 1.1) * Math.sin(a)];
  const p2 = [cx + (r - stroke * 2.6) * Math.cos(a), cy + (r - stroke * 2.6) * Math.sin(a)];
  ctx.strokeStyle = alpha(accent, 0.25); ctx.lineWidth = stroke * 1.6;
  ctx.beginPath(); ctx.moveTo(...p1); ctx.lineTo(...p2); ctx.stroke();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = stroke * 0.42;
  ctx.beginPath(); ctx.moveTo(...p1); ctx.lineTo(...p2); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p1[0], p1[1], stroke * 0.38, 0, Math.PI * 2); ctx.fill();
}

/** Torpidodaki bardak su: tilt yanal ivmeyle yatar, surge dalga boyunu büyütür. */
export function glass(ctx, w, h, { tilt = 0, surge = 0, level = 1, phase = 0, spilling = false, accent = '#FFB547' }) {
  const gw = Math.min(w, h * 0.78), ox = (w - gw) / 2;
  const top = h * 0.06, bottom = h * 0.96, tw = gw * 0.86, bw = gw * 0.62, cx = ox + gw / 2;
  const path = new Path2D();
  path.moveTo(cx - tw / 2, top); path.lineTo(cx + tw / 2, top); path.lineTo(cx + bw / 2, bottom); path.lineTo(cx - bw / 2, bottom); path.closePath();

  const fillTop = bottom - (bottom - top) * 0.88 * level;
  const amp = h * (0.012 + surge * 0.06);
  const water = new Path2D();
  const left = cx - tw / 2 - 4, right = cx + tw / 2 + 4, steps = 24;
  water.moveTo(left, bottom + 4);
  for (let i = 0; i <= steps; i++) {
    const x = left + ((right - left) * i) / steps, rel = (x - cx) / (tw / 2);
    water.lineTo(x, fillTop + rel * tilt * h * 0.16 + Math.sin(phase + rel * Math.PI * 1.4) * amp);
  }
  water.lineTo(right, bottom + 4); water.closePath();

  ctx.save(); ctx.clip(path);
  const g = ctx.createLinearGradient(0, fillTop, 0, bottom);
  g.addColorStop(0, C.waterTop); g.addColorStop(1, alpha(C.waterDeep, 0.55));
  ctx.fillStyle = g; ctx.fill(water);
  ctx.fillStyle = alpha(accent, 0.1); ctx.fill(water);
  ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.lineWidth = gw * 0.05; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - tw * 0.32, top + 10); ctx.lineTo(cx - bw * 0.3, bottom - 10); ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = gw * 0.025; ctx.lineJoin = 'round';
  ctx.stroke(path);
  if (spilling) {
    const side = tilt >= 0 ? 1 : -1;
    ctx.fillStyle = C.waterTop;
    for (let k = 0; k < 3; k++) {
      const f = (phase * 0.9 + k * 0.33) % 1;
      ctx.beginPath(); ctx.arc(cx + side * (tw / 2 + f * gw * 0.12), top + f * f * h * 0.5, gw * 0.03, 0, Math.PI * 2); ctx.fill();
    }
  }
}

/** G-kuvvet halkası: 0,5 g ve 1 g çemberleri, son izler ve anlık nokta. */
export function gmeter(ctx, w, h, lat, lon, trail, accent) {
  const s = Math.min(w, h), cx = w / 2, cy = h / 2, r = s * 0.44;
  ctx.strokeStyle = C.track; ctx.lineWidth = 2;
  for (const k of [0.5, 1]) { ctx.beginPath(); ctx.arc(cx, cy, r * k, 0, Math.PI * 2); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke();
  ctx.fillStyle = C.muted; ctx.font = `500 ${s * 0.05}px system-ui`; ctx.textAlign = 'left';
  ctx.fillText('0,5 g', cx + r * 0.5 + 4, cy - 6); ctx.fillText('1 g', cx + r + 4 - s * 0.08, cy - 6);
  trail.forEach(([x, y], i) => {
    ctx.fillStyle = alpha(accent, (0.35 * i) / trail.length);
    ctx.beginPath(); ctx.arc(cx + x * r, cy - y * r, s * 0.018, 0, Math.PI * 2); ctx.fill();
  });
  ctx.fillStyle = alpha(accent, 0.25); ctx.beginPath(); ctx.arc(cx + lat * r, cy - lon * r, s * 0.07, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(cx + lat * r, cy - lon * r, s * 0.035, 0, Math.PI * 2); ctx.fill();
}

/** Harita olmadan rota çizimi (SVG): eşit-açılı izdüşüm, hıza göre renk, olay işaretleri. */
export function routeSvg(points, events = [], { glow = true, pad = 14 } = {}) {
  const W = 400, H = 300;
  if (!points || points.length < 2) return `<svg viewBox="0 0 ${W} ${H}" class="route"></svg>`;
  const lat0 = points.reduce((s, p) => s + p.lat, 0) / points.length;
  const k = Math.cos((lat0 * Math.PI) / 180);
  const xs = points.map((p) => p.lon * k), ys = points.map((p) => -p.lat);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const sc = Math.min((W - pad * 2) / Math.max(maxX - minX, 1e-9), (H - pad * 2) / Math.max(maxY - minY, 1e-9));
  const ox = (W - (maxX - minX) * sc) / 2, oy = (H - (maxY - minY) * sc) / 2;
  const P = (lat, lon) => [ox + (lon * k - minX) * sc, oy + (-lat - minY) * sc];
  const vmax = Math.max(8, ...points.map((p) => p.v || 0));
  const color = (v) => {
    const t = Math.min(1, (v || 0) / vmax);
    const stops = [[62, 224, 161], [255, 211, 77], [255, 77, 87]];
    const [a, b, f] = t < 0.5 ? [stops[0], stops[1], t * 2] : [stops[1], stops[2], (t - 0.5) * 2];
    return `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * f)).join(',')})`;
  };
  const pts = points.map((p) => P(p.lat, p.lon));
  const d = 'M' + pts.map((p) => p.map((n) => n.toFixed(1)).join(',')).join('L');
  let segs = '';
  for (let i = 1; i < pts.length; i++) {
    segs += `<line x1="${pts[i - 1][0].toFixed(1)}" y1="${pts[i - 1][1].toFixed(1)}" x2="${pts[i][0].toFixed(1)}" y2="${pts[i][1].toFixed(1)}" stroke="${color(points[i].v)}"/>`;
  }
  const marks = events.map((e) => {
    const [x, y] = P(e.lat, e.lon), c = e.type === 'bump' ? C.bump : C.red;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="11" fill="${c}" opacity=".22"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${c}" stroke="#0A0C10" stroke-width="2"/>`;
  }).join('');
  const [sx, sy] = pts[0], [ex, ey] = pts[pts.length - 1];
  return `<svg viewBox="0 0 ${W} ${H}" class="route" preserveAspectRatio="xMidYMid meet">
${glow ? `<path d="${d}" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
<g stroke-width="${glow ? 5 : 4}" stroke-linecap="round">${segs}</g>${marks}
<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="6" fill="${C.green}" stroke="#0A0C10" stroke-width="2.5"/>
<circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="6" fill="#fff" stroke="#0A0C10" stroke-width="2.5"/></svg>`;
}

/** Puan halkası (SVG). */
export function ring(value, color, size = 58, label = '') {
  const r = size / 2 - 5, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, value / 100));
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" class="ring">
<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#262B35" stroke-width="6"/>
<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round"
 stroke-dasharray="${(c * f).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
<text x="50%" y="${label ? '46%' : '50%'}" dominant-baseline="central" text-anchor="middle" fill="#F2F4F7" font-size="${size * 0.32}" font-weight="700">${Math.round(value)}</text>
${label ? `<text x="50%" y="70%" text-anchor="middle" fill="#8A93A3" font-size="${size * 0.12}" letter-spacing="1">${label}</text>` : ''}</svg>`;
}
