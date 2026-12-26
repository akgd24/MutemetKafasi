---
title: "Excel ile Bordro Kontrolü: Mutemet İçin Pratik Formüller"
description: "KBS'den alınan bordro verilerini Excel'de kontrol etmek için kullanabileceğiniz formüller: fark analizi, koşullu biçimlendirme, DÜŞEYARA ve özet tablolar."
date: 2026-12-01T08:40:00Z
tags: ["Mutemetlik", "Excel", "Kontrol"]
category: "Maaş ve Bütçe"
---

KBS maaşları hesaplar, ama kontrol etmek mutemetin işidir. Bu kontrolün en güçlü yardımcısı da çoğu zaman masanızdaki **Excel**'dir. Bu yazıda, bordro kontrolünde yıllardır kullandığım pratik Excel tekniklerini paylaşıyorum.

> Sitedeki [Maaş ve Bütçe](/maas-ve-butce) bölümünde, bordro hesaplamaları için hazırlanmış ücretsiz bir Excel şablonu da bulabilirsiniz.

## Hazırlık: Veriyi Excel'e almak

KBS ve benzeri sistemlerin rapor ekranlarından, bordro verilerini genellikle **Excel** veya **CSV** formatında dışa aktarabilirsiniz. İki aylık veriyi (bu ay ve geçen ay) ayrı sayfalara alın:

- **Sayfa1:** Bu ayın bordrosu
- **Sayfa2:** Geçen ayın bordrosu

Her iki sayfada da **T.C. kimlik no** veya **sicil no** sütunu olmalı. Bu, iki ayı eşleştirmek için anahtarınız olacak.

> **Gizlilik uyarısı:** Bordro verileri kişisel veridir. Excel dosyalarınızı şifreleyin ve güvenli yerde saklayın. Bakınız: [KVKK ve bordro gizliliği](/blog/kvkk-bordro-gizliligi).

## 1. DÜŞEYARA (VLOOKUP) ile iki ayı eşleştirmek

Bu ayın sayfasında, her personelin geçen ayki net maaşını getirmek için:

```
=DÜŞEYARA(A2; Sayfa2!A:Z; 15; YANLIŞ)
```

- `A2`: Bu ayki T.C. kimlik no,
- `Sayfa2!A:Z`: Geçen ayın verisi,
- `15`: Net maaşın bulunduğu sütun numarası,
- `YANLIŞ`: Tam eşleşme.

Yeni Excel sürümlerinde daha esnek olan **ÇAPRAZARA (XLOOKUP)** fonksiyonunu da kullanabilirsiniz:

```
=ÇAPRAZARA(A2; Sayfa2!A:A; Sayfa2!O:O; "YENİ")
```

Bu formül, geçen ay olmayan personel için "YENİ" yazar.

## 2. Fark ve yüzde fark

Bu ay ile geçen ay arasındaki farkı hesaplamak için:

```
Fark:        =O2 - P2
Yüzde fark:  =EĞER(P2=0; ""; (O2-P2)/P2)
```

(`O2`: bu ayki net, `P2`: geçen ayki net)

## 3. Koşullu biçimlendirme ile sapmaları görmek

Yüzde fark sütununu seçin ve **Koşullu Biçimlendirme > Hücre Kurallarını Vurgula** ile:

- **%5'ten büyük** artışları sarı,
- **%5'ten büyük** azalışları kırmızı

renklendirin. Böylece yüzlerce satır arasında dikkat edilmesi gerekenler bir bakışta görünür.

## 4. Eşleşmeyenleri bulmak

**Bu ay olup geçen ay olmayan** (yeni başlayan) personel:

```
=EĞER(EHATALIYSA(DÜŞEYARA(A2; Sayfa2!A:A; 1; YANLIŞ)); "YENİ"; "")
```

**Geçen ay olup bu ay olmayan** (ayrılan) personel için aynı formülü Sayfa2'de, Sayfa1'e bakacak şekilde kullanın.

Bu iki liste, ay içindeki göreve başlama ve ayrılmalarla karşılaştırılmalıdır.

## 5. Kalem bazında karşılaştırma

Sadece net maaşı değil, önemli kalemleri de karşılaştırın:

- **Aile yardımı:** Değişen varsa, aile durum bildirimiyle uyumlu mu? Bakınız: [Aile durum bildirimi](/blog/aile-durum-bildirimi).
- **Gelir vergisi:** Büyük artış varsa, vergi dilimi değişikliği mi? Bakınız: [Kümülatif vergi matrahı](/blog/kumulatif-vergi-matrahi).
- **Ek ödeme:** Azalma varsa, rapor kesintisi mi? Bakınız: [Ek ödeme](/blog/ek-odeme-nedir).
- **İcra kesintisi:** Yeni başlayan veya biten var mı?

## 6. Özet tablo (PivotTable)

Bordronun genel toplamlarını kontrol etmek için **Özet Tablo** oluşturun:

- **Satırlar:** Unvan veya birim,
- **Değerler:** Brüt toplam, kesinti toplamı, net toplam, personel sayısı.

Bu tablo, iki ayın toplamlarını karşılaştırmanızı ve beklenmedik bir artış/azalışın hangi gruptan kaynaklandığını bulmanızı sağlar.

## 7. Toplam sağlaması

KBS'nin verdiği bordro toplamlarıyla, Excel'deki toplamların **aynı olduğunu** kontrol edin:

```
=TOPLA(O:O)
```

Fark varsa, veri aktarımında bir sorun olabilir.

## 8. Basit bir kontrol sayfası

Tüm bunları bir "Kontrol" sayfasında toplayın:

| Kontrol | Sonuç |
|---------|-------|
| Personel sayısı (bu ay / geçen ay) | |
| Yeni başlayan sayısı | |
| Ayrılan sayısı | |
| %5'ten fazla değişen personel sayısı | |
| Toplam net (bu ay / geçen ay) | |
| Toplam fark | |

Bu sayfayı her ay doldurmak, 10-15 dakikanızı alır ama birçok hatayı yakalamanızı sağlar.

## Son söz

Excel, mutemetin en güçlü kontrol aracıdır. Bu birkaç basit formül, bordro kontrolünüzü sistematik hâle getirir. Bu kontrolün mantığını [bir önceki ayla karşılaştırma tekniği](/blog/onceki-ayla-karsilastirma) yazısında daha ayrıntılı anlattım.

> *Formüllerdeki ayırıcılar (; veya ,) Excel'in dil ayarlarına göre değişebilir.*

## Kaynaklar

- [193 sayılı Gelir Vergisi Kanunu](https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=193&MevzuatTur=1&MevzuatTertip=4), md. 103 (Resmî Gazete: 06.01.1961, sayı 10700)
- [5510 sayılı Sosyal Sigortalar ve Genel Sağlık Sigortası Kanunu](https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=5510&MevzuatTur=1&MevzuatTertip=5) (Resmî Gazete: 16.06.2006, sayı 26200)

Mevzuatın güncel hâlini [mevzuat.gov.tr](https://www.mevzuat.gov.tr) ve [Resmî Gazete](https://www.resmigazete.gov.tr) üzerinden kontrol edebilirsiniz. Kanun maddeleri zaman içinde değişebilir; işlem yapmadan önce güncel metni esas alın.
