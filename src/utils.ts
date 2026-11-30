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

// "Bir Dakikada Python" dersleri (ders numarasına göre sıralı)
export async function getLessons() {
  return (await getCollection('python')).sort((a, b) => a.data.no - b.data.no);
}
