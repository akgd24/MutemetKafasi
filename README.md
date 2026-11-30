# MutemetKafası

Blog, güncel haberler ve hakkımda bölümleri olan kişisel site. [Astro](https://astro.build) ile yapıldı, Netlify'da yayınlanmak üzere ayarlandı.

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
| Python dersi (video + sayfa) | `python-dersleri/` (bkz. [python-dersleri/README.md](python-dersleri/README.md)) |
| Hakkımda      | `src/pages/hakkimda.astro`    |
| Site adı, sosyal linkler, yorum / istatistik ayarları | `src/site.config.ts` |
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
- **Bir Dakikada Python** serisi: test edilmiş örnekler, dikey videolar, tarayıcıda çalışan kod ve mini sorular (`/python`)
- Etiketler, site içi arama, RSS, sitemap, SEO/Open Graph etiketleri
- Açık/koyu tema, mobil uyumlu menü
- Taslak (draft) desteği, iletişim formu

## Yayına alma (Netlify — ücretsiz)
1. https://app.netlify.com → GitHub ile giriş yap.
2. **Add new site → Import an existing project → GitHub** → `mutemetkafasi` deposunu seç.
3. Ayarlar `netlify.toml`'dan otomatik gelir → **Deploy**.
4. **Site configuration → Change site name** → `mutemetkafasi` (adres: `mutemetkafasi.netlify.app`).
5. Farklı bir adres aldıysan `astro.config.mjs` ve `public/admin/config.yml` içindeki adresi güncelle.

Bundan sonra GitHub'a gönderilen her değişiklik siteyi otomatik günceller.

### Kendi alan adı (ör. mutemetkafasi.com)
Bir alan adı satın al (Netlify içinden de alınabilir) → Netlify'da **Domain management → Add a domain**.
HTTPS sertifikası otomatik gelir. Sonra `astro.config.mjs` → `site` adresini yeni alan adıyla değiştir.

## Formlar (iletişim + bülten)
Netlify Forms otomatik algılar. Mesajlar ve abone e-postaları **Netlify → Forms** altında görünür.
E-posta bildirimi için: **Forms → Form notifications → Add notification → Email**.

## Yönetim paneli (tarayıcıdan yazı ekleme) — `/admin`
1. GitHub → Settings → Developer settings → **OAuth Apps → New OAuth App**
   - Homepage URL: `https://mutemetkafasi.netlify.app`
   - Callback URL: `https://api.netlify.com/auth/done`
2. Çıkan **Client ID** ve **Client Secret**'ı Netlify → **Site configuration → Access & security → OAuth → Install provider → GitHub** alanına gir.
3. `public/admin/config.yml` içindeki `repo:` satırını `akgd24/MutemetKafasi` yap.
4. `siteadresi/admin` adresine git, GitHub ile giriş yap, yazmaya başla.

## Yorumlar (Giscus)
Depo **public** olmalı. Depoda Settings → Features → **Discussions**'ı aç, "Yorumlar" kategorisi oluştur,
https://github.com/apps/giscus uygulamasını depoya kur. https://giscus.app sayfasından `repoId` ve `categoryId`
değerlerini al, `src/site.config.ts` → `COMMENTS` içine yaz.

## İstatistikler (GoatCounter — ücretsiz, çerezsiz)
https://www.goatcounter.com → hesap aç (kod: `mutemetkafasi`) → `src/site.config.ts` → `ANALYTICS.goatcounter` alanına yaz.
