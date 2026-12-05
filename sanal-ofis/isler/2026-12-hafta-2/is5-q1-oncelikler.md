# İş 5: Ocak–Mart 2027 öncelikleri ve yön kararları (TASLAK)

Hazırlayan: Selim Aksoy (ceo) · Destek: Derya Kaya (ofis-muduru) · Tarih: 5 Aralık 2026 · Haftalık plan: `sanal-ofis/kayitlar/2026-12-hafta-2.md`, İş 5
Durum: **TASLAK, patron kararı bekliyor.** Hiçbir şey yayımlanmadı, commit yapılmadı.

Dayanak: bu haftanın çıktıları (`is1-*`, `is2-*`, `is3-*`, `instagram-kartlari/`, `shorts/`), `sanal-ofis/README.md`, `oyun-gunlugu/GUNLUK.md`, `src/site.config.ts`, `src/pages/kose-yazarlari/`.

---

## Özet

Q1'in tek büyük işi Ocak 2027 geçişini hatasız ve hızlı atlatmak: bu hafta sitede SGK/kesenek hatası çıktı, yani güvenilirlik büyümeden önce geliyor. Önerim dört öncelik (doğru rakam, MutemetV2 M1–M2, ölçüm + düzenli dağıtım, sade bir ofis düzeni). Köşe yazarlarını Şubat'ta davetle ve küçük açalım, oyunun Gün 4'ünü Nisan'a bırakalım.

---

## 1. Bu haftadan çıkardığım tablo

| Alan | Durum | Ne anlama geliyor |
|---|---|---|
| Site hesapları | Can'ın denetimi 80 parametreden 4 hata buldu (3 kritik: 5510 PEK'e yan ödeme, 5434'te %5 GSS kişi payı, 5434 kesenek matrahı). Kritik üçü düzeltildi ve commit'lendi (`32d433a`, `066ad4a`). Açıkta kalanlar: TÜİK günü kaydırması (ORTA-1), emekli ikramiyesindeki olası 5. unsur, `donemOf` sessiz geri düşüş (R1), kıst maaş (R2), tek yıllık `VERGI`. | Sitenin değeri "doğru rakam". Ocak'ta trafik en yüksek olacak, hata en pahalı o zaman. |
| Ocak 2027 güncellemesi | Emre'nin tablosu hazır (44 kod/veri satırı + yazılar + haber iskeleti), rakamlar `[AÇIKLANACAK]`. Aynı parametre 4–5 yerde tekrarlanıyor (memur.ts, hesap-araclari, tazminat, kartlar, Excel). | Hazırız ama güncelleme hâlâ elle ve çok yerli; hata riski burada. |
| MutemetV2 | Yol haritası, özellik listesi, parametre şeması hazır. Kod yok, erişim yok. | Birim kod olmadan ancak kâğıt üstünde ilerleyebilir; 18 Aralık eşiği kritik. |
| İçerik | 23 Instagram kartı, 1. Shorts üretildi. Shorts'u beğenmedin, v2 yapılıyor. Seslendirme ücretsiz ama **ticari olmayan lisanslı** bir modelle. | Üretim kapasitesi var; kalite çıtası ve lisans konusu henüz oturmadı. Hiçbir şey yayında değil. |
| Ölçüm | `src/site.config.ts` içinde `ANALYTICS.goatcounter` boş. | Ziyaret verisi yok; "site büyüdü mü" sorusuna şu an cevap veremiyoruz. |
| Ofis | 19 kişi oldu (Reklam-Pazarlama 2, Güvenlik 2 eklendi). Güvenlik senin isteğinle durduruldu. | Kadro, işi aştı. Q1'de kişi değil çıktı sayalım. |

---

## 2. Ocak–Mart 2027 öncelikleri (4 madde)

Sıralama etki/emek oranına göre. Beşinci madde koymadım; bilinçli olarak dışarıda bırakılanlar aşağıda.

### Ö1. Ocak geçişi: doğru rakam, hızlı güncelleme (en yüksek öncelik)

- **Gerekçe:** Ocak, kamu maaşı aramalarının zirvesi (kontrol edilmeli, ölçüm olmadığı için varsayım). Bu hafta bulunan hatalar, hesaplayıcılara güvenin en kırılgan nokta olduğunu gösterdi. Bir rakam hatası Ocak'ta, on yeni içerikten daha çok zarar verir.
- **Ne yapılır:** (a) Her açıklamada (asgari ücret, vergi dilimleri, Aralık TÜFE, katsayılar) Emre'nin tablosundaki satırlar güncellenir, Can ikinci göz olarak kontrol eder, sen onaylarsın. (b) Denetimin açık kalan maddeleri Ocak sonuna kadar kapanır: TÜİK günü kaydırması, `donemOf` sessiz geri düşüş, `VERGI`'nin yıla göre tabloya çevrilmesi (2026 ve 2027 birlikte hesaplanabilsin), emekli ikramiyesi 5. unsur teyidi. (c) Şubat–Mart: parametrelerin tek kaynaktan okunması (en az site içi `memur.ts` + `hesap-araclari` + `kartlar.html` birleşimi); Temmuz 2027 için bir kez daha 4 yerde elle güncelleme yapmayalım.
- **Ölçüt:** Her resmî açıklamadan sonra ilgili sayfalar en geç 1 iş gününde güncel; Ocak boyunca yayındaki bir rakam için düzeltme gerekmemesi (gerekirse 24 saatte düzeltilmiş ve yazıda not düşülmüş); denetimdeki açık maddelerin 31 Ocak'a kadar kapanması; 31 Mart'a kadar parametre tekrarının en az 3 yerden 1 yere inmesi.
- **Sorumlu:** Web masası (Emre Yıldız, web-sorumlusu); kontrol Can Öztürk (mutemetv2-test).

### Ö2. MutemetV2: M1 (Ocak geçişi) ve M2 (denetim yolluğu, iç denetçi)

- **Gerekçe:** Uzun vadede seni sitenin ötesine taşıyacak iş bu; sitedeki hesap motoru zaten V2'nin çekirdeği olabilir. Ama kod yoksa birim yalnızca belge üretir; bu hafta sınıra geldik.
- **Ne yapılır:** Burak'ın yol haritası aynen: M1 15 Ocak bordrosu öncesi, M2 Şubat. Tabip ödemeleri (M3) Q1'de "kapsam netleşirse" maddesi; olmazsa Nisan'a kayar. Sitede düzeltilen SGK/kesenek mantığı V2'ye düzeltilmiş hâliyle taşınır.
- **Ölçüt:** Kod erişimi 18 Aralık'a kadar; Can'ın Ocak 2027 senaryolarının (20+) tamamı geçiyor ve en az birkaç gerçek (anonimleştirilmiş) Ocak bordrosuyla ±0,01 TL tutuyor; M2 için 5 yolluk + 3 iç denetçi örneği birebir tutuyor (28 Şubat). Kod gelmezse: M1 "parametre tablosu + test seti + elle hesap çizelgesi" olarak 15 Ocak'ta teslim ve Q1 hedefi M1'le sınırlanır.
- **Sorumlu:** MutemetV2 birimi (Burak Demir, mutemetv2-lider; Zeynep Arslan, Can Öztürk).

### Ö3. Ölçüm ve düzenli dağıtım: önce say, sonra büyü

- **Gerekçe:** 100 yazılık plan tamamlandı (blogda 109 yazı); büyüme artık yeni yazıdan değil, mevcut içeriğin dağıtımından gelecek. Ama ölçüm kapalı. Ayrıca içerikte "çok üret, sonra beğenme" döngüsü yerine önce bir onaylı kalıp gerekiyor (Shorts örneği).
- **Ne yapılır:** (a) GoatCounter kodu girilir (senin kararın, aşağıda). Ocak'ın ilk iki haftası baz çizgisi. (b) Shorts v2'den onaylı bir kalıp çıkar; bundan sonra her Shorts o kalıpla üretilir. (c) Gerçekçi ritim: haftada 1 Instagram karuseli + 1 Shorts; uzun video Q1'de en fazla 2 (biri Ocak zammı kesinleşince). (d) Her içerik siteye (hesaplayıcı, ilgili yazı) bağlantı verir; ölçtüğümüz şey sosyal medyadan siteye gelen ziyaret. (e) Tolga ayda bir sayfalık "ne işe yaradı" notu yazar; reklam harcaması Q1'de yok.
- **Ölçüt:** 15 Ocak'a kadar ölçüm açık ve baz çizgisi yazılı; Q1 boyunca en az 10 Instagram + 10 Shorts senin onayınla yayında (kanallar hazırsa); Mart sonu aylık ziyaret hedefi baz çizgisinin +%25'i (bu sayı baz çizgisi görülünce gözden geçirilecek, şimdilik varsayım).
- **Sorumlu:** İçerik stüdyosu (Elif Şahin, Mert Koç, Ayşe Çelik) + Yaratıcı masa (Kerem Aydın, Onur Polat); ölçüm ve aylık not Tolga Ateş (pazarlama-stratejisti); GoatCounter kurulumu Emre.

### Ö4. Sade ofis: az kişi, net çıktı

- **Gerekçe:** Tek kişi + 19 sanal çalışan. Senin onay kapasiten darboğaz; her birim iş ürettikçe incelemen gereken taslak artıyor. Bu hafta 15'ten fazla belge + 23 kart + video önüne geldi.
- **Ne yapılır:** Haftalık planda en fazla 5 ana iş (bu hafta iyi çalıştı, kalsın). Haftada senin önüne en fazla 3 karar konusu gelsin, Derya toplar. Güvenlik birimi durduruldu olarak kalır; yalnızca iki tek seferlik iş için açılmasını öneririm: köşe yazarları formunun KVKK kontrolü (Seda) ve MutemetV2'de kişisel veri ilkesi (Seda, M1 öncesi). Reklam birimi Q1'de yalnızca Tolga'nın ölçüm notu; Gizem ücretli kampanya hazırlamaz.
- **Ölçüt:** Her hafta Pazar raporu yazılı; senin bekleyen onay listende 1 haftadan eski iş yok; Q1 sonunda her birim için "devam / değiştir / durdur" değerlendirmesini yazarım.
- **Sorumlu:** Yönetim (Derya Kaya, ofis-muduru; Selim Aksoy, ceo).

### Bilinçli olarak Q1 önceliği değil

- **Ses / müzik:** Baran'ın sözü ve Ece–Deniz'in işleme şablonu hazırsa, kayıt ve beat senden gelirse Q1'de **1 parça**. Gelmezse ses ekibi bekler, ofis zamanı harcamaz. (Müzik projeleri 12 aylık hedefte kalır.)
- **Reklam harcaması, yeni birim, yeni site bölümü:** Ölçüm baz çizgisi çıkmadan yok.
- **Oyun Gün 4 ve köşe yazarlarının genişlemesi:** aşağıda.

---

## 3. Köşe yazarları bölümü

**Mevcut durum (depodan):** Altyapı hazır (`yazarlar`, `kose-yazilari` koleksiyonları, yazar sayfaları). Bölüm menüde gizli ama **"Sen de yaz" formu zaten canlı**: alt bilgide "Köşe yazarı olun" bağlantısı var, form Netlify Forms ile ad soyad ve e-posta topluyor, KVKK onay kutusu var. Yani karar "açalım mı" değil, "içeriği başlatalım mı, formu açık mı tutalım" kararı.

| Artı | Eksi |
|---|---|
| Sen yazmadan yeni içerik; 100 konu bitti, taze ses gerekiyor. | Her yazıyı okuman, düzeltmen ve **mevzuat açısından kontrol etmen** gerekir. Bu hafta kendi içeriğimizde bile SGK hatası çıktı; dış yazardaki yanlış mevzuat MutemetKafası adıyla yayılır. |
| Mutemet, muhasebeci, emekli gibi sahadan sesler topluluk ve güven yaratır. | Hakaret, kişilik hakkı, siyasi polemik riski; yayımlayan olarak sorumluluk (5651 sayılı Kanun kapsamındaki yükümlülükler **kontrol edilmeli**). |
| Farklı anahtar kelimeler ve yazar ağları üzerinden yeni ziyaretçi (ölçülmeli). | Kişisel veri: form verisi Netlify'da tutuluyor; yurt dışına aktarım ve saklama süresi KVKK açısından **kontrol edilmeli**, aydınlatma metni (`/gizlilik`) bu formu kapsıyor mu bakılmalı. |
| Altyapı zaten yazılmış, ek geliştirme maliyeti yok. | Boş ya da seyrek güncellenen bir bölüm siteyi "terk edilmiş" gösterir. Ocak'ta senin zamanın zaten Ö1'e gidiyor. |

**Önerim: Şubat'ta "davetli ve küçük" başlat, Ocak'ta açma.**
1. Ocak boyunca form açık kalabilir ama yayın yok; gelen yazılar biriktirilir. (Alternatif: formu Şubat'a kadar gizlemek; gelen başvuruyu bekletmek istemiyorsan bu daha temiz.)
2. Şubat'ın ilk yarısında 2–3 tanıdığın kişiyi (mutemet, muhasebeci, emekli öğretmen gibi) davet et; ilk 3–4 yazı hazır olmadan bölümü menüye açma.
3. Ritim: ayda en fazla 2 yazı. Her yazı için: Kerem düzelti yapar, mevzuat rakamı varsa Can kontrol eder, son onay senin.
4. Açılıştan önce Seda (veri-koruma) form ve aydınlatma metni için tek seferlik KVKK kontrolü yapar (güvenlik birimi durdurulduğu için senin ayrıca izin vermen gerekiyor).
5. Mart sonunda bakarız: 4 yazıdan az geldiyse ya da inceleme yükü ayda 3 saati aştıysa bölümü tekrar "yakında"ya alırız.

---

## 4. Oyun "Gün 4" görüşü

Adaylar: ortak skor tablosu, telefonda kaydırma kontrolü, "Yolluk bildirimi" evrakı.

- **Görüşüm: Q1'de yok, Nisan'da ele alalım.** Oyun eğlenceli bir vitrin ama ne gelir ne de Ocak'taki ana trafikle bağlantısı var; Ocak–Mart senin zamanının en değerli olduğu dönem.
- **Nisan'da sıra:** önce **kaydırma kontrolü** (küçük iş, mobil oyuncuların çoğu için doğrudan iyileşme), sonra **Yolluk bildirimi** evrakı (küçük iş, MutemetV2'nin M2 yolluk modülüyle güzel bir içerik bağlantısı kurar: "oyunda da yolluk var" Shorts'u). **Ortak skor tablosu en sona veya hiç:** sunucu tarafı (Netlify Functions + Blobs), kötüye kullanım (sahte skor, uygunsuz takma adlar), moderasyon ve kişisel veri yükü getirir; güvenlik birimi de durdurulmuşken önermiyorum.
- **İstisna:** Çok canın istiyorsa kaydırma kontrolü tek akşamlık bir iş olarak Şubat'ta yapılabilir; diğer ikisi beklesin.

---

## 5. Patronun karar vermesi gerekenler (kısa liste)

| # | Karar | Önerim | Ne zamana |
|---|---|---|---|
| 1 | Bu 4 önceliği onaylıyor musun, sırası doğru mu? | Evet, Ö1 > Ö2 > Ö3 > Ö4 | 9 Aralık |
| 2 | MutemetV2 kodu: depo adı/erişimi ya da dosyalar | 18 Aralık'a kadar ver; gelmezse M1 kodsuz, Q1 hedefi M1'le sınırlı | 18 Aralık |
| 3 | GoatCounter (ücretsiz, çerezsiz) kodu girilsin mi? | Evet, Ocak'tan önce | 31 Aralık |
| 4 | Shorts seslendirmesi: ücretsiz ama ticari olmayan lisanslı model | Kanal hiç para kazanmayacaksa bile, monetizasyon/reklam/sponsorluk ihtimali varsa şimdiden **ticari kullanıma izin veren** bir ses ya da kendi sesin. Lisans koşulları **kontrol edilmeli** (modelin lisans metni). | Shorts v2 onayından önce |
| 5 | Instagram ve YouTube hesapları hazır mı, yayın günleri? | Haftada 1 karusel + 1 Shorts, sabit gün | Aralık sonu |
| 6 | Köşe yazarları | Şubat'ta davetli ve küçük başlat; formu Ocak'ta açık tut ya da gizle (senin tercihin) | 9 Aralık |
| 7 | Seda'ya tek seferlik iki KVKK işi için izin (form; MutemetV2 kişisel veri ilkesi) | Evet, birim durdurulmuş kalsın | Ocak başı |
| 8 | Oyun Gün 4 | Nisan; önce kaydırma, sonra yolluk evrakı, ortak skor en son | 9 Aralık |
| 9 | Ses pilotu: kayıt ve beat sende var mı? | Varsa Q1'de 1 parça; yoksa ses ekibi bekler | Aralık sonu |

---

## Açık noktalar

- "Ocak, kamu maaşı aramalarının zirvesi" ve Ö3'teki +%25 hedefi **varsayım**; ölçüm kapalı olduğu için doğrulanamadı. Baz çizgisi görülünce hedef güncellenecek.
- `sanal-ofis/README.md` hâlâ "Güvenlik birimi her saat zamanlanmış görevle çalışır" diyor; birim durdurulduysa zamanlanmış görevin gerçekten kapatıldığı ve README'nin güncellenmesi **kontrol edilmeli** (`sanal-ofis/guvenlik/` klasörü şu an boş).
- Köşe yazarları formunun canlı sitede gerçekten yayında olup olmadığı ve şimdiye kadar başvuru gelip gelmediği Netlify panelinden **kontrol edilmeli**.
- 5651 sayılı Kanun kapsamındaki yayıncı yükümlülükleri ve Netlify'da tutulan form verisinin KVKK yönünden durumu birincil kaynaktan **kontrol edilmeli** (Seda'nın tek seferlik işi).
- Shorts'ta kullanılan ses modelinin lisans metni okunup "ticari olmayan" kısıtının YouTube monetizasyonu ve tanıtım amaçlı kullanımla ilişkisi **kontrol edilmeli**.
- Can'ın denetiminde teyit edilemeyen maddeler (5434 md. 15 %16 oranı, engelli çocuk aile yardımı göstergeleri, emekli ikramiyesi 5. unsur) Ö1 kapsamında kapanmalı.

## Devir

- **Derya Kaya (ofis-muduru):** Kararlar 1, 6, 8 Çarşamba 9 Aralık'ta patronun önüne; onaylanan öncelikler 14–20 Aralık planına işlenir; README'deki güvenlik birimi ifadesi ve zamanlanmış görevin durumu kontrol edilir.
- **Emre Yıldız (web-sorumlusu):** Ö1 kapsamında denetimin açık maddeleri (ORTA-1, R1, `VERGI` yıl tablosu, ikramiye 5. unsur); karar 3 onaylanırsa GoatCounter kurulumu.
- **Burak Demir (mutemetv2-lider):** 18 Aralık eşiği ve kodsuz M1 B planı; Q1 hedefinin M1–M2 ile sınırlandırılması.
- **Mert Koç (shorts-icerik) ve Elif Şahin (instagram-icerik):** Shorts v2'den onaylı kalıp; haftada 1+1 ritim taslağı; ses lisansı kararına kadar yayın hazırlığı yok.
- **Tolga Ateş (pazarlama-stratejisti):** Ocak baz çizgisinden sonra aylık bir sayfalık "ne işe yaradı" notu; Q1'de ücretli kampanya yok (Gizem Yalçın'a bilgi).
- **Seda Yurt (veri-koruma):** Yalnızca patron karar 7'yi onaylarsa: köşe yazarları formu ve MutemetV2 kişisel veri ilkesi için tek seferlik kontrol.
