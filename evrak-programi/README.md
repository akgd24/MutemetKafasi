# Mühürdar

Fuşya tonlarında dijital evrak programı. Windows'a kurulur, kendi penceresinde açılır; tarayıcı, sunucu ve internet istemez.
MutemetKafası sitesinin parçası değildir; `astro build` bu klasörü yayına almaz.

## Gizlilik

- Kayıtlar AES-256-GCM ile şifrelidir. Anahtar Windows hesabına bağlanır (DPAPI); parola konursa ayrıca PBKDF2 ile sarılır.
- Programın ağa çıkışı kapalıdır: sayfa kuralı (CSP), istek süzgeci ve alan adı çözümünün kapatılması. Otomatik güncelleme yoktur.
- Kilitlenince sayfa yeniden yüklenir, anahtar bellekten silinir. Windows kilitlenince (parola varsa) program da kilitlenir.
- Windows yeniden kurulursa kayıtlar yalnızca yedekten döner. Parola unutulursa veri açılamaz.

## Derleme ve sınama

```bash
npm ci && npm test && cd masaustu && npm ci && npm test && npm run basla
```

Kurulum dosyasını (`masaustu/dist/Muhurdar-Kurulum-*.exe`) `.github/workflows/muhurdar.yml` Windows'ta üretir, kurar, dener ve kaldırır.
Dosya imzasızdır; Windows ilk açılışta uyarır.

## Excel

Kişiler, bölüm satırları (izin, icra, aile…), evrak defteri ve hatırlatmalar `.xlsx` olarak alınır, düzenlenip geri yüklenebilir. Kendi listeleriniz
sütun başlıklarından tanınır. Geri yükleme hiçbir kaydı silmez; boş hücre mevcut bilgiyi değiştirmez. Excel dosyası şifreli değildir.

## Ortak çalışma

Kurum ağındaki ortak bir klasör (`\\\\sunucu\\ortak\\…`) üzerinden yürür; sunucu programı ve internet gerekmez. Klasöre yalnızca grup anahtarıyla
şifrelenmiş dosyalar yazılır (`src/ortak.js`). Değişiklikler alan alan birleştirilir; aynı alan iki yerde değiştiyse son eşitlenen kalır.
Gruptan birini çıkarmak için yeni klasör ve yeni parolayla yeni bir ortak çalışma başlatın: eski parolayı bilen, eski klasörü okuyabilir.

## Dosyalar

| Dosya | İş |
| --- | --- |
| `src/cekirdek.js` | Tarih, TC/IBAN denetimi, süzgeç, hatırlatma ve takvim kuralları (saf işlevler) |
| `src/okuyucu.js` | Biçimlerden metin çıkarma, taranmış belgede yazı tanıma |
| `src/depo.js` | Şifreli yerel depo ve yedek |
| `src/excel.js`, `src/ortak.js` | Excel alma/verme; ortak klasör eşitlemesi |
| `src/muhur.js` | Dosya özetinden mühür deseni |
| `src/uygulama.js`, `src/stil.css` | Arayüz |
| `derle.mjs` | Her şeyi tek dosyaya gömer |
| `masaustu/ana.cjs`, `kopru.cjs` | Pencere, saat yanındaki simge, bildirimler, sayfaya açılan sınırlı köprü |
| `masaustu/bekci.cjs` | Vadesi gelen bildirimin seçimi (saf işlevler) |

## Okunan biçimler

PDF (taranmış olanlar dâhil), DOCX, XLSX, PPTX, ODT/ODS/ODP, UDF, EYP, EPUB, ZIP, EML, HTML/MHT, RTF, CSV, düz metin,
PNG/JPG/WEBP/BMP/GIF. Eski DOC/XLS/PPT/MSG kabaca okunur. Diğerleri (HEIC, TIFF, RAR…) içi okunmadan saklanır.
UDF ve EYP desteği biçimin ZIP yapısına dayanır; resmî teknik kılavuzla ve gerçek kurum dosyalarıyla sınanmadı.

## Sürelerin dayanağı

Süreler öneridir, her evrakta değiştirilebilir (`TURLER`, `src/cekirdek.js`): haciz yazısına cevap 7 gün (İİK m.355, m.89),
bordro/SGK belgesi 10 yıl (5510 m.86), fatura 5 yıl (VUK m.253), kimlik kartı 10 yıl, dil belgesi 5 yıl. Resmî tatiller hesaba katılmaz.
