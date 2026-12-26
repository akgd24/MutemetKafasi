# Pazarlama başlangıç planı: MutemetKafası ve MutemetV2 (taslak)

Hazırlayan: Tolga Ateş (pazarlama-stratejisti) · Tarih: 5 Aralık 2026 · Birim: Reklam ve Pazarlama
Durum: **TASLAK, patron onayı bekliyor.** Hiçbir şey yayımlanmadı, paylaşılmadı, satın alınmadı. Depodaki hiçbir dosya değiştirilmedi; bu belge yalnızca okuma ile hazırlandı.

İşaretler: **(tahmin)** = kaynağa dayanmayan, benim tahminim. **(kontrol edilmeli)** = doğrulanmamış bilgi. **(hukuki görüş alınmalı)** = kesin hüküm verilmedi.

---

## Özet

Site içerik olarak güçlü (109 yazı, 7 hesap aracı, zam hesaplayıcı hazır) ama ölçülmüyor (GoatCounter kodu boş) ve SEO'da kolay kazanımlar duruyor: sitemap süzülmemiş, araç sayfalarında yapılandırılmış veri yok, yazıların %92'si (100/109) metin içinde hiçbir araca bağlantı vermiyor. Ocak zammı dönemi (20 Aralık – 20 Ocak) yılın en büyük arama dalgası olabilir; önce ölçümü açıp araçları öne çıkarmayı, MutemetV2'yi ise hukuki görüş gelene kadar "ücretsiz, satışsız" çizgide tutmayı öneriyorum.

---

## 1. MutemetKafası sitesi

### 1.1 Hedef kitleler (öncelik sırasıyla)

| # | Kitle | Ne arıyor? | Sitede karşılığı | Ocak dönemindeki önemi |
|---|---|---|---|---|
| 1 | **Memurlar** (657'ye tabi, 4/B sözleşmeli dahil) | Zam oranı, yeni maaşım ne kadar, bordromda bu kesinti ne | Memur maaşı hesaplayıcı, Bordromu Anlat, Ocak 2027 zam hesaplayıcı, Maaş ve Bütçe yazıları (38) | Çok yüksek |
| 2 | **Memur emeklileri ve SSK/Bağ-Kur emeklileri** | Emekli zammı, emekli ikramiyesi, ne zaman yatar | Zam hesaplayıcı (emekli seçeneği var), emekli ikramiyesi hesaplayıcı, Emeklilik ve SGK yazıları (8) | Çok yüksek (kategori zayıf: yalnızca 8 yazı) |
| 3 | **Mutemetler / tahakkuk personeli** | Ocak geçişinde ne değişir, kümülatif matrah, asgari ücret istisnası, harcama süreci | Mutemet Rehberi (43 yazı), maaş takvimi, Excel şablonları | Orta-yüksek; küçük ama sadık ve paylaşan kitle |
| 4 | **Özel sektör bordro çalışanları / işçiler** | Asgari ücret, kıdem-ihbar, vergi dilimi | Tazminat hesaplayıcı, Maaş ve Bütçe hesaplayıcı | Orta; asgari ücret açıklanınca yükselir |

Not: Kitle büyüklükleri için resmî sayılar (memur, emekli sayısı) bu belgede verilmedi; gerekiyorsa SGK ve Cumhurbaşkanlığı Strateji ve Bütçe Başkanlığı istatistiklerinden alınmalı **(kontrol edilmeli)**.

### 1.2 Konumlandırma

**Önerilen konumlandırma cümlesi:**
> "MutemetKafası, maaşını hesaplayan mutemetin gözünden memur ve emekli maaşını kalem kalem, dayanağıyla ve sade dille anlatan; rakamı kendin hesaplayabileceğin araçları ücretsiz veren site."

Fark yaratan üç nokta (rakip sitelerden ayrışma ekseni; rakiplerin ne yaptığı ayrıca araştırılmalı):
1. **Mutemet gözü:** Haber sitesi değil, bordroyu hazırlayan kişi yazıyor (Hakkımda sayfasındaki 4,5 yıllık maaş mutemetliği).
2. **Hesap + açıklama:** Her rakamın formülü ve dayanağı (Bordromu Anlat, güncellik etiketi).
3. **Reklamsız, çerezsiz:** `src/pages/gizlilik.astro` "Site reklam ya da takip çerezi kullanmaz" diyor. Bu bir güven unsuru, mesajlarda kullanılmalı.

Mevcut `src/site.config.ts` → `SITE.description` ("yazılar, düşünceler ve güncel haberler") ve `tagline` bu konumlandırmayı yansıtmıyor; ana sayfa (`src/pages/index.astro`) kendi açıklamasını veriyor ama başka sayfalar (`etiketler/[tag].astro`, `etiketler/index.astro`, `404.astro`, `tesekkurler.astro`) varsayılan açıklamaya düşüyor. Öneri: `SITE.description` → "Memur ve emekli maaşı, bordro, haklar ve mutemetlik üzerine dayanaklı rehberler ve ücretsiz hesap araçları." (Emre'ye devir.)

### 1.3 SEO durumu (depodan kontrol edildi)

Kontrol yöntemi: kaynak dosyaları okundu, blog yazıları betikle tarandı. `dist/` klasöründe `sitemap-*.xml` yok (eski/yarım derleme); derleme çalıştırmadım (dosya değiştirmemek için), bu yüzden sitemap çıktısı derlenmiş hâliyle doğrulanmadı.

**İyi durumda olanlar**
- `src/layouts/Base.astro`: title, meta description, canonical, Open Graph, Twitter kartı, RSS, `og:locale tr_TR` var. Ana sayfada `WebSite` (SearchAction ile) ve `Organization` JSON-LD var.
- `src/layouts/Article.astro`: yazılarda `BlogPosting`/`NewsArticle`, `BreadcrumbList` ve 3+ soru-cevap içeren yazılarda otomatik `FAQPage` (`src/utils.ts` → `extractFaq`).
- `src/pages/robots.txt.ts`: sitemap adresi bildiriliyor, `/admin/` kapalı; `netlify.toml` admin için `X-Robots-Tag: noindex`.
- Otomatik OG görseli (`src/pages/og/`), Instagram kare kartı (`src/pages/kart/`), birleştirilen yazı için 301 yönlendirme (`netlify.toml`).
- Yazı açıklamaları: kısa (<70 karakter) açıklama yok.

**Somut eksikler**

| # | Eksik | Dosya | Öneri | Öncelik |
|---|---|---|---|---|
| S1 | **Ölçüm kapalı:** `ANALYTICS.goatcounter: ''` | `src/site.config.ts` | GoatCounter kodu girilsin. Bu olmadan hiçbir ölçüt raporlanamaz. | Acil |
| S2 | **Google Search Console / Bing doğrulaması yok** (Base.astro'da doğrulama etiketi yok; DNS ile yapılmış olabilir, **kontrol edilmeli**) | `src/layouts/Base.astro` | Search Console'a site ve sitemap eklensin; arama sorguları ancak buradan görülür. | Acil |
| S3 | **Alan adı geçici:** `site: 'https://mutemetkafasi.netlify.app'`, yorumda "kendi alan adınla değiştir" | `astro.config.mjs` | Alan adı alınacaksa büyüme kampanyasından **önce** karar verilsin; sonradan taşıma sıralamayı geçici olarak düşürür. Satın alma patron kararı. | Yüksek |
| S4 | **Sitemap süzülmüyor, `lastmod` yok:** `sitemap()` ayarsız | `astro.config.mjs` | `/tesekkurler`, `/kose-yazarlari/tesekkurler`, `/arama` sitemap dışı ve `noindex`; `lastmod` için yazıların `updated`/`date` alanı kullanılsın. | Yüksek |
| S5 | **İnce etiket sayfaları:** 91 etiketin 46'sı tek yazılık; `etiketler/[tag].astro` açıklama vermiyor (site varsayılanına düşüyor, yinelenen açıklama) | `src/pages/etiketler/[tag].astro` | Tek yazılı etiketlere `noindex` ya da sitemap dışı; diğerlerine "#etiket ile ilgili N yazı" türü açıklama. | Orta |
| S6 | **Araç sayfalarında yapılandırılmış veri yok** (yalnızca Article.astro ve ana sayfa JSON-LD veriyor) | `src/pages/maas-ve-butce/memur-maasi-hesaplayici.astro`, `ocak-2027-zam-hesaplayici.astro`, `emekli-ikramiyesi-hesaplayici.astro`, `bordromu-anlat.astro`, `tazminat-hesaplayici.astro`, `hesaplayici.astro`, `src/pages/maas-takvimi.astro` | `WebApplication` (ücretsiz, `offers.price: 0`) + `BreadcrumbList`; sayfada S.S.S. varsa `FAQPage`. Ocak dalgasında en çok trafik bu sayfalara gelecek **(tahmin)**. | Yüksek |
| S7 | **Yıl sabit yazılı açıklamalar:** "2026 parametreleriyle" | `src/pages/maas-ve-butce/hesaplayici.astro`, `tazminat-hesaplayici.astro` | `memur-maasi-hesaplayici.astro`'daki gibi `GUNCEL.ad`/`VERGI.yil`'den gelsin; yoksa Ocak'ta arama sonucunda "2026" görünür. `GUNCELLEME-OCAK-2027.md` listesine eklenmeli. | Yüksek (Ocak öncesi) |
| S8 | **Araçlara iç bağlantı zayıf:** 109 yazının 100'ü metin içinde hiçbir araca (`/maas-ve-butce/...`, `/araclar`, `/maas-takvimi`) bağlantı vermiyor; `ocak-2027-zam-hesaplayici`'ye hiçbir blog yazısından bağlantı yok (yalnızca 1 haber, kategori sayfası ve bileşenler) | `src/content/blog/*.md` | Önce zam/katsayı yazıları: `ocak-temmuz-katsayi.md`, `enflasyon-farki-nedir.md`, `toplu-sozlesme-donemi.md`, `memur-maasi-nasil-hesaplanir.md`, `emekli-maasi-nasil-hesaplanir.md`, `emekli-ikramiyesi-hesaplama.md`, `kumulatif-vergi-matrahi.md`, `asgari-ucret-istisnasi-memur.md`, `yil-sonunda-maas-neden-dusuyor.md` → ilgili hesaplayıcıya bir cümlelik bağlantı. | Yüksek |
| S9 | **Yazılar arası bağlantı:** 9 yazı metin içinde başka yazıya bağlanmıyor (`aylik-kesme-cezasi`, `brut-ayni-net-neden-degisiyor`, `fazla-mesai-ucreti-hesaplama`, `mal-bildirimi`, `mutemet-nedir-ne-is-yapar`, `oyun-gunlugu-evrak-yagmuru`, `piyasa-fiyat-arastirmasi`, `sendika-aidati-ikramiye`, `yillik-izin-ucreti-hesaplama`); 13 yazı metin içinde hiç bağlantı almıyor (ör. `emekli-maasi-nasil-hesaplanir`, `tazminatlar-rehberi`, `yan-haklar-ve-ek-odemeler`, `tedavi-yollugu`, `ihbar-tazminati-nedir`). Otomatik "ilgili yazılar" kutusu (`relatedPosts`) bunları kısmen telafi ediyor. | `src/content/blog/*.md` | Özellikle `emekli-maasi-nasil-hesaplanir` ve `brut-ayni-net-neden-degisiyor` Ocak'ta öne çıkacak; bunlara en az 2–3 yazıdan bağlantı. | Orta |
| S10 | **Uzun başlıklar:** Sayfa başlığına " · MutemetKafası" (16 karakter) ekleniyor; 109 yazının 73'ünde toplam başlık 60 karakteri aşıyor, 15'inde yazı başlığı tek başına 60+ (ör. `harcama-sureci-aktorler.md` 83, `maas-promosyonu.md` 72) | `src/layouts/Base.astro`, ilgili yazılar | Yazılarda marka ekini kısaltmak ya da kaldırmak (Base.astro'da tek satır) en ucuz çözüm; ardından en uzun 15 başlık. Not: Google başlığı kendisi de kısaltabilir, etkisi **tahmin**. | Düşük-orta |
| S11 | **Uzun açıklamalar:** 160 karakteri aşan 5 açıklama | `memur-maasi-nasil-hesaplanir.md` (174), `ucretsiz-izin-maas-emeklilik.md` (169), `ayrintili-harcama-programi.md` (168), `haciz-ihbarnamesi.md` (165), `sozlesmeli-personel-4b.md` (165) | 150–155 karaktere indirilsin; `memur-maasi-nasil-hesaplanir` Ocak'ın ana yazısı, önce o. | Düşük |
| S12 | **Sosyal hesaplar boş:** `SITE.social` (instagram, x, ...) boş; `Organization` JSON-LD'de `sameAs` yok | `src/site.config.ts`, `src/layouts/Base.astro` | Instagram/YouTube hesapları açılınca eklensin; `sameAs` buradan beslensin. | Orta |
| S13 | **Kategori dengesi:** Emeklilik ve SGK 8, Yolluk ve Harcırah 5 yazı; 1 yazı kategorisiz (`oyun-gunlugu-evrak-yagmuru.md`) | `src/content/blog/` | Emekli kitlesi Ocak'ta büyük; emekli yazıları içerik takvimine (İçerik stüdyosu). | Orta |
| S14 | **Haber sayısı az:** `src/content/haberler/` 5 haber | — | "Kesinleşti" haberleri hızlı yayın için şablon hazır olsun (`GUNCELLEME-OCAK-2027.md` zaten öngörüyor). | Ocak |

### 1.4 Ocak zammı dönemi arama fırsatları

**Tümü (tahmin)**: Arama hacmi verisine erişimim yok; aşağıdakiler bu konuda insanların genelde nasıl aradığına dair tahminimdir. Search Console açılınca gerçek sorgularla değiştirilmeli. Google Trends ile göreli karşılaştırma yapılabilir (internet erişimi ve patron onayıyla).

| Anahtar kelime fikri (tahmin) | Arama niyeti | Karşılayan sayfa | Eksik |
|---|---|---|---|
| memur zammı ocak 2027 / memur maaş zammı 2027 ne kadar | Oran öğrenme | `/maas-ve-butce/ocak-2027-zam-hesaplayici`, haber `kasim-2026-enflasyon-ocak-zammi` | Blog yazılarından bağlantı (S8) |
| emekli zammı ocak 2027 / SSK Bağ-Kur emekli zammı 2027 | Oran öğrenme | Aynı hesaplayıcı (emekli seçeneği) | Emekliye özel giriş yazısı ya da sayfada emekli bölümü başlığı |
| memur maaşı hesaplama 2027 / en düşük memur maaşı 2027 | Hesaplama | `/maas-ve-butce/memur-maasi-hesaplayici`, `memur-maasi-nasil-hesaplanir.md` | Katsayılar açıklanınca güncel tablo, `updated` alanı |
| memur maaş katsayısı 2027 / ocak 2027 katsayıları | Rakam öğrenme | `ocak-temmuz-katsayi.md` | Açıklanınca güncellenmeli; hızlı yayın |
| enflasyon farkı hesaplama / memur enflasyon farkı 2027 | Hesaplama | `enflasyon-farki-nedir.md`, zam hesaplayıcı | Yazıdan hesaplayıcıya bağlantı |
| aralık enflasyonu ne zaman açıklanacak 2027 / 4 ocak enflasyon saat kaçta | Tarih | `/maas-takvimi` | Takvim sayfası başlığında "enflasyon açıklama tarihleri" ifadesi var; JSON-LD yok (S6) |
| 2027 vergi dilimleri / memur ocak maaşı neden arttı-azaldı | Açıklama | `kumulatif-vergi-matrahi.md`, `yil-sonunda-maas-neden-dusuyor.md`, `brut-ayni-net-neden-degisiyor.md` | Tebliğ çıkınca güncelleme |
| asgari ücret 2027 net / asgari ücret istisnası 2027 memur | Rakam + açıklama | `asgari-ucret-istisnasi-memur.md`, Maaş ve Bütçe hesaplayıcı | Açıklama metnindeki "2026" (S7) |
| aile yardımı 2027 / çocuk yardımı memur 2027 | Rakam | `aile-yardimi-odenegi.md` | Güncelleme |
| memur emekli ikramiyesi 2027 | Hesaplama | `/maas-ve-butce/emekli-ikramiyesi-hesaplayici`, `emekli-ikramiyesi-hesaplama.md` | Yazıdan araca bağlantı |
| ocak maaşı ne zaman yatar / memur maaş günü ocak 2027 | Tarih | `/maas-takvimi`, `ilk-maas-ne-zaman-yatar.md` | — |

Zamanlama (tarihler `GUNCELLEME-OCAK-2027.md` kaynaklı, **kontrol edilmeli**): Vergi dilimleri ve asgari ücret Aralık sonu → Aralık TÜFE 4 Ocak 2027 → katsayı genelgesi birkaç gün sonra → maaş 15 Ocak civarı. Rekabet büyük haber sitelerine karşı **(tahmin)**; bizim şansımız haber anında "ilk" olmak değil, "hesapla ve anla" niyetini yakalamak. Bu yüzden araç sayfaları ve açıklayıcı yazılar önceliklidir.

### 1.5 90 günlük büyüme planı (7 Aralık 2026 – 7 Mart 2027)

**Faz 0 – Temel (7–18 Aralık)**
- GoatCounter'ı aç (S1), Search Console + Bing'e kaydol (S2), alan adı kararı (S3).
- S4, S6, S7, S8 (öncelikli 9 yazı) teknik işleri Emre'ye.
- Instagram ve YouTube hesaplarının durumu netleşsin; açıksa `SITE.social`'a eklensin (S12).
- Taban ölçüm: 1 hafta GoatCounter verisi = başlangıç noktası.

**Faz 1 – Ocak dalgası (19 Aralık – 20 Ocak)**
- Bu haftaki paket (3 Instagram gönderisi, Shorts, uzun video) yayın onayı alırsa: her gönderi tek bir araç sayfasına yönlendirsin (UTM etiketli bağlantı, bkz. Bölüm 3).
- Rakam açıklandığı gün: `GUNCELLEME-OCAK-2027.md` listesi + "kesinleşti" haberi + sosyal medya kısa duyuru. Hedef: açıklamadan sonra 24 saat içinde site güncel **(hedef, kapasiteye bağlı)**.
- Bülten: Netlify Forms `bulten` formu zaten var; "Rakamlar açıklanınca haber ver" çağrısı zam hesaplayıcıda öne çıkarılsın.

**Faz 2 – Kalıcılaştırma (21 Ocak – 7 Mart)**
- Search Console'daki gerçek sorgularla 1.4 tablosunu yenile; 2. sayfada (11–20. sıra) olan yazıları güçlendir.
- Emeklilik ve SGK kategorisine 3–4 yeni yazı (İçerik stüdyosu).
- Temmuz 2027 zam hesaplayıcı hazırlığı (Haziran TÜFE dalgası için).
- Mutemet kitlesine yönelik: Excel şablonlarının 2027 sürümü, "Ocak geçişi kontrol listesi" indirilebilir içerik (bülten kaydı karşılığı değil, serbest; KVKK yükü az).

**Ölçütler**

Taban değerler bilinmiyor (ölçüm kapalı). Bu yüzden hedefler göreli ve **tahmin**; Faz 0 sonunda gerçek tabanla yeniden yazılmalı.

| Ölçüt | Kaynak | 90 gün hedefi (tahmin) |
|---|---|---|
| Haftalık tekil ziyaret | GoatCounter | Faz 0 tabanının Ocak haftalarında 3–5 katı; Şubat'ta tabanın en az 1,5 katında kalması |
| Araç sayfası ziyaret payı | GoatCounter (yol bazlı) | Tüm ziyaretlerin ≥%30'u araç sayfalarında |
| Organik arama tıklaması ve gösterim | Search Console | Ocak'ta 1.4 tablosundaki en az 5 sorguda ilk 20'de görünmek |
| Sosyal medya kaynaklı ziyaret | GoatCounter referrer / UTM | Her gönderi için ayrı izlenir; ilk ay taban oluşturulur |
| Bülten kaydı | Netlify Forms `bulten` | Faz 1'de tabanın üstünde ilk 50 kayıt **(tahmin)** |
| Takipçi (Instagram/YouTube) | Platform panelleri | Hesaplar açılınca tabanla birlikte belirlenecek |
| Teknik | Search Console | Sitemap hatasız, dizine eklenen sayfa sayısı ≥ yayımlanan yazı + araç sayısı |

**Bütçe önerisi:** Faz 0–2 için **0 TL** temel plan (organik + mevcut içerik paketi). Seçenekler (her biri patron onayına tabi): alan adı yıllık ücreti (fiyat **kontrol edilmeli**), Faz 1'de küçük ücretli tanıtım testi (Bölüm 3). Ücretli tanıtım öncesi Bölüm 2.5'teki hukuki notlar siteyi de kapsar.

---

## 2. MutemetV2

Kaynak: `is3-yol-haritasi.md` (Burak), `is3-ozellik-listesi.md` (Zeynep), `src/pages/hakkimda.astro`. Kod depoda yok; kullanıcı kapsamı patron kararı (yol haritası 6. bölüm, 3. soru). Aşağıdaki pazarlama düşünceleri **o karara kadar varsayımsaldır**.

### 2.1 Hedef kullanıcı

| Halka | Kim | Not |
|---|---|---|
| 0 | Patronun kendisi | Q1 kapsamı (M1–M3) zaten bu. |
| 1 | Aynı birimdeki/kurumdaki maaş mutemetleri, tahakkuk personeli | Kurum içi kullanım; kurumun bilgi işlem ve veri güvenliği kurallarına tabi **(kontrol edilmeli)**. |
| 2 | Başka kurumlardaki maaş mutemetleri (bireysel kullanıcı olarak) | Site okurları içinden; Mutemet Rehberi kitlesi. |
| 3 | Kamu kurumları (kurumsal kullanım) | En hassas halka: ihale, satın alma, etik kurallar. 2027 Q1'de **önermiyorum**. |

Özellikle değerli niş: tabip ödemeleri, denetim yolluğu, iç denetçi ödemeleri. Hakkımda sayfası tabip ödemelerini "az sayıda mutemetin deneyim sahibi olduğu" iş olarak tanımlıyor; bu, araçta da ayırt edici olabilir.

### 2.2 Değer önerisi (taslak)

> "MutemetV2, maaş ve ek ödeme hesabını ödeme yapılmadan önce kontrol eder: her rakamın formülünü ve dayanağını gösterir, mükerrer ve hatalı ödemeyi yakalar, Ocak ve Temmuz geçişlerini kod değil veri değişikliğiyle bir günde bitirir."

Mutemet için somut faydalar (özellik listesinden): dönem parametre tablosu ve eksik parametre engeli (madde 1–2), formül/kaynak dökümü (6), Aralık–Ocak karşılaştırma raporu (8), mükerrer/çakışma kontrolü (11), toplu aykırı değer taraması (13). Ana mesaj **"kamu zararını ödeme öncesinde önler"**; bu mesajın her kullanımı test sonuçlarıyla desteklenmeli, "hatasız" gibi mutlak ifade kullanılmamalı.

Konumlandırma notu: V2 resmî bordro sisteminin **yerine geçen** değil, onun **yanında çalışan kontrol aracı** olarak sunulmalı (yol haritası 6.4'teki öneriyle uyumlu). Bu hem hukuki hem güven açısından daha güvenli bir çizgi.

### 2.3 Alternatifler ve rakipler

Hiçbirinin özelliği, fiyatı ya da kapsamı araştırılmadı; liste yalnızca "araştırılacak alanlar"dır.

| Alternatif türü | Örnek | Durum |
|---|---|---|
| Resmî kamu sistemleri | Hazine ve Maliye Bakanlığı'nın KBS maaş modülü; bazı kurumlarda say2000i ya da kurum içi sistemler | **Araştırılmalı**: kapsam, kontrol özellikleri, ek ödeme/yolluk desteği. V2 bunların tamamlayıcısı olmalı. |
| Ticari bordro/personel yazılımları (kamuya yönelik) | — | **Araştırılmalı**; adlarını doğrulamadan yazmadım. |
| Excel/VBA şablonları (kişisel, kurum içi, internette paylaşılan) | Sitedeki `public/indirmeler/bordro-hesaplama-2026.xlsx` de bunlardan biri | En yaygın fiilî alternatif **(tahmin)**. |
| Çevrimiçi memur maaşı hesaplama siteleri | Haber ve bilgi sitelerindeki hesaplayıcılar | **Araştırılmalı**; bunlar bireysel memura hitap ediyor, mutemetin kontrol ihtiyacına değil **(tahmin)**. |
| Elle hesap + meslektaş/forum desteği | Mutemet WhatsApp/Telegram grupları, forumlar | Varlığı ve büyüklüğü **araştırılmalı**; aynı zamanda tanıtım kanalı olabilir. |

### 2.4 Dağıtım seçenekleri

| Seçenek | Artı | Eksi | Hukuki/etik risk (kesin değil) |
|---|---|---|---|
| A. **Yalnızca kişisel kullanım** (dağıtım yok) | Risk en düşük; Q1 planıyla birebir | Pazarlama yok; siteye katkı dolaylı | En düşük; yine de kurum verisinin işlenmesi KVKK ve kurum kurallarına tabi |
| B. **Ücretsiz dağıtım** (indirilebilir ya da tarayıcıda, kapalı kaynak) | Mutemet kitlesine hızlı erişim; siteye güven ve trafik | Destek yükü; hatalı hesapta sorumluluk algısı | Ticari faaliyet sayılma riski düşük görünür ama **hukuki görüş alınmalı**; sorumluluk reddi metni şart |
| C. **Açık kaynak** (ör. hesap motoru ve parametre tablosu açık, lisansı patron seçer) | Şeffaflık ("her rakam denetlenebilir") mesajıyla örtüşür; başka mutemetler parametre hatası bildirebilir | Kurum içi/kişisel veri içeren bölümler asla açılmamalı; bakım yükü | Ticari değil; ancak mesai içinde/kurum kaynağıyla geliştirilen kodun hak sahipliği sorusu (FSEK ve kamu görevlisi eserleri) **hukuki görüş alınmalı** |
| D. **Ücretli** (lisans, abonelik, kurumlara satış) | Gelir | 657 md. 28 ticaret yasağı, kamu ihale ve etik kurallar, KVKK veri işleyen yükü | **En yüksek risk. Hukuki görüş alınmadan hiçbir hazırlık yapılmamalı.** |

**Önerim (bağlayıcı değil):** Q1'de A. Q2'de hukuki görüş olumluysa B veya C (yalnızca hesap motoru + parametre tablosu, kişisel veri katmanı hariç). D'yi, patron memur olduğu sürece gündeme almamak.

### 2.5 Patronun memur olmasından doğan sınırlar (hukuki görüş alınmalı)

Aşağıdakiler **kesin hüküm değildir**, yalnızca hukukçuya sorulacak soruların listesidir. Madde metinleri güncel hâlleriyle mevzuat.gov.tr'den kontrol edilmeli.

1. **657 s. DMK md. 28 (ticaret ve diğer kazanç getirici faaliyet yasağı):** Yazılımın ücretli satışı, lisanslanması, abonelikle sunulması ya da bir şirket üzerinden pazarlanması bu yasak kapsamına girer mi? Maddenin istisnaları (ör. telif hakkı kapsamındaki gelirler, belirli ortaklık türleri) V2'ye ve sitedeki olası gelirlere (reklam, YouTube gelir paylaşımı, bağış, sponsorluk) uygulanabilir mi? **Hukuki görüş alınmalı.**
2. **Kendi kurumuna ya da başka kamu kurumuna satış/tedarik:** 4734 sayılı Kamu İhale Kanunu'ndaki ihaleye katılamayacaklar hükmü (md. 11, **kontrol edilmeli**) ve ilgili idare personeli durumu; doğrudan temin dahil. **Hukuki görüş alınmalı.** Ücretsiz olsa bile kurumun bir yazılımı "kullanıma alması" kurumun kendi onay süreçlerine tabidir.
3. **Kamu görevlileri etik ilkeleri** (Kamu Görevlileri Etik Kurulu düzenlemeleri, ör. çıkar çatışması, görevin menfaat için kullanılmaması, kamu kaynaklarının kullanımı — yönetmelik adı ve maddeleri **kontrol edilmeli**): Görev sırasında edinilen bilgi, kurum bilgisayarı ve mesai saatinin V2 geliştirme ve tanıtımında kullanılması; meslektaşlara (astlara/üstlere) tanıtım yaparken görev konumunun etkisi. **Hukuki görüş alınmalı.**
4. **Fikri mülkiyet:** Görev kapsamında ve kurum kaynaklarıyla geliştirilen yazılımın hakları kime ait (5846 s. FSEK, memur/kamu görevlisi eserleri hükmü, **kontrol edilmeli**)? Açık kaynak lisansı seçmeden önce netleşmeli. **Hukuki görüş alınmalı.**
5. **KVKK ve gizlilik:** V2 başkalarına dağıtılırsa ve veri sunucuda tutulursa veri sorumlusu/işleyen kim olur? Q1'de yalnızca yerel veri (yol haritası ilke 10) bu riski düşürür. Seda Yurt (veri-koruma) görüşü alınmalı.
6. **Kamuya açık beyan ve tanıtım dili:** Tanıtımda kurum adı, unvan, kurum logosu kullanılmamalı; "resmî" çağrışımı yapılmamalı **(öneri)**. Sosyal medyada memurların paylaşımlarına ilişkin kurum içi yönergeler varsa **kontrol edilmeli**.
7. **Sorumluluk:** Ücretsiz bile olsa hatalı hesap sonucunda doğabilecek zarar için sorumluluk reddi metninin hukuken yeterliliği. **Hukuki görüş alınmalı.**

### 2.6 Lansman öncesi yapılacaklar (sıralı)

1. Patronun yol haritası 6. bölümdeki kararları (kod yeri, platform, kullanıcılar). Pazarlama kapsamı buna göre açılır.
2. Hukuki görüş: 2.5'teki 7 soru tek bir yazılı soru listesi hâlinde bir avukata/kurumun hukuk birimine (hangisinin uygun olduğu da patron kararı; kurum hukuk birimine sormak kendi başına bir beyan anlamına gelebilir).
3. M1 kabul ölçütlerinin geçmesi (Can'ın 20+ senaryosu yeşil). Kabul ölçütü geçmeden hiçbir dış tanıtım yok.
4. Kapalı deneme: 3–5 gönüllü mutemet, yalnızca sahte veriyle, 2 hafta; geri bildirim formu (KVKK metni Seda'dan).
5. İsim, kısa tanıtım metni, sorumluluk reddi, gizlilik notu (İçerik stüdyosu + Seda).
6. Sitede tanıtım sayfası taslağı (`/mutemetv2` gibi, yayımlanmadan), bekleme listesi formu Netlify Forms ile (Emre).
7. Güvenlik incelemesi (Kaan Yılmaz): dağıtılan pakette kişisel veri, gömülü anahtar, kurum bilgisi olmadığının kontrolü.
8. Lansman takvimi önerisi **(tahmin, kararlara bağlı)**: Q1 kişisel kullanım → Nisan–Mayıs kapalı deneme → Haziran sonu Temmuz 2027 geçişi öncesi sınırlı ücretsiz duyuru (hukuki görüş olumluysa). Temmuz geçişi, "geçişi bir günde bitir" vaadini göstermek için doğal lansman anı.

---

## 3. Gizem'e devredilecek ilk kampanya fikri

**Kampanya adı (çalışma adı):** "Ocak zammını 1 dakikada hesapla"

- **Amaç:** Ocak dalgasında araç sayfalarına trafik ve bülten kaydı; aynı zamanda ilk ölçüm tabanını kurmak.
- **Hedef kitle:** Memurlar ve emekliler (1. ve 2. kitle); ikincil olarak mutemetler ("kurumdaki herkes sana soruyor, linki at").
- **Ana mesaj:** "Zam oranını kimseye sormana gerek yok: kendi maaşınla, kendi senaryonla hesapla. Reklamsız, çerezsiz, ücretsiz."
- **Varlıklar:** Bu haftaki paket (Instagram kartları `instagram-kartlari/g1–g3`, Shorts `shorts-1-carpilir-toplanmaz.mp4`, uzun video senaryosu `is2-uzun-video.md`) + zam hesaplayıcı sayfası. Yeni görsel gerekiyorsa Yaratıcı masaya.
- **Akış ve zamanlama** (tarihler `GUNCELLEME-OCAK-2027.md` kaynaklı, **kontrol edilmeli**):
  1. 19–31 Aralık: "En az %7,44, aralık ne değiştirir?" (mevcut paket) → `/maas-ve-butce/ocak-2027-zam-hesaplayici`
  2. 4 Ocak 2027 (TÜFE açıklaması): aynı gün "kesinleşti" kartı + haber → hesaplayıcı
  3. Katsayı genelgesi sonrası: "Yeni maaşını kalem kalem gör" → `/maas-ve-butce/memur-maasi-hesaplayici` ve `/maas-ve-butce/bordromu-anlat`
  4. 15 Ocak civarı (maaş günü): "Bordronda ne değişti?" → Bordromu Anlat + `yil-sonunda-maas-neden-dusuyor` / `kumulatif-vergi-matrahi`
- **Ölçüm:** Her bağlantıya UTM (`utm_source=instagram&utm_campaign=ocak-zammi-2027` vb.). GoatCounter'ın UTM/kampanya alanlarını nasıl gösterdiği **kontrol edilmeli**. Başarı ölçütü: kampanya kaynaklı ziyaret, araç sayfası ziyaret payı, bülten kaydı.
- **Bütçe:** Temel plan 0 TL (organik). İsteğe bağlı test: 4–10 Ocak arasında tek bir gönderinin ücretli öne çıkarılması, küçük bir tavanla (tutar Gizem önersin, patron onaylasın). Ücretli tanıtım öncesi: site gelir getirmese de patronun memur olması nedeniyle 2.5/1 ve 2.5/6 açısından **hukuki görüş alınmalı**; ayrıca reklam metninde kurum/unvan kullanılmamalı.
- **Ön koşullar:** S1 (GoatCounter), S7 (açıklamalardaki "2026"), S8 (zam yazılarından hesaplayıcıya bağlantı) kampanyadan önce bitmeli; aksi hâlde ölçemeyiz ve arama sonucunda eski yıl görünür.
- **MutemetV2 bu kampanyada yer almaz.**

---

## Açık noktalar

1. GoatCounter kodu ve Search Console erişimi var mı? Yoksa kim açacak (hesap patron adına açılır)?
2. Alan adı alınacak mı? (S3; satın alma patron kararı.)
3. Instagram ve YouTube hesapları açık mı, adları ne? `SITE.social` boş.
4. MutemetV2 kullanıcı kapsamı (yol haritası 6.3) ve hukuki görüş için kime başvurulacağı.
5. Sitede ileride herhangi bir gelir (reklam, YouTube gelir paylaşımı, bağış) düşünülüyor mu? Düşünülüyorsa 657 md. 28 açısından **hukuki görüş alınmalı**; şu an gizlilik sayfası "reklam yok" diyor ve bu bir güven unsuru.
6. Bu belgedeki arama terimleri, kampanya hedefleri ve lansman takvimi **tahmindir**; Faz 0 sonunda gerçek veriyle güncellenecek.
7. `dist/` içinde sitemap çıktısı yok; derlenmiş sitemap içeriği (S4) bir derlemeyle doğrulanmalı.

## Devir

- **Emre Yıldız (web-sorumlusu):** S1–S2 (GoatCounter, Search Console/Bing), S4 (sitemap süzme, `lastmod`, `tesekkurler`/`arama` noindex), S5 (etiket sayfaları), S6 (araç sayfalarına `WebApplication`/`BreadcrumbList`/`FAQPage` JSON-LD), S7 (`hesaplayici.astro`, `tazminat-hesaplayici.astro` açıklamalarındaki sabit "2026"; `GUNCELLEME-OCAK-2027.md`'ye eklenmesi), S10 (başlık eki), S12 (`sameAs`), `SITE.description` güncellemesi. Hepsi patron onayından sonra.
- **Kerem Aydın (metin-yazari) / İçerik stüdyosu:** S8–S9 iç bağlantı cümleleri (öncelikli 9 yazı), S11 uzun açıklamalar, emekli kategorisi için 3–4 yeni yazı fikri.
- **Gizem Yalçın (reklam-kampanya):** Bölüm 3 "Ocak zammını 1 dakikada hesapla" kampanyası; UTM şeması ve isteğe bağlı ücretli test bütçe önerisi.
- **Elif Şahin (instagram-icerik), Mert Koç (shorts-icerik), Ayşe Çelik (youtube-uzun):** Bu haftaki paketteki her gönderide tek bir araç sayfasına yönlendiren çağrı ve UTM'li bağlantı.
- **Burak Demir (mutemetv2-lider):** Bölüm 2; özellikle 2.4 dağıtım seçenekleri ve 2.6 lansman öncesi sıralaması yol haritasına "Q2 sonrası" notu olarak.
- **Seda Yurt (veri-koruma):** V2 kapalı deneme ve bekleme listesi formları için KVKK metni; 2.5/5.
- **Kaan Yılmaz (siber-guvenlik):** V2 dağıtım paketinin güvenlik incelemesi (2.6/7).
- **Selim Aksoy (ceo):** 2.5'teki hukuki soru listesinin hukukçuya iletilmesi kararı (patronla).
