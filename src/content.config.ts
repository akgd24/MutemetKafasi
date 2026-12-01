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
    category: z.string().optional(),   // Ör. "Maaş ve Bütçe" (site.config.ts → CATEGORIES)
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

export const collections = { blog, haberler };
