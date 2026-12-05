// Paylaşım görselleri (1200×630): kapak görseli olmayan her yazı ve haber için derleme sırasında otomatik üretilir.
// WhatsApp, X ve LinkedIn'de bağlantı paylaşıldığında bu görsel görünür.
import sharp from 'sharp';
import { getPosts, getNews, getColumns, getAuthors, formatDate } from '../../utils';

type Card = { title: string; label: string; date?: Date };

export async function getStaticPaths() {
  const [posts, news, columns, authors] = await Promise.all([getPosts(), getNews(), getColumns(), getAuthors()]);
  const name = (id: string) => authors.find((a) => a.id === id)?.data.name ?? 'Köşe yazısı';
  return [
    { params: { slug: 'site' }, props: { title: 'Maaşınızı, haklarınızı ve kamu mali işlemlerini anlaşılır kılıyoruz.', label: 'Rehberler · Hesap araçları · Şablonlar' } },
    ...posts.map((p) => ({ params: { slug: `blog/${p.id}` }, props: { title: p.data.title, label: p.data.category ?? 'Blog', date: p.data.date } })),
    ...news.map((n) => ({ params: { slug: `haberler/${n.id}` }, props: { title: n.data.title, label: `Haber · ${n.data.category}`, date: n.data.date } })),
    ...columns.map((c) => ({ params: { slug: `kose-yazarlari/${c.data.author.id}/${c.id}` }, props: { title: c.data.title, label: name(c.data.author.id), date: c.data.date } })),
  ];
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]!));

function wrap(text: string, max: number, lines: number) {
  const out: string[] = [];
  let cur = '';
  for (const w of text.split(/\s+/)) {
    if ((cur + ' ' + w).trim().length > max && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
  }
  if (cur) out.push(cur);
  if (out.length > lines) { out.length = lines; out[lines - 1] = out[lines - 1].replace(/\s*\S*$/, '') + '…'; }
  return out;
}

export async function GET({ props }: { props: Card }) {
  const long = props.title.length > 70;
  const size = long ? 54 : 64;
  const lines = wrap(props.title, long ? 34 : 28, 4);
  const lh = size * 1.18;
  const y0 = 350 - ((lines.length - 1) * lh) / 2;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f2744"/><stop offset="1" stop-color="#1d4373"/></linearGradient></defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <rect x="0" y="0" width="14" height="630" fill="#c2410c"/>
  <circle cx="1090" cy="110" r="220" fill="#ffffff" opacity=".04"/>
  <g transform="translate(80 64) scale(1.1)">
    <rect width="64" height="64" rx="14" fill="#c2410c"/>
    <path d="M21 64V47C15.4 43 11.5 36.8 11.5 29.5 11.5 17.4 21.6 7.5 34 7.5c11.6 0 19.8 8.5 19.8 18.8l4.2 8.5c.7 1.4-.3 3.2-1.9 3.2h-2.3v6.7c0 2.5-2 4.5-4.5 4.5H43V64z" fill="#fff"/>
    <path d="M22 21.5h20M22 28.5h20M22 35.5h11" stroke="#c2410c" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="42.5" cy="38" r="7.5" fill="#0f2744" stroke="#fff" stroke-width="2"/>
    <path d="M39.2 38.2l2.3 2.3 4.3-4.7" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  <text x="170" y="114" font-family="DejaVu Sans, Inter, Arial, sans-serif" font-size="34" font-weight="700" fill="#fff">Mutemet<tspan fill="#fb923c">Kafası</tspan></text>
  <text x="80" y="${y0 - lh - 6}" font-family="DejaVu Sans, Inter, Arial, sans-serif" font-size="24" font-weight="700" letter-spacing="2" fill="#fb923c">${esc(props.label.toLocaleUpperCase('tr-TR'))}</text>
  ${lines.map((l, i) => `<text x="80" y="${y0 + i * lh}" font-family="DejaVu Sans, Inter, Arial, sans-serif" font-size="${size}" font-weight="700" fill="#ffffff">${esc(l)}</text>`).join('\n  ')}
  <text x="80" y="566" font-family="DejaVu Sans, Inter, Arial, sans-serif" font-size="24" fill="#c3cfdf">${esc(new URL(import.meta.env.SITE).host)}${props.date ? '  ·  ' + esc(formatDate(props.date)) : ''}</text>
</svg>`;
  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
}
