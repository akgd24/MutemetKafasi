// Her şeyi tek HTML dosyasına gömer: dist/Muhurdar.html
import { build } from 'esbuild';
import { readFileSync as oku, writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const M = 'node_modules/';
const js = (await build({ entryPoints: ['src/uygulama.js'], bundle: true, minify: true, write: false, format: 'iife', target: 'es2022', platform: 'browser', legalComments: 'none', loader: { '.ps1': 'text' } })).outputFiles[0].text;

// tesseract.js 7.0.0: gömülü dil verisi verildiğinde dil kodu yerine verinin kendisini birleştiriyor.
const ocris = oku(`${M}tesseract.js/dist/worker.min.js`, 'utf8'); const hatali = '"string"==typeof t?t:t.data})).join("+")';
if (ocris.split(hatali).length !== 2) throw new Error('tesseract.js değişmiş: dil kodu yamasını gözden geçirin.');

// file:// sayfasında modül türü işçi açılamadığından PDF işçisi klasik betiğe çevrilir.
const pdfis = (await build({ entryPoints: [`${M}pdfjs-dist/legacy/build/pdf.worker.min.mjs`], bundle: true, minify: true, write: false, format: 'iife', target: 'es2022', logLevel: 'error', define: { 'import.meta.url': '"g/"' } })).outputFiles[0].contents;

const kaynaklar = {
  pdf: oku(`${M}pdfjs-dist/legacy/build/pdf.min.mjs`), pdfis,
  jbig2wasm: oku(`${M}pdfjs-dist/wasm/jbig2.wasm`), openjpegwasm: oku(`${M}pdfjs-dist/wasm/openjpeg.wasm`), qcms_bgwasm: oku(`${M}pdfjs-dist/wasm/qcms_bg.wasm`),
  // Çekirdek, işçinin başına eklenir: file:// altında işçi başka betik yükleyemez.
  ocris: Buffer.concat([oku(`${M}tesseract.js-core/tesseract-core-simd-lstm.wasm.js`), Buffer.from('\n;self.TesseractCore=TesseractCore;\n' + ocris.replace(hatali, () => hatali.replace('t.data', 't.code')))]),
  tur: oku(`${M}@tesseract.js-data/tur/4.0.0_best_int/tur.traineddata.gz`),
};
const gomulu = Object.entries(kaynaklar).map(([a, b]) => `<script type="text/plain" id="k-${a}">${gzipSync(b, { level: 9 }).toString('base64')}</script>`).join('\n');
const yazi = (paket, ad, agirlik) => ['latin-ext', 'latin'].map((k) => `@font-face{font-family:"${ad} Variable";font-weight:${agirlik};font-display:swap;src:url(data:font/woff2;base64,${oku(`${M}@fontsource-variable/${paket}/files/${paket}-${k}-wght-normal.woff2`).toString('base64')}) format("woff2");unicode-range:${k === 'latin' ? 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+FEFF,U+FFFD' : 'U+0100-0130,U+0132-0151,U+0154-02BA,U+1E00-1E9F,U+1EF2-1EFF,U+20A0-20AB,U+20AD-20C0'}}`).join('');
const css = yazi('bricolage-grotesque', 'Bricolage Grotesque', '200 800') + yazi('instrument-sans', 'Instrument Sans', '400 700') + oku('src/stil.css', 'utf8');
// Güvenlik kuralı: sayfa hiçbir ağ adresine bağlanamaz.
const csp = "default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' blob:; worker-src blob:; connect-src blob: data:; img-src blob: data:; media-src blob: mediastream:; frame-src blob:; style-src 'unsafe-inline'; font-src data:; base-uri 'none'; form-action 'none'";
const simge = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#c4107a"/><g fill="none" stroke="#fff" stroke-width="1.6"><circle cx="16" cy="16" r="11.500"/><path d="M9 20v-8l7 6 7-6v8"/></g></svg>');
const html = `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>Mühürdar</title><link rel="icon" href="${simge}">
<style>${css}</style>
<!-- Açık kaynak bileşenler: pdf.js, tesseract.js (Apache-2.0); fflate, tur dil verisi (MIT); Bricolage Grotesque, Instrument Sans (OFL-1.1). -->
${gomulu}
</head><body>
<script>${js.replace(/<\/script/gi, '<\\/script')}</script></body></html>`;
mkdirSync('dist', { recursive: true }); writeFileSync('dist/Muhurdar.html', html);
console.log(`dist/Muhurdar.html · ${(html.length / 1048576).toFixed(1)} MB`);
