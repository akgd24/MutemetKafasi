// Dosya okuyucu: her biçimden aranabilir metin çıkarır. Tanımadığını da olduğu gibi saklatır.
import { unzipSync, strFromU8 } from 'fflate';
import { sade, tarihCoz } from './cekirdek.js';

/* ---------- Gömülü motorlar (gzip + base64, ilk kullanımda açılır) ---------- */
const acik = {};
async function kaynak(ad) {
  if (acik[ad]) return acik[ad];
  const el = document.getElementById(`k-${ad}`);
  const ham = Uint8Array.from(atob(el.textContent.trim()), (c) => c.charCodeAt(0));
  acik[ad] = new Uint8Array(await new Response(new Blob([ham]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  return acik[ad];
}
const jsUrl = async (ad) => URL.createObjectURL(new Blob([await kaynak(ad)], { type: 'text/javascript' }));

let pdfSozu; let pdfHatasi;
const pdfMotoru = () => (pdfSozu ||= (async () => {
  const lib = await import(await jsUrl('pdf'));
  const isci = new Worker(await jsUrl('pdfis')); lib.GlobalWorkerOptions.workerPort = isci;
  pdfHatasi = new Promise((_, no) => { isci.onerror = () => { pdfSozu = null; no(new Error('PDF motoru açılamadı')); }; }); pdfHatasi.catch(() => {});
  return lib;
})().catch((e) => { pdfSozu = null; throw e; }));
class GomuluVeri { async fetch({ filename }) { return (await kaynak(filename.replace(/\W/g, ''))).slice(); } }
const pdfAc = async (bayt) => { const l = await pdfMotoru(); return Promise.race([pdfHatasi, l.getDocument({ data: bayt.slice(), isEvalSupported: false, useWorkerFetch: false, wasmUrl: 'g/', BinaryDataFactory: GomuluVeri }).promise]); };

let ocrSozu; let ocrIlerleme = () => {};
const ocrMotoru = () => (ocrSozu ||= (async () => {
  const { createWorker } = await import('tesseract.js');
  return createWorker([{ code: 'tur', data: await kaynak('tur') }], 1, {
    workerPath: await jsUrl('ocris'), workerBlobURL: false, cacheMethod: 'none',
    logger: (m) => { if (m.status === 'recognizing text') ocrIlerleme(m.progress); }, errorHandler: (e) => console.warn('OCR:', e),
  });
})().catch((e) => { ocrSozu = null; throw e; }));
async function tani(gorsel, ilerle) { const w = await ocrMotoru(); ocrIlerleme = ilerle || (() => {}); return (await w.recognize(gorsel)).data.text; }

/* ---------- Yardımcılar ---------- */
export const uzanti = (ad) => (ad.match(/\.([^.\\/]{1,8})$/)?.[1] || '').toLowerCase();
export function yaziCoz(b) {
  if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(b);
  if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder('utf-16be').decode(b);
  try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return new TextDecoder('windows-1254').decode(b); }
}
const xml = (s) => new DOMParser().parseFromString(s, 'text/xml');
const hepsi = (d, ad) => [...d.getElementsByTagNameNS('*', ad)];
export function htmlMetni(s) {
  const d = new DOMParser().parseFromString(s, 'text/html');
  d.querySelectorAll('script,style,noscript,nav,header,footer,aside,form,iframe,svg,button').forEach((e) => e.remove());
  d.querySelectorAll('br').forEach((e) => e.replaceWith('\n'));
  d.querySelectorAll('p,div,li,tr,h1,h2,h3,h4,h5,h6,section,article,table').forEach((e) => e.append('\n'));
  d.querySelectorAll('td,th').forEach((e) => e.append('\t'));
  const kok = d.querySelector('article,main,[role=main]'); const t = (e) => e.textContent.replace(/[ \t]*\n\s*/g, '\n').replace(/[ \u00a0]{2,}/g, ' ').trim();
  return kok && t(kok).length > 200 ? t(kok) : t(d.body);
}
const rtfMetni = (s) => s.replace(/\{\\\*?\\?(?:fonttbl|colortbl|stylesheet|info|pict|generator)[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/g, '')
  .replace(/\\u(-?\d+) ?\??/g, (_, n) => String.fromCharCode((+n + 65536) % 65536))
  .replace(/\\'([0-9a-f]{2})/gi, (_, h) => new TextDecoder('windows-1254').decode(new Uint8Array([parseInt(h, 16)])))
  .replace(/\\(par|line)\b ?/g, '\n').replace(/\\tab\b ?/g, '\t').replace(/\\[a-z]+-?\d* ?/gi, '').replace(/[{}]/g, '').trim();
/** Eski ikili biçimler (.doc, .xls, .msg): okunabilir yazı parçalarını toplar. */
function hamYazi(b) {
  const al = (s) => (s.match(/[\p{L}\p{N}][\p{L}\p{N}\p{P} \t₺€$%+=]{7,}/gu) || []).filter((x) => { const h = (x.match(/[a-zA-ZçğıöşüÇĞİÖŞÜ0-9 ]/g) || []).length; return h / x.length > 0.85; });
  const u16 = al(new TextDecoder('utf-16le').decode(b)).join('\n');
  const tek = al(new TextDecoder('windows-1254').decode(b)).join('\n');
  return (u16.length > 80 && u16.length > tek.length / 6 ? u16 : tek).slice(0, 200000);
}

/* ---------- ZIP tabanlılar ---------- */
const TAVAN = 250e6;
function zipAc(b, sec) {
  let toplam = 0;
  return unzipSync(b, { filter: (f) => { if (sec && !sec(f.name)) return false; toplam += f.originalSize; if (toplam > TAVAN) throw new Error('Arşiv açılamayacak kadar büyük (250 MB üstü).'); return true; } });
}
function zipAdlari(b) { const a = []; unzipSync(b, { filter: (f) => { if (!f.name.endsWith('/')) a.push({ ad: f.name, boyut: f.originalSize }); return false; } }); return a; }
const sirali = (o) => Object.keys(o).sort((a, b) => (+a.match(/(\d+)\.xml$/)?.[1] || 0) - (+b.match(/(\d+)\.xml$/)?.[1] || 0));
const wordMetni = (s) => hepsi(xml(s), 'p').map((p) => [...p.getElementsByTagNameNS('*', '*')].map((n) => (n.localName === 't' ? n.textContent : n.localName === 'tab' && n.parentNode.localName === 'r' ? '\t' : n.localName === 'br' ? '\n' : '')).join('')).join('\n');
export const xlsxTablolari = (b) => xlsxSayfalari(b).map((s) => s.satirlar);
export function xlsxSayfalari(b) {
  const z = zipAc(b, (n) => /^xl\/(sharedStrings|styles|workbook|worksheets\/[^/]+)\.xml$|^xl\/_rels\/workbook\.xml\.rels$/.test(n));
  const bag = new Map(z['xl/_rels/workbook.xml.rels'] ? hepsi(xml(strFromU8(z['xl/_rels/workbook.xml.rels'])), 'Relationship').map((r) => [r.getAttribute('Id'), r.getAttribute('Target').replace(/^\/?(xl\/)?/, 'xl/')]) : []);
  const adlar = new Map(z['xl/workbook.xml'] ? hepsi(xml(strFromU8(z['xl/workbook.xml'])), 'sheet').map((s) => [bag.get([...s.attributes].find((a) => a.localName === 'id' && a.name !== 'id')?.value), s.getAttribute('name')]) : []);
  const paylasilan = z['xl/sharedStrings.xml'] ? hepsi(xml(strFromU8(z['xl/sharedStrings.xml'])), 'si').map((s) => hepsi(s, 't').map((t) => t.textContent).join('')) : [];
  // Tarih hücreleri sayı olarak durur; biçimi tarih olanları GG.AA.YYYY'ye çevir.
  const bic = z['xl/styles.xml'] && xml(strFromU8(z['xl/styles.xml'])); const ozel = new Map(bic ? hepsi(bic, 'numFmt').map((f) => [f.getAttribute('numFmtId'), f.getAttribute('formatCode')]) : []);
  const tarihMi = bic ? hepsi(hepsi(bic, 'cellXfs')[0] || bic, 'xf').map((x) => { const i = x.getAttribute('numFmtId'); return (+i >= 14 && +i <= 17) || +i === 22 || /[yd]/i.test((ozel.get(i) || '').replace(/"[^"]*"|\[[^\]]*\]|\\./g, '')); }) : [];
  const deger = (c, v) => (tarihMi[+c.getAttribute('s')] && c.getAttribute('s') !== null && tarihCoz(v) ? tarihCoz(v).split('-').reverse().join('.') : v);
  return sirali(z).filter((n) => n.includes('worksheets/')).map((n) => ({ ad: adlar.get(n) || 'Sayfa', satirlar: hepsi(xml(strFromU8(z[n])), 'row').map((r) => {
    const satir = [];
    for (const c of hepsi(r, 'c')) {
      const harf = (c.getAttribute('r') || '').replace(/\d/g, ''); let i = 0; for (const h of harf) i = i * 26 + h.charCodeAt(0) - 64;
      const v = hepsi(c, 'v')[0]?.textContent ?? ''; const t = c.getAttribute('t');
      satir[harf ? i - 1 : satir.length] = t === 's' ? paylasilan[+v] ?? '' : t === 'inlineStr' ? hepsi(c, 't').map((x) => x.textContent).join('') : t && t !== 'n' ? v : deger(c, v);
    }
    return Array.from(satir, (x) => x ?? '');
  }) }));
}
const odfMetni = (s) => {
  const d = xml(s); const tablo = hepsi(d, 'table-row');
  if (tablo.length) return tablo.map((r) => hepsi(r, 'table-cell').map((c) => c.textContent).join('\t').trimEnd()).filter(Boolean).join('\n');
  return [...d.getElementsByTagNameNS('*', '*')].filter((e) => ['p', 'h'].includes(e.localName)).map((e) => e.textContent).join('\n');
};
async function zipMetni(b, sec) {
  const adlar = zipAdlari(b).map((x) => x.ad); const var_ = (re) => adlar.some((a) => re.test(a));
  if (var_(/^word\/document\.xml$/)) { const z = zipAc(b, (n) => /^word\/(document|header\d*|footnotes)\.xml$/.test(n)); return { metin: Object.keys(z).sort((a) => (a.includes('header') ? -1 : 1)).map((n) => wordMetni(strFromU8(z[n]))).join('\n') }; }
  if (var_(/^xl\/workbook\.xml$/)) return { metin: xlsxTablolari(b).map((t) => t.map((s) => s.join('\t')).join('\n')).join('\n\n') };
  if (var_(/^ppt\/presentation\.xml$/)) { const z = zipAc(b, (n) => /^ppt\/slides\/[^/]+\.xml$/.test(n)); return { metin: sirali(z).map((n) => hepsi(xml(strFromU8(z[n])), 'p').map((p) => hepsi(p, 't').map((t) => t.textContent).join('')).join('\n')).join('\n\n') }; }
  if (adlar.includes('content.xml')) {
    const s = strFromU8(zipAc(b, (n) => n === 'content.xml')['content.xml']); const d = xml(s);
    // UYAP .udf: belgenin tüm metni kökteki tek <content> öğesindedir.
    if (!s.includes('office:document-content')) return { metin: hepsi(d, 'content')[0]?.textContent || d.documentElement.textContent };
    return { metin: odfMetni(s) };
  }
  if (var_(/\.opf$/)) { const z = zipAc(b, (n) => /\.x?html?$/i.test(n)); return { metin: Object.values(z).map((v) => htmlMetni(yaziCoz(v))).join('\n\n') }; }
  // e-Yazışma paketi (.eyp) ve düz arşiv: önce üst yazı, yoksa ilk okunabilir belge.
  const oku1 = adlar.filter((a) => /\.(pdf|docx|udf|odt|txt)$/i.test(a)).sort((a, c) => /ustyazi/i.test(sade(c)) - /ustyazi/i.test(sade(a)));
  const liste = adlar.slice(0, 200).join('\n');
  if (oku1[0]) { const ic = zipAc(b, (n) => n === oku1[0])[oku1[0]]; const r = await oku(ic, oku1[0], { ocr: false, derin: 1 }); return { metin: `${r.metin}\n\n${liste}`, not: `Metin "${oku1[0].split('/').pop()}" içinden okundu.` }; }
  return { metin: liste };
}

/* ---------- E-posta ---------- */
const ikili = (b) => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return s; };
const bayta = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0) & 255);
const kodCoz = (b, k) => { try { return new TextDecoder(k || 'utf-8').decode(b); } catch { return yaziCoz(b); } };
const qp = (s) => s.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
const b64c = (s) => { try { return atob(s.replace(/[^A-Za-z0-9+/=]/g, '')); } catch { return ''; } };
const baslikCoz = (s = '') => s.replace(/\?=\s+=\?/g, '?==?').replace(/=\?([^?]+)\?([bq])\?([^?]*)\?=/gi, (_, k, t, v) => kodCoz(bayta(/b/i.test(t) ? b64c(v) : qp(v.replace(/_/g, ' '))), k));
export function postaCoz(b) {
  const ekler = []; const metinler = []; let html = '';
  const gez = (s, ust) => {
    const i = s.search(/\r?\n\r?\n/); const bas = (i < 0 ? s : s.slice(0, i)).replace(/\r?\n[ \t]+/g, ' '); const govde = i < 0 ? '' : s.slice(i).replace(/^\r?\n\r?\n/, '');
    const B = {}; for (const l of bas.split(/\r?\n/)) { const m = l.match(/^([\w-]+):\s*(.*)$/); if (m) B[m[1].toLowerCase()] ??= m[2]; }
    const tur = B['content-type'] || 'text/plain'; const p = (a, k = tur) => k.match(new RegExp(`${a}\\*?="?([^";]+)`, 'i'))?.[1];
    if (/^multipart/i.test(tur) && p('boundary')) { govde.split(`--${p('boundary')}`).slice(1).forEach((x) => { if (!x.startsWith('--')) gez(x.replace(/^\r?\n/, '')); }); return ust ? B : null; }
    const k = (B['content-transfer-encoding'] || '').toLowerCase(); const v = bayta(k.includes('base64') ? b64c(govde) : k.includes('quoted') ? qp(govde) : govde);
    const ad = baslikCoz(p('filename', B['content-disposition'] || '') || p('name') || '');
    if (ad || /attachment/i.test(B['content-disposition'] || '')) ekler.push({ ad: ad || 'ek', bayt: v });
    else if (/text\/html/i.test(tur)) html ||= htmlMetni(kodCoz(v, p('charset'))); else if (/^text\//i.test(tur)) metinler.push(kodCoz(v, p('charset')));
    return B;
  };
  const B = gez(ikili(b), true) || {};
  return { konu: baslikCoz(B.subject), kimden: baslikCoz(B.from), tarih: B.date || '', metin: metinler.join('\n').trim() || html, ekler };
}

/* ---------- Ana giriş ---------- */
const GORSEL = /^(png|jpe?g|jfif|webp|bmp|gif|avif)$/; const YAZI = /^(txt|csv|tsv|json|xml|md|log|ini|yml|yaml|ics|vcf|sql|srt|tex|svg)$/;
export const gorselMi = (ad) => GORSEL.test(uzanti(ad));
const pk = (b) => b[0] === 0x50 && b[1] === 0x4b && b[2] === 3;
const pdfMi = (b) => ikili(b.subarray(0, 1024)).includes('%PDF-');
export const zipMi = pk;

/**
 * Metni çıkarır. Dönen: { metin, yontem: 'metin'|'ocr'|'ham'|'yok', not }
 * Okuma başarısızlığı hata fırlatmaz: dosya her durumda saklanabilir, nedeni `not` söyler.
 */
export async function oku(b, ad, { ocr = true, ilerle = () => {}, sayfaSiniri = 10, derin = 0 } = {}) {
  const u = uzanti(ad); const son = (metin, yontem = 'metin', not = '') => ({ metin: String(metin || '').slice(0, 400000), yontem: String(metin || '').trim() ? yontem : 'yok', not });
  try {
    if (pdfMi(b)) return await pdfOku(b, { ocr, ilerle, sayfaSiniri, son });
    if (gorselMi(ad)) return ocr ? son(await tani(new Blob([b]), (p) => ilerle(`Yazı tanınıyor %${Math.round(p * 100)}`)), 'ocr', 'Görüntüden okundu; rakamları kontrol edin.') : son('');
    if (pk(b)) { if (derin) return son(''); const r = await zipMetni(b); return son(r.metin, 'metin', r.not); }
    if (u === 'eml') { const p = postaCoz(b); return son(`Konu: ${p.konu}\nKimden: ${p.kimden}\n\n${p.metin}${p.ekler.length ? `\n\nEkler: ${p.ekler.map((e) => e.ad).join(', ')}` : ''}`); }
    if (/^(x?html?|mht|mhtml)$/.test(u)) return son(u.startsWith('mht') ? postaCoz(b).metin : htmlMetni(yaziCoz(b)));
    if (u === 'rtf' || ikili(b.subarray(0, 5)) === '{\\rtf') return son(rtfMetni(ikili(b)));
    if (YAZI.test(u)) return son(yaziCoz(b));
    if (/^(doc|xls|ppt|msg|dot|wps)$/.test(u)) return son(hamYazi(b), 'ham', 'Eski ikili biçim: yazılar kabaca çıkarıldı. Kesin metin için dosyayı yeni biçimde kaydedip ekleyin.');
    if (b.length && !b.subarray(0, 4000).includes(0) && b.length < 5e6) return son(yaziCoz(b));
    return son('', 'yok', 'Bu biçimin içi okunamıyor; dosya olduğu gibi saklandı.');
  } catch (e) {
    const m = String(e?.message || e);
    return son('', 'yok', /password/i.test(m + e?.name) ? 'PDF parolalı; metni okunamadı, dosya saklandı.' : `Metin okunamadı (${m.slice(0, 120)}); dosya saklandı.`);
  }
}
/** İlk sayfanın küçük resmi. */
export async function pdfKapak(b, en = 640) {
  const d = await pdfAc(b);
  try { const p = await d.getPage(1); const v = p.getViewport({ scale: en / p.getViewport({ scale: 1 }).width }); const c = document.createElement('canvas'); c.width = v.width; c.height = v.height; await p.render({ canvas: c, canvasContext: c.getContext('2d'), viewport: v }).promise; return c; } finally { d.loadingTask.destroy?.(); }
}
async function pdfOku(b, { ocr, ilerle, sayfaSiniri, son }) {
  const d = await pdfAc(b);
  try {
    const sayfa = [];
    for (let i = 1; i <= d.numPages; i++) {
      ilerle(`Sayfa ${i}/${d.numPages}`);
      const c = await (await d.getPage(i)).getTextContent(); let s = ''; let y = null; let x2 = 0;
      for (const o of c.items) {
        if (o.str === undefined) continue;
        const [, , , , x, yy] = o.transform;
        if (y !== null && Math.abs(yy - y) > 3 && !s.endsWith('\n')) s += '\n'; else if (y !== null && x - x2 > 12 && s && !/\s$/.test(s)) s += '  ';
        s += o.str; if (o.hasEOL && !s.endsWith('\n')) s += '\n'; y = yy; x2 = x + o.width;
      }
      sayfa.push(s);
    }
    const metin = sayfa.join('\n\n');
    if (metin.replace(/\s/g, '').length >= 25 * Math.min(d.numPages, 4) || !ocr) return son(metin);
    const n = Math.min(d.numPages, sayfaSiniri); const okunan = [];
    for (let i = 1; i <= n; i++) {
      const p = await d.getPage(i); const v0 = p.getViewport({ scale: 1 }); const v = p.getViewport({ scale: Math.min(3, 2200 / Math.max(v0.width, v0.height)) });
      const c = document.createElement('canvas'); c.width = v.width; c.height = v.height;
      await p.render({ canvas: c, canvasContext: c.getContext('2d'), viewport: v }).promise;
      okunan.push(await tani(c, (q) => ilerle(`Taranmış sayfa ${i}/${n} · %${Math.round(q * 100)}`)));
    }
    return son(okunan.join('\n\n'), 'ocr', `Taranmış PDF; yazı görüntüden okundu, rakamları kontrol edin.${n < d.numPages ? ` İlk ${n} sayfa okundu (toplam ${d.numPages}).` : ''}`);
  } finally { d.loadingTask.destroy?.(); }
}
/** Paketlerin (zip, eyp, eml) içindeki dosyalar. */
export function icindekiler(b, ad) {
  if (uzanti(ad) === 'eml') return postaCoz(b).ekler.map((e) => ({ ad: e.ad, boyut: e.bayt.length, al: () => e.bayt }));
  if (!pk(b) || /^(docx|xlsx|pptx|xlsm|docm|od[tsp]|udf|epub)$/.test(uzanti(ad))) return [];
  return zipAdlari(b).filter((f) => !/(^|\/)(\[Content_Types\]\.xml|_rels\/)/.test(f.ad)).slice(0, 300).map((f) => ({ ...f, al: () => zipAc(b, (n) => n === f.ad)[f.ad] }));
}
