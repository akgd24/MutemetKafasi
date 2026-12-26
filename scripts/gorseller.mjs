// Yazı içi açıklayıcı görselleri (SVG) üretir: node scripts/gorseller.mjs
// Çıktı: public/images/gorseller/*.svg — rakamlar ilgili yazıların kendisinden alınmıştır.
import fs from 'node:fs';

const OUT = 'public/images/gorseller';
const C = { navy: '#0f2744', ink: '#1f2328', muted: '#5f6672', line: '#e6e2da', soft: '#f6f4ef', card: '#ffffff', orange: '#c2410c', orangeSoft: '#fdeee6', amber: '#a16207', amberSoft: '#fbf3e0' };
const FONT = "Inter, 'Segoe UI', system-ui, -apple-system, Arial, sans-serif";
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const t = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size ?? 14}" font-weight="${o.w ?? 400}" fill="${o.fill ?? C.ink}"${o.anchor ? ` text-anchor="${o.anchor}"` : ''}>${esc(s)}</text>`;
const svg = (w, h, title, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="${FONT}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title><rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="14" fill="${C.card}" stroke="${C.line}"/>${body}</svg>\n`;
const num = (x, y, n, fill = C.orange) => `<circle cx="${x}" cy="${y}" r="13" fill="${fill}"/>${t(x, y + 5, n, { size: 14, w: 700, fill: '#fff', anchor: 'middle' })}`;
const bar = (x, y, w, h = 8, fill = C.line) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill}"/>`;
const tl = (n) => n.toLocaleString('tr-TR') + ' TL';

// 1) Bordronun anatomisi — maas-bordrosu-nasil-okunur
function bordro() {
  const W = 760, H = 520;
  let b = t(32, 44, 'Bir memur bordrosunun bölümleri', { size: 19, w: 700 }) + t(32, 68, 'Şematik örnek: kalem adları ve sırası kurumdan kuruma değişebilir.', { size: 13, fill: C.muted });
  const X = 32, Y = 92, PW = 440;
  b += `<rect x="${X}" y="${Y}" width="${PW}" height="396" rx="10" fill="${C.soft}" stroke="${C.line}"/>`;
  // 1 kimlik
  b += `<rect x="${X + 14}" y="${Y + 14}" width="${PW - 28}" height="74" rx="8" fill="#fff" stroke="${C.line}"/>`;
  b += t(X + 28, Y + 38, 'Ad soyad · Unvan', { size: 13, w: 600 }) + t(X + 28, Y + 58, 'Kazanılmış hak: 8/3 · Emeklilik: 8/3', { size: 12, fill: C.muted }) + t(X + 28, Y + 76, 'Medeni durum · Çocuk · Kümülatif matrah', { size: 12, fill: C.muted });
  // 2 ödemeler / 3 kesintiler
  const colY = Y + 102, colH = 214, cw = (PW - 42) / 2;
  const items2 = ['Gösterge aylığı', 'Taban aylık', 'Kıdem aylığı', 'Ek gösterge', 'Yan ödeme · Ö.H. tazm.', 'Ek ödeme', 'Aile yardımı', 'Diğer tazminatlar'];
  const items3 = ['Emekli keseneği / SGK', 'Genel sağlık sigortası', 'Gelir vergisi', 'Damga vergisi', 'GV / DV istisnası', 'Sendika aidatı', 'BES · icra · borç'];
  [[X + 14, 'Ödemeler', items2], [X + 28 + cw, 'Kesintiler', items3]].forEach(([cx, head, items]) => {
    b += `<rect x="${cx}" y="${colY}" width="${cw}" height="${colH}" rx="8" fill="#fff" stroke="${C.line}"/>`;
    b += t(cx + 14, colY + 24, head, { size: 13, w: 700 });
    items.forEach((s, i) => { b += t(cx + 14, colY + 50 + i * 21, s, { size: 11.5, fill: C.muted }); b += bar(cx + cw - 46, colY + 42 + i * 21, 32, 7); });
  });
  // 4 net
  const nY = colY + colH + 14;
  b += `<rect x="${X + 14}" y="${nY}" width="${PW - 28}" height="52" rx="8" fill="${C.navy}"/>`;
  b += t(X + 30, nY + 32, 'Net ödenen = Brüt ödemeler − Toplam kesintiler', { size: 13.5, w: 700, fill: '#fff' });
  // numaralar
  b += num(X + PW - 6, Y + 18, 1) + num(X + 14 + cw - 2, colY + 4, 2) + num(X + PW - 6, colY + 4, 3) + num(X + PW - 6, nY + 4, 4);
  // açıklamalar
  const notes = [
    ['Kimlik ve kadro', 'Derece/kademe, medeni durum ve çocuk sayısı aşağıdaki bütün hesabı belirler. Hata varsa önce burada aranır.'],
    ['Ödemeler', 'Çoğu kalem gösterge × katsayı ile hesaplanır. Toplamı brüt maaştır.'],
    ['Kesintiler', 'Sosyal güvenlik, vergiler ve kişisel kesintiler. İstisna satırı vergiyi azaltır.'],
    ['Net ödenen', 'Değiştiyse sırayla bakın: ödemeler mi, vergi dilimi mi, yeni bir kesinti mi?'],
  ];
  const NX = 500;
  notes.forEach(([h, d], i) => {
    const y = Y + 8 + i * 100;
    b += num(NX + 13, y + 12, i + 1) + t(NX + 36, y + 17, h, { size: 14.5, w: 700 });
    const words = d.split(' '); let line = '', ly = y + 40;
    for (const w of words) { if ((line + ' ' + w).length > 30) { b += t(NX + 36, ly, line.trim(), { size: 12.5, fill: C.muted }); line = w; ly += 18; } else line += ' ' + w; }
    b += t(NX + 36, ly, line.trim(), { size: 12.5, fill: C.muted });
  });
  return svg(W, H, 'Memur maaş bordrosunun dört bölümü: kimlik ve kadro bilgileri, ödemeler, kesintiler ve net ödenen', b);
}

// 2) Kalemler ve katsayılar — memur-maasi-nasil-hesaplanir (Temmuz–Aralık 2026 katsayıları)
function katsayi() {
  const W = 760, H = 420;
  let b = t(32, 44, 'Hangi kalem hangi katsayıyla çarpılır?', { size: 19, w: 700 }) + t(32, 68, 'Temmuz–Aralık 2026 katsayıları. Zamda bu üç katsayı birlikte artar (Temmuz 2026: %13,52).', { size: 13, fill: C.muted });
  const groups = [
    { k: 'Aylık katsayı', v: '1,575512', items: ['Gösterge aylığı', 'Ek gösterge aylığı', 'Kıdem aylığı', 'Özel hizmet tazminatı', 'Ek ödeme'] },
    { k: 'Taban aylık katsayısı', v: '25,794915', items: ['Taban aylık', '~1.000 × katsayı,', '~herkese aynı tutar'] },
    { k: 'Yan ödeme katsayısı', v: '0,499649', items: ['Yan ödeme', '~iş güçlüğü, iş riski,', '~temininde güçlük ve', '~mali sorumluluk zamları'] },
  ];
  const gw = 218, gap = 21, y0 = 96;
  groups.forEach((g, i) => {
    const x = 32 + i * (gw + gap);
    b += `<rect x="${x}" y="${y0}" width="${gw}" height="92" rx="10" fill="${C.navy}"/>`;
    b += t(x + 18, y0 + 32, g.k, { size: 13.5, w: 600, fill: '#c3cfdf' }) + t(x + 18, y0 + 70, g.v, { size: 28, w: 800, fill: '#fff' });
    b += `<path d="M${x + gw / 2} ${y0 + 92} v22" stroke="${C.orange}" stroke-width="2"/><path d="M${x + gw / 2 - 6} ${y0 + 108} l6 8 6-8" fill="none" stroke="${C.orange}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    b += `<rect x="${x}" y="${y0 + 120}" width="${gw}" height="148" rx="10" fill="${C.orangeSoft}"/>`;
    g.items.forEach((s, j) => {
      const note = s.startsWith('~');
      b += t(x + 18, y0 + 148 + j * 24, note ? s.slice(1) : '• ' + s, { size: 13.5, w: note ? 400 : 600, fill: note ? C.muted : C.ink });
    });
  });
  b += t(32, H - 22, 'Tutar = gösterge (veya puan) × katsayı. Aile yardımı ve bazı tazminatlar kendi kurallarıyla hesaplanır.', { size: 12.5, fill: C.muted });
  return svg(W, H, 'Memur maaş kalemlerinin çarpıldığı üç katsayı: aylık katsayı 1,575512; taban aylık katsayısı 25,794915; yan ödeme katsayısı 0,499649 (Temmuz–Aralık 2026)', b);
}

// 3) Dilim geçişi — yil-sonunda-maas-neden-dusuyor (yazıdaki hayalî örnek: aylık matrah 30.000 TL)
function dilim() {
  const W = 760, H = 430;
  const aylar = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  const oran = (i) => (i < 5 ? 15 : i < 10 ? 20 : 27);
  const renk = { 15: '#fdba74', 20: '#f97316', 27: '#c2410c' };
  const vergi = aylar.map((_, i) => 30000 * oran(i) / 100);
  let b = t(32, 44, 'Brüt aynı, vergi artıyor: ay ay gelir vergisi', { size: 19, w: 700 }) + t(32, 68, 'Yazıdaki hayalî örnek: her ay 30.000 TL matrah; dilim sınırları 150.000 ve 300.000 TL.', { size: 13, fill: C.muted });
  // lejant
  let lx = 32;
  [15, 20, 27].forEach((o) => { b += `<rect x="${lx}" y="86" width="12" height="12" rx="3" fill="${renk[o]}"/>` + t(lx + 18, 97, `%${o} dilimi`, { size: 12.5 }); lx += 104; });
  const L = 70, R = W - 32, T = 136, B = H - 64, max = 10000;
  const y = (v) => B - (v / max) * (B - T);
  [0, 2500, 5000, 7500, 10000].forEach((v) => { b += `<line x1="${L}" x2="${R}" y1="${y(v) + .5}" y2="${y(v) + .5}" stroke="${v ? C.line : '#c9c4ba'}"/>` + t(L - 8, y(v) + 4, v ? v.toLocaleString('tr-TR') : '0', { size: 11.5, fill: C.muted, anchor: 'end' }); });
  const slot = (R - L) / 12, bw = 24;
  vergi.forEach((v, i) => {
    const cx = L + slot * i + slot / 2, x = cx - bw / 2, top = y(v), r = 4;
    b += `<g><title>${aylar[i]}: kümülatif ${tl(30000 * (i + 1))}, vergi ${tl(v)} (%${oran(i)})</title><path d="M${x},${B} V${top + r} Q${x},${top} ${x + r},${top} H${x + bw - r} Q${x + bw},${top} ${x + bw},${top + r} V${B} Z" fill="${renk[oran(i)]}"/></g>`;
    b += t(cx, B + 20, aylar[i], { size: 12, fill: C.muted, anchor: 'middle' });
    if (i === 0 || i === 5 || i === 10) b += t(cx, top - 8, tl(v), { size: 12.5, w: 700, anchor: 'middle' });
  });
  // dilim sınırları
  [[5, '150.000 TL'], [10, '300.000 TL']].forEach(([i, s]) => { const x = L + slot * i; b += `<line x1="${x}" x2="${x}" y1="${T - 24}" y2="${B}" stroke="${C.muted}" stroke-opacity=".35"/>` + t(x + 6, T - 12, `${s} aşıldı`, { size: 11, fill: C.muted }); });
  b += t(32, H - 22, 'Kasım–Aralık\'ta aylık vergi, Ocak\'a göre 3.600 TL fazla: net maaş o kadar düşer. Ocak\'ta matrah sıfırlanır.', { size: 12.5, fill: C.muted });
  return svg(W, H, 'Hayalî örnek: aylık 30.000 TL matrahta gelir vergisi Ocak–Mayıs 4.500 TL, Haziran–Ekim 6.000 TL, Kasım–Aralık 8.100 TL', b);
}

// 4) Bir ödemenin yolculuğu — harcama-sureci-aktorler (adımlar yazıdaki listeden)
function odeme() {
  const W = 760, H = 650;
  const AM = C.amber, AMS = C.amberSoft;
  let b = t(32, 44, 'Bir ödemenin yolculuğu', { size: 19, w: 700 }) + t(32, 68, '5018 sayılı Kanun · görevler ayrılığı: talimat veren, gerçekleştiren ve ödeyen ayrı kişilerdir.', { size: 13, fill: C.muted });
  const cols = [['Harcama yetkilisi', 'md. 31–32'], ['Gerçekleştirme görevlisi', 'md. 33 · mutemet belgeleri hazırlar'], ['Muhasebe yetkilisi', 'md. 61']];
  const CX = 32, CW = (W - 64 - 16) / 3, HY = 92;
  cols.forEach(([n, s], i) => {
    const x = CX + i * (CW + 8);
    b += `<rect x="${x}" y="${HY}" width="${CW}" height="${H - HY - 52}" rx="10" fill="${i % 2 ? '#fff' : C.soft}" stroke="${C.line}"/>`;
    b += t(x + CW / 2, HY + 26, n, { size: 14, w: 700, anchor: 'middle' }) + t(x + CW / 2, HY + 45, s, { size: 11.5, fill: C.muted, anchor: 'middle' });
  });
  const steps = [
    [0, 'Talep', 'İhtiyaç ortaya çıkar'], [0, 'Harcama talimatı', 'Harcama yetkilisi talimat verir'],
    [1, 'Gerçekleştirme', 'İş yapılır, belgeler hazırlanır'], [1, 'Kontrol ve imza', 'Belgeler kontrol edilip imzalanır'],
    [0, 'Ödeme emri', 'Ödeme emri belgesi imzalanır'], [2, 'Muhasebe kontrolü', 'Şekli unsurlar kontrol edilir'],
    [2, 'Ödeme', 'Hak sahibinin hesabına geçer'],
  ];
  const RY = HY + 66, RH = 64, bw = CW - 28, bh = 44;
  const pos = steps.map(([c], i) => ({ x: CX + c * (CW + 8) + 14, y: RY + i * RH }));
  pos.forEach((p, i) => {
    if (!i) return; const a = pos[i - 1];
    if (a.x === p.x) { b += `<path d="M${p.x + bw / 2} ${a.y + bh} V${p.y - 2}" stroke="${AM}" stroke-width="2"/>`; return; }
    const right = p.x > a.x, x1 = right ? a.x + bw : a.x, y1 = a.y + bh / 2, x2 = p.x + bw / 2, y2 = p.y;
    b += `<path d="M${x1} ${y1} H${x2 - (right ? 8 : -8)} Q${x2} ${y1} ${x2} ${y1 + 8} V${y2 - 2}" fill="none" stroke="${AM}" stroke-width="2"/>`;
  });
  pos.forEach((p, i) => { if (i) b += `<path d="M${p.x + bw / 2 - 5} ${p.y - 7} l5 6 5-6" fill="none" stroke="${AM}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`; });
  steps.forEach(([, a, s], i) => {
    const { x, y } = pos[i], last = i === steps.length - 1;
    b += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="9" fill="${last ? C.navy : AMS}" stroke="${last ? C.navy : AM}" stroke-opacity=".45"/>`;
    b += `<circle cx="${x + 20}" cy="${y + bh / 2}" r="11" fill="${last ? '#fb923c' : AM}"/>` + t(x + 20, y + bh / 2 + 4, i + 1, { size: 12, w: 700, fill: '#fff', anchor: 'middle' });
    b += t(x + 40, y + 19, a, { size: 13, w: 700, fill: last ? '#fff' : C.ink }) + t(x + 40, y + 35, s, { size: 10.5, fill: last ? '#c3cfdf' : C.muted });
  });
  b += t(32, H - 22, 'Muhasebe yetkilisi harcamanın yerindeliğini değil, imza ve belgelerin tamlığı gibi şekli unsurları kontrol eder.', { size: 12.5, fill: C.muted });
  return svg(W, H, 'Bir ödemenin yedi adımı: talep, harcama talimatı, gerçekleştirme, kontrol ve imza, ödeme emri, muhasebe kontrolü, ödeme', b);
}

const files = { 'bordro-bolumleri.svg': bordro(), 'maas-katsayilari.svg': katsayi(), 'vergi-dilimi-gecisi.svg': dilim(), 'odeme-yolculugu.svg': odeme() };
for (const [f, s] of Object.entries(files)) fs.writeFileSync(`${OUT}/${f}`, s);
console.log('Yazıldı:', Object.keys(files).join(', '));
