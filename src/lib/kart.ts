// Paylaşım görselleri: derleme sırasında her yazı için PNG üretir (satori → SVG → resvg → PNG).
// "og": 1200x630 (WhatsApp, X, Facebook, LinkedIn önizlemesi) · "kare": 1080x1080 (Instagram)
import fs from 'node:fs';
import path from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { categoryOf } from '../site.config';

const font = (f: string) => fs.readFileSync(path.resolve('node_modules/@fontsource/inter/files', f));
const FONTS = [400, 700, 800].flatMap((weight) => ['latin', 'latin-ext'].map((sub) => ({
  // satori aynı adlı dosyalar arasında eksik harfi aramıyor: Türkçe harfler (ş, ğ, İ) latin-ext'te, ayrı adla yüklenir
  name: sub === 'latin' ? 'Inter' : 'InterExt', weight: weight as 400 | 700 | 800, style: 'normal' as const,
  data: font(`inter-${sub}-${weight}-normal.woff`),
})));

const svgUri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
const LOGO = svgUri(fs.readFileSync(path.resolve('public/logo/logo-isaret.svg'), 'utf8'));
const ORANGE = '#fb923c';
const NAVY = '#0f2744';

type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, ...children: (Node | string | false | undefined)[]): Node =>
  ({ type, props: { style: { display: 'flex', ...style }, children: children.filter(Boolean) } });
const img = (src: string, size: number): Node => ({ type: 'img', props: { src, width: size, height: size } });

export interface Kart {
  title: string;
  description?: string;
  category?: string;      // blog kategorisi (renk ve simge buradan gelir)
  label?: string;         // kategori yoksa üstte görünecek etiket (ör. "Haber · Ekonomi")
  meta?: string;          // alt satır (ör. "7 dk okuma")
}

export async function renderKart(k: Kart, format: 'og' | 'kare' = 'og'): Promise<Buffer> {
  const sq = format === 'kare';
  const W = sq ? 1080 : 1200, H = sq ? 1080 : 630, pad = sq ? 80 : 72;
  const cat = categoryOf(k.category);
  const accent = cat?.colorDark ?? ORANGE;
  const len = k.title.length;
  const titleSize = sq ? (len > 90 ? 64 : len > 60 ? 74 : 84) : (len > 90 ? 50 : len > 60 ? 58 : 66);
  const domain = new URL(import.meta.env.SITE).host;

  const icon = cat && img(svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${accent}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${cat.icon}</svg>`), sq ? 40 : 34);

  const tree = h('div', { width: W, height: H, background: NAVY, fontFamily: 'Inter, InterExt', color: '#fff', position: 'relative' },
    // sol renk şeridi + köşe ışığı
    h('div', { position: 'absolute', left: 0, top: 0, bottom: 0, width: 16, background: accent }),
    h('div', { position: 'absolute', right: -220, top: -220, width: 620, height: 620, borderRadius: 620,
      background: `radial-gradient(circle, ${accent}33 0%, ${NAVY}00 70%)` }),
    // içerik kutusu: kenar boşlukları elle hesaplanır (satori'de padding genişliğe ekleniyor)
    h('div', { position: 'absolute', left: pad + 16, top: pad - 8, width: W - 2 * pad - 16, height: H - 2 * pad + 18, flexDirection: 'column' },
      // üst: logo
      h('div', { alignItems: 'center', gap: 18 },
        img(LOGO, sq ? 72 : 60),
        h('div', { fontSize: sq ? 40 : 34, fontWeight: 800, letterSpacing: -0.5 }, 'Mutemet', h('span', { color: ORANGE }, 'Kafası')),
      ),
      // orta: kategori + başlık (+ kare formatta açıklama)
      h('div', { flexDirection: 'column', flex: 1, justifyContent: 'center', gap: sq ? 30 : 22 },
        h('div', { alignItems: 'center', gap: 14 },
          icon && h('div', { width: sq ? 64 : 54, height: sq ? 64 : 54, borderRadius: 14, alignItems: 'center', justifyContent: 'center', background: `${accent}26` }, icon),
          h('div', { fontSize: sq ? 28 : 24, fontWeight: 700, letterSpacing: 2.5, color: accent, textTransform: 'uppercase' }, cat?.name ?? k.label ?? ''),
        ),
        h('div', { fontSize: titleSize, fontWeight: 800, lineHeight: 1.14, letterSpacing: -1, lineClamp: sq ? 5 : 3 }, k.title),
        sq && k.description && h('div', { fontSize: 34, lineHeight: 1.4, color: '#c3cfdf', lineClamp: 4 }, k.description),
      ),
      // alt: adres + meta
      h('div', { alignItems: 'center', justifyContent: 'space-between', borderTop: '2px solid #ffffff22', paddingTop: sq ? 28 : 22, fontSize: sq ? 28 : 24, color: '#c3cfdf' },
        h('div', { fontWeight: 700, color: '#fff' }, domain),
        k.meta ? h('div', {}, k.meta) : h('div', {}, ''),
      ),
    ),
  );

  const svg = await satori(tree as any, { width: W, height: H, fonts: FONTS });
  return new Resvg(svg, { fitTo: { mode: 'width', value: W } }).render().asPng();
}

// Astro uç noktalarında kullanmak için
export const pngResponse = (buf: Buffer) =>
  new Response(new Uint8Array(buf), { headers: { 'Content-Type': 'image/png' } });
