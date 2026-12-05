import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '../site.config';
import { getPosts, getNews, getPersonal } from '../utils';

export async function GET(context: APIContext) {
  const [posts, news, kisisel] = await Promise.all([getPosts(), getNews(), getPersonal()]);
  const items = [
    ...posts.map((p) => ({ title: p.data.title, description: p.data.description, pubDate: p.data.date, link: `/blog/${p.id}/` })),
    ...kisisel.map((k) => ({ title: `[Kişisel] ${k.data.title}`, description: k.data.description, pubDate: k.data.date, link: `/kisisel-alanim/${k.id}/` })),
    ...news.map((n) => ({ title: `[Haber] ${n.data.title}`, description: n.data.summary, pubDate: n.data.date, link: `/haberler/${n.id}/` })),
  ].sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf());
  return rss({ title: SITE.title, description: SITE.description, site: context.site!, items, customData: '<language>tr</language>' });
}
