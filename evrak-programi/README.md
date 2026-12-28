# Mühürdar

Fuşya tonlarında, tek HTML dosyası olarak çalışan dijital evrak programı. Kurulum, sunucu ve internet istemez.
MutemetKafası sitesinin parçası değildir; `astro build` bu klasörü yayına almaz.

## Kullanım

`Muhurdar.html` dosyasını Chrome, Edge ya da Firefox ile açın. Veriler o tarayıcıda, AES-256-GCM ile şifreli
durur. Sayfanın güvenlik kuralı (CSP) ağ bağlantısını kapatır. Parola unutulursa veri açılamaz.
Tarayıcı verisi temizlenirse kayıtlar da gider: düzenli yedek alın.

## Derleme ve sınama

```bash
npm ci && npm test && npm run build
```

Çıktı: `dist/Muhurdar.html`.

## Dosyalar

| Dosya | İş |
| --- | --- |
| `src/cekirdek.js` | Tarih, TC/IBAN denetimi, süzgeç, hatırlatma ve takvim kuralları (saf işlevler) |
| `src/okuyucu.js` | Biçimlerden metin çıkarma, taranmış belgede yazı tanıma |
| `src/depo.js` | Şifreli yerel depo ve yedek |
| `src/muhur.js` | Dosya özetinden mühür deseni |
| `src/uygulama.js`, `src/stil.css` | Arayüz |
| `derle.mjs` | Her şeyi tek dosyaya gömer |

## Program kapalıyken bildirim (Windows)

Bildirimler ekranındaki "Yardımcıyı indir" düğmesi `Muhurdar-Bildirim-Kur.cmd` dosyasını verir. Dosya, yönetici izni istemeden
5 dakikada bir çalışan bir zamanlanmış görev kurar (`windows/kur.ps1`, `windows/bekci.ps1`). Tarihler değişince program
İndirilenler'e `muhurdar-plan.json` bırakır; yardımcı bunu alır, Windows hesabına bağlı şifrelemeyle (DPAPI) saklar ve inen dosyayı siler.
Kaldırmak için kurulum dosyasını yeniden açıp K yazın.
Sınama: `pwsh -File test/yardimci.ps1 <kurulum.cmd> <geçici klasör>`. Zamanlama gerçek PowerShell 7 ile sınanır; Windows
komutları taklittir, Windows üzerinde denenmemiştir.

## Okunan biçimler

PDF (taranmış olanlar dâhil), DOCX, XLSX, PPTX, ODT/ODS/ODP, UDF, EYP, EPUB, ZIP, EML, HTML/MHT, RTF, CSV, düz metin,
PNG/JPG/WEBP/BMP/GIF. Eski DOC/XLS/PPT/MSG kabaca okunur. Diğerleri (HEIC, TIFF, RAR…) içi okunmadan saklanır.
UDF ve EYP desteği biçimin ZIP yapısına dayanır; resmî teknik kılavuzla ve gerçek kurum dosyalarıyla sınanmadı.

## Sürelerin dayanağı

Süreler öneridir, her evrakta değiştirilebilir (`TURLER`, `src/cekirdek.js`): haciz yazısına cevap 7 gün (İİK m.355, m.89),
bordro/SGK belgesi 10 yıl (5510 m.86), fatura 5 yıl (VUK m.253), kimlik kartı 10 yıl, dil belgesi 5 yıl. Resmî tatiller hesaba katılmaz.
