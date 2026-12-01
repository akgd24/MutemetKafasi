# Araçlar

- `hesap-araclari/index.html`: Maaş hesaplayıcı ve bütçe planlayıcı. Tek kaynak dosyadır; sitede `/maas-ve-butce/hesaplayici` sayfası bu dosyayı gömer. Kategori sayfası: `src/pages/maas-ve-butce/index.astro`, şablon ve kart listesi: `src/data/maas-ve-butce.ts`.
- `paylasim-kartlari/kartlar.html`: Sosyal medya kartlarının (1080×1350) kaynağı. Kartı tarayıcıda `kartlar.html?kart=dagilim|aylar|asgari|kural` ile açıp 1080×1350 ekran görüntüsü alarak yeniden üretebilirsin. Üretilmiş PNG'ler `public/images/kartlar/` altındadır.
- Excel şablonları `public/indirmeler/` altındadır.

Bordro parametreleri 2026 yılına aittir (asgari ücret 33.030 TL, SGK tavanı 297.270 TL, GV dilimleri 190.000 / 400.000 / 1.500.000 / 5.300.000 TL). Yıl değişince hesaplayıcıdaki `P` nesnesini, `kartlar.html` içindeki `P` nesnesini ve bordro şablonunun "Parametreler" sayfasını güncelle.
