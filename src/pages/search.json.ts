import { getPosts, getNews } from '../utils';
export async function GET() {
  const [posts, news] = await Promise.all([getPosts(), getNews()]);
  const data = [
    ...posts.map((p) => ({ kind: 'Yazı', url: `/blog/${p.id}`, title: p.data.title, text: p.data.description, tags: p.data.tags })),
    ...news.map((n) => ({ kind: 'Haber', url: `/haberler/${n.id}`, title: n.data.title, text: n.data.summary, tags: n.data.tags })),
  ];
  return new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } });
}
