# Video ses standardı (Shorts, Reels, uzun video)

Hazırlayan: Ece Güneş (ses-duzenleme). Müzik yatağı bölümü: Deniz Kurt (mix-mastering) bakışıyla.
Tarih: 2026-12-06. Durum: **TASLAK**. Patron onayı olmadan yayına esas alınmaz.

Kapsam: Chatterbox Multilingual (MIT) ile üretilen TTS konuşması, motorun JS ile sentezlediği müzik yatağı ve efektler.
Patron beat ya da ses kaydı göndermiyor. Gerçek kişi sesi klonlanmaz.

Denetim: `python3 ses/ses-denetim.py <video.mp4> [cikti/<bolum>/zaman-cizelgesi.json]`. Sonuç GEÇTİ ya da KALDI çıkar. Eşikler aşağıdaki tablolarla aynıdır.

---

## 1. Konuşma zinciri (vuruş başına, zaman çizelgesinden ÖNCE)

Sıra önemli. Zamanı değiştiren her işlem zaman çizelgesi kurulmadan önce yapılır. Çizelgeden sonra yalnızca zamanı değiştirmeyen işlemler uygulanır. Kaymayı önleyen kural budur.

| # | Adım | Değer | ffmpeg |
|---|------|-------|--------|
| 1 | Highpass | 80 Hz, 2 kutup | `highpass=f=80:poles=2` |
| 2 | Kenar sessizliği kırpma | baş -42 dB (20 ms pay), son -42 dB (60 ms pay) | `silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.06,areverse` |
| 3 | Vuruş içi uzun durak | 0,3 sn'den uzun durak 0,22 sn'ye iner | `silenceremove=stop_periods=-1:stop_duration=0.3:stop_threshold=-40dB:stop_silence=0.22` |
| 4 | Hız (isteğe bağlı) | 1,12 (perde korunur) | `atempo=1.12` |
| 5 | Kenar fade | 10–20 ms giriş ve çıkış (motor: 18 ms) | `afade=t=in:d=0.015,areverse,afade=t=in:d=0.015,areverse` |

Birleşik konuşma izinde (çizelgeden sonra, zaman korunur):

| # | Adım | Değer | ffmpeg |
|---|------|-------|--------|
| 6 | De-esser | orta | `deesser=i=0.4:m=0.5:f=0.5:s=o` |
| 7 | Hafif kompresör | -20 dB eşik, 2,5:1, 5/120 ms, +2 dB | `acompressor=threshold=-20dB:ratio=2.5:attack=5:release=120:makeup=2` |

Tek vuruşu elle işlemek için:
```
ffmpeg -i vurus-ham.wav -af "highpass=f=80:poles=2,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.06,areverse,silenceremove=stop_periods=-1:stop_duration=0.3:stop_threshold=-40dB:stop_silence=0.22,atempo=1.12,afade=t=in:d=0.015,areverse,afade=t=in:d=0.015,areverse" -ar 44100 -ac 1 -c:a pcm_s16le vurus-islenmis.wav
```
Yasak olanlar: çizelgeden sonra `silenceremove`, `dynaudnorm` ya da `atempo` kullanılmaz, çünkü senkronu bozar. Gürültü azaltma (`afftdn`) TTS'te gereksizdir. Yalnızca mikrofon kaydında kullanılır (`isle.sh konusma`).

`uret-v2.mjs` bugün 1–7. adımları bu değerlerle zaten uyguluyor (fade 18 ms). Bu belge mevcut durumu standart olarak sabitliyor.

## 2. Vuruşlar arası boşluk

| Durum | Hedef | İzinli aralık |
|-------|-------|---------------|
| Cümle içi (virgül, iki nokta, noktalama yok) | 0,20 sn | 0,15–0,25 |
| Cümle sonu (. ? !) | 0,38 sn | 0,35–0,45 |
| Kapanış kartı ya da sahne geçişinden önce | 0,45 sn | 0,40–0,60 |
| Vuruş içi durak (Chatterbox'ın virgül duraksaması) | ≤ 0,22 sn | ≤ 0,30 |
| **Ölçülen en uzun boşluk** (kenar sessizliği dahil) | — | **≤ 0,60 sn**, aşarsa KALDI |

Kasıtlı dramatik durak gerekiyorsa vuruşa konuşmasız bir vuruş olarak yazılır. Denetim, konuşmasız vuruşların içindeki boşluğu hata saymaz.

## 3. Müzik yatağı ve ducking

| Parametre | Değer |
|-----------|-------|
| Konuşma altında | konuşmanın etkin RMS'inin **-26 dB** altı (izinli -24 / -28) |
| Vuruş araları | **-19 dB** (izinli -18 / -21) |
| Kapanış kartı | -16 dB (aralara göre +3 dB, 0,4 sn rampa) |
| Ducking | atak 60 ms, bırakma 350 ms. Yatak hiçbir zaman sıfıra inmez: geçişler kesintisiz |
| Giriş / çıkış | 1,5 sn fade-in. Dosya sonunda 1,2 sn fade-out ile **tam sıfıra** iner (Shorts döngüde başa sarar; sonda tık olmasın). Fade yalnız yatağa değil **karışımın tamamına** (efekt kuyruğu dahil) son 50 ms'de uygulanır |
| Frekans | yatak **1,5 kHz üstünde enerji taşımaz** (konuşmanın anlaşılırlık bandı 2–5 kHz boş kalır; denetim betiği konuşmayı bu varsayımla ayırır) |

Denetim, yatakta 0,3 sn'den uzun tam sessizlik (-60 dBFS altı) görürse UYARI verir.

## 4. Efekt seviyeleri

Efekt tepeleri konuşmanın etkin RMS'ine göre verilir (motor: `efekt * kR * 0.9`). Motorun bugünkü değerleri `uret-v2.mjs` içindeki genliklerden hesaplandı, kulakla ölçülmedi. Hepsi hedef aralıkta.

| Efekt | Hedef tepe (konuşma etkin RMS'e göre) | Motor bugün |
|-------|------|------|
| tik (konuşma üstünde) | -3 ile -6 dB | ≈ -3,4 dB |
| çizik | -8 ile -12 dB | ≈ -11 dB |
| küt | +1 ile -3 dB | ≈ +1 dB |
| ding | -4 ile -7 dB | ≈ -5 dB |
| kapanış akoru (konuşma yok) | 0 ile +2 dB | ≈ +1 dB |

Kural: efekt, konuşan bir vuruşun **ilk hecesinin üstüne** gelecekse -12 dB'den yüksek olamaz. 1–4 kHz'teki tonal efektler (tik 1150/2300 Hz) konuşma üstünde kısa tutulur (≤ 150 ms).

## 5. Son loudness

| Hedef | Shorts / Reels | YouTube uzun video |
|-------|----------------|--------------------|
| Integrated (I) | **-14 LUFS** (±1) | **-14 LUFS** (±1) |
| True peak (TP) | **≤ -1 dBTP** (kodlanmış dosyada ölçülür) | ≤ -1 dBTP |
| LRA | ≤ 9 LU (konuşma odaklı) | ≤ 11 LU |
| Kodlama | AAC 192 kb/s, 44,1 kHz (yeni işlerde 48 kHz önerilir) | aynı |

-14 LUFS / -1 dBTP platformlar için **yaygın kabul gören hedef**tir. Güncel platform değerleri **teyit edilmeli**. YouTube'un yüksek sesli içeriği yaklaşık -14 LUFS'a indirdiği yaygın olarak bilinir. Instagram için resmî bir değer yayımlanmış değil. Kaynak: platformların yardım sayfaları; bu belgede doğrulanmadı.

**Bulgu ve düzeltme:** `loudnorm TP=-1` ile normalize edilip sonra AAC'ye kodlanan dosyada tepe **-0,9 / -0,8 dBTP**'ye çıkıyor (üç bölümde de ölçüldü). AAC kodlaması tepeyi yükseltiyor. Bunun için loudnorm hedefi **TP=-1,5** olmalı. Test (bölüm 1 mix.wav): TP=-1,5 → AAC sonrası -1,4 dBTP, I=-14,2 LUFS.
```
ffmpeg -i mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null -          # 1. geçiş: ölç
ffmpeg -i mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=..:measured_TP=..:measured_LRA=..:measured_thresh=..:offset=..:linear=true,aresample=44100 -c:a aac -b:a 192k cikti.m4a
```

## 6. Chatterbox'a özgü hatalar ve tespit yolu

| Hata | Nasıl duyulur | Tespit (ses-denetim.py) | Ek ipucu |
|------|---------------|--------------------------|----------|
| Kelime atlama | cümle eksik, sayı bozuk ("virgül" yutulur) | STT: `atlanan` ≥ 2 kelime ya da CER > 0,15. Süre/hece < 0,6 × medyan | Ondalık sayılarda sık |
| Tekrar / döngü | kelime ya da hece iki kez söylenir | STT: `TEKRAR?`, `fazla`. Süre/hece > 1,5 × medyan | `_cb-ham/*.json` `uyari`: `alignment_repetition=True`, `token_repetition=True` |
| Sonda kuyruk / anlamsız ses | cümle bittikten sonra "aa", "eee", mırıltı | Plan dışı ses (çizelgede boşluk olan yerde ses). STT'de cümle sonrası fazla söz | `uyari`: `long_tail=True` (motor kırpıyor, yine de dinle) |
| Nefes | boşlukta hışırtı | Plan dışı ses (kısa, düşük seviye). Boşlukta tık taraması | Yüksek exaggeration'da daha olası (gözlem, teyit edilmedi) |
| Tık | boşlukta "çıt" | 12,5 kHz üstü bantta sivri enerji, yalnızca boşluklarda. Konuşma içinde ani tepe > 25 dB | Vuruş kenarı fade'i (10–20 ms) önler |
| Yanlış telaffuz | "zam" → "zaman" gibi | STT `degisen`. **STT de yanılabilir: dinleyerek doğrula** | — |

Karar sırası: CER > 0,35 olan vuruş başka bir seed ile yeniden üretilir. 0,15–0,35 arası dinlenir. Duyulan hata doğrulanırsa yeniden üretilir.

## 7. Denetim eşikleri (GEÇTİ / KALDI)

| Kontrol | OK | UYARI | KALDI |
|---------|----|-------|-------|
| Integrated loudness | -14 ±1 LUFS | — | dışında |
| True peak | ≤ -1,0 dBTP | — | > -1,0 |
| LRA | ≤ 9 LU | > 9 | — |
| Ses/video akış başlangıcı | < 1 kare | — | ≥ 1 kare |
| Çizelge–video süresi / metin eşleşmesi | tutuyor | — | tutmuyor |
| En uzun iç boşluk | ≤ 0,6 sn | — | > 0,6 sn |
| Yatak kesintisi | yok | var | — |
| Boşlukta tık | yok | (çizelgesiz) | var |
| Ani tepe | yok | var | — |
| Dosya sonu kesik (ses sıfıra inmeden bitiyor) | yok | var | — |
| Kayma (vuruş başı, kare) | 0–1 | 2–3 | > 3 ya da bulunamadı |
| Plan dışı ses | yok | < 0,15 sn | ≥ 0,15 sn |
| Süre/hece oranı | 0,6–1,5 × medyan | dışında | — |
| STT | CER ≤ 0,15 | 0,15–0,35, atlama/tekrar şüphesi | herhangi bir vuruşta CER > 0,35 |

STT: faster-whisper `small` (CPU, int8), vuruş vuruş. Kurulu değilse betik bunu açıkça yazar ve yalnızca süre/hece oranına dayanır.

Bellek: STT yaklaşık 1 GB RAM kullanır, her Chatterbox süreci yaklaşık 5 GB. Kullanılabilir bellek 2,5 GB'ın altındaysa betik STT'yi kendiliğinden atlar. Üretim sürerken `--stt-yok` kullan, STT'yi üretim bitince çalıştır.

---

## 8. Müzik yatağı önerisi (Deniz Kurt, mix-mastering bakışı)

Amaç: telifsiz, tamamen kendi sentezimiz, yumuşak ve seriye kimlik veren bir yatak. Hazır müzik, örnek (sample) ya da indirilen ses **kullanılmaz**. Her şey motorun JS kodunda üretilir. Kod MIT lisanslı motorun parçasıdır, üçüncü taraf lisansı yoktur.

| Parametre | Öneri | Bugünkü motor |
|-----------|-------|---------------|
| Tempo hissi | **76 BPM**; akor değişimi her 2 ölçüde (~6,3 sn). Davul ve vuruş yok | 4 sn/akor (60 BPM, 1 ölçü) |
| Ton | **Re minör / Fa majör**: Dm – B♭ – F – C (sıcak, konuşmanın altında kalır) | La minör: Am – F – C – G |
| Kayıt aralığı | kök sesler F2–F3 (87–175 Hz), üst sesler ≤ 520 Hz. 2. harmonik dahil her şey < 1,2 kHz | ≤ 660 Hz (uygun) |
| Doku | 3 sesli pad, ±4 cent detune, 6 sn'lik yavaş "nefes" (±15 %). İsteğe bağlı çok hafif arp (8'lik, -32 dB, 1,5 kHz alçak geçiren) | pad + nefes (uygun) |
| Filtre | yatağın tamamına 1,5 kHz alçak geçiren (12 dB/oktav) | yok (sinüsler zaten düşük) |
| Seviye | Bölüm 3'teki tablo: konuşma altında -26 dB, aralarda -19 dB, kapanışta -16 dB | aynı (uygun) |
| Geçiş | akor değişimi 1 sn kosinüs çapraz geçiş. Sahne değişimine denk gelirse daha iyi, şart değil | aynı (uygun) |
| Bitiş | son 1,2 sn fade-out ile tam sıfır. Kapanış akoru ton merkezinde (Fa majör) | fade var |
| Seri kimliği | 5 bölümde aynı ton, tempo ve kapanış akoru. Bölüm farkı yalnızca akor sırasının başlangıç noktasıyla | — |

Örnek parametre (motora aktarılacak hâli; motoru Mert değiştirir):
```
AKOR (Hz) = Dm [146.83, 174.61, 220.00], Bb [116.54, 146.83, 174.61], F [87.31, 174.61, 220.00], C [130.81, 164.81, 196.00]
AKOR_SURE = 6.32 sn (76 BPM, 2 ölçü 4/4); KAPANIS = F majör [174.61, 220.00, 261.63, 349.23]
```
Not (teyit edilmeli): Akor dizileri tek başına genellikle telif koruması kapsamında görülmez ve tanınır bir melodi eklenmez. Yine de bu hukuki görüş değildir; gerekirse Seda Yurt (veri-koruma) ya da bir hukukçu teyit etmeli.
