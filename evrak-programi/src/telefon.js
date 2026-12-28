// iPhone bildirim listesi. iOS bir uygulamanın en çok 64 bekleyen bildirimine izin verir; en yakın işler öne alınır.
const SINIR = 60; const OZET = 15;
const gizle = (x) => (x.ozet ? x : { ...x, b: 'Takip ettiğiniz bir evrak için hatırlatma', a: 'Ayrıntı için Mühürdar\'ı açın.' });
/** planUret çıktısından telefona kurulacak bildirimler: aynı dakikaya düşen üçten çok iş tek bildirimde toplanır. */
export function telefonPlani(liste, gizli = false) {
  const g = new Map(); for (const x of liste) if (!x.ozet) g.set(x.z, [...(g.get(x.z) || []), x]);
  const isler = [...g.values()].flatMap((l) => (l.length > 3 ? [{ z: l[0].z, b: `${l.length} hatırlatmanız var`, a: gizli ? 'Ayrıntı için Mühürdar\'ı açın.' : `${l.slice(0, 3).map((x) => x.b).join(', ')}…`, h: 'masa', k: 'toplu' }] : gizli ? l.map(gizle) : l));
  const ozetler = liste.filter((x) => x.ozet); const c = [...isler.slice(0, SINIR - 1 - Math.min(ozetler.length, OZET)), ...ozetler.slice(0, OZET)].sort((a, b) => a.z.localeCompare(b.z));
  if (c.length < isler.length + ozetler.length) { // liste sığmadı: uygulama açılınca yenilenir
    const kesik = [isler, ozetler].map((l) => l.find((x) => !c.includes(x))?.z).filter(Boolean).sort()[0];
    c.push({ z: kesik, b: 'Mühürdar\'ı açın', a: 'Sonraki bildirimlerin kurulması için uygulamayı bir kez açmanız yeterli.', h: 'masa', k: 'yenile' }); c.sort((a, b) => a.z.localeCompare(b.z));
  }
  return c;
}
