# Kokpit — Araç widget uygulaması

Saat, hava durumu, anlık hız ve yolculuk özeti gösteren; **Android Auto**, **Apple CarPlay**,
Android ana ekranı ve iPhone ana/kilit ekranında çalışan widget uygulaması.

| Platform | Nerede görünür | Teknoloji |
|---|---|---|
| Android telefon | Uygulama + 3 ana ekran widget'ı (Saat, Hava, Son yolculuk) | Kotlin, Jetpack Compose, Glance |
| Android Auto | Uygulama listesinde **Kokpit** (Hava kategorisi): hava, hız ve gün ışığı kartları | Car App Library 1.7 |
| iPhone | Uygulama + widget'lar (ana ekran, kilit ekranı) | Swift, SwiftUI, WidgetKit |
| CarPlay (iOS 26+) | CarPlay panosunun widget sayfası | WidgetKit (`systemSmall`) |

## Tasarım

- **Gece sürüşüne uygun grafit zemin** (`#0A0C10`), göz yormayan kartlar (`#13161C`, 28 pt köşe).
- **Tek vurgu rengi**: Kehribar (varsayılan; gösterge ışığı gibi geceleri okunur), Nane, Buz, Gül.
  Seçilen renk telefon, widget ve araç ekranında aynıdır.
- **Büyük, sabit genişlikli rakamlar** (tabular numerals): değer değişirken titremez, tek bakışta okunur.
- **İbresiz gösterge**: 240°'lik dolan yay; Android Auto'nun şablon kısıtlarına rağmen aynı görünüm
  için kartlar bitmap olarak çizilip şablonlara verilir.
- Örnek görüntüler: [`store/`](store/) klasöründe.

## Hız ve devir

| Veri | Kaynak | Gerekli |
|---|---|---|
| Hız | 1) OBD-II adaptörü → 2) aracın hız sensörü (Android Auto) → 3) telefonun GPS'i | Hiçbiri (GPS her zaman var) |
| Motor devri | OBD-II adaptörü (PID `010C`) | ELM327 uyumlu Bluetooth OBD-II adaptörü (~200–500 TL) |

Android Auto ve CarPlay, üçüncü taraf uygulamalara motor devrini **vermez**; Android Auto yalnızca hızı,
yakıt seviyesini ve kilometreyi açar. Bu yüzden devir göstergesi için adaptör gerekir: direksiyonun altındaki
OBD soketine takılır, telefonla bir kez eşleştirilir, sonra Kokpit'te *Sürüş → Devir* satırından seçilir.
Android Auto açılınca veya telefonda sürüş başlayınca adaptöre kendiliğinden bağlanılır.
Ekranda hızın kaynağı küçük bir etiketle gösterilir (GPS / ARAÇ / OBD).

> iOS'ta devir şimdilik yok: iPhone, Bluetooth Classic adaptörlere bağlanamaz; BLE (Bluetooth 4.0) adaptör
> desteği ayrı bir adım olarak eklenebilir.

## Widget editörü, Garaj, Park ve sesler

**Widget editörü (Widget sekmesi):** Araç fotoğrafı, plaka, yazı, saat, tarih, konum, hava, geri sayım ve
sticker öğeleriyle kendi widget'ını tasarla. Öğeleri parmakla sürükle, iki parmakla büyüt; renk, yazı biçimi
ve arka plan (renk geçişi, canlı sahne karesi ya da kendi fotoğrafın) seç. 12 hazır şablon var: araç, saat,
geri sayım, yıl dönümü, Yılbaşı, 23 Nisan, 29 Ekim, 14 Şubat. Etkin tasarım şurada görünür:
- Android: ana ekrandaki "Kokpit · Widget'ım" widget'ı ve Android Auto ana ızgarası
- iPhone: "Kokpit · Widget'ım" widget'ı; iOS 26+'da CarPlay panosu

**Garaj:** Birden çok araç profili. Fotoğrafını seçtiğin aracın arka planı telefonda otomatik silinir
(Android: ML Kit, iPhone: Vision; fotoğraf hiçbir yere gönderilmez). Her araç için plaka, aracın
Bluetooth'u, OBD-II adaptörü, başlangıç ve bitiş sesi.

**Sesler:** 6 hazır ses (Kokpit için sentezlendi, telifsiz), sesli karşılama (yazdığın metin okunur) ya da
kendi ses dosyan.
- Android: telefon aracın Bluetooth'una bağlanınca başlangıç sesi araç hoparlöründen çalar; o araç etkin olur.
- iPhone: iOS, uygulamaların CarPlay bağlantısını algılamasına izin vermez. Kestirmeler → Otomasyon →
  CarPlay → "Bağlandığında" → **Başlangıç sesini çal** eylemini ekle (bir kez).

**Park:** Araç Bluetooth'u kopunca ya da sürüş bitince park yeri kendiliğinden kaydedilir (Android).
iPhone'da Kestirmeler → Otomasyon → CarPlay → "Bağlantı kesildiğinde" → **Park yerini kaydet**.
Uzaklık, park süresi, not, yürüyüş yol tarifi ve paylaşım. Kokpit arka planda konum istemez; Android'de
otomatik kayıt, son 15 dakikada sürüş takibi açıksa çalışır.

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

Widget'lara GIF/video koymak platformlarca engellenir: Android ana ekran widget'ları ve iOS widget'ları
yalnızca durağan görsel çizer; Android Auto ve CarPlay ise sürüş güvenliği nedeniyle hareketli içeriğe izin vermez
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

## iOS / CarPlay

Mac ve Xcode 26 gerekir.

```bash
brew install xcodegen
cd kokpit/ios
xcodegen            # Kokpit.xcodeproj oluşturur
open Kokpit.xcodeproj
```

1. `project.yml` içindeki `DEVELOPMENT_TEAM` alanına Apple Developer Team ID'nizi yazın, `xcodegen`'i tekrar çalıştırın.
2. Apple Developer hesabında **App Group** oluşturun: `group.com.mutemetkafasi.kokpit`
   (uygulama ile widget bu grup üzerinden veri paylaşır).
3. Xcode → Product → Archive → App Store Connect'e yükleyin.
4. **CarPlay:** iOS 26'dan itibaren `systemSmall` widget'lar CarPlay panosunda otomatik gösterilir;
   ayrı bir CarPlay yetkisi (entitlement) başvurusu gerekmez. Kullanıcı widget'ı iPhone'a ekler,
   arabada CarPlay ekranını sola kaydırıp widget sayfasından Kokpit'i seçer.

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
├── ios/
│   ├── Shared/    tema, hava durumu, paylaşılan depo (uygulama + widget)
│   ├── App/       SwiftUI uygulaması ve yolculuk takibi
│   └── Widgets/   WidgetKit widget'ları (iPhone + CarPlay)
└── store/         mağaza simgesi ve ekran görüntüleri
```
