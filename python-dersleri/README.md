# Bir Dakikada Python

Her biri yaklaşık bir dakikalık Python dersleri. Her ders için:

- **Test edilmiş örnek kod:** `ornek.py` çalıştırılır ve çıktısı `cikti.txt` ile birebir karşılaştırılır.
- **Dikey video (1080×1920, MP4):** Instagram Reels, YouTube Shorts ve TikTok için.
- **Etkileşimli sayfa:** `/python/<ders>`. Video, adım adım açıklama, tarayıcıda çalışan kod editörü (Pyodide) ve mini soru içerir.
- **Paylaşım metni:** `paylasim/<ders>.txt`. Açıklama, soru ve hashtag'ler kopyala-yapıştır hazır.

## Klasör yapısı

```
python-dersleri/
├── dersler/
│   └── 01-f-string/
│       ├── ornek.py      # dersin kodu
│       ├── cikti.txt     # beklenen çıktı (testler bununla karşılaştırır)
│       └── ders.json     # başlık, altyazılar, açıklama, ipucu, soru
├── araclar/video_yap.py  # videoları ve paylaşım metinlerini üretir
├── testler/              # pytest testleri
└── paylasim/             # sosyal medya açıklamaları (otomatik üretilir)
```

Videolar ve kapak görselleri `public/python/videolar/` klasörüne yazılır, sitede oradan yayınlanır.

## Yeni ders ekleme

1. `dersler/06-konu-adi/` klasörünü aç (numara `ders.json` içindeki `no` ile aynı olmalı).
2. `ornek.py` dosyasını yaz. Satırlar en fazla ~40 karakter olsun ki videoda büyük görünsün.
3. Çıktıyı kaydet: `cd dersler/06-konu-adi && python ornek.py > cikti.txt`
4. Var olan bir dersin `ders.json` dosyasını kopyalayıp düzenle:
   - `adimlar`: videoda sırayla yazılacak satır aralıkları ve altyazıları (altyazı en fazla 70 karakter).
   - `soru.kod`: testler bu kodu çalıştırır ve `secenekler[dogru]` ile karşılaştırır.
5. Testleri çalıştır: `python -m pytest python-dersleri/testler`
6. Videoyu üret: `python python-dersleri/araclar/video_yap.py 06`

Testler geçmeden video üretilmez. Video aracı da çıktıyı kendisi çalıştırıp kontrol eder.

## Gerekenler

```bash
pip install pillow pygments pytest
# ffmpeg: https://ffmpeg.org (Windows: winget install ffmpeg, macOS: brew install ffmpeg)
```

Videolar Inter ve JetBrains Mono yazı tipleriyle en iyi görünür. Bulunamazlarsa sistem yazı tipleri kullanılır.
İstersen `PY_FONT_MONO`, `PY_FONT_BOLD`, `PY_FONT_SEMI` ve `PY_FONT_NORMAL` ortam değişkenleriyle başka yazı tipi yolları verebilirsin.

Videolar seslendirmesiz üretilir (sessiz ses kanalı eklenir). Platformlarda müzik ekleyebilir ya da üstüne kendi sesini kaydedebilirsin.
