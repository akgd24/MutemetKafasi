import { getCollection } from 'astro:content';

export const formatDate = (d: Date) =>
  d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

export const readingTime = (text = '') =>
  Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 200));

export const slugify = (s: string) =>
  s.toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u')
    .replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const visible = ({ data }: { data: { draft: boolean } }) =>
  import.meta.env.PROD ? !data.draft : true;

export async function getPosts() {
  return (await getCollection('blog', visible)).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getPersonal() {
  return (await getCollection('kisisel', visible)).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getNews() {
  return (await getCollection('haberler', visible)).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getAllTags() {
  const [posts, news] = await Promise.all([getPosts(), getNews()]);
  const map = new Map<string, { name: string; count: number }>();
  for (const e of [...posts, ...news]) for (const t of e.data.tags) {
    const k = slugify(t);
    map.set(k, { name: t, count: (map.get(k)?.count ?? 0) + 1 });
  }
  return [...map.entries()].map(([slug, v]) => ({ slug, ...v }))
    .sort((a, b) => b.count - a.count);
}

export async function getAuthors() {
  return (await getCollection('yazarlar', visible)).sort(
    (a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name, 'tr'));
}

export async function getColumns() {
  const authors = new Set((await getAuthors()).map((a) => a.id));
  return (await getCollection('koseYazilari', visible))
    .filter((c) => authors.has(c.data.author.id))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Aynı kategori ve ortak etiketlere göre en ilgili yazılar. */
export function relatedPosts<T extends { id: string; data: { tags: string[]; category?: string; date: Date } }>(post: T, all: T[], n = 3): T[] {
  const tags = new Set(post.data.tags.map(slugify));
  return all
    .filter((p) => p.id !== post.id)
    .map((p) => ({
      p,
      s: p.data.tags.filter((t) => tags.has(slugify(t))).length * 2
        + (post.data.category && p.data.category === post.data.category ? 3 : 0),
    }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || b.p.data.date.valueOf() - a.p.data.date.valueOf())
    .slice(0, n).map((x) => x.p);
}

// Yazılarda açıklama balonu gösterilmeyecek kadar genel terimler
const GLOSSARY_SKIP = new Set(['Net', 'Brüt', 'Mutemet', 'Bordro']);

/** Maaş sözlüğündeki "**Terim:** açıklama [Ayrıntı](/blog/...)" satırlarından sözlük çıkarır. */
export async function getGlossary() {
  const entry = (await getCollection('blog')).find((p) => p.id === 'maas-sozlugu');
  if (!entry?.body) return [];
  const out: { term: string; def: string; href?: string }[] = [];
  for (const line of entry.body.split('\n')) {
    const m = line.match(/^\*\*(.+?):\*\*\s*(.+)$/);
    if (!m) continue;
    const term = m[1].replace(/\s*\(.*\)\s*$/, '').trim();
    if (GLOSSARY_SKIP.has(term)) continue;
    const link = m[2].match(/\[[^\]]*\]\(([^)]+)\)/);
    const def = m[2].replace(/\s*\[[^\]]*\]\([^)]+\)\s*/g, ' ').replace(/\*\*/g, '').trim();
    out.push({ term, def, href: link?.[1] });
  }
  return out.sort((a, b) => b.term.length - a.term.length);
}

/** "### 1. Soru?" başlığı ve ardından gelen paragraftan SSS listesi çıkarır (Google SSS işaretlemesi için). */
export function extractFaq(body = '') {
  const plain = (s: string) => s.replace(/\s*\[(?:Ayrıntı|Detay|Devamı)[^\]]*\]\([^)]+\)/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_`>]/g, '').replace(/\s+/g, ' ').trim();
  const out: { q: string; a: string }[] = [];
  const re = /^###\s+(?:\d+\.\s*)?(.+\?)\s*\n+((?:(?!#)[^\n]+\n?)+)/gm;
  let m: RegExpExecArray | null;
  while ((m = re.exec(body))) {
    const a = plain(m[2]);
    if (a.length > 20) out.push({ q: plain(m[1]), a });
  }
  return out.length >= 3 ? out : [];
}
