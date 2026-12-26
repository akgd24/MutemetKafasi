// Hangi sayfa için hangi paylaşım görseli üretileceği. Yol, sayfanın adresiyle aynıdır:
// /blog/x → /og/blog/x.png (yatay) ve /kart/blog/x.png (kare)
import { SITE } from '../site.config';
import { getPosts, getNews, getAuthors, getColumns, getPersonal, readingTime, formatDate } from '../utils';
import type { Kart } from './kart';

export async function tumKartlar(): Promise<{ path: string; kart: Kart }[]> {
  const [posts, news, authors, columns, kisisel] = await Promise.all([getPosts(), getNews(), getAuthors(), getColumns(), getPersonal()]);
  return [
    { path: 'site', kart: { title: 'Maaşınızı, haklarınızı ve kamu mali işlemlerini anlaşılır kılıyoruz.', description: SITE.description, label: 'Kamu mali işlemleri rehberi', meta: `${posts.length} rehber yazı · hesap araçları` } },
    ...posts.map((p) => ({ path: `blog/${p.id}`, kart: {
      title: p.data.title, description: p.data.description, category: p.data.category,
      label: 'Rehber yazı', meta: `${readingTime(p.body)} dk okuma` } })),
    ...news.map((n) => ({ path: `haberler/${n.id}`, kart: {
      title: n.data.title, description: n.data.summary, label: `Haber · ${n.data.category}`, meta: formatDate(n.data.date) } })),
    ...kisisel.map((k) => ({ path: `kisisel-alanim/${k.id}`, kart: {
      title: k.data.title, description: k.data.description, label: 'Kişisel Alanım · Abdulkadir Değirmenci', meta: formatDate(k.data.date) } })),
    ...columns.map((c) => {
      const a = authors.find((x) => x.id === c.data.author.id);
      return { path: `kose-yazarlari/${c.data.author.id}/${c.id}`, kart: {
        title: c.data.title, description: c.data.description, label: `Köşe yazısı · ${a?.data.name ?? ''}`, meta: formatDate(c.data.date) } };
    }),
  ];
}
