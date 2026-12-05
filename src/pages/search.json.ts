import { getPosts, getNews, getColumns, getPersonal } from '../utils';
import { ARACLAR } from '../data/araclar';
import { NAV } from '../site.config';

export async function GET() {
  const [posts, news, columns, kisisel] = await Promise.all([getPosts(), getNews(), getColumns(), getPersonal()]);
  const pages = NAV.filter((n) => n.href !== '/' && n.href !== '/blog' && n.href !== '/haberler');
  const data = [
    ...ARACLAR.map((a) => ({ kind: 'Araç', url: a.href, title: a.title, text: a.desc + ' ' + (a.keywords ?? ''), tags: [a.tag, a.kitle] })),
    ...posts.map((p) => ({ kind: 'Yazı', url: `/blog/${p.id}`, title: p.data.title, text: p.data.description, tags: [...p.data.tags, ...(p.data.category ? [p.data.category] : [])] })),
    ...news.map((n) => ({ kind: 'Haber', url: `/haberler/${n.id}`, title: n.data.title, text: n.data.summary, tags: n.data.tags })),
    ...columns.map((c) => ({ kind: 'Köşe yazısı', url: `/kose-yazarlari/${c.data.author.id}/${c.id}`, title: c.data.title, text: c.data.description, tags: c.data.tags })),
    ...kisisel.map((k) => ({ kind: 'Kişisel', url: `/kisisel-alanim/${k.id}`, title: k.data.title, text: k.data.description, tags: k.data.tags })),
    ...pages.map((n) => ({ kind: 'Sayfa', url: n.href, title: n.label, text: '', tags: [] })),
  ];
  return new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } });
}
