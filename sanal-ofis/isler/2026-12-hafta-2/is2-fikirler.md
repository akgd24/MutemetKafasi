# İş 2: "Ocak zammı" içerik paketi, 8 fikir

Hazırlayan: Selin Erdem (fikir-uretici) · Tarih: 5 Aralık 2026 · Durum: **TASLAK, patron seçimi bekliyor (Salı 8 Aralık)**

Eksen: **"Ocak zammı şimdiden en az %7,44, aralık enflasyonu ne değiştirir?"**
Paket: 1 uzun video (8–10 dk), 3 Shorts (her biri 45 sn altı), 3 Instagram gönderisi. Hiçbiri yayımlanmayacak, hepsi taslak.

## Kullanılacak rakamlar (yalnızca bunlar)

Kaynak: `src/data/guncel.ts` (GUNCELLEME = 3 Aralık 2026) ve `src/content/haberler/kasim-2026-enflasyon-ocak-zammi.md`. Hesaplar `zamHesabi()` mantığıyla tekrar kontrol edildi, haberdeki değerlerle tutuyor.

| Kalem | Değer |
|---|---|
| Aylık TÜFE: Temmuz / Ağustos / Eylül / Ekim / Kasım | %1,78 / %1,84 / %1,84 / %2,58 / %1,11 |
| Yıllık TÜFE (Kasım 2026) | %30,08 |
| Temmuz–Kasım birikimli enflasyon | %9,49 (toplanırsa %9,15, ama çarpılır) |
| Temmuz 2026 toplu sözleşme zammı | %7 |
| Ocak 2027 toplu sözleşme zammı | %5 |
| Memur enflasyon farkı (şimdilik) | %2,32 (1,0949 ÷ 1,07 − 1) |
| Memur ve memur emeklisi ocak zammı (en az) | %7,44 (1,0232 × 1,05 − 1) |
| SSK / Bağ-Kur emeklisi ocak zammı (en az) | %9,49 |
| Aralık senaryoları (haberdeki tablo) | Aralık %0,80 → memur %8,30, SSK %10,36 · %1,00 → %8,51 / %10,58 · %1,20 → %8,73 / %10,80 · %1,50 → %9,05 / %11,13 |
| Aralık enflasyonunun açıklanma tarihi | 3 Ocak 2027 |

Kullanılmayacaklar: 2027 vergi dilimleri, 2027 asgari ücret, Ocak 2027 katsayıları (henüz yok). Aralık için "beklenti" rakamı verilmeyecek; yalnızca haberdeki 4 senaryo "örnek" diye gösterilecek.

## Standart uyarı (her içerikte)

Ortak metin (Kerem kanala göre kısaltabilir, anlamı değişmesin):

> "Bu rakamlar 3 Aralık 2026'daki kasım verisine göre **alt sınırdır, kesin değildir**. Aralık enflasyonu 3 Ocak 2027'de açıklanınca zam oranı değişecek."

Kanal başına yerleşim:

- **Uzun video:** Girişte ilk 30 sn içinde sözlü + ekranda alt bant; her rakam ekrana geldiğinde köşede sabit küçük etiket "kasım verisi, kesin değil"; kapanışta tekrar + açıklamaya yazılı hali.
- **Shorts:** İlk 3 sn'de ekranda "EN AZ / KESİN DEĞİL" damgası, son 3 sn'de "3 Ocak'ta kesinleşir" kartı; açıklamada tam uyarı.
- **Instagram:** Kapak kartında rakamın yanında "en az" ve "3 Ocak'ta kesinleşir" ibaresi; son kartta tam uyarı; açıklamanın ilk satırında kısa uyarı (kart paylaşıldığında da uyarı görünsün diye kapakta da olmalı).

## Üretilen ve elenen ham fikirler

Önce 13 ham fikir çıktı. Varyasyonlar birleştirildi, şunlar elendi:

| Elenen fikir | Neden |
|---|---|
| "Aralık enflasyonu kaç gelir? Tahmin anketi" | Tahmin rakamı vermiş oluruz; kaynaksız rakam kuralına ters. Senaryo tablosu (Fikir 1) aynı merakı güvenli karşılıyor. |
| "Yıllık %30,08'e karşı %7,44: reel kayıp mı?" | Yorum/siyasi tartışmaya kayar, yıllık ve 6 aylık oranlar karıştırılırsa yanlış okunur. |
| "Ocak 2027 maaş tablosu, unvan unvan" | Katsayılar açıklanmadan yapılamaz; Ocak'ta İş 1 kapsamında yapılmalı. |
| "Asgari ücret 2027 ve memura etkisi" | Rakam yok; açıklanınca ayrı paket. |
| "Aylıklar çarpılır, toplanmaz" (tek başına) | Fikir 2'nin parçası, onun içine alındı. |

## 8 fikir

### Fikir 1: "Aralık kaç gelirse zammım ne olur?"
- **Özet:** Haberdeki 4 aralık senaryosunu (%0,80 / %1,00 / %1,20 / %1,50) memur ve SSK/Bağ-Kur için tek bakışta okunur bir tabloya çevirip "kendi senaryonu hesapla" diye hesaplayıcıya yönlendiriyoruz.
- **Kanal:** Instagram karusel (5–6 kart). Shorts'a da uyar.
- **Neden ilgi çeker:** Ekseni doğrudan cevaplıyor; herkesin sorusu "aralık şu gelirse ne olur". Kaydedilip paylaşılacak türden bir kart.
- **Emek:** Düşük (rakamlar hazır, kart dili `public/images/kartlar/` ile uyumlu tablo).
- **Bağlandığı mevcut içerik:** `enflasyon-farki-nedir`, 3 Aralık haberi, `/maas-ve-butce/ocak-2027-zam-hesaplayici`.
- **Uyarı:** Tablo başlığı "Örnek senaryolar, tahmin değildir"; kapak kartında "en az %7,44, 3 Ocak'ta kesinleşir".

### Fikir 2: "%7,44 nereden çıktı? 3 adımda hesap"
- **Özet:** Zammı üç adımda gösteriyoruz: aylıklar çarpılır (%9,15 değil %9,49), %7'yi aşan kısım enflasyon farkı (%2,32), farkın üstüne %5 toplu sözleşme (%7,44).
- **Kanal:** Shorts serisi (3 bölüm, her adım bir Shorts, her biri 45 sn altı).
- **Neden ilgi çeker:** "Toplamak yerine çarpmak" küçük bir şaşırtma, insanlar "ben de %9,15 sanıyordum" der. Seri halinde izlenme ve takip getirir; hesaplayıcıya güveni artırır.
- **Emek:** Orta (3 metin, ekran yazısı + hesap animasyonu).
- **Bağlandığı mevcut içerik:** `enflasyon-farki-nedir`, `memur-maasi-nasil-hesaplanir`, `toplu-sozlesme-donemi`.
- **Uyarı:** Her bölümün ilk 3 sn'sinde "kasım verisi, kesin değil" damgası; 3. bölüm "aralık eklenince bu sayı büyüyecek" cümlesiyle biter.

### Fikir 3: "Ocak zammı rehberi: %7,44'ten kesin rakama, 3 Ocak'a kadar bilmen gerekenler"
- **Özet:** Tüm ekseni tek videoda topluyoruz: 5 ayın verisi, hesabın mantığı, memur ve SSK/Bağ-Kur farkı, aralık senaryoları, ocakta net maaşın neden zamdan fazla artmış görünebileceği ve hesaplayıcıda canlı deneme.
- **Kanal:** Uzun video (8–10 dk).
- **Neden ilgi çeker:** Aralık boyunca en çok aranan soruya tek, düzenli cevap; 3 Ocak'a kadar güncel kalan bir "ana video". Shorts ve Instagram parçaları bu videonun kesitleri olarak ona trafik gönderir.
- **Emek:** Yüksek (senaryo, ekran kaydı, grafikler).
- **Bağlandığı mevcut içerik:** 3 Aralık haberi, `enflasyon-farki-nedir`, `memur-maasi-nasil-hesaplanir`, `emekli-maasi-nasil-hesaplanir`, `yil-sonunda-maas-neden-dusuyor`, hesaplayıcı.
- **Uyarı:** Giriş 30 sn'de sözlü + alt bant, rakamlarda köşe etiketi, kapanışta tekrar; video başlığında "en az" kelimesi, açıklamada tam uyarı ve "3 Ocak'ta güncellenecek" notu. Başlıkta kesin rakam izlenimi verilmez.

### Fikir 4: "Aynı enflasyon, iki farklı zam: memur %7,44, SSK/Bağ-Kur %9,49"
- **Özet:** Memur zammının neden toplu sözleşmeye (%7 + %5 + fark), SSK/Bağ-Kur emeklisinin zammının neden doğrudan 6 aylık enflasyona bağlı olduğunu yan yana iki sütunla anlatıyoruz.
- **Kanal:** Instagram karusel (yan yana karşılaştırma kartları). Shorts'a da uyar.
- **Neden ilgi çeker:** Ailede hem memur hem emekli olan çok; "neden onunki benimkinden fazla" sorusu yorumlarda hep çıkar. Paylaşılma potansiyeli yüksek.
- **Emek:** Düşük–orta.
- **Bağlandığı mevcut içerik:** `emekli-maasi-nasil-hesaplanir`, `5434-mu-5510-mu`, `enflasyon-farki-nedir`.
- **Uyarı:** İki sütunun başlığında da "en az"; son kartta senaryo örneği (aralık %1,00 olursa %8,51 / %10,58) "örnektir, kesin değil" notuyla. Memur emeklisinin memurla aynı oranı aldığı haberden alındı; kartta da ayrıca belirtilmeli.

### Fikir 5: "Ocakta maaşın zamdan fazla artmış görünecek, şaşırma"
- **Özet:** Ocakta vergi matrahı sıfırlandığı için net artışın çoğu zaman zam oranından yüksek göründüğünü, aralık bordrosuyla ocak bordrosunu kıyaslarken buna dikkat etmek gerektiğini anlatıyoruz (2027 dilim rakamı kullanmadan).
- **Kanal:** Shorts.
- **Neden ilgi çeker:** Ocak bordrosu geldiğinde "zam %7,44'tü, maaşım daha çok arttı, hata mı?" sorusunu önceden cevaplıyor; Şubat'ta tekrar paylaşılabilir (o zaman da "neden düştü").
- **Emek:** Düşük.
- **Bağlandığı mevcut içerik:** `yil-sonunda-maas-neden-dusuyor`, `kumulatif-vergi-matrahi`, `brut-ayni-net-neden-degisiyor`, `onceki-ayla-karsilastirma`.
- **Uyarı:** "Zam oranı kasım verisine göre en az %7,44, kesin oran 3 Ocak'ta" cümlesi; 2027 vergi dilimleri henüz açıklanmadığı için "dilimler değişirse etkisi de değişir" notu.

### Fikir 6: "3 Ocak'a kadar takvim: hangi rakam ne zaman belli olur?"
- **Özet:** Aralık sonu (vergi dilimleri, asgari ücret, beklenen), 3 Ocak (aralık enflasyonu), sonraki günler (Ocak–Haziran 2027 katsayıları), ocak maaş günü sırasını tek kartta gösteriyoruz.
- **Kanal:** Instagram (tek kart veya 3 kartlık kısa karusel; hikâyeye de uyar).
- **Neden ilgi çeker:** "Ne zaman belli olacak?" en sık soru; kaydedilen, sabitlenebilen bir kart. Hesap anlatmadan hesap meraklısını sayfaya çeker.
- **Emek:** Düşük.
- **Bağlandığı mevcut içerik:** `ocak-temmuz-katsayi`, `maas-gunu-sss`, `GUNCELLEME-OCAK-2027.md` (iç belge).
- **Uyarı:** Yalnızca 3 Ocak kesin; diğer tarihler "beklenen" diye yazılmalı. Kartta "zam şimdilik en az %7,44" satırı uyarıyla.

### Fikir 7: "Zam oranı = maaş artışı değil: zam maaşına nasıl biniyor?"
- **Özet:** %7,44'ün maaşa düz çarpan olarak değil katsayılar üzerinden uygulandığını, bu yüzden net maaşın tam bu oranda artmayabileceğini bordro kalemleri üzerinden sade anlatıyoruz.
- **Kanal:** Shorts (alternatif: uzun videonun bir bölümü).
- **Neden ilgi çeker:** "Maaşım × 1,0744" hesabı yapan çok; yanlış beklentiyi düzeltmek güven getirir, "Bordromu Anlat" aracına doğal yönlendirme.
- **Emek:** Orta (bordro görseli gerekir; katsayı rakamı vermeden anlatılmalı).
- **Bağlandığı mevcut içerik:** `memur-maasi-nasil-hesaplanir`, `maas-bordrosu-nasil-okunur`, `ocak-temmuz-katsayi`, Bordromu Anlat sayfası.
- **Uyarı:** "Oran kasım verisine göre en az %7,44; Ocak katsayıları açıklanınca kesin tutar belli olur."

### Fikir 8: "Bir mutemetin aralık–ocak telaşı: zam gelince bordroda ne değişir?"
- **Özet:** Mutemet gözünden 3 Ocak'tan sonraki günler: katsayı girişi, ocak bordrosu, gerekirse fark bordrosu, önceki ayla karşılaştırma; izleyiciye "maaşın neden bu tarihte bu tutarda yattı" perdesini aralıyoruz.
- **Kanal:** Uzun video (alternatif: Instagram karusel).
- **Neden ilgi çeker:** Sitenin kimliğine ("Mutemet Kafası") en uygun açı; mutemet ve memur izleyicide perde arkası merakı. Rakama en az bağımlı fikir, aralık verisinden sonra da eskimez.
- **Emek:** Yüksek (uzun video olarak) / orta (karusel olarak).
- **Bağlandığı mevcut içerik:** `ocak-temmuz-katsayi`, `fark-bordrosu`, `yil-sonu-islemleri`, `onceki-ayla-karsilastirma`, `bir-mutemetin-ay-takvimi`.
- **Uyarı:** Rakam kullanılırsa yalnızca "en az %7,44" ve uyarıyla; tercihen rakamsız anlatım.

## Etki / emek tablosu

Etki: 1–5 (eksene uygunluk, arama/merak, paylaşılma). Emek: düşük=1, orta=2, yüksek=3. Puan = etki ÷ emek (yalnızca sıralama için kaba ölçü).

| # | Fikir | Kanal | Etki | Emek | Puan | Mevcut yazıya bağ |
|---|---|---|---|---|---|---|
| 1 | Aralık kaç gelirse zammım ne olur? | Instagram | 5 | Düşük | 5,0 | Var |
| 6 | 3 Ocak'a kadar takvim | Instagram | 3 | Düşük | 3,0 | Var |
| 5 | Ocakta maaş zamdan fazla artmış görünecek | Shorts | 3 | Düşük | 3,0 | Var (güçlü) |
| 4 | Memur %7,44, SSK/Bağ-Kur %9,49 | Instagram | 4 | Düşük–orta | 2,7 | Var |
| 2 | %7,44 nereden çıktı? 3 adım | Shorts serisi | 5 | Orta | 2,5 | Var (güçlü) |
| 3 | Ocak zammı rehberi (ana video) | Uzun video | 5 | Yüksek | 1,7 | Var (güçlü) |
| 7 | Zam oranı = maaş artışı değil | Shorts | 3 | Orta | 1,5 | Var |
| 8 | Mutemetin aralık–ocak telaşı | Uzun video | 3 | Yüksek | 1,0 | Var |

Not: Uzun video emek olarak hep pahalı; paket tek bir uzun video istediği için iki uzun video adayından etkisi yüksek olanı (3) seçilmeli.

## Önerdiğim ilk 3 (paket dengeli çıksın diye kanal başına bir fikir)

1. **Fikir 3, uzun video: "Ocak zammı rehberi".** Paketin omurgası. Diğer iki fikrin içeriği bu videonun bölümleri olduğu için senaryo tek kaynaktan çıkar, rakamlar tutarlı kalır.
2. **Fikir 2, Shorts serisi: "%7,44 nereden çıktı? 3 adım".** Doğal olarak 3 Shorts'a bölünüyor (çarpma / fark / %5), paketin 3 Shorts kotasını tek fikirle tutarlı bir seri halinde dolduruyor; her biri uzun videoya yönlendirir.
3. **Fikir 1, Instagram: "Aralık kaç gelirse zammım ne olur?"** En yüksek puan. 3 gönderiye bölünür: (a) memur senaryoları karuseli, (b) SSK/Bağ-Kur senaryoları karuseli (Fikir 4'ün karşılaştırma açısıyla), (c) "kendin hesapla + 3 Ocak'ta kesinleşir" kartı (Fikir 6'nın takvim satırıyla).

### Paket eşlemesi

| Paket parçası | Kaynak fikir |
|---|---|
| Uzun video (8–10 dk) | Fikir 3 (Fikir 5 ve 7 içinde birer bölüm) |
| Shorts 1: Aylıklar çarpılır, %9,15 değil %9,49 | Fikir 2, adım 1 |
| Shorts 2: %7'yi aşan kısım: enflasyon farkı %2,32 | Fikir 2, adım 2 |
| Shorts 3: Farkın üstüne %5: en az %7,44 | Fikir 2, adım 3 |
| Instagram 1: Aralık senaryoları, memur | Fikir 1 |
| Instagram 2: Aralık senaryoları, SSK/Bağ-Kur (memur ile yan yana) | Fikir 1 + 4 |
| Instagram 3: Kendin hesapla + 3 Ocak takvimi | Fikir 1 + 6 |

Yedekler: Shorts tarafında Fikir 5 (en ucuz, Ocak'ta tekrar kullanılabilir); Instagram tarafında Fikir 4 tek başına; Fikir 8 3 Ocak sonrası için ayrı bir uzun video olarak saklanabilir.

## Açık noktalar

- Haberde "Temmuz–Ekim aylık oranları basında derlenen verilerdir" notu var. Videoda ve kartlarda kullanmadan önce TÜİK bültenleriyle teyit edilmeli (Emre, İş 1).
- Memur emeklisinin memurla aynı oranda zam aldığı bilgisi haberden; ayrıca mevzuattan kontrol edilmeli.
- Fikir 6'daki vergi dilimi / asgari ücret / katsayı tarihleri "beklenen" niteliğinde (`GUNCELLEME-OCAK-2027.md`); kesin değil, kontrol edilmeli.
- 3 Ocak'ta rakamlar kesinleşince bu içerikler ya güncellenmeli ya da "kesinleşti" versiyonuyla değiştirilmeli; yayın planı buna göre (en geç Ocak'ın ilk haftası) düşünülmeli.
- Yayın kanalları (Instagram, YouTube) hazır mı, patrondan bekleniyor.

## Devir

- Patron: 8 fikirden 3'ünü seç (önerim 3, 2, 1). Salı 8 Aralık.
- Onur Polat (senarist): seçilen uzun video ve 3 Shorts metni; Ayşe Çelik (youtube-uzun) ve Mert Koç (shorts-icerik) ile.
- Kerem Aydın (metin-yazari): başlık/açıklamalar + 3 Instagram metni; "Standart uyarı" bölümü esas alınacak.
- Elif Şahin (instagram-icerik): 3 gönderinin kart/karusel planı, `public/images/kartlar/` görsel diliyle; kapak kartında "en az / 3 Ocak'ta kesinleşir" ibaresi zorunlu.
- Emre Yıldız (web-sorumlusu): yukarıdaki rakam tablosunun ve Temmuz–Ekim oranlarının TÜİK teyidi.
