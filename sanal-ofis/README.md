# MutemetKafası Sanal Ofis

19 hayali çalışandan oluşan sanal ofis. Her çalışan `.claude/agents/` klasöründe tanımlı bir Claude Code ajanıdır.
`index.html` ofisin tıklanabilir 3B görselidir. Tarayıcıda açılır, internet bağlantısı gerekir (Three.js).

## Kadro

| Birim | Çalışan | Ajan adı |
|---|---|---|
| Yönetim | Selim Aksoy, CEO | `ceo` |
| Yönetim | Derya Kaya, ofis müdürü | `ofis-muduru` |
| Web masası | Emre Yıldız, web sitesi sorumlusu ve gelişme takibi | `web-sorumlusu` |
| MutemetV2 birimi | Burak Demir, birim lideri | `mutemetv2-lider` |
| MutemetV2 birimi | Zeynep Arslan, geliştirici | `mutemetv2-gelistirici` |
| MutemetV2 birimi | Can Öztürk, test ve mevzuat uyumu | `mutemetv2-test` |
| İçerik stüdyosu | Elif Şahin, Instagram | `instagram-icerik` |
| İçerik stüdyosu | Mert Koç, YouTube Shorts | `shorts-icerik` |
| İçerik stüdyosu | Ayşe Çelik, YouTube uzun video | `youtube-uzun` |
| Yaratıcı masa | Kerem Aydın, metin yazarı | `metin-yazari` |
| Yaratıcı masa | Selin Erdem, fikir üretici | `fikir-uretici` |
| Yaratıcı masa | Onur Polat, senarist | `senarist` |
| Ses stüdyosu | Baran Tekin, rap söz yazarı | `rap-soz-yazari` |
| Ses stüdyosu | Deniz Kurt, mix ve mastering | `mix-mastering` |
| Ses stüdyosu | Ece Güneş, ses kaydı düzenleme | `ses-duzenleme` |
| Reklam ve pazarlama | Tolga Ateş, pazarlama stratejisti (site ve MutemetV2) | `pazarlama-stratejisti` |
| Reklam ve pazarlama | Gizem Yalçın, reklam ve kampanya uzmanı | `reklam-kampanya` |
| Güvenlik birimi | Kaan Yılmaz, siber güvenlik uzmanı | `siber-guvenlik` |
| Güvenlik birimi | Seda Yurt, veri koruma ve KVKK uzmanı | `veri-koruma` |

## Nasıl iş verilir

Claude'a doğal dille yaz:

- "Derya'ya söyle, bu haftanın planını çıkarsın."
- "Emre bugünkü Resmî Gazete'ye baksın."
- "Baran maaş günü temalı 16 barlık bir verse yazsın, Kerem de başlığını bulsun."

Claude işi ilgili ajana verir ve teslimi sana getirir. Hiçbir şey sen onaylamadan yayınlanmaz ya da paylaşılmaz.
Müdürün tuttuğu haftalık kayıtlar `sanal-ofis/kayitlar/` klasörüne yazılır.

## Güvenlik birimi sürekli çalışır

**Durum: patronun isteğiyle durduruldu (5 Aralık 2026); "devam" denene kadar çalışmaz.** Açıldığında her saat zamanlanmış bir görev güvenlik taramasını kendiliğinden başlatır (bağımlılık açıkları, gizli bilgi ve kişisel veri sızıntısı, yayın ayarları). Her günün taramaları `sanal-ofis/guvenlik/GGGG-AA-GG-gunluk.md` dosyasında toplanır.

## Notlar

- MutemetV2'nin kodu bu depoda değil. MutemetV2 birimi kodla çalışacaksa deponun adı ya da dosyalar verilmeli.
- Ses ekibi dosyaları `ffmpeg` ile işler; orijinal dosyalar korunur.
- Bu klasör sitenin derlemesine girmez (`src/` ve `public/` dışında).
