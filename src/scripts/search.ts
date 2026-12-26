// Site içi arama: Türkçe karakterleri sadeleştirir, yazım hatalarına tolerans gösterir ve sonuçları sıralar.
export type Doc = { kind: string; url: string; title: string; text: string; tags: string[] };
type Indexed = Doc & { _t: string[]; _b: string[] };

export const fold = (s: string) => s.toLocaleLowerCase('tr-TR')
  .replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
  .replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u');
const words = (s: string) => fold(s).split(/[^a-z0-9]+/).filter(Boolean);

function lev(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      best = Math.min(best, cur[j]);
    }
    if (best > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

/** Bir sorgu kelimesinin bir kelime listesiyle eşleşme puanı (0 = yok). */
function match(q: string, list: string[]) {
  let s = 0;
  for (const w of list) {
    if (w === q) return 3;
    if (w.startsWith(q)) s = Math.max(s, 2.5);
    else if (q.length >= 3 && w.includes(q)) s = Math.max(s, 1.5);
    else if (q.length >= 4) {
      const max = q.length >= 7 ? 2 : 1;
      // Yazım hatası: kelimenin aynı uzunluktaki başıyla ya da tamamıyla karşılaştır
      if (lev(q, w.slice(0, q.length), max) <= max || lev(q, w, max) <= max) s = Math.max(s, 1);
    }
  }
  return s;
}

let index: Indexed[] | null = null;
let loading: Promise<Indexed[]> | null = null;
export function load() {
  if (index) return Promise.resolve(index);
  loading ??= fetch('/search.json').then((r) => r.json()).then((d: Doc[]) => (index = d.map((x) => ({
    ...x, _t: words(x.title + ' ' + x.tags.join(' ')), _b: words(x.text),
  }))));
  return loading;
}

const KIND_BONUS: Record<string, number> = { 'Araç': 1.5, 'Sayfa': 0.5 };

export function search(data: Indexed[], query: string, limit = 30): Doc[] {
  const qs = words(query);
  if (!qs.length) return [];
  const out: { d: Indexed; s: number }[] = [];
  for (const d of data) {
    let total = 0, ok = true;
    for (const q of qs) {
      const t = match(q, d._t) * 3, b = match(q, d._b);
      if (!t && !b) { ok = false; break; }
      total += Math.max(t, b);
    }
    if (ok) out.push({ d, s: total + (KIND_BONUS[d.kind] ?? 0) });
  }
  return out.sort((a, b) => b.s - a.s).slice(0, limit).map((x) => x.d);
}

export const escHtml = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

/** Sorgudaki kelimeleri metinde vurgular (Türkçe karakterlere duyarsız). */
export function highlight(text: string, query: string) {
  const qs = words(query).filter((q) => q.length >= 2);
  if (!qs.length) return escHtml(text);
  const f = fold(text);
  const marks = new Array(text.length).fill(false);
  for (const q of qs) { let i = f.indexOf(q); while (i >= 0) { for (let k = i; k < i + q.length; k++) marks[k] = true; i = f.indexOf(q, i + q.length); } }
  let html = '', open = false;
  for (let i = 0; i < text.length; i++) {
    if (marks[i] && !open) { html += '<mark>'; open = true; }
    if (!marks[i] && open) { html += '</mark>'; open = false; }
    html += escHtml(text[i]);
  }
  return open ? html + '</mark>' : html;
}
