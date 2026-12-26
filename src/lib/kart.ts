// Paylaşım görselleri: derleme sırasında her yazı için PNG üretir (satori → SVG → resvg → PNG).
// "og": 1200x630 (WhatsApp, X, Facebook, LinkedIn önizlemesi) · "kare": 1080x1080 (Instagram)
import fs from 'node:fs';
import path from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { categoryOf } from '../site.config';

const fdir = (pkg: string) => path.resolve('node_modules/@fontsource', pkg, 'files');
const yukle = (pkg: string, ad: string, weights: number[]) => weights.flatMap((weight) => ['latin', 'latin-ext'].map((sub) => ({
  // satori aynı adlı dosyalar arasında eksik harfi aramıyor: Türkçe harfler (ş, ğ, İ) latin-ext'te, ayrı adla yüklenir
  name: sub === 'latin' ? ad : ad + 'Ext', weight: weight as 400 | 500 | 600 | 700 | 800, style: 'normal' as const,
  data: fs.readFileSync(path.join(fdir(pkg), `${pkg}-${sub}-${weight}-normal.woff`)),
})));
const FONTS = [...yukle('inter', 'Inter', [400, 600]), ...yukle('fraunces', 'Fraunces', [700]), ...yukle('jetbrains-mono', 'Mono', [500, 700])];

const svgUri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
const LOGO = svgUri(fs.readFileSync(path.resolve('public/favicon.svg'), 'utf8'));
// Sitenin paleti (src/styles): kâğıt zemin, mürekkep yeşili, fosforlu sarı, damga kırmızısı.
const BG = '#f3efe3', SURFACE = '#fffdf6', INK = '#14211b', MARK = '#ffd23f', STAMP = '#d23f2a', MUTED = '#5b6660';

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
  const W = sq ? 1080 : 1200, H = sq ? 1080 : 630, pad = sq ? 70 : 56;
  const cat = categoryOf(k.category);
  const accent = cat?.color ?? STAMP;
  const len = k.title.length;
  const titleSize = sq ? (len > 90 ? 62 : len > 60 ? 72 : 82) : (len > 90 ? 46 : len > 60 ? 54 : 62);
  const domain = new URL(import.meta.env.SITE).host;
  const etiket = cat?.name ?? k.label ?? '';
  const mono = 'Mono, MonoExt';

  const tree = h('div', { width: W, height: H, background: BG, fontFamily: 'Inter, InterExt', color: INK, position: 'relative', flexDirection: 'column',
      backgroundImage: 'linear-gradient(#14211b0d 1px, transparent 1px), linear-gradient(90deg, #14211b0d 1px, transparent 1px)', backgroundSize: '32px 32px' },
    // üst şerit: sitenin "Güncel" bandı gibi
    h('div', { height: sq ? 58 : 50, background: INK, alignItems: 'center', paddingLeft: pad, paddingRight: pad, justifyContent: 'space-between' },
      h('div', { alignItems: 'center', gap: 16 },
        img(LOGO, sq ? 38 : 32),
        h('div', { fontFamily: 'Fraunces, FrauncesExt', fontSize: sq ? 30 : 26, fontWeight: 700, color: BG }, 'Mutemet', h('span', { color: MARK }, 'Kafası')),
      ),
      h('div', { fontFamily: mono, fontSize: sq ? 20 : 17, fontWeight: 700, color: MARK, letterSpacing: 3 }, 'SAHADAN · DAYANAKLI'),
    ),
    // orta: fiş kartı
    h('div', { flex: 1, padding: `${sq ? 60 : 34}px ${pad}px ${sq ? 60 : 34}px`, flexDirection: 'column', justifyContent: 'center' },
      h('div', { flexDirection: 'column', background: SURFACE, border: `3px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, padding: sq ? '46px 50px' : '30px 40px 32px', gap: sq ? 28 : 18 },
        h('div', { alignItems: 'center', justifyContent: 'space-between' },
          h('div', { alignItems: 'center', gap: 12, fontFamily: mono, fontSize: sq ? 22 : 19, fontWeight: 700, letterSpacing: 2.5, color: accent, textTransform: 'uppercase' },
            h('div', { width: 14, height: 14, borderRadius: 14, background: accent }), etiket),
          h('div', { fontFamily: mono, fontSize: sq ? 18 : 15, fontWeight: 700, letterSpacing: 2, color: STAMP, border: `2.5px solid ${STAMP}`, borderRadius: 6, padding: '5px 12px', transform: 'rotate(-6deg)' }, 'KONTROL EDİLDİ'),
        ),
        h('div', { fontFamily: 'Fraunces, FrauncesExt', fontSize: titleSize, fontWeight: 700, lineHeight: 1.12, letterSpacing: -1, lineClamp: sq ? 5 : 3 }, k.title),
        sq && k.description && h('div', { fontSize: 32, lineHeight: 1.45, color: MUTED, lineClamp: 4 }, k.description),
        h('div', { height: 8, width: sq ? 180 : 150, background: MARK }),
      ),
    ),
    // alt satır: adres + meta
    h('div', { alignItems: 'center', justifyContent: 'space-between', paddingLeft: pad, paddingRight: pad, paddingBottom: sq ? 44 : 26, fontFamily: mono, fontSize: sq ? 24 : 20, color: MUTED },
      h('div', { fontWeight: 700, color: INK }, domain),
      k.meta ? h('div', { fontWeight: 500 }, k.meta) : h('div', {}, ''),
    ),
  );

  const svg = await satori(tree as any, { width: W, height: H, fonts: FONTS });
  return new Resvg(svg, { fitTo: { mode: 'width', value: W } }).render().asPng();
}

// Astro uç noktalarında kullanmak için
export const pngResponse = (buf: Buffer) =>
  new Response(new Uint8Array(buf), { headers: { 'Content-Type': 'image/png' } });
