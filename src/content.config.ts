import { defineCollection, z } from 'astro:content';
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

// "Bir Dakikada Python" dersleri: python-dersleri/dersler/<no-konu>/ders.json
const python = defineCollection({
  loader: glob({
    pattern: '*/ders.json',
    base: './python-dersleri/dersler',
    generateId: ({ entry }) => entry.split('/')[0],
  }),
  schema: z.object({
    no: z.number(),
    baslik: z.string(),
    kanca: z.string(),
    ozet: z.string(),
    etiketler: z.array(z.string()).default([]),
    aciklama: z.array(z.string()),
    adimlar: z.array(z.object({ satir: z.tuple([z.number(), z.number()]), not: z.string() })),
    ipucu: z.string(),
    soru: z.object({
      metin: z.string(),
      kod: z.string(),
      secenekler: z.array(z.string()),
      dogru: z.number(),
      aciklama: z.string(),
    }),
  }),
});

export const collections = { blog, haberler, python };
