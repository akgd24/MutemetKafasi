# İş 4 – Ses işleme şablonu (taslak)

Hazırlayan: Ece Güneş (ses-duzenleme) · Tarih: 5 Aralık 2026 · Durum: **taslak, patron onayı bekliyor**
Mastering bölümüne Deniz Kurt (mix-mastering) katkı verecek.

## Dosyalar

| Dosya | Ne işe yarar |
|---|---|
| `sanal-ofis/isler/2026-12-hafta-2/ses/isle.sh` | Asıl işleme betiği (profil: `konusma` ya da `vokal`) |
| `sanal-ofis/isler/2026-12-hafta-2/ses/test-sinyali-uret.sh` | Gürültülü sentetik test kaydı üretir |

Gereken araçlar: `ffmpeg` (6.1 ile denendi), `ffprobe`, `jq`, `bc`.

## Nasıl çalıştırılır

```bash
cd sanal-ofis/isler/2026-12-hafta-2/ses
./isle.sh <kayit.wav> konusma            # video / Shorts seslendirmesi
./isle.sh <vokal.wav> vokal              # rap vokali, mix öncesi temizlik
./isle.sh <kayit.wav> konusma <cikis_dizini>   # çıktı dizini isteğe bağlı
```

- Çıktı varsayılan olarak girişin yanındaki `islenmis/` klasörüne yazılır.
- **Orijinal dosya hiçbir zaman değiştirilmez.** Çıktı yeni adla yazılır (`<ad>_konusma.wav`, `<ad>_vokal_temiz.wav`); aynı adla dosya varsa üzerine yazılmaz, zaman damgalı yeni ad verilir.
- Betik işlemeden önce ve sonra loudness ölçümünü (LUFS, dBTP, LRA, tepe, süre) tablo hâlinde yazdırır.
- Çalıştırılan `ffmpeg` komutları ekrana basılır ve `<çıktı>.komutlar.txt` dosyasına kaydedilir; aynı işlem betik olmadan da tekrarlanabilir.
- Ayarlar ortam değişkeniyle değiştirilebilir, örnek:
  `SESSIZLIK_ESIK=-40dB SESSIZLIK_SURE=0.5 K_NR=15 ./isle.sh kayit.wav konusma`

## Profil 1: `konusma` (video ve Shorts seslendirmesi)

Zincir sırası önemli: önce temizlik, sonra kısaltma, sonra seviye.

| # | Filtre | Varsayılan ayar | Ne yapar | Değişken |
|---|---|---|---|---|
| 1 | `aresample` | 48000 Hz | Video standardı örnekleme hızına çevirir | `ORNEKLEME` |
| 2 | `highpass` | 80 Hz, 2 kutup | Uğultu, masa/stand titreşimi, rüzgâr gümbürtüsünü keser | `K_HIGHPASS` |
| 3 | `lowpass` | 16 kHz | Üst tıslamayı keser (konuşma anlaşılırlığına etkisi yok) | `K_LOWPASS` |
| 4 | `afftdn` | nr=12 dB, nf=-50 dB, tn=1 | FFT tabanlı gürültü azaltma; `tn=1` gürültü tabanını kayıt boyunca izler (klima, fan) | `K_NR`, `K_NF` |
| 5 | `adeclick` | varsayılan | Ağız şapırtısı, tık seslerini yumuşatır | – |
| 6 | `silenceremove` | eşik -45 dB, 0,6 sn'den uzun boşluklar 0,35 sn'ye iner; baştaki sessizlik 0,15 sn'ye iner | Uzun duraksamaları kısaltır, temposu artar; kelime arası doğal boşluklara dokunmaz | `SESSIZLIK_ESIK`, `SESSIZLIK_SURE`, `SESSIZLIK_BIRAK` |
| 7 | `deesser` | i=0.4, m=0.5, f=0.5 | "s", "ş" sertliğini yumuşatır | `K_DEESS` |
| 8 | `dynaudnorm` | f=250 ms, g=15, p=0.9, m=8 | Kısık/yüksek cümleleri birbirine yaklaştırır (mikrofondan uzaklaşma vb.) | – |
| 9 | `acompressor` | -20 dB eşik, 4:1, 5/120 ms, +4 dB | Hece bazında dinamiği sıkılaştırır, ses "önde" durur | – |
| 10 | `alimiter` | tavan 0.5 (-6 dBFS) | Tepe/ortalama oranını düşürür; loudnorm'un doğrusal (linear) modda -14 LUFS'e ulaşabilmesi için gerekli | `K_LIMIT` |
| 11 | `loudnorm` (2 geçiş) | I=-14 LUFS, TP=-1 dBTP, LRA=11, linear=true | 1. geçiş ölçer, 2. geçiş ölçülen değerlerle tek bir kazançla hedefe getirir (pompalama yapmaz) | `HEDEF_I`, `HEDEF_TP`, `HEDEF_LRA` |

**Dışa aktarım:**

| Biçim | Ayar | Kullanım |
|---|---|---|
| WAV | PCM 24 bit, 48 kHz | Ana kopya, video kurgusuna (montaj) girecek dosya |
| M4A | AAC 192 kb/s, 48 kHz, `+faststart` | Doğrudan yükleme, Shorts/Instagram, paylaşım |
| MP3 | 192 kb/s, 44,1 kHz | Genel amaçlı, podcast tarzı dağıtım |

M4A ve MP3, işlenmiş WAV'dan üretilir (zincir iki kez çalışmaz).

Not: -14 LUFS / -1 dBTP hedefi YouTube ve sosyal medya için yaygın kullanılan değerdir; platformların güncel normalizasyon değerleri **kontrol edilmeli** (platform yardım sayfaları). Platformlar daha yüksek sesli içeriği zaten kısar; daha düşük hedef gerekirse `HEDEF_I=-16` ile çalıştırılır.

Not 2: Video kurgusunda müzik/efekt eklenecekse, son -14 LUFS ayarı **toplam miks** üzerinde yapılmalı. O durumda seslendirme bu profille işlenir, son miks ölçümü kurgu sonrası tekrar alınır.

## Profil 2: `vokal` (rap vokali, mix öncesi temizlik)

Amaç Deniz'e temiz, zamanlaması bozulmamış, yeterli boşluk payı (headroom) bırakılmış bir vokal teslim etmek. Bu yüzden bilinçli olarak **yapılmayanlar**:

- **Sessizlik kesilmez** (`silenceremove` yok): vokal beat ile senkron kalmalı; süre girişle birebir aynı kalır.
- **Kompresör, loudnorm, limiter yok**: dinamik ve ses yüksekliği mix/mastering kararıdır (Deniz).
- De-esser hafif tutuldu; asıl de-ess mix içinde yapılır.

| # | Filtre | Varsayılan ayar | Ne yapar | Değişken |
|---|---|---|---|---|
| 1 | `aresample` | 48000 Hz | Proje örnekleme hızı | `ORNEKLEME` |
| 2 | `highpass` | 70 Hz, 2 kutup | Rumble/uğultu temizliği; vokalin gövdesini korumak için konuşmadan daha düşük | `V_HIGHPASS` |
| 3 | `afftdn` | nr=8 dB, nf=-55 dB, tn=1 | Daha hafif gürültü azaltma (artefakt/"su altı" sesi riski düşük) | `V_NR`, `V_NF` |
| 4 | `adeclick` | varsayılan | Tık/şapırtı temizliği | – |
| 5 | `deesser` | i=0.25 | Hafif sibilans yumuşatma | `V_DEESS` |
| 6 | `volume` | tepe -6 dBFS'e getirir | 1. geçişte temizlik sonrası tepe ölçülür, 2. geçişte sabit kazanç uygulanır (dinamik değişmez) | `V_TEPE` |

Çıktı: WAV, PCM 24 bit, 48 kHz (kanal sayısı korunur). Beat de 48 kHz değilse Deniz'le örnekleme hızı uyumu **kontrol edilmeli**.

## Test sonucu (5 Aralık 2026)

**Test sinyali:** `test-sinyali-uret.sh` ile üretildi: örnek TTS konuşma kaydı (`ornek-mms.wav`, 16 kHz, 9,7 sn) iki kez, farklı seviyelerde (-8 dB ve -14 dB, kısık/yüksek cümle benzetimi), aralarında ve başta 2'şer saniye sessizlik; tamamına pembe gürültü (genlik 0.02) ve -38 dB'lik 50 Hz şebeke uğultusu eklendi. Süre 23,39 sn.

```
./test-sinyali-uret.sh ornek-mms.wav test-kayit.wav
./isle.sh test-kayit.wav konusma
./isle.sh test-kayit.wav vokal
```

**`konusma` profili:**

```
ONCE   | -31.93 LUFS | -9.94 dBTP | 8.60 LU | tepe  -9.9 dBFS | 23.39 sn | test-kayit.wav
SONRA  | -13.97 LUFS | -0.95 dBTP | 2.90 LU | tepe  -1.4 dBFS | 19.04 sn | test-kayit_konusma.wav
SONRA  | -13.99 LUFS | -0.98 dBTP | 3.00 LU | tepe  -1.2 dBFS | 19.04 sn | test-kayit_konusma.m4a
SONRA  | -14.23 LUFS | -1.18 dBTP | 2.90 LU | tepe  -1.2 dBFS | 19.07 sn | test-kayit_konusma.mp3
Kontrol: cikti -13.97 LUFS, hedef -14 LUFS (+-1 LU icinde) - TAMAM
```

- Hedef tuttu: -13,97 LUFS, -0,95 dBTP (tolerans içinde; AAC/MP3 kodlaması ±0,25 dB oynatıyor).
- Sessizlik kısaltma 4,35 sn kazandırdı (23,39 sn → 19,04 sn).
- LRA 8,6 → 2,9 LU: kısık ve yüksek cümleler eşitlendi.

**`vokal` profili:**

```
ONCE   | -31.93 LUFS | -9.94 dBTP | 8.60 LU | tepe -9.9 dBFS | 23.39 sn | test-kayit.wav
SONRA  | -28.97 LUFS | -5.99 dBTP | 8.90 LU | tepe -6.0 dBFS | 23.39 sn | test-kayit_vokal_temiz.wav
```

- Süre birebir korundu (senkron bozulmaz), dinamik (LRA) korundu, tepe -6 dBFS.
- Sessiz bölümde (0,2–1,8 sn) gürültü RMS: -47,4 dB → -50,1 dB, üstelik +3 dB kazanç uygulandıktan sonra; yani net gürültü azalması yaklaşık 5,7 dB.

**Güvenlik kontrolleri:** Orijinal test dosyasının md5 özeti işlemden önce ve sonra aynı (`OK`). Aynı komut ikinci kez çalıştırılınca var olan çıktı ezilmedi, `_20261205-202124` ekli yeni dosya yazıldı. Olmayan dosya ve geçersiz profil için betik açık hata mesajıyla durdu.

**Test sınırı:** Sentetik sinyal ve TTS sesi gerçek mikrofon kaydının yerini tutmaz. Gerçek kayıt gelince ilk 30 saniyede kulakla kontrol edilmeli: `afftdn` fazla gelirse "su altı / metalik" ses olur (`K_NR` düşürülür); `silenceremove` nefesleri ya da cümle sonlarını yiyorsa `SESSIZLIK_ESIK=-50dB` ya da `SESSIZLIK_BIRAK=0.5` denenir.

## Elle tekrarlama (betik olmadan)

Testte üretilen komut kaydı (`*.komutlar.txt`) birebir şu yapıdadır; `measured_*` değerleri her kayıt için 1. geçişten gelir:

```bash
# 1. geçiş: ölçüm
ffmpeg -i GIRIS.wav -af "aresample=48000,highpass=f=80:poles=2,lowpass=f=16000,afftdn=nr=12:nf=-50:tn=1,adeclick,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.15:stop_periods=-1:stop_duration=0.6:stop_threshold=-45dB:stop_silence=0.35:detection=rms:window=0.03,deesser=i=0.4:m=0.5:f=0.5:s=o,dynaudnorm=f=250:g=15:p=0.9:m=8,acompressor=threshold=-20dB:ratio=4:attack=5:release=120:makeup=4,alimiter=limit=0.5:attack=3:release=60:level=disabled,loudnorm=I=-14:TP=-1:LRA=11:print_format=json" -f null -

# 2. geçiş: işleme (test kaydında ölçülen değerlerle)
ffmpeg -i GIRIS.wav -af "<aynı zincir>,loudnorm=I=-14:TP=-1:LRA=11:measured_I=-18.67:measured_TP=-6.02:measured_LRA=3.00:measured_thresh=-28.99:offset=-0.09:linear=true:print_format=summary,aresample=48000" -c:a pcm_s24le -ar 48000 CIKTI_konusma.wav

# Dışa aktarım
ffmpeg -i CIKTI_konusma.wav -c:a aac -b:a 192k -ar 48000 -movflags +faststart CIKTI_konusma.m4a
ffmpeg -i CIKTI_konusma.wav -c:a libmp3lame -b:a 192k -ar 44100 CIKTI_konusma.mp3

# Vokal
ffmpeg -i VOKAL.wav -af "aresample=48000,highpass=f=70:poles=2,afftdn=nr=8:nf=-55:tn=1,adeclick,deesser=i=0.25:m=0.5:f=0.5:s=o,volumedetect" -f null -
ffmpeg -i VOKAL.wav -af "aresample=48000,highpass=f=70:poles=2,afftdn=nr=8:nf=-55:tn=1,adeclick,deesser=i=0.25:m=0.5:f=0.5:s=o,volume=<-6 - olculen_tepe>dB" -c:a pcm_s24le -ar 48000 VOKAL_vokal_temiz.wav
```

## Kayıt alan kişiye öneriler (kayıt gelmeden)

- WAV, 48 kHz, 24 bit; tepe -12 / -6 dBFS arası (kırpılma olmasın, kırpılmış kayıt sonradan kurtarılamaz).
- Kayıt başında 3–5 sn tamamen sessiz "oda tonu" bırakılsın (gürültü azaltma bunu öğrenir).
- Rap vokalinde her take ayrı dosya; beat ile aynı başlangıç noktasından kaydedilsin.

## Açık noktalar

- Gerçek kayıt ve beat henüz yok (plandaki "Ses pilotu için girdi" sorusu patronda). Ayarlar gerçek kayıtla ince ayar ister.
- Platform loudness değerleri (-14 LUFS) yaygın değer olarak alındı, güncel değerler kontrol edilmeli.
- Rap vokalinin mix'e teslim tepe seviyesi (-6 dBFS) ve 48 kHz, Deniz'in tercihine göre değişebilir.

## Devir

- Deniz Kurt (mix-mastering): `vokal` profili çıktısı (24 bit/48 kHz, tepe -6 dBFS, dinamik ve süre korunmuş) mix girdisi olarak uygun mu; mastering hedefi (LUFS/dBTP) ve beat örnekleme hızı bu belgeye eklenmeli.
- Baran Tekin (rap-soz-yazari): kayıt alınırken yukarıdaki kayıt önerileri iletilsin.
