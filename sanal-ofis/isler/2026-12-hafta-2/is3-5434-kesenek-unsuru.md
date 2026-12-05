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
