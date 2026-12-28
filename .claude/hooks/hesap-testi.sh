#!/usr/bin/env bash
# Hesap motoru dosyalarından biri değişince memur/ikramiye testlerini çalıştırır.
# Test başarısızsa çıkış kodu 2 ile hatayı Claude'a bildirir.
dosya=$(jq -r '.tool_input.file_path // empty')
case "$dosya" in
  */src/data/memur.ts|*/src/data/ikramiye.ts|*/src/data/guncel.ts|*/src/data/akademik.ts) ;;
  *) exit 0 ;;
esac
cd "${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel)}" || exit 0
if ! cikti=$(node scripts/test-memur.mjs 2>&1); then
  echo "Hesap testi BAŞARISIZ ($dosya değişti). Yayına almadan önce düzeltin:" >&2
  echo "$cikti" | grep -v '^  ok ' | tail -30 >&2
  exit 2
fi
echo "Hesap testi geçti: $(echo "$cikti" | tail -1)"
