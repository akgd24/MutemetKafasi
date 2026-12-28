// Mühürdar masaüstü programı: pencere, saat yanındaki simge, bildirimler. Ağ bağlantısı kurmaz.
const { app, BrowserWindow, Tray, Menu, Notification, dialog, ipcMain, powerMonitor, protocol, safeStorage, session, shell } = require('electron');
const { readFileSync, writeFileSync, renameSync, rmSync, existsSync } = require('node:fs');
const { writeFile } = require('node:fs/promises');
const { join } = require('node:path');
const { an, sec, gizle } = require('./bekci.cjs');
const ortak = require('./ortak-klasor.cjs');

const KOK = 'muhurdar://uygulama/';
app.setName('Mühürdar'); app.setAppUserModelId('net.mutemetkafasi.muhurdar');
app.setPath('userData', process.env.MUHURDAR_VERI && !app.isPackaged ? process.env.MUHURDAR_VERI : join(app.getPath('appData'), 'Muhurdar'));
const dosya = (ad) => join(app.getPath('userData'), ad);
for (const s of ['disable-background-networking', 'disable-component-update', 'disable-domain-reliability', 'no-pings']) app.commandLine.appendSwitch(s);
app.commandLine.appendSwitch('host-resolver-rules', 'MAP * ~NOTFOUND'); // hiçbir alan adı çözülmez
protocol.registerSchemesAsPrivileged([{ scheme: 'muhurdar', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);

let pencere; let simge; let cikiyor = false; let acik = false; let plan = null; let son = ''; const canli = new Set();
const sayfa = readFileSync(join(__dirname, 'uygulama', 'Muhurdar.html'));
const resim = (ad) => join(__dirname, 'simge', ad);

/* ---------- Saklama: Windows hesabına bağlı şifreleme (DPAPI) ---------- */
const kasaVar = () => safeStorage.isEncryptionAvailable() && (process.platform !== 'linux' || safeStorage.getSelectedStorageBackend() !== 'basic_text');
const yaz = (ad, veri) => { writeFileSync(dosya(`${ad}.yeni`), veri); renameSync(dosya(`${ad}.yeni`), dosya(ad)); };
function planOku() {
  try { const b = readFileSync(dosya('plan.dat')); plan = JSON.parse(kasaVar() ? safeStorage.decryptString(b) : b.toString()); } catch { plan = null; }
  try { son = readFileSync(dosya('son.txt'), 'utf8').trim(); } catch { son = ''; }
}

/* ---------- Bildirimler ---------- */
function goster(x) {
  if (process.env.MUHURDAR_KAYIT && !app.isPackaged) writeFileSync(process.env.MUHURDAR_KAYIT, `${x.b}|${x.a}\n`, { flag: 'a' });
  const n = new Notification({ title: x.b, body: x.a, silent: plan?.ses === false, timeoutType: 'never', icon: resim('simge.png') });
  canli.add(n); if (canli.size > 40) canli.delete(canli.values().next().value); // çöp toplayıcı tıklamayı düşürmesin
  n.on('click', () => { ac(); pencere.webContents.send('git', x.h || 'masa'); canli.delete(n); }); n.on('failed', (_, h) => console.error('bildirim', h)); n.show();
}
function kontrol() {
  const simdi = new Date(); if (an(simdi) === son) return;
  if (plan) for (const x of sec(plan.liste, son, simdi)) goster(plan.gizli || (plan.parolali && !acik) ? gizle(x) : x);
  son = an(simdi); yaz('son.txt', son);
}

/* ---------- Pencere ---------- */
function disari(url) { // evrakın kaynak adresi gibi bağlantılar: yalnızca onayla ve kendi tarayıcısında
  if (!/^https?:\/\//i.test(url)) return;
  const c = dialog.showMessageBoxSync(pencere, { type: 'question', buttons: ['Tarayıcıda aç', 'Vazgeç'], defaultId: 1, cancelId: 1, title: 'Mühürdar', message: 'Bu bağlantı internette açılacak.', detail: url.slice(0, 300) });
  if (c === 0) shell.openExternal(url);
}
const guvenli = { sandbox: true, contextIsolation: true, nodeIntegration: false, spellcheck: false, plugins: true, devTools: !app.isPackaged };
app.on('web-contents-created', (_, w) => {
  w.on('will-navigate', (e) => { if (w.getURL().startsWith('muhurdar:') && !e.url.startsWith(KOK)) { e.preventDefault(); disari(e.url); } });
  w.on('will-attach-webview', (e) => e.preventDefault());
  w.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('blob:muhurdar:')) return { action: 'allow', overrideBrowserWindowOptions: { autoHideMenuBar: true, title: 'Mühürdar', icon: resim('simge.png'), webPreferences: { ...guvenli, preload: undefined } } };
    disari(url); return { action: 'deny' };
  });
  w.on('context-menu', (_e, p) => {
    const m = [p.isEditable && { role: 'cut', label: 'Kes', enabled: p.editFlags.canCut }, (p.isEditable || p.selectionText) && { role: 'copy', label: 'Kopyala', enabled: p.editFlags.canCopy }, p.isEditable && { role: 'paste', label: 'Yapıştır' }, p.isEditable && { role: 'selectAll', label: 'Tümünü seç' }].filter(Boolean);
    if (m.length) Menu.buildFromTemplate(m).popup();
  });
});
function pencereKur(gizli) {
  pencere = new BrowserWindow({ width: 1320, height: 860, minWidth: 420, minHeight: 560, show: false, title: 'Mühürdar', backgroundColor: '#fbf0f6', autoHideMenuBar: true, icon: resim('simge.png'), webPreferences: { ...guvenli, preload: join(__dirname, 'kopru.cjs'), backgroundThrottling: false } });
  if (!gizli) pencere.once('ready-to-show', () => { pencere.maximize(); pencere.show(); });
  pencere.webContents.on('did-start-navigation', (e) => { if (e.isMainFrame && !e.isSameDocument) acik = false; });
  pencere.webContents.on('will-prevent-unload', (e) => { // yazılmakta olan evrak var
    if (dialog.showMessageBoxSync(pencere, { type: 'warning', buttons: ['Bekle', 'Yine de çık'], defaultId: 0, cancelId: 0, title: 'Mühürdar', message: 'Evraklar hâlâ kaydediliyor.', detail: 'Şimdi çıkarsanız son eklenenler kaybolabilir.' }) === 1) e.preventDefault(); else cikiyor = false;
  });
  pencere.on('close', (e) => {
    if (cikiyor) return; e.preventDefault(); pencere.hide();
    if (!existsSync(dosya('kapandi.txt'))) { yaz('kapandi.txt', '1'); goster({ b: 'Mühürdar çalışmaya devam ediyor', a: 'Bildirimler gelmeye devam eder. Açmak ya da çıkmak için saatin yanındaki simgeyi kullanın.', h: 'masa' }); }
  });
  pencere.loadURL(KOK);
}
function ac() { if (!pencere || pencere.isDestroyed()) pencereKur(false); if (pencere.isMinimized()) pencere.restore(); pencere.show(); pencere.focus(); }

/* ---------- Windows ile başlama ---------- */
const giris = { name: 'Muhurdar', path: process.execPath, args: ['--gizli'] };
function otomatik(v) {
  if (!app.isPackaged || process.platform !== 'win32') return false;
  if (typeof v === 'boolean') app.setLoginItemSettings({ ...giris, openAtLogin: v });
  return app.getLoginItemSettings(giris).openAtLogin;
}

/* ---------- Köprü ---------- */
function kopru(ad, is) { ipcMain.handle(ad, (e, ...x) => { if (e.sender !== pencere?.webContents || !e.senderFrame?.url.startsWith(KOK)) throw new Error('İzin yok'); return is(...x); }); }
kopru('koru', (m) => (kasaVar() ? safeStorage.encryptString(String(m)).toString('base64') : null));
kopru('coz', (m) => safeStorage.decryptString(Buffer.from(String(m), 'base64')));
kopru('plan', (p) => {
  kontrol(); // eski listede bu dakikaya düşen bildirim atlanmasın
  plan = { liste: p.liste, gizli: !!p.gizli, ses: !!p.ses, parolali: !!p.parolali }; const m = JSON.stringify(plan); yaz('plan.dat', kasaVar() ? safeStorage.encryptString(m) : m);
});
kopru('acildi', () => { acik = true; });
kopru('deneme', () => goster({ b: 'Deneme bildirimi', a: 'Bildirimler çalışıyor.', h: 'bildirimler' }));
kopru('otomatik', otomatik);
kopru('kaydet', async (ad, bayt) => {
  const r = await dialog.showSaveDialog(pencere, { title: 'Kaydet', defaultPath: join(app.getPath('documents'), ad), filters: [ad.endsWith('.xlsx') ? { name: 'Excel dosyası', extensions: ['xlsx'] } : { name: 'Mühürdar yedeği', extensions: ['muhurdar'] }] });
  if (r.canceled) return false; await writeFile(r.filePath, bayt); return true;
});
kopru('ortak', async (is, ...x) => {
  if (is === 'sec') { const r = await dialog.showOpenDialog(pencere, { title: 'Ortak klasörü seçin', properties: ['openDirectory', 'createDirectory'] }); return r.canceled ? null : ortak.agYolu(r.filePaths[0]); }
  if (!['bak', 'kur', 'ac', 'liste', 'oku', 'zaman', 'yaz', 'sil'].includes(is)) throw new Error('Bilinmeyen iş'); return ortak[is](...x);
});

if (!app.requestSingleInstanceLock()) app.quit();
else {
  try { rmSync(dosya('blob_storage'), { recursive: true, force: true }); } catch { /* önceki oturumun geçici dosyaları */ }
  app.on('second-instance', (_, a) => { if (!a.includes('--gizli')) ac(); });
  app.on('before-quit', () => { cikiyor = true; });
  app.on('window-all-closed', () => { if (cikiyor) app.quit(); });
  app.whenReady().then(() => {
    const o = session.defaultSession; const izinli = ['media', 'clipboard-read', 'clipboard-sanitized-write', 'persistent-storage'];
    protocol.handle('muhurdar', (r) => (new URL(r.url).pathname === '/' ? new Response(sayfa, { headers: { 'content-type': 'text/html; charset=utf-8' } }) : new Response(null, { status: 404 })));
    o.webRequest.onBeforeRequest((d, f) => f({ cancel: !/^(muhurdar|blob|data|chrome-extension|chrome|devtools):/.test(d.url) }));
    o.setPermissionRequestHandler((w, izin, f, d) => f(w === pencere?.webContents && izinli.includes(izin) && !d.mediaTypes?.includes('audio')));
    o.setPermissionCheckHandler((w, izin) => w === pencere?.webContents && izinli.includes(izin));
    Menu.setApplicationMenu(Menu.buildFromTemplate([{ label: 'Görünüm', submenu: [{ role: 'zoomIn', label: 'Yakınlaştır' }, { role: 'zoomIn', accelerator: 'CommandOrControl+=', visible: false }, { role: 'zoomOut', label: 'Uzaklaştır' }, { role: 'resetZoom', label: 'Gerçek boyut' }, { role: 'togglefullscreen', label: 'Tam ekran' }] }]));
    planOku(); if (!existsSync(dosya('ilk.txt'))) { yaz('ilk.txt', '1'); otomatik(true); }
    simge = new Tray(resim(process.platform === 'win32' ? 'simge.ico' : 'tepsi.png')); simge.setToolTip('Mühürdar');
    simge.setContextMenu(Menu.buildFromTemplate([{ label: 'Mühürdar\'ı aç', click: ac }, { type: 'separator' }, { label: 'Çık (bildirimler durur)', click: () => { cikiyor = true; app.quit(); } }])); simge.on('click', ac);
    pencereKur(process.argv.includes('--gizli'));
    kontrol(); setInterval(kontrol, 15000); powerMonitor.on('resume', kontrol);
    powerMonitor.on('lock-screen', () => pencere?.webContents.send('kilitle'));
  });
}
