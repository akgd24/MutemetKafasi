#!/usr/bin/env bash
# Sentetik test kaydi uretir: konusma + 2 sn sessizlikler + pembe gurultu + 50 Hz ugultu.
# Kullanim: ./test-sinyali-uret.sh <kaynak_konusma.wav> <cikti.wav>
set -euo pipefail
KAYNAK="$1"; CIKTI="$2"
[[ -e "$CIKTI" ]] && { echo "HATA: $CIKTI zaten var, uzerine yazilmaz" >&2; exit 1; }
ffmpeg -hide_banner -loglevel error \
  -i "$KAYNAK" -i "$KAYNAK" \
  -f lavfi -t 2 -i "anullsrc=r=48000:cl=mono" \
  -f lavfi -t 2 -i "anullsrc=r=48000:cl=mono" \
  -f lavfi -t 60 -i "anoisesrc=r=48000:c=pink:a=0.02" \
  -f lavfi -t 60 -i "sine=f=50:r=48000" \
  -filter_complex "\
[0:a]aresample=48000,aformat=channel_layouts=mono,volume=-8dB[a0];\
[1:a]aresample=48000,aformat=channel_layouts=mono,volume=-14dB[a1];\
[2:a][a0][3:a][a1]concat=n=4:v=0:a=1[konusma];\
[5:a]volume=-38dB[ugultu];\
[konusma][4:a][ugultu]amix=inputs=3:duration=first:normalize=0[out]" \
  -map "[out]" -c:a pcm_s16le "$CIKTI"
echo "Test sinyali: $CIKTI"
