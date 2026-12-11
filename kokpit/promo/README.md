# Kokpit tanıtım videosu

51 sn, 1920×1080, 30 fps. Ekran kaydı değil; uygulamanın kendi çizim kodundan üretilen karelerle kurgulanır.

1. Kareler (sürüş kartı, Android Auto ekranı, editör):
   ```bash
   cd kokpit/android
   KOKPIT_FRAMES=<demo>/frames ./gradlew testDebugUnitTest --tests '*DemoFramesTest*'
   ```
2. `<demo>/assets/` klasörüne `kokpit/store/*.png` ve sahne videolarının WebM halleri (`scene_*.webm`) kopyalanır.
3. Kurgu ve çekim (Playwright + Chromium):
   ```bash
   cp demo.html capture.js <demo>/ && node capture.js <demo> <demo>/out
   ```
4. Müzik (uygulamanın sesleri + sentezlenmiş ambiyans) ve birleştirme:
   ```bash
   python3 music.py <sentezlenmiş-sesler-klasörü> music.wav
   ffmpeg -framerate 30 -i out/f_%05d.jpg -i music.wav -c:v libx264 -crf 19 -pix_fmt yuv420p -c:a aac -shortest Kokpit-tanitim.mp4
   ```
