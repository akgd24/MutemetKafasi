# MutemetV2 yol haritası: Ocak–Mart 2027 (taslak)

Hazırlayan: Burak Demir (mutemetv2-lider) · Tarih: 5 Aralık 2026 · Haftalık plan: `sanal-ofis/kayitlar/2026-12-hafta-2.md`, İş 3
Durum: **TASLAK, patron onayı bekliyor.** Kod bu depoda değil; bu belge kodsuz hazırlıktır. Teknoloji kararları seçenek olarak sunulmuştur, karar patronundur.

---

## 1. Amaç (tek cümle)

MutemetV2, maaş mutemetinin aylık bordro, ek ödeme ve yolluk hesaplarını dönem parametrelerine dayalı, her rakamı kaynağına ve formülüne kadar izlenebilir biçimde yapıp hatalı ya da fazla ödemeyi ödeme öncesinde yakalayarak kamu zararını önleyen bir yardımcı programdır.

Kapsam önceliği (patronun yürüttüğü işler): 1) memur aylık bordrosu ve Ocak 2027 dönem geçişi, 2) denetim yolluğu, 3) iç denetçi ödemeleri, 4) tabip ödemeleri. Son üçünün mevzuat ayrıntısı bu belgede bilinçli olarak yazılmadı; patronla birlikte kaynağından çıkarılacak (bkz. Açık noktalar).

---

## 2. Kilometre taşları

Takvim mantığı: Ocak'ta rakamlar parça parça açıklanır (vergi dilimleri ve asgari ücret Aralık sonu, Aralık enflasyonu 4 Ocak 2027, katsayı genelgesi 4 Ocak sonrası; tarihler `GUNCELLEME-OCAK-2027.md` kaynaklı, **kontrol edilmeli**). Bu yüzden ilk taş "rakam gelince sadece veri girilsin, kod değişmesin" ilkesi üzerine kurulu.

> Ön koşul: Kod deposu en geç **18 Aralık 2026**'ya kadar birime açılmazsa M1'in kod kısmı Ocak'ın ilk haftasına sıkışır. Depo gelmezse M1 "parametre tablosu + test seti + elle hesap çizelgesi" olarak teslim edilir.

### M0 (Aralık 2026, hazırlık, bu ve gelecek hafta)

- Bu yol haritası, Zeynep'in özellik listesi, Can'ın test senaryoları (bu hafta, Cuma 11 Aralık).
- Patron kararları: kod yeri, dil/platform, kullanıcılar (bkz. bölüm 6).
- Mevcut MutemetV2 kodunun envanteri (depo gelince): hangi hesaplar var, parametreler nerede, test var mı.

**Kabul ölçütü:** Üç belge patronun önünde; depo erişimi ya da "kodsuz devam" kararı yazılı.

### M1: Ocak 2027 parametre geçişi (hedef: 15 Ocak 2027 ocak bordrosu öncesi)

İçerik:
1. Dönem parametre tablosu: katsayılar (aylık, taban, yan ödeme), aile yardımı göstergeleri, gelir vergisi dilimleri, asgari ücret ve istisna tutarları, damga oranı, prim oranları; her satırda yürürlük başlangıç/bitiş tarihi ve kaynak (genelge/tebliğ adı, Resmî Gazete tarihi/sayısı).
2. Hesap motoru parametreyi **ödeme dönemine göre** tablodan seçer; 2026 ve 2027 aynı anda doğru hesaplanır (geriye dönük fark hesabı için şart).
3. Eksik parametre durumu: Ocak 2027 satırı girilmemişse program 2026 değeriyle sessizce hesaplamaz, "parametre eksik" diye durur.
4. Geçiş kontrol raporu: aynı personel için Aralık 2026 ve Ocak 2027 bordrosunu kalem kalem yan yana gösterir, fark yüzdesini açıklanan zam oranıyla karşılaştırır.
5. Can'ın Ocak 2027 test seti (en az 20 senaryo) otomatik çalışır.

**Kabul ölçütü:**
- Yeni rakamlar açıklandıktan sonra geçiş yalnızca veri girişiyle (kod değişikliği olmadan) en fazla 1 iş gününde tamamlanır.
- Can'ın 20+ senaryosunun tamamı geçer; beklenen sonuçlar patronun elle hesabıyla ya da gerçek bir (anonimleştirilmiş) Ocak 2027 bordrosuyla kuruşu kuruşuna (±0,01 TL) tutar.
- 2026 dönemine ait test senaryoları geçişten sonra da aynı sonucu verir (geriye dönük bozulma yok).
- Eksik parametreyle hesap denendiğinde program açık hata verir (test ile kanıtlı).
- Her parametre satırının kaynak alanı dolu.

### M2: Denetim yolluğu ve iç denetçi ödemeleri (Şubat 2027)

İçerik:
1. Denetim yolluğu hesabı: görev tarihleri, gündelik, yol gideri, konaklama, varsa sınırlar; parametreleri (gündelik tutarları vb.) yine yıl bazlı tabloda. Dayanak muhtemelen 6245 sayılı Harcırah Kanunu ve ilgili yıl Merkezi Yönetim Bütçe Kanunu cetvelleri; **kontrol edilmeli, patronun uygulamasından teyit alınacak.**
2. İç denetçi ödemeleri: hangi kalemler, hangi gösterge/oranla, hangi kesintilerle; dayanak **patrondan alınacak** (5018 sayılı Kanun iç denetim hükümleri ve ilgili düzenlemeler olabilir, kontrol edilmeli).
3. Ön kontrol kuralları: mükerrer ödeme (aynı kişi, aynı tarih aralığı, aynı görev), tarih çakışması, üst sınır aşımı, eksik belge uyarısı.
4. Her ödeme için "nasıl hesaplandı" dökümü (Bordromu Anlat'taki kalem + formül yaklaşımı).

**Kabul ölçütü:**
- Patronun seçeceği en az 5 geçmiş denetim yolluğu ve 3 iç denetçi ödemesi örneği (kişisel veri çıkarılmış) program sonucuyla birebir tutar.
- Mükerrer ve çakışan görev senaryolarında program ödemeyi engeller ya da açık uyarı verir (her kural için en az 1 test).
- Her hesaplanan tutarın dökümünde dayanak madde ve parametre satırı görünür.

### M3: Tabip ödemeleri ve sağlamlaştırma (Mart 2027)

İçerik:
1. Tabip ödemeleri modülü: kapsamı patronla netleştirilecek (hangi ödeme türü, hangi dayanak; **bilinmiyor, uydurulmadı**).
2. Toplu kontrol: bir ay için tüm personel listesinde aykırı değer taraması (önceki aya göre net/brüt farkı belli eşiği aşanlar, eksi net, eksik parametre).
3. Dışa aktarım: kontrol raporu ve hesap dökümü (PDF/Excel; biçim patronla).
4. Yedekleme ve veri gizliliği: yerel veri, şifreleme ya da en azından yedek alma ve geri yükleme prosedürü.
5. Temmuz 2027 dönemine hazırlık: Ocak deneyiminden çıkan dersler, Temmuz geçişi için kontrol listesi.

**Kabul ölçütü:**
- Tabip ödemeleri için patronun vereceği en az 5 örnek birebir tutar.
- Toplu kontrol, içine bilerek hata konmuş 10 kayıtlık sahte bir listede 10 hatanın tamamını işaretler, hatasız kayıtlarda yanlış alarm vermez.
- Yedekten geri yükleme bir kez baştan sona denenmiş ve belgelenmiş.
- Tüm test seti (2026, Ocak 2027, yolluk, iç denetçi, tabip) yeşil.

---

## 3. Önerilen mimari ilkeler

Bunlar dil ve platformdan bağımsızdır; teknoloji kararı ne olursa olsun uygulanabilir.

| # | İlke | Kısa gerekçe |
|---|---|---|
| 1 | **Parametreler koddan ayrı, yıl/dönem bazlı tablo** (yürürlük başlangıç–bitiş tarihli satırlar). | Her Ocak ve Temmuz'da kod değil veri değişir; geçiş riski ve süresi düşer. Sitedeki `src/data/memur.ts` → `DONEMLER` dizisi bu yaklaşımın küçük örneği. |
| 2 | **Parametre seçimi ödeme dönemine göre**, "en güncel"e göre değil. | Geriye dönük fark, kıst maaş ve düzeltme bordroları eski dönemin rakamıyla hesaplanmalı. Sitede `VERGI` tek yıllık olduğu için 2027'ye geçince 2026 vergisi yeniden hesaplanamaz; V2'de bu tekrarlanmamalı. |
| 3 | **Eksik parametrede sessiz geri düşüş yok.** | Sitede `donemOf` bulamazsa `GUNCEL`'e düşüyor; site için kabul edilebilir, bordro için kamu zararı riski. |
| 4 | **Tek kaynak.** Aynı parametre birden fazla yerde tutulmaz. | Sitede 2026 parametreleri `memur.ts`, `araclar/hesap-araclari/index.html` (`P`), `kartlar.html` (`P`) ve Excel şablonunda ayrı ayrı duruyor; her yıl dört yerde güncelleme gerekiyor. |
| 5 | **Her parametrede kaynak alanı** (genelge/tebliğ, RG tarihi ve sayısı). | Denetimde "bu rakam nereden?" sorusunun cevabı programda olur. |
| 6 | **Hesap motoru saf fonksiyon**: girdi + parametre tablosu → kalemler + döküm. Arayüz, depolama ve rapor ayrı katman. | Test edilebilirlik; aynı motor masaüstü, web ya da Excel çıktısı arkasında çalışabilir. |
| 7 | **Her tutarın formül dökümü** (kalem, formül, kullanılan parametre). | Mutemetin elle kontrolü ve itirazlarda açıklama; Bordromu Anlat sayfasındaki `Kalem { ad, tutar, formul }` yapısı iyi bir başlangıç. |
| 8 | **Para hesabında ondalık güvenliği**: kuruş cinsinden tam sayı ya da ondalık tipi; yuvarlama kuralı tek yerde ve mevzuata uygun. | Kayan nokta hataları kuruş farkı üretir; yuvarlama noktası (kalem bazında mı toplamda mı) **kontrol edilmeli**. |
| 9 | **Kontrol kuralları ayrı ve listelenebilir** (mükerrer ödeme, üst sınır, eksi net, ani fark). | Kamu zararını önleme amacının doğrudan karşılığı; her kural ayrı test edilir. |
| 10 | **Kişisel veri en aza**: yerelde, şifreli ya da en azından erişimi kısıtlı; test ve örnek veride yalnızca sahte veri. | KVKK ve kurum içi gizlilik; TC kimlik no, IBAN örnek veriye asla girmez. |
| 11 | **Test seti yıl yıl birikir**, eski dönem testleri silinmez. | Her geçişte geriye dönük bozulma anında görünür. |

### Teknoloji seçenekleri (karar patronun)

| Seçenek | Artı | Eksi | Ne zaman uygun |
|---|---|---|---|
| A. Mevcut MutemetV2 dili ve platformunda devam | Yeniden yazma yok, patronun bildiği yapı | Henüz göremedik; ilkelere uyumu bilinmiyor | Kod sağlamsa. **İlk önerim bu: önce mevcut kodu görelim.** |
| B. Masaüstü uygulama (ör. C#/.NET WinForms/WPF veya Python + yerel arayüz), yerel SQLite | Kurum bilgisayarında internetsiz çalışır, veri yerelde kalır; patronun Nebim/kurumsal yazılım geçmişine yakın | Kurulum ve güncelleme dağıtımı zahmetli; kurum bilgisayarında kurulum izni gerekebilir | Tek ya da az kullanıcı, kurum ağında |
| C. Tarayıcıda çalışan, sunucusuz uygulama (TypeScript), veri tarayıcıda/yerel dosyada | Sitedeki `memur.ts` motoru doğrudan yeniden kullanılır; kurulum yok | Tarayıcı verisi kolay silinir, yedek disiplini şart; çok kullanıcı zor | Hızlı başlangıç, tek kullanıcı |
| D. Excel/VBA tabanlı | Mutemetlerin zaten kullandığı ortam | Test, sürüm takibi ve parametre ayrımı zor; büyüdükçe hata riski artar | Yalnızca geçici çözüm olarak |
| E. Sunuculu web uygulaması (çok kullanıcılı) | Birden fazla mutemet, merkezi parametre | Kişisel veri sunucuda; güvenlik, barındırma ve KVKK yükü büyük | Başka kurumlara da açılacaksa, Q1 sonrası |

Ön görüşüm (bağlayıcı değil): Q1 için A, A mümkün değilse hesap motoru TypeScript (sitedeki motorla ortak) + B ya da C. Kişisel veri nedeniyle E'yi Q1'de önermiyorum.

---

## 4. Zeynep Arslan'a (mutemetv2-gelistirici) görev tanımı

**İş:** MutemetV2 için önceliklendirilmiş özellik listesi (kodsuz). Teslim: Salı 8 Aralık başlar, Cuma 11 Aralık; dosya: `sanal-ofis/isler/2026-12-hafta-2/is3-ozellik-listesi.md`.

**Kapsam ve kurallar:**
- En fazla **15 madde**. Her madde: kısa ad, bir cümle açıklama, **"olmazsa olmaz" / "olsa iyi"** etiketi, hangi kilometre taşına (M1/M2/M3) ait olduğu, bağımlılığı.
- Referans: `src/data/memur.ts` (dönem tablosu, `kalemler`, `yillik` kümülatif matrah ve asgari ücret istisnası), `src/pages/maas-ve-butce/bordromu-anlat.astro`, `src/pages/maas-ve-butce/ocak-2027-zam-hesaplayici.astro`, `araclar/hesap-araclari/index.html`. Mantığı referans al, kodu kopyalama kararı verme.
- Bölüm 3'teki ilkelere uygun olmalı; en az şunları değerlendir: dönem parametre tablosu ve girişi, eksik parametre engeli, Aralık–Ocak karşılaştırma raporu, kıst maaş, aile yardımı, kümülatif matrah ve asgari ücret istisnası, formül dökümü, denetim yolluğu, iç denetçi ödemeleri, tabip ödemeleri, mükerrer/çakışma kontrolü, toplu aykırı değer taraması, dışa aktarım, yedekleme.
- Sitedeki mantıkta V2'ye taşınmaması gereken noktaları ayrı bir "taşınmayacaklar" notunda yaz (ör. sessiz `GUNCEL` geri düşüşü, tek yıllık `VERGI`, parametrelerin birden çok dosyada tekrarı).
- Tabip ödemeleri, denetim yolluğu ve iç denetçi için mevzuat ayrıntısı uydurma; "patrondan alınacak" diye işaretle.
- Örneklerde yalnızca sahte veri.

**Kabul ölçütü:** ≤15 madde, hepsi etiketli ve kilometre taşına bağlı; "olmazsa olmaz" maddelerin hepsi M1–M3 kabul ölçütlerinden en az birine karşılık geliyor; taşınmayacaklar notu var.

---

## 5. Can Öztürk'e (mutemetv2-test) görev tanımı

**İş:** Ocak 2027 geçişi için test senaryoları (kodsuz). Teslim: Salı 8 Aralık başlar, Cuma 11 Aralık; dosya: `sanal-ofis/isler/2026-12-hafta-2/is3-test-senaryolari.md`.

**Kapsam ve kurallar:**
- En az **20 senaryo**, tablo sütunları: No · Konu · Ön koşul / sahte personel · Girdi · Kullanılan parametre(ler) · Beklenen sonuç · Kaynak/dayanak · Not.
- **Beklenen sonuç** sütunu: 2026 parametresiyle hesaplanabilenleri doldur (`src/data/memur.ts` değerleri; bu değerlerin genelgeyle uyumunu da teyit et), 2027'ye bağlı olanlara **"rakam açıklanınca"** yaz. Tahminle rakam yazma.
- Zorunlu konu başlıkları (her birinden en az 2 senaryo):
  1. Katsayı değişimi (aylık, taban, yan ödeme; Aralık 2026 → Ocak 2027 aynı personel).
  2. Gelir vergisi dilimi geçişi (kümülatif matrah Ocak'ta sıfırlanır; yıl içinde dilim atlama; yüksek ek göstergeli personel).
  3. Asgari ücret istisnası (2026 → 2027 istisna tutarı değişimi; gelir ve damga vergisi istisnası; istisnanın vergiden büyük olduğu durum).
  4. Aile yardımı (eş, 0–6 yaş ve 6 yaş üstü çocuk, çocuğun yıl içinde 6 yaşını doldurması, engelli çocuk; vergi ve damga dışı kalması).
  5. Kıst maaş (ay ortası göreve başlama, ay ortası ayrılma, 30 gün esası; ocak ayına denk gelen kıst; kıstın hangi dönemin katsayısıyla hesaplandığı).
- Ek olarak en az 4 "olumsuz" senaryo: eksik 2027 parametresi (program durmalı), yürürlük tarihleri çakışan iki parametre satırı, 2026 bordrosunun geçişten sonra yeniden hesaplanması (sonuç değişmemeli), eksi net ya da aşırı fark uyarısı.
- 5434/5510 statü farkı ve sendika aidatı en az birer senaryoda yer alsın.
- Her senaryoda dayanak belirt (657 sayılı Kanun maddesi, ilgili genelge, Gelir Vergisi Kanunu); emin olmadığın yere "kontrol edilmeli" yaz.
- Yalnızca sahte personel (ad, gösterge, kıdem uydurma; TC kimlik no, IBAN yok).
- İş 1'de Emre'nin çıkaracağı dosya/satır tablosundaki parametre listesiyle karşılaştır; eksik parametre varsa bana bildir.

**Kabul ölçütü:** ≥20 senaryo, beş başlığın her birinden ≥2, ≥4 olumsuz senaryo; 2026 beklenen sonuçları doldurulmuş ve en az birinin elle hesabı gösterilmiş; 2027 olanlar "rakam açıklanınca" işaretli.

---

## 6. Patrona sorular

1. **Kodun yeri:** MutemetV2 hangi depoda (GitHub adı) ya da hangi klasörde? Birime erişim verebilir misin? 18 Aralık'a kadar gelmezse M1'i kodsuz (parametre tablosu + test seti + elle hesap çizelgesi) teslim edelim mi?
2. **Dil/platform:** Mevcut kod hangi dilde (C#, Python, Excel/VBA, web...)? Kurum bilgisayarında program kurma iznin var mı, internet erişimi var mı? Bölüm 3'teki A–E seçeneklerinden hangisine yakınsın?
3. **Kullanıcılar:** Sadece sen mi kullanacaksın, yoksa bürodaki diğer mutemetler ya da başka kurumlar da mı? (Çok kullanıcı = veri güvenliği ve dağıtım yükü artar.)
4. **Kamu sistemleriyle ilişki:** Program resmî bordro sistemine (KBS/say2000i vb.) veri mi aktaracak, yoksa yalnızca hesap ve kontrol aracı mı olacak? Öneri: Q1'de yalnızca kontrol aracı; resmî sisteme veri aktarımı **kontrol edilmeli** (yetki ve mevzuat).
5. **Tabip ödemeleri:** Hangi ödeme türünü kastediyoruz, dayanağı ne (kanun/yönetmelik/genelge)? Elinde anonimleştirilebilir örnek hesap var mı?
6. **Denetim yolluğu ve iç denetçi ödemeleri:** Kullandığın dayanak metinler ve hesap adımları; sık karşılaştığın hatalar neler? (M2'nin kontrol kuralları buradan çıkacak.)
7. **Örnek veri:** M1–M3 kabul ölçütleri için kişisel verisi çıkarılmış (ad, TC, IBAN yok) geçmiş hesap örnekleri verebilir misin? Yoksa tamamen sahte veriyle ilerleriz, ama gerçek bordroyla son kontrolü senin yapman gerekir.
8. **Öncelik sırası:** Bölüm 1'deki sıralama (bordro geçişi → denetim yolluğu → iç denetçi → tabip) doğru mu?
9. **Rakam açıklanınca:** Ocak 2027 katsayıları açıklandığında V2 için parametre girişini kim yapacak, kim kontrol edecek (dört göz ilkesi önerim: Zeynep girer, Can kontrol eder, sen onaylarsın)?

---

## 7. Kontrol edilmesi gerekenler

- Açıklanma tarihleri (vergi dilimleri, asgari ücret, Aralık enflasyonu 4 Ocak 2027, katsayı genelgesi): `GUNCELLEME-OCAK-2027.md` kaynaklı beklenen tarihler; Resmî Gazete, TÜİK ve Hazine ve Maliye Bakanlığı duyurularından teyit edilmeli.
- `src/data/memur.ts` içindeki 2026 parametreleri (katsayılar, vergi dilimleri, asgari ücret 33.030 TL, aile yardımı göstergeleri, prim oranları): Can'ın test beklenen sonuçlarında kullanılmadan önce ilgili genelge ve tebliğle teyit edilmeli.
- Denetim yolluğu ve iç denetçi ödemeleri dayanakları (6245, 5018 ve ilgili düzenlemeler): bu belgede yalnızca olası dayanak olarak anıldı, doğrulanmadı.
- Yuvarlama kuralı (kalem bazında mı toplamda mı, kuruş yuvarlaması) mevzuata ve fiilî bordro uygulamasına göre teyit edilmeli.
- 15 Ocak 2027 maaş günü varsayımı `src/data/takvim.ts` ile teyit edilmeli.
