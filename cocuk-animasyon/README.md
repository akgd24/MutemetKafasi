# Bulut ve Arkadaşları 🎈

1–3 yaş arası çocuklar için 10 bölümlük, her biri yaklaşık 10 dakikalık eğitici animasyon dizisi.
Tamamı kodla üretilir: karakterler ve sahneler vektör olarak çizilir (Cairo), diyaloglar Türkçe
yapay sesle seslendirilir, müzik ve ses efektleri özgün olarak sentezlenir.

## Karakterler

| Karakter | Kim? |
|---|---|
| **Bulut** | 2 yaşında, meraklı ve neşeli kahramanımız (sarı tişört, kıvırcık saç) |
| **Anne** | Pembe elbiseli, sevecen anne |
| **Baba** | Gözlüklü, mavi gömlekli, şakacı baba |
| **Zıpzıp** | Durmadan zıplayan beyaz tavşan arkadaş |
| **Pofuduk** | Sakin ve tatlı ayıcık arkadaş |

## Bölümler

| # | Bölüm | Konu |
|---|---|---|
| 1 | Renkli Balonlar | Kırmızı, mavi, sarı |
| 2 | Bir, İki, Üç Sayalım! | 1–5 arası sayılar, parmaklar |
| 3 | Lazımlık Kahramanı | Tuvalet eğitimi 1: lazımlık, "çişim geldi" demek, kazalar olabilir |
| 4 | Gökkuşağı Bahçesi | Yeşil, turuncu, mor, pembe; renk karıştırma |
| 5 | Ona Kadar Sayalım | 6–10 arası sayılar |
| 6 | Köpük Köpük Ellerimiz | El yıkama, diş fırçalama, banyo |
| 7 | Şekiller Şehri | Daire, kare, üçgen, yıldız, kalp |
| 8 | Çiftlikte Bir Gün | Hayvanlar ve sesleri |
| 9 | Büyük Çocuk Tuvaleti | Tuvalet eğitimi 2: basamak, sifon, külot, dışarıda ve gece |
| 10 | Bulut'un Büyük Şenliği | Doğum günü, genel tekrar ve uyku rutini |

Her bölüm: açılış şarkısı → hikâye → öğretici sahneler (çocuğun tekrar etmesi için duraklamalı) →
şarkılar → "Hangisi? / Kaç tane?" oyunları → kapanış şarkısı.

## Üretim

Gerekenler: Python 3, `ffmpeg`, `pycairo`, `numpy`, `soundfile`, `piper-tts`, `pyworld`,
Baloo 2 yazı tipi (Türkçe karakterli) ve Piper Türkçe ses modelleri (`vits-piper-tr_TR-{dfki,fahrettin,fettah}-medium`, sherpa-onnx `tts-models` sürümünden;
`TTS_MODEL_DIR` klasörüne açılmış).

```bash
python make.py 1                 # 1. bölüm -> build/videolar/01-renkli-balonlar.mp4 (+ .srt altyazı)
python make.py all               # tüm bölümler
python make.py 3 --preview 60    # ilk 60 saniyelik önizleme
python make.py 3 --stills 30,90  # belirli saniyelerden PNG kare
python make.py all --plan        # sadece süreleri hesapla
```

Çıktı: 1280×720, 24 fps, H.264 + AAC (YouTube için ses seviyesi -15 LUFS'a ayarlı), her bölüm için ayrıca `.srt` altyazı.

## Dosyalar

- `episodes.py` – 10 bölümün senaryoları (metni değiştirmek için burayı düzenleyin)
- `kit.py` – tekrar kullanılan sahne kalıpları (renk dersi, sayma, şarkı, oyunlar)
- `characters.py` – karakter çizimleri ve hareketleri (el sallama, zıplama, dans…)
- `props.py` – nesneler (balon, meyveler, şekiller, hayvanlar, lazımlık…)
- `scenes.py` – arka planlar (salon, bahçe, banyo, mutfak, yatak odası, çiftlik, park, oyun odası)
- `music.py` – özgün müzikler ve ses efektleri
- `tts.py` – Türkçe seslendirme ve karakter sesleri
- `engine.py` – zamanlama, ses miksajı ve video üretimi

Not: Karakterler, müzikler ve senaryolar bu proje için özgün olarak hazırlanmıştır; YouTube'daki
popüler çocuk kanallarının *formatından* (tekrar, şarkı, etkileşimli duraklamalar, parlak renkler)
esinlenilmiş, hiçbir dizinin karakteri veya müziği kopyalanmamıştır. Yapay ses kullanıldığı için
YouTube'a yüklerken "değiştirilmiş veya yapay içerik" beyanını işaretlemeniz önerilir.
