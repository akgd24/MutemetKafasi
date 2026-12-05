<!--
İş 1 / Teslim 2: Haber iskeleti. TASLAK. Emre Yıldız, 5 Aralık 2026.
- Bu dosya src/content/haberler/ İÇİNE KONMADI. Rakamlar açıklanınca patron onayıyla
  src/content/haberler/ocak-2027-memur-emekli-zammi-kesinlesti.md adıyla taşınacak.
- Bütün [AÇIKLANACAK] alanları yalnızca birincil kaynaktan (TÜİK bülteni, HMB genelgesi, SGK, Resmî Gazete) doldurulur.
- Format: src/content/haberler/kasim-2026-enflasyon-ocak-zammi.md ile aynı (şema: src/content.config.ts → haberler).
- Hesap formülleri 3 Aralık haberiyle aynı: enflasyon farkı = (1 + 6 aylık enf.) ÷ 1,07 − 1; memur zammı = (1 + fark) × 1,05 − 1.
- Beklenen açıklama günü: 4 Ocak 2027 Pazartesi, 10.00 (3 Ocak Pazar'a denk geliyor; TÜİK takviminden teyit edilmeli).
- Taşıma sırasında bu yorum bloğu silinir; draft: true yalnız patron onayıyla kaldırılır.
-->
---
title: "Ocak 2027 memur ve emekli zammı kesinleşti: memura %[AÇIKLANACAK], SSK/Bağ-Kur emeklisine %[AÇIKLANACAK]"
summary: "TÜİK aralık enflasyonunu %[AÇIKLANACAK] açıkladı. Temmuz–Aralık enflasyonu %[AÇIKLANACAK] oldu; memur ve memur emeklisinin ocak zammı %[AÇIKLANACAK], SSK/Bağ-Kur emeklisinin zammı %[AÇIKLANACAK] olarak kesinleşti."
date: 2027-01-[AÇIKLANACAK]
category: "Maaş ve Ödemeler"
source: "TÜİK"
sourceUrl: "https://data.tuik.gov.tr"
tags: ["Enflasyon", "Memur Zammı", "Emekli Zammı", "Ocak 2027"]
draft: true
---

Türkiye İstatistik Kurumu (TÜİK) aralık ayı enflasyonunu bugün açıkladı. Tüketici fiyatları aralıkta **aylık %[AÇIKLANACAK]**, **yıllık %[AÇIKLANACAK]** arttı. Bu veriyle memur, memur emeklisi ve SSK/Bağ-Kur emeklilerinin **Ocak 2027 zammı kesinleşti**.

> **Kendi maaşınızı görün:** Yeni katsayılarla hesap için [Memur Maaşı Hesaplayıcı](/maas-ve-butce/memur-maasi-hesaplayici), zam oranının ayrıntısı için [Ocak 2027 Zam Hesaplayıcı](/maas-ve-butce/ocak-2027-zam-hesaplayici).

## Bir bakışta

| | Oran |
|---|---|
| Aralık aylık enflasyon | **%[AÇIKLANACAK]** |
| Yıllık enflasyon (Aralık 2026) | **%[AÇIKLANACAK]** |
| Temmuz–Aralık (6 aylık) enflasyon | **%[AÇIKLANACAK]** |
| Memur enflasyon farkı | **%[AÇIKLANACAK]** |
| Memur ve memur emeklisi ocak zammı | **%[AÇIKLANACAK]** |
| SSK / Bağ-Kur emeklisi ocak zammı | **%[AÇIKLANACAK]** |

## Aylık enflasyon: Temmuz–Aralık 2026

| Ay | Aylık TÜFE | Temmuz'dan bu yana birikimli |
|---|---|---|
| Temmuz | %1,78 | %1,78 |
| Ağustos | %1,84 | %3,65 |
| Eylül | %1,84 | %5,56 |
| Ekim | %2,58 | %8,28 |
| Kasım | %1,11 | %9,49 |
| Aralık | %[AÇIKLANACAK] | %[AÇIKLANACAK] |

<!-- Temmuz–Kasım satırları 3 Aralık haberinden ve src/data/guncel.ts'den alındı; o haberde de "Temmuz–Ekim basında derlenen veri, TÜİK bülteninden teyit edin" notu var. Yayından önce TÜİK bültenleriyle karşılaştırılmalı. -->

## Memur zammı nasıl hesaplandı?

Toplu sözleşmeye göre memurlara Temmuz 2026'da **%7**, Ocak 2027'de **%5** zam yapılıyor. Temmuz–Aralık enflasyonu %7'yi aştığı için aşan kısım **enflasyon farkı** olarak ocak zammına eklendi:

1. **Enflasyon farkı** = (1 + %[AÇIKLANACAK]) ÷ 1,07 − 1 = **%[AÇIKLANACAK]**
2. **Ocak zammı** = (1 + %[AÇIKLANACAK]) × 1,05 − 1 = **%[AÇIKLANACAK]**

<!-- Eğer 6 aylık enflasyon %7'nin altında kalırsa enflasyon farkı oluşmaz, zam %5 olur; bu durumda bu bölüm ona göre yeniden yazılır. -->

3 Aralık'ta kasım verisiyle "en az %7,44" demiştik; aralık verisiyle oran **%[AÇIKLANACAK]** oldu.

## Yeni katsayılar (Ocak–Haziran 2027)

<!-- Bu bölüm HMB Mali ve Sosyal Haklar Genelgesi yayımlanınca doldurulur. Genelge enflasyondan birkaç gün sonra gelirse haber önce bu bölüm olmadan, "katsayılar genelgeyle açıklanacak" notuyla çıkabilir (patron kararı). -->

| Katsayı | Temmuz–Aralık 2026 | Ocak–Haziran 2027 |
|---|---|---|
| Aylık katsayı | 1,575512 | [AÇIKLANACAK] |
| Taban aylık katsayısı | 25,794915 | [AÇIKLANACAK] |
| Yan ödeme katsayısı | 0,499649 | [AÇIKLANACAK] |

Kaynak: Hazine ve Maliye Bakanlığı, [AÇIKLANACAK: genelge adı, tarihi ve bağlantısı].

## En düşük memur maaşı ve memur emeklisi

- En düşük memur maaşı: [AÇIKLANACAK] TL (Temmuz 2026'da 70.224 TL idi; basında yer alan hesap, varsayımlarıyla belirtilmeli)
- Memur emeklileri de aynı oranda, **%[AÇIKLANACAK]** zam alıyor.

<!-- "En düşük memur maaşı" için birincil kaynak yoksa basın hesabı olduğu açıkça yazılır ya da madde çıkarılır. -->

## SSK ve Bağ-Kur emeklileri

SSK ve Bağ-Kur emeklilerinin aylıkları, temmuz–aralık dönemindeki 6 aylık enflasyon oranında artırılır: **%[AÇIKLANACAK]**.

- En düşük emekli aylığı: [AÇIKLANACAK] (Temmuz 2026'dan beri 23.552 TL; yeni tutar ayrı bir yasal düzenleme gerektirebilir, kesinleşmemişse "henüz açıklanmadı" yazılır)

## Maaşınıza yansıması

Zam memur maaşında katsayılar üzerinden uygulanır; katsayıya bağlı olmayan kalemler ve vergi nedeniyle net artış birebir aynı olmayabilir. Ocak'ta kümülatif vergi matrahı sıfırlandığı ve 2027 gelir vergisi dilimleri [AÇIKLANACAK: dilim sınırları] olarak uygulandığı için ocak neti çoğu zaman zam oranından daha fazla artmış görünür. Ayrıntısı [memur maaşı nasıl hesaplanır](/blog/memur-maasi-nasil-hesaplanir) ve [enflasyon farkı](/blog/enflasyon-farki-nedir) yazılarında.

Ocak maaşı [AÇIKLANACAK: 15 Ocak 2027 maaş gününün haftanın hangi günü olduğu ve öne çekilip çekilmediği, src/data/takvim.ts ile teyit] tarihinde yeni katsayılarla ödenecek. Katsayılar maaş hesaplandıktan sonra açıklanırsa fark bordrosuyla ödenir.

*Kaynaklar: TÜİK Tüketici Fiyat Endeksi, Aralık 2026 bülteni ([AÇIKLANACAK: bağlantı]); Hazine ve Maliye Bakanlığı Ocak 2027 Mali ve Sosyal Haklar Genelgesi ([AÇIKLANACAK: bağlantı]); SGK ([AÇIKLANACAK: duyuru bağlantısı]); Resmî Gazete ([AÇIKLANACAK: tarih/sayı, varsa]). Rakamlar [AÇIKLANACAK: tarih] itibarıyla bilgi amaçlıdır.*
