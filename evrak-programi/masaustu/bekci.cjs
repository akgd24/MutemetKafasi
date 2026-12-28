// Vadesi gelen bildirimleri seçer. Electron'dan bağımsızdır; test/bekci.test.mjs ile sınanır.
const iki = (n) => String(n).padStart(2, '0');
const an = (d) => `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}T${iki(d.getHours())}:${iki(d.getMinutes())}`;

/** `son` ile `simdi` arasında zamanı gelenler; bilgisayar kapalıyken birikenler toparlanır. */
function sec(liste, son, simdi) {
  const enEski = new Date(simdi); enEski.setDate(enEski.getDate() - 14);
  const bas = !son ? an(simdi) : son < an(enEski) ? an(enEski) : son;
  const gelen = liste.filter((x) => x.z > bas && x.z <= an(simdi));
  const isler = [...new Map(gelen.filter((x) => !x.ozet).map((x) => [x.k, x])).values()]; // aynı işin yalnızca son durumu
  const ozet = gelen.filter((x) => x.ozet).slice(-1);
  const toplu = isler.length > 3 ? [{ b: `${isler.length} hatırlatmanız var`, a: `${isler.slice(0, 3).map((x) => x.b).join(', ')}…`, h: 'masa', k: 'toplu' }] : isler;
  return [...toplu, ...ozet];
}
/** Ad gizleme açıksa ya da program kilitliyse içerik yazılmaz. */
const gizle = (x) => (x.ozet ? x : { ...x, b: x.k === 'toplu' ? x.b : 'Takip ettiğiniz bir evrak için hatırlatma', a: 'Ayrıntı için Mühürdar\'ı açın.' });
module.exports = { an, sec, gizle };
