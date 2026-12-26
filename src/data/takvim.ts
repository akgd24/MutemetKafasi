// Maaş ve mevzuat takvimi: sayfa ve .ics dosyası aynı listeyi kullanır.
// Kurallar sabittir; tarihler derleme anından itibaren 13 ay için üretilir.

export type Olay = { tarih: string; baslik: string; aciklama: string; tur: 'maas' | 'enflasyon' | 'katsayi' | 'beyan'; url?: string };

// Sabit tarihli resmî tatiller (ay-gün). Dinî bayramlar her yıl değiştiği için burada yok.
const TATIL = ['01-01', '04-23', '05-01', '05-19', '07-15', '08-30', '10-29'];

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const isGunu = (d: Date) => d.getDay() !== 0 && d.getDay() !== 6 && !TATIL.includes(iso(d).slice(5));

/** Tatile denk gelen günü bir önceki (geri) ya da sonraki (ileri) iş gününe kaydırır. */
function kaydir(d: Date, yon: -1 | 1) {
  const x = new Date(d);
  while (!isGunu(x)) x.setDate(x.getDate() + yon);
  return x;
}

const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

export function takvim(bas = new Date(), ay = 13): Olay[] {
  const out: Olay[] = [];
  const y0 = bas.getFullYear(), m0 = bas.getMonth();
  for (let i = 0; i < ay; i++) {
    const y = y0 + Math.floor((m0 + i) / 12), m = (m0 + i) % 12;
    const once = AY[(m + 11) % 12];

    const maas = kaydir(new Date(y, m, 15), -1);
    out.push({ tarih: iso(maas), tur: 'maas', baslik: 'Memur maaşları yatar', url: '/blog/maas-gunu-sss',
      aciklama: `${AY[m]} maaşı peşin ödenir. Ayın 15'i hafta sonu ya da resmî tatile denk geldiğinde ödeme genellikle bir önceki iş günü yapılır.` });

    // TÜİK TÜFE'yi ayın 3'ünde açıklar; 3'ü hafta sonu ya da resmî tatilse bir sonraki iş gününe kayar
    // (ör. 3 Ocak 2026 Cumartesi → 5 Ocak, 3 Ocak 2021 Pazar → 4 Ocak).
    const enf = kaydir(new Date(y, m, 3), 1);
    out.push({ tarih: iso(enf), tur: 'enflasyon', baslik: `${once} enflasyonu açıklanır`, url: '/blog/enflasyon-farki-nedir',
      aciklama: `TÜİK ${once} ayı TÜFE verisini saat 10.00'da açıklar.` + (enf.getDate() !== 3 ? ' Ayın 3\'ü hafta sonu ya da resmî tatile denk geldiği için açıklama bir sonraki iş gününe kayar.' : '') + (m === 0 ? ' Aralık verisiyle memur ve emekli ocak zammı kesinleşir.' : m === 6 ? ' Haziran verisiyle memur ve emekli temmuz zammı kesinleşir.' : '') });

    const beyan = kaydir(new Date(y, m, 26), 1);
    out.push({ tarih: iso(beyan), tur: 'beyan', baslik: 'MUHSGK beyan ve ödeme son günü', url: '/blog/muhsgk',
      aciklama: `${once} ayına ait muhtasar ve prim hizmet beyannamesinin verilmesi ve vergisinin ödenmesi için son gün.` });

    if (m === 0 || m === 6) {
      out.push({ tarih: iso(new Date(y, m, 1)), tur: 'katsayi', baslik: `Yeni katsayı dönemi (${m === 0 ? 'Ocak–Haziran' : 'Temmuz–Aralık'} ${y})`, url: '/blog/ocak-temmuz-katsayi',
        aciklama: 'Memur aylık, taban aylık ve yan ödeme katsayıları yenilenir; fark bordroları ve vergi matrahı kontrolü gündeme gelir.' });
    }
  }
  const today = iso(bas);
  return out.filter((o) => o.tarih >= today).sort((a, b) => a.tarih.localeCompare(b.tarih));
}

/** RFC 5545 takvim dosyası */
export function ics(olaylar: Olay[], site: string) {
  const fold = (s: string) => s.replace(/\\/g, '\\\\').replace(/[,;]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MutemetKafasi//Maas Takvimi//TR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'X-WR-CALNAME:MutemetKafası Maaş Takvimi', 'X-WR-TIMEZONE:Europe/Istanbul'];
  for (const o of olaylar) {
    const d = o.tarih.replace(/-/g, '');
    const next = new Date(o.tarih + 'T00:00:00Z'); next.setUTCDate(next.getUTCDate() + 1);
    lines.push('BEGIN:VEVENT', `UID:${d}-${o.tur}@mutemetkafasi`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d}`,
      `DTEND;VALUE=DATE:${next.toISOString().slice(0, 10).replace(/-/g, '')}`, `SUMMARY:${fold(o.baslik)}`,
      `DESCRIPTION:${fold(o.aciklama + (o.url ? '\n' + new URL(o.url, site) : ''))}`, 'TRANSP:TRANSPARENT', 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  // Uzun satırları 70 karakterde katla (RFC 5545 §3.1)
  const katla = (l: string) => { const p: string[] = []; for (let i = 0; i < l.length; i += 70) p.push((i ? ' ' : '') + l.slice(i, i + 70)); return p.join('\r\n'); };
  return lines.map(katla).join('\r\n') + '\r\n';
}
