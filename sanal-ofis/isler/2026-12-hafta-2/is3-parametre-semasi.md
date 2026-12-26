# MutemetV2 dönem parametre tablosu: veri şeması (taslak)

Hazırlayan: Zeynep Arslan (mutemetv2-gelistirici) · Tarih: 5 Aralık 2026 · Dayanak: `is3-yol-haritasi.md` (M1 madde 1–3, ilke 1–5 ve 8), `is3-ozellik-listesi.md` (madde 1–2)
Durum: **TASLAK, patron onayı bekliyor.** Dil ve platformdan bağımsızdır: tablo bir veritabanı tablosu, bir JSON/CSV dosyası ya da bir Excel sayfası olarak uygulanabilir. Örnekler JSON'dur yalnızca okunurluk için.

---

## 1. Temel kararlar

1. **Tek tablo, tek kaynak.** Bütün dönem parametreleri bu tabloda durur; kodda sayı olarak parametre bulunmaz (ilke 4).
2. **Her satır bir parametrenin bir yürürlük aralığıdır.** Değer değişince eski satır değiştirilmez; yeni tarihli yeni satır eklenir.
3. **Yürürlük bitişi zorunludur, açık uçlu satır yoktur.** Açık uçlu bir 2026 satırı, 2027 rakamı girilmediğinde Ocak 2027'yi de kapsar ve "sessiz geri düşüş"ü tablo düzeyinde yeniden üretir. Bu yüzden her satır en geç yayımlanan dönemin sonunda biter (ör. katsayılar için 30 Haziran / 31 Aralık, yıllık parametreler için 31 Aralık).
4. **Satırlar silinmez.** Hatalı satır "iptal" durumuna alınır, gerekçesi yazılır, yerine düzeltilmiş yeni satır girilir. Böylece geçmişte hangi değerle hesap yapıldığı her zaman bulunur.
5. **Tutarlar ve oranlar metin olarak ondalık saklanır** (`"1.575512"`, `"33030.00"`). Kayan nokta tipinde saklanmaz; okuyan taraf ondalık tipe ya da kuruş cinsinden tam sayıya çevirir (ilke 8).

---

## 2. Parametre grupları

| Grup kodu | İçerik | Değer türü | Tipik yürürlük | Örnek parametre kodları |
|---|---|---|---|---|
| `KATSAYI` | Memur aylık, taban aylık ve yan ödeme katsayıları | Skaler (katsayı) | 6 aylık | `AYLIK_KATSAYI`, `TABAN_KATSAYI`, `YAN_ODEME_KATSAYI` |
| `GOSTERGE` | 657 md. 43 gösterge tablosu, taban aylık göstergesi (1000), kıdem göstergesi (yıl başına 20) ve üst sınırı (25 yıl), aile yardımı göstergeleri (657 md. 202) | Skaler ya da anahtar–değer tablosu | Mevzuat değişene kadar, yine de bitiş tarihli | `GOSTERGE_TABLOSU`, `TABAN_GOSTERGE`, `KIDEM_GOSTERGE_YIL`, `KIDEM_UST_YIL`, `AILE_ES`, `AILE_COCUK_0_6`, `AILE_COCUK_6_UST`, `AILE_ENGELLI_0_6`, `AILE_ENGELLI_6_UST` |
| `GELIR_VERGISI` | Gelir vergisi tarifesi (dilim üst sınırları ve oranları) | Kademeli tablo | Takvim yılı | `GV_TARIFE_UCRET` |
| `DAMGA_VERGISI` | Maaş bordrosuna uygulanan damga vergisi oranı | Skaler (oran) | Takvim yılı ya da değişene kadar | `DV_ORAN_MAAS` |
| `ASGARI_UCRET` | Asgari ücret brüt tutarı; istisna matrahının hesabında kullanılan işçi SGK ve işsizlik payları | Skaler (TL / oran) | Takvim yılı (yıl içi değişirse ayrı satır) | `ASGARI_BRUT`, `ASGARI_SGK_ISCI`, `ASGARI_ISSIZLIK_ISCI` |
| `SGK` | Kişi ve kurum prim oranları, statüye göre (5510, 5434) | Skaler (oran), statü kapsamlı | Değişene kadar, bitiş tarihli | `EMEKLILIK_KISI`, `GSS_KISI`, (kurum payları gerekirse) |
| `TAVAN` | Prim tavanı/tabanı, ödeme üst sınırları (yolluk, iç denetçi vb. için M2'de) | Skaler (TL) | Döneme göre | `SGK_TAVAN`, … |
| `ODENEK` | ÖHT, ek ödeme ve benzeri ödeneklerin oranları ve bağlı oldukları baz tutar (ör. en yüksek devlet memuru aylığı) | Skaler ya da unvan/sınıf tablosu | 6 aylık | Kod adları dayanak teyit edildikten sonra verilecek (**kontrol edilmeli**) |
| `YOLLUK` (M2) | Gündelik tutarları ve diğer yolluk tutarları | Tablo (unvan/derece → tutar) | Bütçe yılı | **Patrondan alınacak** |
| `YUVARLAMA` | Yuvarlama kuralları (bkz. bölüm 6) | Kural kaydı | Değişene kadar, bitiş tarihli | `YUVARLAMA_KALEM`, `YUVARLAMA_VERGI` |

Not: Gösterge tablosu ve kıdem kuralları sık değişmese de tabloda tutulur; çünkü kodda gömülü kalırlarsa değişiklik günü kod değişikliği gerekir (taşınmayacaklar notu, madde 4).

---

## 3. Bir parametre satırının alanları

| Alan | Zorunlu | Tür | Açıklama |
|---|---|---|---|
| `id` | Evet | Metin | Kalıcı, tekil satır kimliği (ör. `KATSAYI.AYLIK_KATSAYI.2026-07`). Formül dökümünde bu gösterilir. |
| `grup` | Evet | Metin (listeden) | Bölüm 2'deki grup kodu. |
| `kod` | Evet | Metin (listeden) | Parametrenin makine adı (ör. `AYLIK_KATSAYI`). |
| `ad` | Evet | Metin | İnsan okunur ad ("Memur aylık katsayısı"). |
| `kapsam` | Evet | Metin | Kime uygulandığı: `TUMU`, `5510`, `5434`, ileride unvan/sınıf. Seçimde anahtarın parçasıdır. |
| `deger_turu` | Evet | `skaler` / `tablo` / `kademeli` / `kural` | Değerin biçimi. |
| `deger` | Evet | Ondalık metin ya da yapı | Skalerde `"1.575512"`; kademelide `[{ "ust_sinir": "190000.00", "oran": "0.15" }, …, { "ust_sinir": null, "oran": "0.40" }]` (son dilimde `null` = sınırsız); tabloda anahtar–değer listesi. |
| `birim` | Evet | Metin (listeden) | `katsayi`, `oran` (0–1 arası ondalık, yüzde değil), `TL`, `gosterge`, `gun`, `yil`. |
| `gecerlilik_baslangic` | Evet | Tarih (YYYY-AA-GG) | Dahil. |
| `gecerlilik_bitis` | Evet | Tarih (YYYY-AA-GG) | Dahil. Boş bırakılamaz (karar 3). |
| `kaynak_belge` | Evet | Metin | Genelge/tebliğ/kanun adı ve maddesi (ör. "2026 Yılı Temmuz–Aralık Mali ve Sosyal Haklar Genelgesi, madde …"). |
| `kaynak_tarihi` | Evet | Tarih | Belgenin tarihi; Resmî Gazete'de ise yayım tarihi. |
| `kaynak_rg_sayisi` | Hayır | Metin | Resmî Gazete sayısı (varsa). |
| `kaynak_baglanti` | Hayır | Metin | Belgenin resmî adresi ya da arşivdeki dosya adı. |
| `giren` | Evet | Metin | Satırı giren kişi. |
| `giris_zamani` | Evet | Tarih-saat | |
| `kontrol_eden` | Evet (onay için) | Metin | `giren`den farklı olmak zorunda (dört göz). |
| `kontrol_zamani` | Evet (onay için) | Tarih-saat | |
| `durum` | Evet | `taslak` / `kontrol_edildi` / `iptal` | Hesap motoru yalnızca `kontrol_edildi` satırları kullanır. Test ortamında `taslak` satırlara bilinçli bir ayarla izin verilebilir; o hesapların çıktısı "TASLAK PARAMETRE" damgası taşır. |
| `iptal_gerekcesi` | İptalde evet | Metin | |
| `yerine_gecen_id` | Hayır | Metin | İptal edilen satırın yerine giren satır. |
| `not` | Hayır | Metin | Serbest açıklama, "kontrol edilmeli" notları. |

### Doğrulama kuralları (kayıt anında)
1. `gecerlilik_bitis >= gecerlilik_baslangic`.
2. Aynı `grup + kod + kapsam` için `iptal` olmayan iki satırın tarih aralığı kesişemez.
3. `birim = oran` ise değer 0 ile 1 arasında; `TL` ve `katsayi` pozitif.
4. Kademeli değerde üst sınırlar kesin artan, yalnızca son dilim `null`.
5. `kaynak_belge`, `kaynak_tarihi`, `giren` boş olamaz; `kontrol_edildi` için `kontrol_eden` dolu ve `giren`den farklı.
6. Değer metni ondalık sayıya çevrilebilmeli; binlik ayırıcı yok, ondalık ayırıcı nokta.

---

## 4. Dönem seçimi ve "parametre bulunamadı" kuralı

**Seçim tarihi:** Parametre, bordronun **ait olduğu dönemin** tarihine göre seçilir; hesabın yapıldığı gün ya da "en güncel" satır kullanılmaz (ilke 2). Aylık bordroda seçim tarihi ilgili ayın 1'idir. Kıst maaşta her gün dilimi kendi tarihine göre seçilir; ay içinde bir parametre değişiyorsa hesap iki parçaya bölünür ya da (kural netleşene kadar) "ay içi parametre değişimi" hatası verilir. Kıst ve ay içi değişim kuralı **kontrol edilmeli**.

**Seçim sonucu üç durumdan biridir:**

| Durum | Davranış |
|---|---|
| Tam olarak 1 geçerli (`kontrol_edildi`) satır | Kullanılır; satırın `id`'si formül dökümüne yazılır. |
| 0 satır | Hesap **durur**. Hata: `PARAMETRE_EKSIK` + grup, kod, kapsam, istenen tarih. Önceki dönemin değeri, varsayılan değer ya da sıfır **kullanılmaz**. Kısmi sonuç üretilmez. |
| 2 ya da daha çok satır | Hesap **durur**. Hata: `PARAMETRE_CAKISMASI` + çakışan satırların `id`'leri. (Kayıt doğrulaması bunu engellemeli; bu ikinci emniyet kilididir.) |
| Satır var ama `taslak` | Hesap durur. Hata: `PARAMETRE_ONAYSIZ` + satır `id`'si (test ayarı açık değilse). |

Hata mesajı mutemetin anlayacağı dilde olmalı, örnek: "Ocak 2027 için *Memur aylık katsayısı* girilmemiş. Bordro hesaplanmadı. Parametre tablosuna 2027-01-01 başlangıçlı satır girilmeli."

Toplu hesapta (ör. tüm personel) eksik parametre bir kişide değil dönemde olduğundan, hesap başlamadan önce o dönemde gereken bütün parametreler tek seferde denetlenir ve eksiklerin tamamı bir liste olarak gösterilir.

---

## 5. Gerekli parametre listesi

Her hesap türü (memur aylık bordrosu, kıst, yolluk, iç denetçi, tabip) kullandığı `grup + kod` listesini açıkça bildirir. Bölüm 4'teki ön denetim bu listeye bakar. Böylece "2027 için hangi satırlar eksik?" sorusu tek sorguyla cevaplanır ve Can'ın test senaryolarındaki "Kullanılan parametre(ler)" sütunu bu kodlarla yazılabilir.

---

## 6. Yuvarlama kuralı nerede tanımlanır

- Yuvarlama kuralları **parametre tablosunda, `YUVARLAMA` grubunda** satır olarak tanımlanır; böylece kural değişirse ya da yanlış çıkarsa tarihli olarak değiştirilir ve geçmiş hesaplar eski kuralla yeniden üretilebilir.
- Kural kaydının değeri: `{ "hedef": "kalem" | "ara_toplam" | "vergi" | "net", "hassasiyet": "0.01", "yontem": "yarim_yukari" | "asagi" | "bankaci" }`.
- Hesap motorunda yuvarlama **tek bir fonksiyon** üzerinden yapılır; bu fonksiyon kuralı tablodan alır. Başka hiçbir yerde doğrudan yuvarlama yapılmaz (sitede iki farklı `r2` olması bu yüzden taşınmayacaklar arasında).
- Ara hesaplar (ör. vergi dilimi hesabı) yuvarlanmadan ondalık tipte taşınır; yuvarlama yalnızca kuralda tanımlı noktalarda uygulanır.
- **Kontrol edilmeli:** Yuvarlamanın kalem bazında mı (sitedeki `memur.ts` her kalemi kuruşa yuvarlıyor) yoksa toplamda mı yapılacağı, yöntemin (yarım yukarı mı, aşağı mı) ve asgari ücret istisna matrahının yuvarlanıp yuvarlanmadığı mevzuata ve fiilî bordro uygulamasına göre teyit edilmeli. Teyide kadar örnek kural "kalem bazında, 0,01, yarım yukarı" olarak taslak girilir.

---

## 7. JSON örneği (2026, `src/data/memur.ts` değerleri)

Değerler `memur.ts`'den değiştirilmeden alınmıştır. Kaynakları henüz genelge/tebliğle teyit edilmediği için `kaynak_belge` alanına "teyit: Can'ın denetimi" yazıldı ve satırlar `taslak` durumunda. `giren`/`kontrol_eden` rol adlarıdır, gerçek kişi verisi değildir. Vergi ve asgari ücret satırlarının yürürlük aralığı `memur.ts`'deki `VERGI.yil = 2026`'dan çıkarılmıştır (yıl içi değişiklik olup olmadığı **kontrol edilmeli**).

```json
[
  {
    "id": "KATSAYI.AYLIK_KATSAYI.TUMU.2026-07-01",
    "grup": "KATSAYI",
    "kod": "AYLIK_KATSAYI",
    "ad": "Memur aylık katsayısı",
    "kapsam": "TUMU",
    "deger_turu": "skaler",
    "deger": "1.575512",
    "birim": "katsayi",
    "gecerlilik_baslangic": "2026-07-01",
    "gecerlilik_bitis": "2026-12-31",
    "kaynak_belge": "teyit: Can'ın denetimi (memur.ts notu: Hazine ve Maliye Bakanlığı mali ve sosyal haklar genelgeleri, 2026)",
    "kaynak_tarihi": null,
    "kaynak_rg_sayisi": null,
    "giren": "mutemetv2-gelistirici",
    "giris_zamani": "2026-12-05T00:00:00+03:00",
    "kontrol_eden": null,
    "kontrol_zamani": null,
    "durum": "taslak",
    "not": "Değer src/data/memur.ts DONEMLER[1]'den alındı."
  },
  {
    "id": "GELIR_VERGISI.GV_TARIFE_UCRET.TUMU.2026-01-01",
    "grup": "GELIR_VERGISI",
    "kod": "GV_TARIFE_UCRET",
    "ad": "Ücret gelirleri gelir vergisi tarifesi",
    "kapsam": "TUMU",
    "deger_turu": "kademeli",
    "deger": [
      { "ust_sinir": "190000.00", "oran": "0.15" },
      { "ust_sinir": "400000.00", "oran": "0.20" },
      { "ust_sinir": "1500000.00", "oran": "0.27" },
      { "ust_sinir": "5300000.00", "oran": "0.35" },
      { "ust_sinir": null, "oran": "0.40" }
    ],
    "birim": "oran",
    "gecerlilik_baslangic": "2026-01-01",
    "gecerlilik_bitis": "2026-12-31",
    "kaynak_belge": "teyit: Can'ın denetimi",
    "kaynak_tarihi": null,
    "kaynak_rg_sayisi": null,
    "giren": "mutemetv2-gelistirici",
    "giris_zamani": "2026-12-05T00:00:00+03:00",
    "kontrol_eden": null,
    "kontrol_zamani": null,
    "durum": "taslak",
    "not": "Değer src/data/memur.ts VERGI.dilim'den alındı. Son dilim üst sınırı Infinity yerine null."
  },
  {
    "id": "ASGARI_UCRET.ASGARI_BRUT.TUMU.2026-01-01",
    "grup": "ASGARI_UCRET",
    "kod": "ASGARI_BRUT",
    "ad": "Asgari ücret (aylık brüt)",
    "kapsam": "TUMU",
    "deger_turu": "skaler",
    "deger": "33030.00",
    "birim": "TL",
    "gecerlilik_baslangic": "2026-01-01",
    "gecerlilik_bitis": "2026-12-31",
    "kaynak_belge": "teyit: Can'ın denetimi",
    "kaynak_tarihi": null,
    "kaynak_rg_sayisi": null,
    "giren": "mutemetv2-gelistirici",
    "giris_zamani": "2026-12-05T00:00:00+03:00",
    "kontrol_eden": null,
    "kontrol_zamani": null,
    "durum": "taslak",
    "not": "Değer src/data/memur.ts VERGI.asgariBrut'tan alındı. Gelir ve damga vergisi istisnasının hesabında kullanılır."
  },
  {
    "id": "SGK.EMEKLILIK_KISI.5510.2026-01-01",
    "grup": "SGK",
    "kod": "EMEKLILIK_KISI",
    "ad": "Emeklilik primi kişi payı (5510)",
    "kapsam": "5510",
    "deger_turu": "skaler",
    "deger": "0.09",
    "birim": "oran",
    "gecerlilik_baslangic": "2026-01-01",
    "gecerlilik_bitis": "2026-12-31",
    "kaynak_belge": "teyit: Can'ın denetimi",
    "kaynak_tarihi": null,
    "kaynak_rg_sayisi": null,
    "giren": "mutemetv2-gelistirici",
    "giris_zamani": "2026-12-05T00:00:00+03:00",
    "kontrol_eden": null,
    "kontrol_zamani": null,
    "durum": "taslak",
    "not": "Değer src/data/memur.ts PRIM['5510'].emeklilik'ten alındı. memur.ts'de tarih yok; yürürlük aralığı 2026 yılı olarak varsayıldı, kontrol edilmeli."
  }
]
```

Bu örnekte `kaynak_tarihi` boş ve `durum` `taslak` olduğu için, bölüm 3'teki kurallara göre bu satırlar `kontrol_edildi` yapılamaz ve hesap motoru bunlarla (test ayarı açık değilse) bordro hesaplamaz. Bu bilinçli: Can'ın teyidiyle kaynak belge, tarih ve kontrol eden doldurulunca kullanılabilir hale gelir.

---

## 8. Açık noktalar
- Kıst maaşta ve ay içi parametre değişiminde seçim kuralı: **kontrol edilmeli**.
- Yuvarlama noktası ve yöntemi: **kontrol edilmeli** (bölüm 6).
- `ODENEK` grubundaki ÖHT/ek ödeme parametrelerinin yapısı ve dayanağı; `YOLLUK` ve tabip/iç denetçi parametreleri: **patrondan alınacak**.
- Memur bordrosunda SGK prim tavanı uygulanıp uygulanmayacağı: **kontrol edilmeli** (sitede yalnızca işçi hesabında `297270` tavanı var).
- `memur.ts`'deki 5434 emeklilik kişi payı (`0.16`) ve diğer prim oranları: Can'ın teyidinden geçmeli.
