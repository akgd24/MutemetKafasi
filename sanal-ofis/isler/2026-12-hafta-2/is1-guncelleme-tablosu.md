# İş 1 / Teslim 1: Ocak 2027 güncelleme tablosu (dosya / satır)

Hazırlayan: Emre Yıldız (web-sorumlusu) · Tarih: 5 Aralık 2026 · Durum: **TASLAK** (hiçbir site dosyası değiştirilmedi, commit yok)

Dayanak: `GUNCELLEME-OCAK-2027.md` + depo taraması (`grep`, 5 Aralık 2026, son commit `a3b17ce`). Satır numaraları bu commit'e göredir; dosyalar değişirse kayar.

**Bağlı açıklama kodları** (sütun "Bağlı"):

| Kod | Açıklama | Beklenen tarih | Kaynak |
|---|---|---|---|
| **VD** | 2027 gelir vergisi tarifesi (dilimler) | Aralık sonu (kontrol edilmeli) | GVK Genel Tebliği, Resmî Gazete |
| **AÜ** | 2027 asgari ücret (brüt/net) | Aralık sonu; komisyon ilk toplantısı 9 Aralık (basın, teyit edilmeli) | Asgari Ücret Tespit Komisyonu kararı, Resmî Gazete |
| **SGK** | 2027 SGK tavanı (asgari ücret × 9 kuralı, kontrol edilmeli) | AÜ ile birlikte / Ocak başı | SGK genelgesi |
| **AE** | Aralık 2026 TÜFE (aylık) | 4 Ocak 2027 Pazartesi, 10.00 (3 Ocak Pazar; TÜİK takviminden teyit edilmeli) | TÜİK |
| **KAT** | Ocak–Haziran 2027 aylık / taban / yan ödeme katsayıları | AE'den sonraki günler | Hazine ve Maliye Bakanlığı Mali ve Sosyal Haklar Genelgesi |
| **KT** | 1 Ocak–30 Haziran 2027 kıdem tazminatı tavanı | KAT ile birlikte | HMB genelgesi (emekli ikramiyesi tavanı) |
| **EM** | SSK/Bağ-Kur emekli zammı ve en düşük emekli aylığı | AE'den sonra (oran AE ile kesinleşir; en düşük aylık ayrı yasal düzenleme gerektirebilir) | SGK, Resmî Gazete |
| **İST** | 2027 yemek/yol vb. istisna tutarları | Aralık sonu / Ocak (kontrol edilmeli) | GVK Genel Tebliği, SGK genelgesi |

---

## A. Kod ve veri dosyaları (listedeki 6 madde + listede olmayan veri dosyaları)

| # | Dosya | Satır | Şu anki 2026 değeri | Ne ile değişecek | Bağlı |
|---|---|---|---|---|---|
| A1 | `src/data/memur.ts` | 14 | Yorum: "genelgeleri (2026)" | "(2026, 2027)" | KAT |
| A2 | `src/data/memur.ts` | 15–18 (`DONEMLER`) | Son satır: `Temmuz–Aralık 2026` aylık 1.575512, taban 25.794915, yan 0.499649 | Yeni satır ekle: `{ ad: 'Ocak–Haziran 2027', bas: '2027-01-01', bit: '2027-06-30', aylik: [AÇIKLANACAK], taban: [AÇIKLANACAK], yan: [AÇIKLANACAK] }` | KAT |
| A3 | `src/data/memur.ts` | 23–25 | `// 2026 vergi parametreleri`, `yil: 2026` | `2027` | VD |
| A4 | `src/data/memur.ts` | 26 | `asgariBrut: 33030` | 2027 brüt asgari ücret | AÜ |
| A5 | `src/data/memur.ts` | 27 | `damga: 0.00759` | Değişmesi beklenmiyor; yine de kontrol | — |
| A6 | `src/data/memur.ts` | 28 | `dilim: [[190000,.15],[400000,.20],[1500000,.27],[5300000,.35],[Inf,.40]]` | 2027 dilim sınırları (oranlar aynı kalırsa yalnız sınırlar) | VD |
| A7 | `src/data/memur.ts` | 40 (`AILE`) | es 2273, cocuk06 500, cocuk 250, engelli06 800, engelli 400 (gösterge) | Genelgedeki TL tutarı ÷ yeni aylık katsayı ile kontrol; gösterge değişmediyse dokunma | KAT |
| A8 | `araclar/hesap-araclari/index.html` | 96 | "2026 parametreleriyle" | "2027 parametreleriyle" | VD/AÜ |
| A9 | `araclar/hesap-araclari/index.html` | 119 | Not: asgari 33.030 TL, SGK tavanı 297.270 TL, dilimler 190 bin / 400 bin / 1,5 milyon / 5,3 milyon, damga binde 7,59 | Tüm rakamlar 2027 | AÜ, SGK, VD |
| A10 | `araclar/hesap-araclari/index.html` | 198 | Yorum "2026 bordro parametreleri" | 2027 | — |
| A11 | `araclar/hesap-araclari/index.html` | 200–201 (`P`) | `asgari: 33030, tavan: 297270`, `dilim` (2026) | 2027 değerleri | AÜ, SGK, VD |
| A12 | `araclar/hesap-araclari/index.html` | 259 | "2026 brüt asgari ücretin (33.030 TL) altında" | 2027 ve yeni tutar | AÜ |
| A13 | `araclar/tazminat-araclari/index.html` | 58 | "2026 parametreleriyle" | 2027 | — |
| A14 | `araclar/tazminat-araclari/index.html` | 73, 99, 144 | Varsayılan tarihler `2026-09-30`, `2026-09-30`, `2026-12-01` | 2027 içinde bir tarih (öneri: 2027-03-31) ki otomatik tavan çalışsın | KT |
| A15 | `araclar/tazminat-araclari/index.html` | 176 | Yorum "2026 parametreleri" | 2027 | — |
| A16 | `araclar/tazminat-araclari/index.html` | 179 (`tavan`) | 2026/1: 64.948,77 · 2026/2: 73.729,87 | Diziye `{ from: '2027-01-01', to: '2027-06-30', v: [AÇIKLANACAK] }` ekle (eskiler kalsın) | KT |
| A17 | `araclar/tazminat-araclari/index.html` | 180 (`dilim`) | 2026 dilimleri (listede yazmıyor ama ihbar/izin/fazla mesai neti bunu kullanıyor) | 2027 dilimleri | VD |
| A18 | `araclar/tazminat-araclari/index.html` | 217–218 | "2026 tavanı otomatik dolduruldu", "Çıkış tarihi 2026 dışında" | Metni yıl bağımsız yap ya da "2026–2027" | KT |
| A19 | `src/pages/maas-ve-butce/ocak-2027-zam-hesaplayici.astro` | 14, 17, 19 | Açıklama "Kasım enflasyonuyla…", eyebrow "3 Aralık 2026 verisiyle", lede "aralık verisi 3 Ocak'ta gelecek" (5 Aralık'ta 4 Ocak olarak düzeltildi) | "Kesinleşti" dili; aralık tahmin alanı kaldırılır | AE, KAT |
| A20 | aynı dosya | 31 | "Aralık 2026 aylık enflasyon tahmini (%)" giriş alanı | Kaldır ya da gerçek değeri sabitle | AE |
| A21 | aynı dosya | 82 | Tablo satırı "Aralık / 4 Ocak 2027'de açıklanacak" (5 Aralık'ta 3 Ocak'tan düzeltildi) | Satırı kaldır (Aralık artık `AYLIK_TUFE`'den gelir) | AE |
| A22 | aynı dosya | 99 | "Rakamlar 3 Aralık 2026 itibarıyla…" | Yeni tarih | AE |
| A23 | aynı dosya | (yeni sayfa) | — | Temmuz 2027 zam hesaplayıcı kopyası (Ocak–Haziran 2027 enflasyonu) | AE sonrası |
| A24 | `public/indirmeler/*.xlsx` | (ikili dosya) | `bordro-hesaplama-2026.xlsx`, `aylik-butce-2026.xlsx`, `harcama-takip-2026.xlsx` | Parametre sayfası 2027 değerleri; 2027 adlarıyla yeniden üret. **xlsx içi bu taramada açılmadı, kontrol edilmeli.** | AÜ, SGK, VD |
| A25 | `src/data/maas-ve-butce.ts` | 5, 7, 9 | `/indirmeler/*-2026.xlsx`, başlık "Bordro Hesaplama 2026" | 2027 dosya adları | A24'e bağlı |
| A26 | `src/data/maas-ve-butce.ts` | 15, 16 | Kart alt metinleri "2026 yılında…", "2026 asgari ücretinin…" ve `03-asgari-ucret-2026.png` | 2027 metin ve dosya adı | AÜ |
| A27 | `araclar/paylasim-kartlari/kartlar.html` | 52–53 (`P`) | asgari 33030, tavan 297270, 2026 dilimleri | 2027 | AÜ, SGK, VD |
| A28 | aynı dosya | 65, 71, 85, 92 | "2026 parametreleri", "Bordro 2026", "50.000 TL brüt maaşın 2026'daki…", "Asgari ücret 2026" | 2027 | — |
| A29 | aynı dosya | 78 | Grafik ölçeği `min=36000, top=41000` (2026 netine göre ayarlı) | 2027 netine göre yeniden ayarla | VD, AÜ |
| A30 | aynı dosya | 91, 95 | `bordro(33030)`, "33.030,00 TL brütten…" | 2027 brüt | AÜ |
| A31 | `public/images/kartlar/` | — | `01`, `02`, `03-asgari-ucret-2026.png` (kartlar.html'den üretilmiş) | Yeniden üret, `03` için yeni ad | A27–A30 |
| **Listede olmayan veri/sayfa dosyaları** | | | | | |
| A32 | `src/data/guncel.ts` | 4 | `GUNCELLEME = '3 Aralık 2026'` | Açıklama günü | AE |
| A33 | `src/data/guncel.ts` | 6–13 (`AYLIK_TUFE`) | Temmuz–Kasım (1.78, 1.84, 1.84, 2.58, 1.11) | `{ ay: 'Aralık', oran: [AÇIKLANACAK] }` ekle | AE |
| A34 | `src/data/guncel.ts` | 14 | `YILLIK_TUFE = { oran: 30.08, ay: 'Kasım 2026' }` | Aralık 2026 yıllık | AE |
| A35 | `src/data/guncel.ts` | 16–17 | `TEMMUZ_ZAMMI = 7`, `OCAK_TS_ZAMMI = 5` | Ocak sonrası Temmuz 2027 hesabı için yeniden tanımlanmalı (2027 2. yarı toplu sözleşme oranı **kontrol edilmeli**) | — |
| A36 | `src/data/guncel.ts` | 23–24 | `ASGARI_UCRET.net: 28075.5` (elle yazılmış; brüt memur.ts'den gelir) | 2027 net asgari ücret | AÜ |
| A37 | `src/components/GuncelRakamlar.astro` | 43 | Etiket "Net asgari ücret (2026)" (sabit metin) | 2027 (ya da `VERGI.yil`'den okut) | AÜ |
| A38 | `src/components/GuncelRakamlar.astro` | 28 | Grafik başlığı "Temmuz–Kasım 2026" (sabit metin) | "Temmuz–Aralık 2026" | AE |
| A39 | `src/components/NewsItem.astro` | 17 | Grafik başlığı "Aylık enflasyon, Temmuz–Kasım 2026" (sabit metin) | "Temmuz–Aralık 2026" | AE |
| A40 | `src/pages/maas-ve-butce/hesaplayici.astro` | 9 | description "2026 parametreleriyle…" | 2027 | — |
| A41 | `src/pages/maas-ve-butce/tazminat-hesaplayici.astro` | 9 | description "2026 parametreleriyle…" | 2027 | — |
| A42 | `src/pages/maas-ve-butce/index.astro` | 16 | "Hepsi 2026 parametreleriyle hazırlandı." | 2027 | — |
| A43 | `araclar/README.md` | 7 | "Bordro parametreleri 2026 yılına aittir (33.030 / 297.270 / dilimler)" | 2027 | AÜ, SGK, VD |
| A44 | `public/images/gorseller/maas-katsayilari.svg` | (svg metni) | 1,575512 / 25,794915 / 0,499649 (3'er kez), "2026 katsayıları… Temmuz 2026: %13,52" | Ocak 2027 katsayıları ve artış oranı | KAT |

Not: `emekli-ikramiyesi-hesaplayici.astro`, `memur-maasi-hesaplayici.astro`, `bordromu-anlat.astro` rakamları `memur.ts`'den (GUNCEL, VERGI) okuyor; A2–A6 yapılınca kendiliğinden güncellenir. Yıl metinleri de `VERGI.yil`'den geliyor (listede de böyle yazıyor), ayrıca iş yok.

---

## B. Listedeki 13 yazı (`src/content/blog/`)

Hiçbir yazıda şu an `updated:` alanı yok; güncellenen her yazıya frontmatter'da `updated: 2027-01-XX` eklenecek (şema destekliyor: `src/content.config.ts`).

| # | Dosya | Satır | Şu anki 2026 değeri | Ne ile değişecek | Bağlı |
|---|---|---|---|---|---|
| B1 | `memur-maasi-nasil-hesaplanir.md` | 2, 3 | Başlık/açıklama "2026 Katsayılarıyla" | "2027" | KAT |
| B2 | aynı | 22–26 | Katsayı tablosu: Ocak–Haz 2026 (1,387871 / 22,722793 / 0,440141), Tem–Ara 2026 (1,575512 / 25,794915 / 0,499649) | Ocak–Haziran 2027 sütunu ekle | KAT |
| B3 | aynı | 28, 98, 106 | Temmuz 2026 artışı %13,52 = %7 TS × %6,09 enflasyon farkı | Ocak 2027: %5 TS × [AÇIKLANACAK] enflasyon farkı = [AÇIKLANACAK] | AE, KAT |
| B4 | aynı | 30 | Görsel alt metni (Temmuz 2026 katsayıları) + `maas-katsayilari.svg` (A44) | Ocak 2027 | KAT |
| B5 | aynı | 38, 44, 50, 56, 62 | Örnekler: 1.575,51 / 25.794,92 / 5.671,84 / 315,10 / 399,72 TL ("Temmuz 2026") | Ocak 2027 katsayısıyla yeniden hesapla | KAT |
| B6 | aynı | 79 | "2026 dilimleri 190.000, 400.000, 1.500.000 ve 5.300.000 TL" | 2027 dilimleri | VD |
| B7 | aynı | 144, 146 | "2026'da en düşük memur maaşı… 61.890 TL'den 70.224 TL'ye" (basın hesabı) | Ocak 2027 en düşük memur maaşı (birincil kaynak yoksa "basın hesabı" notuyla) | KAT |
| B8 | aynı | 150, 156 | "Katsayılar Ocak 2027'de yeniden güncellenecek", kaynakça "Ocak ve Temmuz 2026 genelgeleri" | Ocak 2027 genelgesi + RG/HMB bağlantısı | KAT |
| B9 | `brut-ayni-net-neden-degisiyor.md` | 2, 3, 10, 18, 33, 63 | "2026 Bordro Rehberi", "2026 rakamlarıyla", "2026 oranı", "2026 ücret tarifesi" | 2027 | VD |
| B10 | aynı | 20 | SGK tavanı 297.270 TL | 2027 tavan | SGK |
| B11 | aynı | 35–38 | Dilimler 190.000 / 400.000 / 1.500.000 / 5.300.000 | 2027 | VD |
| B12 | aynı | 41 | "matrah 42.500 TL… Mayıs'ta 190.000'i, Ekim'de 400.000'i geçiyor" | 2027 dilimlerine göre yeniden hesapla | VD |
| B13 | aynı | 45 | Ocak net 40.207,53 → Aralık 36.511,30 TL, fark 3.696,23 | Yeniden hesapla (kart 02 ile aynı) | VD, AÜ |
| B14 | aynı | 49, 53–55 | Asgari ücret istisnası Temmuz'da dilim atlıyor; istisna 4.211,33 / 4.537,75 / 5.615,10 TL | 2027 asgari ücret ve dilimle yeniden hesapla (ay geçişleri de değişebilir) | AÜ, VD |
| B15 | `yan-haklar-ve-ek-odemeler.md` | 3, 82 | "2026 istisnaları", "332 Seri No.lu GVK Genel Tebliği (2026 tutarları)" | 2027 tebliğ no ve tutarlar | İST |
| B16 | aynı | 20 | SGK tavanı 297.270 TL | 2027 | SGK |
| B17 | aynı | 22–30 | Prim örneği (%15 dilim; 2.500 TL → 1.787,27 TL) | Oranlar değişmezse aynı kalır; kontrol | — |
| B18 | aynı | 40 | "Nisan 2026 tarihli SGK genelgesine göre günlük 300 TL" yemek | 2027 SGK tutarı (açıklanırsa) | İST |
| B19 | aynı | 58–59 | Çocuk %2, aile %10 (asgari ücrete oranla) | Oran sabit; TL karşılığı yazılmamış. Değişmez, kontrol | — |
| B20 | `asgari-ucret-istisnasi-memur.md` | — | **Somut 2026 tutarı yok** (yalnız mekanizma, 2022'den beri) | Rakam değişikliği gerekmeyebilir; 2027 asgari ücretiyle bir örnek eklemek isteğe bağlı | AÜ |
| B21 | `yil-sonunda-maas-neden-dusuyor.md` | 29–45 | **Hayalî** dilimler (150.000 / 300.000) ve örnek; gerçek 2026 değeri değil | Değişiklik gerekmez; istenirse "hayalî örnek" ibaresi netleştirilir | — |
| B22 | `kumulatif-vergi-matrahi.md` | 23–25, 54 | Hayalî 30.000 TL örnek; gerçek dilim yok | Değişiklik gerekmez | — |
| B23 | `kidem-tazminati-nasil-hesaplanir.md` | 2, 3 | "2026 Tavanı ve Örnek Hesap", "2026 rakamlarıyla" | 2027 | KT |
| B24 | aynı | 48–49 | Tavan: 64.948,77 / 73.729,87 TL | 1 Ocak–30 Haziran 2027 satırı ekle | KT |
| B25 | aynı | 76–87 | Örnek 1: çıkış 30.09.2026, "Eylül 2026 tavanı 73.729,87"; net 357.029,69 | Tarih/tavan atfını güncelle (tutar tavan altında olduğu için hesap aynı kalabilir) | KT |
| B26 | aynı | 91–100 | Örnek 2: çıkış 31.03.2026, tavan 64.948,77 → 665.650,76 / 660.598,47 TL | Ya 2026 örneği olarak bırak ya 2027 tavanıyla yeniden hesapla (karar patronda) | KT |
| B27 | aynı | 114 | Kaynakça "HMB genelgeleri (Ocak…" | Ocak 2027 genelgesi ekle | KT |
| B28 | `aile-yardimi-odenegi.md` | 13 | **TL tutarı yok** (yalnız gösterge × katsayı mantığı) | Rakam yok; istenirse Ocak 2027 tutarları tablosu eklenir | KAT |
| B29 | `dogum-yardimi.md` | 22 | **TL tutarı yok** | Aynı | KAT |
| B30 | `olum-yardimi.md` | 31 | **TL tutarı yok** | Aynı | KAT |
| B31 | `emekli-ikramiyesi-hesaplama.md` | 56–59 | Tamamen örnek (40.000 TL × 25 = 1.000.000 TL) | Değişiklik gerekmez | — |
| B32 | `emekli-maasi-nasil-hesaplanir.md` | 3, 59, 61, 65–67, 88 | "2026 zamları", Ocak %12,19, Temmuz %17,76, en düşük 20.000 → 23.552 TL (basın) | "Ocak 2027" zammı ve en düşük aylık; kaynakça birincil (SGK/RG) | EM, AE |
| B33 | `enflasyon-farki-nedir.md` | 25–36 | Hayalî örnek (%10 / %16 / %5,45) | Örnek değişmez; listedeki "kesinleşen ocak enflasyon farkı" için yeni bir "Ocak 2027'de gerçekleşen" kutusu eklenir: [AÇIKLANACAK] | AE |
| B34 | Haber: "Ocak 2027 memur ve emekli zammı kesinleşti" | — | Yok | İskelet hazır: `is1-haber-iskeleti.md` | AE, KAT, EM |

**Bulgu:** Listedeki 13 yazıdan 8'inde (B20–B22, B28–B31, B33) gerçek 2026 rakamı yok; bunlar için iş "updated" + isteğe bağlı 2027 tablosu. Asıl yük `memur-maasi-nasil-hesaplanir`, `brut-ayni-net-neden-degisiyor`, `kidem-tazminati-nasil-hesaplanir`, `emekli-maasi-nasil-hesaplanir`, `yan-haklar-ve-ek-odemeler`.

---

## C. Listede olmayan ama rakam içeren yazılar

Komut: `grep -rln "2026" src/content/blog | xargs grep -l "TL"` → 24 dosya; 17'si listede yok. Not: tüm yazıların `date:` alanı 2026 olduğu için bu komut aslında "TL geçen her yazıyı" yakalıyor. Elle ayıkladım:

### C1. Güncellenmesi gerekenler (2026 parametresine bağlı hesap var)

| Dosya | Satır | Şu anki 2026 değeri | Ne ile değişecek | Bağlı |
|---|---|---|---|---|
| `ihbar-tazminati-nedir.md` | 3, 75 | "2026 rakamlarıyla", "2026 gelir vergisi tarifesi" | 2027 | VD |
| `ihbar-tazminati-nedir.md` | 49, 52–57 | Kümülatif 300.000 TL senaryosunda GV −20.720,00 (400.000 dilim sınırı aşımı), net 81.167,43 TL | 2027 dilimleriyle yeniden hesapla (0 matrah senaryosu %15'te kalırsa aynı) | VD |
| `fazla-mesai-ucreti-hesaplama.md` | 3, 82 | "2026 örnekleriyle", "2026 gelir vergisi tarifesi" | 2027 | VD |
| `fazla-mesai-ucreti-hesaplama.md` | 53–59 | %15 dilim varsayımı, net 4.051,16 TL | Oran aynı kalırsa değişmez; kontrol | VD |
| `yillik-izin-ucreti-hesaplama.md` | 43, 51–53 | Çıkış 1 Aralık 2026, "%15 dilim varsayımıyla", net 11.915,17 TL | Oran aynı kalırsa değişmez; örnek tarihi istenirse 2027 | VD |
| `damga-vergisi-maas.md` | 39 | "Asgari ücret (brüt, örnek): 25.000 TL" | **Gerçek 2026 değeri (33.030) ile uyuşmuyor**; "örnek" denmiş ama okur karıştırabilir. Gerçek 2027 brütüyle değiştirmek önerilir | AÜ |
| `dogum-borclanmasi.md` | 45–50 | Örnek günlük PEK 1.000 TL; "gerçek tutar asgari ücrete bağlı" | 2027 günlük brüt asgari ücret (alt sınır) ile örnek önerilir | AÜ |
| `sozlesme-damga-vergisi.md` | 31–32 | Binde 9,48 oran örneği | Oran sabit; ama yazıda **2027 azami damga vergisi tutarı** (her yıl yeniden değerleme ile artar) geçiyorsa güncellenmeli. Bu taramada geçmiyor; kontrol edilmeli | YDO (kontrol edilmeli) |

### C2. Yalnızca örnek/hayalî rakam (güncelleme gerekmez)

`aylik-kesme-cezasi.md` (30.000 TL örnek), `ayrintili-harcama-programi.md` (örnek ödenek), `ek-ders-ucreti-hesaplama.md` (katsayı "1,0 hayalî"), `gecici-gorev-yollugu-hesaplama.md` (500 TL gündelik örnek; gerçek gündelikler bütçe kanunu cetvelinden gelir, istenirse 2027 cetveline bağlanır), `kdv-tevkifati-kamu.md`, `kist-maas.md`, `maasim-neden-eksik-yatti.md` (rakamsız mekanizma), `piyasa-fiyat-arastirmasi.md`, `raporlu-gunlerde-maas.md` (hayalî), `tayin-surekli-gorev-yollugu.md` (~ yaklaşık örnek), `yurt-disi-gorev-yollugu.md` (2026 rakamı bulunmadı).

Not: `gecici-gorev-yollugu`, `tayin-surekli-gorev-yollugu`, `yurt-disi-gorev-yollugu` yazılarındaki tutarlar gerçek 2027 Merkezi Yönetim Bütçe Kanunu (H) cetveline bağlanmak istenirse ayrı iş olur; bütçe kanununun yayımı Aralık sonu (kontrol edilmeli).

---

## D. Yan bulgular (bu işin dışında, patrona bilgi)

1. `ocak-temmuz-katsayi.md` satır 13: katsayıların "Cumhurbaşkanı kararıyla açıklanır" dendiği; `memur-maasi-nasil-hesaplanir.md` satır 18 ise "HMB mali ve sosyal haklar genelgesiyle uygulamaya konur" diyor. İki yazı tutarlı değil; birincil kaynaktan (bütçe kanunu / HMB genelgesi) kontrol edilmeli.
2. `guncel.ts` satır 24'teki net asgari ücret (28.075,50) elle yazılmış; brüt `memur.ts`'den geliyor. 2027'de ikisi ayrı ayrı güncellenmezse panel tutarsız olur.
3. Tazminat aracı (A17) ve paylaşım kartları (A27) vergi dilimlerini `memur.ts`'den değil kendi kopyalarından okuyor; dilim 3 ayrı yerde (memur.ts, hesap-araclari, tazminat-araclari, kartlar.html = 4 kopya) güncellenmeli.

## E. Uygulama sırası önerisi (rakamlar geldiğinde)

1. **AÜ + SGK + VD açıklanınca (Aralık sonu):** A3–A6, A8–A12, A17, A24–A31, A36–A37, A40–A43; B6, B9–B16, B23; C1 vergi satırları.
2. **AE (4 Ocak, teyit edilmeli):** A19–A22, A32–A35, A38–A39; B3, B33; haber iskeletinin enflasyon kısmı.
3. **KAT + KT (genelge):** A1–A2, A7, A16, A44; B1–B8, B24–B27; haberin katsayı tablosu.
4. **EM:** B32; haberin emekli bölümü.
5. Hepsinde `updated:` + `npm run build`; commit ve `[yayinla]` yalnız patron onayıyla.
