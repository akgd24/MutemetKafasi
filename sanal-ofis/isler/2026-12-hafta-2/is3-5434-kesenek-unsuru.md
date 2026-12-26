# İş 3 — 5434 emekli keseneği matrahı: ek göstergeye bağlı katkı unsuru ("tazminat aylığı", mülga ek md. 70/b)

Hazırlayan: Can Öztürk (mutemetv2-test) · Tarih: 05.12.2026 · Durum: TASLAK (kod değiştirilmedi, patron onayı bekleniyor)

## Özet

Eksik unsur, 5434 sayılı Kanunun **mülga ek 70. maddesinin (b) bendindeki "tazminat aylığı"**. Hesabı şöyle: **en yüksek devlet memuru brüt aylığı (ek gösterge dahil) = 9500 × aylık katsayı**, bu tutar ek gösterge grubuna göre %55 ile %255 arasındaki bir oranla çarpılıyor. Elde edilen tutar memura ödenmiyor, sadece kesenek ve kurum karşılığı matrahına ekleniyor. Bu hesapta taban aylık **yok**. Patronun tahmin ettiği "9500 × katsayı + 8000 × katsayı + taban" formülü kaynaklarla doğrulanmadı. 9500 sayısı zaten 1500 gösterge ile 8000 ek göstergenin toplamı. Temmuz–Aralık 2026 için taban tutar **14.967,36 TL**.

---

## 1. Dayanak

| # | Hüküm | Ne diyor | Durum |
|---|---|---|---|
| 1 | 5434 s. K. **mülga ek md. 70/(b)** (bendin son metni 7417 s. K. md. 2 ile) | "Zam, tazminat ve ödenekler ile benzeri ödemeler toplamına karşılık gelmek üzere" en yüksek devlet memuru brüt aylığının (ek gösterge dahil) ek gösterge grubuna göre belirlenen oranına "tekabül eden miktarı, emeklilik keseneğine ve kurum karşılığına tabi tutulur." | Metin alomaliye.com'daki RG metni kopyasından okundu (aşağıda K1) |
| 2 | 5510 s. K. **md. 106/(8)** | 5434'ün md. 12–19'unu (md. 15 dahil) ve ek md. 67–70'i yürürlükten kaldırıyor. "Mülga" denmesinin sebebi bu. | 5510 konsolide metninden okundu (K4) |
| 3 | 5510 s. K. **geçici md. 4** | Ekim 2008'den önce iştirakçi olanların "kesenek ve karşılıkları ... hakkında 5434 sayılı Kanunun bu Kanunun yürürlüğe girmeden önceki hükümleri uyarınca işlem yapılır". Kurum ayrıca "emekli keseneklerine esas aylıklarının % 12'si oranında ... genel sağlık sigortası primi" ödüyor. Kodun satır 45'teki "GSS kişi payı yok" yorumu da bu hükümle uyumlu. | 5510 metninden okundu (K4) |
| 4 | **7417 s. K. md. 2** (kabul 01.07.2022, RG 05.07.2022/31887) | Ek gösterge grup sınırlarını yeniden belirledi. Oranlar aynı kaldı. Yürürlük tarihi SGK genelgesine göre 15.01.2023. | K1, K2 |
| 5 | **SGK 2023/1 sayılı Genelge** (03.01.2023) | Eski ve yeni tabloları veriyor, formülü "9500 × Katsayı × %oran" diye yazıyor. Örnek hesaplarda taban aylık ayrı satırda: "1000 × Katsayı". Ek 70 tutarı da "Emekli Keseneğine Esas Aylık"ın bir kalemi (F satırı). | K2 (Lexpera metni), K3 (alomaliye özeti) |
| 6 | 22.08.2015 tarihli ve 2015/8057 sayılı BKK (2016–2017 toplu sözleşmesi) | Oranları 15'er puan artırdı (eski: %40/70/130/150/180/200/240). Uygulama Ocak 2016'dan başladı. | 5510 geç. md. 4 dipnotunda atıf var (K4). Oran değişimi K6'dan alındı. |
| 7 | AYM kararı (Ekim 2023 haberi) | 7417 ile ek 70'e eklenen **ikinci fıkrayı** iptal etti. Bu fıkra Cumhurbaşkanına oranları üç katına kadar artırma ve grupları değiştirme yetkisi veriyordu. Birinci fıkradaki oran tablosu iptal edilmedi. | K5 (haber). Karar sayısı ve tarihi **teyit edilemedi**. |

Kapsam: Bu unsur sadece **5434 iştirakçisi** olanlara uygulanıyor, yani 5510 geçici md. 4 kapsamındaki, Ekim 2008 öncesi göreve başlamış memurlara. Kodda bu kişiler `statu === '5434'` ile ayrılıyor. 5510'lu memurlarda bu unsur yok, onlarda ÖHT prime esas kazanca giriyor. Kodun bugünkü hali de bu ayrıma uygun.

## 2. Oran tablosu (15.01.2023'ten itibaren, 2026'da geçerli)

| Ek gösterge (emekliliğe esas) | Oran | 2026/2 tutar (9500 × 1,575512 × oran) |
|---|---|---|
| 8400 ve üstü | %255 | 38.166,78 |
| 7800 (dahil) – 8400 (hariç) | %215 | 32.179,83 |
| 7000 (dahil) – 7800 (hariç) | %195 | 29.186,36 |
| 5400 (dahil) – 7000 (hariç) | %165 | 24.696,15 |
| 3600 (dahil) – 5400 (hariç) | %145 | 21.702,68 |
| 2800 (dahil) – 3600 (hariç) | %85 | 12.722,26 |
| Diğerleri (0 dahil) | %55 | 8.232,05 |

Kaynakların karşılaştırması:

| Kaynak | Bağımsızlık | Sınırlar | Oranlar |
|---|---|---|---|
| K1: 7417 s. K. md. 2 metni (alomaliye'de RG metni kopyası) | Kanun metni | 2800/3600/5400/7000/7800/8400 | 55/85/145/165/195/215/255 |
| K2/K3: SGK 2023/1 Genelgesi (Lexpera + alomaliye) | SGK, uygulayıcı kurum | aynı | aynı |
| K5: Habertürk, 26.10.2023 | Basın, ikincil | aynı | aynı |
| K7: memurlar.net, 17.07.2023 | Basın | **eski sınırlar** (2200/3600/4800/6400/7600/8400). "Diğerleri" için %455 yazmış, bu açık bir yazım hatası. | 85–255 aynı |

K7 güvenilir değil. 15.01.2023'ten sonraki bir tarihte yazılmış olmasına rağmen eski grup sınırlarını kullanıyor. Kanun metni ve SGK genelgesi yeni sınırlarda birleştiği için tabloda onları esas aldım.

**Eski tablo (15.01.2023'e kadar, sadece arşiv için):** 0–2200: %55 · 2200–3600: %85 · 3600–4800: %145 · 4800–6400: %165 · 6400–7600: %195 · 7600–8400: %215 · 8400+: %255 (K2).
**Dikkat:** Ek gösterge 2200 ile 2799 arasında olanlar 2023 öncesinde %85 grubundaydı, şimdi %55 grubunda.

## 3. "En yüksek devlet memuru aylığı" (2026 Temmuz–Aralık)

- Formül: **(1500 gösterge + 8000 ek gösterge) × aylık katsayı = 9500 × aylık katsayı**. Taban aylık, kıdem aylığı ve yan ödeme bu hesaba girmiyor.
  - SGK 2023/1 genelgesi formülü "9500 × Katsayı × %oran" şeklinde veriyor, taban aylığı ayrı bir kalem olarak gösteriyor (K2).
  - memurlar.net'in 2014 tarihli örneğinde taban tutar 731,48 TL. 9500 × 0,076998 (2014/1 katsayısı) = 731,48, yani bu örnek de aynı formülü doğruluyor (K6b).
  - memurlar.net'in 2023 tarihli örneğinde 9500 × 0,433684 = 4.119,998 (K7). Bu kaynak da aynı tabanı kullanıyor.
- Patronun tahmini olan "9500 × katsayı + 8000 × katsayı + 1000 × taban katsayısı" **yanlış**. 9500'ün içinde 8000 ek gösterge zaten var, taban aylık da bu hesaba girmiyor.
- Sayısal değer: 9500 × 1,575512 = **14.967,364 → 14.967,36 TL**. Katsayı memur.ts satır 17'de var, alomaliye'de de aynı değer geçiyor.
- Uyarı: ÖHT, 666 KHK ek ödemesi ve kıdem tazminatı tavanında kullanılan "en yüksek devlet memuru aylığı" tanımları bundan farklı olabilir. Bu yardımcı fonksiyon o hesaplarda yeniden kullanılmamalı.

## 4. Örnek hesaplar (Temmuz–Aralık 2026, aylık katsayı 1,575512, taban katsayısı 25,794915)

Varsayımlar: gösterge 1110 (3/3, `ORNEK`), hizmet 10 yıl, statü 5434. Yan ödeme ve ÖHT kesenek matrahına girmediği için sonucu etkilemiyor. Ek gösterge 3600 bu gösterge için gerçekçi bir kombinasyon değil, sadece karşılaştırma amacıyla aynı gösterge kullanıldı. Kalemler kodla aynı şekilde `r2` ile yuvarlandı. Python ve Node ile ayrı ayrı hesaplandı, sonuçlar aynı.

| Kalem | Ek gös. 0 | Ek gös. 2200 | Ek gös. 3600 |
|---|---:|---:|---:|
| Gösterge aylığı 1110 × 1,575512 | 1.748,82 | 1.748,82 | 1.748,82 |
| Ek gösterge aylığı (EG × 1,575512) | 0,00 | 3.466,13 | 5.671,84 |
| Taban aylık 1000 × 25,794915 | 25.794,92 | 25.794,92 | 25.794,92 |
| Kıdem aylığı 10 × 20 × 1,575512 | 315,10 | 315,10 | 315,10 |
| **Ara toplam (bugünkü kod)** | 27.858,84 | 31.324,97 | 33.530,68 |
| Bugünkü kodla %16 kesenek | 4.457,41 | 5.012,00 | 5.364,91 |
| Oran grubu | Diğer → %55 | Diğer (<2800) → %55 | 3600–5400 → %145 |
| **Katkı unsuru** 14.967,364 × oran | **8.232,05** | **8.232,05** | **21.702,68** |
| **Keseneğe esas aylık** | 36.090,89 | 39.557,02 | 55.233,36 |
| **%16 kişi keseneği** | **5.774,54** | **6.329,12** | **8.837,34** |
| Fark (kod bugün eksik kesiyor) | 1.317,13 | 1.317,12 | 3.472,43 |

Ek test senaryoları (sınır değerler, gösterge 1110 ve 10 yıl ile):

| Ek gös. | Oran | Katkı | Keseneğe esas | %16 |
|---|---|---:|---:|---:|
| 2799 | %55 | 8.232,05 | 40.500,75 | 6.480,12 |
| 2800 | %85 | 12.722,26 | 44.992,53 | 7.198,80 |
| 5400 | %165 | 24.696,15 | 61.062,75 | 9.770,04 |
| 8400 | %255 | 38.166,78 | 79.259,92 | 12.681,59 |

Yan etki: Kesenek arttığı için gelir vergisi matrahı düşüyor. Kişi keseneğinin tamamı GVK md. 63 kapsamında indiriliyor ve kodda satır 135 bunu zaten yapıyor. Sonuç olarak net maaş, kesenek farkının yaklaşık (1 − marjinal GV oranı) katı kadar azalıyor. Katkı unsuru brüte, vergiye tabi tutara ve damga vergisine eklenmemeli, çünkü memura ödenen bir tutar değil.

## 5. Önerilen kod (src/data/memur.ts, UYGULANMADI)

### 5a. Sabit ve yardımcı fonksiyon (`PRIM` tanımının hemen altına)

```ts
// 5434 iştirakçileri için kesenek katkı unsuru ("tazminat aylığı").
// Dayanak: 5434 s. K. mülga ek md. 70/(b), bent metni 7417 s. K. md. 2 ile (RG 05.07.2022/31887),
//   yürürlük 15.01.2023 (SGK 2023/1 Genelgesi, 03.01.2023). 5510 md. 106/8 ile mülga, ancak
//   5510 geçici md. 4 gereği Ekim 2008 öncesi iştirakçilerin kesenek/karşılıklarında uygulanmaya devam eder.
// Oranlar 2015/8057 BKK (2016–2017 toplu sözleşmesi) ile 15'er puan artırılmış hâlidir; 7417 yalnız sınırları değiştirdi.
// Tutar memura ÖDENMEZ; yalnız emekli keseneği ve kurum karşılığı matrahına eklenir (brüte/vergiye/damgaya girmez).
// Tablo azalan alt sınır sırasıyla: [ek gösterge alt sınırı (dahil), oran].
export const EK70_ORAN: [number, number][] = [
  [8400, 2.55], // 8400 ve üstü
  [7800, 2.15], // 7800 (dahil) – 8400 (hariç)
  [7000, 1.95], // 7000 (dahil) – 7800 (hariç)
  [5400, 1.65], // 5400 (dahil) – 7000 (hariç)
  [3600, 1.45], // 3600 (dahil) – 5400 (hariç)
  [2800, 0.85], // 2800 (dahil) – 3600 (hariç)
  [0, 0.55],    // diğerleri
];

/** Ek 70/b için "en yüksek devlet memuru brüt aylığı (ek gösterge dahil)": (1500 + 8000) × aylık katsayı.
 *  Taban aylık dahil DEĞİLDİR (SGK 2023/1 Genelgesi örnekleri). ÖHT/ek ödeme hesabında kullanmayın. */
export const enYuksekMemurAyligiEk70 = (d: Donem) => 9500 * d.aylik;

/** Ek göstergeye bağlı kesenek katkı unsuru (5434 mülga ek 70/b). */
export function ek70Katki(ekGosterge: number, d: Donem): { oran: number; tutar: number; formul: string } {
  const eg = Math.max(0, ekGosterge || 0);
  const oran = EK70_ORAN.find(([alt]) => eg >= alt)![1];
  return {
    oran,
    tutar: r2(enYuksekMemurAyligiEk70(d) * oran),
    formul: `9.500 × ${d.aylik} × %${Math.round(oran * 100)}`,
  };
}
```

Not: `r2` satır 71'de tanımlı. Bu blok `r2` tanımının **altına** konmalı, yani satır 71'den sonra. Ya da `r2` yukarı taşınmalı.

### 5b. `yillik()` içinde, satır 129–131 yerine

```ts
    // 5434: gösterge, ek gösterge, taban, kıdem aylığı + ek 70/b katkı unsuru; yan ödeme ve ÖHT girmez.
    const ek70 = g.statu === '5434' ? ek70Katki(g.ekGosterge, d).tutar : 0;
    const pek = t('aylik') + t('ekgosterge') + t('taban') + t('kidem')
      + (g.statu === '5510' ? t('oht') : 0)
      + ek70;
```

`brut`, `vergiye` ve `dv` satırlarına **dokunulmamalı**. İstenirse `AySonuc` tipine `ek70: number` alanı eklenebilir ve `out.push` içine yazılabilir. Böylece "Bordromu Anlat" ekranı bu tutarı "ödenmez, sadece keseneğe esas" notuyla gösterebilir.

### 5c. Önerilen birim testleri (Zeynep için)

- `ek70Katki(2799, GUNCEL)` → oran 0.55, tutar 8232.05
- `ek70Katki(2800, GUNCEL)` → oran 0.85, tutar 12722.26
- `ek70Katki(3600, GUNCEL).tutar` → 21702.68 · `ek70Katki(8400, GUNCEL).tutar` → 38166.78 · `ek70Katki(0, GUNCEL).tutar` → 8232.05
- `ek70Katki(-5, GUNCEL)` ve `ek70Katki(NaN, GUNCEL)` → "diğerleri" grubu, hata vermemeli
- `yillik({...ORNEK, statu:'5434'})[11].emeklilik` → 6329.12 (ek gösterge 2200, Aralık)
- `yillik({...ORNEK, statu:'5510'})` sonucu değişmemeli (regresyon)
- Ocak–Haziran 2026 dönemi: 9500 × 1,387871 = 13.184,77. %55 ile 7.251,62 olmalı. Hesap elle tekrar kontrol edilmeli.

## 6. Doğrulanamayan veya kontrol edilmesi gereken noktalar

1. **Kanun metni birincil kaynaktan okunamadı.** mevzuat.gov.tr ve resmigazete.gov.tr bağlantı vermedi (bağlantı sıfırlandı / 404). 7417 md. 2 metnini alomaliye.com'daki RG metni kopyasından okudum. Yayın öncesinde RG 05.07.2022/31887 PDF'iyle karşılaştırılmalı.
2. **2023 sonrası değişiklik:** 2024–2026 arasında oranları veya sınırları değiştiren bir kanun bulamadım. Ancak bulamamış olmam değişiklik olmadığı anlamına gelmiyor. mevzuat.gov.tr'deki 5434 ek 70 dipnotlarıyla **kontrol edilmeli**.
3. **AYM iptal kararının** sayısı, tarihi ve yürürlük tarihi **teyit edilemedi**. Kaynak sadece bir haber (K5). Haberin kendi içinde de çelişki var ("iptal" ve "reddetti" birlikte geçiyor).
4. **Hangi ek gösterge?** Ek 70'te esas alınan, kişinin emekliliğe esas ek göstergesi. Ek md. 67/68 ve geçici 220 gereği, daha düşük ek göstergeli bir kadroya atanan kişi en az 6 ay görev şartıyla yüksek ek göstergeyi koruyabiliyor (K2). Bu durumda emekliliğe esas ek gösterge kadro ek göstergesinden farklı olur. Kod şu an `g.ekGosterge` kullanıyor. Ayrı bir `emekliEkGosterge` girdisi gerekip gerekmediğine patronun karar vermesi lazım.
5. **375 KHK ek md. 10 istisnası:** 5510 geçici md. 4'e 666 KHK ile eklenen cümleye göre, 375 KHK ek 10 kapsamındakilerin keseneği "işgal ettikleri kadrolar için ilgili mevzuatında belirlenen unsurlar" üzerinden hesaplanıyor. Bu grup kimlerden oluşuyor ve ek 70 onlara nasıl uygulanıyor, **kontrol edilmeli**.
6. Makam, temsil ve görev tazminatı alan memurlarda (ek md. 68/69) ek 70 ile bu tazminatların birlikte nasıl uygulandığı incelenmedi. Hesaplayıcı bu kalemleri zaten desteklemiyor. Kapsam dışı olduğu sayfada belirtilmeli.
7. 5434 kişi kesenek oranının %16 olduğu kodda yazıyor. Bu iş kapsamında kaynağına gitmedim. 7566 s. K. 5510 md. 81'deki işveren hissesini değiştirmiş, ama 5434 keseneğine etkisi olup olmadığını **kontrol etmek gerekiyor**.

## Kaynaklar

- K1: 7417 sayılı Kanun metni (RG 05.07.2022/31887), alomaliye.com kopyası: https://www.alomaliye.com/2022/07/05/7417-sayili-kanun/amp/
- K2: SGK 2023/1 sayılı Genelge, "7417 Sayılı Kanunun Kurumumuz Görev Alanındaki Hükümlerinin Uygulanmasına İlişkin": https://www.lexpera.com.tr/resmi-gazete/metin/7417-sayili-kanunun-kurumumuz-gorev-alanindaki-hukumlerinin-uygulanmasina-iliskin-2023-1-sayili
- K3: Genelge özeti (alomaliye, 04.01.2023): https://www.alomaliye.com/2023/01/04/sgk-genelgesi-2023-1/
- K4: 5510 sayılı Kanun konsolide metni (md. 106/8, geçici md. 4), HMB kopyası: https://ms.hmb.gov.tr/uploads/2019/01/1.5.5510.pdf
- K5: Habertürk, "AYM'den ek gösterge kararı", 26.10.2023: https://www.haberturk.com/aymden-ek-gosterge-karari-3632330-ekonomi
- K6: memurlar.net, "Ek 70 düzenlemesi memur ve emekliyi nasıl etkileyecek?", 24.08.2015: https://www.memurlar.net/haber/533055/ek-70-duzenlemesi-memur-ve-emekliyi-nasil-etkileyecek.html
- K6b: memurlar.net, "5434 ve 5510'a göre emeklilik kesintisi uygulanacak maaş unsurları", 2014: https://www.memurlar.net/haber/449894/
- K7: memurlar.net, 17.07.2023 (eski grup sınırlarını kullandığı için güvenilir değil): https://www.memurlar.net/haber/1070490/
- 2026/2 katsayıları: https://www.alomaliye.com/memur-maas-katsayisi/ (memur.ts satır 17 ile aynı)

---

## 2. tur araştırma (6 Aralık 2026)

Hazırlayan: Can Öztürk (mutemetv2-test) · Durum: TASLAK. Kod depoda değiştirilmedi; öneri scratch kopyada denendi. Commit yok.

### Özet

1. turdaki formül birincil kaynaklarla doğrulandı. Ek 70/(b) metni RG PDF'iyle ve mevzuat.gov.tr'nin Ağustos 2026 tarihli konsolide metniyle kelimesi kelimesine aynı. 2023'ten sonra oranlar ve sınırlar değişmemiş. Bakanlık ve üniversite bordro kaynakları "9500 × katsayı × oran" kalemini keseneğe esas aylığa ekliyor; HMB'nin Temmuz 2026 kıdem tazminatı tavanı da bu formülle kuruşu kuruşuna tutuyor. Önerim **seçenek (b)**: isteğe bağlı `emekliEkGosterge` alanı (boşsa `ekGosterge` kullanılır). Bu alan hem ek gösterge aylığını hem de ek 70 oran grubunu belirleyecek. Kod aşağıda, uygulama patron onayına bağlı.

Doğrulama düzeyleri: **birincil** = RG, mevzuat.gov.tr ya da resmi kurumun kendi yayımı · **ikincil** = başkasının kopyası, rehber ya da haber · **teyit edilemedi**.

### A. Ek 70/(b) metni (madde 1)

| İddia | Kaynak | Düzey |
|---|---|---|
| 7417 md. 2'nin metni 1. turdaki tabloyla aynı: 8400+ %255 · 7800–8400 %215 · 7000–7800 %195 · 5400–7000 %165 · 3600–5400 %145 · 2800–3600 %85 · diğerleri %55; "tekabül eden miktarı, emeklilik keseneğine ve kurum karşılığına tabi tutulur." | RG 05.07.2022/31887, 7417 s. K. PDF: https://www.resmigazete.gov.tr/eskiler/2022/07/20220705-1.pdf (fihrist: https://www.resmigazete.gov.tr/eskiler/2022/07/20220705.htm). `.htm` adresi 404 verdi, PDF indi ve metni çıkarıldı. | **birincil** |
| md. 2'nin yürürlük tarihi 15/1/2023 | Aynı PDF, md. 65/1-(a) | **birincil** |
| Bugünkü konsolide metin aynı. İkinci fıkra için not: "İptal ikinci fıkra: AYM 22/6/2023, E: 2022/110, K: 2023/115". | mevzuat.gov.tr 5434 metni: https://mevzuat.gov.tr/MevzuatMetin/1.3.5434.pdf. Doğru adres **1.3**.5434 (1.5 değil). PDF tarihi 18.08.2026. | **birincil** |
| AYM kararı RG 19.09.2023/32314'te yayımlandı. İptal talebi ikinci fıkradaki "Cumhurbaşkanı" ibaresine yönelikti, (b) bendindeki oran tablosu talebin konusu değildi. | Künye mevzuat.gov.tr değişiklik tablosundan (yürürlük 19/9/2023); talep kapsamı alomaliye özetinden: https://www.alomaliye.com/2023/09/19/anayasa-mahkemesinin-e-2022-110-sayili-karari-7417-sayili-kanun-degisiklikleri/ | Künye **birincil**, talep kapsamı **ikincil**. AYM bankası (normkararlarbilgibankasi.anayasa.gov.tr) sayfayı yüklemedi, hüküm fıkrası **teyit edilemedi**. Hesaba etkisi yok. |
| 1. turdaki habere dayanan "çelişki" giderildi. İptal edilen, Cumhurbaşkanına verilen oran ve grup değiştirme yetkisi. Tablo yürürlükte. | Yukarıdaki iki kaynak | birincil + ikincil |

### B. 2023 sonrası değişiklik var mı? (madde 2)

- **5434 ek 70:** mevzuat.gov.tr değişiklik tablosunda ek 70 için son kayıt AYM kararı (19/9/2023). Sonraki tek kanun **7594** (yürürlük 18/8/2026). O da yalnız md. 72'yi ve ek 77'yi değiştiriyor. → **Değişiklik yok (birincil, 18.08.2026 itibarıyla).** 18.08.2026'dan sonraki bir değişiklik bu PDF'te görünmez. Ama 5510 metni 30.11.2026 tarihli ve geç. md. 4'te de ilgili bir değişiklik yok (aşağıda).
- **KHK/CBK ile değişiklik:** Yetki fıkrası AYM'ce iptal edildiği için oranlar ve gruplar ancak kanunla değişebilir. Bu yorum benim çıkarımım. 2026'daki 11516 sayılı CBK (RG 11.07.2026) 657 md. 152 Zam ve Tazminat Kararını değiştiriyor, ÖHT'ye dokunuyor. ÖHT 5434 kesenek matrahına girmiyor. Kaynak: https://www.bloomberght.com/memur-zam-ve-tazminatlarinda-yeni-duzenleme-3782637 (**ikincil**; CBK metnini okumadım).
- **5510 geç. md. 4** (mevzuat.gov.tr, https://mevzuat.gov.tr/MevzuatMetin/1.5.5510.pdf, PDF tarihi 30.11.2026, **birincil**). Ekim 2008 öncesi iştirakçilerin "kesenek ve karşılıkları ... hakkında 5434 sayılı Kanunun bu Kanunun yürürlüğe girmeden önceki hükümleri uyarınca işlem yapılır" cümlesi duruyor. 2024–2026 değişiklikleri şunlar: 7517 (kadrosuzluk nedeniyle emeklilik), 7538 (yetim aylığı), 7566/26 (borçlanmada kesenek ve karşılık oranı %45). Hiçbiri aylık kesenek matrahına ya da %16 oranına dokunmuyor.
- **Uyarı, kaynaklar arası çelişki:** İki resmi ya da yarı resmi belge hâlâ **eski grup sınırlarını** yazıyor (2200/3600/4800/6400/7600/8400):
  - ÇSGB kıdem tazminatı tavanı notu, 2026/1: https://csgb.gov.tr/Media/zbzj0lwz/kıdem-tazminatı-2026.pdf
  - Ege Üniversitesi PDB, "Memur Maaş İşlemleri" (Kasım 2024): https://personeldb.ege.edu.tr/files/personeldb/icerik/MEMUR_MAAS_ISLEMLERI.pdf
  
  Kanun metni (RG ve mevzuat.gov.tr) ile SGK 2023/1 Genelgesi yeni sınırlarda. Bu belgeleri güncellenmemiş açıklama metni sayıyorum. ÇSGB hesabında kullanılan ek gösterge 8000, iki tabloda da %215'e düşüyor, yani sonuç etkilenmiyor. Fark sadece ek göstergesi **2200–2799, 3600–4799 ve 4800–5399, 6400–6999, 7600–7799** aralığında olanlarda ortaya çıkıyor. Hesaplayıcının varsayılanı olan **ek gösterge 2200 bu aralıkta**: kanuna göre %55, eski tabloya göre %85.

### C. KBS ve SGK uygulaması bu tutarı matraha ekliyor mu? (madde 3)

| Kanıt | Ne gösteriyor | Düzey |
|---|---|---|
| SGK **Kesenek Bilgi Sistemi Kullanma Kılavuzu** (kesenek.sgk.gov.tr, 2008): https://kesenek.sgk.gov.tr/KesenekWeb/doc/Yardim.pdf, s. 48–49 | "b.8 Tahakkuk ettirilen kesenek..." bölümü: emekli keseneğine esas gösterge aylığı + emekli keseneğine esas ek gösterge aylığı + taban + kıdem + "Zam, tazminat ve ödenekler ... en yüksek Devlet memuru aylığının (ek gösterge dâhil) brüt tutarının [ek göstergeye göre oranı]" → "Emekli Keseneğine Esas Aylık Toplamı" → "%16 emekli keseneği ve %20 kurum karşılıkları". Bildirgede ayrı "Emekli Keseneğine Esas Aylık Bilgileri" (derece/kademe/ek gösterge) ve "Ödemeye Esas Aylık Bilgileri" bölümleri var. | **birincil** (SGK'nın kendi kılavuzu). Oran tablosu 2008 tarihli, yani eski. Yapı doğrulanıyor. |
| **SGK 2023/1 Genelgesi** (03.01.2023), Lexpera kopyası: https://www.lexpera.com.tr/resmi-gazete/metin/7417-sayili-kanunun-kurumumuz-gorev-alanindaki-hukumlerinin-uygulanmasina-iliskin-2023-1-sayili | Emekli keseneğine esas aylık tutarı = taban + kıdem + gösterge + ek gösterge + **tazminat aylığı (9500 × katsayı × oran)**. Sonraki aydan itibaren %16 şahıs ve %20 kurum. Ek 67 farkının kesilmeye devam ettiği belirtiliyor (Örnek 33–36). | **ikincil** (SGK sitesinde PDF bulunamadı; Lexpera ve alomaliye kopyaları) |
| **Ege Üni. PDB Maaş İşlemleri Rehberi** (PDF tarihi 03.03.2026): https://personeldb.ege.edu.tr/files/personeldb/icerik/MAAS_ISLEMLERI_REHBERI.pdf | "En Yüksek Devlet Memuru Aylığı = (1500 + 8000) × Aylık Katsayı". "Emekli Keseneği Katkı Oranı ... 7417 md. 2 ... 2023 Ocak'tan itibaren". Kesinti = [Emekliliğe Esas Gösterge Aylığı + Taban + Kıdem + Ek Gösterge Aylığı (emekliliğe esas) + (En Yüksek DMA × oran)] × %16 / %20 / %12 | **ikincil** (KBS kullanan bir maaş birimi) |
| **Ege Üni. "Memur Maaş İşlemleri"** (Kasım 2024), yukarıdaki URL | "Ek Göstergeler KBS programında 3 şekilde değiştirilebilmektedir … 2- … 'İstisna' bölümünden (manuel olarak); Bu uygulama **Ödemeye Esas Ek Gösterge ve Emekliliğe Esas Ek Gösterge** farklılığı olduğunda…" | **ikincil**. KBS'de iki ayrı ek gösterge alanı olduğunu gösteren somut kanıt bu. |
| **ÇSGB** kıdem tazminatı tavanı notu 2026/1 (yukarıdaki URL) | Resmi hesapta "5 – Tazminat Yansıtma Tutarı" kalemi: 9.500 × 1,387871 = 13.184,77 × %215 = 28.347,27. Toplam 64.948,77. | **birincil** (bakanlık hesabı) |

KBS bordro kaleminin tam adını ("Ek Emeklilik Matrahı" mı başka bir ad mı) **HMB KBS kılavuzundan doğrudan teyit edemedim**. Ege rehberi kalemi "Ek Emeklilik Matrahı" diye anıyor (ikincil). KBS'nin bugün yeni sınırları uyguladığına dair doğrudan bir ekran ya da bordro kanıtı **bulunamadı**. Açık noktalarda nasıl test edileceğini yazdım.

### D. %16 kişi keseneği (madde 4)

- Dayanak: mülga 5434 md. 14–16. mevzuat.gov.tr metninde bu maddeler sadece "Mülga: 5510/106" diye duruyor, eski metin yer almıyor. **Madde metnini birincil kaynaktan okuyamadım.** Uygulanmaya devam etmesinin dayanağı 5510 geç. md. 4 (**birincil**, 30.11.2026 metni).
- %16 kişi / %20 kurum / %12 GSS oranları: SGK KBS kılavuzu (**birincil**, 2008), Ege rehberleri 2024 ve 2026 (**ikincil**, güncel), SGK 2023/1 (**ikincil**). Kaynakların hepsi aynı oranı veriyor.
- **7566:** 5510 md. 81'deki 4/a işveren payını (%20 → %21 vb.) ve borçlanma oranlarını değiştirdi. Geç. md. 4'e eklenen fıkra yalnızca **borçlanmalarda** "kesenek ve karşılık veya borçlanma oranı %45" diyor. Aylık %16 keseneğe dokunmuyor (**birincil**). 7577 (md. 80) ve 7578 (md. 15, 18, 81) de 5434 aylık keseneğini değiştirmiyor (**birincil**, değişiklik tablosu).
- Sonuç: kodda `PRIM['5434'].emeklilik = 0.16` doğru. Değişiklik gerekmiyor.

### E. Hangi ek gösterge? (madde 5)

- SGK KBS kılavuzu açık: kesenek "emekli keseneğine esas" derece, kademe ve ek gösterge üzerinden hesaplanıyor. Bu ek gösterge, mülga ek 67 gereği daha önce en az 6 ay bulunulan yüksek ek göstergeli görevinki olabilir. Bu durumda **farktan doğan kesenek ve karşılığın tamamı kişiden kesilir**. Kılavuzdaki Örnek 1: emekliliğe esas 3000, ödemeye esas 2200; 800 farkın keseneği ve karşılığı ilgiliden kesiliyor (**birincil**). Ege rehberi KBS'de "Ödemeye Esas" ve "Emekliliğe Esas" ek göstergenin ayrı girildiğini gösteriyor (**ikincil**).
- Bu iki ek gösterge birbirinden ayrılabiliyor ve ikisi de matrahı etkiliyor: hem ek gösterge aylığı kısmını hem de ek 70 oran grubunu. Bu yüzden:
  - **(a)** Sadece `ekGosterge`: ek 67 kapsamındakilerde kesenek eksik çıkar.
  - **(b)** İsteğe bağlı `emekliEkGosterge`, boşsa `ekGosterge`: çoğu kullanıcı için tek alan yeter, istisnai durum da doğru hesaplanır. **Önerilen seçenek bu.**
  - **(c)** Kullanıcıya oran grubunu ya da matrahı doğrudan sordurmak: kullanıcı bunları bilmez, hata riski yüksek. Önermiyorum.
- Kapsam notu: 657 md. 68/B ile atananlarda **gösterge** de ayrılabiliyor (KBS Örnek 2: emekliliğe esas 6/1, ödemeye esas 4/1). Bu öneri sadece ek göstergeyi kapsıyor. Gösterge ayrımı açık noktalarda.

### F. Kapsam dışı gruplar (madde 6)

- **375 KHK ek md. 10** (birincil, mevzuat.gov.tr 375 KHK metni 31.07.2026: https://mevzuat.gov.tr/MevzuatMetin/4.5.375.pdf). Bakanlık ve bağlı kuruluşlarda (II) ve (III) sayılı cetvellerdeki unvanlara (daire başkanı, müfettiş, uzman vb.) 657 aylığı, ek gösterge, zam-tazminat ve makam tazminatı **ödenmiyor**. Bunların yerine "gösterge × katsayı" tutarında "ücret ve tazminat" ödeniyor. Bu kişilerin 5434 keseneği "işgal ettikleri kadrolar için ilgili mevzuatında belirlenen unsurlar" üzerinden hesaplanıyor (5510 geç. md. 4, 666 KHK cümlesi). Hesaplayıcının maaş modeli bu yapıya uymuyor. → **Hesaplama değil, uyarı notu.**
- **7417 md. 23** (375 KHK geç. md. 10'a eklenen fıkra, birincil): geç. 10/(a) kapsamındaki kurumlarda ek göstergeleri eski mevzuata göre belirlenmiş olup çalışmaya devam edenlerde **eski ek 70 oranları uygulanmaya devam ediyor**. → Uyarı notuna eklenmeli.
- **Makam, temsil ve görev tazminatı:** SGK KBS kılavuzundaki 5434 matrah listesinde bu tazminatlar yok. Aynı kılavuzda 5510'luların listesinde var (**birincil**, 2008). Yani 5434'te keseneğe girmiyorlar. Bu güncel bir kaynakla **teyit edilmeli**. Ek 70 bu kişilere de ek göstergelerine göre uygulanır. Hesaplayıcı keseneği doğru hesaplayabilir ama tazminat brüte, gelir vergisine ve damga vergisine eklenmediği için net yanlış çıkar. → Sayfadaki uyarı korunmalı.
- **Ay ortası başlama ve ayrılma** (mülga 5434 md. 14/a, KBS kılavuzu s. 49, birincil): ay ortasında göreve başlayanın eksik aylığından kesenek **alınmaz**, ay ortasında ayrılanın eksik aylığından **tam** kesenek alınır. Hesaplayıcıda kıst maaş yok. İleride eklenirse bu kural test edilmeli.

### G. Katsayılar (madde 7)

| Dönem | src/data | Kaynak | Düzey |
|---|---|---|---|
| Ocak–Haziran 2026: aylık 1,387871 · taban 22,722793 | aynı | ÇSGB 2026/1 hesabı (yukarıdaki URL) | **birincil** |
| Ocak–Haziran 2026: yan ödeme 0,440141 | aynı | TÜRMOB: https://www.turmob.org.tr/ekutuphane/Read/12eaaead-a431-4214-989a-53ce886c7cfc ; alomaliye | **ikincil** |
| Temmuz–Aralık 2026: aylık **1,575512** · taban 25,794915 · yan 0,499649 | aynı | HMB Mali ve Sosyal Haklar Genelgesi (Sıra No: 5, 02.07.2026), alomaliye kopyası: https://www.alomaliye.com/2026/07/03/2026-yili-temmuz-ayina-ait-mali-ve-sosyal-haklara-iliskin-genelge-neleri-degistiriyor/ | **ikincil**. HMB sitesindeki metne ulaşamadım. |
| Çapraz kontrol: aynı genelgedeki kıdem tazminatı tavanı **73.729,87 TL**. ÇSGB formülüyle hesap: 1500×a + 8000×a + 500×a + 1000×t + 9500×a×%215 = 73.729,8676 → **73.729,87**. Birebir tutuyor. | — | https://www.alomaliye.com/2026/07/03/2026-ii-donem-kidem-tazminati-tavani-aciklandi/ | Bu eşleşme hem 1,575512 / 25,794915 katsayılarını hem de "9500 × katsayı × oran, taban yok" formülünü **dolaylı olarak doğruluyor** |

Sonuç: **1,575512 doğru.** src/data'daki altı değerin altısı da kaynaklarla aynı.

### H. Ek bulgu: emekli ikramiyesi hesaplayıcısı da ek 70'i eksik bırakıyor

`src/pages/maas-ve-butce/emekli-ikramiyesi-hesaplayici.astro` içindeki `yillik()` fonksiyonu yıllık tutarı **gösterge + ek gösterge + taban + kıdem** olarak hesaplıyor. ÇSGB'nin resmi ikramiye hesabında 5. kalem "Tazminat Yansıtma Tutarı" (ek 70) da var (**birincil**). Sayfanın varsayılanında (1320 / 3600 / 30 yıl) yıllık eksik 21.702,68 TL, toplamda **651.080,40 TL** (21.702,68 × 30). Karşılaştırma tablosu da eski sınırları kullanıyor (`[0, 2200, 3000, 3600, 4800, 6400]`). Bu iş kapsam dışı, ama önemi yüksek. Önerilen `ek70Katki()` orada da kullanılabilir. 5510'lu memurların ikramiyesinde de aynı unsurun kullanıldığı **kontrol edilmeli**; ÇSGB notu "Devlet memurlarına" diye genel yazıyor.

### Önerilen seçenek

**Seçenek (b):** `Girdi`'ye isteğe bağlı `emekliEkGosterge` alanı eklenir. Alan boş ya da 0 ise `ekGosterge` kullanılır. Statü 5434 olduğunda:
1. Kesenek matrahındaki ek gösterge aylığı = emekliEkGosterge × katsayı.
2. Ek 70 tutarı = 9500 × katsayı × oran(emekliEkGosterge).
3. emekliEkGosterge > ekGosterge ise (ek 67 durumu), iki matrah arasındaki farkın %20 karşılığı da kişiden kesilir (`ek67`).
5510 sonuçları değişmez.

Gerekçe:
- Kanun ve SGK kılavuzu "emekliliğe esas" ek göstergeyi esas alıyor, KBS'de de iki alan ayrı.
- Kullanıcıların çoğunda iki değer aynı, bu yüzden alanın isteğe bağlı olması arayüzü ağırlaştırmaz.
- Seçenek (a) ek 67 kapsamındakileri eksik hesaplar.

**memur.ts'e uygulanacak kesin kod (diff; UYGULANMADI).** Scratch kopyada `esbuild` ile derlenip denendi.

```diff
@@ type Girdi
   statu: '5510' | '5434';
+  /** Yalnız 5434: emekliliğe esas ek gösterge (KBS "Emekliliğe Esas Ek Gösterge"; 5434 mülga ek 67).
+   *  Boş veya 0 ise ekGosterge kullanılır. */
+  emekliEkGosterge?: number;
   sendika: number;        // sendika aidatı (TL)

@@ const r2 ... satırının hemen altına
+// 5434 iştirakçileri: kesenek/karşılık matrahına eklenen "tazminat aylığı". Memura ödenmez; brüte, vergiye, damgaya girmez.
+// Dayanak: 5434 s. K. mülga ek md. 70/(b); bent metni 7417 s. K. md. 2 (RG 05.07.2022/31887), yürürlük 15.01.2023
+//   (7417 md. 65/1-a). 5510 geç. md. 4 gereği uygulanır. Ek 70'in ikinci fıkrası AYM E.2022/110, K.2023/115 ile
+//   iptal (RG 19.09.2023/32314); oran tablosu yürürlükte. Kontrol: mevzuat.gov.tr 5434 metni, 18.08.2026 sürümü.
+// [ek gösterge alt sınırı (dahil), oran], azalan sırada.
+export const EK70_ORAN: [number, number][] = [
+  [8400, 2.55], [7800, 2.15], [7000, 1.95], [5400, 1.65], [3600, 1.45], [2800, 0.85], [0, 0.55],
+];
+
+/** 5434 kurum karşılığı oranı (%20). Yalnız mülga ek 67 farkının kişiden kesilen karşılık kısmında kullanılır. */
+export const KURUM_KARSILIGI_5434 = 0.20;
+
+/** Ek 70/b'deki "en yüksek Devlet memuru aylığı (ek gösterge dahil) brüt tutarı" = (1500 + 8000) × aylık katsayı.
+ *  Taban ve kıdem aylığı dahil DEĞİLDİR. ÖHT/ek ödeme hesabında kullanmayın. */
+export const enYuksekMemurAyligiEk70 = (d: Donem) => 9500 * d.aylik;
+
+/** Ek göstergeye bağlı kesenek katkı unsuru (5434 mülga ek 70/b). */
+export function ek70Katki(ekGosterge: number, d: Donem): { oran: number; tutar: number; formul: string } {
+  const eg = Number.isFinite(ekGosterge) ? Math.max(0, ekGosterge) : 0;
+  const oran = EK70_ORAN.find(([alt]) => eg >= alt)![1];
+  return { oran, tutar: r2(enYuksekMemurAyligiEk70(d) * oran), formul: `9.500 × ${d.aylik} × %${Math.round(oran * 100)}` };
+}
+
+/** 5434 kesenek hesabındaki ek gösterge: emekliEkGosterge > 0 ise o, değilse ekGosterge. */
+export const emekliEkGostergesi = (g: Girdi): number =>
+  Number.isFinite(g.emekliEkGosterge) && (g.emekliEkGosterge as number) > 0 ? (g.emekliEkGosterge as number) : g.ekGosterge;

@@ type AySonuc
   ay: number; donem: Donem; kalemler: Kalem[]; brut: number;
+  pek: number;            // prime/keseneğe esas kazanç
+  ek70: number;           // 5434: matraha eklenen tazminat aylığı (ödenmez); 5510'da 0
+  ek67: number;           // 5434: yüksek emekli ek göstergesi farkının kişiden kesilen kurum karşılığı; diğerlerinde 0
   emeklilik: number; gss: number; ...

@@ yillik() içinde: "// 5434: gösterge, ek gösterge, taban ve kıdem aylığı; ..." ile başlayan üç yorum satırı ve "const pek = ..." satırı YERİNE
+    // 5434: gösterge, emekliliğe esas ek gösterge, taban ve kıdem aylığı + ek 70/b tazminat aylığı;
+    //   yan ödeme, ÖHT ve ek ödeme girmez (SGK Kesenek Bilgi Sistemi kılavuzu; SGK 2023/1 Genelgesi).
+    let pek: number, ek70 = 0, ek67 = 0;
+    if (g.statu === '5434') {
+      const eeg = emekliEkGostergesi(g);
+      ek70 = ek70Katki(eeg, d).tutar;
+      pek = r2(t('aylik') + r2(eeg * d.aylik) + t('taban') + t('kidem') + ek70);
+      if (eeg > g.ekGosterge) {
+        // Mülga ek 67: ek gösterge farkından doğan kesenek ve karşılığın tamamı kişiden kesilir.
+        // Kesenek (%16) zaten pek üzerinden alınıyor; burada farkın karşılık (%20) kısmı eklenir.
+        const pekOdeme = r2(t('aylik') + t('ekgosterge') + t('taban') + t('kidem') + ek70Katki(g.ekGosterge, d).tutar);
+        ek67 = r2((pek - pekOdeme) * KURUM_KARSILIGI_5434);
+      }
+    } else {
+      pek = t('aylik') + t('ekgosterge') + t('taban') + t('kidem') + t('oht');
+    }

@@ kesinti satırı
-    const kesinti = r2(emeklilik + gss + gv + dv + g.sendika);
+    // ek67 gelir vergisi matrahından düşülmez: GVK md. 63 kapsamında olup olmadığı teyit edilmedi (ihtiyatlı).
+    const kesinti = r2(emeklilik + ek67 + gss + gv + dv + g.sendika);
-    out.push({ ay, donem: d, kalemler: ks, brut, emeklilik, ...
+    out.push({ ay, donem: d, kalemler: ks, brut, pek, ek70, ek67, emeklilik, ...

@@ KEYS
-const KEYS: (keyof Girdi)[] = ['gosterge', 'ekGosterge', 'yil', ...
+const KEYS: (keyof Girdi)[] = ['gosterge', 'ekGosterge', 'emekliEkGosterge', 'yil', ...
```

`brut`, `vergiye`, `dv` ve `kalemler()` değişmiyor. 5510 dalı eski ifadeyle aynı, yalnız `(g.statu === '5510' ? t('oht') : 0)` yerine `t('oht')` yazıldı.

**Denenen testler** (scratch kopya, eski ve yeni sürüm yan yana; 26 otomatik kontrolün hepsi geçti, 5434 tutarları ayrıca elle karşılaştırıldı):

| Test | Sonuç |
|---|---|
| `ek70Katki` sınırları: 0 / 2799 → %55, 8.232,05 · 2800 / 3599 → %85, 12.722,26 · 3600 / 5399 → %145, 21.702,68 · 5400 / 6999 → %165, 24.696,15 · 7000 / 7799 → %195, 29.186,36 · 7800 / 8399 → %215, 32.179,83 · 8400 / 9000 → %255, 38.166,78 | geçti |
| `ek70Katki(-5)` ve `ek70Katki(NaN)` → 8.232,05 (hata vermiyor) | geçti |
| Ocak–Haziran: `ek70Katki(0, DONEMLER[0])` → 7.251,63 (9500 × 1,387871 × 0,55 = 7.251,626) | geçti (1. turdaki açık nokta kapandı) |
| 5510 regresyonu (ORNEK + ÖHT 9000): 12 ayın neti eski kodla birebir aynı; `emekliEkGosterge: 8400` verilse de değişmiyor | geçti |
| 5434, gösterge 1110, 10 yıl, Aralık: kesenek EG 0 → 5.774,54 · EG 2200 → 6.329,12 · EG 2800 → 7.198,80 · EG 3600 → 8.837,34 · EG 8400 → 12.681,59 | 1. turdaki elle hesapla aynı |
| 5434, EG 2200, Ocak: matrah 34.845,85 · kesenek 5.575,34 | elle: 1.540,54 + 3.053,32 + 22.722,79 + 277,57 + 7.251,63 = 34.845,85; × %16 = 5.575,34 |
| Ek 67 senaryosu: ödemeye esas 2200, emekliliğe esas 3600, Aralık: matrah 55.233,36 · kesenek 8.837,34 · ek67 = (55.233,36 − 39.557,02) × %20 = **3.135,27** | geçti |
| `emekliEkGosterge` 0 ya da ekGosterge'ye eşit → ek67 = 0, matrah değişmiyor | geçti |
| `toQuery` / `fromQuery`: alan yoksa URL'ye eklenmiyor; 3600 verilince geri okunuyor | geçti |

Sayfa tarafında yapılacaklar (Zeynep'e):
- Hesaplayıcı formuna, statü 5434 seçiliyken görünen isteğe bağlı "Emekliliğe esas ek gösterge" alanı eklenmeli. `NUM` dizisine konmamalı, çünkü boş değer 0 değil "yok" anlamına geliyor.
- Satır 125 ve 127'deki "henüz yer almaz" metni güncellenmeli.
- Tablodaki kesinti sütununa (`r.emeklilik + r.gss`) `r.ek67` eklenmeli.
- "Bordromu Anlat" ekranına "Ek 70 tazminat aylığı (ödenmez, keseneğe esas)" satırı ve gerekirse ek67 satırı eklenmeli.
- Proje için `astro check` / tip denetimi çalıştırılmadı, sadece esbuild ile derlendi.

### Açık noktalar (2. tur)

1. **KBS'nin yeni sınırları uyguladığı bordroyla teyit edilmedi.** En kolay test: ek göstergesi 2200–2799 arasında olan bir 5434'lü memurun (anonimleştirilmiş) 2026 bordrosunda kesenek matrahına bakılmalı. Kanuna göre "Ek Emeklilik Matrahı" 9500 × 1,575512 × %55 = **8.232,05** olmalı. Eski tabloya göre (%85) **12.722,26** olurdu.
2. **Ek 67 farkının kapsamı:** SGK kılavuzundaki örnekte iki ek gösterge aynı ek 70 grubunda, o yüzden fark sadece ek gösterge aylığından oluşuyor. Gruplar farklı olduğunda **ek 70 farkının da** kişiden kesilen karşılığa girip girmediği teyit edilemedi. Önerilen kod bunu dahil ediyor, çünkü kanundaki ifade "farktan kaynaklanan kesenek ve karşılık tutarının tamamı". SGK 2023/1 Genelgesinin Örnek 33–36'sıyla karşılaştırılmalı.
3. **Ek 67 karşılığının vergi matrahından indirilip indirilmeyeceği** (GVK md. 63) bilinmiyor. Kod ihtiyatlı davranıyor ve indirmiyor. Kontrol edilmeli.
4. **Emekliliğe esas gösterge** (657 md. 68/B, terfi farkları) bu öneride yok. İstenirse aynı desenle bir `emekliGosterge` alanı eklenebilir.
5. AYM kararının hüküm fıkrası kararın kendi metninden okunamadı. Oran tablosunu etkilemediği için önceliği düşük.
6. HMB Temmuz 2026 genelgesinin kendisine ulaşılamadı. Katsayılar ikincil kaynaklardan ve kıdem tavanı çapraz kontrolünden doğrulandı.
7. Emekli ikramiyesi hesaplayıcısındaki eksik (bölüm H) ayrı bir iş olarak açılmalı.

### Kaynaklar (2. tur, ek)

- R1: RG 05.07.2022/31887, 7417 s. K. (PDF): https://www.resmigazete.gov.tr/eskiler/2022/07/20220705-1.pdf
- R2: mevzuat.gov.tr 5434 konsolide metni (18.08.2026): https://mevzuat.gov.tr/MevzuatMetin/1.3.5434.pdf
- R3: mevzuat.gov.tr 5510 konsolide metni (30.11.2026): https://mevzuat.gov.tr/MevzuatMetin/1.5.5510.pdf
- R4: mevzuat.gov.tr 375 KHK metni (31.07.2026): https://mevzuat.gov.tr/MevzuatMetin/4.5.375.pdf
- R5: SGK Kesenek Bilgi Sistemi Kullanma Kılavuzu: https://kesenek.sgk.gov.tr/KesenekWeb/doc/Yardim.pdf
- R6: ÇSGB kıdem tazminatı tavanı hesabı 2026/1: https://csgb.gov.tr/Media/zbzj0lwz/kıdem-tazminatı-2026.pdf · 2025/2: https://csgb.gov.tr/Media/fvgh3bph/kidem-tazminati-2025-temmuz.pdf
- R7: Ege Üni. PDB Maaş İşlemleri Rehberi (2026): https://personeldb.ege.edu.tr/files/personeldb/icerik/MAAS_ISLEMLERI_REHBERI.pdf
- R8: Ege Üni. PDB Memur Maaş İşlemleri (2024): https://personeldb.ege.edu.tr/files/personeldb/icerik/MEMUR_MAAS_ISLEMLERI.pdf
- R9: AYM E.2022/110 özeti (alomaliye): https://www.alomaliye.com/2023/09/19/anayasa-mahkemesinin-e-2022-110-sayili-karari-7417-sayili-kanun-degisiklikleri/
- R10: HMB Temmuz 2026 genelgesi özeti ve kıdem tavanı (alomaliye): https://www.alomaliye.com/2026/07/03/2026-yili-temmuz-ayina-ait-mali-ve-sosyal-haklara-iliskin-genelge-neleri-degistiriyor/ · https://www.alomaliye.com/2026/07/03/2026-ii-donem-kidem-tazminati-tavani-aciklandi/
- R11: SGK 2023/1 Genelgesi (Lexpera): https://www.lexpera.com.tr/resmi-gazete/metin/7417-sayili-kanunun-kurumumuz-gorev-alanindaki-hukumlerinin-uygulanmasina-iliskin-2023-1-sayili
