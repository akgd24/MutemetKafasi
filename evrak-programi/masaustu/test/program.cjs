// Programın kendisini açıp dener: node test/program.cjs <çıktı klasörü> <örnek dosyalar klasörü (isteğe bağlı)>
const { _electron } = require('playwright-core'); const fs = require('node:fs'); const { join } = require('node:path'); const assert = require('node:assert/strict');
const [C, F] = process.argv.slice(2); const V = join(C, 'veri'); const G = join(C, 'bildirim.txt'); fs.rmSync(C, { recursive: true, force: true }); fs.mkdirSync(V, { recursive: true });
const { an } = require('../bekci.cjs'); const PAROLA = 'uzun bir parola 1'; const hata = []; const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const gelen = () => (fs.existsSync(G) ? fs.readFileSync(G, 'utf8') : ''); const tamam = (x) => console.log('tamam ', x);
async function baslat(...ek) {
  const env = { ...process.env, MUHURDAR_VERI: V, MUHURDAR_KAYIT: G }; const kok = process.platform === 'linux' ? ['--no-sandbox'] : [];
  const u = await _electron.launch({ executablePath: require('electron'), args: [...kok, join(__dirname, '..'), ...ek], env }); const p = await u.firstWindow(); sonSayfa = p;
  p.on('pageerror', (e) => hata.push(e.message)); p.on('console', (m) => m.type() === 'error' && hata.push(m.text())); return [u, p];
}
const cik = async (u) => { const b = u.waitForEvent('close'); u.evaluate(({ app }) => app.quit()).catch(() => {}); await b; };
const pencere = (u, f) => u.evaluate(({ BrowserWindow }, ad) => { const w = BrowserWindow.getAllWindows()[0]; return w[ad](); }, f);
let sonSayfa;
(async () => {
  let [u, p] = await baslat(); const goruntu = (ad) => p.screenshot({ path: join(C, `${ad}.png`) });
  await p.waitForSelector('.giris-kutu form'); await goruntu('1-giris');
  for (const i of [0, 1]) await p.fill(`input[type=password] >> nth=${i}`, PAROLA); await p.click('text=Parolayı koy ve başla');
  await p.click('text=Örnek verilerle dolaş'); await p.waitForSelector('text=mühürlendi, masanızda'); await goruntu('2-masa');
  if (F) {
    await p.click('header >> text=Evrak al'); const [s] = await Promise.all([p.waitForEvent('filechooser'), p.click('dialog >> text=Dosya seç')]); const d = fs.readdirSync(F).map((x) => join(F, x)); await s.setFiles(d);
    await p.waitForSelector(`text=${d.length} evrak mühürlendi`, { timeout: 120000 }); await p.waitForFunction(() => !window.KOTU); tamam(`${d.length} dosya alındı`);
    await p.click('nav >> text=Evraklar'); await p.waitForSelector('tbody a'); const bag = await p.$$eval('tbody a', (a) => a.map((x) => x.getAttribute('href'))); for (const x of bag) { await p.evaluate((y) => { location.hash = y; }, x); if (await p.waitForSelector('iframe', { timeout: 1200 }).catch(() => null)) break; } await p.waitForSelector('iframe', { timeout: 3000 }); await bekle(1500); await goruntu('3-pdf');
  }
  await p.click('nav >> text=Bildirimler'); await p.click('text=Deneme bildirimi gönder'); await bekle(300); assert.match(gelen(), /Deneme bildirimi/); await goruntu('4-bildirimler');
  // gizlilik
  assert.equal(await p.evaluate(() => typeof require + typeof process), 'undefinedundefined');
  const ag = await u.evaluate(async ({ net }) => { try { await net.fetch('https://example.com'); return 'ÇIKTI'; } catch { return 'kapalı'; } }); assert.equal(ag, 'kapalı');
  assert.equal(await p.evaluate(() => fetch('https://example.com').then(() => 'ÇIKTI', () => 'kapalı')), 'kapalı'); hata.length = 0; tamam('internet çıkışı kapalı');
  await bekle(1200); const kasa = await u.evaluate(({ safeStorage }) => safeStorage.isEncryptionAvailable()); const plan = fs.readFileSync(join(V, 'plan.dat'), 'utf8'); assert.equal(plan.includes('Mehmet Deneme'), process.platform === 'linux'); tamam(`bildirim listesi ${process.platform === 'linux' ? 'yazıldı' : 'şifreli'} (${kasa})`);
  const acikMetin = []; const gez = (k) => { for (const x of fs.readdirSync(k, { withFileTypes: true })) { const y = join(k, x.name); if (x.isDirectory()) gez(y); else if (x.name !== 'plan.dat') { try { const b = fs.readFileSync(y); if (b.includes('Mehmet Deneme') || b.includes(Buffer.from('Mehmet Deneme', 'utf16le'))) acikMetin.push(y); } catch { /* kilitli dosya */ } } } }; gez(V); assert.deepEqual(acikMetin, []); tamam('diskte açık ad yok');
  // yedek
  const Y = join(C, 'y.muhurdar'); await u.evaluate(({ dialog }, y) => { dialog.showSaveDialog = async () => ({ canceled: false, filePath: y }); }, Y);
  await p.click('nav >> text=Ayarlar'); await p.click('text=/^Yedek al$/'); await p.waitForSelector('text=Şifreli yedek kaydedildi'); assert.ok(!fs.readFileSync(Y).includes('Mehmet')); assert.ok(!fs.readFileSync(Y).includes('kasa'));
  // kilit: ad vermeden bildirir, sayfada iz kalmaz
  await p.click('aside >> text=Kilitle'); await p.waitForSelector('text=Evraklarınız kilitli'); await p.fill('input[type=password]', 'yanlis'); await p.click('text=/^Aç$/'); await p.waitForSelector('text=Parola yanlış'); await p.fill('input[type=password]', PAROLA); await p.click('text=/^Aç$/'); await p.waitForSelector('nav'); tamam('kilit');
  // pencere kapalıyken bildirim
  await bekle(1200); await pencere(u, 'close'); assert.equal(await pencere(u, 'isVisible'), false); const z = an(new Date(Date.now() + 60000));
  await p.evaluate((v) => window.masaustu.plan({ liste: [{ z: v, b: 'Pencere kapalı', a: 'alt', k: 'x', h: 'masa' }], parolali: true, ses: true }), z); for (let i = 0; i < 80 && !gelen().includes('Pencere kapalı'); i++) await bekle(1000); assert.match(gelen(), /Pencere kapalı\|alt/); tamam('pencere kapalıyken bildirim geldi');
  // bilgisayar kapalıyken biriken: açılışta, kilitli olduğundan ad vermeden
  await p.evaluate((v) => window.masaustu.plan({ liste: [{ z: v, b: 'Gizli ad', a: 'alt', k: 'x', h: 'masa' }], parolali: true, ses: true }), an(new Date(Date.now() - 600000))); await cik(u); fs.writeFileSync(join(V, 'son.txt'), an(new Date(Date.now() - 3600000)));
  [u, p] = await baslat('--gizli'); await p.waitForSelector('text=Evraklarınız kilitli'); await bekle(500); assert.equal(await pencere(u, 'isVisible'), false); assert.match(gelen(), /Takip ettiğiniz bir evrak/); assert.ok(!gelen().includes('Gizli ad')); tamam('gizli açılış ve biriken bildirim');
  // sil ve yedekten dön
  await p.fill('input[type=password]', PAROLA); await p.click('text=/^Aç$/'); await p.click('nav >> text=Ayarlar'); await p.click('text=/^Her şeyi sil$/'); await p.click('dialog >> text=Hepsini sil'); await p.waitForSelector('text=Parolasız başla');
  const [s] = await Promise.all([p.waitForEvent('filechooser'), p.click('text=Yedekten dön')]); await s.setFiles(Y); await p.fill('dialog input', PAROLA); await p.click('dialog >> text=Devam'); await p.waitForSelector('text=Evraklarınız kilitli'); await p.fill('input[type=password]', PAROLA); await p.click('text=/^Aç$/'); await p.click('nav >> text=Kişiler'); await p.waitForSelector('text=Mehmet Deneme'); tamam('yedekten dönüş');
  await cik(u); assert.deepEqual(hata, []); console.log('hepsi tamam');
})().catch(async (e) => { console.error('DÜŞTÜ', e, hata, await sonSayfa?.evaluate(() => location.hash + document.body.innerText.slice(0, 600)).catch(() => '')); await sonSayfa?.screenshot({ path: join(C, 'hata.png') }).catch(() => {}); process.exit(1); });
