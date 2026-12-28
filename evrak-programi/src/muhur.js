// Mühür: dosyanın SHA-256 özetinden türeyen giyoş (guilloche) deseni.
// Aynı dosya hep aynı mührü verir; tek bayt değişirse mühür de değişir.
export async function ozet(bayt) {
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256', bayt))].map((b) => b.toString(16).padStart(2, '0')).join('');
}
export function muhurSvg(hex, boy = 64) {
  const b = (hex.match(/../g) || []).map((x) => parseInt(x, 16)); while (b.length < 32) b.push(0);
  const yol = (yap, birim) => { const N = boy > 80 ? 540 : 220; let d = ''; for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2 * birim; const r = yap(a); d += `${i ? 'L' : 'M'}${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`; } return d; };
  const kat = [];
  for (let k = 0; k < 3; k++) {
    const o = k * 5; const dal = 5 + (b[o] % 13); const gen = 3 + (b[o + 1] % 5); const faz = (b[o + 2] / 255) * Math.PI * 2; const ic = 34 - k * 9; const dal2 = 2 + (b[o + 3] % 7); const g2 = (b[o + 4] % 3) + 1;
    for (const f of [0, Math.PI]) kat.push(`<path d="${yol((a) => ic + gen * Math.sin(dal * a + faz + f) + g2 * Math.cos(dal2 * a), 1)}" opacity="${1 - k * 0.2}"/>`);
  }
  // Büyük boyda (giriş ekranı) banknot dokusu: aynı özetten türeyen ince ara katmanlar.
  if (boy > 300) {
    kat.length = 0;
    for (let k = 0; k < 11; k++) {
      const dal = 6 + (b[k] % 11) + k; const gen = 2.5 + (b[k + 11] % 4); const ic = 36 - k * 2.9;
      for (let f = 0; f < 4; f++) kat.push(`<path d="${yol((a) => ic + gen * Math.sin(dal * a + (f * Math.PI) / 2) * Math.cos((2 + (b[k] % 3)) * a), 1)}" opacity="${0.95 - k * 0.05}"/>`);
    }
  }
  // Dış çember dişleri: özetin 16 baytı, her biri bir diş uzunluğu.
  let dis = '';
  for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2 - Math.PI / 2; const u = 42 + ((i % 2 ? b[15 + (i >> 1)] & 15 : b[15 + (i >> 1)] >> 4) / 15) * 5; dis += `M${(50 + 41 * Math.cos(a)).toFixed(1)} ${(50 + 41 * Math.sin(a)).toFixed(1)}L${(50 + u * Math.cos(a)).toFixed(1)} ${(50 + u * Math.sin(a)).toFixed(1)}`; }
  return `<svg viewBox="0 0 100 100" width="${boy}" height="${boy}" fill="none" stroke="currentColor" stroke-width="${boy > 300 ? 0.16 : boy > 80 ? 0.7 : 1.3}" aria-hidden="true"><circle cx="50" cy="50" r="48.5"/>${kat.join('')}<path d="${dis}" stroke-width="${boy > 300 ? 0.5 : boy > 80 ? 1.4 : 2.2}"/></svg>`;
}
