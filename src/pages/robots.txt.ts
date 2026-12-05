// Arama motorlarına site haritasının yerini bildirir; yönetim paneli taranmaz.
export function GET() {
  const site = import.meta.env.SITE;
  return new Response(`User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${new URL('/sitemap-index.xml', site)}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
