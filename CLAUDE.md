# MutemetKafası — Proje kuralları

Kamu maaşı, bordro ve mutemetlik üzerine Türkçe içerik sitesi. Canlı adres: https://mutemetkafasi.com (eski adres mutemetkafasi.netlify.app buraya 301 ile yönlenir)
Astro 5 statik site, Netlify'da yayında. Site sahibiyle Türkçe ve sade dille konuş.

## Sahibinin kalıcı kuralları (her oturumda geçerli)

- **Yayın onayı:** Sahibi kendi mesajında "yayınla" ya da "hazır" demeden hiçbir değişiklik canlı siteye (main) gitmez.
- **Blog yazıları:** Yeni blog yazıları önce `draft: true` ile hazırlanır, sahibine gönderilir; onay gelmeden yayınlanmaz.
- **Netlify kredisi:** Her production yayını ~15 kredi. Değişiklikler önce `taslak` dalına gider (önizleme: https://taslak--mutemetkafasi.netlify.app, ücretsiz). main'e günde en fazla bir kez, sahibi "hazır" deyince tek `[yayinla]` commit'iyle birleştirilir → `/hazir-yayinla` komutu.
- **Üyelik yok:** Kullanıcı hesabı / üyelik sistemi şimdilik eklenmez.
- **Kaynak göster:** Rakam içeren her yazı ve haber kaynağını (Resmî Gazete sayısı, kanun maddesi, resmî sayfa) belirtir. Doğrulanamayan rakam yazılmaz.

## Working preferences

- Kullanıcıya her zaman Türkçe cevap ver.

## Yayın düzeni

- Netlify yalnızca son commit mesajında `[yayinla]` geçen main gönderimlerini derler (`netlify.toml` → `ignore`). Taslak önizlemeleri her zaman derlenir.
- Taslak önizlemesi için Netlify panelinde `taslak` dalının dal yayını (Branch deploys) açık olmalıdır; ayar bir sonraki gönderimde devreye girer.
- GitHub Actions her gönderimde `npm run build` ile derleme kontrolü yapar (kredi harcamaz).

## İçerik

- Koleksiyonlar `src/content.config.ts` içinde: `blog` (title, description, date, updated, tags, category, draft, featured, guncellik), `haberler` (title, summary, date, category, source, sourceUrl, tags, updated, draft).
- Kategoriler `src/site.config.ts` → `CATEGORIES` (ör. "Maaş ve Bütçe", "Mutemet Rehberi"). Yazıdaki `category` bu adlardan biri olmalı.
- Güncel rakamlar tek yerde: `src/data/guncel.ts` (asgari ücret vb.). Hesap motorları: `src/data/memur.ts`, `ikramiye.ts`, `isci.ts`, `akademik.ts`.
- Yazdırılabilir belgeler: `python3 scripts/belgeler.py` (Word dilekçeler + 4 PDF), `python3 scripts/kontrol-listeleri.py` (blog yazılarındaki kontrol listelerinden PDF; yazı değişince yeniden çalıştır).

## Kontroller

- Hesap testi: `node scripts/test-memur.mjs` → "0 kontrol başarısız". Hesap dosyaları değişince `.claude/settings.json` içindeki hook bunu kendiliğinden çalıştırır.
- Derleme: `npx astro build`. Önizleme: `npx astro preview --port 4321`.
- `yazarlar` / `koseYazilari` koleksiyonu boş uyarıları normaldir.

## Resmî Gazete

- Günlük fihrist: `https://www.resmigazete.gov.tr/eskiler/YYYY/MM/YYYYMMDD.htm` (mükerrer: `...M1.htm`).
- Karar PDF'leri çoğunlukla taranmış görüntüdür; metin çıkmazsa `pdftoppm -r 110 -png` ile görüntüye çevirip oku.
- Haber yazarken RG tarihi, sayısı ve PDF linki verilir; karar metninden kısa alıntı yapılır.
