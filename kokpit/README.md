# Kokpit — Araç widget uygulaması

Saat, hava durumu, anlık hız ve yolculuk özeti gösteren; Android telefonda, ana ekranda ve
**Android Auto**'da çalışan araç widget uygulaması.

| Platform | Nerede görünür | Teknoloji |
|---|---|---|
| Android telefon | Uygulama + 3 ana ekran widget'ı (Saat, Hava, Son yolculuk) | Kotlin, Jetpack Compose, Glance |
| Android Auto | Uygulama listesinde **Kokpit** (Hava kategorisi): hava, hız ve gün ışığı kartları | Car App Library 1.7 |

## Tasarım

- **Gece sürüşüne uygun grafit zemin** (`#0A0C10`), göz yormayan kartlar (`#13161C`, 28 pt köşe).
- **Tek vurgu rengi**: Kehribar (varsayılan; gösterge ışığı gibi geceleri okunur) ve 7 renk daha.
  Seçilen renk telefon, widget ve araç ekranında aynıdır.
- **Büyük, sabit genişlikli rakamlar** (tabular numerals): değer değişirken titremez, tek bakışta okunur.
- **İbresiz gösterge**: 240°'lik dolan yay; Android Auto'nun şablon kısıtlarına rağmen aynı görünüm
  için kartlar bitmap olarak çizilip şablonlara verilir.
- Örnek görüntüler: [`store/`](store/) klasöründe.

## Sürüş Modu, performans ve yolculuklar (2.0)

**Sürüş Modu** (Sürüş sekmesi ya da Pano'daki sürüş kartı): tam ekran dijital gösterge paneli.
- Hız göstergesi ve devir göstergesi (OBD-II varsa) ya da **G-kuvvet ölçer**; yaylanan ibreler, parıltılı yaylar
- Vites ışıkları (yeşil → sarı → kırmızı; yanıp sönmez), kayan pusula şeridi, saat, mesafe, süre, en yüksek hız
- Yatay ve dikey düzen; ekran açık kalır, sistem çubukları gizlenir
- **HUD**: görüntü aynalanır; telefon gece torpidoya konunca dev rakamlar ön cama düz okunur
- **Hız uyarısı**: seçilen hız aşılınca gösterge kırmızıya döner, bir kez ikaz çanı çalar

**G-kuvvet ölçer:** İvmeölçerden boyuna (gaz/fren) ve yanal (viraj) ivme; son 2 sn'lik iz ve dört yönde tepe
değerler. Telefon tutucudayken bir kez "Kalibre et".

**Performans:** 0–100 km/sa, 80–120 km/sa, 402 m (çıkış hızıyla) ve 100–0 fren mesafesi. Sayaç hareketle
kendiliğinden başlar ve durur; geçiş anları iki GPS okuması arasında aradeğerlemeyle bulunur (testlerde
sabit ivmeli 0–100'de ±0,02 sn). İlk kullanımda güvenlik uyarısı: yalnızca kapalı pist / güvenli alan.

**Yolculuklarım:** Her sürüşün rotası (25 m'de bir nokta), hıza göre renkli rota çizimi (harita gerektirmez),
hız grafiği ve 0–100 **sürüş skoru** (ani hızlanma/fren 10 km'ye göre, hız uyarısı üstünde geçen süre).
Son 100 yolculuk cihazda saklanır.

## Yardımcı Pilot (3.0)

Telefonun sensörlerini (GPS, ivmeölçer, jiroskop) birleştirip sürücüyle konuşan bir yol arkadaşı. Hepsi cihazda çalışır;
sunucu, hesap, internet gerekmez. Her biri Sürüş sekmesindeki **Yardımcı Pilot** kartından ayrı ayrı kapatılabilir.

| Özellik | Nasıl çalışır |
| --- | --- |
| **Hayalet yarış** | 500 m sonra geçmiş yolculuklarda aynı yerden başlayıp buradan geçen en hızlı kayıt rakip seçilir. Rota üzerindeki konumun hayaletin o noktaya vardığı anla karşılaştırılır: `−0:14` önde, `+0:08` geride. Rotanın %85'i bitince rekor ya da fark yolculuğa yazılır. |
| **Yol hafızası** | Dikey ivmedeki kısa, sert darbeler (≥ 20 km/sa, dönüşte değil) çukur olarak işaretlenir ve `road.json`'a konum + yön ile yazılır. İki kez sarsıldığın ya da çok sert olan yer "güvenilir" olur; bir sonraki geçişte aynı yöndeysen ~10 sn önce ekranda uyarır. |
| **Yorgunluk bekçisi** | Kesintisiz sürüş süresi, gece 02–05 / öğleden sonra düşüşü ve 50 km/sa üstünde küçük direksiyon düzeltmelerinin sürüşün başındaki düzene göre azalması birleştirilir (0–100). %60'ta mola önerir, %80'de ısrar eder. 15 dk durunca sıfırlanır. Tıbbi bir ölçüm değildir. |
| **Su bardağı** | Sürüş Modu'nda sağ gösterge (OBD yoksa varsayılan): yanal ivmeyle yatan, frende dalgalanan bir bardak su. 0,3 g'yi aşan her harekette taşar ve eksilir. Yolculuk sonunda kaç kez taştığı ve yol kalitesi puanı (0–100) gösterilir. |
| **Ekran uyarıları** | Tüm uyarılar sessizdir: Sürüş Modu'nun üstünde birkaç saniye görünen bir şerit (çukur, yorgunluk, mola, hayalet yarışın başlaması ve her çeyrekteki fark). Müziğe ya da navigasyon sesine karışmaz. |

Android Auto'daki Sürüş ekranı da hayalet farkını ve yüksek yorgunluğu gösterir.

Kaza algılayıp otomatik SMS atma bilerek eklenmedi: Play Store `SEND_SMS` iznini bu tür uygulamalara vermiyor, SMS
uygulamasını açan yöntem ise sürücü baygınken işe yaramaz.

## Rota: navigasyon kaydı ve widget (2.2)

Park sekmesinin yerini **Rota** aldı (park yeri bulucu da bu sekmede). Kokpit navigasyonu kendisi yapmaz;
seçtiğin uygulamaya (Google Haritalar, Yandex Navigasyon, Waze ya da "her seferinde sor") devreder ve
**her hedefi kaydeder**:

| Navigasyon nereden başladı | Nasıl kaydedilir |
|---|---|
| Rota sekmesinde "Nereye?" araması | Arama (Android Geocoder, yakındaki sonuçlar önce) → dokun → kayıt + navigasyon |
| Google Haritalar / Yandex / Waze'de **Paylaş → Kokpit Rota** | Ad, adres, bağlantı ve (varsa) koordinat ayrıştırılır; Başlat / Ev yap / İş yap / Kaydet |
| Başka uygulamadaki konum bağlantısı (`geo:`, `google.navigation:`) | "Kokpit ile git (kaydet)" seçilirse kaydedilip navigasyon uygulamasına aktarılır |
| Rota widget'ı ya da Android Auto'daki "Nereye?" | Dokunulan hedef kaydedilir, navigasyon başlar |
| Haritalar'da doğrudan başlatılan navigasyon | Yolculuk bitince **durulan yer** "Gittiğin yerler"e eklenir (aynı yere her varış sayılır) |

Yolculuk, son 30 dk içinde başlatılmış bir navigasyonun hedefine 500 m'den yakın biterse yolculuk kaydına
hedef adı yazılır ("→ Moda Sahili"). Yerlere uzun basınca: Ev yap, İş yap, favori, sil. Ev, iş ve favoriler
kalıcıdır; diğerlerinden en yeni 80 yer tutulur.

**Rota widget'ı** (3 boy): küçükte Ev + İş, genişte yan yana, büyükte altında favoriler ve son hedefler.
Her dokunuş doğrudan navigasyonu başlatır; "Nereye?" başlığı uygulamada aramayı açar. Rota sekmesindeki
"Rota widget'ı +" düğmesi ana ekrana tek dokunuşla ekler.

**Android Auto:** Ana ızgarada "Nereye?" kutusu → Ev, İş, favoriler ve son hedefler listesi; dokununca
araç ekranındaki navigasyon uygulaması açılır.

## Sürüş analizi: fren, manevra ve sinyal (2.1)

Fren pedalı ve sinyal kolu Android Auto'ya da standart OBD-II'ye de açık değildir; Kokpit bunları **tahmin eder**:

| Ölçüm | Kaynak | Kural |
|---|---|---|
| Fren | GPS hızı | ≥ 1,5 m/s² yavaşlama en az 1 sn sürerse bir fren |
| Ani fren | GPS hızı | tepe yavaşlama ≥ 3,5 m/s² (≈ 0,36 g) |
| Dönüş | Jiroskop (yerçekimine izdüşürülmüş sapma hızı) | tek yönde ≥ 50° |
| Şerit değiştirme | Jiroskop | ≥ 35 km/sa'te 4 sn içinde zıt yönlü iki küçük sapma (1,5–15°) |
| Sinyal (deneysel) | Mikrofon | 250–1100 ms aralıkla düzenli tıklar (≥ 5 tık, değişkenlik < %15) |

Manevra başlamadan önceki 4 sn içinde sinyal duyulduysa "sinyalli" sayılır. Sinyal algılama **varsayılan kapalıdır**,
mikrofon izni ister, ses kaydetmez; yalnızca uygulama ya da Sürüş Modu açıkken çalışır. Yüksek müzikte ya da
sessiz sinyal sesi olan araçlarda tıkları kaçırabilir.

Yolculuk detayında: fren sayısı/süresi/en sert fren, sol-sağ dönüş ve şerit değiştirme, sinyal kullanım oranı,
rota üzerinde olay işaretleri (kırmızı ani fren, sarı sinyalsiz, yeşil sinyalli) ve olay zaman çizelgesi.
Sürüş sekmesinde **Alışkanlıkların**: 100 km başına fren, ani fren, şerit değiştirme ve sinyal kullanımı.
Sinyalsiz manevralar sürüş skorundan düşer.

## Hız ve devir

| Veri | Kaynak | Gerekli |
|---|---|---|
| Hız | 1) OBD-II adaptörü → 2) aracın hız sensörü (Android Auto) → 3) telefonun GPS'i | Hiçbiri (GPS her zaman var) |
| Motor devri | OBD-II adaptörü (PID `010C`) | ELM327 uyumlu Bluetooth OBD-II adaptörü (~200–500 TL) |

Android Auto, üçüncü taraf uygulamalara motor devrini **vermez**; Android Auto yalnızca hızı,
yakıt seviyesini ve kilometreyi açar. Bu yüzden devir göstergesi için adaptör gerekir: direksiyonun altındaki
OBD soketine takılır, telefonla bir kez eşleştirilir, sonra Kokpit'te *Sürüş → Devir* satırından seçilir.
Android Auto açılınca veya telefonda sürüş başlayınca adaptöre kendiliğinden bağlanılır.
Ekranda hızın kaynağı küçük bir etiketle gösterilir (GPS / ARAÇ / OBD).

## Widget editörü, Garaj, Park ve sesler

**Widget editörü (Widget sekmesi):** Araç fotoğrafı, plaka, yazı, saat, tarih, konum, hava, geri sayım ve
sticker öğeleriyle kendi widget'ını tasarla. Öğeleri parmakla sürükle, iki parmakla büyüt; renk, yazı biçimi
ve arka plan (renk geçişi, canlı sahne karesi ya da kendi fotoğrafın) seç. 12 hazır şablon var: araç, saat,
geri sayım, yıl dönümü, Yılbaşı, 23 Nisan, 29 Ekim, 14 Şubat. Etkin tasarım ana ekrandaki
"Kokpit · Widget'ım" widget'ında ve Android Auto ana ızgarasında görünür.

**Garaj:** Birden çok araç profili. Fotoğrafını seçtiğin aracın arka planı telefonda otomatik silinir
(ML Kit, cihaz üzerinde; fotoğraf hiçbir yere gönderilmez). Her araç için plaka, aracın
Bluetooth'u, OBD-II adaptörü, başlangıç ve bitiş sesi.

**Sesler:** 6 hazır ses (Kokpit için sentezlendi, telifsiz), sesli karşılama (yazdığın metin okunur) ya da
kendi ses dosyan.
Telefon aracın Bluetooth'una bağlanınca başlangıç sesi araç hoparlöründen çalar; o araç etkin olur.

**Park:** Araç Bluetooth'u kopunca ya da sürüş bitince park yeri kendiliğinden kaydedilir.
Uzaklık, park süresi, not, yürüyüş yol tarifi ve paylaşım. Kokpit arka planda konum istemez; otomatik kayıt, son 15 dakikada sürüş takibi açıksa çalışır.

## Kişiselleştirme

Başlıktaki ayar düğmesi veya ana ekrandaki *Kişiselleştir* kartı:

- **Görünüm:** Otomatik (gün doğumu–batımına göre, hava verisi yoksa telefonun ayarı), Gündüz, Gece
- **Vurgu rengi:** Kehribar, Nane, Buz, Gül, Lavanta, Limon, Mercan, Kar (gündüz modunda okunurluk için otomatik koyulaşır)
- **Canlı sahne:** gerçek video görüntüleri, kesintisiz döngü; üst kartta ya da tüm ekranın arka planında (karartma ayarlı)
- **Aracım:** kendi fotoğrafın, GIF'in veya videon
- **Birimler:** metrik / imperyal

### Sahne kaynakları

Tüm sahneler Wikimedia Commons'tan; lisansları atıf gerektirmese de uygulama içinde gösterilir.

| Sahne | Kaynak | Lisans |
|---|---|---|
| Kamp ateşi | Mostafameraji — *Fire آتش 10* | CC0 |
| Gökyüzü | Extemporalist — *Timelapse of Clouds over Bellevue Canyon* | CC0 |
| Gün batımı | National Park Service — *Timelapse Joshua Tree Clouds and Sunset* | Kamu malı |
| Kuş sürüsü | U.S. Fish and Wildlife Service — *Sooty Tern … Midway Atoll* | Kamu malı |
| Akvaryum | Chandroshni — *The artificial aquatic ecosystem* | CC0 |
| Kuzey ışıkları | Christer Olsen — *Time-lapse of Aurora Borealis in Norway* | CC0 |

Videolar 720p H.264, 10–19 sn; uçları 1 sn'lik geçişle birleştirildiği için döngüde atlama yoktur.

## Hareketli görseller hakkında

Widget'lara GIF/video koymak platformca engellenir: Android ana ekran widget'ları yalnızca durağan
görsel çizer; Android Auto ise sürüş güvenliği nedeniyle hareketli içeriğe izin vermez
(Google'ın araç uygulaması kalitesi kuralları animasyonlu görselleri açıkça yasaklar). Telefon uygulamasının
kendi içinde animasyon serbesttir (göstergeler zaten animasyonlu dolar).

## Android

```bash
cd kokpit/android
./gradlew assembleDebug            # telefona kurulabilir APK
./gradlew testDebugUnitTest        # testler + ekran görüntüleri (app/build/screenshots)
./gradlew bundleRelease            # Play Store'a yüklenecek AAB
```

Android Studio'da `kokpit/android` klasörünü açmanız yeterli. Gereken: JDK 17+, Android SDK (compileSdk 37.2).

**Android Auto'da denemek:** Telefonda Android Auto ayarlarında geliştirici modunu açın (sürüm numarasına
10 kez dokunun) → "Bilinmeyen kaynaklar"ı etkinleştirin. Masaüstünde
[Desktop Head Unit](https://developer.android.com/training/cars/testing/dhu) ile de test edilebilir.

### Google Play'de yayınlama

1. **Yükleme anahtarı oluşturun** (bir kez):
   ```bash
   keytool -genkey -v -keystore kokpit-upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias kokpit
   ```
2. `kokpit/android/keystore.properties` dosyası oluşturun (depoya **eklenmez**):
   ```properties
   storeFile=../kokpit-upload.jks
   storePassword=...
   keyAlias=kokpit
   keyPassword=...
   ```
3. `./gradlew bundleRelease` → `app/build/outputs/bundle/release/app-release.aab`
4. [Play Console](https://play.google.com/console) → Uygulama oluştur → AAB'yi yükleyin.
5. Mağaza girişi:
   - Simge: `store/play-icon-512.png`
   - Gizlilik politikası: `https://mutemetkafasi.netlify.app/kokpit/gizlilik`
   - Veri güvenliği formu: "Konum (yaklaşık) — hava durumu için üçüncü tarafa (Open-Meteo) gönderilir, saklanmaz."
6. **Android Auto**: Play Console → *Gelişmiş ayarlar → Form faktörleri* → **Android Auto**'yu ekleyin.
   Google, araç uygulamalarını ayrıca inceler; [Araç uygulama kalitesi yönergeleri](https://developer.android.com/docs/quality-guidelines/car-app-quality)
   ile uyumludur (şablon tabanlı, sürüş sırasında metin girişi yok).

## iPhone için Kokpit Web (yalnızca site sahibine özel)

App Store ücreti ödemeden iPhone'da kullanmak için tarayıcı sürümü. Adres:
`https://mutemetkafasi.netlify.app/kokpit/app/` — sitede hiçbir yerden bağlantı verilmez,
arama motorlarına kapalıdır (noindex) ve **şifre olmadan tek bayt bile gönderilmez**.

| Özellik | Durum |
|---|---|
| Hız göstergesi, Sürüş Modu, HUD (ön cama yansıtma) | ✓ |
| Su bardağı / G-kuvvet (hareket sensörü) | ✓ |
| Sürüş kaydı, rota haritası, skor | ✓ |
| Hayalet yarış, yol hafızası, yorgunluk bekçisi (ekran uyarılarıyla) | ✓ |
| Rota: Apple / Google Haritalar, Yandex, Waze; Ev/İş, park yeri | ✓ |
| Yedek indir / yükle (JSON) | ✓ |
| Widget, CarPlay, arka planda çalışma, OBD | ✗ (iPhone tarayıcıya izin vermez) |

**Açmak için bir kez yapılacak ayar (Netlify):**
1. Netlify → site → *Site configuration → Environment variables → Add a variable*.
2. Anahtar `KOKPIT_SIFRE`, değer en az 6 karakterlik şifren. Kaydet.
3. *Deploys → Trigger deploy → Deploy site* (değişken ancak yeni yayında etkinleşir).

Şifre tanımlı değilse sayfa kendini kapalı tutar (503). Şifreyi değiştirmek tüm eski
oturumları geçersiz kılar. Çıkış: Ayarlar › *Çıkış yap*.

**iPhone'da:** Safari ile adresi aç → şifreyi gir → *Paylaş › Ana Ekrana Ekle*. Ana ekrandaki
simgeden ilk açılışta şifreyi bir kez daha gir (iOS bu uygulamaya ayrı çerez kutusu verir).
İlk sürüşte konum ve hareket izinlerine *İzin Ver* de.

Kod: `public/kokpit/app/` (bağımlılıksız ES modülleri), kilit: `netlify/edge-functions/kokpit-kilit.js`.
Testler: `node --test kokpit/web-test/core.test.mjs` ve `node --test kokpit/web-test/kilit.test.mjs`.
Ekran görüntüsü için örnek veri: adresin sonuna `?demo=home|drive|hud|trip|trips|route|settings`.

## Veri ve gizlilik

- Hava durumu: [Open-Meteo](https://open-meteo.com) — API anahtarı yok. Ücretsiz katman **ticari olmayan** kullanım içindir;
  uygulamayı ücretli satacak veya reklam koyacaksanız Open-Meteo'nun ticari planına geçin.
- Sunucu, hesap, reklam, analiz yok. Gizlilik politikası: [`src/pages/kokpit/gizlilik.astro`](../src/pages/kokpit/gizlilik.astro).

## Yapı

```
kokpit/
├── android/app/src/main/java/com/mutemetkafasi/kokpit/
│   ├── data/      hava durumu (Open-Meteo), konum, yolculuk takibi, ayarlar
│   ├── ui/        telefon uygulaması (Compose)
│   ├── widget/    ana ekran widget'ları (Glance)
│   ├── car/       Android Auto ekranları ve kart çizici
│   └── work/      30 dakikada bir arka plan yenileme
└── store/         mağaza simgesi ve ekran görüntüleri
```
