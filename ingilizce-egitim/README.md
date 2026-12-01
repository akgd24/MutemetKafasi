# İngilizce Eğitim Seti — Sıfırdan C1'e

Kendi kendine, süre baskısı olmadan ama **tutarlı bir standartla** İngilizce öğrenmek için hazırlanmış eksiksiz bir program.

## Nereden başlamalıyım?

1. **[00 — Çalışma Standardı](00-calisma-standardi.md)** dosyasını baştan sona oku. Bütün eğitim boyunca uyacağın kurallar burada.
2. Bir defter (Hata Defteri) ve bir kelime kartı sistemi (Anki veya kâğıt kartlar) hazırla.
3. **[08 — İlerleme Takip](08-ilerleme-takip.md)** dosyasını yazdır veya kopyala.
4. İlk ses kaydını al: 1 dakika boyunca kendini (Türkçe ya da bildiğin kadar İngilizce) tanıt. Bu senin "0. gün" kaydın.
5. **A0'dan başla.** Biraz İngilizce biliyorsan bile A0 ve A1 testlerini çöz; %90 üstüyse bir sonraki seviyeye geç.

## Dosyalar

| Dosya | İçerik |
|---|---|
| [00-calisma-standardi.md](00-calisma-standardi.md) | Günlük/haftalık rutin, aralıklı tekrar, diyalog yöntemi, seviye geçme kriterleri, kaynaklar |
| [01-A0-sifir-baslangic.md](01-A0-sifir-baslangic.md) | Alfabe, telaffuz, sayılar, ilk kalıplar, to be — 6 ünite + test |
| [02-A1-temel.md](02-A1-temel.md) | Present simple/continuous, there is, can, past simple, going to — 10 ünite + test |
| [03-A2-temel-ust.md](03-A2-temel-ust.md) | Past continuous, karşılaştırma, present perfect, gelecek, modallar, koşul — 10 ünite + test |
| [04-B1-orta.md](04-B1-orta.md) | Past perfect, passive, 2./3. koşul, reported speech, e-posta, iş İngilizcesi — 10 ünite + test |
| [05-B2-orta-ust.md](05-B2-orta-ust.md) | İleri gelecek, mixed conditional, causative, participle, essay, sunum/müzakere — 10 ünite + test |
| [06-C1-ileri.md](06-C1-ileri.md) | Inversion, register, cohesion, collocation, diplomatik dil, akademik yazma, hata kliniği — 10 ünite + test |
| [07-konusma-bankasi.md](07-konusma-bankasi.md) | Her seviye için ek gerçek hayat diyalogları, soru bankaları, tartışma kartları, yapay zekâ ile pratik komutları |
| [08-ilerleme-takip.md](08-ilerleme-takip.md) | Ünite ünite takip tabloları, haftalık kayıt, aylık ses kaydı arşivi |

## Çalışma Kitapları (PDF) — asıl çalışma malzemesi

`pdf/` klasöründe her seviye için ayrı bir çalışma kitabı vardır: gün gün ders planı, konu anlatımı, ünite ünite çok sayıda yazılı soru, okuma metinleri, **Sesli Konuşma Antrenmanı** (örnek cevaplı), kelime bankası, her gün için "Claude ile pratik" komutları ve cevap anahtarı.

| Dosya | Plan | Yazılı soru | Sesli soru | Kelime |
|---|---|---|---|---|
| pdf/A0-Calisma-Kitabi.pdf | 23 gün | 213 | 39 | 100 |
| pdf/A0-Soru-Bankasi.pdf | — | 280 (4 zorluk seviyesi) | — | — |
| pdf/A1-Calisma-Kitabi.pdf | 60 gün | 492 | 66 | 218 |
| pdf/A2-Calisma-Kitabi.pdf | 72 gün | 399 | 59 | 188 |
| pdf/B1-Calisma-Kitabi.pdf | 95 gün | 357 | 56 | 170 |
| pdf/B2-Calisma-Kitabi.pdf | 118 gün | 330 | 51 | 156 |
| pdf/C1-Calisma-Kitabi.pdf | 142 gün | 315 | 43 | 152 |

PDF'ler `kaynak/*.txt` dosyalarından üretilir: `cd araclar && python3 build.py all` (soru bankası: `python3 soru_bankasi.py A0`).

## Her ünitenin yapısı (hep aynı)

**Dilbilgisi → Kelimeler → Diyalog → Alıştırma → Konuşma (ve B1'den itibaren Yazma) Görevi**
Her seviyenin sonunda: **Seviye Sonu Testi + "Yapabiliyorum" listesi + Cevap Anahtarı.**

## Seviyelere göre dil

- **A0–A2:** Açıklamalar Türkçe, örnekler İngilizce, diyaloglar Türkçe destekli.
- **B1:** Açıklamalar Türkçe + İngilizce, İngilizce–İngilizce sözlüğe geçiş.
- **B2:** Açıklamalar ağırlıklı İngilizce, Türk öğrencilere özel uyarılar Türkçe.
- **C1:** Tamamen İngilizce (hata kliniği ve kritik notlar hariç).

## Tek cümlelik kural

> **Her gün, aynı sistemle, sesli çalış — ve tekrarı asla atlama.**
