// Shorts üretici v2: vuruş (beat) tabanlı, sese birebir senkron animasyonlu video.
//
// Kullanım:
//   node uret-v2.mjs bolum1-v2.json [cikti.mp4] [kontrol.png]
//
// Seslendirme motoru (sesten bağımsız; TTS çağrısı tek fonksiyonda: seslendir()):
//   TTS_MOTOR=chatterbox (varsayılan) Chatterbox Multilingual (MIT), chatterbox_toplu.py ile; CB_PYTHON=<venv>/bin/python
//                    CB_EX=1.1 CB_CFG=0.3 CB_TEMP=0.8 ("B ayarı"), her vuruşta seed 1; aykırı süre/kuyruk/tekrar
//                    çıkarsa seed 2–5 ile yeniden üretir ve kırpar (ayrıntı: chatterbox_toplu.py). Metin olduğu gibi verilir.
//   TTS_MOTOR=mms    facebook/mms-tts-tur (ticari kullanıma kapalı lisans), MMS_HIZ=1.05, MMS_GURULTU=0.7, sabit seed
//   TTS_MOTOR=piper  PIPER_MODEL=/yol/model.onnx (PIPER_AYAR="--length-scale 0.95 --noise-scale 0.75 --noise-w-scale 1.0")
//   TTS_MOTOR=komut  TTS_KOMUT='benim-tts --out "$CIKTI" --text "$METIN"'  (bash ile; $METIN ve $CIKTI ortam değişkeni)
//
// Akış: 1) her vuruş ayrı seslendirilir, temizlenir, baş/son sessizliği kırpılır, süresi ffprobe ile ölçülür
//       2) zaman çizelgesi = vuruş başlangıçları (+ vuruşlar arası 0.12–0.35 sn boşluk)
//       3) tek HTML sahne + Web Animations API; her olay kendi vuruşunun başlangıcına göre gecikmeli
//       4) Playwright ile deterministik kare üretimi (30 fps, 1080x1920, JPEG 92), ffmpeg ile video
//       5) ses: konuşma + kısa efektler + çok düşük altyapı (JS ile sentez), iki geçişli loudnorm I=-14 TP=-1
//       6) kalite kontrolü: ses başlangıcı / görsel değişiklik eşleşmesi (±3 kare), taşma denetimi, kontrol sayfası
//       7) rakam denetimi: ekrandaki metin hiçbir karede değişmez (sayaç yok; sayılar ölçek/solma/vurgu ile
//          doğrudan son değeriyle girer) ve ekrandaki her rakam senaryoda (altyazı ya da B.rakamlar) bulunmalıdır.
//          'say' animasyonu kaldırıldı: kullanılırsa üretim hata ile durur.
// Bölüme özel CSS: JSON'da "css" alanı (motor CSS'inin sonuna eklenir).
// Kapak: JSON'da isteğe bağlı "kapak": {"vurus": "b17"} -> <cikti>-kapak.png (vuruş sonu, altyazısız).
// Ara dosyalar: ./cikti/<bolum>/ (git'e girmez).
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
const FPS = 30, W = 1080, H = 1920, SR = 44100;

const jsonYol = resolve(process.argv[2] || resolve(HERE, 'bolum1-v2.json'));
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

// =====================================================================
// 1) SESLENDİRME: tek giriş noktası. Motor değişirse yalnızca burası değişir.
// =====================================================================
const CB_PY = process.env.CB_PYTHON || '/tmp/claude-0/s/139681778161/scratchpad/cb/venv/bin/python';
const CB_KILIT = process.env.CB_KILIT || '/tmp/claude-0/s/139681778161/scratchpad/cb/chatterbox.lock';
// İsteğe bağlı: vuruşta "ses_alternatif": ["..."] (aynı anlam ve rakam, farklı yazım). Seçim kapısı bunları da dener.
const SES_ALTERNATIF = new Map();
const CB_AYAR = { exaggeration: +(process.env.CB_EX || 1.1), cfg_weight: +(process.env.CB_CFG || 0.3), temperature: +(process.env.CB_TEMP || 0.8) };
function seslendir(metinler) {
  const motor = (process.env.TTS_MOTOR || 'chatterbox').toLowerCase();
  const ayar = motor === 'mms' ? `${process.env.MMS_HIZ || '1.05'}|${process.env.MMS_GURULTU || '0.7'}`
    : motor === 'chatterbox' ? `v4|${JSON.stringify(CB_AYAR)}|hiz${process.env.SES_HIZ || 1.12}`
    : motor === 'piper' ? `${process.env.PIPER_MODEL}|${process.env.PIPER_AYAR || ''}` : process.env.TTS_KOMUT;
  const isler = metinler.map((metin) => {
    const alt = SES_ALTERNATIF.get(metin);
    const h = createHash('sha1').update(`${motor}|${ayar}|${metin}` + (alt ? `|${alt.join('|')}` : '')).digest('hex').slice(0, 12);
    return { metin, cikti: resolve(OUT, 'tts', `${motor}-${h}.wav`) };
  });
  const eksik = isler.filter((i) => !existsSync(i.cikti));
  if (eksik.length) {
    console.log(`TTS (${motor}): ${eksik.length} vuruş seslendiriliyor`);
    if (motor === 'chatterbox') {
      // Model bir kez yüklenir; tüm vuruşlar (ve gerekirse yeniden denemeler) tek süreçte üretilir. Metin olduğu gibi gider.
      const lst = resolve(OUT, 'tts', 'liste-cb.json');
      writeFileSync(lst, JSON.stringify(eksik.map((i) => ({ metin: i.metin, alternatif: SES_ALTERNATIF.get(i.metin) || [], cikti: i.cikti, hece: hece(i.metin) }))));
      // Ortak kilit: makinede aynı anda tek Chatterbox/STT süreci (süreç başına ~5 GB bellek). flock sırayla bekletir.
      execFileSync('flock', [CB_KILIT, CB_PY, resolve(HERE, 'chatterbox_toplu.py'), lst, JSON.stringify(CB_AYAR), resolve(HERE, 'cikti', '_cb-ham'), String(process.env.SES_HIZ || 1.12)], { stdio: ['ignore', 'inherit', 'inherit'], env: { ...process.env, TQDM_DISABLE: '1' } });
    } else if (motor === 'mms') {
      // Model bir kez yüklenir, tüm vuruşlar aynı süreçte üretilir (her vuruşta sabit seed).
      const py = resolve(OUT, 'tts', 'mms_toplu.py');
      writeFileSync(py, `import sys, json, torch, scipy.io.wavfile as w
from transformers import VitsModel, AutoTokenizer
m=VitsModel.from_pretrained("facebook/mms-tts-tur"); t=AutoTokenizer.from_pretrained("facebook/mms-tts-tur")
m.config.speaking_rate=float(sys.argv[2]); m.config.noise_scale=float(sys.argv[3])
for i in json.load(open(sys.argv[1], encoding="utf-8")):
    torch.manual_seed(1)
    with torch.no_grad(): a=m(**t(i["metin"],return_tensors="pt")).waveform[0].numpy()
    w.write(i["cikti"], m.config.sampling_rate, a)
`);
      const lst = resolve(OUT, 'tts', 'liste.json');
      writeFileSync(lst, JSON.stringify(eksik.map((i) => ({ metin: trKucuk(i.metin), cikti: i.cikti }))));
      const [hiz, gur] = ayar.split('|');
      run('python3', [py, lst, hiz, gur], { stdio: ['ignore', 'ignore', 'pipe'] });
    } else if (motor === 'piper') {
      if (!process.env.PIPER_MODEL) throw new Error('PIPER_MODEL gerekli');
      const ek = (process.env.PIPER_AYAR || '--length-scale 0.95 --noise-scale 0.75 --noise-w-scale 1.0').split(/\s+/).filter(Boolean);
      for (const i of eksik) run('python3', ['-m', 'piper', '-m', process.env.PIPER_MODEL, '-f', i.cikti, ...ek], { input: i.metin });
    } else if (motor === 'komut') {
      if (!process.env.TTS_KOMUT) throw new Error('TTS_KOMUT gerekli');
      for (const i of eksik) run('bash', ['-c', process.env.TTS_KOMUT], { env: { ...process.env, METIN: i.metin, CIKTI: i.cikti } });
    } else throw new Error(`Bilinmeyen TTS_MOTOR: ${motor}`);
  }
  return isler.map((i) => i.cikti);
}

// WAV (pcm_s16le, mono) okuyucu -> Float32Array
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
// Ondalık kısım: başında sıfır varsa rakam rakam okunur (1,0232 -> bir virgül sıfır iki üç iki)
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
// Sayılar seste yazıyla okunur: 'ses' alanında rakam olamaz (altyazı 'alt' rakamla yazılır).
for (const v of konusan) if (/\d/.test(v.ses)) throw new Error(`vuruş ${v.id}: 'ses' içinde rakam var, yazıyla yaz: ${v.ses}`);
// "virgül" geçen vuruşlara otomatik alternatif: kısa duraklı okuma ("dokuz, virgül, kırk dokuz"). Anlam/rakam aynı.
for (const v of konusan) if (!v.ses_alternatif && / virgül /.test(v.ses)) v.ses_alternatif = [v.ses.replace(/,? virgül /g, ', virgül, ')];
for (const v of konusan) if (v.ses_alternatif?.length) {
  for (const a of v.ses_alternatif) if (/\d/.test(a)) throw new Error(`vuruş ${v.id}: ses_alternatif içinde rakam var: ${a}`);
  SES_ALTERNATIF.set(v.ses, v.ses_alternatif);
}
const hamlar = seslendir(konusan.map((v) => v.ses));
// Chatterbox kalite ölçümleri (varsa): vuruş başına seçilen seed, süre/hece oranı, kuyruk kırpma
const ttsOlcum = konusan.map((v, i) => (existsSync(hamlar[i] + '.json') ? { id: v.id, ...JSON.parse(readFileSync(hamlar[i] + '.json', 'utf8')) } : null)).filter(Boolean);
if (ttsOlcum.length) {
  console.table(ttsOlcum.map((o) => ({ id: o.id, seed: o.secilen_seed, temiz: o.temiz, hece: o.hece, sn: o.konusma_sn, oran: o.oran, medyana: o.oran_medyana, kuyruk: o.kuyruk_kirpildi, deneme: o.denemeler.length })));
  const supheli = ttsOlcum.filter((o) => !o.temiz);
  if (supheli.length) console.warn('UYARI: temiz aday bulunamayan vuruşlar (elle dinlenmeli): ' + supheli.map((o) => o.id).join(', '));
}
// Vuruş içi: baş/son sessizlik kırpılır; cümle içi duraklar (Chatterbox virgüllerde uzun durur) 0,22 sn'ye indirilir;
// SES_HIZ (varsayılan 1.12) ile perdeyi bozmadan hızlandırılır (atempo). Hepsi zaman çizelgesinden ÖNCE: senkron bozulmaz.
const SES_HIZ = +(process.env.SES_HIZ || 1.12);
const TEMIZ = 'highpass=f=80:poles=2,' +
  'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.02,areverse,' +
  'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.06,areverse,' +
  'silenceremove=stop_periods=-1:stop_duration=0.3:stop_threshold=-40dB:stop_silence=0.22,' +
  `atempo=${SES_HIZ}`;
konusan.forEach((v, i) => {
  v.wav = resolve(OUT, `vurus-${v.id}.wav`);
  run('ffmpeg', ['-v', 'error', '-y', '-i', hamlar[i], '-af', TEMIZ, '-ar', String(SR), '-ac', '1', '-c:a', 'pcm_s16le', '-map_metadata', '-1', '-fflags', '+bitexact', v.wav]);
  v.sure = ffsure(v.wav);
  v.pcm = wavOku(v.wav);
  // 18 ms fade-in/out: vuruş uçlarında tık kalmasın
  const F = Math.round(SR * 0.018);
  for (let i = 0; i < F && i < v.pcm.length / 2; i++) { const g = i / F; v.pcm[i] *= g; v.pcm[v.pcm.length - 1 - i] *= g; }
});

// Vuruş içi duraklamalar (virgül vb.) -> altyazı kelime zamanları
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

// Vuruş arası boşluk doğal konuşma ritmiyle: cümle içi (virgül, iki nokta, noktalamasız) 0,20 sn;
// cümle sonu (. ? !) 0,38 sn; kapanış kartından önceki son vuruş 0,45 sn. (JSON'daki 'bosluk' artık kullanılmaz.)
const BOSLUK_IC = +(process.env.BOSLUK_IC || 0.2), BOSLUK_SON = +(process.env.BOSLUK_SON || 0.38);
let t = B.basla ?? 0.12;
V.forEach((v, i) => {
  v.bas = +t.toFixed(3);
  if (v.ses) {
    Object.assign(v, kelimeZamanlari(v));
    const sonCumle = /[.?!]["')]?$/.test(v.ses.trim());
    v.bosluk = V[i + 1] && !V[i + 1].ses ? 0.45 : sonCumle ? BOSLUK_SON : BOSLUK_IC;
    t += v.sure + v.bosluk;
  } else { v.kel = []; v.z = []; t += v.sure; }
});
const TOPLAM = +t.toFixed(3);
const enUzunSessizlik = Math.max(...V.filter((v) => v.ses).map((v) => v.bosluk));
const KARE = Math.ceil(TOPLAM * FPS);
const olayZamani = (v, o) => +(v.bas + (o.kelime != null ? v.z[o.kelime][0] : 0) + (o.gecikme || 0)).toFixed(3);
for (const v of V) for (const o of v.olaylar || []) {
  if (o.anim === 'say') throw new Error(`'say' (sayaç) animasyonu kaldırıldı (vuruş ${v.id}, öğe ${o.oge}): sayılar ara değerlerden geçmez, 'vurgu' / 'olcek' / 'gir' kullan`);
  if (o.kelime != null && !v.z?.[o.kelime]) throw new Error(`vuruş ${v.id}: kelime ${o.kelime} yok (${v.kel?.length} kelime)`);
}
const olaylar = V.flatMap((v) => (v.olaylar || []).map((o) => ({ ...o, vurus: v.id, t: olayZamani(v, o) })));
const sfx = V.flatMap((v) => (v.sfx || []).map((o) => ({ ...o, vurus: v.id, t: olayZamani(v, o) })));
console.log(`Zaman çizelgesi: ${V.length} vuruş, toplam ${TOPLAM.toFixed(2)} sn, ${KARE} kare`);
if (TOPLAM > 50) console.warn('UYARI: süre 50 saniyeyi aşıyor, metni kısalt');
if (TOPLAM < 35) console.warn('UYARI: süre 35 saniyenin altında');

// ---------- Ses miksi (konuşma + efekt + altyapı), JS ile sentez ----------
const N = Math.ceil(TOPLAM * SR) + SR / 2;
const konusma = new Float32Array(N);
for (const v of konusan) { const o = Math.round(v.bas * SR); v.pcm.forEach((x, i) => { if (o + i < N) konusma[o + i] += x; }); }
let tohum = 12345; const rnd = () => ((tohum = (tohum * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;
const EFEKT = {
  // "küt": aşağı kayan alçak ton + kısa gürültü darbesi
  kut: (s) => { const f = 55 + 70 * Math.exp(-s * 30); return 0.9 * Math.sin(2 * Math.PI * f * s) * Math.exp(-s * 13) + 0.35 * rnd() * Math.exp(-s * 80); },
  // kalem çizgisi: kısa, yumuşak zarflı yüksek gürültü
  cizik: (s) => (s < 0.24 ? 0.32 * rnd() * Math.sin(Math.PI * s / 0.24) ** 2 : 0),
  tik: (s) => 0.5 * Math.sin(2 * Math.PI * 1150 * s) * Math.exp(-s * 55) + 0.25 * Math.sin(2 * Math.PI * 2300 * s) * Math.exp(-s * 80),
  ding: (s) => 0.32 * Math.sin(2 * Math.PI * 880 * s) * Math.exp(-s * 4.5) + 0.18 * Math.sin(2 * Math.PI * 1320 * s) * Math.exp(-s * 6) + 0.1 * Math.sin(2 * Math.PI * 1760 * s) * Math.exp(-s * 8),
  kapanis: (s) => [174.61, 220.00, 261.63, 349.23].reduce((a, f) => a + 0.16 * Math.sin(2 * Math.PI * f * s), 0) * Math.min(1, s / 0.01) * Math.exp(-s * 1.6) + 0.6 * Math.sin(2 * Math.PI * 70 * s) * Math.exp(-s * 10),
};
const EFEKT_SURE = { kut: 0.6, cizik: 0.25, tik: 0.15, ding: 1.4, kapanis: 2.8 };
const efekt = new Float32Array(N);
for (const e of sfx) {
  const o = Math.round(e.t * SR), n = Math.round(EFEKT_SURE[e.tip] * SR);
  // cizik için basit tiz geçiren (kalem sesine yaklaştırır)
  let onceki = 0, oncekiX = 0;
  for (let i = 0; i < n && o + i < N; i++) {
    let x = EFEKT[e.tip](i / SR);
    if (e.tip === 'cizik') { const y = 0.85 * (onceki + x - oncekiX); oncekiX = x; onceki = y; x = y; }
    efekt[o + i] += x;
  }
}
// Altyapı: yumuşak akor pedi (Am - F - C - G), 4 sn/akor, hafif detune, çapraz geçişli
// Altyapı (video-ses-standardi.md §8, Deniz Kurt): Dm – B♭ – F – C, 76 BPM'de 2 ölçü = 6,32 sn/akor, 1 sn kosinüs geçiş,
// ±4 cent detune, her şey < 1,2 kHz. Seri kimliği: bölümler aynı tonda, akor sırasına seri numarasına göre farklı yerden girer.
const AKOR = [[146.83, 174.61, 220.00], [116.54, 146.83, 174.61], [87.31, 174.61, 220.00], [130.81, 164.81, 196.00]];
const AKOR_SURE = 6.32, AKOR_BAS = ((parseInt(String(B.seri || '1'), 10) || 1) - 1) % 4;
const muzik = new Float32Array(N);
for (let i = 0; i < N; i++) {
  const s = i / SR, k = s / AKOR_SURE, idx = Math.floor(k) + AKOR_BAS, fr = k - Math.floor(k), g0 = 1 - 1 / AKOR_SURE;
  const kar = fr < g0 ? 0 : (1 - Math.cos(Math.PI * (fr - g0) / (1 - g0))) / 2; // son 1 sn bir sonraki akora geç
  let x = 0;
  for (const [ai, g] of [[idx, 1 - kar], [idx + 1, kar]]) {
    if (g <= 0) continue;
    for (const f of AKOR[ai % 4]) x += g * (Math.sin(2 * Math.PI * f * s) + Math.sin(2 * Math.PI * (f * 1.0023) * s) + 0.25 * Math.sin(2 * Math.PI * 2 * f * s));
  }
  const nefes = 0.85 + 0.15 * Math.sin(2 * Math.PI * s / 6);
  muzik[i] = x * nefes * Math.min(1, s / 1.5);
}
// Seviyeler: konuşmanın etkin RMS'ine göre. Altyapı -24 dB, kapanışta -16 dB'ye çıkar, sonda söner.
const rmsEtkin = (x) => { let s = 0, n = 0; for (const v of x) if (Math.abs(v) > 0.02) { s += v * v; n++; } return Math.sqrt(s / Math.max(1, n)); };
const rmsTum = (x) => { let s = 0; for (const v of x) s += v * v; return Math.sqrt(s / x.length); };
// Ece'nin konuşma zincirinden zamanı bozmayan kısım (../ses/isle.sh, konusma profili): de-esser + hafif kompresör.
// Sessizlik kısaltma ve dynaudnorm uygulanmaz (senkronu / ritmi bozar). Birleşik konuşma izine uygulanır.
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
// Ducking: konuşma zarfı (10 ms pencere, atak 60 ms / bırakma 350 ms). Konuşma altında -26 dB, araların -19 dB.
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
const kapBas = V.at(-1).bas;
const mix = new Float32Array(N);
for (let i = 0; i < N; i++) {
  const s = i / SR;
  const db = s < kapBas ? -19 - 7 * duck[i] : -19 + 3 * Math.min(1, (s - kapBas) / 0.4);
  const son = Math.max(0, Math.min(1, (TOPLAM - s) / 1.2));
  mix[i] = konusma[i] + efekt[i] * kR * 0.9 + muzik[i] * (kR / mR) * 10 ** (db / 20) * son;
}
// Son 0,3 sn tüm karışım yumuşakça söner (dosya sonunda tık olmasın)
{ const F = Math.round(SR * 0.3), son = Math.round(TOPLAM * SR); for (let i = Math.max(0, son - F); i < N; i++) mix[i] *= Math.max(0, (son - i) / F); }
let tepe = 0; for (const v of mix) tepe = Math.max(tepe, Math.abs(v));
for (let i = 0; i < N; i++) mix[i] *= 0.89 / tepe;
const konusmaWav = resolve(OUT, 'konusma.wav'), mixWav = resolve(OUT, 'mix.wav');
wavYaz(konusmaWav, konusma.map((x) => x * 0.89 / tepe));
wavYaz(mixWav, mix);

// =====================================================================
// 3) SAHNE SAYFASI (tek HTML, Web Animations API)
// =====================================================================
const css = `
@font-face{font-family:Lora;font-weight:700;src:url(${font('lora', 'lora-latin-ext-700-normal.woff2')}) format('woff2');unicode-range:U+0100-024F}
@font-face{font-family:Lora;font-weight:700;src:url(${font('lora', 'lora-latin-700-normal.woff2')}) format('woff2')}
${[400, 600, 700, 800].map((w) => `@font-face{font-family:Inter;font-weight:${w};src:url(${font('inter', `inter-latin-ext-${w}-normal.woff2`)}) format('woff2');unicode-range:U+0100-024F}
@font-face{font-family:Inter;font-weight:${w};src:url(${font('inter', `inter-latin-${w}-normal.woff2`)}) format('woff2')}`).join('\n')}
*{box-sizing:border-box;margin:0}
html,body{width:${W}px;height:${H}px}
body{background:#fbfaf7;color:#1c1917;font:400 40px/1.35 Inter,sans-serif;position:relative;overflow:hidden}
#izgara{position:absolute;inset:-120px;background-image:linear-gradient(rgba(15,39,68,.055) 2px,transparent 2px),linear-gradient(90deg,rgba(15,39,68,.055) 2px,transparent 2px);background-size:60px 60px}
.seri{position:absolute;left:64px;top:162px;font:800 34px Inter;background:#0f2744;color:#fff;padding:12px 22px;border-radius:14px;z-index:20}
.marka{position:absolute;left:180px;top:172px;font:700 34px Lora,serif;color:#1c1917;z-index:20}.marka span{color:#c2410c}
#damga{position:absolute;right:56px;top:158px;transform:rotate(-7deg);border:6px solid #c2410c;color:#c2410c;font:800 30px/1.1 Inter;padding:12px 18px;text-align:center;border-radius:10px;background:rgba(251,250,247,.94);z-index:22}
.sahne{position:absolute;inset:0;z-index:5}
#sc-kapanis{background:#0f2744;color:#fff;z-index:40}
.ana{position:absolute;left:72px;right:72px;top:300px;height:960px;display:flex;flex-direction:column;justify-content:center;gap:44px}
.etiket{font:800 38px Inter;color:#c2410c;letter-spacing:.06em;text-transform:uppercase}
.ust{font:700 92px/1.08 Lora,serif;letter-spacing:-.01em}
.dev{font:700 210px/1 Lora,serif;letter-spacing:-.02em}
.buyuk-etiket{font-size:64px;letter-spacing:.04em}
.tur{color:#c2410c}.kirmizi{color:#dc2626}.yesil{color:#15803d}
.row{display:flex;align-items:center}
.islem{font-size:150px;display:flex;gap:34px;align-items:baseline;white-space:nowrap}
.islem span{display:inline-block}
.op-dev{position:relative;display:inline-block;font-size:280px}
.ok-dev{font:400 190px/1 Inter;color:#78716c;display:inline-block}
svg path{fill:none;stroke-linecap:round;stroke-linejoin:round}
.cizik{position:absolute;inset:8% -6%;width:112%;height:84%}.cizik path{stroke:#dc2626;stroke-width:16}
.zincir{display:flex;flex-direction:column;align-items:center}
.kutu{width:360px;text-align:center;border:5px solid #0f2744;border-radius:24px;padding:14px 0;font:700 112px/1.1 Lora,serif;background:#fff}
.tur-kutu{border-color:#c2410c;color:#c2410c}
.zok{position:relative;width:100%;height:150px;display:flex;justify-content:center}
.zok svg{width:60px;height:150px}.zok path{stroke:#1c1917;stroke-width:6}
.zyuzde{position:absolute;left:calc(50% + 60px);top:34px;font:800 48px Inter;color:#c2410c}
.znot{position:absolute;left:calc(50% + 60px);top:92px;font:600 34px Inter;color:#57534e;white-space:nowrap}
.satir{display:flex;justify-content:space-between;align-items:center;font:700 84px Lora,serif;padding:26px 28px;border-radius:22px;white-space:nowrap}
.yazi{position:relative;display:inline-block}
.ustcizgi{position:absolute;left:-2%;width:104%;top:50%;height:18px;transform:translateY(-30%)}.ustcizgi path{stroke:#dc2626;stroke-width:6}
.isr{font:800 92px Inter;display:inline-block}
.ay{display:grid;grid-template-columns:repeat(6,1fr);gap:16px;position:relative}
.ayk{height:170px;border-radius:18px;border:5px solid #0f2744;color:#0f2744;display:flex;flex-direction:column;align-items:center;justify-content:center;font:800 34px Inter}
.ayk.bos{border-style:dashed;border-color:#c2410c;color:#c2410c}.ayk.bos i{font:700 64px/1 Lora,serif;font-style:normal}
.xr{position:absolute;top:50%;margin-top:-26px;width:52px;height:52px;border-radius:50%;background:#c2410c;color:#fff;font:800 36px/52px Inter;text-align:center;z-index:2}
.sonuc{display:flex;flex-direction:column;align-items:flex-start;gap:26px}
#a-949{position:relative;display:inline-block}
.altcizgi{position:absolute;left:0;width:100%;bottom:-22px;height:18px}.altcizgi path{stroke:#c2410c;stroke-width:7}
.rozet{background:#0f2744;color:#fff;font:700 34px Inter;padding:12px 22px;border-radius:12px}
.not{font:600 36px Inter;color:#57534e}
#sc-kapanis .ust{font-size:104px;color:#fff}
.kalt{font:400 44px/1.4 Inter;color:#cbd5e1}
#alt{position:absolute;left:50px;right:50px;bottom:400px;text-align:center;z-index:30}
.altsatir{display:none;background:rgba(15,39,68,.95);color:#fff;border-radius:24px;padding:20px 30px;font:700 54px/1.25 Inter;max-width:100%}
.altsatir .k{color:rgba(255,255,255,.5)}.altsatir .k.gecti{color:#fff}.altsatir .k.simdi{color:#fbbf24}
${B.css || ''}
`;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sahneSirasi = [...new Set(V.map((v) => v.sahne))];
const VERI = {
  toplam: TOPLAM,
  vuruslar: V.map((v) => ({ id: v.id, sahne: v.sahne, bas: v.bas, kel: v.kel, z: v.z })),
  olaylar, sahneler: sahneSirasi,
};
const html = `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><style>${css}</style></head><body>
<div id="izgara"></div>
<div class="seri">${esc(B.seri)}</div><div class="marka">Mutemet<span>Kafası</span></div>
${sahneSirasi.map((s) => `<div class="sahne" id="sc-${s}">${B.sahneler[s]}</div>`).join('\n')}
<div id="damga">${B.damga?.metin || 'EN AZ<br>KESİN DEĞİL'}</div>
<div id="alt">${V.map((v) => `<div class="altsatir" id="alt-${v.id}">${v.kel.map((k) => `<span class="k">${esc(k)}</span>`).join(' ')}</div>`).join('')}</div>
<script>
const VERI = ${JSON.stringify(VERI)};
const DAMGA_Y = ${B.damga?.y ?? 1030}; // büyük damganın dikey merkezi (px)
const ms = (s) => s * 1000;
const EASE = 'cubic-bezier(.2,.8,.2,1)';
const anims = [], kayit = [];
const ilk = new Set();
function ekle(el, kf, o, vurus) {
  // Bir öğenin ilk animasyonu 'both' (başlamadan önce gizli), sonrakiler 'forwards' (öncekini ezmesin)
  const fill = o.fill || (ilk.has(el) ? 'forwards' : 'both'); ilk.add(el);
  const a = el.animate(kf, { easing: EASE, ...o, fill }); a.pause(); anims.push(a);
  if (vurus) kayit.push({ vurus, t: o.delay / 1000 });
  return a;
}
function damgaKoord() {
  const el = document.getElementById('damga'), r = el.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  return { dx: 540 - cx, dy: DAMGA_Y - cy, S: 2.3 };
}
const ANIM = {
  gir: (el, s) => [[{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }], { delay: ms(s), duration: 350 }],
  'gir-sol': (el, s) => [[{ opacity: 0, transform: 'translateX(-50px)' }, { opacity: 1, transform: 'none' }], { delay: ms(s), duration: 330 }],
  olcek: (el, s) => [[{ opacity: 0, transform: 'scale(.55)' }, { opacity: 1, transform: 'scale(1.07)', offset: .7 }, { opacity: 1, transform: 'scale(1)' }], { delay: ms(s), duration: 380 }],
  parla: (el, s) => [[{ transform: 'scale(1)' }, { transform: 'scale(1.12)', color: '#c2410c', offset: .45 }, { transform: 'scale(1)' }], { delay: ms(s), duration: 520 }],
  soluk: (el, s) => [[{ color: '#a8a29e' }], { delay: ms(s), duration: 300 }],
  ciz: (el, s) => { el.setAttribute('pathLength', '1'); el.style.strokeDasharray = '1'; return [[{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay: ms(s), duration: 380 }]; },
  doldur: (el, s) => [[{ backgroundColor: 'rgba(15,39,68,0)', color: '#0f2744' }, { backgroundColor: 'rgba(15,39,68,1)', color: '#ffffff' }], { delay: ms(s), duration: 260 }],
  titre: (el, s) => [[{ transform: 'none' }, { transform: 'translateX(-12px) rotate(-3deg)' }, { transform: 'translateX(12px) rotate(3deg)' }, { transform: 'translateX(-8px) rotate(-2deg)' }, { transform: 'translateX(8px) rotate(2deg)' }, { transform: 'none' }], { delay: ms(s), duration: 600, iterations: 2, easing: 'ease-in-out' }],
  buyu: (el, s) => [[{ transform: 'scale(1)' }, { transform: 'scale(1.1)', color: '#c2410c' }], { delay: ms(s), duration: 500, fill: 'forwards' }],
  // Sayılar için: son değeriyle doğrudan, büyükten oturarak girer (ara değer yok)
  vurgu: (el, s) => [[{ opacity: 0, transform: 'scale(1.6)', filter: 'blur(6px)' }, { opacity: 1, transform: 'scale(.94)', filter: 'blur(0)', offset: .65 }, { opacity: 1, transform: 'scale(1)', filter: 'blur(0)' }], { delay: ms(s), duration: 420 }],
  dus: (el, s) => [[{ opacity: 0, transform: 'translateY(-160px)' }, { opacity: 1, transform: 'translateY(0)', offset: .6, easing: 'cubic-bezier(.5,0,1,.5)' }, { opacity: 1, transform: 'translateY(-14px)', offset: .8 }, { opacity: 1, transform: 'none' }], { delay: ms(s), duration: 520, easing: 'ease-out' }],
  // Çubuk büyümesi (alttan): yalnızca yükseklik ölçeği, içindeki etiket ayrı girer
  yuksel: (el, s) => [[{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { delay: ms(s), duration: 520 }],
  vurgula: (el, s) => [[{ boxShadow: '0 0 0 0 rgba(251,191,36,0)' }, { boxShadow: '0 0 0 14px rgba(251,191,36,.55)', offset: .5 }, { boxShadow: '0 0 0 0 rgba(251,191,36,0)' }], { delay: ms(s), duration: 700, fill: 'none' }],
  'yesil-yak': (el, s) => [[{ backgroundColor: 'rgba(21,128,61,0)' }, { backgroundColor: 'rgba(21,128,61,.12)' }], { delay: ms(s), duration: 300 }],
};
function kur() {
  // Arka plan ızgarası: çok yavaş, kesintisiz kayma
  ekle(document.getElementById('izgara'), [{ transform: 'translate(0,0)' }, { transform: 'translate(60px,60px)' }], { duration: 9000, iterations: Infinity, easing: 'linear' });
  // Sahne geçişleri (250 ms): sahne ilk vuruşunda girer, sonraki sahnenin ilk vuruşunda çıkar
  VERI.sahneler.forEach((s, i) => {
    const el = document.getElementById('sc-' + s);
    const gir = VERI.vuruslar.find((v) => v.sahne === s).bas;
    const sonraki = VERI.sahneler[i + 1] && VERI.vuruslar.find((v) => v.sahne === VERI.sahneler[i + 1]).bas;
    const ilkVurus = VERI.vuruslar.find((v) => v.sahne === s).id;
    // Yumuşak geçiş: giriş 240 ms (ease-out), çıkış 220 ms (ease-in-out, hafif küçülerek); ikisi de vuruş karesinde başlar
    if (i > 0) ekle(el, [{ opacity: 0, transform: 'translateY(28px) scale(.985)' }, { opacity: 1, transform: 'none' }], { delay: ms(gir), duration: 240, easing: 'cubic-bezier(.2,.7,.3,1)' }, ilkVurus);
    if (sonraki != null) ekle(el, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-24px) scale(.985)' }], { delay: ms(sonraki), duration: 220, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' });
  });
  const dk = damgaKoord();
  const buyuk = (sc) => 'translate(' + dk.dx + 'px,' + dk.dy + 'px) rotate(-6deg) scale(' + (dk.S * sc) + ')';
  const sirali = [...VERI.olaylar].sort((a, b) => a.t - b.t);
  for (const o of sirali) {
    if (o.anim === 'damga') {
      const d = document.getElementById('damga');
      ekle(d, [{ opacity: 0, transform: buyuk(1.45) }, { opacity: 1, transform: buyuk(.96), offset: .75, easing: 'ease-out' }, { opacity: 1, transform: buyuk(1) }], { delay: ms(o.t), duration: 240, easing: 'cubic-bezier(.55,0,1,.45)' }, o.vurus);
      // "küt" anında tüm sahne hafifçe sarsılır
      const sc = document.getElementById('sc-' + VERI.vuruslar.find((v) => v.id === o.vurus).sahne);
      ekle(sc, [{ transform: 'none' }, { transform: 'translate(0,10px)' }, { transform: 'translate(-6px,-4px)' }, { transform: 'translate(4px,2px)' }, { transform: 'none' }], { delay: ms(o.t + 0.18), duration: 220, easing: 'linear', fill: 'forwards' });
      continue;
    }
    if (o.anim === 'damga-kose') {
      ekle(document.getElementById('damga'), [{ transform: buyuk(1) }, { transform: 'rotate(-7deg)' }], { delay: ms(o.t), duration: 400, easing: 'cubic-bezier(.65,0,.35,1)' }, o.vurus);
      continue;
    }
    const el = document.getElementById(o.oge);
    if (!el) throw new Error('öğe yok: ' + o.oge);
    if (o.anim === 'kay') {
      ekle(el, ANIM['gir-sol'](el, o.t)[0], ANIM['gir-sol'](el, o.t)[1], o.vurus);
      ekle(el, [{ transform: 'translateX(0)' }, { transform: 'translateX(46px)' }, { transform: 'translateX(0)' }], { delay: ms(o.t + 0.35), duration: 1100, iterations: Infinity, easing: 'ease-in-out', fill: 'forwards' });
      continue;
    }
    if (!ANIM[o.anim]) throw new Error('bilinmeyen animasyon: ' + o.anim + ' (' + o.oge + ')');
    const [kf, op] = ANIM[o.anim](el, o.t);
    ekle(el, kf, op, o.vurus);
  }
}
window.setT = (t, izgarasiz) => {
  for (const a of anims) a.currentTime = t * 1000;
  document.getElementById('izgara').style.visibility = izgarasiz ? 'hidden' : 'visible';
  // Altyazı: o anki vuruşun ifadesi, kelime kelime vurgulanır
  let aktif = -1;
  VERI.vuruslar.forEach((v, i) => { if (t >= v.bas - 0.001) aktif = i; });
  VERI.vuruslar.forEach((v, i) => {
    const el = document.getElementById('alt-' + v.id);
    const goster = i === aktif && v.kel.length;
    el.style.display = goster ? 'inline-block' : 'none';
    if (!goster) return;
    const yt = t - v.bas, p = Math.min(1, yt / 0.12);
    el.style.transform = 'scale(' + (0.96 + 0.04 * p) + ')'; el.style.opacity = 0.4 + 0.6 * p;
    [...el.children].forEach((k, j) => { k.className = 'k' + (yt >= v.z[j][1] ? ' gecti' : yt >= v.z[j][0] ? ' simdi' : ''); });
  });
};
window.denetle = () => {
  // Yerleşim, animasyonlar bittikten sonraki (son) halde ölçülür; giriş ötelemeleri yanlış alarm vermesin
  for (const a of anims) a.currentTime = Math.max(0, (a.effect.getComputedTiming().delay || 0) + (a.effect.getComputedTiming().activeDuration === Infinity ? 0 : a.effect.getComputedTiming().activeDuration));
  const sorun = [];
  document.querySelectorAll('.ana').forEach((e) => { if (e.scrollHeight > e.clientHeight + 2) sorun.push('dikey taşma: ' + e.parentElement.id); });
  document.querySelectorAll('.sahne *').forEach((e) => { const r = e.getBoundingClientRect(); if (r.width && (r.left < 30 || r.right > 1050)) sorun.push('yatay taşma: ' + (e.id || e.className.baseVal || e.className) + ' ' + Math.round(r.left) + '-' + Math.round(r.right)); });
  document.querySelectorAll('.altsatir').forEach((e) => { e.style.display = 'inline-block'; const h = e.getBoundingClientRect().height; if (h > 190) sorun.push('altyazı 2 satırı aşıyor: ' + e.id); e.style.display = 'none'; });
  return sorun;
};
// Rakam denetimi için: ekrandaki (altyazı dahil) tüm metin; hiçbir karede değişmemeli
const METIN_SECICI = '.sahne, #damga, .seri, #alt';
window.imza = () => { let s = ''; document.querySelectorAll(METIN_SECICI).forEach((e) => { s += e.textContent + '|'; }); let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; };
// Metin düğümleri tek tek taranır (komşu öğelerin metni birbirine yapışmasın)
window.rakamlar = () => { const r = new Set(); document.querySelectorAll(METIN_SECICI).forEach((e) => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) (n.nodeValue.match(/\\d+(?:,\\d+)?/g) || []).forEach((x) => r.add(x)); }); return [...r]; };
// Orta bant (y 620–1060) doluluğu: görünür (etkin opaklık > .3) bir öğe bu banda değiyor mu?
window.ortaDolu = () => {
  const opak = (e) => { let o = 1; for (let x = e; x && x !== document.body; x = x.parentElement) { const cs = getComputedStyle(x); if (cs.display === 'none' || cs.visibility === 'hidden') return 0; o *= +cs.opacity; } return o; };
  for (const e of document.querySelectorAll('.sahne *')) {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom < 620 || r.top > 1060) continue;
    const cs = getComputedStyle(e);
    const gorsel = [...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim()) || e.tagName === 'path' || cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(cs.borderTopWidth) > 0;
    if (gorsel && opak(e) > 0.3) return true;
  }
  return false;
};
document.fonts.ready.then(() => { kur(); window.HAZIR = true; });
</script></body></html>`;
const sayfa = resolve(OUT, 'sahne.html');
writeFileSync(sayfa, html);

// =====================================================================
// 4) KARE ÜRETİMİ (Playwright, deterministik, paralel)
// =====================================================================
const KDIR = resolve(OUT, 'kareler');
rmSync(KDIR, { recursive: true, force: true }); mkdirSync(KDIR, { recursive: true });
const browser = await chromium.launch();
const ISCI = 4;
const sayfaAc = async () => {
  const p = await browser.newPage({ viewport: { width: W, height: H } });
  await p.goto(pathToFileURL(sayfa).href);
  await p.waitForFunction(() => window.HAZIR === true);
  return p;
};
const sayfalar = await Promise.all(Array.from({ length: ISCI }, sayfaAc));
const sorunlar = await sayfalar[0].evaluate(() => window.denetle());
if (sorunlar.length) console.warn('YERLEŞİM UYARILARI:\n  ' + sorunlar.join('\n  '));
const t0 = Date.now();
const imzalar = new Set();
await Promise.all(sayfalar.map(async (p, w) => {
  for (let f = w; f < KARE; f += ISCI) {
    imzalar.add(await p.evaluate((tt) => { window.setT(tt); return window.imza(); }, f / FPS));
    await p.screenshot({ path: resolve(KDIR, `k${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 });
  }
}));
console.log(`${KARE} kare ${((Date.now() - t0) / 1000).toFixed(0)} sn'de üretildi`);

// ---------- Rakam denetimi ----------
// 1) Ekran metni tüm karelerde aynı olmalı (sayaç / ara değer yok).
// 2) Ekrandaki her rakam senaryoda geçmeli: altyazı metinleri + seri + JSON'daki "rakamlar" listesi.
const izinli = new Set([...V.map((v) => v.alt || ''), B.seri, ...(B.rakamlar || []).map(String)].join(' ').match(/\d+(?:,\d+)?/g) || []);
const ekrandaki = await sayfalar[0].evaluate(() => window.rakamlar());
const yabanci = ekrandaki.filter((x) => !izinli.has(x));
const rakamDenetim = { metinSabit: imzalar.size === 1, ekrandakiRakamlar: ekrandaki.sort(), senaryodaOlmayan: yabanci };
console.log('RAKAM DENETİMİ:', JSON.stringify(rakamDenetim));
if (!rakamDenetim.metinSabit) throw new Error('RAKAM DENETİMİ: ekran metni kareler arasında değişiyor (ara değer riski)');
if (yabanci.length) throw new Error('RAKAM DENETİMİ: senaryoda olmayan rakam ekranda: ' + yabanci.join(', '));

// ---------- Orta bant doluluğu: 0,25 sn aralıkla örnekle, en uzun boş aralığı bul ----------
let bosBas = null, enUzunBos = { sure: 0, bas: null }; const bosluklar = [];
for (let tt = 0; tt <= TOPLAM; tt += 0.25) {
  await sayfalar[0].evaluate((x) => window.setT(x), tt);
  const dolu = await sayfalar[0].evaluate(() => window.ortaDolu());
  if (!dolu && bosBas === null) bosBas = tt;
  if ((dolu || tt + 0.25 > TOPLAM) && bosBas !== null) { const d = tt - bosBas; if (d >= 0.75) bosluklar.push(`${bosBas.toFixed(2)}+${d.toFixed(2)}`); if (d > enUzunBos.sure) enUzunBos = { sure: +d.toFixed(2), bas: +bosBas.toFixed(2) }; bosBas = null; }
}
console.log(`ORTA BANT: en uzun boş aralık ${enUzunBos.sure} sn` + (enUzunBos.bas != null ? ` (${enUzunBos.bas} sn'den itibaren)` : ''));
if (bosluklar.length) console.log('ORTA BANT boşlukları (>= 0,75 sn, başlangıç+süre): ' + bosluklar.join(', '));
if (enUzunBos.sure > 1.0) console.warn('UYARI: ekranın ortası 1 sn\'den uzun boş kalıyor');

// ---------- Senkron denetimi (görsel): her vuruşta F-1 ile F+3 karesi (ızgarasız, altyazı hariç) farklı olmalı ----------
const p0 = sayfalar[0];
const kayit = await p0.evaluate(() => kayit);
const gorselDenetim = [];
for (const v of V) {
  const F = Math.round(v.bas * FPS);
  const kes = { x: 0, y: 150, width: W, height: 1370 - 150 };
  await p0.evaluate((tt) => window.setT(tt, true), (F - 1) / FPS);
  const a = await p0.screenshot({ clip: kes, type: 'png' });
  await p0.evaluate((tt) => window.setT(tt, true), (F + 3) / FPS);
  const b = await p0.screenshot({ clip: kes, type: 'png' });
  const ilkOlay = Math.min(...kayit.filter((k) => k.vurus === v.id).map((k) => k.t));
  gorselDenetim.push({ id: v.id, sesKare: F, olayKare: Math.round(ilkOlay * FPS), fark: Math.round(ilkOlay * FPS) - F, degisti: !a.equals(b) });
}
// ---------- Kapak karesi (isteğe bağlı): JSON'da "kapak": {"vurus": "b17"} -> vuruşun sonundaki an, altyazısız ----------
let KAPAK = null;
if (B.kapak?.vurus) {
  const i = V.findIndex((v) => v.id === B.kapak.vurus);
  if (i < 0) throw new Error('kapak vuruşu yok: ' + B.kapak.vurus);
  const tk = B.kapak.t ?? ((i < V.length - 1 ? V[i + 1].bas : TOPLAM) - 0.1);
  KAPAK = SON.replace(/\.mp4$/, '') + '-kapak.png';
  await p0.evaluate((x) => { window.setT(x); document.getElementById('alt').style.visibility = 'hidden'; }, tk);
  await p0.screenshot({ path: KAPAK, type: 'png' });
  await p0.evaluate(() => { document.getElementById('alt').style.visibility = 'visible'; });
  console.log(`KAPAK: ${KAPAK} (${B.kapak.vurus}, ${tk.toFixed(2)} sn, altyazısız)`);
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

// =====================================================================
// 5) KURGU (ffmpeg): kareler + ses, iki geçişli loudnorm
// =====================================================================
const olc = execFileSync('bash', ['-c', `ffmpeg -hide_banner -i "${mixWav}" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | tail -12`]).toString();
const L = JSON.parse(olc.slice(olc.indexOf('{'), olc.lastIndexOf('}') + 1));
// TP hedefi -1,5: AAC kodlaması tepeyi ~0,3–0,5 dB aşırabildiği için son dosyada -1 dBTP altı kalsın (video-ses-standardi).
const ln = `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${L.input_i}:measured_TP=${L.input_tp}:measured_LRA=${L.input_lra}:measured_thresh=${L.input_thresh}:offset=${L.target_offset}:linear=true`;
run('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', resolve(KDIR, 'k%05d.jpg'), '-i', mixWav,
  '-af', `${ln},aresample=${SR}`, '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', String(FPS),
  '-c:a', 'aac', '-b:a', '192k', '-ar', String(SR), '-t', TOPLAM.toFixed(3), '-movflags', '+faststart', SON]);

// =====================================================================
// 6) KONTROL SAYFASI: her vuruşun ortasından bir kare
// =====================================================================
const KK = resolve(OUT, 'kontrol'); rmSync(KK, { recursive: true, force: true }); mkdirSync(KK, { recursive: true });
const etiketli = V.map((v, i) => {
  const son = i < V.length - 1 ? V[i + 1].bas : TOPLAM;
  const orta = (v.bas + son) / 2, f = resolve(KK, `${String(i).padStart(2, '0')}.png`);
  run('ffmpeg', ['-v', 'error', '-y', '-ss', orta.toFixed(3), '-i', SON, '-frames:v', '1', '-vf', 'scale=360:640', f]);
  return ['-label', `${v.id} @${orta.toFixed(2)}s`, f];
}).flat();
run('montage', [...etiketli, '-tile', '7x', '-geometry', '+8+8', '-pointsize', '22', '-background', '#dddddd', KONTROL]);

const ozet = { kapak: KAPAK, sesHiz: SES_HIZ, enUzunSessizlik, yenidenUretilen: ttsOlcum.filter((o) => o.secilen_seed !== 1).length, konusanVurus: konusan.length, tts: (process.env.TTS_MOTOR || 'chatterbox').toLowerCase(), ttsOlcum: ttsOlcum.map((o) => ({ id: o.id, seed: o.secilen_seed, temiz: o.temiz, oran_medyana: o.oran_medyana, kuyruk: o.kuyruk_kirpildi })), cikti: SON, sure: +ffsure(SON).toFixed(2), vurus: V.length, kare: KARE, kontrol: KONTROL, senkron: gecti, yerlesim: sorunlar, rakam: rakamDenetim, ortaBos: enUzunBos,
  cizelge: V.map((v) => ({ id: v.id, bas: v.bas, sure: v.sure ?? null, kelimeEslesti: v.eslesti ?? null })) };
writeFileSync(resolve(OUT, 'zaman-cizelgesi.json'), JSON.stringify({ ...ozet, olaylar, sfx, denetim: gorselDenetim }, null, 2));
console.log(JSON.stringify(ozet));
if (ozet.sure > 50 || ozet.sure < 35) console.warn('UYARI: süre 35–50 sn aralığının dışında');
