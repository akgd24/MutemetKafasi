---
name: hazir-yayinla
description: Site sahibi "hazır" dediğinde taslak dalındaki değişiklikleri kontrol edip tek bir [yayinla] commit'iyle main'e birleştirir ve canlı siteyi doğrular.
disable-model-invocation: true
---

# /hazir-yayinla — Taslağı yayına al

Bu komutu yalnızca site sahibi çağırır. Her production yayını yaklaşık 15 Netlify kredisi harcar; bu yüzden günde en fazla bir kez, tek commit ile yayınlanır.

## Adımlar (sırayla, hiçbirini atlama)

1. **Güncel durumu al**
   - `git fetch origin main taslak`
   - `git log --oneline origin/main..origin/taslak` → yayına gidecek commit'leri listele.
   - Liste boşsa "Yayınlanacak yeni değişiklik yok" de ve dur.
2. **Özet çıkar:** `git diff --stat origin/main origin/taslak` ile değişen dosyaları gruplayıp sahibine kısaca yaz (yeni yazılar, haberler, hesap araçları, diğer).
3. **Kontroller** (taslak içeriği çalışma kopyasındayken):
   - `node scripts/test-memur.mjs` → "0 kontrol başarısız" olmalı.
   - `npx astro build` → hata olmamalı.
   - Taslak (`draft: true`) yazılar yayına gitmez; listede varsa sahibine söyle.
   - Herhangi bir kontrol başarısızsa **yayınlama**, hatayı sahibine bildir.
4. **Birleştir ve yayınla:**
   - `git checkout main && git merge --ff-only origin/main`
   - `git checkout origin/taslak -- .` (taslağın tüm dosyaları)
   - Tek commit: `[yayinla] <tarih>: <kısa özet>` (commit trailer'larını ekle)
   - `git push origin main`
   - Taslak ve geliştirme dalını main ile eşitle: `git checkout <geliştirme dalı> && git merge --no-edit main && git push`, ardından `git push origin <geliştirme dalı>:taslak`.
5. **Canlı doğrulama:** Netlify derlemesi birkaç dakika sürer. 30 saniye arayla `curl -s -o /dev/null -w "%{http_code}"` ile değişen sayfaları kontrol et; hepsi 200 olunca sahibine linkleri ver.

## Yapma
- Sahibi bu oturumda "hazır" ya da "yayınla" demeden çalıştırma.
- Gün içinde ikinci kez yayınlama; gerekiyorsa sahibine kredi maliyetini söyleyip sor.
- `--force` ile push etme.
