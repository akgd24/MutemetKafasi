import * as T from './gunler.js';

const $ = (id) => document.getElementById(id);
const kac = (s) => String(s).replace(/[&<>"']/g, (h) => `&#${h.charCodeAt(0)};`);
const TURLER = { dogum: 'Doğum günü', yildonum: 'Yıl dönümü', odeme: 'Ödeme', randevu: 'Randevu', diger: 'Diğer' };
const KATEGORI = { resmi: 'Resmî ve ulusal', dini: 'Dini gün', ozel: 'Özel gün' };
const HATLAR = [[0, 'Aynı gün'], [1, '1 gün önce'], [3, '3 gün önce'], [5, '5 gün önce'], [7, '1 hafta önce'], [14, '2 hafta önce'], [30, '30 gün önce']];
const yerel = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null; // mağazasız Android uygulaması (takvim-mobil/)
const onizleme = /claude/.test(location.hostname); // Claude önizlemesinde indirme ve kurulum kapalıdır

/* ---- Kayıt: yalnızca bu cihazda ---- */
const oku = (a, y) => { try { return JSON.parse(localStorage.getItem('visne.' + a)) ?? y; } catch { return y; } };
let yazildi = true;
const yaz = (a, d) => { try { localStorage.setItem('visne.' + a, JSON.stringify(d)); } catch { yazildi = false; } };
const temizKayit = (k) => {
  if (!k || typeof k.ad !== 'string' || !k.ad.trim() || !/^\d{4}-\d\d-\d\d$/.test(k.tarih) || !T.gecerli(...T.parca(k.tarih))) return null;
  return {
    id: typeof k.id === 'string' && k.id ? k.id.slice(0, 60) : yeniId(), ad: k.ad.trim().slice(0, 80), tarih: k.tarih, yilli: !!k.yilli,
    tur: k.tur in TURLER ? k.tur : 'diger', tekrar: ['yil', 'ay', 'yok'].includes(k.tekrar) ? k.tekrar : 'yil',
    hat: HATLAR.some(([n]) => n === k.hat) ? k.hat : 5, not: typeof k.not === 'string' ? k.not.slice(0, 200) : '',
  };
};
const yeniId = () => 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
let kayitlar = [].concat(oku('kayitlar', [])).map(temizKayit).filter(Boolean);
const ayar = { tema: 'oto', gor: 'ay', hat: 5, ...oku('ayar', {}) };
ayar.mod = { resmi: 'hatirlat', dini: 'hatirlat', ozel: 'hatirlat', ...ayar.mod };
let tamam = oku('tamam', []); // "Tamam" denilen hatırlatmalar

let simdi = T.bugun();
let [yil, ay] = T.parca(simdi);
let onbellek = {};
const gunler = (y) => (onbellek[y] ??= T.yilGunleri(y, kayitlar, ayar.mod, ayar.hat));
const aralik = (bas, son) => {
  const l = [];
  for (let y = T.parca(bas)[0]; y <= T.parca(son)[0]; y++) l.push(...gunler(y));
  return l.filter((o) => o.tarih >= bas && o.tarih <= son);
};
const besYil = () => { const [y, a, g] = T.parca(simdi); return T.anahtar(y + 5, a, Math.min(g, T.aySonu(y + 5, a))); };
const kalan = (t) => { const n = T.fark(simdi, t); return n === 0 ? 'bugün' : n === 1 ? 'yarın' : n > 0 ? `${n} gün` : `${-n} gün önce`; };

/* ---- Çizim ---- */
function dal() {
  const sirada = aralik(simdi, besYil()).filter((o) => o.ana).slice(0, 2);
  const meyve = (o, x, y, r, p) => {
    if (!o) return '';
    const n = T.fark(simdi, o.tarih);
    const yazi = n < 2 ? `<text x="${x}" y="${y + r * .13}" font-size="${r * .42}" fill="#fff">${n ? 'Yarın' : 'Bugün'}</text>`
      : `<text x="${x}" y="${y + r * .2}" font-size="${r * (n > 99 ? .72 : .9)}" fill="#fff">${n}</text><text x="${x}" y="${y + r * .56}" font-size="${Math.max(15, r * .26)}" fill="#fff">gün</text>`;
    return `<path d="M${x - r} ${y - r * .1}C${x - r} ${y - r * .95} ${x - r * .35} ${y - r * 1.05} ${x} ${y - r * .82}C${x + r * .35} ${y - r * 1.05} ${x + r} ${y - r * .95} ${x + r} ${y - r * .1}C${x + r} ${y + r * .6} ${x + r * .5} ${y + r} ${x} ${y + r}S${x - r} ${y + r * .6} ${x - r} ${y - r * .1}Z" fill="url(#${p})"/>
      <path d="M${x - r * .72} ${y - r * .22}C${x - r * .68} ${y - r * .55} ${x - r * .5} ${y - r * .7} ${x - r * .32} ${y - r * .7}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="${r * .09}" stroke-linecap="round"/>${yazi}`;
  };
  $('visneler').innerHTML = `<svg viewBox="0 0 420 268" aria-hidden="true">
    <defs><linearGradient id="p1" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="#f23c9c"/><stop offset="1" stop-color="#b90a64"/></linearGradient>
    <linearGradient id="p2" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="#c22a68"/><stop offset="1" stop-color="#8c1746"/></linearGradient></defs>
    <path d="M-40 60C60 46 130 40 210 36S350 34 470 6" fill="none" stroke="#8d2c52" stroke-width="9" stroke-linecap="round"/>
    <g class="sark"><path d="M210 36C196 70 168 84 148 116" fill="none" stroke="#e58bb2" stroke-width="5" stroke-linecap="round"/>
    ${sirada[1] ? '<path d="M210 36C236 66 296 88 310 134" fill="none" stroke="#e58bb2" stroke-width="5" stroke-linecap="round"/>' : ''}
    <path d="M214 36C250 28 310 40 344 88C288 100 236 84 214 36Z" fill="#a83a68"/><path d="M214 36C258 50 300 66 344 88" fill="none" stroke="#d3709a" stroke-width="2.5"/>
    <path d="M206 36C168 26 118 34 84 70C130 88 180 78 206 36Z" fill="#7b2145"/><path d="M206 36C164 44 124 54 84 70" fill="none" stroke="#b2517c" stroke-width="2.5"/>
    ${meyve(sirada[0], 148, 184, 80, 'p1')}${meyve(sirada[1], 310, 188, 58, 'p2')}</g></svg>
    <div class="sirada">${sirada.map((o) => `<button data-gun="${o.tarih}"><b>${kac(o.ad)}</b><span>${T.uzun(o.tarih, o.tarih.slice(0, 4) !== simdi.slice(0, 4))}</span></button>`).join('')}</div>`;

  const vakti = aralik(simdi, T.ekle(simdi, 30)).filter((o) => o.hat != null && T.fark(simdi, o.tarih) <= o.hat);
  const acik = vakti.filter((o) => !tamam.includes(o.id + '|' + o.tarih));
  $('hatirlatma').innerHTML = `<h2>Hatırlatmalar</h2>` + (acik.length
    ? `<ul>${acik.map((o) => `<li><div><strong>${kac(o.ad)}</strong><small>${T.uzun(o.tarih, false)}${o.not ? ' · ' + kac(o.not) : ''}</small></div><em>${kalan(o.tarih)}</em><button data-tamam="${kac(o.id + '|' + o.tarih)}" aria-label="${kac(o.ad)}: gördüm">Gördüm</button></li>`).join('')}</ul>`
    : `<p>${vakti.length ? 'Hepsini gördünüz.' : 'Şu an vakti gelen gün yok.'} Yaklaşan günler burada belirir.</p>`);
}

const harita = (l) => l.reduce((m, o) => ((m[o.tarih] ??= []).push(o), m), {});
function ustSinif(l) { return l?.length ? 'k-' + l[0].tur : ''; }

function olayListesi(l) {
  return `<ul class="olaylar">${l.map((o) => `<li><button data-gun="${o.tarih}"><span class="no k-${o.tur}">${T.parca(o.tarih)[2]}</span><div><strong>${kac(o.ad)}</strong><small>${[T.uzun(o.tarih, false), o.alt ? TURLER[o.alt] : KATEGORI[o.tur], kac(o.not)].filter(Boolean).join(' · ')}</small></div><em>${kalan(o.tarih)}</em></button></li>`).join('')}</ul>`;
}
const diniNotu = (y) => (y < T.DINI_ILK || y > T.DINI_SON) && ayar.mod.dini !== 'gizle'
  ? `<p class="bos">${y} için dini günler yüklü değil; Diyanet listeleri ${T.DINI_ILK}–${T.DINI_SON} arasını kapsıyor.</p>` : '';

function ayEkrani() {
  $('baslik').innerHTML = `${T.AYLAR[ay - 1]} <span>${yil}</span>`;
  const son = T.aySonu(yil, ay), bas = T.anahtar(yil, ay, 1), bit = T.anahtar(yil, ay, son);
  const l = aralik(bas, bit), m = harita(l);
  // Olgunlaşan noktalar: hatırlatılacak güne son 5 günde nokta büyür
  const olgun = {};
  for (const o of aralik(bas, T.ekle(bit, 5))) if (o.hat) for (let i = 1; i <= Math.min(5, o.hat); i++) {
    const t = T.ekle(o.tarih, -i);
    olgun[t] = Math.max(olgun[t] || 0, 6 - i);
  }
  let h = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map((g) => `<i>${g}</i>`).join('') + '<span></span>'.repeat(T.haftaGunu(bas));
  for (let g = 1; g <= son; g++) {
    const t = T.anahtar(yil, ay, g), o = m[t];
    h += `<button class="gun${T.haftaGunu(t) > 4 ? ' sonu' : ''}${t === simdi ? ' simdi' : ''}" data-gun="${t}" aria-label="${T.uzun(t)}${t === simdi ? ', bugün' : ''}${o ? ': ' + kac(o.map((x) => x.ad).join(', ')) : ''}"><span class="no ${ustSinif(o)}">${g}</span>`
      + (o ? `<ul>${o.slice(0, 2).map((x) => `<li>${kac(x.ad)}</li>`).join('')}${o.length > 2 ? `<li>+${o.length - 2}</li>` : ''}</ul>` : '')
      + (olgun[t] ? `<span class="olgun" style="width:${olgun[t] * 1.6 + 2}px;height:${olgun[t] * 1.6 + 2}px"></span>` : '') + '</button>';
  }
  $('ekran').innerHTML = `<div class="izgara">${h}</div>
    <div class="lejant"><span><b class="k-kisisel"></b>Sizin gününüz</span><span><b class="k-resmi"></b>Resmî</span><span><b class="k-dini"></b>Dini</span><span><b class="k-ozel"></b>Özel</span><span><b class="olgun"></b>Yaklaşıyor</span></div>
    ${l.length ? olayListesi(l) : '<p class="bos">Bu ay boş. Bir güne dokunup ekleyebilirsiniz.</p>'}${diniNotu(yil)}`;
}
function yilEkrani() {
  $('baslik').textContent = yil;
  const m = harita(gunler(yil));
  $('ekran').innerHTML = `<div class="ikon-yil">${T.AYLAR.map((ad, i) => {
    const bas = T.anahtar(yil, i + 1, 1);
    let h = '<span></span>'.repeat(T.haftaGunu(bas));
    for (let g = 1; g <= T.aySonu(yil, i + 1); g++) h += `<span class="${ustSinif(m[T.anahtar(yil, i + 1, g)])}">${g}</span>`;
    return `<button data-ay="${i + 1}" aria-label="${ad} ${yil}"><h3>${ad}</h3><div class="mini">${h}</div></button>`;
  }).join('')}</div>${diniNotu(yil)}`;
}
const suz = { ara: '', tur: '' };
function listeEkrani() {
  $('baslik').textContent = 'Önümüzdeki 5 yıl';
  $('ekran').innerHTML = `<div class="suz"><input id="ara" type="search" placeholder="Ara: bayram, kira, Ayşe" aria-label="Günlerde ara" value="${kac(suz.ara)}">
    <select id="suz-tur" aria-label="Tür"><option value="">Bütün günler</option><option value="kisisel">Sizin günleriniz</option>${Object.entries(KATEGORI).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div><div id="sonuc"></div>`;
  $('suz-tur').value = suz.tur;
  const ciz = () => {
    const a = suz.ara.toLocaleLowerCase('tr').trim();
    const l = aralik(simdi, besYil()).filter((o) => (!suz.tur || o.tur === suz.tur) && (!a || (o.ad + ' ' + o.not).toLocaleLowerCase('tr').includes(a)));
    const gr = {};
    for (const o of l) (gr[o.tarih.slice(0, 4)] ??= []).push(o);
    $('sonuc').innerHTML = Object.entries(gr).map(([y, x]) => `<h3>${y}</h3>${olayListesi(x)}`).join('')
      || `<p class="bos">${suz.tur === 'kisisel' && !a ? 'Henüz kendi gününüz yok. Yukarıya bir tarih yazın.' : 'Eşleşen gün yok.'}</p>`;
  };
  $('ara').oninput = (e) => { suz.ara = e.target.value; ciz(); };
  $('suz-tur').onchange = (e) => { suz.tur = e.target.value; ciz(); };
  ciz();
}
function ciz() {
  dal();
  ({ ay: ayEkrani, yil: yilEkrani, liste: listeEkrani }[ayar.gor] || ayEkrani)();
  $('gezin').hidden = ayar.gor === 'liste';
  document.querySelectorAll('[data-gor]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.gor === ayar.gor));
  document.querySelectorAll('[data-tema-sec]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.temaSec === ayar.tema));
}
function tema() {
  if (ayar.tema === 'oto') delete document.documentElement.dataset.tema; else document.documentElement.dataset.tema = ayar.tema;
}
function degisti() {
  onbellek = {};
  yaz('kayitlar', kayitlar); yaz('ayar', ayar); yaz('tamam', tamam);
  ciz();
  hatirlatmalariIlet();
  if (!yazildi) bildir('Bu tarayıcı kayda izin vermiyor; günler sayfa kapanınca silinir.');
}

let zaman;
function bildir(metin, dugme, is) {
  const b = $('bildiri');
  b.textContent = metin;
  if (dugme) { const d = document.createElement('button'); d.textContent = dugme; d.onclick = () => { b.className = ''; is(); }; b.append(d); }
  b.className = 'var';
  clearTimeout(zaman);
  zaman = setTimeout(() => { b.className = ''; }, 7000);
}

/* ---- Hızlı yazma ---- */
const satirlar = () => $('yazi').value.split('\n').filter((s) => s.trim());
const TEKRAR = { yil: 'her yıl', ay: 'her ay', yok: 'tek sefer' };
$('yazi').oninput = () => {
  $('cozum').textContent = satirlar().map((s) => {
    const k = T.satirCoz(s, simdi, ayar.hat);
    if (!k) return s.trim().length > 5 ? `"${s.trim()}" içinde tarih ve isim bulamadım. Örnek: 12 Mart annemin doğum günü` : '';
    const [y, a, g] = T.parca(k.tarih);
    const ne = k.tekrar === 'ay' ? `ayın ${g}. günü` : k.tekrar === 'yok' || k.yilli ? `${g} ${T.AYLAR[a - 1]} ${y}` : `${g} ${T.AYLAR[a - 1]}`;
    return `${k.ad}: ${ne}, ${TEKRAR[k.tekrar]}, ${k.hat ? k.hat + ' gün önce' : 'aynı gün'} hatırlatılır`;
  }).filter(Boolean).join('\n');
};
$('yazi').onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('hizli').requestSubmit(); } };
$('hizli').onsubmit = (e) => {
  e.preventDefault();
  const kalanSatir = [], yeni = [];
  for (const s of satirlar()) { const k = T.satirCoz(s, simdi, ayar.hat); if (k) yeni.push({ id: yeniId(), ...k }); else kalanSatir.push(s); }
  $('yazi').value = kalanSatir.join('\n');
  $('yazi').oninput();
  if (!yeni.length) { if (!kalanSatir.length) $('yazi').focus(); else bildir('Tarihi anlayamadım. Örnek: 12 Mart annemin doğum günü'); return; }
  kayitlar.push(...yeni);
  degisti();
  if (yazildi) bildir(yeni.length > 1 ? `${yeni.length} gün eklendi` : `${yeni[0].ad} eklendi`, 'Geri al', () => { kayitlar = kayitlar.filter((k) => !yeni.includes(k)); degisti(); });
};

/* ---- Pencereler ---- */
const secenek = (l) => l.map(([d, a]) => `<option value="${d}">${a}</option>`).join('');
$('k-tur').innerHTML = secenek(Object.entries(TURLER));
$('k-hat').innerHTML = $('a-hat').innerHTML = secenek(HATLAR);
document.querySelectorAll('[data-mod]').forEach((s) => {
  s.innerHTML = secenek([['hatirlat', 'Hatırlat'], ['goster', 'Yalnız göster'], ['gizle', 'Gizle']]);
  s.value = ayar.mod[s.dataset.mod];
  s.onchange = () => { ayar.mod[s.dataset.mod] = s.value; degisti(); };
});
$('a-hat').value = ayar.hat;
$('a-hat').onchange = (e) => { ayar.hat = +e.target.value; degisti(); };

let duzenlenen = null;
function kayitAc(k, tarih) {
  duzenlenen = k || null;
  $('k-baslik').textContent = k ? 'Günü düzenle' : 'Yeni gün';
  const d = k || { ad: '', tarih: tarih || simdi, tur: 'dogum', tekrar: 'yil', hat: ayar.hat, not: '' };
  for (const a of ['ad', 'tarih', 'tur', 'tekrar', 'hat', 'not']) $('k-' + a).value = d[a];
  $('k-sil').hidden = !k;
  $('d-gun').close();
  $('d-kayit').showModal();
  if (!k) $('k-ad').focus();
}
$('kayit').onsubmit = (e) => {
  const tarih = $('k-tarih').value, ad = $('k-ad').value.trim();
  if (!ad) { e.preventDefault(); return; }
  const yeni = temizKayit({
    id: duzenlenen?.id, ad, tarih, tur: $('k-tur').value, tekrar: $('k-tekrar').value, hat: +$('k-hat').value, not: $('k-not').value.trim(),
    yilli: duzenlenen?.tarih === tarih ? duzenlenen.yilli : T.parca(tarih)[0] < T.parca(simdi)[0],
  });
  if (!yeni) { e.preventDefault(); return; }
  kayitlar = duzenlenen ? kayitlar.map((k) => (k.id === yeni.id ? yeni : k)) : [...kayitlar, yeni];
  degisti();
  if (yazildi) bildir('Kaydedildi');
};
$('k-sil').onclick = () => {
  const s = duzenlenen;
  kayitlar = kayitlar.filter((k) => k.id !== s.id);
  $('d-kayit').close();
  degisti();
  bildir(`${s.ad} silindi`, 'Geri al', () => { kayitlar.push(s); degisti(); });
};
let acikGun;
function gunAc(t) {
  acikGun = t;
  const l = aralik(t, t);
  if (!l.length) return kayitAc(null, t);
  $('g-baslik').textContent = T.uzun(t);
  $('g-liste').innerHTML = `<ul class="olaylar">${l.map((o) => {
    const ic = `<span class="no k-${o.tur}">${T.parca(t)[2]}</span><div><strong>${kac(o.ad)}</strong><small>${[o.alt ? TURLER[o.alt] : KATEGORI[o.tur], kac(o.not), o.hat == null ? '' : o.hat ? `${o.hat} gün önce hatırlatılır` : 'Aynı gün hatırlatılır'].filter(Boolean).join(' · ')}</small></div>`;
    return `<li><button ${o.tur === 'kisisel' ? `data-duzenle="${kac(o.id)}"` : 'disabled style="cursor:default"'}>${ic}${o.tur === 'kisisel' ? '<em>Düzenle</em>' : ''}</button></li>`;
  }).join('')}</ul>`;
  $('d-gun').showModal();
}
$('g-ekle').onclick = () => kayitAc(null, acikGun);
$('yeni').onclick = () => kayitAc();
$('ayar-ac').onclick = () => $('d-ayar').showModal();

const git = (n) => { if (ayar.gor === 'yil') yil += n; else { ay += n; if (ay < 1) { ay = 12; yil--; } if (ay > 12) { ay = 1; yil++; } } yil = Math.min(2199, Math.max(1901, yil)); ciz(); };
$('geri').onclick = () => git(-1);
$('ileri').onclick = () => git(1);
$('bugune').onclick = () => { [yil, ay] = T.parca(simdi); ciz(); };
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (e.target.tagName === 'DIALOG') { // pencerenin dışına dokununca kapat
    const r = e.target.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close();
  }
  if (!b) return;
  const d = b.dataset;
  if ('kapat' in d) b.closest('dialog').close();
  else if (d.gun) gunAc(d.gun);
  else if (d.duzenle) kayitAc(kayitlar.find((k) => k.id === d.duzenle));
  else if (d.ay) { ay = +d.ay; ayar.gor = 'ay'; yaz('ayar', ayar); ciz(); }
  else if (d.gor) { ayar.gor = d.gor; yaz('ayar', ayar); ciz(); }
  else if (d.temaSec) { ayar.tema = d.temaSec; tema(); yaz('ayar', ayar); ciz(); }
  else if (d.tamam) { tamam = [...tamam, d.tamam].slice(-200); yaz('tamam', tamam); dal(); }
});
document.addEventListener('keydown', (e) => {
  if (e.target.matches('input,textarea,select') || document.querySelector('dialog[open]') || ayar.gor === 'liste' || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'ArrowLeft') git(-1);
  if (e.key === 'ArrowRight') git(1);
});
let dokunma = null;
$('ekran').addEventListener('touchstart', (e) => { dokunma = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
$('ekran').addEventListener('touchend', (e) => {
  if (!dokunma || ayar.gor === 'liste') return;
  const x = e.changedTouches[0].clientX - dokunma[0], y = e.changedTouches[0].clientY - dokunma[1];
  if (Math.abs(x) > 60 && Math.abs(x) > 2 * Math.abs(y)) git(x < 0 ? 1 : -1);
}, { passive: true });

/* ---- Dosyalar ---- */
async function indir(ad, icerik, tip) {
  if (yerel) {
    try {
      const { uri } = await yerel.Filesystem.writeFile({ path: ad, data: icerik, directory: 'CACHE', encoding: 'utf8' });
      await yerel.Share.share({ title: ad, files: [uri] });
    } catch (e) { if (!/cancel/i.test(e?.message)) bildir('Dosya paylaşılamadı.'); }
    return;
  }
  if (onizleme) return bildir('Bu bir önizleme; dosya indirme, takvim yayınlandığında çalışır.');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([icerik], { type: tip }));
  a.download = ad;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
}
$('ics').onclick = () => { $('d-ayar').close(); indir('visne-takvimi.ics', T.icsYap(aralik(simdi, besYil()), simdi), 'text/calendar;charset=utf-8'); };
$('yedek-al').onclick = () => { $('d-ayar').close(); indir(`visne-yedek-${simdi}.json`, JSON.stringify({ surum: 1, kayitlar }, null, 1), 'application/json'); };
$('yedek-yukle').onclick = () => $('yedek-dosya').click();
$('yedek-dosya').onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  $('d-ayar').close();
  let gelen;
  try { gelen = JSON.parse(await f.text()).kayitlar.map(temizKayit).filter(Boolean); } catch { return bildir('Bu dosya bir Vişne Takvimi yedeği değil.'); }
  const once = kayitlar, ids = new Set(gelen.map((k) => k.id));
  kayitlar = [...kayitlar.filter((k) => !ids.has(k.id)), ...gelen];
  degisti();
  bildir(`${gelen.length} gün yüklendi`, 'Geri al', () => { kayitlar = once; degisti(); });
};

/* ---- Bildirim ve kurulum ---- */
/* Android uygulaması: hatırlatmalar telefonun alarm sistemine kurulur, uygulama kapalıyken de çalar.
   Telefon uygulama başına 500 alarma izin verir; en yakın 400'ü kurulur, uygulama her açıldığında yenilenir. */
let kurma = Promise.resolve();
const alarmlariKur = () => (kurma = kurma.then(async () => {
  const L = yerel.LocalNotifications;
  if ((await L.checkPermissions()).display !== 'granted') return;
  const an = Date.now();
  const l = aralik(simdi, besYil()).filter((o) => o.hat != null).flatMap((o) => [...new Set([o.hat, 0])].map((n) => {
    const [y, a, g] = T.parca(T.ekle(o.tarih, -n));
    return { title: o.ad, body: `${n === 0 ? 'Bugün' : n === 1 ? 'Yarın' : `${n} gün kaldı`} · ${T.uzun(o.tarih, false)}${o.not ? ' · ' + o.not : ''}`, at: new Date(y, a - 1, g, 9) };
  })).filter((b) => b.at > an).sort((x, y) => x.at - y.at).slice(0, 400);
  const { notifications: eski } = await L.getPending();
  if (eski.length) await L.cancel({ notifications: eski.map(({ id }) => ({ id })) });
  // Kimlik güne bağlı: yeni kurulan alarm, ekranda duran eski bildirimin yerine geçmesin
  const sayac = {};
  if (l.length) await L.schedule({ notifications: l.map(({ at, title, body }) => {
    const gun = Math.round(at / 864e5), i = (sayac[gun] = (sayac[gun] ?? -1) + 1);
    return { id: gun * 100 + i, title, body, largeBody: body, channelId: 'hatirlatma', schedule: { at, allowWhileIdle: true } };
  }) });
}).catch((e) => console.error('Alarm kurulamadı', e)));

const bildirimVar = 'Notification' in window && 'serviceWorker' in navigator && !onizleme;
async function hatirlatmalariIlet() {
  if (yerel) return alarmlariKur();
  if (!bildirimVar || Notification.permission !== 'granted') return;
  const liste = aralik(simdi, besYil()).filter((o) => o.hat != null).map((o) => ({ k: o.id + '|' + o.tarih, ad: o.ad, tarih: o.tarih, hat: o.hat, gun: T.uzun(o.tarih, false) }));
  const kayit = await navigator.serviceWorker.ready;
  kayit.active.postMessage({ tip: 'hatirlatmalar', liste });
  try { await kayit.periodicSync?.register('hatirlat', { minInterval: 12 * 36e5 }); } catch { /* izin yoksa uygulama açıkken denetlenir */ }
}
async function bildirimDugmesi() {
  const b = $('bildirim-ac');
  const izin = yerel ? (await yerel.LocalNotifications.checkPermissions()).display.replace(/^prompt.*/, 'default') : bildirimVar ? Notification.permission : '';
  b.disabled = izin !== 'default';
  b.textContent = { granted: 'Uygulama bildirimleri açık', denied: `Bildirimler ${yerel ? 'telefon' : 'tarayıcı'} ayarından engelli`, default: 'Uygulama bildirimlerini aç' }[izin]
    || (onizleme ? 'Bildirimler yayınlandığında açılır' : 'Bildirim için önce uygulamayı kurun');
}
$('bildirim-ac').onclick = async () => { await (yerel ? yerel.LocalNotifications : Notification)[yerel ? 'requestPermissions' : 'requestPermission'](); bildirimDugmesi(); hatirlatmalariIlet(); };
bildirimDugmesi();

let kurulum;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); kurulum = e; $('kur').hidden = false; $('kur-not').hidden = true; });
$('kur').onclick = async () => { kurulum?.prompt(); await kurulum?.userChoice; $('kur').hidden = true; };
addEventListener('appinstalled', () => { $('kur').hidden = true; });
if (matchMedia('(display-mode: standalone)').matches) $('kur-not').textContent = 'Uygulama bu cihazda kurulu.';
if ('serviceWorker' in navigator && !onizleme && !yerel) navigator.serviceWorker.register('sw.js').catch(() => {});
if (kayitlar.length) navigator.storage?.persist?.().catch(() => {});

// Gece yarısı geçince ya da uygulama öne gelince günü tazele
function tazele() { const b = T.bugun(); if (b !== simdi) { simdi = b; onbellek = {}; ciz(); } hatirlatmalariIlet(); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) tazele(); });
setInterval(tazele, 15 * 6e4);

document.querySelectorAll('[data-web]').forEach((e) => { e.hidden = !!yerel; });
document.querySelectorAll('[data-yerel]').forEach((e) => { e.hidden = !yerel; });
async function yerelBasla() {
  yerel.App.addListener('backButton', () => { const d = document.querySelector('dialog[open]'); if (d) d.close(); else yerel.App.minimizeApp(); });
  yerel.App.addListener('resume', tazele);
  const L = yerel.LocalNotifications;
  await L.createChannel({ id: 'hatirlatma', name: 'Gün hatırlatmaları', importance: 4, visibility: 1 });
  if ((await L.checkPermissions()).display.startsWith('prompt')) await L.requestPermissions();
  await bildirimDugmesi();
  hatirlatmalariIlet();
}

tema();
ciz();
if (yerel) yerelBasla(); else hatirlatmalariIlet();
