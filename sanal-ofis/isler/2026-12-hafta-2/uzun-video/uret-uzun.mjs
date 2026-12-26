// Uzun video üretici (16:9, 1920x1080): shorts/uret-v2.mjs'in kopyasından uyarlandı. Shorts motoruna DOKUNULMAZ.
//
// Kullanım:
//   node uret-uzun.mjs pilot-bolum2.json [cikti.mp4] [kontrol.png]
//
// Shorts motorundan farklar:
//   - Yatay düzen: üstte başlık bandı (marka · bölüm · başlık), içerik alanı (sol/sağ ızgara), altta altyazı bandı.
//   - Köşe etiketi "Kasım verisi · kesin değil": rakamlı her sahnede sağ üstte. Sahne türü JSON'da "meta" alanında:
//       "kasim" (köşe etiketi), "hayali" (yerine "Hayali örnek" etiketi), "yok" (etiket yok). Verilmezse sahnede
//       (class='etiketsiz' öğeler hariç) rakam varsa "kasim" sayılır. ETİKET DENETİMİ: ekranda (sahne + altyazı)
//       rakam görünürken iki etiketten biri görünmüyorsa üretim hata ile durur.
//   - Bölüm başlık kartı ve Sevgi Hanım (yüzsüz SVG silüet + konuşma balonu): sahne HTML'inde {{SEVGI}} yer tutucusu.
//   - Daha sakin anlatım: SES_HIZ varsayılanı 1.04 (Shorts 1.12), vuruş arası boşluklar uzun, sahne değişiminde +0,15 sn.
//   - Ses çıkışı 48 kHz, hedef -14 LUFS, loudnorm TP=-1,5 (kodlanmış dosyada <= -1 dBTP), sonda 50 ms fade-out; son dosyada loudness ve A/V süre farkı ölçülür.
//   - Aşama süreleri (ses / render / denetim / kodlama) ölçülüp zaman-cizelgesi.json'a yazılır.
//
// Seslendirme: Chatterbox Multilingual (chatterbox_toplu.py, bu klasördeki kopya). CB_PYTHON=<venv>/bin/python,
//   CB_EX / CB_CFG / CB_TEMP (varsayılan: uzun anlatım ayarı, aşağıda CB_AYAR). Ayrıntı: shorts/uret-v2.mjs başlığı.
// Rakam denetimi, senkron denetimi, taşma denetimi ve orta bant denetimi Shorts motorundaki mantıkla aynıdır.
// Ara dosyalar: ./cikti/<bolum>/ (git'e girmez, bkz. .gitignore).
import { readFileSync, mkdirSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, resolve, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '../../../..');
const FPS = 30, W = 1920, H = 1080, SR = 44100, SR_CIKIS = 48000;

const jsonYol = resolve(process.argv[2] || resolve(HERE, 'pilot-bolum2.json'));
const ad = basename(jsonYol, '.json');
const B = JSON.parse(readFileSync(jsonYol, 'utf8'));
const OUT = resolve(HERE, 'cikti', ad);
const SON = resolve(process.argv[3] || resolve(HERE, `${ad}.mp4`));
const KONTROL = resolve(process.argv[4] || resolve(OUT, 'kontrol.png'));
mkdirSync(resolve(OUT, 'tts'), { recursive: true });

const run = (cmd, args, opt = {}) => execFileSync(cmd, args, { stdio: ['pipe', 'pipe', 'pipe'], maxBuffer: 1 << 30, ...opt });
const ffsure = (f) => parseFloat(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
const font = (p, f) => pathToFileURL(resolve(REPO, 'node_modules/@fontsource', p, 'files', f)).href;
const trKucuk = (s) => s.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();
// Aşama süreleri (sn)
const SURE = {}; let _sa = Date.now();
const asama = (ad) => { const n = Date.now(); SURE[ad] = +(((SURE[ad] || 0) * 1000 + n - _sa) / 1000).toFixed(1); _sa = n; };

// =====================================================================
// 1) SESLENDİRME (Chatterbox; Shorts motoruyla aynı arayüz, yalnızca chatterbox ve komut motorları)
// =====================================================================
const CB_PY = process.env.CB_PYTHON || '/tmp/claude-0/s/139681778161/scratchpad/cb/venv/bin/python';
// Ses ayarı: patronun B ayarı (1.1 / 0.3 / 0.8). 4 cümlelik denemede (cikti/ses-deneme) "sakin" ayar (0.8 / 0.4) perde
// oynaklığında fark vermedi (yarım ton std 3,47 / 3,51), hızı da aynıydı (0,190 / 0,194 sn/hece); buna karşılık daha çok
// tekrar uyarısı (4/10 aday, B 1/9), daha dalgalı tempo (CV 0,17 / 0,10) ve daha bozuk ondalık okuma verdi.
// Uzun anlatımdaki sakinlik SES_HIZ (1,04) ve vuruş arası boşluklarla sağlanır. Ortam değişkeniyle değiştirilebilir.
const CB_KILIT = process.env.CB_KILIT || '/tmp/claude-0/s/139681778161/scratchpad/cb/chatterbox.lock';
const CB_AYAR = { exaggeration: +(process.env.CB_EX || 1.1), cfg_weight: +(process.env.CB_CFG || 0.3), temperature: +(process.env.CB_TEMP || 0.8) };
function seslendir(metinler) {
  const motor = (process.env.TTS_MOTOR || 'chatterbox').toLowerCase();
  const ayar = motor === 'chatterbox' ? `v2|${JSON.stringify(CB_AYAR)}` : process.env.TTS_KOMUT;
  const isler = metinler.map((metin) => {
    const h = createHash('sha1').update(`${motor}|${ayar}|${metin}`).digest('hex').slice(0, 12);
    return { metin, cikti: resolve(OUT, 'tts', `${motor}-${h}.wav`) };
  });
  const eksik = isler.filter((i) => !existsSync(i.cikti));
  if (eksik.length) {
    console.log(`TTS (${motor}): ${eksik.length} vuruş seslendiriliyor`);
    if (motor === 'chatterbox') {
      const lst = resolve(OUT, 'tts', 'liste-cb.json');
      writeFileSync(lst, JSON.stringify(eksik.map((i) => ({ metin: i.metin, cikti: i.cikti, hece: hece(i.metin) }))));
      // Ortak bellek kilidi (Chatterbox ~5 GB, STT ~1 GB; makine 15 GB, Mert de kullanıyor): aynı anda tek Chatterbox süreci
      const kf = resolve(OUT, 'tts', 'kilit-alindi.txt'), bekBas = Date.now();
      execFileSync('flock', [CB_KILIT, 'bash', '-c', 'date +%s%3N > "$KF"; exec "$@"', '_', CB_PY, resolve(HERE, 'chatterbox_toplu.py'), lst, JSON.stringify(CB_AYAR), resolve(HERE, 'cikti', '_cb-ham')], { stdio: ['ignore', 'inherit', 'inherit'], env: { ...process.env, TQDM_DISABLE: '1', KF: kf } });
      // Kilit bekleme süresi ölçümden ayrı tutulur (üretim süresi tahmini için)
      SURE.kilit_bekleme = +((+readFileSync(kf, 'utf8') - bekBas) / 1000).toFixed(1);
    } else if (motor === 'komut') {
      if (!process.env.TTS_KOMUT) throw new Error('TTS_KOMUT gerekli');
      for (const i of eksik) run('bash', ['-c', process.env.TTS_KOMUT], { env: { ...process.env, METIN: i.metin, CIKTI: i.cikti } });
    } else throw new Error(`Bilinmeyen TTS_MOTOR: ${motor}`);
  }
  return isler.map((i) => i.cikti);
}

function wavOku(f) {
  const b = readFileSync(f);
  let p = 12;
  while (p < b.length) {
    const id = b.toString('ascii', p, p + 4), n = b.readUInt32LE(p + 4);
    if (id === 'data') {
      const out = new Float32Array(Math.floor(n / 2));
      for (let i = 0; i < out.length; i++) out[i] = b.readInt16LE(p + 8 + i * 2) / 32768;
      return out;
    }
    p += 8 + n + (n % 2);
  }
  throw new Error('WAV data yok: ' + f);
}
function wavYaz(f, x) {
  const b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24);
  b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(x[i] * 32767))), 44 + i * 2);
  writeFileSync(f, b);
}

// Türkçe hece tahmini (altyazı kelime zamanlaması için). Rakamlar okunuşa çevrilir.
const BIR = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const ON = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
const yuzluk = (n) => {
  const y = Math.floor(n / 100), o = Math.floor((n % 100) / 10), b = n % 10;
  return [(y ? (y > 1 ? BIR[y] + ' ' : '') + 'yüz' : ''), ON[o], BIR[b]].filter(Boolean).join(' ');
};
const sayiOku = (n) => {
  n = parseInt(n, 10); if (!n) return 'sıfır';
  const b = Math.floor(n / 1000), k = n % 1000;
  return [b ? (b > 1 ? yuzluk(b) + ' ' : '') + 'bin' : '', yuzluk(k)].filter(Boolean).join(' ');
};
const ondalikOku = (d) => (d.startsWith('0') ? [...d].map((c) => (c === '0' ? 'sıfır' : BIR[+c])).join(' ') : sayiOku(d));
function hece(k) {
  let s = trKucuk(k);
  if (/\d/.test(s)) s = s.replace(/%/g, 'yüzde ').replace(/(\d+),(\d+)/g, (_, a, b) => `${sayiOku(a)} virgül ${ondalikOku(b)}`).replace(/\d+/g, (m) => sayiOku(m));
  return Math.max(1, (s.match(/[aeıioöuü]/g) || []).length);
}

// =====================================================================
// 2) SES İŞLEME + ZAMAN ÇİZELGESİ
// =====================================================================
const V = B.vuruslar;
const konusan = V.filter((v) => v.ses);
for (const v of konusan) if (/\d/.test(v.ses)) throw new Error(`vuruş ${v.id}: 'ses' içinde rakam var, yazıyla yaz: ${v.ses}`);
const hamlar = seslendir(konusan.map((v) => v.ses));
asama('ses_tts'); if (SURE.kilit_bekleme) SURE.ses_tts = +(SURE.ses_tts - SURE.kilit_bekleme).toFixed(1);
const ttsOlcum = konusan.map((v, i) => (existsSync(hamlar[i] + '.json') ? { id: v.id, ...JSON.parse(readFileSync(hamlar[i] + '.json', 'utf8')) } : null)).filter(Boolean);
if (ttsOlcum.length) {
  console.table(ttsOlcum.map((o) => ({ id: o.id, seed: o.secilen_seed, temiz: o.temiz, hece: o.hece, sn: o.konusma_sn, oran: o.oran, medyana: o.oran_medyana, kuyruk: o.kuyruk_kirpildi, deneme: o.denemeler.length, stt: o.stt?.benzerlik })));
  const supheli = ttsOlcum.filter((o) => !o.temiz);
  if (supheli.length) console.warn('UYARI: temiz aday bulunamayan vuruşlar (elle dinlenmeli): ' + supheli.map((o) => o.id).join(', '));
}
// Uzun anlatımda daha sakin tempo: SES_HIZ varsayılanı 1.04 (Shorts'ta 1.12). Cümle içi duraklar 0,25 sn'ye indirilir (standart: <= 0,30).
const SES_HIZ = +(process.env.SES_HIZ || 1.04);
const TEMIZ = 'highpass=f=80:poles=2,' +
  'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.02,areverse,' +
  'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.06,areverse,' +
  'silenceremove=stop_periods=-1:stop_duration=0.3:stop_threshold=-40dB:stop_silence=0.25,' +
  `atempo=${SES_HIZ}`;
konusan.forEach((v, i) => {
  v.wav = resolve(OUT, `vurus-${v.id}.wav`);
  run('ffmpeg', ['-v', 'error', '-y', '-i', hamlar[i], '-af', TEMIZ, '-ar', String(SR), '-ac', '1', '-c:a', 'pcm_s16le', '-map_metadata', '-1', '-fflags', '+bitexact', v.wav]);
  v.sure = ffsure(v.wav);
  v.pcm = wavOku(v.wav);
  const F = Math.round(SR * 0.018);
  for (let i = 0; i < F && i < v.pcm.length / 2; i++) { const g = i / F; v.pcm[i] *= g; v.pcm[v.pcm.length - 1 - i] *= g; }
});

function kelimeZamanlari(v) {
  const kel = v.alt.split(/\s+/).filter(Boolean);
  const pen = Math.round(SR * 0.01), rms = [];
  for (let i = 0; i + pen <= v.pcm.length; i += pen) { let s = 0; for (let j = 0; j < pen; j++) s += v.pcm[i + j] ** 2; rms.push(Math.sqrt(s / pen)); }
  const esik = Math.max(...rms) * 10 ** (-32 / 20);
  const parcalar = []; let bas = null, sus = 0;
  rms.forEach((r, i) => {
    if (r > esik) { if (bas === null) bas = i; sus = 0; } else if (bas !== null) { sus++; if (sus === 12) { parcalar.push([bas, i - 11]); bas = null; } }
  });
  if (bas !== null) parcalar.push([bas, rms.length]);
  const gruplar = [[]];
  kel.forEach((k, i) => { gruplar.at(-1).push(i); if (/[,:;.?!]$/.test(k) && i < kel.length - 1) gruplar.push([]); });
  const span = gruplar.length === parcalar.length ? parcalar.map(([a, b]) => [a / 100, b / 100]) : [[parcalar[0]?.[0] / 100 || 0, (parcalar.at(-1)?.[1] ?? rms.length) / 100]];
  const grp = gruplar.length === parcalar.length ? gruplar : [kel.map((_, i) => i)];
  const z = [];
  grp.forEach((g, gi) => {
    const [a, b] = span[gi], top = g.reduce((s, i) => s + hece(kel[i]), 0); let t = a;
    g.forEach((i) => { const d = (b - a) * hece(kel[i]) / top; z[i] = [+t.toFixed(3), +(t + d).toFixed(3)]; t += d; });
  });
  return { kel, z, eslesti: gruplar.length === parcalar.length };
}

// TP hedefi -1,5: AAC kodlaması tepeyi ~0,5 dB yükseltiyor (Ece, video-ses-standardi.md bölüm 5)
// Vuruş arası boşluk (uzun anlatım): cümle içi 0,24 sn; cümle sonu 0,40 sn; sahne değişiminde +0,10 sn (en çok 0,50 sn:
// Ece'nin ses-denetim.py eşiği BOSLUK_MAX 0,6 sn); sessiz vuruştan (bitiş kartı) önce 0,45 sn.
const BOSLUK_IC = +(process.env.BOSLUK_IC || 0.24), BOSLUK_SON = +(process.env.BOSLUK_SON || 0.4), BOSLUK_SAHNE = +(process.env.BOSLUK_SAHNE || 0.1);
let t = B.basla ?? 0.2;
V.forEach((v, i) => {
  v.bas = +t.toFixed(3);
  if (v.ses) {
    Object.assign(v, kelimeZamanlari(v));
    const sonCumle = /[.?!]["')]?$/.test(v.ses.trim());
    v.bosluk = (V[i + 1] && !V[i + 1].ses ? 0.45 : sonCumle ? BOSLUK_SON : BOSLUK_IC) + (V[i + 1] && V[i + 1].sahne !== v.sahne ? BOSLUK_SAHNE : 0);
    t += v.sure + v.bosluk;
  } else { v.kel = []; v.z = []; t += v.sure; }
});
const TOPLAM = +t.toFixed(3);
const enUzunSessizlik = Math.max(...V.filter((v) => v.ses).map((v) => v.bosluk));
const KARE = Math.ceil(TOPLAM * FPS);
const olayZamani = (v, o) => +(v.bas + (o.kelime != null ? v.z[o.kelime][0] : 0) + (o.gecikme || 0)).toFixed(3);
for (const v of V) for (const o of v.olaylar || []) {
  if (o.anim === 'say') throw new Error(`'say' (sayaç) animasyonu yok (vuruş ${v.id}): sayılar ara değerlerden geçmez`);
  if (o.kelime != null && !v.z?.[o.kelime]) throw new Error(`vuruş ${v.id}: kelime ${o.kelime} yok (${v.kel?.length} kelime)`);
}
const olaylar = V.flatMap((v) => (v.olaylar || []).map((o) => ({ ...o, vurus: v.id, t: olayZamani(v, o) })));
const sfx = V.flatMap((v) => (v.sfx || []).map((o) => ({ ...o, vurus: v.id, t: olayZamani(v, o) })));
console.log(`Zaman çizelgesi: ${V.length} vuruş, toplam ${TOPLAM.toFixed(2)} sn, ${KARE} kare`);
const HEDEF = B.hedef || { min: 80, max: 105 };
if (TOPLAM > HEDEF.max || TOPLAM < HEDEF.min) console.warn(`UYARI: süre ${TOPLAM.toFixed(1)} sn, hedef ${HEDEF.min}–${HEDEF.max} sn`);

// ---------- Ses miksi (konuşma + efekt + altyapı), JS ile sentez ----------
const N = Math.ceil(TOPLAM * SR) + SR / 2;
const konusma = new Float32Array(N);
for (const v of konusan) { const o = Math.round(v.bas * SR); v.pcm.forEach((x, i) => { if (o + i < N) konusma[o + i] += x; }); }
let tohum = 12345; const rnd = () => ((tohum = (tohum * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;
const EFEKT = {
  kut: (s) => { const f = 55 + 70 * Math.exp(-s * 30); return 0.9 * Math.sin(2 * Math.PI * f * s) * Math.exp(-s * 13) + 0.35 * rnd() * Math.exp(-s * 80); },
  cizik: (s) => (s < 0.24 ? 0.32 * rnd() * Math.sin(Math.PI * s / 0.24) ** 2 : 0),
  tik: (s) => 0.5 * Math.sin(2 * Math.PI * 1150 * s) * Math.exp(-s * 55) + 0.25 * Math.sin(2 * Math.PI * 2300 * s) * Math.exp(-s * 80),
  ding: (s) => 0.32 * Math.sin(2 * Math.PI * 880 * s) * Math.exp(-s * 4.5) + 0.18 * Math.sin(2 * Math.PI * 1320 * s) * Math.exp(-s * 6) + 0.1 * Math.sin(2 * Math.PI * 1760 * s) * Math.exp(-s * 8),
  // balon: yumuşak "pop" (Sevgi Hanım konuşma balonu)
  balon: (s) => 0.45 * Math.sin(2 * Math.PI * (420 + 900 * Math.exp(-s * 40)) * s) * Math.exp(-s * 22),
  kapanis: (s) => [261.63, 329.63, 392, 523.25].reduce((a, f) => a + 0.16 * Math.sin(2 * Math.PI * f * s), 0) * Math.min(1, s / 0.01) * Math.exp(-s * 1.6) + 0.6 * Math.sin(2 * Math.PI * 70 * s) * Math.exp(-s * 10),
};
const EFEKT_SURE = { kut: 0.6, cizik: 0.25, tik: 0.15, ding: 1.4, balon: 0.3, kapanis: 2.8 };
// Efekt seviyeleri ses/video-ses-standardi.md bölüm 4 ile aynı (Shorts motoru değerleri)
const EFEKT_SEVIYE = 1;
const efekt = new Float32Array(N);
for (const e of sfx) {
  const o = Math.round(e.t * SR), n = Math.round(EFEKT_SURE[e.tip] * SR);
  let onceki = 0, oncekiX = 0;
  for (let i = 0; i < n && o + i < N; i++) {
    let x = EFEKT[e.tip](i / SR);
    if (e.tip === 'cizik') { const y = 0.85 * (onceki + x - oncekiX); oncekiX = x; onceki = y; x = y; }
    efekt[o + i] += x * EFEKT_SEVIYE;
  }
}
// Altyapı: yumuşak akor pedi (Am - F - C - G), 6 sn/akor (uzun videoda daha yavaş), çapraz geçişli
const AKOR = [[220, 261.63, 329.63], [174.61, 220, 261.63], [196, 261.63, 329.63], [196, 246.94, 293.66]];
const muzik = new Float32Array(N);
for (let i = 0; i < N; i++) {
  const s = i / SR, k = s / 6, idx = Math.floor(k), fr = k - idx;
  const kar = fr < 0.75 ? 0 : (1 - Math.cos(Math.PI * (fr - 0.75) / 0.25)) / 2;
  let x = 0;
  for (const [ai, g] of [[idx, 1 - kar], [idx + 1, kar]]) {
    if (g <= 0) continue;
    for (const f of AKOR[ai % 4]) x += g * (Math.sin(2 * Math.PI * f * s) + Math.sin(2 * Math.PI * (f * 1.004) * s) + 0.25 * Math.sin(2 * Math.PI * 2 * f * s));
  }
  const nefes = 0.85 + 0.15 * Math.sin(2 * Math.PI * s / 8);
  muzik[i] = x * nefes * Math.min(1, s / 2);
}
const rmsEtkin = (x) => { let s = 0, n = 0; for (const v of x) if (Math.abs(v) > 0.02) { s += v * v; n++; } return Math.sqrt(s / Math.max(1, n)); };
const rmsTum = (x) => { let s = 0; for (const v of x) s += v * v; return Math.sqrt(s / x.length); };
// Ece'nin konuşma zincirinden zamanı bozmayan kısım (../ses/isle.sh, konusma profili): de-esser + hafif kompresör.
{
  const ham = resolve(OUT, 'konusma-ham.wav'), isl = resolve(OUT, 'konusma-islenmis.wav');
  let tp = 0; for (const x of konusma) tp = Math.max(tp, Math.abs(x));
  wavYaz(ham, konusma.map((x) => x * 0.7 / tp));
  run('ffmpeg', ['-v', 'error', '-y', '-i', ham, '-af', 'deesser=i=0.4:m=0.5:f=0.5:s=o,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=120:makeup=2',
    '-ar', String(SR), '-ac', '1', '-c:a', 'pcm_s16le', isl]);
  const y = wavOku(isl);
  for (let i = 0; i < N; i++) konusma[i] = i < y.length ? y[i] : 0;
}
const kR = rmsEtkin(konusma), mR = rmsTum(muzik);
const duck = new Float32Array(N);
{
  const P = Math.round(SR * 0.01), aA = Math.exp(-1 / 6), aR = Math.exp(-1 / 35);
  let z = 0;
  for (let p = 0; p * P < N; p++) {
    let e = 0; for (let i = p * P; i < Math.min(N, (p + 1) * P); i++) e = Math.max(e, Math.abs(konusma[i]));
    const hedef = e > kR * 0.15 ? 1 : 0;
    z = hedef > z ? aA * z + (1 - aA) * hedef : aR * z + (1 - aR) * hedef;
    for (let i = p * P; i < Math.min(N, (p + 1) * P); i++) duck[i] = z;
  }
}
// Seviyeler (video-ses-standardi.md bölüm 3, izinli aralığın sakin ucu): konuşma altında -27 dB, aralarda -21 dB, bitiş kartında -16 dB.
const kapBas = V.at(-1).ses ? TOPLAM : V.at(-1).bas;
const mix = new Float32Array(N);
for (let i = 0; i < N; i++) {
  const s = i / SR;
  const db = s < kapBas ? -21 - 6 * duck[i] : -21 + 5 * Math.min(1, (s - kapBas) / 0.4);
  const son = Math.max(0, Math.min(1, (TOPLAM - s) / 1.2));
  mix[i] = konusma[i] + efekt[i] * kR * 0.9 + muzik[i] * (kR / mR) * 10 ** (db / 20) * son;
}
let tepe = 0; for (const v of mix) tepe = Math.max(tepe, Math.abs(v));
for (let i = 0; i < N; i++) mix[i] *= 0.89 / tepe;
// Standart: dosya sonunda karışımın tamamına 50 ms fade-out (efekt kuyruğu dahil, tam sıfır). Video süresi TOPLAM'da kesildiği için fade TOPLAM'a göre.
{ const son = Math.round(TOPLAM * SR), F = Math.round(SR * 0.05); for (let i = 0; i < N; i++) { const k = son - i; mix[i] *= k <= 0 ? 0 : k < F ? k / F : 1; } }
const konusmaWav = resolve(OUT, 'konusma.wav'), mixWav = resolve(OUT, 'mix.wav');
wavYaz(konusmaWav, konusma.map((x) => x * 0.89 / tepe));
wavYaz(mixWav, mix);
asama('ses_isleme');

// =====================================================================
// 3) SAHNE SAYFASI (tek HTML, Web Animations API), 1920x1080
// =====================================================================
// Sevgi Hanım: yüzsüz silüet (topuz saç, hırka, elinde dosya). Yüz çizgisi yok; gerçek kişiye dayanmaz.
// Not: genel 'svg path{fill:none}' kuralı fill niteliğini ezdiği için dolu yollarda style='fill:..' kullanılır.
const SEVGI_SVG = `<svg class='sv-svg' viewBox='0 0 240 300' aria-label='Sevgi Hanım (hayali karakter, yüzsüz silüet)'>
<circle cx='146' cy='40' r='24' fill='#334155'/>
<circle cx='120' cy='84' r='46' fill='#64748b'/>
<path d='M74 84 C74 44 166 40 166 84 C150 66 96 62 74 84 Z' style='fill:#334155'/>
<rect x='106' y='122' width='28' height='22' fill='#64748b'/>
<path d='M24 300 C24 196 62 146 120 146 C178 146 216 196 216 300 Z' style='fill:#0f2744'/>
<path d='M96 148 L120 186 L144 148' fill='none' stroke='#c2410c' stroke-width='10' stroke-linejoin='round'/>
<g transform='rotate(-9 168 236)'><rect x='126' y='204' width='86' height='66' rx='6' fill='#fbbf24'/><rect x='138' y='220' width='54' height='6' rx='3' fill='#b45309'/><rect x='138' y='234' width='40' height='6' rx='3' fill='#b45309'/></g>
</svg>`;
const sahneHtml = (s) => B.sahneler[s].replace(/\{\{SEVGI\}\}/g, SEVGI_SVG);

const css = `
@font-face{font-family:Lora;font-weight:700;src:url(${font('lora', 'lora-latin-ext-700-normal.woff2')}) format('woff2');unicode-range:U+0100-024F}
@font-face{font-family:Lora;font-weight:700;src:url(${font('lora', 'lora-latin-700-normal.woff2')}) format('woff2')}
${[400, 500, 600, 700, 800].map((w) => `@font-face{font-family:Inter;font-weight:${w};src:url(${font('inter', `inter-latin-ext-${w}-normal.woff2`)}) format('woff2');unicode-range:U+0100-024F}
@font-face{font-family:Inter;font-weight:${w};src:url(${font('inter', `inter-latin-${w}-normal.woff2`)}) format('woff2')}`).join('\n')}
*{box-sizing:border-box;margin:0}
html,body{width:${W}px;height:${H}px}
body{background:#fbfaf7;color:#1c1917;font:400 36px/1.35 Inter,sans-serif;position:relative;overflow:hidden}
#izgara{position:absolute;inset:-120px;background-image:linear-gradient(rgba(15,39,68,.05) 2px,transparent 2px),linear-gradient(90deg,rgba(15,39,68,.05) 2px,transparent 2px);background-size:60px 60px}
/* Başlık bandı */
#bant{position:absolute;left:0;right:0;top:0;height:92px;display:flex;align-items:center;gap:26px;padding:0 56px;background:rgba(251,250,247,.97);border-bottom:3px solid #0f2744;z-index:20}
.marka{font:700 34px Lora,serif;color:#1c1917;white-space:nowrap}.marka span{color:#c2410c}
.bant-bolum{font:700 24px Inter;background:#0f2744;color:#fff;padding:8px 16px;border-radius:10px;white-space:nowrap}
.bant-baslik{font:600 28px Inter;color:#44403c;white-space:nowrap}
/* Köşe etiketleri (sağ üst) */
.kose{position:absolute;right:56px;top:21px;height:50px;padding:0 22px;border-radius:999px;font:800 24px/44px Inter;white-space:nowrap;z-index:45;opacity:0}
#kose{border:3px solid #c2410c;color:#c2410c;background:#fff7ed}
#hayali{border:3px dashed #0f2744;color:#0f2744;background:#eef2f7;text-transform:uppercase;letter-spacing:.06em}
.sahne{position:absolute;inset:0;z-index:5}
.sahne.kart{z-index:40;background:#0f2744;color:#fff}
.ana{position:absolute;left:110px;right:110px;top:128px;height:730px;display:flex;flex-direction:column;justify-content:center;gap:34px}
.iki{display:grid;grid-template-columns:1fr 1fr;gap:90px;align-items:center;height:100%}
.sol,.sag{display:flex;flex-direction:column;justify-content:center;gap:28px;min-width:0}
.ortala{align-self:center}
.etiket{font:800 30px Inter;color:#c2410c;letter-spacing:.06em;text-transform:uppercase}
.ust{font:700 72px/1.1 Lora,serif;letter-spacing:-.01em}
.dev{font:700 170px/1 Lora,serif;letter-spacing:-.02em}
.metin{font:500 40px/1.38 Inter;color:#292524}
.not{font:600 32px/1.35 Inter;color:#57534e}
.orta{text-align:center}
.tur{color:#c2410c}.kirmizi{color:#dc2626}.yesil{color:#15803d}
.rozet{background:#0f2744;color:#fff;font:700 30px Inter;padding:12px 22px;border-radius:12px;align-self:flex-start}
svg path{fill:none;stroke-linecap:round;stroke-linejoin:round}
.yazi{position:relative;display:inline-block}
.ustcizgi{position:absolute;left:-2%;width:104%;top:50%;height:18px;transform:translateY(-30%)}.ustcizgi path{stroke:#dc2626;stroke-width:6}
.isr{font:800 80px Inter;display:inline-block}
.satir{display:flex;justify-content:center;gap:40px;align-items:center;font:700 84px Lora,serif;padding:18px 28px;border-radius:22px;white-space:nowrap}
/* Bölüm başlık kartı */
.bk{align-items:center;text-align:center;gap:30px}
.bk-ust{font:800 34px Inter;letter-spacing:.14em;text-transform:uppercase;color:#fb923c}
.bk-baslik{font:700 112px/1.05 Lora,serif;color:#fff}
.bk-alt{font:500 44px Inter;color:#cbd5e1}
.bk-adimlar{display:flex;gap:28px;margin-top:26px}
.bk-adim{display:flex;align-items:center;gap:16px;border:3px solid rgba(255,255,255,.35);border-radius:18px;padding:16px 26px;font:600 32px Inter;color:#fff;white-space:nowrap}
.bk-adim b{display:inline-flex;width:52px;height:52px;border-radius:50%;background:#c2410c;align-items:center;justify-content:center;font:800 28px Inter}
/* Sevgi Hanım */
.sevgi{display:flex;flex-direction:column;align-items:center;gap:6px;position:relative}
.sv-svg{width:240px;height:300px}
.sv-not{font:600 22px Inter;color:#78716c}
.balon{position:relative;background:#fff;border:4px solid #0f2744;border-radius:30px;padding:22px 34px;font:700 46px/1.2 Lora,serif;color:#0f2744;white-space:nowrap;margin-bottom:22px}
.balon::after{content:'';position:absolute;left:50%;bottom:-26px;margin-left:-18px;border:18px solid transparent;border-top:24px solid #0f2744;border-bottom:0}
.balon::before{content:'';position:absolute;left:50%;bottom:-18px;margin-left:-13px;border:13px solid transparent;border-top:18px solid #fff;border-bottom:0;z-index:1}
/* Altyazı bandı */
#alt{position:absolute;left:150px;right:150px;bottom:40px;text-align:center;z-index:30}
.altsatir{display:none;background:rgba(15,39,68,.93);color:#fff;border-radius:18px;padding:12px 28px;font:600 40px/1.3 Inter;max-width:100%}
.altsatir .k{color:rgba(255,255,255,.62)}.altsatir .k.gecti{color:#fff}.altsatir .k.simdi{color:#fde68a}
${B.css || ''}
`;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sahneSirasi = [...new Set(V.map((v) => v.sahne))];
// Sahne türü (köşe etiketi): JSON meta > otomatik (etiketsiz öğeler dışında rakam varsa 'kasim')
const rakamliMi = (s) => /\d/.test(sahneHtml(s).replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]*class='[^']*etiketsiz[^']*'[^>]*>[^<]*<\/[^>]+>/g, '').replace(/<[^>]+>/g, ' '));
const META = Object.fromEntries(sahneSirasi.map((s) => [s, B.meta?.[s] || (rakamliMi(s) ? 'kasim' : 'yok')]));
const KARTLAR = new Set(B.kartlar || []);
const VERI = {
  toplam: TOPLAM,
  vuruslar: V.map((v) => ({ id: v.id, sahne: v.sahne, bas: v.bas, kel: v.kel, z: v.z })),
  olaylar, sahneler: sahneSirasi, meta: META,
};
const html = `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><style>${css}</style></head><body>
<div id="izgara"></div>
<div id="bant"><div class="marka">Mutemet<span>Kafası</span></div><div class="bant-bolum">${esc(B.bant?.bolum || '')}</div><div class="bant-baslik">${esc(B.bant?.baslik || '')}</div></div>
${sahneSirasi.map((s) => `<div class="sahne${KARTLAR.has(s) ? ' kart' : ''}" id="sc-${s}">${sahneHtml(s)}</div>`).join('\n')}
<div class="kose" id="kose">${esc(B.koseEtiketi || 'Kasım verisi · kesin değil')}</div>
<div class="kose" id="hayali">Hayali örnek</div>
<div id="alt">${V.map((v) => `<div class="altsatir" id="alt-${v.id}">${v.kel.map((k) => `<span class="k">${esc(k)}</span>`).join(' ')}</div>`).join('')}</div>
<script>
const VERI = ${JSON.stringify(VERI)};
const ms = (s) => s * 1000;
const EASE = 'cubic-bezier(.2,.8,.2,1)';
const anims = [], kayit = [];
const ilk = new Set();
function ekle(el, kf, o, vurus) {
  const fill = o.fill || (ilk.has(el) ? 'forwards' : 'both'); ilk.add(el);
  const a = el.animate(kf, { easing: EASE, ...o, fill }); a.pause(); anims.push(a);
  if (vurus) kayit.push({ vurus, t: o.delay / 1000 });
  return a;
}
const ANIM = {
  gir: (el, s) => [[{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'none' }], { delay: ms(s), duration: 380 }],
  'gir-sol': (el, s) => [[{ opacity: 0, transform: 'translateX(-50px)' }, { opacity: 1, transform: 'none' }], { delay: ms(s), duration: 360 }],
  'gir-sag': (el, s) => [[{ opacity: 0, transform: 'translateX(60px)' }, { opacity: 1, transform: 'none' }], { delay: ms(s), duration: 420 }],
  olcek: (el, s) => [[{ opacity: 0, transform: 'scale(.55)' }, { opacity: 1, transform: 'scale(1.06)', offset: .7 }, { opacity: 1, transform: 'scale(1)' }], { delay: ms(s), duration: 400 }],
  parla: (el, s) => [[{ transform: 'scale(1)' }, { transform: 'scale(1.1)', color: '#c2410c', offset: .45 }, { transform: 'scale(1)' }], { delay: ms(s), duration: 560 }],
  soluk: (el, s) => [[{ color: '#a8a29e' }], { delay: ms(s), duration: 300 }],
  ciz: (el, s) => { el.setAttribute('pathLength', '1'); el.style.strokeDasharray = '1'; return [[{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay: ms(s), duration: 420 }]; },
  doldur: (el, s) => [[{ backgroundColor: 'rgba(15,39,68,0)', color: '#0f2744' }, { backgroundColor: 'rgba(15,39,68,1)', color: '#ffffff' }], { delay: ms(s), duration: 280 }],
  titre: (el, s) => [[{ transform: 'none' }, { transform: 'translateX(-10px) rotate(-3deg)' }, { transform: 'translateX(10px) rotate(3deg)' }, { transform: 'translateX(-6px) rotate(-2deg)' }, { transform: 'translateX(6px) rotate(2deg)' }, { transform: 'none' }], { delay: ms(s), duration: 600, iterations: 2, easing: 'ease-in-out' }],
  buyu: (el, s) => [[{ transform: 'scale(1)' }, { transform: 'scale(1.08)', color: '#c2410c' }], { delay: ms(s), duration: 500, fill: 'forwards' }],
  vurgu: (el, s) => [[{ opacity: 0, transform: 'scale(1.5)', filter: 'blur(6px)' }, { opacity: 1, transform: 'scale(.95)', filter: 'blur(0)', offset: .65 }, { opacity: 1, transform: 'scale(1)', filter: 'blur(0)' }], { delay: ms(s), duration: 440 }],
  dus: (el, s) => [[{ opacity: 0, transform: 'translateY(-140px)' }, { opacity: 1, transform: 'translateY(0)', offset: .6, easing: 'cubic-bezier(.5,0,1,.5)' }, { opacity: 1, transform: 'translateY(-12px)', offset: .8 }, { opacity: 1, transform: 'none' }], { delay: ms(s), duration: 540, easing: 'ease-out' }],
  yuksel: (el, s) => [[{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { delay: ms(s), duration: 540 }],
  vurgula: (el, s) => [[{ boxShadow: '0 0 0 0 rgba(251,191,36,0)' }, { boxShadow: '0 0 0 14px rgba(251,191,36,.55)', offset: .5 }, { boxShadow: '0 0 0 0 rgba(251,191,36,0)' }], { delay: ms(s), duration: 760, fill: 'none' }],
  'yesil-yak': (el, s) => [[{ backgroundColor: 'rgba(21,128,61,0)' }, { backgroundColor: 'rgba(21,128,61,.12)' }], { delay: ms(s), duration: 300 }],
  // Damga (anlatıcının ekran yazısı, ör. "Şimdilik."): eğik, büyükten oturarak iner
  damga: (el, s) => [[{ opacity: 0, transform: 'rotate(-8deg) scale(1.9)' }, { opacity: 1, transform: 'rotate(-8deg) scale(.94)', offset: .75 }, { opacity: 1, transform: 'rotate(-8deg) scale(1)' }], { delay: ms(s), duration: 300, easing: 'cubic-bezier(.55,0,1,.45)' }],
};
function kur() {
  ekle(document.getElementById('izgara'), [{ transform: 'translate(0,0)' }, { transform: 'translate(60px,60px)' }], { duration: 12000, iterations: Infinity, easing: 'linear' });
  const girisi = (s) => VERI.vuruslar.find((v) => v.sahne === s).bas;
  VERI.sahneler.forEach((s, i) => {
    const el = document.getElementById('sc-' + s);
    const gir = girisi(s);
    const sonraki = VERI.sahneler[i + 1] && girisi(VERI.sahneler[i + 1]);
    const ilkVurus = VERI.vuruslar.find((v) => v.sahne === s).id;
    if (i > 0) ekle(el, [{ opacity: 0, transform: 'translateY(24px) scale(.99)' }, { opacity: 1, transform: 'none' }], { delay: ms(gir), duration: 260, easing: 'cubic-bezier(.2,.7,.3,1)' }, ilkVurus);
    else ekle(el, [{ opacity: 1 }, { opacity: 1 }], { delay: 0, duration: 1 });
    if (sonraki != null) ekle(el, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-20px) scale(.99)' }], { delay: ms(sonraki), duration: 230, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' });
  });
  // Köşe etiketleri: aynı türden ardışık sahneler tek aralık; giriş sahne girişinden 0,15 sn önce, çıkış sahne çıktıktan sonra
  for (const tur of ['kasim', 'hayali']) {
    const el = document.getElementById(tur === 'kasim' ? 'kose' : 'hayali');
    let bas = null; const araliklar = [];
    VERI.sahneler.forEach((s, i) => {
      const acik = VERI.meta[s] === tur;
      if (acik && bas === null) bas = girisi(s);
      const sonrakiAcik = VERI.sahneler[i + 1] && VERI.meta[VERI.sahneler[i + 1]] === tur;
      // Sonraki sahnede diğer etiket açılıyorsa devir aynı anda yapılır (iki etiket üst üste görünmesin); değilse sahne çıktıktan sonra
      const devir = VERI.sahneler[i + 1] && ['kasim', 'hayali'].includes(VERI.meta[VERI.sahneler[i + 1]]);
      if (acik && !sonrakiAcik) { araliklar.push([bas, VERI.sahneler[i + 1] ? girisi(VERI.sahneler[i + 1]) : null, devir]); bas = null; }
    });
    for (const [a, b, devir] of araliklar) {
      ekle(el, [{ opacity: 0 }, { opacity: 1 }], { delay: ms(Math.max(0, a - 0.15)), duration: a <= 0.15 ? 1 : 180, easing: 'linear', fill: 'forwards' });
      if (b != null) ekle(el, [{ opacity: 1 }, { opacity: 0 }], { delay: ms(devir ? b - 0.15 : b + 0.24), duration: devir ? 180 : 160, easing: 'linear', fill: 'forwards' });
    }
  }
  const sirali = [...VERI.olaylar].sort((a, b) => a.t - b.t);
  for (const o of sirali) {
    const el = document.getElementById(o.oge);
    if (!el) throw new Error('öğe yok: ' + o.oge);
    if (!ANIM[o.anim]) throw new Error('bilinmeyen animasyon: ' + o.anim + ' (' + o.oge + ')');
    const [kf, op] = ANIM[o.anim](el, o.t);
    ekle(el, kf, op, o.vurus);
  }
}
window.setT = (t, izgarasiz) => {
  for (const a of anims) a.currentTime = t * 1000;
  document.getElementById('izgara').style.visibility = izgarasiz ? 'hidden' : 'visible';
  let aktif = -1;
  VERI.vuruslar.forEach((v, i) => { if (t >= v.bas - 0.001) aktif = i; });
  VERI.vuruslar.forEach((v, i) => {
    const el = document.getElementById('alt-' + v.id);
    const goster = i === aktif && v.kel.length;
    el.style.display = goster ? 'inline-block' : 'none';
    if (!goster) return;
    const yt = t - v.bas, p = Math.min(1, yt / 0.12);
    el.style.opacity = 0.4 + 0.6 * p;
    [...el.children].forEach((k, j) => { k.className = 'k' + (yt >= v.z[j][1] ? ' gecti' : yt >= v.z[j][0] ? ' simdi' : ''); });
  });
};
window.denetle = () => {
  for (const a of anims) a.currentTime = Math.max(0, (a.effect.getComputedTiming().delay || 0) + (a.effect.getComputedTiming().activeDuration === Infinity ? 0 : a.effect.getComputedTiming().activeDuration));
  const sorun = [];
  document.querySelectorAll('.ana').forEach((e) => { if (e.scrollHeight > e.clientHeight + 2) sorun.push('dikey taşma: ' + e.parentElement.id + ' ' + e.scrollHeight + '>' + e.clientHeight); });
  document.querySelectorAll('.sahne .ana *').forEach((e) => {
    const r = e.getBoundingClientRect(); if (!r.width) return;
    const ad = e.id || e.className.baseVal || e.className;
    if (r.left < 40 || r.right > ${W - 40}) sorun.push('yatay taşma: ' + ad + ' ' + Math.round(r.left) + '-' + Math.round(r.right));
    if (r.top < 100) sorun.push('başlık bandına taşma: ' + ad + ' üst=' + Math.round(r.top));
    if (r.bottom > 880) sorun.push('altyazı bandına taşma: ' + ad + ' alt=' + Math.round(r.bottom));
  });
  // Başlık bandı: köşe etiketiyle çakışmasın
  const bb = document.querySelector('.bant-baslik').getBoundingClientRect(), kr = document.getElementById('kose').getBoundingClientRect();
  if (bb.right > kr.left - 20) sorun.push('başlık bandı köşe etiketine değiyor');
  document.querySelectorAll('.altsatir').forEach((e) => { e.style.display = 'inline-block'; const h = e.getBoundingClientRect().height; if (h > 140) sorun.push('altyazı 2 satırı aşıyor: ' + e.id); e.style.display = 'none'; });
  return sorun;
};
const METIN_SECICI = '.sahne, .kose, #bant, #alt';
window.imza = () => { let s = ''; document.querySelectorAll(METIN_SECICI).forEach((e) => { s += e.textContent + '|'; }); let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; };
window.rakamlar = () => { const r = new Set(); document.querySelectorAll(METIN_SECICI).forEach((e) => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) (n.nodeValue.match(/\\d+(?:,\\d+)?/g) || []).forEach((x) => r.add(x)); }); return [...r]; };
const opak = (e) => { let o = 1; for (let x = e; x && x !== document.body; x = x.parentElement) { const cs = getComputedStyle(x); if (cs.display === 'none' || cs.visibility === 'hidden') return 0; o *= +cs.opacity; } return o; };
// Etiket denetimi: o karede görünür (opaklık > .3) rakam var mı, köşe/hayali etiketi görünüyor mu?
window.etiketDurum = () => {
  let rakam = null;
  for (const kok of document.querySelectorAll('.sahne, #alt')) {
    const w = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) {
      if (!/\\d/.test(n.nodeValue) || n.parentElement.closest('.etiketsiz')) continue;
      if (opak(n.parentElement) > 0.3) { rakam = n.nodeValue.trim().slice(0, 30); break; }
    }
    if (rakam) break;
  }
  return { rakam, kose: +getComputedStyle(document.getElementById('kose')).opacity, hayali: +getComputedStyle(document.getElementById('hayali')).opacity };
};
// Orta bant (y 330–700) doluluğu
window.ortaDolu = () => {
  for (const e of document.querySelectorAll('.sahne *')) {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom < 330 || r.top > 700) continue;
    const cs = getComputedStyle(e);
    const gorsel = [...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim()) || e.tagName === 'path' || e.tagName === 'circle' || cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(cs.borderTopWidth) > 0;
    if (gorsel && opak(e) > 0.3) return true;
  }
  return false;
};
document.fonts.ready.then(() => { kur(); window.HAZIR = true; });
</script></body></html>`;
const sayfa = resolve(OUT, 'sahne.html');
writeFileSync(sayfa, html);
console.log('Sahne türleri (köşe etiketi):', JSON.stringify(META));

// =====================================================================
// 4) KARE ÜRETİMİ (Playwright, deterministik, paralel)
// =====================================================================
const KDIR = resolve(OUT, 'kareler');
rmSync(KDIR, { recursive: true, force: true }); mkdirSync(KDIR, { recursive: true });
asama('sahne_hazirlik');
const browser = await chromium.launch();
const ISCI = +(process.env.ISCI || 4);
const sayfaAc = async () => {
  const p = await browser.newPage({ viewport: { width: W, height: H } });
  await p.goto(pathToFileURL(sayfa).href);
  await p.waitForFunction(() => window.HAZIR === true);
  return p;
};
const sayfalar = await Promise.all(Array.from({ length: ISCI }, sayfaAc));
const sorunlar = await sayfalar[0].evaluate(() => window.denetle());
if (sorunlar.length) console.warn('YERLEŞİM UYARILARI:\n  ' + sorunlar.join('\n  '));
// ONIZLEME=1: yalnızca her sahnenin son halinden birer kare (yerleşim kontrolü için), video üretilmez
if (process.env.ONIZLEME) {
  const OD = resolve(OUT, 'onizleme'); rmSync(OD, { recursive: true, force: true }); mkdirSync(OD, { recursive: true });
  const kareler = [];
  for (const [i, s] of sahneSirasi.entries()) {
    const sonraki = sahneSirasi[i + 1] ? V.find((v) => v.sahne === sahneSirasi[i + 1]).bas : TOPLAM;
    const f = resolve(OD, `${String(i).padStart(2, '0')}-${s}.png`);
    await sayfalar[0].evaluate((x) => window.setT(x), sonraki - 0.05);
    await sayfalar[0].screenshot({ path: f });
    kareler.push(f);
  }
  run('montage', [...kareler, '-tile', '3x', '-geometry', '960x540+6+6', '-background', '#999', resolve(OD, 'onizleme.png')]);
  console.log('ÖNİZLEME:', resolve(OD, 'onizleme.png'));
  await browser.close();
  process.exit(0);
}
const t0 = Date.now();
const imzalar = new Set();
await Promise.all(sayfalar.map(async (p, w) => {
  for (let f = w; f < KARE; f += ISCI) {
    imzalar.add(await p.evaluate((tt) => { window.setT(tt); return window.imza(); }, f / FPS));
    await p.screenshot({ path: resolve(KDIR, `k${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 });
  }
}));
console.log(`${KARE} kare ${((Date.now() - t0) / 1000).toFixed(0)} sn'de üretildi`);
asama('render');

// ---------- Rakam denetimi ----------
const izinli = new Set([...V.map((v) => v.alt || ''), B.bant?.bolum || '', ...(B.rakamlar || []).map(String)].join(' ').match(/\d+(?:,\d+)?/g) || []);
const ekrandaki = await sayfalar[0].evaluate(() => window.rakamlar());
const yabanci = ekrandaki.filter((x) => !izinli.has(x));
const rakamDenetim = { metinSabit: imzalar.size === 1, ekrandakiRakamlar: ekrandaki.sort(), senaryodaOlmayan: yabanci };
console.log('RAKAM DENETİMİ:', JSON.stringify(rakamDenetim));
if (!rakamDenetim.metinSabit) throw new Error('RAKAM DENETİMİ: ekran metni kareler arasında değişiyor (ara değer riski)');
if (yabanci.length) throw new Error('RAKAM DENETİMİ: senaryoda olmayan rakam ekranda: ' + yabanci.join(', '));

// ---------- Etiket + orta bant denetimi: her 2 karede bir örnekle ----------
const etiketIhlal = [];
let bosBas = null, enUzunBos = { sure: 0, bas: null }; const bosluklar = [];
for (let f = 0; f < KARE; f += 2) {
  const tt = f / FPS;
  await sayfalar[0].evaluate((x) => window.setT(x), tt);
  const d = await sayfalar[0].evaluate(() => window.etiketDurum());
  if (d.rakam && d.kose < 0.3 && d.hayali < 0.3) etiketIhlal.push(`${tt.toFixed(2)} sn: "${d.rakam}"`);
  if (f % 8 === 0) {
    const dolu = await sayfalar[0].evaluate(() => window.ortaDolu());
    if (!dolu && bosBas === null) bosBas = tt;
    if ((dolu || f + 8 >= KARE) && bosBas !== null) { const dd = tt - bosBas; if (dd >= 0.75) bosluklar.push(`${bosBas.toFixed(2)}+${dd.toFixed(2)}`); if (dd > enUzunBos.sure) enUzunBos = { sure: +dd.toFixed(2), bas: +bosBas.toFixed(2) }; bosBas = null; }
  }
}
const etiketDenetim = { gecti: etiketIhlal.length === 0, ihlal: etiketIhlal.slice(0, 20), ihlalSayisi: etiketIhlal.length };
console.log('ETİKET DENETİMİ:', etiketDenetim.gecti ? 'GEÇTİ (rakam görünen her karede köşe ya da hayali örnek etiketi açık)' : 'SORUN: ' + etiketIhlal.slice(0, 5).join('; '));
console.log(`ORTA BANT: en uzun boş aralık ${enUzunBos.sure} sn` + (enUzunBos.bas != null ? ` (${enUzunBos.bas} sn'den itibaren)` : ''));
if (bosluklar.length) console.log('ORTA BANT boşlukları (>= 0,75 sn): ' + bosluklar.join(', '));
if (!etiketDenetim.gecti) throw new Error('ETİKET DENETİMİ: rakam ekrandayken köşe etiketi yok');

// ---------- Senkron denetimi (görsel): her vuruşta F-1 ile F+3 karesi (ızgarasız, altyazı hariç) farklı olmalı ----------
const p0 = sayfalar[0];
const kayit = await p0.evaluate(() => kayit);
const gorselDenetim = [];
for (const v of V) {
  const F = Math.round(v.bas * FPS);
  const kes = { x: 0, y: 96, width: W, height: 870 - 96 };
  await p0.evaluate((tt) => window.setT(tt, true), (F - 1) / FPS);
  const a = await p0.screenshot({ clip: kes, type: 'png' });
  await p0.evaluate((tt) => window.setT(tt, true), (F + 3) / FPS);
  const b = await p0.screenshot({ clip: kes, type: 'png' });
  const ilkOlay = Math.min(...kayit.filter((k) => k.vurus === v.id).map((k) => k.t));
  gorselDenetim.push({ id: v.id, sesKare: F, olayKare: Math.round(ilkOlay * FPS), fark: Math.round(ilkOlay * FPS) - F, degisti: !a.equals(b) });
}
await browser.close();

// ---------- Senkron denetimi (ses): konuşma izinde sessizlik bitişleri = vuruş başlangıçları ----------
const sdLog = execFileSync('bash', ['-c', `ffmpeg -hide_banner -i "${konusmaWav}" -af silencedetect=n=-40dB:d=0.1 -f null - 2>&1 | grep silence_end || true`]).toString();
const sesBaslar = [...sdLog.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);
for (const g of gorselDenetim) {
  const v = V.find((x) => x.id === g.id);
  if (!v.ses) { g.sesOlculen = null; continue; }
  const yakin = sesBaslar.reduce((a, b) => (Math.abs(b - v.bas) < Math.abs(a - v.bas) ? b : a), Infinity);
  g.sesOlculen = +yakin.toFixed(3);
  g.sesFarkKare = Math.round((yakin - v.bas) * FPS);
}
const gecti = gorselDenetim.every((g) => g.degisti && Math.abs(g.fark) <= 3 && (g.sesFarkKare == null || Math.abs(g.sesFarkKare) <= 3));
console.table(gorselDenetim);
console.log(gecti ? 'SENKRON DENETİMİ: GEÇTİ (tüm vuruşlar ±3 kare içinde)' : 'SENKRON DENETİMİ: SORUN VAR');
asama('denetim');

// =====================================================================
// 5) KURGU (ffmpeg): kareler + ses, iki geçişli loudnorm, 48 kHz AAC
// =====================================================================
const olc = execFileSync('bash', ['-c', `ffmpeg -hide_banner -i "${mixWav}" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | tail -12`]).toString();
const L = JSON.parse(olc.slice(olc.indexOf('{'), olc.lastIndexOf('}') + 1));
const ln = `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${L.input_i}:measured_TP=${L.input_tp}:measured_LRA=${L.input_lra}:measured_thresh=${L.input_thresh}:offset=${L.target_offset}:linear=true`;
run('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', resolve(KDIR, 'k%05d.jpg'), '-i', mixWav,
  '-af', `${ln},aresample=${SR_CIKIS}`, '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', String(FPS),
  '-c:a', 'aac', '-b:a', '192k', '-ar', String(SR_CIKIS), '-t', TOPLAM.toFixed(3), '-movflags', '+faststart', SON]);
asama('kodlama');

// Son dosya ölçümü: entegre loudness, gerçek tepe, A/V süre farkı
const sonOlc = execFileSync('bash', ['-c', `ffmpeg -hide_banner -i "${SON}" -map 0:a -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | tail -12`]).toString();
const SL = JSON.parse(sonOlc.slice(sonOlc.indexOf('{'), sonOlc.lastIndexOf('}') + 1));
const akisSure = (sel) => parseFloat(run('ffprobe', ['-v', 'error', '-select_streams', sel, '-show_entries', 'stream=duration', '-of', 'csv=p=0', SON]).toString());
const avFark = +(akisSure('a:0') - akisSure('v:0')).toFixed(3);
const sesCikis = { lufs: +SL.input_i, tepe_dBTP: +SL.input_tp, lra: +SL.input_lra, avFarkSn: avFark };
console.log('SES ÇIKIŞ ÖLÇÜMÜ:', JSON.stringify(sesCikis));
if (Math.abs(avFark) > 1 / FPS + 0.03) console.warn('UYARI: ses ve görüntü akış süreleri 1 kareden fazla farklı');

// =====================================================================
// 6) KONTROL SAYFASI: her vuruşun ortasından bir kare
// =====================================================================
const KK = resolve(OUT, 'kontrol'); rmSync(KK, { recursive: true, force: true }); mkdirSync(KK, { recursive: true });
const etiketli = V.map((v, i) => {
  const son = i < V.length - 1 ? V[i + 1].bas : TOPLAM;
  const orta = (v.bas + son) / 2, f = resolve(KK, `${String(i).padStart(2, '0')}.png`);
  run('ffmpeg', ['-v', 'error', '-y', '-ss', orta.toFixed(3), '-i', SON, '-frames:v', '1', '-vf', 'scale=480:270', f]);
  return ['-label', `${v.id} ${v.sahne} @${orta.toFixed(1)}s`, f];
}).flat();
run('montage', [...etiketli, '-tile', '5x', '-geometry', '+8+8', '-pointsize', '18', '-background', '#dddddd', KONTROL]);
asama('kontrol');

const ozet = { sesHiz: SES_HIZ, cbAyar: CB_AYAR, enUzunSessizlik, yenidenUretilen: ttsOlcum.filter((o) => o.secilen_seed !== 1).length, konusanVurus: konusan.length, tts: (process.env.TTS_MOTOR || 'chatterbox').toLowerCase(),
  ttsOlcum: ttsOlcum.map((o) => ({ id: o.id, seed: o.secilen_seed, temiz: o.temiz, oran_medyana: o.oran_medyana, kuyruk: o.kuyruk_kirpildi, stt: o.stt?.benzerlik })),
  cikti: SON, sure: +ffsure(SON).toFixed(2), vurus: V.length, kare: KARE, kontrol: KONTROL, senkron: gecti, yerlesim: sorunlar, rakam: rakamDenetim, etiket: etiketDenetim, ortaBos: enUzunBos, meta: META, sesCikis, asamaSureleri: SURE,
  cizelge: V.map((v) => ({ id: v.id, sahne: v.sahne, bas: v.bas, sure: v.sure ?? null, kelimeEslesti: v.eslesti ?? null })) };
writeFileSync(resolve(OUT, 'zaman-cizelgesi.json'), JSON.stringify({ ...ozet, olaylar, sfx, denetim: gorselDenetim }, null, 2));
console.log('AŞAMA SÜRELERİ (sn):', JSON.stringify(SURE));
console.log(JSON.stringify({ cikti: SON, sure: ozet.sure, senkron: gecti, etiket: etiketDenetim.gecti, yerlesim: sorunlar.length, rakam: yabanci.length === 0 }));
