// Sayfanın ana programdan isteyebileceği işlerin tamamı. Dosya sistemi ya da ağ erişimi verilmez.
const { contextBridge, ipcRenderer: i } = require('electron');
contextBridge.exposeInMainWorld('masaustu', {
  koru: (metin) => i.invoke('koru', metin),
  coz: (metin) => i.invoke('coz', metin),
  plan: (p) => i.invoke('plan', p),
  acildi: () => i.invoke('acildi'),
  deneme: () => i.invoke('deneme'),
  otomatik: (v) => i.invoke('otomatik', v),
  kaydet: (ad, bayt) => i.invoke('kaydet', ad, bayt),
  ortak: (is, ...x) => i.invoke('ortak', is, ...x),
  git: (f) => { i.on('git', (_, h) => f(h)); },
  kilitlenince: (f) => { i.on('kilitle', () => f()); },
});
