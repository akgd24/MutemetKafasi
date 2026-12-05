# İş 3: Hesap verisi ve hesap mantığı denetimi (TASLAK)

Hazırlayan: Can Öztürk (mutemetv2-test) · Tarih: 5 Aralık 2026 · Durum: taslak, patron onayı bekliyor.
Yöntem: Dosyalar yalnızca okundu, hiçbir site dosyası değiştirilmedi. `memur.ts` ve `guncel.ts` kopyaları scratchpad'de Node ile çalıştırıldı, düzeltilmiş varyantla karşılaştırıldı. Birincil metinler indirilip okundu: 5510 sayılı Kanun (HMB PDF), 375 sayılı KHK (HMB PDF), 657 sayılı Kanun (ÇSGB PDF), ÇSGB Temmuz 2026 kıdem tavanı belgesi.

---

## 1. Özet

| | Adet |
|---|---|
| Kontrol edilen parametre (tablo 3'teki satırlar) | 80 |
| Doğru (kaynakla teyitli) | 71 |
| Hatalı | 4 (3 kritik, 1 orta) |
| Teyit edilemedi / kısmen teyitli | 5 |
| Hesap mantığında riskli yer | 14 |
| Dosyalar arası tutarsızlık | 6 |

Kısaca: Katsayılar, asgari ücret, GV tarifesi, damga oranı, SGK tavanı, kıdem tavanı, TÜFE serisi ve toplu sözleşme zamları doğru. Sorun **memur hesap motorunun SGK/kesenek tarafında**: 5510'da yan ödeme prime esas kazanca yanlış eklenmiş, 5434'te olmayan bir %5 GSS kişi payı kesiliyor ve 5434 kesenek matrahı yanlış kurulmuş. Bu üç hata her memurun netini yanlış gösteriyor; 5434'lü örnek memurda ayda yaklaşık 1.650 TL eksik net çıkıyor.

---

## 2. Hatalılar (önem sırasıyla)

### KRİTİK-1: 5510'da yan ödeme prime esas kazanca dahil edilmiş
- **Yer:** `src/data/memur.ts:126`
  `const pek = t('aylik') + t('ekgosterge') + t('taban') + t('kidem') + t('yanodeme') + t('oht');`
- **Mevcut:** PEK'e yan ödeme giriyor.
- **Doğru:** 5510 md. 80'e göre 4/1-c memurların prime esas kazancı şunlardan oluşur: (1) gösterge ve ek gösterge aylığı, (2) taban ve kıdem aylığı, (3) makam, temsil ve görev tazminatı ile 657 md. 152 tazminatları (özel hizmet tazminatı; ilave, ek veya ayrıca ödenen tazminatlar hariç). Liste sınırlayıcıdır ve **yan ödeme ile 666 KHK ek ödemesi listede yoktur**.
- **Kaynak:** 5510 sayılı Kanun md. 80, (c) bendi sigortalılar kısmı (metin: https://ms.hmb.gov.tr/uploads/2019/01/1.5.5510.pdf). İkincil kaynaklar: https://www.memurlar.net/haber/1125020/ ve https://www.memurlar.net/haber/449894/
- **Etkisi:** Her 5510'lu memurda emeklilik kesintisi (%9) ve GSS (%5), yan ödemenin %14'ü kadar fazla hesaplanıyor; net de o kadar düşük çıkıyor.
  - ORNEK girdi (3/3, ek gösterge 2200, 800 yan ödeme puanı), Aralık: mevcut net 31.652,13 TL, doğru net 31.708,08 TL, fark **+55,95 TL/ay** (yılda 631,50 TL).
  - 1/4, ek gösterge 3600, 3000 puan, 25 yıl: Aralık mevcut net 34.808,87 TL, doğru net 34.976,76 TL, fark **+167,89 TL/ay** (yılda 2.061 TL). GV matrahı da değiştiği için dilim geçişleri kayıyor.

### KRİTİK-2: 5434'lü memurdan %5 GSS kişi payı kesiliyor
- **Yer:** `src/data/memur.ts:45` (`'5434': { emeklilik: 0.16, gss: 0.05 }`), kullanımı `memur.ts:128`.
- **Mevcut:** gss 0,05.
- **Doğru:** 0. 5510 geçici md. 4'e göre 5434 kapsamındakiler için "kamu idarelerince ... her ay emekli keseneklerine esas aylıklarının %12'si oranında ayrıca genel sağlık sigortası primi ödenir". Prim kurumdan ödenir, maaştan kişi payı kesilmez.
- **Kaynak:** 5510 geçici md. 4 (aynı PDF). İkincil: memurlar.net 449894 ("GSS primi devlet payı %12", 5434'te kişi GSS payı yok).
- **Etkisi:** ORNEK girdi 5434 statüsünde: Aralık mevcut net 29.431,40 TL, doğru net yaklaşık 31.081,58 TL, fark **+1.650,18 TL/ay** (yılda yaklaşık 18.623 TL). Ekranda %5 GSS gösteren yerler de yanlış: `memur-maasi-hesaplayici.astro:91,125`, `bordromu-anlat.astro:86`.

### KRİTİK-3: 5434 kesenek matrahı yanlış kurulmuş
- **Yer:** `src/data/memur.ts:126-127`. Aynı `pek` iki statüde de kullanılıyor.
- **Mevcut:** Kesenek = %16 × (aylık + ek gösterge + taban + kıdem + yan ödeme + ÖHT).
- **Doğru:** 5434'te keseneğe esas aylık şunlardan oluşur: aylık (emekliliğe esas derece/kademe), ek gösterge, taban, kıdem ve 5434 ek md. 68/70 kapsamındaki makam, temsil, görev veya emeklilik tazminatı. **Yan ödeme ve ÖHT dahil değildir.** Emeklilik tazminatı unsuru da hiç hesaplanmıyor.
- **Kaynak:** memurlar.net 449894 (ikincil). Emeklilik tazminatı oranları için ÇSGB Temmuz 2026 belgesindeki 5434 mülga ek 70 (b) tablosu: https://csgb.gov.tr/Media/5vuhphpb/kıdem-tazminatı-2026_temmuz-dönem.pdf . **%16 oranı ve tam matrah için 5434 md. 15 birincil metni teyit edilemedi** (mevzuat.gov.tr erişilemedi).
- **Etkisi:** Yan ödeme ile ÖHT varsa kesenek fazla, emeklilik tazminatı unsuru olduğu için de eksik hesaplanıyor; yön kişiye göre değişiyor. Sayfadaki "5434 kesenek hesabı sadeleştirilmiştir" notu (`memur-maasi-hesaplayici.astro:127`) bu farkı karşılamıyor.

### ORTA-1: TÜİK açıklama günü hep ayın 3'ü kabul ediliyor
- **Yer:** `src/data/takvim.ts:32` (`new Date(y, m, 3)`, kaydırma yok).
- **Mevcut:** Her ay 3'ünde "enflasyon açıklanır".
- **Doğru:** Ayın 3'ü hafta sonuna gelirse TÜİK veriyi bir sonraki iş günü açıklıyor. Örnek: 3 Ocak 2026 cumartesiydi, Aralık 2025 verisi 5 Ocak 2026 pazartesi açıklandı.
- **Kaynak:** https://www.yenisafak.com/tuik-aralik-enflasyonu-ne-zaman-aciklanacak-6-aylik-fark-icin-kritik-tarih-h-4778752 , https://www.alomaliye.com/2026/01/05/aralik-2025-tufe-enflasyon-rakamlari/amp/
- **Etkisi:** 2027'de 3 Ocak pazar, 3 Nisan cumartesi, 3 Temmuz cumartesi, 3 Ekim pazar. **Ocak ve Temmuz zammını belirleyen iki açıklama da takvimde yanlış günde görünüyor**, .ics dosyası da aynı tarihi kullanıyor. Kesin tarihler TÜİK 2027 veri yayımlama takviminden kontrol edilmeli.

---

## 3. Tüm parametreler

Durum: D = doğru, H = hatalı, T = teyit edilemedi veya kısmen teyitli.

| # | Dosya:satır | Parametre | Değer | Kaynak | Durum |
|---|---|---|---|---|---|
| 1 | memur.ts:16 | Ocak–Haz 2026 aylık katsayı | 1,387871 | HMB mali ve sosyal haklar genelgesi, 06.01.2026 (alomaliye.com/2026/01/06/2026-yili-kidem-tazminati-tavani-aciklandi) | D |
| 2 | memur.ts:16 | Ocak–Haz 2026 taban katsayısı | 22,722793 | aynı | D |
| 3 | memur.ts:16 | Ocak–Haz 2026 yan ödeme katsayısı | 0,440141 | aynı | D |
| 4 | memur.ts:16 | Dönem tarihleri | 01.01–30.06.2026 | 657 md. 154 | D |
| 5 | memur.ts:17 | Tem–Ara 2026 aylık katsayı | 1,575512 | HMB genelgesi (Sıra No 5); ÇSGB tavan belgesi aynı katsayıyı kullanıyor | D |
| 6 | memur.ts:17 | Tem–Ara 2026 taban katsayısı | 25,794915 | ÇSGB Temmuz 2026 belgesi | D |
| 7 | memur.ts:17 | Tem–Ara 2026 yan ödeme katsayısı | 0,499649 | alomaliye.com/memur-maas-katsayisi | D |
| 8 | memur.ts:17 | Dönem tarihleri | 01.07–31.12.2026 | 657 md. 154 | D |
| 9 | memur.ts:25 | Vergi yılı | 2026 | – | D (bkz. Risk R1) |
| 10 | memur.ts:26 | Asgari ücret brüt | 33.030 TL | Asgari Ücret Tespit Komisyonu 2025/1 kararı; kpmgvergi.com, alomaliye | D |
| 11 | memur.ts:27 | Damga vergisi oranı | 0,00759 | 488 s. DVK (1) sayılı tablo IV-1; kariyer.net 2026 | D |
| 12 | memur.ts:28 | GV 1. dilim | 190.000 / %15 | GVK Genel Tebliği Seri 332, RG 31.12.2025 (5. mük.) | D |
| 13 | memur.ts:28 | GV 2. dilim | 400.000 / %20 | aynı | D |
| 14 | memur.ts:28 | GV 3. dilim (ücret) | 1.500.000 / %27 | aynı. Sağlama: 5,3 M'de ücret taban vergisi 1.697.500 TL, hesapla tutuyor | D |
| 15 | memur.ts:28 | GV 4. dilim | 5.300.000 / %35 | aynı | D |
| 16 | memur.ts:28 | GV 5. dilim | üstü / %40 | aynı | D |
| 17 | memur.ts:32-36 | Gösterge tablosu, 15 derece × 3 kademe | 1320…510 | 657 md. 43/A, I sayılı cetvel (ÇSGB 657 PDF), satır satır karşılaştırıldı | D (4–9. kademeler yok, bkz. R14) |
| 18 | memur.ts:40 | Aile yardımı, eş | 2.273 gösterge | 657 md. 202 (kanunda 1500; BKK ile artırıldı). 2.273 × 1,575512 = 3.581,14 TL, Habertürk tutarıyla aynı | D (ikincil kaynakla) |
| 19 | memur.ts:40 | Çocuk 0–6 (72. ay dahil) | 500 | 657 md. 202 ("bir kat artırımlı") | D |
| 20 | memur.ts:40 | Çocuk 6 yaş üstü | 250 | 657 md. 202 | D |
| 21 | memur.ts:40 | Engelli çocuk 0–6 | 800 | Kaynak bulunamadı; kodda kullanılmıyor | T |
| 22 | memur.ts:40 | Engelli çocuk | 400 | Kaynak bulunamadı; kodda kullanılmıyor | T |
| 23 | memur.ts:44 | 5510 MYÖ kişi payı | %9 | 5510 md. 81/a | D |
| 24 | memur.ts:44 | 5510 GSS kişi payı | %5 | 5510 md. 81 (%12,5'in %5'i) | D |
| 25 | memur.ts:45 | 5434 emekli keseneği | %16 | memurlar.net 449894 (ikincil); 5434 md. 15 metni okunamadı | T |
| 26 | memur.ts:45 | 5434 GSS kişi payı | %5 | 5510 geç. md. 4: %12, kurum öder | **H** |
| 27 | memur.ts:97 | Taban aylık göstergesi | 1.000 | 375 KHK md. 1/A | D |
| 28 | memur.ts:98 | Kıdem aylığı | yıl başına 20 gösterge, en çok 25 yıl (500) | 375 KHK md. 1/A, BKK 94/6302 | D |
| 29 | memur.ts:117 | Asgari ücret GV matrahı | brüt × (1−0,14−0,01) = 28.075,50 | GVK 23/18 | D |
| 30 | memur.ts:118 | DV istisnası | 33.030 × 0,00759 = 250,70 | DVK istisnası (7338 s.K.); kariyer.net 2026 | D |
| 31 | memur.ts:126 | Prime esas kazanç bileşenleri | yan ödeme dahil | 5510 md. 80 | **H** |
| 32 | memur.ts:126-127 | 5434 kesenek matrahı | 5510 ile aynı PEK | 5434 / memurlar.net 449894 | **H** |
| 33 | memur.ts:129 | GV matrahı dışı: aile yardımı | hariç | 657 md. 202-206, "hiçbir vergi ve kesintiye tabi tutulmaksızın" (GİB özelgesi) | D |
| 34 | memur.ts:129 | GV matrahı dışı: 666 ek ödeme | hariç | 375 KHK ek md. 9 ("damga vergisi hariç herhangi bir vergiye tabi tutulmaz") | D |
| 35 | memur.ts:134 | DV matrahı: aile yardımı hariç, ek ödeme dahil | – | aynı iki kaynak | D |
| 36 | memur.ts:130 | Sendika aidatı GV matrahından düşülür | – | GVK md. 63 | D |
| 37 | guncel.ts:8 | TÜFE Temmuz 2026 | %1,78 | TÜİK, 03.08.2026 (haberler.com, qnbinvest) | D |
| 38 | guncel.ts:9 | TÜFE Ağustos 2026 | %1,84 | TÜİK, 03.09.2026 (dunya.com, memurlar.net) | D |
| 39 | guncel.ts:10 | TÜFE Eylül 2026 | %1,84 | Sağlama: yılbaşından beri artış Ağu %22,07, Kas %28,94; Eyl × Eki × Kas = 1,05627 tutuyor | D |
| 40 | guncel.ts:11 | TÜFE Ekim 2026 | %2,58 | TÜİK, 03.11.2026 (ekonomigazetesi, borsagundem) | D |
| 41 | guncel.ts:12 | TÜFE Kasım 2026 | %1,11 | TÜİK, 03.12.2026 (halkarz, ekonomigazetesi) | D |
| 42 | guncel.ts:14 | Yıllık TÜFE Kasım 2026 | %30,08 | aynı | D |
| 43 | guncel.ts:16 | 2026/2 toplu sözleşme zammı | %7 | Kamu Görevlileri Hakem Kurulu 2025/1 kararı, **8. dönem** (RG 27.08.2025) | D |
| 44 | guncel.ts:17 | 2027/1 toplu sözleşme zammı | %5 | aynı | D |
| 45 | guncel.ts:27 | Asgari ücret neti | brüt × 0,85 = 28.075,50 | kpmgvergi, alomaliye | D |
| 46 | guncel.ts:30-38 | Enflasyon farkı formülü | max(0, Π/(1,07) − 1) | Toplu sözleşme enflasyon farkı hükmü; yöntem doğru, Aralık verisi bekleniyor | D |
| 47 | guncel.ts:4 | Güncelleme tarihi | 3 Aralık 2026 | Kasım TÜFE açıklamasıyla aynı gün | D |
| 48 | hesap-araclari/index.html:200 | Asgari ücret | 33.030 | yukarıdaki gibi | D |
| 49 | hesap-araclari/index.html:200 | SGK PEK tavanı | 297.270 | SGK Genelgesi 2026/2; 7566 s.K. md. 24 (7,5 kat yerine 9 kat) | D |
| 50 | hesap-araclari/index.html:200 | SGK işçi payı | %14 | 5510 md. 81 | D |
| 51 | hesap-araclari/index.html:200 | İşsizlik işçi payı | %1 | 4447 md. 49 | D |
| 52 | hesap-araclari/index.html:200 | Damga | 0,00759 | – | D |
| 53 | hesap-araclari/index.html:201 | GV dilimleri | 190k/400k/1,5M/5,3M | Seri 332 | D |
| 54 | hesap-araclari/index.html:119 | Ekrandaki parametre metni | yukarıdakilerle aynı | – | D |
| 55 | tazminat-araclari/index.html:178 | Damga, SGK, işsizlik | 0,00759 / 0,14 / 0,01 | – | D |
| 56 | tazminat-araclari/index.html:179 | Kıdem tavanı Ocak–Haz 2026 | 64.948,77 | Formülle sağlandı (1500+8000+500)×1,387871 + 22.722,79 + 9500×1,387871×2,15 = 64.948,77; PwC bülteni | D |
| 57 | tazminat-araclari/index.html:179 | Kıdem tavanı Tem–Ara 2026 | 73.729,87 | ÇSGB belgesi (birincil). Bazı haberlerdeki 73.729,84 yanlış | D |
| 58 | tazminat-araclari/index.html:180 | GV dilimleri | aynı | Seri 332 | D |
| 59 | tazminat-araclari/index.html:226 | İhbar süreleri | 2/4/6/8 hafta | 4857 md. 17 | D (sınırda risk, R12) |
| 60 | tazminat-araclari/index.html:262 | Fazla çalışma | ücret/225 × 1,5 | 4857 md. 41 | D |
| 61 | tazminat-araclari/index.html:262 | Fazla sürelerle çalışma | × 1,25 | 4857 md. 41 | D |
| 62 | tazminat-araclari/index.html:262 | UBGT çalışması | +1 günlük ücret | 4857 md. 47 | D |
| 63 | tazminat-araclari/index.html:269 | Yıllık fazla çalışma sınırı | 270 saat | 4857 md. 41 | D |
| 64 | tazminat-araclari/index.html:287 | Yıllık izin süreleri | 14/20/26 gün, 18 yaş altı ve 50 yaş üstüne en az 20 | 4857 md. 53 | D |
| 65 | tazminat-araclari/index.html:62 | Kıdem tazminatında yalnız damga vergisi | – | GVK 25/7 | D |
| 66 | tazminat-araclari/index.html:221 | Kıdem için en az 1 yıl şartı | – | 1475 md. 14 | D |
| 67 | paylasim-kartlari/kartlar.html:53 | P nesnesi (asgari, tavan, oranlar, dilimler) | hesap-araclari ile aynı | – | D |
| 68 | bordro-hesaplama-2026.xlsx Parametreler!B4 | Asgari ücret | 33.030 | – | D |
| 69 | Parametreler!B5 | SGK tavanı | 297.270 | – | D |
| 70 | Parametreler!B6 / B7 | SGK / işsizlik | 0,14 / 0,01 | – | D |
| 71 | Parametreler!B8 | Damga | 0,00759 | – | D |
| 72 | Parametreler!A12:B16 | GV tarifesi (ücret) | 0/190k/400k/1,5M/5,3M; %15–40 | Seri 332 | D |
| 73 | Parametreler!B19 / B20 | Asgari GV matrahı / DV istisnası (formül) | ROUND(B4×0,85) / ROUND(B4×B8) | – | D |
| 74 | Bordro!G7:K18 | Formüller (SUMPRODUCT kümülatif tarife, istisna, MAX(0)) | 12 ayın hepsi okundu | – | D |
| 75 | aylik-butce-2026.xlsx / harcama-takip-2026.xlsx | 50/30/20 hedefleri, tarih aralıkları | 0,5/0,3/0,2; 2026 ayları | Yasal parametre yok | D |
| 76 | takvim.ts:7 | Sabit tatiller | 01-01, 04-23, 05-01, 05-19, 07-15, 08-30, 10-29 | 2429 s. Kanun | D (dinî bayramlar ve 28 Ekim yarım günü yok, açıklamada belirtiliyor) |
| 77 | takvim.ts:28 | Maaş günü 15'i, tatilse önceki iş günü | – | 657 md. 164 (15'inde peşin). Tatil kaydırması uygulamadan geliyor, yazılı dayanak bulunamadı | T |
| 78 | takvim.ts:32 | Enflasyon açıklaması her ayın 3'ü | – | TÜİK uygulaması: hafta sonunda kayıyor | **H** |
| 79 | takvim.ts:35 | MUHSGK son günü 26'sı, tatilse sonraki iş günü | – | Muhtasar ve Prim Hizmet Beyannamesi düzeni; VUK 18 | T (2027 takvimi ayrıca kontrol edilmeli) |
| 80 | takvim.ts:39 | Katsayı dönemleri Ocak/Temmuz | – | 657 md. 154 | D |

Sayım: D 71 · H 4 (#26, #31, #32, #78) · T 5 (#21, #22, #25, #77, #79). #18'in birincil BKK metni okunamadı; ikincil kaynaktaki TL tutarı birebir eşleştiği için D sayıldı.

---

## 4. Hesap mantığındaki riskli yerler

| # | Dosya:satır | Risk | Örnek hatalı sonuç | Önerilen çözüm |
|---|---|---|---|---|
| R1 | memur.ts:72-75 (`donemOf`), 21, 25, 121 | Dönem bulunamazsa sessizce `GUNCEL`'e düşüyor. Vergi yılı 2026 sabit. `yillik()` hep 2026'yı hesaplıyor | `donemOf(0, 2027)` uyarısız "Temmuz–Aralık 2026" döndürüyor (Node'da denendi). Ocak 2027 satırı eklenince GUNCEL 2027 olur ama `yillik` 2026 aylarını 2026 tarifesiyle hesaplamayı sürdürür. ÖHT ve ek ödeme ölçeği (satır 92) 2027 katsayısına bağlanır, 2026 tutarları kayar | Dönem yoksa hata fırlat ya da açık uyarı döndür. `VERGI`'yi yıla göre tabloya çevir (`VERGI[2026]`, `VERGI[2027]`). `yillik(g, yil)` parametreli olsun. Ölçek tabanı "kullanıcının bordro dönemi" olarak ayrı girilsin |
| R2 | memur.ts:50-63, 86-106 | Kıst maaş ve ay ortası atama yok, girdi modelinde gün alanı bulunmuyor | 16 Kasım'da atanan memura araç tam ay brüt ve tam kesinti gösteriyor; doğrusu ilk ay için brüt × 15/30. Kümülatif matrah da şişiyor | `gun` (1–30) girdisi ekle; aylık kalemleri gün/30 ile oranla. Aile yardımı ve kıdem için ayrı kural dokümante edilsin |
| R3 | memur.ts:126 | KRİTİK-1/2/3'ün kaynağı: tek PEK iki statüye uygulanıyor | Yukarıda sayısal örnekler var | `pek5510 = aylık + ek gösterge + taban + kıdem + ÖHT (+ makam/görev/temsil)`; `kesenek5434 = (emekliliğe esas gösterge + ek gösterge) × katsayı + taban + kıdem + emeklilik tazminatı`; 5434'te `gss = 0` |
| R4 | memur.ts:118-133 | Yıl içinde başlayan ya da nakil gelen memurun devreden matrahı girilemiyor; kümülatif matrah hep 0'dan başlıyor | Haziranda nakil gelen ve önceki kurumdan 150.000 TL matrah devreden memurun Temmuz'daki %20 dilim geçişi gösterilmiyor | `devirMatrah` ve `baslangicAy` girdileri |
| R5 | memur.ts:132-133 | Asgari ücret istisnası yıllık tek `asgariBrut` ile hesaplanıyor | Yıl içinde asgari ücrete ara zam gelirse Temmuz'dan itibaren istisna yanlış çıkar. 2026'da ara zam yok, sorun bugün oluşmuyor | `asgariBrut`'u ay bazlı diziye çevir |
| R6 | memur.ts:70 ve araçlardaki `r2` | İki farklı yuvarlama fonksiyonu var. memur.ts'deki kayan nokta hatasını düzeltmiyor | `Math.round(1.005*100)/100 = 1` (beklenen 1,01). Araçlardaki `toFixed(6)` düzeltmesi memur.ts'de yok; kuruş farkı bordroyla karşılaştırmada "hata" gibi görünür | Tek ortak `r2` (toFixed(6) ile) kullanılsın |
| R7 | memur.ts:88 | Kıdem yılı küsuratlı girilebiliyor | `yil = 10,5` → 210 gösterge; doğrusu 200 (tam hizmet yılı) | `Math.floor(g.yil)` |
| R8 | memur.ts:149-159 (`fromQuery`) | Üst sınır ve tamsayı kontrolü yok | `c06=1.5`, `gosterge=99999`, `yanPuan=1e9` URL'den kabul ediliyor; anlamsız maaş üretilip paylaşılabiliyor | Tamsayı ve aralık doğrulaması; geçersiz değerde ORNEK'e dönüp uyarı ver |
| R9 | memur.ts (eksik kalem) | Sendika üyelerine ödenen toplu sözleşme ikramiyesi veya sendika ödeneği modellenmemiş. Yalnızca aidat düşülüyor | Sendika üyesi memurun neti, ödeneğin damga vergisi sonrası tutarı kadar düşük çıkıyor. 375 KHK ek md. 4: damga vergisi hariç vergi ve kesintiye tabi değil | 8. dönem toplu sözleşmedeki güncel tutar teyit edilip (bulamadım) ayrı kalem olarak eklenmeli: GV'siz, DV'li |
| R10 | memur.ts:92 | ÖHT ve ek ödeme dönem ölçeği yalnızca aylık katsayı oranına bağlı | Katsayılar farklı oranda artarsa (Ocak 2026'daki gibi taban aylığa seyyanen ekleme yapılırsa) önceki dönem ÖHT'si yanlış ölçeklenir. 2026 içinde oranlar eşit (1,135201), bugün sorun yok | En yüksek devlet memuru aylığını dönem bazında hesaplayıp oranla |
| R11 | hesap-araclari/index.html:244-248 | Netten brüte yalnızca Ocak netine göre çözülüyor | Kullanıcı yıl ortası net hedefi girerse brüt düşük çıkar. Ekranda belirtiliyor | Ay seçimi eklenebilir; düşük öncelik |
| R12 | tazminat-araclari/index.html:226 | İhbar sınırı: tam 36 ayda 8 hafta veriyor; kanun "üç yıldan fazla" diyor. `toplamAy` gün/30 yaklaşımı kullanıyor | 01.01.2023–01.01.2026 arası tam 3 yıl: araç 8 hafta, kanuna göre 6 hafta | `< 36` yerine `<= 36` ve gün bazlı karşılaştırma |
| R13 | tazminat-araclari/index.html:255-258 (`yaklasikNet`) | Asgari ücret GV/DV istisnası uygulanmıyor, dilim kullanıcıdan alınıyor | Küçük fazla mesai tutarlarında vergi fazla gösteriliyor. "Yaklaşık" etiketi var | Not yeterli; istenirse kümülatif matrah girdisi eklenebilir |
| R14 | memur.ts:31-37 | Gösterge tablosunda yalnızca 3 kademe var; 657 I sayılı cetvelde 9 kademeye kadar gidiyor | 1. derecede 4. kademe (1500) ve kademe ilerlemesi sınırındaki memurlar listeden seçilemiyor (elle gösterge girilebiliyor) | Cetveldeki tüm kademeler eklensin |

### Kapsam dışı ama ilgili bulgu (kontrol edilmeli)
- **`src/pages/maas-ve-butce/emekli-ikramiyesi-hesaplayici.astro:78-81`:** İkramiye yalnızca gösterge, ek gösterge, kıdem ve taban üzerinden hesaplanıyor. ÇSGB'nin Temmuz 2026 belgesi, devlet memuruna bir hizmet yılı için ödenen emeklilik ikramiyesinde 5. bir unsur sayıyor: en yüksek devlet memuru aylığının, kişinin ek göstergesine göre %55 / %85 / %145 / %165 / %195 / %215 / %255 oranına karşılık gelen tutarı. Bu doğruysa araç ikramiyeyi ciddi biçimde eksik gösteriyor. Örnek: ek gösterge 3600, 30 yıl. Araç yaklaşık 1,04 M TL veriyor; 5. unsur eklenince yaklaşık 1,69 M TL çıkıyor. Bu unsurun 5510'lu memurlara nasıl uygulandığı SGK'dan teyit edilmeli. Kaynak: https://csgb.gov.tr/Media/5vuhphpb/kıdem-tazminatı-2026_temmuz-dönem.pdf

---

## 5. Aynı parametrenin farklı yerlerde farklı geçtiği tutarsızlıklar

| # | Parametre | Yer A | Yer B | Doğru |
|---|---|---|---|---|
| T1 | 5510 prime esas kazanç kalemleri | memur.ts:126 (yan ödeme dahil, ek ödeme hariç) | `src/content/blog/sgk-primleri-memur.md:23` (yan ödeme **ve ek ödeme** dahil diyor) | İkisi de hariç (5510 md. 80) |
| T2 | 5434 GSS | memur.ts:45, memur-maasi-hesaplayici.astro:91 ve 125, bordromu-anlat.astro:86 ("%5") | sgk-primleri-memur.md:57 (GSS kesenek listesinde, oran yok) | Kişi payı yok; %12'yi kurum öder (5510 geç. 4) |
| T3 | Yuvarlama | memur.ts:70 `Math.round(n*100)/100` | hesap-araclari:187, tazminat:167, kartlar:54 `toFixed(6)` düzeltmeli | Tek fonksiyon |
| T4 | Asgari GV matrahı yuvarlaması | memur.ts:117 yuvarlanmıyor | hesap-araclari:213 ve Excel B19 ROUND ile | 2026'da sonuç aynı (28.075,50); ileride kuruş farkı çıkabilir |
| T5 | Ek ödeme ve SGK | memur.ts:126 (doğru biçimde dahil değil) | sgk-primleri-memur.md:23 (dahil diyor) | Dahil değil |
| T6 | Toplu sözleşme dönemi adı | İş tanımında "7. Dönem Toplu Sözleşme" | Hakem Kurulu 2025/1: 2026–2027 = **8. dönem** | 8. dönem. Sitede "7. dönem" ifadesi geçmiyor (grep ile bakıldı) |

Tutarlı olanlar: GV dilimleri 5 kopyada da aynı (memur.ts, hesap-araclari, tazminat, kartlar, Excel; README de aynı). Asgari ücret, SGK tavanı ve damga oranı her yerde aynı. `yil-sonunda-maas-neden-dusuyor.md`'deki 150.000/300.000 dilimleri açıkça "hayalî" etiketli, hata sayılmadı.

---

## Açık noktalar
1. 5434 md. 15'teki %16 kesenek oranı ve keseneğe esas aylığın tam bileşimi birincil metinden teyit edilmeli. mevzuat.gov.tr bu oturumdan erişilemedi.
2. Emekli ikramiyesindeki 5. unsur (emeklilik tazminatı oranı) 5510'lu memurlarda da uygulanıyor mu? SGK veya HMB örnek hesabıyla teyit edilmeli.
3. 8. dönem toplu sözleşmedeki sendika ödeneği veya toplu sözleşme ikramiyesinin güncel tutarı bulunamadı.
4. Engelli çocuk aile yardımı göstergeleri (800/400) için dayanak bulunamadı. Kodda kullanılmıyor; ya kaynağı eklensin ya kaldırılsın.
5. TÜİK 2027 yayım takvimi ve 2027 MUHSGK son günleri resmî takvimden kontrol edilmeli.
6. Bu denetim MutemetV2 kodunu kapsamıyor. Kodun yeri patrondan bekleniyor.

## Devir
- **Zeynep Arslan (mutemetv2-gelistirici):** KRİTİK-1/2/3 (memur.ts:45 ve 126 için statüye göre ayrı PEK ve kesenek, 5434'te GSS kişi payı 0), R1 (donemOf sessiz düşüş, yıla göre VERGI), R2 (kıst maaş), R4, R6, R7, R8. MutemetV2 motoru bu mantığı devralacaksa aynı hatalar oraya taşınmasın.
- **Emre Yıldız (web-sorumlusu):** ORTA-1 (takvim.ts'de TÜİK günü kaydırması). İçerik düzeltmeleri T1, T2, T5: sgk-primleri-memur.md:23 ve 57, memur-maasi-hesaplayici.astro:91 ve 125, bordromu-anlat.astro:86. İkramiye aracındaki 5. unsur sorusu. Emre'nin şu an düzelttiği dosyalara dokunulmadı.
- **Burak Demir (mutemetv2-lider):** Kritik hatalar düzelene kadar memur hesaplayıcıda 5434 seçeneğine "hesap geçici olarak hatalı" uyarısı konup konmayacağına patronla birlikte karar verilmeli.
