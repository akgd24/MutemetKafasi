# Kokpit'i Mac olmadan iPhone'a kurmak (TestFlight)

Derleme Codemagic'in Mac'lerinde yapılır; uygulama TestFlight üzerinden iPhone'a kurulur.

## 1. Apple Developer hesabı (bir kez)
1. https://developer.apple.com/programs → **Enroll** (yıllık 99 $). Onay birkaç saat ile 2 gün sürebilir.
2. **Certificates, Identifiers & Profiles → Identifiers → App Groups → +**
   `group.com.mutemetkafasi.kokpit` oluştur.
3. **Identifiers → App IDs → +** iki kimlik oluştur, ikisinde de **App Groups** yeteneğini aç ve yukarıdaki grubu seç:
   - `com.mutemetkafasi.kokpit` (uygulama)
   - `com.mutemetkafasi.kokpit.widgets` (widget)
4. https://appstoreconnect.apple.com → **Uygulamalar → + → Yeni uygulama**: Platform iOS, ad "Kokpit",
   paket kimliği `com.mutemetkafasi.kokpit`, SKU `kokpit`.
5. **App Store Connect → Kullanıcılar ve Erişim → Entegrasyonlar → App Store Connect API → +**
   Rol: **App Manager**. İndirilen `.p8` dosyasını, **Issuer ID** ve **Key ID**'yi sakla (`.p8` yalnızca bir kez indirilebilir).

## 2. Codemagic (bir kez)
1. https://codemagic.io → GitHub ile giriş yap → `akgd24/MutemetKafasi` deposunu ekle.
2. **Team settings → Integrations → App Store Connect → Connect**: anahtar adı **Kokpit**, Issuer ID, Key ID ve `.p8` dosyası.
3. Uygulama ayarlarında **codemagic.yaml** kullanımını seç; `kokpit-ios-testflight` iş akışı görünür.
4. **Start new build** → dal `claude/keen-cray-demetr`.

Derleme ~15 dk sürer, sonra uygulama TestFlight'a yüklenir (Apple'ın işlemesi 10–30 dk daha).

## 3. iPhone'a kurulum
1. App Store Connect → Kokpit → **TestFlight → Dahili test** grubuna kendini ekle.
2. iPhone'a App Store'dan **TestFlight** uygulamasını indir, aynı Apple kimliğiyle giriş yap.
3. TestFlight'ta Kokpit görünür → **Yükle**.

## 4. CarPlay ve otomasyonlar
- Widget: ana ekrana uzun bas → **+** → Kokpit → **Widget'ım**. iOS 26+'da CarPlay'de widget sayfasında da çıkar.
- Kestirmeler → Otomasyon → **CarPlay** → *Bağlandığında* → **Başlangıç sesini çal**;
  *Bağlantı kesildiğinde* → **Park yerini kaydet**.
