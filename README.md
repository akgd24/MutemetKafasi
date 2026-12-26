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
| Köşe yazarı   | `src/content/yazarlar/yazar-adi.md` |
| Köşe yazısı   | `src/content/kose-yazilari/yazi-adi.md` |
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

**Köşe yazarı şablonu** (`src/content/yazarlar/ayse-yilmaz.md`; dosya adı yazarın adresi olur: `/kose-yazarlari/ayse-yilmaz`):
```md
---
name: "Ayşe Yılmaz"
role: "Emekli Mutemet"              # isteğe bağlı
bio: "Kartlarda görünen 1-2 cümlelik tanıtım."
photo: "/images/yazarlar/ayse.jpg"  # isteğe bağlı; yoksa baş harfler gösterilir
order: 1                            # listedeki sıra (isteğe bağlı)
---
Yazar sayfasında görünen uzun biyografi...
```

**Köşe yazısı şablonu** (`src/content/kose-yazilari/yazi-adi.md`):
```md
---
title: "Başlık"
description: "Kısa açıklama"
date: 2026-12-01
author: ayse-yilmaz                 # yazar dosyasının adı
---
Yazı metni...
```

Hiç yazar yokken Köşe Yazarları sayfası "yakında" durumunda görünür; ilk yazar eklenince kendiliğinden dolar.

> Not: Dosya adı yalnızca sayıdan oluşmasın (`2.md` gibi) — blog sayfalama adresleriyle çakışır.

## Görseller ve güncel rakamlar

| Ne? | Nerede? |
|---|---|
| Güncel rakamlar (katsayılar, enflasyon, asgari ücret) | `src/data/guncel.ts` — ana sayfa paneli, zam hesaplayıcı ve enflasyon grafikleri buradan okur |
| Kategori renkleri ve simgeleri | `src/site.config.ts` → `CATEGORIES` (`color`, `colorDark`, `icon`) |
| Yazar fotoğrafı | `public/images/` altına kare bir fotoğraf koy, `src/site.config.ts` → `authorPhoto` alanına yolunu yaz |
| Logo dosyaları | `public/logo/` |
| Yazı içi şemalar | `node scripts/gorseller.mjs` → `public/images/gorseller/` |

**Paylaşım görselleri** kendiliğinden üretilir: her yazı ve haber için `/og/...png` (WhatsApp, X, LinkedIn önizlemesi)
ve `/kart/...png` (Instagram için kare). Yazı sayfasındaki "Instagram görseli ↓" bağlantısıyla indirilebilir.
Bir yazıya `cover:` verilirse önizlemede o kullanılır.

## Özellikler
- Blog (sayfalama, okuma süresi, önceki/sonraki yazı, paylaşım butonları)
- Haberler (kategori filtresi, kaynak bağlantısı)
- Etiketler, site içi arama, RSS, sitemap, SEO/Open Graph etiketleri
- Açık/koyu tema, mobil uyumlu menü
- Taslak (draft) desteği, iletişim formu
- Uzun yazılarda içindekiler listesi ve okuma ilerleme çubuğu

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

**Ana sayfadaki herkese açık ziyaret sayacı:** GoatCounter panelinde **Settings → "Allow adding visitor counts on your website"**
ayarını aç. Ana sayfada toplam ziyaret ve son 30 günün toplamı görünür (`src/components/ZiyaretSayaci.astro`).
Ayar kapalıysa ya da kod boşsa sayaç alanı hiç görünmez. GoatCounter rakamları birkaç saat önbellekte tutar.

## Yayın kuralı (onaylı yayın)

`main`'e gönderilen değişiklikler siteye **kendiliğinden yayınlanmaz**. Netlify yalnızca son commit
mesajında `[yayinla]` geçen gönderimlerde siteyi derleyip günceller (`netlify.toml` → `ignore`).
Değişiklikleri `main`'e işaretsiz gönderin; site sahibi onay verdiğinde son commit `[yayinla]` ile yapılır.

## Araçlar ve otomatik özellikler

| Ne?                                   | Nereden yönetilir?                 |
|---------------------------------------|------------------------------------|
| Memur katsayıları, gösterge tablosu, vergi dilimleri | `src/data/memur.ts` (yeni dönem: `DONEMLER` dizisine bir satır) |
| Araç listesi (Araçlar sayfası, arama, ana sayfa, alt bilgi) | `src/data/araclar.ts` |
| "Size uygun rehber" önerileri          | `src/data/rehber.ts`               |
| Maaş ve mevzuat takvimi (.ics dahil)   | `src/data/takvim.ts`               |
| Yazılardaki sözlük balonları           | `maas-sozlugu.md` içindeki `**Terim:** açıklama` satırları |

- **Güncellik etiketi:** "Maaş ve Bütçe", "Emeklilik ve SGK" ve "Yolluk ve Harcırah" yazılarında, yazının (`updated` yoksa `date`) tarihine göre katsayı dönemi gösterilir. Dönem bitince etiket ziyaretçinin tarayıcısında kendiliğinden uyarıya döner. Yazıyı güncelleyince `updated:` tarihini değiştirmen yeterli; rakam içermeyen yazıda `guncellik: false` yaz.
- **Paylaşım görselleri:** Kapak görseli olmayan her yazı ve haber için `/og/...png` derleme sırasında otomatik üretilir.
- **Hızlı arama:** Her sayfada `Ctrl+K` / `⌘+K` ya da `/`.

## Kişisel Alanım

Kişisel yazılar `src/content/kisisel/` klasörüne konur ve `/kisisel-alanim` adresinde listelenir. Yeni yazı için `ornek-yazi.md` dosyasını kopyalayın, adını değiştirin (dosya adı yazının adresi olur), başlık/özet/tarihi doldurun ve `draft: true` satırını silin. Kişisel yazılar ana sayfadaki rehber akışına girmez; aramada "Kişisel", RSS'te "[Kişisel]" etiketiyle görünür.

## Forum kurulumu (Supabase)

Forum, üyelik ve veritabanı için ücretsiz **Supabase** hizmetini kullanır. Ayarlar boş kaldıkça `/forum` sayfası "Hazırlanıyor" olarak görünür.

1. https://supabase.com adresinde ücretsiz hesap açın → **New project** (bölge olarak **Frankfurt / eu-central-1** seçin).
2. Sol menü **SQL Editor** → **New query** → `supabase/forum.sql` dosyasının tamamını yapıştırıp **Run**.
3. **Authentication → URL Configuration**: *Site URL* = `https://mutemetkafasi.netlify.app`; *Redirect URLs*'e `https://mutemetkafasi.netlify.app/forum/giris*` ekleyin.
4. **Authentication → Sign In / Providers → Email**: "Confirm email" açık kalsın. Doğrulama e-postalarının Türkçe olması için **Authentication → Emails** şablonlarını düzenleyebilirsiniz.
5. Supabase'in kendi e-posta servisi saatte birkaç e-postayla sınırlıdır; üye sayısı artınca **Authentication → Emails → SMTP Settings**'ten kendi e-posta servisinizi (ör. Brevo, Resend) bağlayın.
6. **Project Settings → API** sayfasındaki *Project URL* ve *anon public* anahtarını `src/site.config.ts` → `FORUM` alanına yazın.
7. Siteye kendi rumuzunuzla üye olun, ardından SQL Editor'da: `update public.profiles set is_admin = true where rumuz = 'RUMUZUNUZ';` — artık konu/cevap gizleyebilir, üye engelleyebilir ve `/forum/yonetim` sayfasında bildirimleri görebilirsiniz.

Aynı kurulum **Evrak Yağmuru** oyununun herkese açık genel sıralamasını da açar: oyuncular hafta sonunda adlarını yazar, ilk 10 oyunun başında ve sonunda görünür; kendi sırası (ör. "42 oyuncu arasında 7.") ayrıca yazılır. Uygunsuz adları `/forum/yonetim` sayfasından gizleyebilirsiniz. Supabase ayarı yokken oyun eskisi gibi yalnızca o tarayıcıdaki rekorları gösterir.

Güvenlik: anon anahtar herkese açık olacak şekilde tasarlanmıştır; kimin neyi okuyup yazabileceğini `forum.sql`'deki erişim kuralları (RLS) belirler. **service_role** anahtarını asla siteye yazmayın.

## Vişne Takvimi (`/takvim/`)

`public/takvim/` içinde, siteden bağımsız kurulabilir takvim uygulaması (PWA). Kişisel günler yalnızca kullanıcının cihazında durur.
Dini günler `public/takvim/gunler.js` içindedir (Diyanet listeleri, 2027–2032). Test: `node scripts/takvim-test.mjs`.
Kabuk dosyalarının listesi değişirse `sw.js` içindeki `DOSYA` adını artırın.
