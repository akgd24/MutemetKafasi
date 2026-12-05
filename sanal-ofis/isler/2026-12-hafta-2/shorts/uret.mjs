// Shorts üretici: sahne JSON'u -> Piper seslendirme + Playwright görseller + ffmpeg kurgu.
// Kullanım: PIPER_MODEL=/yol/tr_TR-dfki-medium.onnx node uret.mjs bolum1.json
// Çıktı: ./cikti/<bolum>/ altında sahne görselleri, sesler ve <bolum>.mp4 (1080x1920, 30 fps).
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, resolve, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '../../../..');
const MODEL = process.env.PIPER_MODEL;
if (!MODEL) { console.error('PIPER_MODEL ortam değişkeni gerekli'); process.exit(1); }

const jsonYol = resolve(process.argv[2] || 'bolum1.json');
const ad = basename(jsonYol, '.json');
const B = JSON.parse(readFileSync(jsonYol, 'utf8'));
const OUT = resolve(HERE, 'cikti', ad);
mkdirSync(OUT, { recursive: true });

const run = (cmd, args, opt = {}) => execFileSync(cmd, args, { stdio: ['pipe', 'pipe', 'inherit'], ...opt });
const sure = (f) => parseFloat(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const font = (p, f) => pathToFileURL(resolve(REPO, 'node_modules/@fontsource', p, 'files', f)).href;

// ---------- 1) Seslendirme (Piper) + temizlik ----------
const sahneler = B.sahneler.map((s, i) => {
  const wav = resolve(OUT, `ses-${i + 1}.wav`);
  if (s.ses) {
    const ham = resolve(OUT, `ses-${i + 1}-ham.wav`);
    run('python3', ['-m', 'piper', '-m', MODEL, '-f', ham, '--length-scale', '0.92', '--sentence-silence', '0.25'], { input: s.ses });
    // Ece'nin zinciri: alçak frekans temizliği, hafif sıkıştırma, başa/sona kısa boşluk
    run('ffmpeg', ['-v', 'error', '-y', '-i', ham, '-af',
      'highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=80,adelay=150|150,apad=pad_dur=0.35',
      '-ar', '44100', '-ac', '1', wav]);
  } else {
    // Kapanış: kısa iki notalık vuruş + sessizlik
    run('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', `sine=f=660:d=0.18`, '-f', 'lavfi', '-i', `sine=f=990:d=0.35`,
      '-filter_complex', `[0]afade=t=out:st=0.12:d=0.06,volume=0.35[a];[1]afade=t=out:st=0.1:d=0.25,volume=0.35[b];[a][b]concat=n=2:v=0:a=1,apad=whole_dur=${s.sure || 3}`,
      '-ar', '44100', '-ac', '1', wav]);
  }
  return { ...s, wav, dur: sure(wav) };
});

// ---------- 2) Görseller (Playwright) ----------
const css = `
@font-face{font-family:Lora;font-weight:700;src:url(${font('lora', 'lora-latin-ext-700-normal.woff2')}) format('woff2');unicode-range:U+0100-024F}
@font-face{font-family:Lora;font-weight:700;src:url(${font('lora', 'lora-latin-700-normal.woff2')}) format('woff2')}
@font-face{font-family:Inter;font-weight:400;src:url(${font('inter', 'inter-latin-ext-400-normal.woff2')}) format('woff2');unicode-range:U+0100-024F}
@font-face{font-family:Inter;font-weight:400;src:url(${font('inter', 'inter-latin-400-normal.woff2')}) format('woff2')}
@font-face{font-family:Inter;font-weight:600;src:url(${font('inter', 'inter-latin-ext-600-normal.woff2')}) format('woff2');unicode-range:U+0100-024F}
@font-face{font-family:Inter;font-weight:600;src:url(${font('inter', 'inter-latin-600-normal.woff2')}) format('woff2')}
@font-face{font-family:Inter;font-weight:800;src:url(${font('inter', 'inter-latin-ext-800-normal.woff2')}) format('woff2');unicode-range:U+0100-024F}
@font-face{font-family:Inter;font-weight:800;src:url(${font('inter', 'inter-latin-800-normal.woff2')}) format('woff2')}
*{box-sizing:border-box;margin:0}
html,body{width:1080px;height:1920px}
body{background:#fbfaf7;color:#1c1917;font:400 40px/1.35 Inter,sans-serif;position:relative;overflow:hidden}
.seri{position:absolute;left:72px;top:170px;font:800 34px Inter;background:#0f2744;color:#fff;padding:12px 22px;border-radius:14px}
.damga{position:absolute;right:64px;top:150px;transform:rotate(-7deg);border:6px solid #c2410c;color:#c2410c;font:800 30px/1.1 Inter;padding:12px 18px;text-align:center;border-radius:10px;background:#fbfaf7}
.damga.buyuk{right:auto;left:50%;top:1075px;transform:translateX(-50%) rotate(-6deg);font-size:64px;border-width:10px;padding:22px 36px;white-space:nowrap;box-shadow:0 0 0 14px #fbfaf7}
.ana{position:absolute;left:72px;right:72px;top:330px;height:880px;display:flex;flex-direction:column;justify-content:center;gap:44px}
.etiket{font:800 36px Inter;color:#c2410c;letter-spacing:.06em;text-transform:uppercase}
.ust{font:700 92px/1.08 Lora,serif;letter-spacing:-.01em}
.dev{font:700 210px/1 Lora,serif;letter-spacing:-.02em}
.alt{position:absolute;left:72px;right:72px;top:1250px;background:#0f2744;color:#fff;border-radius:22px;padding:30px 36px;font:600 44px/1.3 Inter}
.foot{position:absolute;left:72px;right:72px;top:1500px;display:flex;justify-content:space-between;align-items:center;font:400 28px Inter;color:#78716c;border-top:2px solid #e7e5e4;padding-top:24px}
.foot b{font:700 38px Lora,serif;color:#1c1917}.foot b span{color:#c2410c}
.row{display:flex;align-items:center;gap:28px}
.kutu{border:4px solid #0f2744;border-radius:22px;padding:24px 30px;font:700 92px Lora,serif;background:#fff}
.ok{display:flex;flex-direction:column;align-items:center;font:800 34px Inter;color:#c2410c}
.ok i{font-style:normal;font:400 70px/1 Inter;color:#1c1917}
.satir{display:flex;justify-content:space-between;align-items:center;font:700 96px Lora,serif;padding:30px 0;border-bottom:3px solid #e7e5e4}
.yanlis{color:#a8a29e;text-decoration:line-through;text-decoration-color:#dc2626;text-decoration-thickness:10px}
.isaretx{font:800 110px Inter}
.ay{display:grid;grid-template-columns:repeat(6,1fr);gap:16px}
.ay div{height:170px;border-radius:18px;background:#0f2744;color:#fff;display:flex;align-items:center;justify-content:center;font:800 34px Inter}
.ay div.bos{background:transparent;border:5px dashed #c2410c;color:#c2410c;font:700 80px Lora}
.not{font:600 32px Inter;color:#78716c}
.kapanis{background:#0f2744;color:#fff}
.kapanis .ust{font-size:104px;color:#fff}
.kapanis .foot{border-color:#2b4366;color:#9fb0c8}.kapanis .foot b{color:#fff}
`;
const ortak = (s) => `<div class="seri">${esc(B.seri)}</div>${s.tip === 'kanca' ? '' : '<div class="damga">EN AZ<br>KESİN DEĞİL</div>'}`;
const foot = `<div class="foot"><b>Mutemet<span>Kafası</span></b><span>Kasım 2026 verisi · kesin değil</span></div>`;
const govde = {
  kanca: (s) => `<div class="ana"><div class="ust">${esc(s.ust)}</div><div class="dev" style="font-size:150px;white-space:nowrap">${esc(s.buyuk)} <span style="color:#c2410c">=?</span></div></div><div class="damga buyuk">EN AZ · KESİN DEĞİL</div>`,
  isaret: (s) => `<div class="ana"><div class="etiket">${esc(s.etiket)}</div><div class="ust">${esc(s.ust)}</div>
    <div class="row" style="gap:60px;margin-top:30px"><span class="dev yanlis" style="font-size:260px">+</span><span class="isaretx" style="color:#a8a29e">→</span><span class="dev" style="font-size:260px;color:#c2410c">×</span></div></div>`,
  zincir: (s) => `<div class="ana"><div class="etiket">${esc(s.etiket)}</div><div class="ust" style="font-size:78px">Her ay %10 artış</div>
    <div class="row" style="justify-content:space-between"><div class="kutu">100</div><div class="ok">%10<i>→</i></div><div class="kutu">110</div><div class="ok">%10<i>→</i></div><div class="kutu" style="border-color:#c2410c;color:#c2410c">121</div></div>
    <div class="not">İkinci ay 100'ün değil, 110'un %10'u eklenir.</div></div>`,
  karsilastir: (s) => `<div class="ana"><div class="etiket">${esc(s.etiket)}</div>
    <div class="satir"><span class="yanlis">%10 + %10 = %20</span><span style="color:#dc2626">✗</span></div>
    <div class="satir" style="border:0"><span>1,10 × 1,10 = <span style="color:#15803d">%21</span></span><span style="color:#15803d">✓</span></div></div>`,
  aylar: (s) => `<div class="ana"><div class="etiket">${esc(s.etiket)}</div>
    <div class="ay"><div>Tem</div><div>Ağu</div><div>Eyl</div><div>Eki</div><div>Kas</div><div class="bos">?</div></div>
    <div class="dev">${esc(s.buyuk)}</div><div class="not">5 ay üst üste çarpıldı · kasım verisi · aralık henüz yok</div></div>`,
  siradaki: (s) => `<div class="ana"><div class="etiket">${esc(s.etiket)}</div><div class="ust">${esc(s.ust)} <span style="color:#c2410c">→</span></div>
    <div class="ay" style="margin-top:20px"><div>Tem</div><div>Ağu</div><div>Eyl</div><div>Eki</div><div>Kas</div><div class="bos">?</div></div>
    <div class="not">Aralık eklenince %9,49 büyüyecek.</div></div>`,
  kapanis: () => `<div class="ana" style="top:420px"><div class="etiket" style="color:#fb923c">En az · kesin değil</div><div class="ust">Aralık verisiyle kesinleşir</div>
    <div style="font:400 44px/1.4 Inter;color:#cbd5e1">Aralık enflasyonu açıklandığında (Ocak'ın ilk iş günü) zam oranı değişecek.</div></div>`,
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
for (const [i, s] of sahneler.entries()) {
  const kapanis = s.tip === 'kapanis';
  const html = `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><style>${css}</style></head>
  <body class="${kapanis ? 'kapanis' : ''}">${ortak(s)}${govde[s.tip](s)}${s.altyazi ? `<div class="alt">${esc(s.altyazi)}</div>` : ''}${foot}</body></html>`;
  const hf = resolve(OUT, `sahne-${i + 1}.html`);
  writeFileSync(hf, html);
  await page.goto(pathToFileURL(hf).href);
  await page.evaluate(() => document.fonts.ready);
  const tasma = await page.evaluate(() => [...document.querySelectorAll('.ana,.alt')].some((e) => e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2));
  if (tasma) console.warn(`UYARI: sahne ${i + 1} içinde taşma var`);
  s.png = resolve(OUT, `sahne-${i + 1}.png`);
  await page.screenshot({ path: s.png });
}
await browser.close();

// ---------- 3) Kurgu (ffmpeg) ----------
const parcalar = sahneler.map((s, i) => {
  const mp4 = resolve(OUT, `parca-${i + 1}.mp4`);
  const d = s.dur.toFixed(3);
  // Hafif yakınlaşma (Ken Burns) ve kısa geçiş: sahneler durağan görünmesin
  run('ffmpeg', ['-v', 'error', '-y', '-loop', '1', '-framerate', '30', '-t', d, '-i', s.png, '-i', s.wav,
    '-filter_complex', `[0]scale=1080:1920,zoompan=z='min(1+0.0004*on,1.03)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,fade=t=in:st=0:d=0.12,format=yuv420p[v]`,
    '-map', '[v]', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-c:a', 'aac', '-b:a', '160k', '-ar', '44100', '-shortest', mp4]);
  return mp4;
});
const liste = resolve(OUT, 'liste.txt');
writeFileSync(liste, parcalar.map((p) => `file '${p}'`).join('\n'));
const birlesik = resolve(OUT, 'birlesik.mp4');
run('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', liste, '-c', 'copy', birlesik]);
// Son ses ayarı: YouTube için yaklaşık -14 LUFS, tepe -1 dBTP
const son = resolve(OUT, `${ad}.mp4`);
run('ffmpeg', ['-v', 'error', '-y', '-i', birlesik, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1:LRA=11', '-c:a', 'aac', '-b:a', '160k', '-ar', '44100', '-movflags', '+faststart', son]);
const toplam = sure(son);
console.log(JSON.stringify({ cikti: son, sure: +toplam.toFixed(2), sahneler: sahneler.map((s) => +s.dur.toFixed(2)) }));
if (toplam > 45) console.warn('UYARI: süre 45 saniyeyi aşıyor');
