# İş 2: Instagram, 3 gönderinin kart (karusel) planı

Hazırlayan: Elif Şahin (instagram-icerik) · Tarih: 5 Aralık 2026 · Durum: **TASLAK, patron onayı bekliyor. Bu hafta hiçbir şey paylaşılmayacak.**

Metin kaynağı: `is2-instagram-metinleri.md` (Kerem Aydın). Kart metinleri oradan **birebir** alınır; bu belge yalnızca yerleşim, renk, yazı tipi ve görsel öğeyi tarif eder. Rakamlar `src/data/guncel.ts` (GUNCELLEME = 3 Aralık 2026) ve `src/content/haberler/kasim-2026-enflasyon-ocak-zammi.md` ile karşılaştırıldı, hepsi tutuyor (%9,49 · %2,32 · %7,44 · %1,11 · senaryolar %8,30 / %8,51 / %8,73 / %9,05 ve %10,36 / %10,58 / %10,80 / %11,13).

**Tarih kuralı:** Kartlarda aralık enflasyonu için gün yazılmaz. Her yerde "Ocak'ın ilk iş günü (beklenen)" ya da kısaca "Aralık verisiyle kesinleşir" kullanılır. Bir yerde gün gerekirse yalnızca "4 Ocak (beklenen)" yazılır.

---

## 1. Ortak görsel dil (sitenin mevcut kartlarıyla aynı)

Kaynak: `araclar/paylasim-kartlari/kartlar.html` (CSS değişkenleri) ve `public/images/kartlar/*.png` (4 kart, hepsi 1080×1350). Lacivert ve amber tonları `scripts/gorseller.mjs` içindeki `C` paletinden.

### Ölçü ve ızgara
- **Kart:** 1080×1350 px (4:5), PNG, RGB.
- **İç boşluk:** üst 84, sağ/sol 84, alt 64 px (mevcut `.card`). İçerik genişliği 912 px.
- **Dikey akış:** öğeler arası 36 px (`gap:36px`).
- **Profil ızgarası güvenli alanı:** Instagram profil ızgarası 4:5 kartı yanlardan kırpabilir. Kapak kartlarında bant metni, başlık ve büyük rakam yatayda ortadaki **1012 px** içinde kalmalı (84 px kenar boşluğu bunu zaten sağlıyor; bant metni sola yaslı başlar, 84 px'ten).

### Renkler
| Rol | Değer | Kullanım |
|---|---|---|
| Zemin | `#fbfaf7` | Bütün kartlar |
| Metin | `#1f2328` | Başlık, rakam, tablo |
| İkincil metin | `#5f6672` | Açıklama, alt not, altbilgi |
| Çizgi | `#e6e2da` | Tablo satır çizgileri, altbilgi çizgisi |
| Vurgu (turuncu) | `#c2410c` | Üst satır (eyebrow), **kapak bandı zemini**, "Kafası" logosu |
| Vurgu açık | `#fdeee6` | Uyarı kutusu zemini, chip'ler |
| Lacivert | `#0f2744` | Sonuç kutuları (formül sonucu), yönlendirme kutusu |
| Seri 1 (mavi) | `#257de0` | **Memur ve memur emeklisi** (renk kutucuğu, çubuk) |
| Seri 3 (yeşil) | `#00b894` | **SSK/Bağ-Kur emeklisi** (renk kutucuğu, çubuk) |

Kural: Mavi ve yeşil yalnızca renk kutucuğu (swatch) ve çubuk olarak kullanılır; rakamlar her zaman `#1f2328` metin renginde yazılır (yeşil metin açık zeminde okunmaz). Memur = mavi, SSK/Bağ-Kur = yeşil eşleşmesi **üç gönderide de aynı** kalır.

### Yazı tipleri ve boyutlar
| Öğe | Yazı tipi | Boyut / ağırlık | Mevcut sınıf |
|---|---|---|---|
| Üst satır (eyebrow) | Inter | 26 px, 700, büyük harf, harf aralığı .14em, turuncu | `.eyebrow` |
| Başlık | Lora | 76 px, 700, satır 1.08 (iç kartlarda 64 px) | `h1` |
| Açıklama | Inter | 32 px, 400, `#5f6672` | `.lede` |
| Büyük rakam | Lora | 120 px, 700, tabular rakam | `.big` |
| Madde metni | Inter | 34 px, 400; vurgu 700 | yeni `.pts` |
| Tablo | Inter | 34 px (3 sütunlu tabloda 28 px), rakam sütunu 600–700, sağa yaslı | `table`, `td.n` |
| Alt not | Inter | 26 px, `#5f6672` | `.ex` |
| Altbilgi | Lora 34 px logo + Inter 24 px not | `.foot` |

### Her kartta sabit altbilgi
- Sol: **Mutemet**`Kafası` logosu (mevcut).
- Sağ: `Kasım 2026 verisi · kesin değil · 3/7` (sayfa numarası gönderiye göre). Mevcut "2026 parametreleri · bilgi amaçlıdır" yerine bu kullanılır; böylece tek kart ekran görüntüsüyle paylaşılsa da uyarı görünür.

### İki zorunlu uyarı öğesi
1. **Kapak bandı** (yalnızca 1. kartlarda): Tam genişlik (kenardan kenara 1080 px, kart padding'inin dışına taşar), yükseklik 96 px, zemin `#c2410c`, metin beyaz Inter 34 px 700, harf aralığı .06em, sola 84 px içeriden:
   **EN AZ · Aralık verisiyle kesinleşir**
   "EN AZ" kısmı beyaz zeminli küçük kutu içinde turuncu yazı (pill, 6 px köşe) olabilir; metin aynen kalır. Konum: büyük rakamın hemen altı (rakam ve "en az" birlikte okunsun). Kontrast: beyaz / `#c2410c` yaklaşık 5,2:1, yeterli.
2. **Tam uyarı kutusu** (yalnızca son kartlarda): zemin `#fdeee6`, solda 10 px `#c2410c` şerit, köşe 12 px, iç boşluk 32 px. Üstte Inter 24 px 700 turuncu büyük harf "UYARI", altında Inter 30 px 500 `#1f2328`, satır 1.4:
   > Bu rakamlar 3 Aralık 2026'da açıklanan kasım verisine göre alt sınırdır, kesin değildir. Aralık enflasyonu Ocak'ın ilk iş günü (beklenen) açıklanınca zam oranı kesinleşir.

   Metin kısaltılmaz, punto 28 px'in altına inmez.

### Tablo kuralı
- Tablolar görsele çevrilmez, **tablo olarak** kalır (G1 K4, G2 K3, G2 K5, G3 K6).
- Satır çizgisi 2 px `#e6e2da`, satır iç boşluğu 18 px; başlık satırı Inter 26 px 700 `#5f6672` büyük harf.
- Senaryo tablolarında **hiçbir satır vurgulanmaz** (renk, kalınlık farkı yok): vurgulu satır "beklenen bu" gibi okunur. Bütün zam rakamları aynı kalınlıkta (700).
- Tablo başlığı "Örnek senaryolar, tahmin değildir" tablonun hemen üstünde chip olarak (`.chip`, `#fdeee6` zemin, turuncu metin) durur.

### Yeni CSS parçaları (kart aracına eklenecek)
`.band` (kapak bandı), `.warn` (tam uyarı kutusu), `.pts` (madde listesi, 34 px, maddeler arası 22 px, madde işareti yerine 10×10 px turuncu kare), `.vs` (iki sütun karşılaştırma), `.step` (numaralı adım: 64 px turuncu daire içinde beyaz Lora 36 px rakam), `.formula` (lacivert kutu, beyaz Lora 44 px). Ayrıntı aşağıda kartlarda.

---

## 2. Gönderi 1: Memur. "Aralık kaç gelirse ocak zammın ne olur?" (7 kart)

| # | Yerleşim (yukarıdan aşağı) | Görsel öğe | Alt metin (alt text) önerisi |
|---|---|---|---|
| **1 Kapak** | Eyebrow "Memur ve memur emeklisi" · h1 76 px "Aralık kaç gelirse ocak zammın ne olur?" (2–3 satır) · `.big`: küçük satır Inter 32 px 700 "Şimdilik" + Lora 140 px "**%7,44**", önünde Lora 56 px "EN AZ" · **kapak bandı** · altta boşluk · altbilgi `1/7` | Sağ altta, bantın altında açık gri (`#e6e2da`) çizgiyle çizilmiş takvim yaprağı ikonu (240×240, tek renk çizgi, üstünde "ARALIK", içi soru işareti `#c2410c`). Fotoğraf, kişi, kurum logosu yok. | "Memur ve memur emeklisinin ocak zammı şimdilik en az yüzde 7,44. Aralık verisiyle kesinleşecek." |
| **2** | Eyebrow "Elimizde ne var?" · h1 64 px "Ocak zammının 6 ayından 5'i belli." · madde listesi (`.pts`): "Temmuz–Kasım enflasyonu: **%9,49**" · "Kasımda aylık enflasyon: %1,11" · "Eksik tek parça: **aralık.**" · altbilgi | **6 kutucuklu ay şeridi** (tam genişlik, yükseklik 120 px, kutular arası 12 px): Tem, Ağu, Eyl, Eki, Kas kutuları dolu (`#257de0` zemin, beyaz Inter 26 px ay adı), Ara kutusu boş, kesikli `#c2410c` çerçeve, içinde turuncu "?" (Lora 56 px). Kutuların içinde aylık oran **yazılmaz** (Kerem metninde yok; Temmuz–Ekim oranları teyit bekliyor). | "Temmuzdan kasıma beş ayın enflasyonu belli, toplam yüzde 9,49. Aralık eksik." |
| **3** | Eyebrow "%7,44 nereden çıkıyor?" · dört adımlı dikey akış (`.step`, her adım solda numara dairesi, sağda 34 px metin): 1 "Temmuzda **%7** zam aldın." 2 "Enflasyon %9,49'a çıktı. %7'yi aşan kısım **enflasyon farkı: %2,32**" 3 "Ocakta toplu sözleşmeden **%5** daha var." 4 "İkisi çarpılarak birleşir:" + altında lacivert `.formula` kutusu "en az **%7,44**" · altbilgi | Adımlar arasında 2 px turuncu dikey bağlantı çizgisi (gorseller.mjs'deki ok stili). Son kutu lacivert `#0f2744`, beyaz metin, sağında küçük turuncu "EN AZ" chip'i. | "Hesap: temmuzda yüzde 7 zam, aşan kısım enflasyon farkı yüzde 2,32, ocakta yüzde 5 toplu sözleşme; birleşince en az yüzde 7,44." |
| **4 Tablo** | Eyebrow "Aralık senaryoları" · chip "Örnek senaryolar, tahmin değildir" · **tablo** 2 sütun (başlık: ARALIK ENFLASYONU / OCAK ZAMMI), 4 satır: %0,80 → **%8,30** · %1,00 → **%8,51** · %1,20 → **%8,73** · %1,50 → **%9,05** · tablo satırları 40 px Inter, rakamlar sağa yaslı · alt not `.ex` "Memur ve memur emeklisi için." · altbilgi | Sol sütun başında mavi swatch (memur rengi). Tablonun üstünde ince satır: "Bugün (aralık hariç): en az %7,44" `#5f6672` 26 px; tablonun parçası değil, referans. İsteğe bağlı; Kerem onaylamazsa çıkar. | "Örnek aralık senaryoları: aralık yüzde 0,80 olursa memur zammı yüzde 8,30; 1,00'de 8,51; 1,20'de 8,73; 1,50'de 9,05. Tahmin değildir." |
| **5** | Eyebrow "Tablo nasıl okunur?" · `.pts` üç madde (Kerem metni birebir) · altbilgi | Küçük şema: yatay ok, solda "%7,44 (taban)" sağda "aralık yükseldikçe ↑" yazısı; okun altında gri cetvel çizgileri. Ölçekli grafik **değil**, yalnızca yön gösterir. "0,1 puan" maddesi patron/Kerem çıkarırsa şema kalır. | "Aralıkta fiyatlar düşmezse zam yüzde 7,44'ün altına inmez; aralık yükseldikçe zam da yükselir." |
| **6** | Eyebrow "Bir not daha" · h1 64 px "Zam oranı maaşa düz çarpılmaz." · `.pts`: "Katsayılar üzerinden uygulanır." · "Bu yüzden net maaşın tam bu oranda artmayabilir." · "Kesin tutar, Ocak–Haziran 2027 katsayıları açıklanınca belli olur." · altbilgi | Şematik bordro kâğıdı çizimi (çizgi ikon, gorseller.mjs'deki bordro şemasının sadeleşmiş hali: başlık bloğu + gri çubuklar), bir satırın yanında turuncu "× katsayı" etiketi. **Tutar yazılmaz.** | "Zam oranı maaşa katsayılar üzerinden uygulanır; net maaş tam bu oranda artmayabilir." |
| **7 Son** | h1 64 px "Kesin rakam için aralığı bekliyoruz" · **tam uyarı kutusu** · lacivert yönlendirme kutusu: beyaz Inter 30 px "Kendi aralık tahminini gir, zammını gör:" + Lora 40 px "**Ocak 2027 Zam Hesaplayıcı**" + 26 px "profildeki bağlantıda" · en altta iki ikonlu satır (kaydet işareti, takvim): "Kaydet, ocakta karşılaştır." · altbilgi `7/7` | Kaydet (yer imi) ikonu 56 px turuncu çizgi; Instagram'ın kendi ikonunun kopyası değil, düz yer imi şekli. | "Uyarı: rakamlar kasım verisine göre alt sınırdır, kesin değildir. Aralık enflasyonu açıklanınca zam kesinleşir. Hesaplayıcı profildeki bağlantıda." |

---

## 3. Gönderi 2: SSK/Bağ-Kur. "Aynı enflasyon, iki farklı zam" (8 kart)

| # | Yerleşim | Görsel öğe | Alt metin önerisi |
|---|---|---|---|
| **1 Kapak** | Eyebrow "Ocak 2027 zammı" · h1 76 px "Aynı enflasyon, iki farklı zam" · `.vs` iki sütun (her biri 438 px, arada 36 px, ortada 2 px dikey çizgi): sol üstte mavi swatch + Inter 28 px "Memur ve memur emeklisi", altında Inter 28 px 700 "en az" + Lora 110 px "**%7,44**"; sağda yeşil swatch + "SSK/Bağ-Kur emeklisi", "en az" + Lora 110 px "**%9,49**" · **kapak bandı** · altbilgi `1/8` | Her sütunun altında aynı yükseklikte (8 px) renkli çizgi (mavi / yeşil). Çubuk grafik **kullanılmaz**: kapakta "kim fazla aldı" görüntüsünü büyütmemek için (G2 K6 dengesi). | "Ocak zammı: memur ve memur emeklisi en az yüzde 7,44, SSK/Bağ-Kur emeklisi en az yüzde 9,49. Aralık verisiyle kesinleşecek." |
| **2** | Eyebrow (yeşil swatch + "SSK/Bağ-Kur emeklisi") · h1 64 px "Kuralı sade" · lacivert `.formula` kutusu: "Ocak zammı = Temmuz–Aralık **6 aylık enflasyon**" · `.pts`: "5 ay belli: **%9,49**" · "Aralık eklenince bu oran büyüyecek." · altbilgi | G1 K2'deki 6 kutucuklu ay şeridi, bu kez dolu kutular **yeşil** `#00b894`, Ara kutusu kesikli turuncu "?". İki gönderi yan yana bakıldığında tanıdık olsun diye aynı bileşen. | "SSK ve Bağ-Kur emeklisinin ocak zammı temmuz–aralık enflasyonu kadar. Beş ayla şimdiden yüzde 9,49." |
| **3 Tablo** | Eyebrow "Aralık senaryoları, SSK/Bağ-Kur" · chip "Örnek senaryolar, tahmin değildir" · **tablo** 2 sütun (ARALIK ENFLASYONU / SSK/BAĞ-KUR ZAMMI): %0,80 → **%10,36** · %1,00 → **%10,58** · %1,20 → **%10,80** · %1,50 → **%11,13** · altbilgi | Başlıkta yeşil swatch. Görünüm G1 K4 ile birebir aynı şablon (renk kutusu dışında). | "Örnek senaryolar: aralık yüzde 0,80 olursa SSK/Bağ-Kur zammı yüzde 10,36; 1,00'de 10,58; 1,20'de 10,80; 1,50'de 11,13. Tahmin değildir." |
| **4** | Eyebrow (mavi swatch + "Memur") · h1 64 px "Memurun zammı neden farklı hesaplanıyor?" · `.pts`: "Memurun zammı toplu sözleşmeye bağlı." · "Temmuzda enflasyonu beklemeden **%7** aldı." · "Ocakta: %7'yi aşan enflasyon (**fark: %2,32**) + yeni dönemin **%5**'i." · altbilgi | Küçük iki parçalı zaman çizgisi: "Temmuz 2026 · %7 (alındı)" noktası dolu mavi, "Ocak 2027 · fark + %5" noktası içi boş mavi halka; aralarında yatay çizgi. Ölçeksiz. | "Memurun zammı toplu sözleşmeye bağlı: temmuzda yüzde 7 aldı, ocakta yüzde 2,32 fark ve yüzde 5 gelecek." |
| **5 Tablo** | Eyebrow "Yan yana" · **tablo** 3 sütun, 28 px (`.tight` + 28 px): boş başlık / mavi swatch "Memur ve memur emeklisi" / yeşil swatch "SSK/Bağ-Kur emeklisi". Satırlar: "Neye bağlı?" → "Toplu sözleşme + enflasyon farkı" / "Doğrudan 6 aylık enflasyon" · "Temmuzda alınan zam hesaba girer mi?" → "Evet, %7 düşülür" / "Hayır" · "Ocakta şimdilik" → **en az %7,44** / **en az %9,49** (Lora 44 px) · altbilgi | Sütun genişlikleri 280 / 316 / 316 px; metin sütunları sola yaslı, satır iç boşluğu 22 px, satır yükseklikleri uzun metne göre serbest. Son satır zemini `#fdeee6` (iki sütun eşit, birini öne çıkarmaz). | "Karşılaştırma tablosu: memur zammı toplu sözleşme ve enflasyon farkına, SSK/Bağ-Kur zammı doğrudan altı aylık enflasyona bağlı. Şimdilik en az yüzde 7,44 ve yüzde 9,49." |
| **6** | Eyebrow "Önce şunu bil" · h1 64 px "“Onunki benimkinden fazla” demeden önce" · `.pts` dört madde (Kerem metni birebir) · altbilgi | Görsel öğe yok, metin kartı; sol kenarda 8 px lacivert dikey şerit (sakin, tartışmayı yatıştıran ton). Bu kart **çıkarılmaz** (Kerem notu). | "İki oran aynı şeyi ölçmüyor: memur temmuzda yüzde 7'yi ayrıca almıştı, SSK/Bağ-Kur emeklisi altı ayın enflasyonunu ocakta tek seferde alıyor." |
| **7** | Eyebrow "Örnek" · h1 64 px "Aralık %1,00 gelirse" · iki yatay çubuk (`.rule` bileşeni, mevcut 50/30/20 kartındaki gibi): mavi "Memur ve memur emeklisi" → çubuk ucunda Lora 44 px **%8,51**; yeşil "SSK/Bağ-Kur emeklisi" → **%10,58** · chip "Örnektir, kesin değil." · altbilgi | Çubuk boyları sıfırdan başlar ve orantılıdır: %10,58 = 600 px ise %8,51 = 483 px. Eksen yazılmaz, değer çubuğun ucunda. Turuncu değil, seri renkleri. | "Örnek: aralık yüzde 1,00 olursa memur ve memur emeklisi yüzde 8,51, SSK/Bağ-Kur emeklisi yüzde 10,58. Kesin değildir." |
| **8 Son** | h1 64 px "İkisi de aralık verisiyle kesinleşecek" · **tam uyarı kutusu** · ince not satırı (mavi swatch) "Memur emeklisi, memurla aynı oranda zam alır." · lacivert yönlendirme kutusu "Kendi senaryonu dene: **Ocak 2027 Zam Hesaplayıcı**, profildeki bağlantıda." · altbilgi `8/8` | Yer imi ikonu yok (Kerem'in metninde kaydet çağrısı yok); istersen G1 K7'deki "Kaydet" satırı eklenir, karar Kerem'in. | "Uyarı: rakamlar kasım verisine göre alt sınırdır, kesin değildir. Aralık enflasyonu açıklanınca zam kesinleşir." |

---

## 4. Gönderi 3: "Ocak zammını kendin hesapla" + takvim (8 kart)

Adım kartlarında (2–5) ortak şablon: sol üstte 96 px turuncu daire içinde beyaz Lora 52 px adım numarası, yanında eyebrow "Adım 1 / 4"; ortada lacivert **hesap makinesi ekranı** kutusu (912×220, köşe 16 px, sağa yaslı beyaz Lora 64 px rakam, tabular); altında `.pts` açıklamalar. Böylece kaydeden kişi ocakta kartları sırayla takip edebilir.

| # | Yerleşim | Görsel öğe | Alt metin önerisi |
|---|---|---|---|
| **1 Kapak** | Eyebrow "Ocak 2027 zammı" · h1 76 px "Ocak zammını kendin hesapla" · lede 32 px "4 adım, 1 hesap makinesi" · rakam satırı (Inter 34 px): mavi swatch "Şimdilik memur **en az %7,44**" · yeşil swatch "SSK/Bağ-Kur **en az %9,49**" (iki satır alt alta) · **kapak bandı** · altbilgi `1/8` | Sağ üstte çizgi tarzı hesap makinesi ikonu (260×320, `#1f2328` 4 px çizgi, ekranında turuncu "%"). Gerçek marka/model çizimi değil. | "Ocak zammını dört adımda kendin hesapla. Şimdilik memur en az yüzde 7,44, SSK/Bağ-Kur en az yüzde 9,49. Aralık verisiyle kesinleşecek." |
| **2** | Adım 1 · h1 56 px "Başlangıç sayın: 1,0949" · ekran kutusu "1,0949" · `.pts`: "Bu, Temmuz–Kasım enflasyonu (%9,49) demek." · "Aylık oranlar toplanmaz, çarpılır. Toplasan %9,15 bulurdun; doğrusu %9,49." · altbilgi | "%9,15" üstü çizili (`#5f6672`, 3 px çizgi), yanında "%9,49" turuncu 700. | "Adım 1: başlangıç sayısı 1,0949, yani temmuz–kasım enflasyonu yüzde 9,49. Aylık oranlar çarpılır." |
| **3** | Adım 2 · h1 56 px "Aralık tahminini ekle" · ekran kutusu iki satır: üstte Inter 32 px `#c3cfdf` "1,0949 × (1 + aralık ÷ 100)", altta Lora 64 px "1,0949 × 1,01 = **1,1058**" · `.pts`: "Örnek, aralık %1,00: **1,1058 → %10,58**" · chip (yeşil swatch) "SSK/Bağ-Kur emeklisiysen hesap burada biter: zammın bu." · altbilgi | Chip'te yeşil swatch, "burada biter" vurgusu için küçük bayrak ikonu. | "Adım 2: 1,0949'u bir artı aralık bölü yüz ile çarp. Örnek: aralık yüzde 1 ise 1,1058, yani yüzde 10,58. SSK/Bağ-Kur için hesap burada biter." |
| **4** | Adım 3 · eyebrow yanında mavi swatch "(memur)" · h1 56 px "Enflasyon farkını bul" · `.pts`: "Sonucu 1,07'ye böl, 1 çıkar. (1,07 = temmuzdaki %7 zam)" · ekran kutusu "1,1058 ÷ 1,07 = **1,0335**" + alt satır "fark %3,35" · ex: "Sonuç eksi çıkarsa fark sıfırdır." · altbilgi | Ekran kutusunun sağ üstünde küçük mavi "MEMUR" etiketi. | "Adım 3, memur: sonucu 1,07'ye böl, 1 çıkar. 1,1058 bölü 1,07 eşittir 1,0335, fark yüzde 3,35." |
| **5** | Adım 4 · mavi swatch "(memur)" · h1 56 px "%5'i ekle" · `.pts`: "Farkı 1,05 ile çarp, 1 çıkar. (1,05 = ocaktaki toplu sözleşme zammı)" · ekran kutusu "1,0335 × 1,05 = **1,0852**" + alt satır "→ yaklaşık %8,5" · **yuvarlama notu kutusu** (zemin `#fbf3e0`, sol şerit amber `#a16207`, Inter 28 px, 28 px'in altına inmez): "Küçük not: Haberdeki ve hesaplayıcıdaki sonuç **%8,51**. Ara adımları yuvarladığın için son hanede 0,01'lik fark çıkabilir." · altbilgi | Not kutusu küçük ama okunur (Kerem'in isteği). | "Adım 4, memur: farkı 1,05 ile çarp, 1 çıkar. Sonuç yaklaşık yüzde 8,5. Hesaplayıcıdaki sonuç yüzde 8,51; fark yuvarlamadan." |
| **6 Tablo** | Eyebrow "Takvim" · h1 64 px "Hangi rakam ne zaman belli olur?" · chip "Tarihlerin hepsi beklenen" · **tablo** 2 sütun (NE ZAMAN (BEKLENEN) / NE BELLİ OLUR?), 4 satır: "Aralık sonu" → "2027 vergi dilimleri ve 2027 asgari ücret" · "Ocak'ın ilk iş günü" → "Aralık enflasyonu: **zam oranı kesinleşir**" · "Ondan sonraki birkaç gün" → "Ocak–Haziran 2027 memur katsayıları: **yeni maaşın tutarı** belli olur" · "Ocak maaşı" → "İlk zamlı maaş" · ex "Tarihler kesin değil, açıklayan kurumun takvimine göre değişebilir." · altbilgi | Tablonun sol kenarında dikey zaman çizgisi: her satır başında 18 px nokta; "Ocak'ın ilk iş günü" satırının noktası turuncu dolu, diğerleri gri halka. Satır zemini vurgulanmaz (tarih kesin değil). **Gün yazılmaz.** | "Beklenen takvim: aralık sonunda vergi dilimleri ve asgari ücret; ocağın ilk iş günü aralık enflasyonu ve zam oranı; birkaç gün sonra katsayılar; ocak maaşı ilk zamlı maaş. Tarihler kesin değil." |
| **7** | Eyebrow "Ocak bordrosunda şaşırma" · h1 64 px "Maaşın zamdan fazla artmış görünebilir" (Kerem onayı: başlık metinde yok; istemezse h1 yerine yalnızca eyebrow kalır) · `.pts` üç madde (Kerem metni birebir) · altbilgi | Küçük "matrah sıfırlanır" çizimi: Aralık sütunu dolu gri, Ocak sütunu boş, arada turuncu dönüş oku. **Rakam ve tutar yazılmaz** (2027 dilimleri yok). | "Ocakta vergi matrahı sıfırlandığı için net artış çoğu zaman zam oranından yüksek görünür." |
| **8 Son** | h1 64 px "Hesapla uğraşmak istemiyorsan" · lacivert yönlendirme kutusu "**Ocak 2027 Zam Hesaplayıcı**: aralık tahminini gir, zam oranını ve yeni maaşını gör. Profildeki bağlantıda." · **tam uyarı kutusu** · ikonlu satır (yer imi): "Kaydet, aralık açıklanınca 2. adıma kendi rakamını koy." · altbilgi `8/8` | Yer imi ikonu, G1 K7 ile aynı. | "Hesaplayıcı profildeki bağlantıda. Uyarı: rakamlar kasım verisine göre alt sınırdır, kesin değildir. Aralık enflasyonu açıklanınca zam kesinleşir." |

**Metin sığma kontrolü:** En uzun kartlar G2 K5 (3 sütunlu tablo), G2 K6 (4 madde) ve G3 K8 (uyarı + yönlendirme). Üretimde bu üçü önce denenmeli; taşarsa önce h1 64 → 56 px, sonra madde metni 34 → 30 px düşürülür. Uyarı metni ve tablo içeriği kısaltılmaz.

---

## 5. Mevcut kart aracıyla üretim (adım adım)

Araç: `araclar/paylasim-kartlari/kartlar.html`. Kartlar JS şablonu olarak yazılıyor, `?kart=anahtar` ile açılıp 1080×1350 ekran görüntüsü alınıyor (`araclar/README.md`). Bu planın kartları aynı yöntemle üretilebilir. Ekran görüntüsü komutu bu ortamda mevcut `asgari` kartıyla denendi, 1080×1350 PNG çıktı ve fontlar doğru yüklendi (deneme dosyası depoya yazılmadı).

1. **Ayrı dosya aç (mevcut kartlara dokunma):** `kartlar.html`'i `araclar/paylasim-kartlari/ocak-zammi-2027.html` adıyla kopyala. `<head>` ve CSS aynen kalsın. Bordro hesap kodu (`P`, `vergi`, `bordro`) ve mevcut 4 kart bu dosyadan silinebilir.
2. **Rakamları tek yerde topla:** Dosyanın başına `guncel.ts` ile aynı veriyi koy (`AYLIK = [1.78, 1.84, 1.84, 2.58, 1.11]`, `TEM = 7`, `OCAK = 5`) ve `zamHesabi()` mantığını aynen yaz; senaryo satırlarını `[0.80, 1.00, 1.20, 1.50]` için hesaplat. Kartlara rakamı elle yazmak yerine bu fonksiyondan bas, `tr-TR` biçimiyle (`%8,51`). Üstüne bir kontrol koy: `console.assert` ile 7,44 / 9,49 / 2,32 ve 8 senaryo değeri Kerem tablosuyla karşılaştırılsın; tutmazsa kart üretilmesin.
3. **Altbilgiyi parametreli yap:** `foot(n, toplam)` fonksiyonu: sağ tarafta `Kasım 2026 verisi · kesin değil · ${n}/${toplam}`.
4. **CSS ekle:** Bölüm 1'deki `.band`, `.warn`, `.pts`, `.vs`, `.step`, `.formula` sınıflarını ve 6 kutulu ay şeridi (`.months`) bileşenini yaz. `.band` için `margin:0 -84px; padding:0 84px` ile kenardan kenara taşır. Mevcut `.rule` (çubuk), `table`, `.tight`, `.chip`, `.sw` bileşenleri olduğu gibi kullanılır. Tam uyarı metni bir sabitte dursun (`const UYARI = "Bu rakamlar 3 Aralık 2026'da ..."`), üç son kart da onu kullansın.
5. **Kartları yaz:** `cards` nesnesine anahtarlar: `g1-1` … `g1-7`, `g2-1` … `g2-8`, `g3-1` … `g3-8` (toplam 23 kart). Metinler `is2-instagram-metinleri.md`'den birebir kopyalanır.
6. **Tarih taraması:** Üretimden önce dosyada `grep -n "[0-9] Ocak" ocak-zammi-2027.html` çalıştır. Hiç sonuç dönmemeli; dönerse tek izinli biçim "4 Ocak (beklenen)" olmalı, başka gün yazılmaz.
7. **PNG üret:** Depo kökünden, her kart için:
   ```
   mkdir -p /tmp/ocak-zammi-kartlar
   for k in g1-1 g1-2 g1-3 g1-4 g1-5 g1-6 g1-7 g2-1 g2-2 g2-3 g2-4 g2-5 g2-6 g2-7 g2-8 g3-1 g3-2 g3-3 g3-4 g3-5 g3-6 g3-7 g3-8; do
     google-chrome --headless=new --no-sandbox --disable-gpu --hide-scrollbars \
       --force-device-scale-factor=1 --window-size=1080,1350 --virtual-time-budget=5000 \
       --screenshot=/tmp/ocak-zammi-kartlar/$k.png \
       "file://$PWD/araclar/paylasim-kartlari/ocak-zammi-2027.html?kart=$k"
   done
   ```
   `--virtual-time-budget` Google Fonts'tan Inter ve Lora'nın yüklenmesini bekletir. İnternet yoksa yazı tipi düşer; o durumda `<link>` yerine `node_modules/@fontsource/inter` ve `@fontsource/lora` içindeki `latin-ext` woff2 dosyaları `@font-face` ile bağlanır (Türkçe karakterler için latin-ext şart).
8. **Kontrol:** Her PNG'yi aç; taşma, kesilen satır, Türkçe karakter (ı, ş, ğ, İ) ve kapak bandı/uyarı kutusu var mı bak. 23 kartın hepsinde altbilgi numarası doğru mu kontrol et.
9. **Dosya yeri:** Paylaşım PNG'leri sitede kullanılmayacaksa `public/` altına **konmaz** (sitede yayımlanmış olur). Patron onayından sonra paylaşım klasörüne ya da patronun belirleyeceği yere taşınır. Bu adımda commit yok.

---

## 6. Paylaşım günü ve saati önerisi

Bu hafta (5–11 Aralık) **hiçbir şey paylaşılmaz.** Öneri, patron onayı sonrası için. Hesaba erişimim olmadığı için istatistiğe dayalı değil; memur ve emekli kitlesi için genel alışkanlık varsayımı (iş çıkışı akşam ve hafta sonu sabah). Hesap istatistikleri açılınca güncellenmeli.

| Gönderi | Öneri | Neden |
|---|---|---|
| G1 Memur senaryoları | **Salı 15 Aralık, 20:30** | En geniş kitle ve ana soru önce gelir. Akşam iş çıkışı, kaydetme oranı yüksek saat. |
| G2 Aynı enflasyon, iki zam | **Perşembe 17 Aralık, 20:30** | G1'e gelen "emekli ne alacak" yorumlarını karşılar; aile içi paylaşıma uygun. |
| G3 Kendin hesapla + takvim | **Pazar 20 Aralık, 11:00** | Hafta sonu sabahı, hesap makinesiyle oturup denemeye uygun. Takvim kartı ay sonuna doğru işe yarar. |

Ek kurallar:
- Her gönderiden önce patron onayı; paylaşımı patron yapar.
- Hikâyeye yönlendirme: her gönderi aynı akşam hikâyede kapak kartıyla (bant görünür kalacak şekilde) paylaşılabilir. Hikâye tasarımı ayrı iş, istersen hazırlarım.
- **Son paylaşım sınırı:** Bu kartlar aralık verisi açıklanana kadar geçerli. Ocak'ın ilk iş günü (beklenen) veri gelince üç gönderiye ya "güncellendi" notu düşülmeli ya da "kesinleşti" sürümü hazırlanıp eski gönderiler arşivlenmeli. Ocak'tan sonra bu kartlarla yeni paylaşım yapılmaz.
- G3 Kart 6'daki "Aralık sonu" satırı nedeniyle G3'ün 31 Aralık'tan sonra yeniden paylaşılması uygun değil.

---

## Açık noktalar

- **Aralık enflasyonu günü:** Kartlarda gün yok, "Ocak'ın ilk iş günü (beklenen)" var. Fikir belgesindeki eski tarih hâlâ düzeltilmedi (Kerem ve Selin'in devri); TÜİK takviminden teyit Emre'de.
- **Memur emeklisinin memurla aynı oranda zam alması** (G1 K1, G2 K8) haberden; mevzuattan teyit edilmeli.
- **G1 K4'teki "Bugün (aralık hariç): en az %7,44" referans satırı** benim önerim, Kerem metninde yok; onaylanmazsa çıkarılır.
- **G3 K7 başlığı** ("Maaşın zamdan fazla artmış görünebilir") benim önerim; Kerem metninde yalnızca eyebrow var.
- **G1 K5 "her 0,1 puan" maddesi** Kerem'in açık notunda tartışmalı; çıkarılırsa kartta şema kalır, yerleşim bozulmaz.
- **G2 K2 ve G1 K2 ay şeridinde aylık oranlar bilerek yok:** Temmuz–Ekim oranları "basında derlenen" diye işaretli, TÜİK teyidi bekliyor.
- Instagram hesabı ve profil bağlantısı (`/maas-ve-butce/ocak-2027-zam-hesaplayici`) hazır mı, patrondan bekleniyor. Bağlantı yoksa son kartlardaki "profildeki bağlantıda" ifadesi değişmeli.
- Kart aracının yazı tiplerini Google Fonts'tan çekmesi: internetsiz üretimde yerel fontsource dosyalarına geçilmeli (Bölüm 5, adım 7).

## Devir

- **Kerem Aydın (metin-yazari):** G1 K4 referans satırı ve G3 K7 başlık önerisine onay/ret; G2 K8'e "Kaydet" satırı eklensin mi.
- **Emre Yıldız (web-sorumlusu):** Bölüm 5'teki `ocak-zammi-2027.html` dosyasının yazılması ve PNG üretimi (patron onayından sonra); profil bağlantısının çalıştığının kontrolü; aralık enflasyonu gününün TÜİK takviminden teyidi.
- **Mert Koç (shorts-icerik):** Memur = mavi `#257de0`, SSK/Bağ-Kur = yeşil `#00b894` eşleşmesi ve "EN AZ · Aralık verisiyle kesinleşir" bandı Shorts ekran yazılarında da aynı kullanılırsa seri tutarlı görünür.
