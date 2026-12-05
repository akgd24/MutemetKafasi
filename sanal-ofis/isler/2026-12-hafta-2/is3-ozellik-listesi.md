# MutemetV2 özellik listesi (taslak)

Hazırlayan: Zeynep Arslan (mutemetv2-gelistirici) · Tarih: 5 Aralık 2026 · Dayanak: `is3-yol-haritasi.md` bölüm 4
Durum: **TASLAK, patron onayı bekliyor.** Kod deposu henüz erişilebilir değil; liste kodsuz hazırlandı. Kod incelenince maddeler güncellenebilir.

Referans alınan mantık: `src/data/memur.ts` (`DONEMLER`, `donemOf`, `kalemler`, `yillik`), `src/data/guncel.ts`, `araclar/hesap-araclari/index.html` (`P`, `bordro`). Kod kopyalama kararı verilmedi; yalnızca mantık referans alındı.

Etiketler: **OO** = olmazsa olmaz, **Oİ** = olsa iyi. "Karşılık" sütunu, maddenin yol haritasındaki hangi kabul ölçütünü sağladığını gösterir.

---

## Liste (15 madde)

| No | Özellik | Açıklama (tek cümle) | Etiket | KT | Bağımlılık | Kabul ölçütü (kısa) | Karşılık (yol haritası) |
|---|---|---|---|---|---|---|---|
| 1 | Dönem parametre tablosu ve girişi | Katsayı, vergi dilimi, asgari ücret, prim oranı, tavan ve ödenekler yürürlük tarihli, kaynaklı satırlar olarak tek bir tabloda tutulur ve bir giriş ekranı/dosyasıyla girilir; her satırı biri girer, başka biri kontrol eder. | OO | M1 | Yok (temel). Şema: `is3-parametre-semasi.md` | Ocak 2027 rakamları yalnızca veri girişiyle, kod değişmeden ≤1 iş gününde girilir; kaynak, giren ve kontrol eden alanı boş satır kaydedilemez. | M1: "yalnızca veri girişiyle ≤1 iş günü", "her satırın kaynak alanı dolu" |
| 2 | Döneme göre seçim ve eksik/çakışan parametre engeli | Motor her parametreyi bordronun ait olduğu döneme göre seçer; bulamazsa ya da iki satır çakışırsa hesabı durdurup hangi parametrenin hangi tarih için eksik olduğunu söyler. | OO | M1 | 1 | 2027 satırı yokken Ocak 2027 hesabı "parametre eksik: <grup/ad>, <tarih>" hatasıyla durur; çakışan iki satırda "parametre çakışması" hatası çıkar (her biri en az 1 testle). | M1: "eksik parametrede açık hata", "2026 ve 2027 aynı anda doğru" |
| 3 | Memur aylık bordro motoru | Gösterge, ek gösterge, taban, kıdem, yan ödeme, ÖHT, ek ödeme ve aile yardımı kalemleriyle brütü; emeklilik/GSS (5510 ve 5434 ayrı), sendika aidatı, gelir ve damga vergisiyle neti hesaplayan saf fonksiyon (girdi + parametre tablosu → kalemler). | OO | M1 | 1, 2, 4 | Can'ın Ocak 2027 setinin 20+ senaryosu ±0,01 TL tutar; aile yardımının (eş, 0–6, 6+, engelli çocuk) vergi ve damga dışı kaldığı ayrıca test edilir; 2026 senaryoları geçişten sonra aynı sonucu verir. | M1: "20+ senaryo kuruşu kuruşuna", "geriye dönük bozulma yok" |
| 4 | Kümülatif matrah ve asgari ücret istisnası | Gelir vergisi yıl içinde kümülatif matrahla hesaplanır, Ocak'ta sıfırlanır; asgari ücret gelir ve damga vergisi istisnası o yılın asgari ücret satırından aylık uygulanır. | OO | M1 | 1, 2 | Dilim atlayan ay, istisnanın vergiden büyük olduğu ay ve 2026→2027 istisna değişimi senaryoları ±0,01 TL tutar; 2026 Aralık hesabı 2027 rakamları girildikten sonra değişmez. | M1: "20+ senaryo", "geriye dönük bozulma yok" |
| 5 | Kıst maaş | Ay içinde göreve başlama/ayrılmada maaş, 30 gün esasıyla ve o günlerin ait olduğu dönemin parametresiyle orantılanır. | OO | M1 | 3 | Ay ortası başlama, ay ortası ayrılma ve Ocak'a denk gelen kıst senaryoları ±0,01 TL tutar. Kıst kuralının (hangi kalemler, gün sayımı) dayanağı **kontrol edilmeli** (657 sayılı Kanun ilgili maddeleri). | M1: "20+ senaryo" (Can'ın zorunlu başlığı 5) |
| 6 | Formül ve kaynak dökümü | Her tutar için kalem adı, formül, kullanılan parametre satırı (kimliği, değeri, kaynağı) ve varsa dayanak maddesi gösterilir. | OO | M1 (M2'de zorunlu) | 1, 3 | Herhangi bir kalemden kullanılan parametre satırına ve kaynak belgesine tek adımda ulaşılır; yolluk/iç denetçi tutarlarında dayanak madde görünür. | M2: "her tutarın dökümünde dayanak madde ve parametre satırı görünür" |
| 7 | Otomatik test seti (yıl yıl biriken) | Can'ın senaryoları beklenen sonuçlarıyla birlikte veri olarak saklanır ve tek komutla çalışır; eski dönem testleri silinmez. | OO | M1 | 3 | Tek komutla tüm senaryolar çalışır, geçen/kalan raporu çıkar; 2026 senaryoları her çalıştırmada yer alır. | M1: "Can'ın setinin tamamı geçer"; M3: "tüm test seti yeşil" |
| 8 | Aralık–Ocak geçiş karşılaştırma raporu | Aynı personelin Aralık 2026 ve Ocak 2027 bordrosu kalem kalem yan yana gösterilir, fark yüzdesi açıklanan zam oranıyla karşılaştırılır. | Oİ | M1 | 3, 4 | Fark yüzdesi açıklanan zamdan belirli bir eşikten fazla sapan kalem işaretlenir (eşik patronla belirlenecek). | M1 içeriğinde var, kabul ölçütünde yok (bkz. Açık noktalar) |
| 9 | Denetim yolluğu | Görev tarihleri, gündelik, yol ve konaklama giderinden yolluk hesaplanır; gündelik vb. tutarlar yıl bazlı parametre tablosundan gelir. | OO | M2 | 1, 2, 6 | Patronun seçeceği en az 5 geçmiş örnek (kişisel veri çıkarılmış) birebir tutar. Dayanak ve hesap adımları **patrondan alınacak**. | M2: "5 denetim yolluğu örneği birebir" |
| 10 | İç denetçi ödemeleri | İç denetçi ödeme kalemleri, gösterge/oran ve kesintileriyle hesaplanır. | OO | M2 | 1, 2, 6 | Patronun vereceği en az 3 örnek birebir tutar. Kalemler ve dayanak **patrondan alınacak**. | M2: "3 iç denetçi örneği birebir" |
| 11 | Ön kontrol kuralları (mükerrer, çakışma, üst sınır, eksik belge) | Her kural ayrı, listelenebilir ve tek tek açılıp kapatılabilir; ihlalde ödeme engellenir ya da açık uyarı verilir. | OO | M2 | 9, 10 | Mükerrer ödeme, tarih çakışması, üst sınır aşımı ve eksik belge kurallarının her biri için en az 1 olumlu, 1 olumsuz test. | M2: "mükerrer ve çakışan görevde engel/uyarı" |
| 12 | Tabip ödemeleri | Kapsamı patronla netleşecek ödeme türü için hesap modülü. Ödeme türü, dayanağı ve hesap adımları **bilinmiyor, patrondan alınacak**. | OO | M3 | 1, 2, 6 | Patronun vereceği en az 5 örnek birebir tutar. | M3: "5 tabip örneği birebir" |
| 13 | Toplu aykırı değer taraması | Bir ayın tüm personel listesinde önceki aya göre aşırı net/brüt farkı, eksi net, eksik parametre ve kural ihlalleri tek raporda listelenir. | OO | M3 | 3, 11 | Bilerek 10 hata konmuş 10 kayıtlık sahte listede 10 hatanın tamamı işaretlenir; hatasız kayıtlarda yanlış alarm yok. | M3: "10 hatanın tamamı, yanlış alarm yok" |
| 14 | Yedekleme ve geri yükleme | Parametre tablosu, personel girdileri ve hesap sonuçları tek adımda yedeklenir ve geri yüklenir; veri yerelde, erişimi kısıtlı tutulur. | OO | M3 | 1 | Yedekten geri yükleme bir kez baştan sona denenip adım adım belgelenir; geri yüklenen veriyle test seti yeşil. | M3: "geri yükleme denenmiş ve belgelenmiş" |
| 15 | Dışa aktarım | Kontrol raporu ve hesap dökümü PDF/Excel olarak dışa aktarılır (biçim patronla). | Oİ | M3 | 6, 13 | Dışa aktarılan dosyadaki tutarlar ekrandakiyle kuruşu kuruşuna aynı; dosyada TC kimlik no/IBAN yok (sahte veriyle test). | M3 içeriğinde var, kabul ölçütünde yok |

Özet sayım: 13 OO, 2 Oİ. M1: 8 madde, M2: 3 madde, M3: 4 madde.

### Değerlendirilip birleştirilenler
- **Aile yardımı** ayrı madde yapılmadı, 3. maddenin (bordro motoru) kalemi ve kabul ölçütü olarak yer aldı; göstergeleri 1. maddedeki tabloda.
- **Parametre girişi ve dört göz kontrolü** 1. maddeyle birleştirildi (yol haritası bölüm 6, soru 9'daki "Zeynep girer, Can kontrol eder, patron onaylar" önerisine uygun).
- **Eksik parametre engeli** ile **döneme göre seçim** tek madde (2) oldu; ikisi aynı seçim fonksiyonunun iki sonucu.

---

## Taşınmayacaklar (sitedeki mantıktan V2'ye alınmaması gerekenler)

| # | Sitede ne var | Nerede | Neden taşınmamalı / V2'de ne olmalı |
|---|---|---|---|
| 1 | Dönem bulunamazsa sessizce güncel döneme düşüş (`?? GUNCEL`) | `memur.ts` → `donemOf` | Ocak 2027 satırı girilmemişse 2026 katsayısıyla bordro üretir; V2'de açık hata (madde 2). |
| 2 | Tek yıllık vergi parametresi (`VERGI.yil = 2026`), `donemOf`'un yılı varsayılan olarak `VERGI.yil`'dan alması | `memur.ts` | 2027'ye geçince 2026 vergisi yeniden hesaplanamaz; V2'de vergi dilimi, asgari ücret ve damga da dönem satırı. |
| 3 | Aynı 2026 parametrelerinin birden çok yerde tekrarı | `memur.ts`, `araclar/hesap-araclari/index.html` (`P`), `araclar/paylasim-kartlari/kartlar.html`, Excel şablonu | Her yıl dört yerde güncelleme ve tutarsızlık riski; V2'de tek tablo. |
| 4 | Kod içine gömülü sabitler: işçi SGK %14 ve işsizlik %1 (`1 - 0.14 - 0.01`), taban aylık göstergesi 1000, kıdem için yıl başına 20 gösterge ve 25 yıl üst sınırı | `memur.ts` → `yillik`, `kalemler` | Mevzuat değişirse kod değişir; V2'de hepsi kaynaklı parametre satırı. |
| 5 | İki farklı yuvarlama fonksiyonu: `memur.ts`'de `Math.round(n*100)/100`, hesap araçlarında önce 6 haneye sonra kuruşa (`toFixed(6)`) | `memur.ts`, `hesap-araclari/index.html` | Aynı girdide kuruş farkı üretebilir; V2'de yuvarlama tek yerde, tek kuralla, ondalık/kuruş tam sayı tipiyle. |
| 6 | Asgari ücret istisna matrahının bir yerde yuvarlanıp (`hesap-araclari`: `r2(...)`) diğerinde yuvarlanmaması (`memur.ts`: `asgMatrah`) | iki dosya | Aynı istisna iki farklı kuruş sonucu verebilir; doğru uygulama **kontrol edilmeli**. |
| 7 | ÖHT ve ek ödemenin diğer dönemler için katsayı oranıyla ölçeklenmesi (`olcek = d.aylik / GUNCEL.aylik`) | `memur.ts` → `kalemler` | Site için yaklaşık hesap; bordroda dayanağına göre (gösterge/oran × ilgili tutar) dönem parametresinden hesaplanmalı. Dayanak **kontrol edilmeli**. |
| 8 | Dönem seçiminin ayın 15'ine göre yapılması | `memur.ts` → `donemOf` | Kıst maaş ve ay içi değişimde gün bazlı seçim gerekir; V2'de kural açık yazılı olmalı (bkz. şema belgesi). |
| 9 | Negatif matrahın sessizce sıfıra çekilmesi (`Math.max(0, ...)`) ve dilim bulunamazsa varsayılan %15 | `memur.ts` → `yillik` | Hata olabilecek durumları gizler; V2'de uyarı üretmeli (madde 13'teki kontrol). |
| 10 | Hesap girdilerinin URL parametresiyle paylaşılması (`toQuery`/`fromQuery`) | `memur.ts` | Sitede anonim kullanıcı için zararsız; V2'de kişisel maaş verisi bağlantıya/geçmişe yazılmamalı. |
| 11 | Memur hesabında SGK prim tavanının olmaması (tavan yalnızca hesap araçlarındaki işçi bordrosunda, `tavan: 297270`) | `memur.ts` | Memur için tavan uygulanıp uygulanmayacağı **kontrol edilmeli**; uygulanacaksa parametre tablosunda tavan satırı olarak. |

---

## Açık noktalar
- 8. ve 15. maddeler M1/M3 içeriğinde var ama kabul ölçütü yok; bu yüzden "olsa iyi" etiketlendi. Burak isterse kabul ölçütü eklenip "olmazsa olmaz"a çekilebilir.
- Kıst maaş kuralı (gün sayımı, hangi kalemlerin kıst olduğu), ÖHT/ek ödemenin hesap dayanağı ve memurda SGK tavanı: dayanaktan **kontrol edilmeli**.
- Denetim yolluğu, iç denetçi ve tabip ödemelerinin mevzuatı ve hesap adımları **patrondan alınacak**; bu belgede uydurulmadı.
- Mevcut MutemetV2 kodu görülünce liste yeniden değerlendirilecek (bazı maddeler zaten var olabilir).
