// Excel (.xlsx) çıktısı ve Excel'den gelen tablonun kayıtlara eşlenmesi. Saf işlevler.
import { zipSync, strToU8 } from 'fflate';
import { basliklariEsle, sade, tarihCoz, gunFarki, ibanYaz, TURLER, TEKRARLAR, turBul } from './cekirdek.js';

const kacis = (s) => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const sutunHarfi = (i) => { let s = ''; for (let n = i + 1; n; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };
/** "45.250,75", "45250,75" ve "45250.75" aynı sayıdır; sayı değilse NaN. */
export function sayiCoz(v) {
  const s = String(v ?? '').replace(/\s|₺|TL/gi, ''); if (!s) return NaN;
  return Number(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : /^-?\d{1,3}(\.\d{3})+$/.test(s) ? s.replace(/\./g, '') : s);
}
const paraYaz = (v) => { const n = sayiCoz(v); return Number.isNaN(n) ? String(v) : n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };

/** sayfalar: [{ ad, sutunlar: [{ ad, tip, en }], satirlar: [[değer]] }]. Metinler formül olarak yorumlanmaz. */
export function excelYaz(sayfalar) {
  const p = {}; const adlar = [];
  for (const s of sayfalar) { const kok = s.ad.replace(/[[\]:*?/\\']/g, ' ').trim().slice(0, 28) || 'Sayfa'; let ad = kok; for (let n = 2; adlar.some((x) => x.toLocaleLowerCase('tr') === ad.toLocaleLowerCase('tr')); n++) ad = `${kok} ${n}`; adlar.push(ad); }
  sayfalar.forEach((s, i) => {
    const hucre = (v, tip, a) => {
      if (v === undefined || v === null || v === '') return '';
      if (tip === 'tarih' && /^\d{4}-\d\d-\d\d$/.test(v) && v > '1900-03-01') return `<c r="${a}" s="2"><v>${gunFarki('1899-12-30', v)}</v></c>`;
      if (tip === 'para' || tip === 'sayi') { const n = sayiCoz(v); if (Number.isFinite(n)) return `<c r="${a}"${tip === 'para' ? ' s="3"' : ''}><v>${n}</v></c>`; }
      return `<c r="${a}" s="4" t="inlineStr"><is><t xml:space="preserve">${kacis(String(v).slice(0, 32000))}</t></is></c>`;
    };
    const bas = s.sutunlar.map((x, j) => `<c r="${sutunHarfi(j)}1" s="1" t="inlineStr"><is><t>${kacis(x.ad)}</t></is></c>`).join('');
    const son = `${sutunHarfi(s.sutunlar.length - 1)}${s.satirlar.length + 1}`;
    p[`xl/worksheets/sheet${i + 1}.xml`] = strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"${i ? '' : ' tabSelected="1"'}><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${s.sutunlar.map((x, j) => `<col min="${j + 1}" max="${j + 1}" width="${x.en || 18}" customWidth="1"/>`).join('')}</cols><sheetData><row r="1">${bas}</row>${s.satirlar.map((r, n) => `<row r="${n + 2}">${r.map((v, j) => hucre(v, s.sutunlar[j].tip, `${sutunHarfi(j)}${n + 2}`)).join('')}</row>`).join('')}</sheetData><autoFilter ref="A1:${son}"/></worksheet>`);
  });
  const x = (ad, icerik) => { p[ad] = strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>${icerik}`); }; const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'; const M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  x('[Content_Types].xml', `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${adlar.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`);
  x('_rels/.rels', `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
  x('xl/workbook.xml', `<workbook xmlns="${M}" xmlns:r="${R}"><sheets>${adlar.map((a, i) => `<sheet name="${kacis(a)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`);
  x('xl/_rels/workbook.xml.rels', `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${adlar.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${adlar.length + 1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`);
  x('xl/styles.xml', `<styleSheet xmlns="${M}"><numFmts count="1"><numFmt numFmtId="164" formatCode="dd\\.mm\\.yyyy"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFC4107A"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="5"><xf xfId="0"/><xf xfId="0" fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf xfId="0" numFmtId="164" applyNumberFormat="1"/><xf xfId="0" numFmtId="4" applyNumberFormat="1"/><xf xfId="0" numFmtId="49" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`);
  return zipSync(p, { level: 6 });
}

const YON = { gelen: 'Gelen', giden: 'Giden', ic: 'Kurum içi' };
const EVRAK = [['ad', 'Evrak adı', 'metin', ['evrak', 'belge', 'belge adi']], ['konu', 'Konu', 'metin', ['konusu']], ['evrakTuru', 'Tür', 'tur', ['turu', 'evrak turu', 'belge turu']], ['kurum', 'Kurum', 'metin', ['gonderen', 'gonderen kurum', 'geldigi yer']], ['sayi', 'Sayı', 'metin', ['sayisi', 'evrak sayisi', 'evrak no']], ['tarih', 'Evrak tarihi', 'tarih', ['tarih', 'tarihi']], ['gelis', 'Geliş tarihi', 'tarih', ['gelis', 'kayit tarihi']], ['yon', 'Yön', 'yon', ['yonu', 'gelen giden']], ['sonGun', 'Son işlem günü', 'tarih', ['son gun', 'son tarih', 'termin']], ['gecerlilik', 'Geçerlilik bitişi', 'tarih', ['gecerlilik', 'gecerlilik tarihi', 'bitis tarihi']], ['etiket', 'Etiketler', 'metin', ['etiket']], ['aciklama', 'Notlar', 'metin', ['not', 'aciklama', 'dusunceler']]];
const HAT = [['baslik', 'Hatırlatma', 'metin', ['yapilacak', 'yapilacak is']], ['tarih', 'Tarih', 'tarih', ['tarihi', 'gun']], ['saat', 'Saat', 'metin', []], ['tekrar', 'Tekrar', 'tekrar', []], ['once', 'Kaç gün önce', 'once', []]];
const en = (tip) => ({ uzun: 40, tarih: 14, para: 14, sayi: 10, iban: 34, tckn: 14 })[tip] || 22;

/** Kayıtlardan sayfaları kurar. parca: 'kisi' | 'evrak' | 'hatirlatma' kümesi. Sondaki kodlar, tablo geri alındığında satırı tanımaya yarar. */
export function sayfalariKur({ kisiler, evraklar, hatirlatmalar, bolumler }, parca) {
  const s = []; const ki = new Map(kisiler.map((k) => [k.id, k])); const kod = { ad: 'Kayıt kodu', en: 20 }; const kkod = { ad: 'Kişi kodu', en: 20 };
  if (parca.has('kisi')) {
    const f = bolumler.filter((b) => !b.tekrarli).flatMap((b) => b.alanlar);
    s.push({ ad: 'Kişiler', sutunlar: [{ ad: 'Ad soyad', en: 26 }, ...f.map((x) => ({ ad: x.ad, tip: x.tip, en: en(x.tip) })), kod], satirlar: kisiler.map((k) => [k.ad, ...f.map((x) => k.d?.[x.id]), k.id]) });
    for (const b of bolumler.filter((x) => x.tekrarli)) s.push({ ad: b.ad, sutunlar: [{ ad: 'Kişi', en: 26 }, ...b.alanlar.map((x) => ({ ad: x.ad, tip: x.tip, en: en(x.tip) })), kkod, kod], satirlar: kisiler.flatMap((k) => (k.d?.[b.id] || []).map((r) => [k.ad, ...b.alanlar.map((x) => r[x.id]), k.id, r._id])) });
  }
  if (parca.has('evrak')) s.push({ ad: 'Evraklar', sutunlar: [{ ad: 'Kayıt no', en: 12 }, ...EVRAK.map(([, ad, tip]) => ({ ad, tip, en: en(tip) })), { ad: 'Kişi', en: 26 }, { ad: 'Dosya', en: 30 }, kkod, kod], satirlar: evraklar.map((e) => [e.no, ...EVRAK.map(([a]) => (a === 'evrakTuru' ? turBul(e[a]).ad : a === 'yon' ? YON[e.yon] : e[a])), ki.get(e.kisiId)?.ad, e.dosya?.ad, ki.has(e.kisiId) ? e.kisiId : '', e.id]) });
  if (parca.has('hatirlatma')) s.push({ ad: 'Hatırlatmalar', sutunlar: [...HAT.map(([, ad, tip]) => ({ ad, tip, en: en(tip) })), { ad: 'Kişi', en: 26 }, kkod, kod], satirlar: hatirlatmalar.map((h) => [h.baslik, h.tarih, h.saat, TEKRARLAR[h.tekrar || 'yok'], (h.once || [0]).join(', '), ki.get(h.kisiId)?.ad, ki.has(h.kisiId) ? h.kisiId : '', h.id]) });
  return s;
}

const duz = (s) => sade(s ?? '').replace(/[^a-z0-9]+/g, ' ').trim();
function deger(v, tip) {
  v = String(v ?? '').trim(); if (!v) return '';
  if (tip === 'tarih') return tarihCoz(v) || ''; if (tip === 'iban') return ibanYaz(v); if (tip === 'para') return paraYaz(v); if (tip === 'sayi') { const n = sayiCoz(v); return Number.isNaN(n) ? '' : String(n); }
  if (tip === 'tur') return TURLER.find((t) => duz(t.ad) === duz(v))?.id || ''; if (tip === 'yon') return Object.keys(YON).find((y) => duz(YON[y]) === duz(v)) || '';
  if (tip === 'tekrar') return Object.keys(TEKRARLAR).find((t) => duz(TEKRARLAR[t]) === duz(v)) || ''; if (tip === 'once') return [...new Set(v.split(/[,;\s]+/).map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n <= 365))];
  return v;
}
/**
 * Sayfalardaki satırları eklenecek/değişecek kayıtlara çevirir; hiçbir şeyi silmez, boş hücre mevcut bilgiyi değiştirmez.
 * Kişi yalnızca kayıt kodu, TC ya da sicil numarasıyla tanınır; ada göre bağlama ancak o adda tek kişi varsa yapılır.
 */
export function tablodanPlan(sayfalar, { kisiler, evraklar, hatirlatmalar, bolumler }, yeniId, simdi) {
  const k = new Map(kisiler.map((x) => [x.id, structuredClone(x)])); const degisen = new Map(); const evrakYeni = []; const uyari = []; const say = { kisiYeni: 0, kisi: 0, satir: 0, evrak: 0, evrakYeni: 0, hatYeni: 0, hat: 0 }; const yeniKisi = new Set();
  const isle = (kayit) => degisen.set(kayit.id, kayit); const koy = (hedef, a, v) => { if (v === '' || v === undefined || JSON.stringify(hedef[a]) === JSON.stringify(v)) return false; hedef[a] = v; return true; };
  const kisiBul = (kod, ad, ek = '') => { if (k.has(kod)) return k.get(kod); const l = [...k.values()].filter((x) => (ek && x.d?.tckn === ek) || (!ek && ad && duz(x.ad) === duz(ad))); return l.length === 1 ? l[0] : null; };
  const esle = (bas, tanim) => { const e = {}; bas.forEach((b, i) => { const t = tanim.find(([a, ad, , es]) => e[a] === undefined && (duz(ad) === duz(b) || es.includes(duz(b)))); if (t) e[t[0]] = i; }); return e; };
  const kodlar = (bas) => { const i = (...a) => bas.findIndex((b) => a.includes(duz(b))); return { kod: i('kayit kodu'), kkod: i('kisi kodu'), kisi: i('kisi', 'ad soyad', 'adi soyadi', 'personel', 'ilgili kisi'), tc: i('tc kimlik no', 'tc', 'tckn', 'tc no') }; };
  const isler = [];
  for (const s of sayfalar) {
    const dolu = s.satirlar.findIndex((r) => r.filter((x) => String(x).trim()).length > 1); if (dolu < 0) continue; let bulundu = false;
    for (let i = dolu; i < Math.min(dolu + 15, s.satirlar.length) && !bulundu; i++) {
      const bas = s.satirlar[i]; const veri = s.satirlar.slice(i + 1).filter((r) => r.some((x) => String(x ?? '').trim())); const c = kodlar(bas); const bol = bolumler.find((b) => b.tekrarli && duz(b.ad.slice(0, 28)) === duz(s.ad)); let e;
      if (bol && c.kisi >= 0) isler.push([1, () => bolumAl(bol, bas, veri, c)]);
      else if ((e = esle(bas, HAT)).baslik !== undefined && e.tarih !== undefined) isler.push([2, () => hatAl(e, veri, c)]);
      else if (((e = esle(bas, EVRAK)).ad ?? e.konu) !== undefined && (e.sayi ?? e.tarih ?? e.evrakTuru ?? e.sonGun ?? e.gelis) !== undefined) isler.push([2, () => evrakAl(e, bas, veri, c)]);
      else if ((e = basliklariEsle(bas, bolumler)).ad >= 0) isler.push([0, () => kisiAl(e, veri, c)]); else continue;
      bulundu = true;
    }
    if (!bulundu) uyari.push(`"${s.ad}" sayfasının başlıkları tanınmadı.`);
  }
  const tipler = Object.fromEntries(bolumler.filter((b) => !b.tekrarli).flatMap((b) => b.alanlar.map((a) => [a.id, a.tip])));
  function kisiAl(e, veri, c) {
    for (const r of veri) {
      const ad = [r[e.ad], e.soyad >= 0 && r[e.soyad]].filter(Boolean).map((x) => String(x).trim()).join(' ').trim(); if (!ad) continue;
      const d = Object.fromEntries(Object.entries(e.alanlar).map(([a, i]) => [a, deger(r[i], tipler[a])]).filter(([, v]) => v !== ''));
      let y = k.get(r[c.kod]) || [...k.values()].find((x) => (d.tckn && x.d?.tckn === d.tckn) || (d.sicil && x.d?.sicil === d.sicil)); const yeni = !y;
      if (yeni) { y = { id: yeniId(), tur: 'kisi', ad, d: {}, eklenme: simdi }; k.set(y.id, y); say.kisiYeni++; yeniKisi.add(y.id); isle(y); } y.d ||= {};
      const oldu = [koy(y, 'ad', ad), ...Object.entries(d).map(([a, v]) => koy(y.d, a, v))].some(Boolean); if (oldu && !yeni) { if (!degisen.has(y.id)) say.kisi++; isle(y); }
    }
  }
  function bolumAl(b, bas, veri, c) {
    const e = {}; b.alanlar.forEach((f) => { const i = bas.findIndex((x, j) => duz(x) === duz(f.ad) && j !== c.kisi && j !== c.kkod && j !== c.kod); if (i >= 0) e[f.id] = i; }); let kayip = 0;
    for (const r of veri) {
      const y = kisiBul(r[c.kkod], r[c.kisi]); if (!y) { kayip++; continue; } const l = ((y.d ||= {})[b.id] ||= []); const v = Object.fromEntries(b.alanlar.filter((f) => e[f.id] !== undefined).map((f) => [f.id, deger(r[e[f.id]], f.tip)]).filter(([, x]) => x !== '')); if (!Object.keys(v).length) continue;
      let s = l.find((x) => x._id === r[c.kod]); if (!s && l.some((x) => Object.entries(v).every(([a, d]) => x[a] === d))) continue; // aynı satır zaten var
      if (!s) { s = { _id: yeniId() }; l.push(s); } if (Object.entries(v).map(([a, d]) => koy(s, a, d)).some(Boolean)) { say.satir++; isle(y); }
    }
    if (kayip) uyari.push(`"${b.ad}" sayfasında ${kayip} satırın kişisi bulunamadı ya da aynı adda birden çok kişi var.`);
  }
  function evrakAl(e, bas, veri, c) {
    for (const r of veri) {
      const v = Object.fromEntries(EVRAK.filter(([a]) => e[a] !== undefined).map(([a, , tip]) => [a, deger(r[e[a]], tip)]).filter(([, x]) => x !== '')); const ki = kisiBul(r[c.kkod], r[c.kisi], String(r[c.tc] ?? '').trim()); if (ki) v.kisiId = ki.id;
      const m = evraklar.find((x) => x.id === r[c.kod]);
      if (m) { const y = structuredClone(m); if (Object.entries(v).map(([a, d]) => koy(y, a, d)).some(Boolean)) { say.evrak++; isle(y); } continue; }
      if (!v.ad && !v.konu) continue; v.ad ||= v.konu; say.evrakYeni++;
      evrakYeni.push({ alanlar: v, metin: bas.map((b, i) => (String(b).trim() && !/ kodu$/.test(duz(b)) && String(r[i] ?? '').trim() ? `${b}: ${r[i]}` : '')).filter(Boolean).join('\n') });
    }
  }
  function hatAl(e, veri, c) {
    for (const r of veri) {
      const v = Object.fromEntries(HAT.filter(([a]) => e[a] !== undefined).map(([a, , tip]) => [a, deger(r[e[a]], tip)]).filter(([, x]) => x !== '' && x.length !== 0)); const ki = kisiBul(r[c.kkod], r[c.kisi]); if (ki) v.kisiId = ki.id; if (v.saat && !/^([01]\d|2[0-3]):[0-5]\d$/.test(v.saat)) delete v.saat;
      const m = hatirlatmalar.find((x) => x.id === r[c.kod]) || hatirlatmalar.find((x) => x.baslik === v.baslik && x.tarih === v.tarih);
      if (m) { const y = structuredClone(m); if (Object.entries(v).map(([a, d]) => koy(y, a, d)).some(Boolean)) { say.hat++; isle(y); } } else if (v.baslik && v.tarih) { say.hatYeni++; isle({ id: yeniId(), tur: 'hatirlatma', saat: '', tekrar: 'yok', once: [0], kisiId: '', evrakId: '', ...v }); }
    }
  }
  isler.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
  return { degisen: [...degisen.values()], evrakYeni, say, uyari };
}
