// Kıst maaş hesabı (memur). Kurallar: aylık 15'inde peşin ödenir ve 15'inden sonraki ayın 14'üne kadar
// olan dönemi karşılar; her ay 30 gün kabul edilir (ayın 31'i sayılmaz). Ayrıntı: /blog/kist-maas
export type KistDurum = 'basla' | 'ayril' | 'olum';

const gun30 = (d: Date) => Math.min(d.getDate(), 30);

/** Tarihin içinde bulunduğu maaş döneminin başlangıcı (15'i) ve sonu (sonraki ayın 14'ü). */
export function maasDonemi(d: Date) {
  const y = d.getFullYear(), m = d.getMonth();
  const bas = d.getDate() >= 15 ? new Date(y, m, 15) : new Date(y, m - 1, 15);
  const bit = new Date(bas.getFullYear(), bas.getMonth() + 1, 14);
  return { bas, bit };
}

export function kist(durum: KistDurum, tarih: Date, aylik: number) {
  const { bas, bit } = maasDonemi(tarih);
  const g = gun30(tarih);
  // Dönemin başından (15'i dahil) tarihe kadar geçen gün (tarih hariç), 30 gün esasıyla
  const gecen = tarih.getDate() >= 15 ? g - 15 : (30 - 15 + 1) + (g - 1);
  const kalan = 30 - gecen; // tarih dahil dönem sonuna kadar
  const gunluk = Math.round((aylik / 30) * 100) / 100;
  let gun = 0, aciklama = '';
  if (durum === 'basla') {
    gun = kalan;
    aciklama = `Başlama gününden dönem sonuna (${bit.getDate()} ${bit.toLocaleDateString('tr-TR', { month: 'long' })}) kadar ${gun} gün için kıst maaş ödenir; bir sonraki 15'inden itibaren tam maaş alırsınız.`;
  } else if (durum === 'ayril') {
    gun = kalan;
    aciklama = gecen === 0
      ? 'Ayrılış maaş gününe denk geliyor: bu dönem için hiç çalışılmamışsa peşin ödenen maaşın tamamı iade edilir.'
      : `Dönemin ilk ${gecen} günü için maaş hak edildi; kalan ${gun} günlük kısım fazla ödenmiştir ve geri alınır.`;
  } else {
    gun = 0;
    aciklama = 'Vefat hâlinde peşin ödenen maaş geri alınmaz. Mirasçılara ölüm yardımı ödenir: /blog/olum-yardimi';
  }
  const tutar = Math.round(aylik / 30 * gun * 100) / 100;
  return { donemBas: bas, donemBit: bit, gun, gecen, gunluk, tutar, aciklama };
}
