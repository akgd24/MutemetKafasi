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
