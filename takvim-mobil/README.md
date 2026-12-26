# Vişne Takvimi: Android uygulaması

`public/takvim/` klasöründeki uygulamanın Capacitor ile telefon paketi. Kaynak tektir; ekran ve hesap değişiklikleri orada yapılır.
Web sürümünden farkı: hatırlatmalar telefonun alarm sistemine kurulur, uygulama kapalıyken de saat 09.00'da gelir.

## APK üretme

Gerekenler: Node 24+, JDK 21, Android SDK (platform 37).

```
cd takvim-mobil
npm ci
npm run hazirla
export VISNE_ANAHTAR=/yol/visne.jks VISNE_PAROLA=...
cd android && ./gradlew assembleRelease
```

Çıktı: `android/app/build/outputs/apk/release/app-release.apk`

- **İmza anahtarı depoda yoktur, eklemeyin.** Aynı anahtarla imzalanmayan sürüm eskisinin üstüne kurulamaz.
- Her yeni sürümde `android/app/build.gradle` içindeki `versionCode` bir artırılır.

## iPhone

iPhone'da ana ekrana eklenen web sürümü (`/takvim/`) kullanılır; kesin hatırlatma için Ayarlar'dan telefon takvimine aktarılır.
Gerçek iOS paketi için ücretli Apple Developer üyeliği ve Mac (veya macOS derleme sunucusu) gerekir. Uygulama kodu iOS'ta da
çalışacak eklentileri kullanır, ancak iOS bekleyen bildirimi 64 ile sınırlar; `alarmlariKur` içindeki 400 sınırı düşürülmelidir.
