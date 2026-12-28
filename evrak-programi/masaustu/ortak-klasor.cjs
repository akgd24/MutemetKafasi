// Ortak klasöre sınırlı erişim: yalnızca seçilen klasörde, yalnızca Mühürdar'ın kendi dosya adları.
const f = require('node:fs/promises'); const { join, isAbsolute, basename } = require('node:path'); const { execFile } = require('node:child_process');
const AYAR = 'muhurdar-ortak.json'; const AD = /^[kdn]-[\w-]{1,40}\.\d{1,9}\.mhr$/; let kok = '';
const oku = async (y) => { try { return await f.readFile(y); } catch (e) { if (e.code === 'ENOENT') return null; throw e; } };
const denetle = (ad) => { if (!kok || !AD.test(ad)) throw new Error('Geçersiz dosya adı'); return join(kok, 'veri', ad); };
/** Yoksa oluşturur; varsa dokunmadan false döner. */
async function yarat(y, veri) {
  let d; try { d = await f.open(y, 'wx'); } catch (e) { if (e.code === 'EEXIST') return false; throw e; }
  try { await d.writeFile(veri); await d.sync().catch(() => {}); } catch (e) { await d.close().catch(() => {}); await f.unlink(y).catch(() => {}); throw e; } await d.close(); return true;
}
/** Z:\ gibi eşlenmiş sürücü başka bilgisayarda farklı olabilir; ağdaki gerçek yolu bulunur. */
function agYolu(y) {
  const m = process.platform === 'win32' && y.match(/^([A-Za-z]):(.*)$/); if (!m) return Promise.resolve(y);
  return new Promise((ok) => { execFile(join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'reg.exe'), ['query', `HKCU\\Network\\${m[1]}`, '/v', 'RemotePath'], { windowsHide: true }, (h, c) => { const u = !h && c.match(/RemotePath\s+REG_\w+\s+(\\\\[^\r\n]+)/)?.[1].trim(); ok(u ? u.replace(/\\$/, '') + m[2] : y); }); });
}
module.exports = {
  agYolu,
  async bak(yol) { // klasörün kendisi ya da içindeki Muhurdar-Ortak
    if (typeof yol !== 'string' || !isAbsolute(yol)) throw new Error('Klasör yolu tam olmalı (ör. \\\\sunucu\\ortak\\Muhurdar-Ortak).');
    for (const y of [yol, join(yol, 'Muhurdar-Ortak')]) { const b = await oku(join(y, AYAR)); if (b) return { yol: y, ayar: b.toString('utf8') }; }
    await f.access(yol); return { yol, ayar: null };
  },
  async kur(yol, ayar) { const y = basename(yol) === 'Muhurdar-Ortak' ? yol : join(yol, 'Muhurdar-Ortak'); await f.mkdir(join(y, 'veri'), { recursive: true }); if (!await yarat(join(y, AYAR), ayar)) throw new Error('Bu klasörde zaten bir ortak çalışma var; katılmayı seçin.'); return y; },
  ac(yol) { kok = yol || ''; },
  async liste() { if (!kok) throw new Error('Ortak klasör seçilmedi'); await f.access(join(kok, AYAR)); const k = join(kok, 'veri'); const l = (await f.readdir(k)).filter((a) => AD.test(a)); return l.map((ad) => ({ ad })); },
  async oku(ad) { return oku(denetle(ad)); },
  async zaman(ad) { try { return (await f.stat(denetle(ad))).mtimeMs; } catch { return 0; } },
  async yaz(ad, bayt) { return yarat(denetle(ad), bayt); },
  async sil(ad) { await f.unlink(denetle(ad)).catch(() => {}); }, // açık dosya silinemezse sonraki sürümde yeniden denenir
};
