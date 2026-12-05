# İş 1 / Teslim 3: Takip edilecek resmî kaynaklar ve beklenen tarihler

Hazırlayan: Emre Yıldız (web-sorumlusu) · Tarih: 5 Aralık 2026 · Durum: **TASLAK**

## 1. Resmî kaynaklar

| Ne? | Birincil kaynak | Bağlantı | Not |
|---|---|---|---|
| Her şeyin yayımı (karar, tebliğ, kanun) | Resmî Gazete | https://www.resmigazete.gov.tr · günlük sayı: `https://www.resmigazete.gov.tr/eskiler/YYYY/AA/YYYYAAGG.htm` | Her gün sabah taranır (aşağıdaki kayıt) |
| 657 sayılı Kanun güncel metni | Mevzuat Bilgi Sistemi | https://www.mevzuat.gov.tr | Aile yardımı (md. 202–206), doğum/ölüm yardımı göstergeleri |
| 2027 gelir vergisi tarifesi, istisna tutarları | Gelir İdaresi Başkanlığı + Resmî Gazete (GVK Genel Tebliği) | https://www.gib.gov.tr | Tebliğ numarası ve tarihi açıklanınca yazılacak |
| Yeniden değerleme oranı (maktu tutarlar, damga vergisi üst sınırı) | Gelir İdaresi / Resmî Gazete (VUK Genel Tebliği) | https://www.gib.gov.tr | 2027 için yayımlanıp yayımlanmadığı **kontrol edilmeli** (genelde kasım sonu) |
| 2027 asgari ücret | Çalışma ve Sosyal Güvenlik Bakanlığı, Asgari Ücret Tespit Komisyonu kararı → Resmî Gazete | https://www.csgb.gov.tr | Komisyon kararı RG'de yayımlanınca kesinleşir |
| SGK prime esas kazanç alt/üst sınırı | SGK genelgeleri / duyurular | https://www.sgk.gov.tr | Asgari ücretle birlikte |
| Aralık 2026 TÜFE | TÜİK | https://data.tuik.gov.tr | Bülten bağlantısı haberde kaynak olarak verilecek |
| Ocak–Haziran 2027 katsayıları, kıdem tavanı | Hazine ve Maliye Bakanlığı, Mali ve Sosyal Haklar Genelgesi | https://www.hmb.gov.tr ve https://muhasebat.hmb.gov.tr | Genelge bağlantısı yazılara kaynak olarak eklenecek |
| Memur toplu sözleşme oranları (2026–2027) | Kamu Görevlileri Hakem Kurulu kararı / Resmî Gazete | https://www.resmigazete.gov.tr | Temmuz 2027 oranı (guncel.ts A35) buradan **kontrol edilmeli** |
| 2027 Merkezi Yönetim Bütçe Kanunu (harcırah gündelikleri, ödenek cetvelleri) | TBMM → Resmî Gazete | https://www.tbmm.gov.tr | Genelde Aralık sonu (kontrol edilmeli); yolluk yazıları için |
| Emekli aylık artışları, en düşük emekli aylığı | SGK + Resmî Gazete (yasal düzenleme gerekirse) | https://www.sgk.gov.tr | |
| Bütçe/muhasebe duyuruları | Strateji Geliştirme Başkanlığı (HMB) | https://www.sgb.gov.tr | |

## 2. Beklenen açıklama takvimi

| Tarih | Ne? | Kesinlik |
|---|---|---|
| **9 Aralık 2026 (Çar), 11.00** | Asgari Ücret Tespit Komisyonu ilk toplantısı (ÇSGB ev sahipliğinde) | Basında birden fazla kaynakta aynı ([Bloomberg HT](https://www.bloomberght.com/asgari-ucret-toplantisinin-ilk-tarihi-belli-oldu-3796295), [Milliyet Uzmanpara](https://uzmanpara.milliyet.com.tr/uzmanpara/asgari-ucret-maratonu-9-aralikta-basliyor-7713035), [Diken](https://www.diken.com.tr/asgari-ucret-icin-ilk-toplanti-9-aralikta/)). **ÇSGB'nin kendi duyurusundan kontrol edilmeli.** Türk-İş'in katılım kararı aynı gün verilecekmiş (basın). |
| 9–31 Aralık 2026 | Komisyonun diğer toplantıları (basında "4 toplantı" deniyor) ve karar | **Kontrol edilmeli**; hedef 31 Aralık'a kadar karar, 1 Ocak'ta yürürlük (basın) |
| **15 Aralık 2026 (Sal)** | Memur maaş günü | `src/data/takvim.ts` ile teyit edilmeli |
| Aralık sonu | 2027 gelir vergisi tarifesi (GVK Genel Tebliği) | **Kontrol edilmeli**, kesin tarih yok |
| Aralık sonu | 2027 Bütçe Kanunu RG'de | **Kontrol edilmeli** |
| **4 Ocak 2027 (Pzt), 10.00** | TÜİK Aralık 2026 TÜFE | Eskiden 3 Ocak yazıyordu; 3 Ocak 2027 Pazar. 2027 takvimine ulaşılamadı (turkiye.gov.tr takvim sayfası boş döndü, tuik.gov.tr yanıt vermedi, 5 Aralık 2026). Geçmiş örnek: 3 Ocak 2021 Pazar → Aralık 2020 TÜFE 4 Ocak 2021 Pzt açıklandı ([Medyascope](https://medyascope.tv/2021/01/04/turkiye-2020-yilini-tuketici-fiyatlarinda-yuzde-1460-enflasyon-ile-kapadi/)); 3 Ocak 2026 Cmt → Aralık 2025 TÜFE 5 Ocak 2026 Pzt ([Habertürk](https://www.haberturk.com/tuik-2025-aralik-enflasyonunu-ne-zaman-aciklayacak-enflasyon-beklentisi-ne-yonde-tefe-tufe-ne-olur-3848927)). **TÜİK takviminden teyit edilmeli** |
| Aralık TÜFE'den sonraki günler | HMB Ocak 2027 Mali ve Sosyal Haklar Genelgesi (katsayılar, kıdem tavanı) | **Kontrol edilmeli** |
| Ocak başı | SGK tavan/taban genelgesi, emekli aylık artışları | **Kontrol edilmeli** |
| 15 Ocak 2027 | Ocak maaşı (yeni katsayılarla) | Takvimden teyit |

## 3. Günlük Resmî Gazete tarama kaydı (7–13 Aralık haftası boyunca doldurulacak)

Ölçüt: Maaşı ilgilendiren her şey (katsayı, 657, GVK/damga tebliği, asgari ücret, SGK, toplu sözleşme, bütçe, harcırah, emekli aylığı). Varsa: başlık + RG tarih/sayı + bağlantı + "neden önemli" tek cümle.

| Tarih | Sayı | Maaşla ilgili madde | Sonuç |
|---|---|---|---|
| **5 Aralık 2026 (Cmt)** | 33451 | **Yok.** İçerik: 6 Cumhurbaşkanı Kararı (12087–12092: 2027 yılı 3212 sayılı Kanun kapsamı anlaşmasız alım limiti (İçişleri/Jandarma–Sahil Güvenlik), teknoloji geliştirme bölgesi sınırı, 3 acele kamulaştırma, TÜBA organizasyonları için 4734 usul-esasları); 4 yönetmelik (Cumhurbaşkanlığı Raportörlüğü, Tek Kullanımlık Plastikler, Emniyet Hizmetleri Sınıfı kıyafet, Elektrik Piyasası Dengeleme ve Uzlaştırma); "Tespit Kararları" tebliği (No: 2026/70–81); EPDK kurul kararları; Yargıtay 9. HD kararı; ilanlar. | Siteye haber önerisi yok. Kaynak: https://www.resmigazete.gov.tr/eskiler/2026/12/20261205.htm (sayfa özet aracıyla okundu, Türkçe karakterler bozuk geldi; "Tespit Kararları"nın konusu okunamadı, PDF'ten **kontrol edilmeli**). **5 Ara 23.20 (TSİ) teyit:** resmigazete.gov.tr ana sayfası hâlâ 33451'i gösteriyor; tebliğ "işyeri/işkolu tespit kararları" (No: 2026/70–81) olarak özetlendi, 6356 s. Kanun kapsamında işkolu tespiti olduğu tahmin ediliyor, maaşla ilgisi yok (metinden **kontrol edilmeli**). |
| 6 Aralık 2026 (Paz) | – | **Henüz yayımlanmadı.** 5 Ara saat 23.20 (TSİ) itibarıyla https://www.resmigazete.gov.tr/eskiler/2026/12/20261206.htm 404 veriyor; ana sayfadaki son sayı 33451 (5 Aralık). Sayı gece yarısından sonra yayımlanır. | 6 Aralık sabahı yeniden bakılacak. |
| 7 Aralık 2026 (Pzt) | | | |
| 8 Aralık 2026 (Sal) | | | |
| 9 Aralık 2026 (Çar) | | | (Asgari ücret komisyonu ilk toplantısı; ÇSGB duyurusuna da bakılacak) |
| 10 Aralık 2026 (Per) | | | |
| 11 Aralık 2026 (Cum) | | | |
| 12 Aralık 2026 (Cmt) | | | |
| 13 Aralık 2026 (Paz) | | | |

Kural (haftalık plandan): asgari ücret veya vergi dilimi açıklanırsa diğer işler durur, öncelik İş 1'e geçer.
