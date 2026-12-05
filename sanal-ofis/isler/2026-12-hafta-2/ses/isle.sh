#!/usr/bin/env bash
# =============================================================================
# isle.sh - Is 4 ses isleme sablonu (Ece Gunes / ses-duzenleme)
#
# Kullanim:
#   ./isle.sh <giris_dosyasi> <konusma|vokal> [cikis_dizini]
#
# Profiller:
#   konusma : video / Shorts seslendirmesi. Gurultu azaltma, highpass, sessizlik
#             kisaltma, de-esser, dinamik esitleme, iki gecisli loudnorm
#             (-14 LUFS, -1 dBTP). Cikti: WAV (24 bit/48 kHz) + M4A (AAC) + MP3.
#   vokal   : rap vokali icin mix ONCESI temizlik. Zamanlama degismez (sessizlik
#             kesilmez, beat ile senkron kalir), sikistirma/loudnorm yok;
#             tepe -6 dBFS'e ayarlanir. Cikti: WAV (24 bit/48 kHz).
#             Mix ve mastering Deniz Kurt'un (mix-mastering) isidir.
#
# Kurallar:
#   - Giris dosyasi ASLA degistirilmez; cikti her zaman yeni adla yazilir.
#   - Ayni adla cikti varsa uzerine yazilmaz, zaman damgali yeni ad uretilir.
#   - Once/sonra loudness (EBU R128) olcumu ekrana basilir.
#   - Uygulanan ffmpeg komutlari ekrana ve <cikti>.komutlar.txt dosyasina yazilir.
#
# Ayarlar ortam degiskeniyle degistirilebilir (ornek):
#   SESSIZLIK_ESIK=-40dB SESSIZLIK_SURE=0.5 ./isle.sh kayit.wav konusma
# =============================================================================
set -euo pipefail

# ---- Ayarlanabilir parametreler (varsayilanlar) -----------------------------
ORNEKLEME="${ORNEKLEME:-48000}"          # cikis ornekleme hizi (video standardi)

# konusma profili
K_HIGHPASS="${K_HIGHPASS:-80}"            # Hz; ugultu/masa titresimi alti kesilir
K_LOWPASS="${K_LOWPASS:-16000}"           # Hz; ust tislama kesilir
K_NR="${K_NR:-12}"                        # afftdn gurultu azaltma (dB)
K_NF="${K_NF:--50}"                       # afftdn gurultu tabani (dB)
SESSIZLIK_ESIK="${SESSIZLIK_ESIK:--45dB}" # bunun altindaki seviye "sessizlik"
SESSIZLIK_SURE="${SESSIZLIK_SURE:-0.6}"   # sn; bundan uzun bosluklar kisaltilir
SESSIZLIK_BIRAK="${SESSIZLIK_BIRAK:-0.35}" # sn; kisaltilan boslukta birakilan sure
K_DEESS="${K_DEESS:-0.4}"                 # deesser yogunlugu (0-1)
K_LIMIT="${K_LIMIT:-0.5}"                 # loudnorm oncesi tepe tavani (0.5 = -6 dBFS)
HEDEF_I="${HEDEF_I:--14}"                 # LUFS (YouTube/Shorts/Instagram icin yaygin)
HEDEF_TP="${HEDEF_TP:--1}"                # dBTP
HEDEF_LRA="${HEDEF_LRA:-11}"              # LU
MP3_BIT="${MP3_BIT:-192k}"
AAC_BIT="${AAC_BIT:-192k}"

# vokal profili
V_HIGHPASS="${V_HIGHPASS:-70}"            # Hz; rap vokalinde govdeyi korumak icin daha dusuk
V_NR="${V_NR:-8}"                         # daha hafif gurultu azaltma (artefakt riski az)
V_NF="${V_NF:--55}"
V_DEESS="${V_DEESS:-0.25}"                # hafif; asil de-ess Deniz'in mix'inde
V_TEPE="${V_TEPE:--6}"                    # dBFS; mix icin pay (headroom)

# ---- Yardimcilar ------------------------------------------------------------
hata() { echo "HATA: $*" >&2; exit 1; }
KOMUT_KAYDI=""
calistir() {
  # Komutu goster, kaydet ve calistir
  local satir
  satir="$(printf '%q ' "$@")"
  echo ">> $satir"
  KOMUT_KAYDI+="$satir"$'\n'
  "$@"
}

# loudnorm olcumu (JSON) -> degiskenler. $1 dosya, $2 on-filtre zinciri (bos olabilir)
olc_json() {
  local dosya="$1" zincir="${2:-}" af
  if [[ -n "$zincir" ]]; then af="${zincir},loudnorm=I=${HEDEF_I}:TP=${HEDEF_TP}:LRA=${HEDEF_LRA}:print_format=json"
  else af="loudnorm=I=${HEDEF_I}:TP=${HEDEF_TP}:LRA=${HEDEF_LRA}:print_format=json"; fi
  ffmpeg -hide_banner -nostats -i "$dosya" -af "$af" -f null - 2>&1 \
    | sed -n '/^{/,/^}/p'
}

olc_yazdir() {
  # $1 baslik, $2 dosya
  local js sure tepe
  js="$(olc_json "$2")"
  sure="$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$2")"
  tepe="$(ffmpeg -hide_banner -nostats -i "$2" -af volumedetect -f null - 2>&1 \
          | sed -n 's/.*max_volume: \(.*\) dB/\1/p')"
  printf '%-8s | %8s LUFS | %7s dBTP | %6s LU | tepe %6s dBFS | %7.2f sn | %s\n' \
    "$1" "$(jq -r .input_i <<<"$js")" "$(jq -r .input_tp <<<"$js")" \
    "$(jq -r .input_lra <<<"$js")" "$tepe" "$sure" "$(basename "$2")"
}

benzersiz_ad() {
  # Var olan dosyanin uzerine yazmamak icin
  local yol="$1"
  if [[ -e "$yol" ]]; then
    local kok="${yol%.*}" uz="${yol##*.}"
    yol="${kok}_$(date +%Y%m%d-%H%M%S).${uz}"
  fi
  echo "$yol"
}

# ---- Arguman kontrolu -------------------------------------------------------
[[ $# -ge 2 ]] || { sed -n '2,25p' "$0"; exit 1; }
GIRIS="$1"; PROFIL="$2"; CIKIS_DIZIN="${3:-$(dirname "$GIRIS")/islenmis}"
command -v ffmpeg >/dev/null || hata "ffmpeg bulunamadi"
command -v jq >/dev/null || hata "jq bulunamadi"
[[ -f "$GIRIS" ]] || hata "giris dosyasi yok: $GIRIS"
[[ "$PROFIL" == "konusma" || "$PROFIL" == "vokal" ]] || hata "profil konusma ya da vokal olmali"
ffprobe -v error -select_streams a:0 -show_entries stream=codec_type -of csv=p=0 "$GIRIS" \
  | grep -q audio || hata "giriste ses akisi yok"

mkdir -p "$CIKIS_DIZIN"
AD="$(basename "${GIRIS%.*}")"
GIRIS_GERCEK="$(realpath "$GIRIS")"

# ---- Filtre zincirleri ------------------------------------------------------
if [[ "$PROFIL" == "konusma" ]]; then
  # Sira onemli: once temizlik, sonra kisaltma, sonra seviye.
  ZINCIR="aresample=${ORNEKLEME}"
  ZINCIR+=",highpass=f=${K_HIGHPASS}:poles=2"
  ZINCIR+=",lowpass=f=${K_LOWPASS}"
  ZINCIR+=",afftdn=nr=${K_NR}:nf=${K_NF}:tn=1"
  ZINCIR+=",adeclick"
  ZINCIR+=",silenceremove=start_periods=1:start_threshold=${SESSIZLIK_ESIK}:start_silence=0.15"
  ZINCIR+=":stop_periods=-1:stop_duration=${SESSIZLIK_SURE}:stop_threshold=${SESSIZLIK_ESIK}"
  ZINCIR+=":stop_silence=${SESSIZLIK_BIRAK}:detection=rms:window=0.03"
  ZINCIR+=",deesser=i=${K_DEESS}:m=0.5:f=0.5:s=o"
  ZINCIR+=",dynaudnorm=f=250:g=15:p=0.9:m=8"
  ZINCIR+=",acompressor=threshold=-20dB:ratio=4:attack=5:release=120:makeup=4"
  ZINCIR+=",alimiter=limit=${K_LIMIT}:attack=3:release=60:level=disabled"
else
  # Vokal: zaman ekseni degismez (silenceremove YOK), dinamik Deniz'e birakilir.
  ZINCIR="aresample=${ORNEKLEME}"
  ZINCIR+=",highpass=f=${V_HIGHPASS}:poles=2"
  ZINCIR+=",afftdn=nr=${V_NR}:nf=${V_NF}:tn=1"
  ZINCIR+=",adeclick"
  ZINCIR+=",deesser=i=${V_DEESS}:m=0.5:f=0.5:s=o"
fi

echo "=== isle.sh | profil: $PROFIL | giris: $GIRIS_GERCEK"
echo "=== ONCE (orijinal, degistirilmez)"
olc_yazdir "ONCE" "$GIRIS"
echo

if [[ "$PROFIL" == "konusma" ]]; then
  WAV="$(benzersiz_ad "$CIKIS_DIZIN/${AD}_konusma.wav")"
  [[ "$(realpath -m "$WAV")" != "$GIRIS_GERCEK" ]] || hata "cikti girisle ayni olamaz"

  echo "--- 1. gecis: loudnorm olcumu (zincir sonrasi)"
  KOMUT_KAYDI+="# 1. gecis (olcum): ffmpeg -i GIRIS -af \"${ZINCIR},loudnorm=I=${HEDEF_I}:TP=${HEDEF_TP}:LRA=${HEDEF_LRA}:print_format=json\" -f null -"$'\n'
  JS="$(olc_json "$GIRIS" "$ZINCIR")"
  [[ -n "$JS" ]] || hata "loudnorm olcumu alinamadi"
  MI="$(jq -r .input_i <<<"$JS")"; MTP="$(jq -r .input_tp <<<"$JS")"
  MLRA="$(jq -r .input_lra <<<"$JS")"; MTH="$(jq -r .input_thresh <<<"$JS")"
  OFS="$(jq -r .target_offset <<<"$JS")"
  echo "    olculen: I=$MI TP=$MTP LRA=$MLRA thresh=$MTH offset=$OFS"

  LN="loudnorm=I=${HEDEF_I}:TP=${HEDEF_TP}:LRA=${HEDEF_LRA}:measured_I=${MI}:measured_TP=${MTP}"
  LN+=":measured_LRA=${MLRA}:measured_thresh=${MTH}:offset=${OFS}:linear=true:print_format=summary"

  echo "--- 2. gecis: isleme + loudnorm -> WAV 24 bit / ${ORNEKLEME} Hz"
  calistir ffmpeg -hide_banner -nostats -loglevel error -i "$GIRIS" \
    -af "${ZINCIR},${LN},aresample=${ORNEKLEME}" \
    -c:a pcm_s24le -ar "$ORNEKLEME" "$WAV"

  echo "--- 3. disa aktarim (WAV ana kopyadan)"
  M4A="$(benzersiz_ad "${WAV%.wav}.m4a")"; MP3="$(benzersiz_ad "${WAV%.wav}.mp3")"
  calistir ffmpeg -hide_banner -nostats -loglevel error -i "$WAV" \
    -c:a aac -b:a "$AAC_BIT" -ar "$ORNEKLEME" -movflags +faststart "$M4A"
  calistir ffmpeg -hide_banner -nostats -loglevel error -i "$WAV" \
    -c:a libmp3lame -b:a "$MP3_BIT" -ar 44100 "$MP3"
  CIKTILAR=("$WAV" "$M4A" "$MP3")
else
  WAV="$(benzersiz_ad "$CIKIS_DIZIN/${AD}_vokal_temiz.wav")"
  [[ "$(realpath -m "$WAV")" != "$GIRIS_GERCEK" ]] || hata "cikti girisle ayni olamaz"

  echo "--- 1. gecis: temizlik sonrasi tepe olcumu"
  KOMUT_KAYDI+="# 1. gecis (olcum): ffmpeg -i GIRIS -af \"${ZINCIR},volumedetect\" -f null -"$'\n'
  TEPE="$(ffmpeg -hide_banner -nostats -i "$GIRIS" -af "${ZINCIR},volumedetect" -f null - 2>&1 \
          | sed -n 's/.*max_volume: \(.*\) dB/\1/p')"
  [[ -n "$TEPE" ]] || hata "tepe olcumu alinamadi"
  KAZANC="$(echo "$V_TEPE - ($TEPE)" | bc -l)"
  printf '    temizlik sonrasi tepe: %s dBFS -> kazanc: %.2f dB (hedef tepe %s dBFS)\n' "$TEPE" "$KAZANC" "$V_TEPE"

  echo "--- 2. gecis: temizlik + kazanc -> WAV 24 bit / ${ORNEKLEME} Hz"
  calistir ffmpeg -hide_banner -nostats -loglevel error -i "$GIRIS" \
    -af "${ZINCIR},volume=${KAZANC}dB" \
    -c:a pcm_s24le -ar "$ORNEKLEME" "$WAV"
  CIKTILAR=("$WAV")
fi

echo
echo "=== SONRA"
olc_yazdir "ONCE" "$GIRIS"
for f in "${CIKTILAR[@]}"; do olc_yazdir "SONRA" "$f"; done

if [[ "$PROFIL" == "konusma" ]]; then
  SON_I="$(jq -r .input_i <<<"$(olc_json "$WAV")")"
  if (( $(echo "($SON_I - ($HEDEF_I))^2 > 1" | bc -l) )); then
    echo "UYARI: cikti $SON_I LUFS, hedef $HEDEF_I LUFS'ten 1 LU'dan fazla sapiyor."
    echo "       Kayit cok 'tepeli' olabilir; K_LIMIT'i dusurun (orn. K_LIMIT=0.4) ve tekrar calistirin."
  else
    echo "Kontrol: cikti $SON_I LUFS, hedef $HEDEF_I LUFS (+-1 LU icinde) - TAMAM"
  fi
fi

printf '%s' "$KOMUT_KAYDI" > "${WAV%.wav}.komutlar.txt"
echo
echo "Ciktilar:"; for f in "${CIKTILAR[@]}"; do echo "  $f"; done
echo "Komut kaydi: ${WAV%.wav}.komutlar.txt"
echo "Not: orijinal dosya degistirilmedi."
