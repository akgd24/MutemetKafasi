import { defineCollection, reference, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    cover: z.string().optional(),
    draft: z.boolean().default(false),
    featured: z.boolean().default(false),
    category: z.string().optional(),   // Ör. "Maaş ve Bütçe" (site.config.ts → CATEGORIES)
    guncellik: z.boolean().default(true), // false: rakam içermeyen yazıda "dönem" etiketini gizler
  }),
});

const haberler = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/haberler' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    source: z.string().optional(),      // Kaynak adı (ör. "Reuters")
    sourceUrl: z.string().url().optional(),
    category: z.string().default('Genel'),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

// Köşe yazarları: her yazar src/content/yazarlar/<yazar-adi>.md dosyasıdır; dosya adı yazarın adresi olur.
const yazarlar = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/yazarlar' }),
  schema: z.object({
    name: z.string(),                       // Ad Soyad
    role: z.string().optional(),            // Unvan / uzmanlık (ör. "Emekli Mutemet")
    bio: z.string(),                        // Kartlarda görünen kısa tanıtım (1-2 cümle)
    photo: z.string().optional(),           // /images/yazarlar/... (yoksa baş harf gösterilir)
    order: z.number().default(100),         // Listedeki sıra (küçük olan önce)
    draft: z.boolean().default(false),      // true iken yayında görünmez
  }),
});

// Köşe yazıları: src/content/kose-yazilari/<yazi-adi>.md; `author` alanı yazar dosyasının adıdır.
const koseYazilari = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/kose-yazilari' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    author: reference('yazarlar'),
    tags: z.array(z.string()).default([]),
    cover: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

// Kişisel Alanım: src/content/kisisel/<yazi-adi>.md — yazarın meslek dışı, kişisel yazıları.
const kisisel = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/kisisel' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    cover: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog, haberler, yazarlar, koseYazilari, kisisel };
