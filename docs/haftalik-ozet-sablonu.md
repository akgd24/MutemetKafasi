# Haftalık özet şablonu: "Bu hafta maaşınızı ne etkiledi?"

Her pazartesi yayımlanır. Önceki pazartesi–pazar arasını kapsar. Kategori: Maaş ve Bütçe. Etiket: "Haftalık Özet".
Dosya adı: `src/content/blog/haftalik-ozet-YYYY-AA-GG.md` (GG = pazartesi).

## Kaynak tarama listesi (her hafta)
1. Resmî Gazete (resmigazete.gov.tr): her günün fihristinde "Kanun", "Cumhurbaşkanı Kararı", "Yönetmelik", "Tebliğ" başlıkları. Aranacak kelimeler: aylık, ücret, tazminat, ek ödeme, harcırah, gündelik, vergi, damga, SGK, emekli, izin, memur, sözleşmeli, işçi.
2. Hazine ve Maliye Bakanlığı (hmb.gov.tr): genelgeler, mali ve sosyal haklar.
3. Gelir İdaresi (gib.gov.tr): tebliğler, sirkülerler (gelir vergisi dilimleri, asgari ücret istisnası).
4. SGK (sgk.gov.tr): genelgeler (prim, emeklilik, GSS).
5. TÜİK (tuik.gov.tr): enflasyon bülteni (ayın 3'ü civarı).
6. Sitedeki takvim: /maas-takvimi

## Yazı iskeleti
```
---
title: "Haftalık Özet: [gün]–[gün] [Ay] [Yıl]"
description: "Bu hafta maaşınızı ne etkiledi? [en önemli 2 başlık]. 5 maddede kısa özet ve önümüzdeki haftanın takvimi."
date: [pazartesi]T08:00:00Z
tags: ["Haftalık Özet", "Mevzuat", "Memur Maaşı"]
category: "Maaş ve Bütçe"
---

Bu hafta [tek cümlelik özet].

## 1. [Başlık]
**Ne oldu?** ...
**Kimi etkiliyor?** ...
**Ne yapmalısınız?** ... (yoksa "Bir şey yapmanız gerekmiyor.")
Kaynak: [Resmî Gazete, tarih, sayı](bağlantı)

(en fazla 5 madde; olmayan haftada "Bu hafta maaşları doğrudan etkileyen bir düzenleme yayımlanmadı" yazılır)

## Önümüzdeki hafta
- [tarih]: ...

## Bu haftanın aracı
[İlgili hesaplayıcı ya da şablon]
```

## Kurallar
- Yalnızca resmî kaynakta gördüğümüz bilgiyi yazarız; "kulis" ve "beklenti" haberleri madde yapılmaz, gerekiyorsa "Beklenen" başlığı altında açıkça belirtilir.
- Her maddenin kaynağı (tarih ve sayı) yazılır.
- Rakam varsa hesaplayıcılar ve guncel.ts ile aynı olmalı.
