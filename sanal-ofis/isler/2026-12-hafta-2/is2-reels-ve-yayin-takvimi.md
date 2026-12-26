# İş 2 / Reels metinleri, Shorts başlıkları ve tek yayın takvimi

Hazırlayan: Elif Şahin (instagram-icerik), metinlerde Kerem Aydın (metin-yazari) bakışıyla · Tarih: 6 Aralık 2026 · Durum: **TAKVİM TARİHLERİ ONAYLANDI (patron, 6 Aralık 2026); 5 bölümlük seri uygulanıyor. İçerikler hazırlanıyor, paylaşımı patron kendi hesaplarından yapar. Hiçbir şey paylaşılmayacak, yayımlanmayacak; her adım patron onayına bağlı. Hesaplar patronun, paylaşımı patron yapar.**

Kaynaklar: `is2-shorts.md`, `shorts/bolum1-v2.json`, `bolum2-v2.json`, `bolum3-v2.json`, `shorts/cikti/bolum*-v2/zaman-cizelgesi.json` (sahne süreleri), `is2-instagram-metinleri.md`, `is2-instagram-kart-plani.md`, `instagram-kartlari/` (23 PNG: G1 7, G2 8, G3 8 kart), `pazarlama-baslangic-plani.md` (UTM), `is2-uzun-video.md`, `src/content/haberler/kasim-2026-enflasyon-ocak-zammi.md` (rakamlar).

---

## 0. Önce durum: seri neden 3'ten 4–5'e çıkıyor?

v2 videolarının gerçek süreleri (ffprobe ile ölçüldü):

| Dosya | Süre | 45 sn sınırı |
|---|---|---|
| `shorts/shorts-1-v2.mp4` | 44,27 sn | Geçiyor (pay 0,7 sn, çok dar) |
| `shorts/shorts-2-v2.mp4` | 55,37 sn | **Aşıyor (+10,4 sn)** |
| `shorts/shorts-3-v2.mp4` | 57,04 sn | **Aşıyor (+12,0 sn)** |

Bu yüzden metinleri **bölüm numarasına değil konuya bağlı 5 modül** olarak yazdım. Mert hangi kesimi seçerse seçsin, aşağıdaki tablodan bölüm numarasını bulup metni kullanmak yeterli.

### Modüller (v2 dosyalarındaki vuruşlara göre)

| Modül | Konu | v2'deki karşılığı | Tahmini süre (yeni kanca/teaser + 3 sn kapanış kartı dahil) |
|---|---|---|---|
| **M1** | Aylıklar toplanmaz, çarpılır: %9,49 | Bölüm 1 tamamı (b1–b19 + kapanış) | ~44 sn (olduğu gibi) |
| **M2** | 9,49 − 7 neden 2,49 değil? Enflasyon farkı %2,32 | Bölüm 2, b1–b8 (0,12–31,1 sn) | ~37 sn |
| **M3** | Neden bölüyoruz? %7'nin üstüne %2,32 | Bölüm 2, b9–b12 (31,5–51,9 sn) + yeni kısa kanca | ~27 sn |
| **M4** | Neden 7,32 değil? Ocak zammı en az %7,44 | Bölüm 3, b1–b8 (0,12–37,1 sn) | ~42–43 sn |
| **M5** | Aralık %1 gelirse? %7,44 tavan değil, taban | Bölüm 3, b9–b13 (37,5–53,6 sn) + yeni kısa kanca | ~23 sn |

Süreler `zaman-cizelgesi.json`'daki vuruş başlangıç/bitişlerinden hesaplanan **tahmindir**; kesin süre Mert'in kesiminden sonra ölçülmeli.

### Bölüm numarası eşlemesi

| Modül | **4 bölümlük seri** | **5 bölümlük seri** |
|---|---|---|
| M1 | 1/4 | 1/5 |
| M2 | 2/4 (M3'ün özü içine sıkıştırılmış hâliyle, bkz. not) | 2/5 |
| M3 | (2/4'ün içinde) | 3/5 |
| M4 | 3/4 | 4/5 |
| M5 | 4/4 | 5/5 |

**4'lü seri notu:** Bölüm 2'nin tamamı 55,4 sn; 45 sn'ye inmesi için ~10,5 sn kesilmeli. `is2-shorts.md`'deki kesme listesi ilk aday olarak "Neden bölüyoruz?" (b9) satırını gösteriyor. Bu durumda 2/4'ün metni M2 metni + aşağıdaki "4'lü seri eki" paragrafıdır.

**Videoda değişmesi gerekenler (Mert'e):**
- Sol üstteki seri rozeti JSON'daki `"seri"` alanından geliyor (`"1/3"`). 4'lü ya da 5'li numarayla yeniden basılmalı.
- "Sıradaki" sahneleri ve teaser cümleleri yeni sıraya göre değişmeli. Özellikle bölüm 2'nin b12'si "**Son bölümde:** farkın üstüne gelen %5" diyor; 5'li seride bu cümle M3'ün sonunda kalır ve "son bölüm" yanlış olur ("Sonraki bölümde" olmalı). Bölüm 3'ün sonunda "sıradaki" sahnesi yok; M4 kesilince M4'ün sonuna "Sıradaki: aralık gelirse ne olur?" benzeri kısa bir teaser gerekir.
- M3 ve M5 kancasız başlıyor; ikisine de ilk 3 sn için kısa kanca + "EN AZ / KESİN DEĞİL" damgası gerekir (aşağıda öneri var).
- M1 44,27 sn; teaser cümlesi değişirse süre yeniden ölçülmeli.

---

## 1. Ortak kurallar (bütün Reels ve Shorts metinleri için)

**Standart uyarı (her açıklamanın ilk satırlarında, kelimesi kelimesine):**

> Bu rakamlar 3 Aralık 2026'da açıklanan kasım verisine göre alt sınırdır, kesin değildir. Aralık enflasyonu açıklandığında (Ocak'ın ilk iş günü) zam oranı değişecek.

Instagram'da açıklama ~2 satırdan sonra "devamı" ile kesiliyor; bu yüzden düzen: **1. satır kanca**, hemen altında **uyarı**. Böylece "devamı"na basan herkes önce uyarıyı görür. YouTube Shorts'ta uyarı en başta (Mert'in mevcut düzeni).

**Kullanılan rakamlar ve kaynağı** (hepsi `kasim-2026-enflasyon-ocak-zammi.md` ve `is2-instagram-metinleri.md` tablosuyla birebir):
- Kasım aylık %1,11 · Temmuz–Kasım birikimli **%9,49**
- Temmuz toplu sözleşme zammı **%7**, Ocak toplu sözleşme zammı **%5**
- Enflasyon farkı **%2,32** (1,09485 ÷ 1,07 − 1)
- Memur ve memur emeklisi ocak zammı **en az %7,44** (1,0232 × 1,05 − 1)
- SSK/Bağ-Kur emeklisi **en az %9,49**
- Örnek, tahmin değil: aralık %1,00 → memur **%8,51**, SSK/Bağ-Kur **%10,58**
- Hayali öğretim örneği: %10 + %10 toplanınca %20, çarpınca %21 (gerçek veri değil)

**Kullanılmayanlar:** Temmuz–Ekim aylık oranları ve "toplasan %9,15" (videolarda kullanılmadı, metinler videoyla tutarlı kalsın diye burada da yok), yıllık %30,08, aralık tahmini.

**Dikkat (rakam tuzağı):** "1,0949 ÷ 1,07 − 1" yazılırsa sonuç **%2,33** çıkar (haberde de not var). Açıklamalarda bu formül ya yuvarlamasız (1,09485) yazılır ya da hiç yazılmaz. Aşağıdaki metinlerde yalnızca 1,09485 kullanıldı.

**Tarih dili:** Aralık enflasyonu için gün yazılmadı; uyarıdaki "(Ocak'ın ilk iş günü)" dışında tarih yok.

**Bağlantılar ve UTM** (şema `pazarlama-baslangic-plani.md` Bölüm 3'ten: `utm_source=instagram&utm_campaign=ocak-zammi-2027`):
- Alan adı henüz kesin değil (pazarlama planı açık nokta 2). Şu anki site adresi `astro.config.mjs`'ten: `https://mutemetkafasi.netlify.app`. Alan adı değişirse yalnızca baştaki kısım değişir.
- Hedef sayfa (her modülde aynı, "her gönderi tek araç sayfasına" kuralı): `/maas-ve-butce/ocak-2027-zam-hesaplayici`
- `utm_content` **modül adıyla** verildi (`reels-m1` … `reels-m5`), bölüm numarasıyla değil; böylece 4'lü/5'li karar ölçümü bozmaz.
- Instagram açıklamasında bağlantı tıklanmaz. Tıklanan tek yerler: **profil bağlantısı** ve **hikâyedeki bağlantı çıkartması**. Bu yüzden:
  - Profil bağlantısı (tüm kampanya boyunca tek): `https://mutemetkafasi.netlify.app/maas-ve-butce/ocak-2027-zam-hesaplayici?utm_source=instagram&utm_medium=bio&utm_campaign=ocak-zammi-2027`
  - Her Reels yayımlandığı akşam hikâyede paylaşılırsa, hikâyedeki bağlantı çıkartmasına modüle özel bağlantı konur (aşağıda her modülde var). Reels başına ölçüm ancak böyle ayrışır.
- YouTube Shorts: açıklamadaki ve yorumdaki bağlantıların Shorts'ta tıklanabilir olmadığını biliyorum (2023'ten beri böyle; **güncel durumu kontrol edilmeli**). Shorts için asıl yönlendirme YouTube'un **"İlgili video"** alanı: her Shorts'a uzun video bağlanır. Açıklamada yine de okunur kısa adres bırakılır.

**Hashtag:** Reels'te 5 adet (az ve öz). Instagram'ın hashtag sayısını sınırladığına dair haberler var; 5 her durumda güvenli (**güncel sınır kontrol edilmeli**). Shorts'ta açıklamaya 3 hashtag.

**Kapak karesi genel kuralı:**
- Kapak metni, profil ızgarasında kırpılmasın diye **dikey kadrajın orta bölgesine** (1080×1920 karede kabaca y = 300–1600 arası) konur. Sol üstteki seri rozeti ve sağ üstteki damga ızgarada kırpılabilir; bu yüzden "en az" ifadesi kapak metninin içinde de yer alır. (Izgara kırpma oranı Instagram'da değişti; **kontrol edilmeli**.)
- %7,44 kapakta geçiyorsa "EN AZ" aynı satır grubunda olur. %8,51 karesi **kapak yapılmaz** (tek başına görülünce kesin rakam sanılabilir).
- Altyazı kutusu karelere gömülü. Kapak PNG'si mümkünse altyazısız çıkarılmalı (`uret-v2.mjs` sahneleri HTML'den basıyor; `#alt` katmanı gizlenerek aynı an basılabilir). Mümkün değilse aşağıdaki kareler altyazı kutusu kısa ve rakamla uyumlu olanlardan seçildi.

---

## 2. Reels metinleri (modül modül)

Açıklamalardaki `[BÖLÜM]` yerine eşleme tablosundaki numara yazılır (ör. 5'li seride M3 için "3/5").

### M1 · Aylıklar toplanmaz, çarpılır: %9,49

**İlk satır kancası:** Enflasyonu topluyorsan, ocak zammını yanlış hesaplıyorsun.

**Açıklama:**

```
Enflasyonu topluyorsan, ocak zammını yanlış hesaplıyorsun.

Bu rakamlar 3 Aralık 2026'da açıklanan kasım verisine göre alt sınırdır, kesin değildir. Aralık enflasyonu açıklandığında (Ocak'ın ilk iş günü) zam oranı değişecek.

Ocak zammı serisi, bölüm [BÖLÜM]: ilk adım.

Aylık enflasyon toplanmaz, çarpılır. Hayali bir örnek: iki ay üst üste %10 artış, toplamda %20 değil %21 eder. Çünkü ikinci ayın artışı büyümüş fiyatın üstüne gelir.

Temmuz–Kasım arasındaki beş ayı böyle çarpınca %9,49 çıkıyor. Ocak zammının bütün hesabı bu sayıdan başlıyor; aralık eklenince bu sayı büyüyecek.

Sonraki bölümde: %7'yi aşan kısım, yani enflasyon farkı.

Kendi senaryonu denemek istersen Ocak 2027 Zam Hesaplayıcı profildeki bağlantıda.

Sen bugüne kadar aylık enflasyonları topluyor muydun? Yorumlara yaz.
```

**Hashtag:** #enflasyon #ocakzammı #memurzammı #zamhesaplama #mutemetkafası

**UTM (hikâye bağlantı çıkartması):** `https://mutemetkafasi.netlify.app/maas-ve-butce/ocak-2027-zam-hesaplayici?utm_source=instagram&utm_medium=reels&utm_campaign=ocak-zammi-2027&utm_content=reels-m1`

**Kapak karesi:** `shorts-1-v2.mp4`, sahne "aylar", vuruş **b17**, **~35,0 sn** (kare `cikti/bolum1-v2/kareler/k01050.jpg`): beş ay kutusu, boş "Ara ?" kutusu, altı çizili %9,49 ve "Zam hesabının temel taşı" rozeti. M1 yeniden kesilmezse zaman aynı kalır.
- Yedek kare: sahne "karsilastir", vuruş b13, ~25,6 sn (%10 + %10 = %20 ✗ / 1,10 × 1,10 = %21 ✓).

**Kapak metni:**
- Üst (küçük): 1. ADIM
- Ana: **Toplanmaz, çarpılır**
- Alt: %9,49 nereden çıktı?

**Sabitlenecek yorum:**
```
Kısa özet: Temmuz–Kasım enflasyonu %9,49 (kasım verisi). Aralık eklenince büyüyecek, o yüzden bu bir alt sınır. Seri devam ediyor; kendi hesabın için hesaplayıcı profildeki bağlantıda.
```

---

### M2 · 9,49 − 7 neden 2,49 değil? Enflasyon farkı %2,32

**İlk satır kancası:** 9,49 eksi 7 kaç eder? Zam hesabında 2,49 değil.

**Açıklama:**

```
9,49 eksi 7 kaç eder? Zam hesabında 2,49 değil.

Bu rakamlar 3 Aralık 2026'da açıklanan kasım verisine göre alt sınırdır, kesin değildir. Aralık enflasyonu açıklandığında (Ocak'ın ilk iş günü) zam oranı değişecek.

Ocak zammı serisi, bölüm [BÖLÜM]: enflasyon farkı.

Memurlar temmuzda toplu sözleşmeden %7 zam aldı. Fiyatlar ise temmuzdan kasıma %9,49 arttı. Aradaki açık enflasyon farkı.

Ama bu fark çıkarılarak değil, bölünerek bulunur: 1,09485 ÷ 1,07 − 1. Sonuç: %2,32. Aralık eklenince bu fark da büyüyecek.

Kendi senaryonu denemek istersen Ocak 2027 Zam Hesaplayıcı profildeki bağlantıda.

Enflasyon farkının bölünerek hesaplandığını biliyor muydun? Yorumlara yaz.
```

**4'lü seri eki** (2/4'te, "Sonuç: %2,32" paragrafından sonra eklenir):
```
Neden bölüyoruz? Çünkü %7'yi zaten aldın. Maaşının fiyatlara yetişmesi için o %7'nin üstüne %2,32 daha gerekiyor.
```

**Hashtag:** #enflasyonfarkı #memurzammı #ocakzammı #toplusözleşme #mutemetkafası

**UTM:** `...?utm_source=instagram&utm_medium=reels&utm_campaign=ocak-zammi-2027&utm_content=reels-m2` (başı M1'deki gibi)

**Kapak karesi:** `shorts-2-v2.mp4`, sahne "formul", vuruş **b8**, **~30,5 sn** (kare `cikti/bolum2-v2/kareler/k00915.jpg`): üstü çizili "9,49 − 7 = 2,49 ✗", formül ve büyük yeşil "= %2,32". M2 bölüm 2'nin başından kesildiği için yeni kesimde de yaklaşık aynı saniye; 4'lü seride b2 ya da başka satır kesilirse kare öne kayar (vuruş b8'in son yarısı esas alınır).
- Yedek kare: sahne "cubuk", vuruş b4, ~13,0 sn (%7 ve %9,49 çubukları).

**Kapak metni:**
- Üst: 2. ADIM
- Ana: **9,49 − 7 = 2,49 mi?**
- Alt: Enflasyon farkı

**Sabitlenecek yorum:**
```
Kısa özet: Enflasyon farkı şimdilik %2,32 (kasım verisi). Çıkarma değil bölme: 1,09485 ÷ 1,07 − 1. Aralık eklenince büyüyecek. Önceki bölüm ve devamı profilde.
```

---

### M3 · Neden bölüyoruz? %7'nin üstüne %2,32 (yalnızca 5'li seride ayrı bölüm)

**Önerilen video kancası (yeni, ilk 3 sn, Mert/Onur onayına):** "Temmuzda yüzde yedi aldın. Neden yüzde 2,32 daha gerekiyor?" Ekranda damga **EN AZ / KESİN DEĞİL**.

**İlk satır kancası:** Temmuzda %7 aldın. Fiyatlara yetişmek için neden %2,32 daha gerekiyor?

**Açıklama:**

```
Temmuzda %7 aldın. Fiyatlara yetişmek için neden %2,32 daha gerekiyor?

Bu rakamlar 3 Aralık 2026'da açıklanan kasım verisine göre alt sınırdır, kesin değildir. Aralık enflasyonu açıklandığında (Ocak'ın ilk iş günü) zam oranı değişecek.

Ocak zammı serisi, bölüm [BÖLÜM]: neden bölüyoruz?

Fiyatlar temmuzdan kasıma %9,49 arttı. Sen %7'yi zaten aldın. Eksik kalan kısım, o %7'nin üstüne binen %2,32. Bu yüzden enflasyon farkı çıkarılarak değil, bölünerek hesaplanıyor.

Aralık eklenince bu fark da büyüyecek. Sonraki bölümde: farkın üstüne gelen %5.

Kendi senaryonu denemek istersen Ocak 2027 Zam Hesaplayıcı profildeki bağlantıda.

Bu anlatım işine yaradı mı? Kafanı karıştıran bir adım varsa yorumlara yaz.
```

**Hashtag:** #enflasyonfarkı #memurmaaşı #memurzammı #ocakzammı #mutemetkafası

**UTM:** `...&utm_content=reels-m3`

**Kapak karesi:** `shorts-2-v2.mp4`, sahne "yetis", vuruş **b10**, **~41,5 sn** (kare `cikti/bolum2-v2/kareler/k01245.jpg`): "NEDEN BÖLÜYORUZ?", %7 çubuğunun üstüne binmiş sarı "+%2,32", yanında %9,49. Yeni kesimde zaman = 41,5 − 31,5 + yeni kanca süresi (~3 sn) ≈ **13 sn** civarı.

**Kapak metni:**
- Üst: NEDEN BÖLÜYORUZ?
- Ana: **%7'nin üstüne %2,32**
- Alt: EN AZ · Aralık verisiyle kesinleşir

**Sabitlenecek yorum:**
```
Kısa özet: Temmuzdaki %7 ile üstüne binen %2,32 birlikte, fiyatlardaki %9,49'u karşılıyor (kasım verisi). Aralık gelince iki rakam da değişecek. Serinin tamamı profilde.
```

---

### M4 · Neden 7,32 değil? Ocak zammı en az %7,44

**İlk satır kancası:** Ocak zammın en az %7,44. Peki neden 7,32 değil?

**Açıklama:**

```
Ocak zammın en az %7,44. Peki neden 7,32 değil?

Bu rakamlar 3 Aralık 2026'da açıklanan kasım verisine göre alt sınırdır, kesin değildir. Aralık enflasyonu açıklandığında (Ocak'ın ilk iş günü) zam oranı değişecek.

Ocak zammı serisi, bölüm [BÖLÜM]: farkın üstüne %5.

Ocak için toplu sözleşmede %5 zam zaten var. Enflasyon farkı, yani %2,32, bunun üstüne biniyor. Burada da toplamıyoruz, çarpıyoruz: 1,0232 × 1,05 − 1 = %7,44.

Bu, memur ve memur emeklisi için ocak zammının şimdilik en az hâli. SSK ve Bağ-Kur emeklisinde hesap farklı: zam doğrudan 6 aylık enflasyon, şimdilik en az %9,49.

Kendi senaryonu denemek istersen Ocak 2027 Zam Hesaplayıcı profildeki bağlantıda.

Sen bugüne kadar 2,32 + 5 diye mi hesaplıyordun? Yorumlara yaz.
```

**Hashtag:** #memurzammı #ocakzammı #memuremeklisi #toplusözleşme #mutemetkafası

**UTM:** `...&utm_content=reels-m4`

**Kapak karesi:** `shorts-3-v2.mp4`, sahne "serit", vuruş **b8**, **~36,5 sn** (kare `cikti/bolum3-v2/kareler/k01095.jpg`): üç adım tek şeritte, %9,49 → %2,32 → "3. ADIM Ocak zammı (en az) %7,44". M4 bölüm 3'ün başından kesildiği için yeni kesimde de yaklaşık aynı saniye.
- Yedek kare: sahne "formul", vuruş b7, ~27,5 sn (üstü çizili "2,32 + 5 = 7,32", "= %7,44").

**Kapak metni:**
- Üst: 3. ADIM
- Ana: **Ocak zammı EN AZ %7,44**
- Alt: Neden 7,32 değil?

**Sabitlenecek yorum:**
```
Kısa özet: Memur ve memur emeklisi için ocak zammı şimdilik en az %7,44 (kasım verisi). SSK/Bağ-Kur emeklisi için en az %9,49. İkisi de aralık verisiyle kesinleşecek. Hesaplayıcı profildeki bağlantıda.
```

---

### M5 · Aralık %1 gelirse? %7,44 tavan değil, taban

**Önerilen video kancası (yeni, ilk 3 sn, Mert/Onur onayına):** Bölüm 3'ün b1 vuruşu ("Ocak zammın en az yüzde 7,44.") yeniden kullanılabilir, ardından "Aralık gelince ne olur?" Ekranda damga **EN AZ / KESİN DEĞİL**.

**İlk satır kancası:** Ocak zammın en az %7,44. Aralık gelince ne olur?

**Açıklama:**

```
Ocak zammın en az %7,44. Aralık gelince ne olur?

Bu rakamlar 3 Aralık 2026'da açıklanan kasım verisine göre alt sınırdır, kesin değildir. Aralık enflasyonu açıklandığında (Ocak'ın ilk iş günü) zam oranı değişecek.

Ocak zammı serisi, bölüm [BÖLÜM]: son adım.

Hayali bir örnek, tahmin değil: aralık %1,00 gelirse memur ve memur emeklisinin zammı %8,51 olur. SSK/Bağ-Kur emeklisinde aynı örnek %10,58 eder.

Yani %7,44 tavan değil, taban. Aralık eklenince bu sayı büyüyecek. Kesin rakam aralık verisi açıklanınca belli olacak.

Aralık için kendi tahminini gir, zammını gör: Ocak 2027 Zam Hesaplayıcı profildeki bağlantıda.

Sence aralık kaç gelir? Rakamını yorumlara yaz, açıklanınca birlikte bakalım.
```

**Hashtag:** #ocakzammı #memurzammı #aralıkenflasyonu #memuremeklisi #mutemetkafası

**UTM:** `...&utm_content=reels-m5`

**Kapak karesi:** `shorts-3-v2.mp4`, sahne "taban", vuruş **b12**, **~50,0 sn** (kare `cikti/bolum3-v2/kareler/k01500.jpg`): üstü çizili "Tavan", altı çizili büyük %7,44 ve "TABAN" rozeti. Yeni kesimde zaman = 50,0 − 37,5 + yeni kanca süresi (~4 sn) ≈ **16–17 sn**.
- **%8,51 karesi (b11, ~44 sn) kapak yapılmaz.**

**Kapak metni:**
- Üst: EN AZ · KESİN DEĞİL
- Ana: **%7,44 tavan değil, taban**
- Alt: Aralık gelince ne olur?

**Sabitlenecek yorum:**
```
Hatırlatma: %8,51 ve %10,58 yalnızca aralık %1,00 örneği, tahmin değil. Bugün elimizdeki alt sınır memur için %7,44, SSK/Bağ-Kur için %9,49. Aralık verisi gelince bu yorumu güncelleyeceğiz.
```

---

### Aralık verisi geldiği gün, bütün Reels ve karusellerde sabit yoruma eklenecek kalıp

(Rakamlar o gün TÜİK açıklamasından ve sitedeki güncel haberden alınır; şimdiden doldurulmaz.)
```
GÜNCELLEME: Aralık enflasyonu %[X] olarak açıklandı. Ocak zammı kesinleşti: memur ve memur emeklisi %[Y], SSK/Bağ-Kur emeklisi %[Z]. Bu videodaki rakamlar kasım verisine göreydi. Güncel hesap profildeki bağlantıda.
```

---

## 3. YouTube Shorts başlık ve açıklamaları

### Mert'in (is2-shorts.md / JSON) önerilerinin kontrolü

| Konu | Durum | Öneri |
|---|---|---|
| Başlık 1 "Enflasyon toplanmaz, çarpılır: %9,49 nereden çıktı?" | Rakam doğru, kısa | Korunur (M1) |
| Başlık 2 "9,49 eksi 7 neden 2,49 değil? Enflasyon farkı" | Rakam doğru | Korunur (M2) |
| Başlık 3 "Ocak zammı en az %7,44: neden 7,32 değil?" | "en az" var, doğru | Korunur (M4) |
| M3 ve M5 için başlık | Yok | Aşağıda yeni |
| Açıklamalarda "Serinin son bölümü" (3. bölüm) | 4'lü/5'li seride yanlış olur; son bölüm M5 | Kaldırıldı, "bölüm N/T" kullanıldı |
| Açıklamalarda `[uzun video bağlantısı]` | Uzun video yayımlanmadan Shorts çıkarsa boş kalır; ayrıca Shorts açıklamasında bağlantı tıklanmaz (kontrol edilmeli) | "İlgili video" alanına uzun video bağlanır; açıklamada satır, uzun video yayındaysa kalır |
| Formül | Mert'in açıklamalarında formül yok, sorun yok. Senaryodaki "1,0949 ÷ 1,07" satırı videoda zaten 1,09485'e düzeltilmiş | Açıklamaya formül yazılacaksa yalnız 1,09485 |
| UTM | Yok | Aşağıda eklendi (`utm_source=youtube&utm_medium=shorts`) |
| Uyarı | İlk satırda, doğru | Korunur |

### Başlıklar (seri numarası başlık sonunda, isteğe bağlı)

| Modül | Başlık | 4'lü seri eki | 5'li seri eki |
|---|---|---|---|
| M1 | Enflasyon toplanmaz, çarpılır: %9,49 nereden çıktı? | (1/4) | (1/5) |
| M2 | 9,49 eksi 7 neden 2,49 değil? Enflasyon farkı | (2/4) | (2/5) |
| M3 | Temmuzda %7 aldın: neden %2,32 daha gerekiyor? | (2/4 içinde, ayrı başlık yok) | (3/5) |
| M4 | Ocak zammı en az %7,44: neden 7,32 değil? | (3/4) | (4/5) |
| M5 | Ocak zammı: %7,44 tavan değil, taban | (4/4) | (5/5) |

Başlıkların hepsi 60 karakterin altında; numara eki dahil de öyle.

### Açıklamalar

Bütün açıklamalarda ortak baş ve son:

```
Bu rakamlar 3 Aralık 2026'da açıklanan kasım verisine göre alt sınırdır, kesin değildir. Aralık enflasyonu açıklandığında (Ocak'ın ilk iş günü) zam oranı değişecek.

[MODÜL METNİ]

Kendi senaryonu hesapla: mutemetkafasi.netlify.app/maas-ve-butce/ocak-2027-zam-hesaplayici?utm_source=youtube&utm_medium=shorts&utm_campaign=ocak-zammi-2027&utm_content=shorts-m[N]
Tamamı uzun videoda (ilgili video bağlantısında).

#ocakzammı #memurzammı #[modüle özel]
```

| Modül | Modül metni | 3. hashtag |
|---|---|---|
| M1 | Aylık enflasyon neden toplanmaz? Ocak zammı serisi, bölüm [BÖLÜM]. Temmuz–Kasım enflasyonu %9,49; aralık eklenince büyüyecek. | #enflasyon |
| M2 | Enflasyon farkı nasıl hesaplanır? Ocak zammı serisi, bölüm [BÖLÜM]. Temmuzda %7 zam, fiyatlarda %9,49 artış: fark çıkarılarak değil bölünerek bulunur, şimdilik %2,32. Ayrıntı: mutemetkafasi.netlify.app/blog/enflasyon-farki-nedir | #enflasyonfarkı |
| M3 | Enflasyon farkında neden bölüyoruz? Ocak zammı serisi, bölüm [BÖLÜM]. %7'yi zaten aldın; fiyatlara yetişmek için üstüne şimdilik %2,32 daha gerekiyor. | #enflasyonfarkı |
| M4 | Memur ocak zammı nasıl hesaplanır? Ocak zammı serisi, bölüm [BÖLÜM]. Enflasyon farkı %2,32 ile toplu sözleşmedeki %5 çarpılarak birleşir: memur ve memur emeklisi için şimdilik en az %7,44. SSK ve Bağ-Kur emeklisinde hesap farklıdır: zam doğrudan 6 aylık enflasyon kadar, şimdilik en az %9,49. | #memuremeklisi |
| M5 | Aralık gelince ocak zammı ne olur? Ocak zammı serisi, bölüm [BÖLÜM]. Hayali örnek, tahmin değil: aralık %1,00 gelirse memur zammı %8,51, SSK/Bağ-Kur zammı %10,58. %7,44 tavan değil, taban. | #aralıkenflasyonu |

4'lü seride 2/4'ün açıklaması: M2 metni + "Neden bölüyoruz? Çünkü %7'yi zaten aldın; fiyatlara yetişmek için üstüne %2,32 daha gerekiyor."

---

## 4. Tek yayın takvimi (tarihler patron tarafından onaylandı, 6 Aralık 2026)

**Tarihler öneridir; patron onaylar, paylaşımı patron yapar.** Saatler hesap istatistiğine değil genel alışkanlık varsayımına dayanıyor (iş çıkışı akşam, hafta sonu sabah); hesap istatistikleri açılınca güncellenmeli. Karusel tarihleri `is2-instagram-kart-plani.md` Bölüm 6'daki önerimle aynı tutuldu.

**Ön koşullar (biri eksikse takvim kayar):**
1. Patron onayı (her gönderi için ayrı).
2. Shorts ses modeli lisans kararı (`is5-q1-oncelikler.md`: "ses lisansı kararına kadar yayın hazırlığı yok").
3. Instagram ve YouTube hesapları açık, profil bağlantısı UTM'li adrese ayarlı.
4. Ölçüm (GoatCounter, pazarlama planı S1) açık; yoksa UTM'ler boşa gider.
5. Aralık enflasyonu açıklanma gününün teyidi (beklenen 4 Ocak 2027 Pazartesi; Emre'de).
6. Uzun videonun (Kasım sürümü) hazır olması; değilse Shorts'lar yine çıkar, "İlgili video" bağlantısı sonradan eklenir.

### Hafta 1 · 14–20 Aralık: temel (karuseller + serinin başı + uzun video)

| Tarih | Saat | Ne | Platform | Not |
|---|---|---|---|---|
| Sal 15 Ara | 20:30 | **G1 karusel** (7 kart): "Aralık kaç gelirse ocak zammın ne olur?" | Instagram | Aynı akşam hikâyede kapak kartı |
| Çar 16 Ara | 19:00 | **Bölüm 1 · M1** "Toplanmaz, çarpılır" | Reels + Shorts | Hikâyede paylaş, bağlantı çıkartması `reels-m1` |
| Per 17 Ara | 20:30 | **G2 karusel** (8 kart): "Aynı enflasyon, iki farklı zam" | Instagram | |
| Cum 18 Ara | 19:00 | **Bölüm 2 · M2** (4'lü seride M2+M3) | Reels + Shorts | |
| Cmt 19 Ara | 11:00 | **Uzun video, Kasım sürümü** "Ocak zammı rehberi" (~9 dk) | YouTube | Instagram hikâyede duyuru. Yayından sonra yayındaki Shorts'lara "İlgili video" eklenir |
| Paz 20 Ara | 11:00 | **G3 karusel** (8 kart): "Ocak zammını kendin hesapla" | Instagram | Takvim kartında "Aralık sonu" satırı var; 31 Aralık'tan sonra yeniden paylaşılmaz |

### Hafta 2 · 21–27 Aralık: serinin geri kalanı

| Tarih | Saat | 4'lü seri | 5'li seri | Platform |
|---|---|---|---|---|
| Pzt 21 Ara | 19:00 | Bölüm 3/4 · M4 | Bölüm 3/5 · M3 | Reels + Shorts |
| Çar 23 Ara | 19:00 | Bölüm 4/4 · M5 | Bölüm 4/5 · M4 | Reels + Shorts |
| Cum 25 Ara | 19:00 | (boş; istenirse G1 hikâyede yeniden) | Bölüm 5/5 · M5 | Reels + Shorts |
| Paz 27 Ara | 11:00 | Hikâye: seri özeti (5 kapak yan yana) + soru çıkartması "Aralık kaç gelir?" | aynı | Instagram hikâye |

Ara günler (Sal 22, Per 24, Cmt 26) bilerek boş: yorumlara cevap ve hikâyede yeniden paylaşım için.

### Hafta 3 · 28 Aralık – 3 Ocak: bekleme

| Tarih | Ne | Not |
|---|---|---|
| Sal 29 Ara, 20:30 | Hikâye hatırlatma: "Aralık enflasyonu Ocak'ın ilk iş günü bekleniyor. G3'ü kaydettiysen 2. adıma kendi rakamını koymaya hazır ol." | Yeni gönderi yok |
| 31 Ara – 3 Oca | Yeni paylaşım yok | Yılbaşı; G3 bu tarihten sonra yeniden paylaşılmaz |
| Paz 3 Oca, akşam | Hikâye: "Aralık verisi ilk iş gününde bekleniyor" | Tarih teyidine göre; gün yazılmaz |
| Ön hazırlık (Hafta 3 içinde) | "Kesinleşti" karuselinin ve kapak kartının **boş şablonu** (rakam yerleri boş) | Elif + Kerem; rakamsız hazırlanır, onay sonrası doldurulur |

### Ocak'ın ilk iş günü (beklenen Pzt 4 Oca): aralık verisi

| Ne zaman | Ne | Kim |
|---|---|---|
| Açıklamadan sonra | Rakamların siteye işlenmesi (`GUNCELLEME-OCAK-2027.md` listesi) | Emre |
| Aynı gün | 3 karusel + bütün Reels'e "GÜNCELLEME" sabit yorumu (kalıp Bölüm 2 sonunda) | Patron (metin hazır: Elif) |
| Aynı gün | Bütün Shorts ve uzun video (Kasım sürümü) açıklamasının ilk satırına güncelleme notu | Patron (metin: Mert, Ayşe) |
| Aynı gün, akşam | **"Kesinleşti" karuseli** + hikâye; hedef sayfa yine hesaplayıcı (`utm_content=kesinlesti`) | Elif + Kerem, patron onayıyla |

### Ocak'ın ilk haftası (5–8 Ocak): kesin veriyle yeni sürüm

| Tarih (öneri) | Ne | Not |
|---|---|---|
| Per 7 Oca (hedef: açıklamadan sonraki 3 iş günü) | **Uzun video, Ocak sürümü (kesin veri)** | Ayşe; yeni başlık "en az" yerine kesin oran. Kasım sürümü için öneri: liste dışı yapılıp açıklamasına yeni sürümün bağlantısı konur (karar patronun) |
| Ocak sürümü yayınlanınca | Shorts'ların "İlgili video" bağlantısı yeni sürüme çevrilir | Patron |
| İsteğe bağlı | Tek bir "kesinleşti" Reels/Shorts (≤45 sn, aralık oranı + iki zam) | Mert; ayrı onay |
| Kasım verili Reels ve karuseller | Güncelleme yorumuyla kalır ya da arşivlenir; **bu kartlarla yeni paylaşım yapılmaz** | Karar patronun |

Sonraki aşama (bu takvimin dışında, pazarlama planı Bölüm 3): katsayı genelgesi sonrası "yeni maaşını kalem kalem gör" ve maaş günü civarı "bordronda ne değişti?" içerikleri.

### Bir bakışta sıra

```
15 Ara G1 → 16 M1 → 17 G2 → 18 M2 → 19 Uzun video (Kasım) → 20 G3
→ 21 / 23 (/ 25) serinin kalanı → 27 hikâye özeti → 29 hatırlatma
→ Ocak'ın ilk iş günü: güncelleme yorumları + "kesinleşti" karuseli
→ ~7 Oca: Uzun video (Ocak, kesin veri)
```

---

## 5. Kapak kareleri: özet (PNG üretilmedi)

Videolar yeniden kesileceği için kapak PNG'si **üretilmedi**. Mevcut v2 dosyaları 4/5 bölüm düzenini, yeni seri rozetini ve yeni teaser'ları içermiyor; bunlardan kapak çıkarmak yanlış numaralı kapak demek. Yeni kesim gelince aşağıdaki anlar kullanılır:

| Modül | Kaynak dosya (v2) | Sahne / vuruş | v2'deki an | Yeni kesimde tahmini an | Kapak metni (ana satır) |
|---|---|---|---|---|---|
| M1 | shorts-1-v2.mp4 | aylar / b17 | ~35,0 sn | aynı (~35,0 sn) | Toplanmaz, çarpılır |
| M2 | shorts-2-v2.mp4 | formul / b8 | ~30,5 sn | aynı ya da kesilen süre kadar önce | 9,49 − 7 = 2,49 mi? |
| M3 | shorts-2-v2.mp4 | yetis / b10 | ~41,5 sn | ~13 sn (yeni kancaya bağlı) | %7'nin üstüne %2,32 |
| M4 | shorts-3-v2.mp4 | serit / b8 | ~36,5 sn | aynı (~36,5 sn) | Ocak zammı EN AZ %7,44 |
| M5 | shorts-3-v2.mp4 | taban / b12 | ~50,0 sn | ~16–17 sn (yeni kancaya bağlı) | %7,44 tavan değil, taban |

Kesin an, yeni dosyalarda ilgili vuruşun **son yarısı** (animasyon oturmuş, altyazı kısa) olmalı. Kapak PNG'leri patronun onayından sonra paylaşım klasörüne konur; `public/` altına konmaz.
