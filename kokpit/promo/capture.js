// kullanım: node capture.js <demo klasörü> <çıktı klasörü> [t1,t2,...]  (t yoksa tüm video, 30 fps)
const { chromium } = require('playwright');
const path = require('path');
const http = require('http');
const fs = require('fs');
const [root, out, list] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html', '.png': 'image/png', '.jpg': 'image/jpeg', '.webm': 'video/webm', '.csv': 'text/plain' };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  fs.stat(p, (err, st) => {
    if (err) { res.writeHead(404); return res.end(); }
    const range = req.headers.range;
    const type = types[path.extname(p)] || 'application/octet-stream';
    if (range) {
      const [s, e] = range.replace('bytes=', '').split('-');
      const start = +s, end = e ? +e : st.size - 1;
      res.writeHead(206, { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': end - start + 1 });
      fs.createReadStream(p, { start, end }).pipe(res);
    } else {
      res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes' });
      fs.createReadStream(p).pipe(res);
    }
  });
}).listen(0, async () => {
  const port = server.address().port;
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto(`http://127.0.0.1:${port}/demo.html`);
  await page.waitForFunction(() => window.ready === true);
  await page.evaluate(() => Promise.all([...document.querySelectorAll('video')].map(v =>
    v.readyState >= 1 ? 0 : new Promise(r => v.addEventListener('loadedmetadata', r, { once: true })))));
  await page.evaluate(() => document.fonts.ready);
  const times = list ? list.split(',').map(Number) : null;
  const total = times ? times.length : Math.round(await page.evaluate(() => window.DURATION) * 30);
  for (let i = 0; i < total; i++) {
    const t = times ? times[i] : i / 30;
    await page.evaluate(t => window.render(t), t);
    await page.screenshot({ path: path.join(out, times ? `t_${t}.jpg` : `f_${String(i).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 93 });
    if (!times && i % 150 === 0) console.log(`${i}/${total}`);
  }
  await browser.close();
  server.close();
});
