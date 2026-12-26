---
title: "Bir Önceki Ayla Karşılaştırma Tekniği: Hatayı Göndermeden Bulmak"
description: "Bordro kontrolünün en etkili yöntemi: bu ayı geçen ayla karşılaştırmak. Neye bakılır, hangi sapmalar normaldir, hangileri alarm işaretidir?"
date: 2026-12-01T08:30:00Z
tags: ["Mutemetlik", "Kontrol", "Bordro"]
category: "Mutemet Rehberi"
---

Mutemetlikte bana en çok fayda sağlayan tek bir alışkanlık söylemem gerekirse, cevabım şu olurdu: **Bordroyu göndermeden önce bir önceki ayla karşılaştırmak.**

Bu basit teknik, yıllar içinde sayısız hatayı daha muhasebe birimine gitmeden yakalamamı sağladı. Bu yazıda bu tekniği adım adım anlatıyorum.

## Mantığı nedir?

Bir kurumun maaş bordrosu, aydan aya **büyük ölçüde aynı kalır.** Aynı personel, aynı derece/kademe, aynı kesintiler... Değişiklikler istisnadır.

Bu yüzden, **değişen her şey açıklanabilir olmalıdır.** Açıklayamadığınız bir değişiklik, muhtemelen bir hatadır.

## Adım 1: Genel toplamlar

Önce büyük resme bakın:

- **Personel sayısı:** Geçen ay kaç kişi, bu ay kaç kişi?
- **Toplam brüt**
- **Toplam kesinti**
- **Toplam net**

### Beklenen değişiklikler

- **Ocak ve temmuz:** Katsayı artışı nedeniyle toplam brüt artar. Bakınız: [Ocak ve Temmuz](/blog/ocak-temmuz-katsayi).
- **Yılın ikinci yarısı:** Vergi dilimi geçişleri nedeniyle toplam net, aynı brütte azalabilir.
- **Personel değişiklikleri:** Yeni başlayan ve ayrılanlar.

### Alarm işaretleri

- Katsayı değişikliği olmayan bir ayda **toplam brütte büyük değişiklik,**
- Personel sayısı aynı olduğu hâlde **toplamlarda belirgin fark.**

## Adım 2: Personel listesi

- **Yeni gelenler:** Bu ay listede olup geçen ay olmayanlar. Her biri için göreve başlama yazısı veya maaş nakil bildirimi var mı? Bakınız: [Maaş nakil bildirimi](/blog/maas-nakil-bildirimi).
- **Ayrılanlar:** Geçen ay olup bu ay olmayanlar. Her biri için ayrılış belgesi var mı?
- **Kıst ödemeler:** Ay içinde başlayan/ayrılan personelin kıst hesapları doğru mu? Bakınız: [Kıst maaş](/blog/kist-maas).

## Adım 3: Kişi bazında sapmalar

Her personelin net maaşını geçen ayla karşılaştırın. **Belirli bir eşiğin** (örneğin %3–5) üzerinde değişenleri listeleyin.

Bu listedeki her bir kişi için şu soruyu sorun: **"Bu değişikliğin sebebini biliyor muyum?"**

### Açıklanabilir sapmalar

| Sapma | Olası sebep |
|-------|-------------|
| Net azaldı, gelir vergisi arttı | Vergi dilimi değişti |
| Net azaldı, ek ödeme azaldı | Rapor kesintisi |
| Net azaldı, yeni kesinti var | İcra, BES, sendika, borç |
| Net arttı, aylık arttı | Kademe/derece ilerlemesi |
| Net arttı, aile yardımı arttı | Doğum, evlilik |
| Net azaldı, aile yardımı azaldı | Eşin işe başlaması, çocuğun yaş sınırı |

### Açıklanamayan sapmalar

Sebebini bilmediğiniz her sapmayı **incelemeden göndermeyin.** Çoğu zaman bir veri giriş hatası, yanlış uygulanan bir değişiklik ya da unutulan bir işlem çıkar.

## Adım 4: Kalem bazında kontrol

Sadece net maaşa bakmak bazen yetmez. Bir artış ve bir azalış birbirini götürebilir. Önemli kalemleri ayrıca karşılaştırın:

- **Aylık / derece-kademe** değişiklikleri,
- **Aile yardımı** değişiklikleri,
- **Ek ödeme** değişiklikleri,
- **Gelir vergisi** değişiklikleri,
- **Yeni veya biten kesintiler.**

## Adım 5: Değişmemesi gerekenler

Bazen hata, değişmesi gereken bir şeyin **değişmemesidir:**

- Terfi tarihi gelen personelin kademesi ilerlemiş mi?
- 18 yaşını dolduran çocuğun yardımı (öğrenimde değilse) kesilmiş mi?
- Biten icra borcunun kesintisi durmuş mu?
- Vekâleti sona eren personelin vekâlet aylığı kesilmiş mi?

Bu kontrolleri [takip tablonuzla](/blog/bir-mutemetin-ay-takvimi) yapabilirsiniz.

## Pratik araç: Excel

Bu karşılaştırmayı elle yapmak, büyük kurumlarda saatler alabilir. Excel ile 15 dakikaya indirebilirsiniz. Formülleri [Excel ile bordro kontrolü](/blog/excel-bordro-kontrolu) yazısında paylaştım.

## Son söz

Bir önceki ayla karşılaştırma, mutemetin en basit ama en güçlü iç kontrol aracıdır. "Değişen her şey açıklanabilir olmalı" ilkesini benimsediğinizde, hataların büyük çoğunluğunu muhasebe biriminden ya da personelden önce siz bulursunuz. Bakınız: [İç kontrol ve mutemet](/blog/ic-kontrol).

> *Bu yazı kişisel deneyimlere dayanır. Kurumunuzun iç kontrol prosedürlerini de esas alın.*

## Kaynaklar

- [193 sayılı Gelir Vergisi Kanunu](https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=193&MevzuatTur=1&MevzuatTertip=4), md. 103 (Resmî Gazete: 06.01.1961, sayı 10700)

Mevzuatın güncel hâlini [mevzuat.gov.tr](https://www.mevzuat.gov.tr) ve [Resmî Gazete](https://www.resmigazete.gov.tr) üzerinden kontrol edebilirsiniz. Kanun maddeleri zaman içinde değişebilir; işlem yapmadan önce güncel metni esas alın.
