# Kişisel Site (Blog + Haberler + Hakkımda)

[Astro](https://astro.build) ile yapılmış, hızlı ve kolayca geliştirilebilir kişisel site.

## Çalıştırma

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # yayın dosyaları dist/ klasörüne
```

## İçerik ekleme

| Ne?           | Nereye?                       |
|---------------|-------------------------------|
| Blog yazısı   | `src/content/blog/yazi-adi.md` |
| Haber         | `src/content/haberler/haber-adi.md` |
| Hakkımda      | `src/pages/hakkimda.astro`    |
| Site adı, sosyal linkler, menü | `src/site.config.ts` |
| Görseller     | `public/images/`              |

**Blog yazısı şablonu:**
```md
---
title: "Başlık"
description: "Kısa açıklama"
date: 2026-11-27
tags: ["Etiket1", "Etiket2"]
cover: "/images/kapak.jpg"   # isteğe bağlı
featured: true               # ana sayfada öne çıkar (isteğe bağlı)
draft: true                  # yayında gizli (isteğe bağlı)
---
Yazı metni...
```

**Haber şablonu:**
```md
---
title: "Haber başlığı"
summary: "1-2 cümlelik özet"
date: 2026-11-27
category: "Teknoloji"
source: "Kaynak Adı"
sourceUrl: "https://..."
tags: ["Teknoloji"]
---
Kısa yorumun...
```

> Not: Dosya adı yalnızca sayıdan oluşmasın (`2.md` gibi) — blog sayfalama adresleriyle çakışır.

## Özellikler
- Blog (sayfalama, okuma süresi, önceki/sonraki yazı, paylaşım butonları)
- Haberler (kategori filtresi, kaynak bağlantısı)
- Etiketler, site içi arama, RSS, sitemap, SEO/Open Graph etiketleri
- Açık/koyu tema, mobil uyumlu menü
- Taslak (draft) desteği, iletişim formu

## Yayına alma
`astro.config.mjs` içindeki `site` adresini kendi alan adınla değiştir. Netlify, Vercel, Cloudflare Pages
veya GitHub Pages'e ücretsiz yüklenebilir (build komutu: `npm run build`, çıktı klasörü: `dist`).
