// "Maaşım neden değişti?" — iki bordroyu kalem kalem karşılaştırıp farkın olası sebeplerini sıralar.
// Hesap yapmaz, kullanıcının bordrolarındaki tutarları karşılaştırır. Açıklamalar olası sebeplerdir.

export const ODEMELER = [
  ['aylik', 'Aylıklar', 'gösterge + ek gösterge + taban aylık + kıdem aylığı toplamı'],
  ['yan', 'Yan ödeme', ''],
  ['oht', 'Özel hizmet tazminatı', ''],
  ['ekOdeme', 'Ek ödeme (666 KHK)', ''],
  ['ilave', 'İlave ödeme', '375 KHK ek 40'],
  ['aile', 'Aile yardımı', 'eş + çocuk'],
  ['digerOdeme', 'Diğer ödemeler', 'ikramiye, fark, nöbet, fazla mesai vb.'],
] as const;
export const KESINTILER = [
  ['emeklilik', 'Emeklilik keseneği / primi', ''],
  ['gss', 'Genel sağlık sigortası', ''],
  ['gv', 'Gelir vergisi', ''],
  ['dv', 'Damga vergisi', ''],
  ['sendika', 'Sendika aidatı', ''],
  ['digerKesinti', 'Diğer kesintiler', 'icra, kredi, lojman, nafaka, kişi borcu'],
] as const;

export type Anahtar = (typeof ODEMELER)[number][0] | (typeof KESINTILER)[number][0];
export type Bordro = Record<Anahtar, number>;
export const BOS: Bordro = { aylik: 0, yan: 0, oht: 0, ekOdeme: 0, ilave: 0, aile: 0, digerOdeme: 0, emeklilik: 0, gss: 0, gv: 0, dv: 0, sendika: 0, digerKesinti: 0 };

export type Sebep = { baslik: string; aciklama: string; etki: number };
const r2 = (n: number) => Math.round(n * 100) / 100;
const yuzde = (a: number, b: number) => (a > 0 ? (b / a - 1) * 100 : NaN);

export function toplam(b: Bordro) {
  const brut = r2(ODEMELER.reduce((s, [k]) => s + (b[k] || 0), 0));
  const kesinti = r2(KESINTILER.reduce((s, [k]) => s + (b[k] || 0), 0));
  return { brut, kesinti, net: r2(brut - kesinti) };
}

/** a: önceki bordro, b: bu ayki bordro, ay: bu ayki bordronun ayı (0 = Ocak) */
export function karsilastir(a: Bordro, b: Bordro, ay: number): { sebepler: Sebep[]; netFark: number } {
  const S: Sebep[] = [];
  const d = (k: Anahtar) => r2((b[k] || 0) - (a[k] || 0));
  const esik = 1; // 1 TL altı farkları yok say

  // 1) Katsayıya bağlı kalemler birlikte aynı oranda arttı mı?
  const katsayili: Anahtar[] = ['aylik', 'yan', 'oht', 'ekOdeme', 'ilave'];
  const oranlar = katsayili.filter((k) => a[k] > 0 && b[k] > 0).map((k) => ({ k, o: yuzde(a[k], b[k]) }));
  const artanlar = oranlar.filter((x) => x.o > 0.5);
  let zamOrani = NaN;
  const zamKalemleri = new Set<Anahtar>();
  if (artanlar.length >= 2) {
    const sirali = artanlar.map((x) => x.o).sort((p, q) => p - q);
    const medyan = sirali[Math.floor(sirali.length / 2)];
    const benzer = artanlar.filter((x) => Math.abs(x.o - medyan) <= 1.5);
    if (benzer.length >= 2) {
      zamOrani = medyan;
      benzer.forEach((x) => zamKalemleri.add(x.k));
      const etki = r2(benzer.reduce((s, x) => s + d(x.k), 0));
      S.push({
        baslik: `Maaş zammı / katsayı artışı (yaklaşık %${medyan.toFixed(2).replace('.', ',')})`,
        aciklama: `Şu kalemler aynı oranda arttı: ${benzer.map((x) => ODEMELER.find((o) => o[0] === x.k)![1]).join(', ')}. Bu, ocak ve temmuzda yenilenen memur maaş katsayılarının değiştiğini gösterir.${ay === 0 || ay === 6 ? '' : ' Bordronuz ocak ya da temmuz dışında bir aya aitse, geriye dönük fark ödemesi de olabilir.'}`,
        etki,
      });
    }
  }

  // 2) Aylıklar zamdan farklı değiştiyse: derece/kademe/kıdem
  if (!zamKalemleri.has('aylik') && Math.abs(d('aylik')) >= esik) {
    S.push({
      baslik: d('aylik') > 0 ? 'Kademe, derece ya da kıdem ilerlemesi' : 'Aylıklarda azalma',
      aciklama: d('aylik') > 0
        ? 'Gösterge, ek gösterge ya da kıdem aylığı değişmiş olabilir. Her yıl kademe ilerlemesi, her üç yılda bir derece yükselmesi ve hizmet yılının artması aylıkları yükseltir. Görevde yükselme ya da öğrenim değişikliği de etkiler.'
        : 'Aylık tutarı düştüyse aylıksız izin, göreve başlama/ayrılma (kıst maaş) ya da disiplin cezası gibi bir sebep olabilir. Mutemedinize sorun.',
      etki: d('aylik'),
    });
  }

  // 3) Yan ödeme, OHT, ek ödeme, ilave ödeme zamdan farklı değiştiyse
  const ozel: [Anahtar, string, string, string][] = [
    ['yan', 'Yan ödeme değişti', 'Yan ödeme puanı unvana ve göreve bağlıdır. Unvan ya da görev değişikliği puanı değiştirir.', 'Yan ödeme puanınız düşmüş ya da bir kısmı kesilmiş olabilir.'],
    ['oht', 'Özel hizmet tazminatı değişti', 'Tazminat oranı unvana, dereceye ve görev yerine bağlıdır. Derece yükselmesi ya da unvan değişikliği oranı artırabilir.', 'Unvan, görev yeri ya da derece değişikliği oranı düşürmüş olabilir.'],
    ['ekOdeme', 'Ek ödeme değişti', 'Ek ödeme oranı unvana ve kuruma göre belirlenir.', 'Bazı izin ve raporlarda ek ödemeden kesinti yapılabilir; unvan ya da kurum değişikliği oranı da değiştirir.'],
    ['ilave', 'İlave ödeme değişti', 'İlave ödeme tüm kapsamdakilere aynı tutarda ödenir; değişim çoğunlukla katsayıdan gelir.', 'Kıst ödeme ya da aylıksız izin gibi bir durum ilave ödemeyi azaltmış olabilir.'],
  ];
  for (const [k, bas, art, az] of ozel) {
    if (zamKalemleri.has(k) || Math.abs(d(k)) < esik) continue;
    S.push({ baslik: bas, aciklama: d(k) > 0 ? art : az, etki: d(k) });
  }

  // 4) Aile yardımı
  if (Math.abs(d('aile')) >= esik) {
    const katsayiOrani = yuzde(a.aile, b.aile);
    const zamla = Number.isFinite(zamOrani) && Math.abs(katsayiOrani - zamOrani) <= 1.5;
    if (!zamla) S.push({
      baslik: d('aile') > 0 ? 'Aile yardımı arttı' : 'Aile yardımı azaldı',
      aciklama: d('aile') > 0
        ? 'Eş yardımı ya da yeni bir çocuk için yardım başlamış olabilir. Aile durum bildiriminiz işlendiyse bu normaldir.'
        : 'Eşiniz işe başlamış, bir çocuğunuz 6 yaşını doldurmuş (0–6 yaş yardımı daha yüksektir) ya da yaş sınırını aşmış olabilir. Aile durum bildiriminizi kontrol edin.',
      etki: d('aile'),
    });
    else S.push({ baslik: 'Aile yardımı zamla arttı', aciklama: 'Aile yardımı da katsayıya bağlıdır; zamla aynı oranda artar.', etki: d('aile') });
  }

  // 5) Diğer ödemeler
  if (Math.abs(d('digerOdeme')) >= esik) S.push({
    baslik: d('digerOdeme') > 0 ? 'Ek bir ödeme var' : 'Geçen ayki ek ödeme bu ay yok',
    aciklama: d('digerOdeme') > 0
      ? 'Üç ayda bir ödenen toplu sözleşme ikramiyesi, geriye dönük fark, nöbet ya da fazla mesai ücreti gibi bir ödeme bu ay eklenmiş olabilir.'
      : 'Geçen ay toplu sözleşme ikramiyesi, fark ya da nöbet ücreti gibi tek seferlik bir ödeme vardı; bu ay olmadığı için net düştü. Bu bir kesinti değildir.',
    etki: d('digerOdeme'),
  });

  // 6) Emeklilik ve GSS
  const sosyal = r2(d('emeklilik') + d('gss'));
  if (Math.abs(sosyal) >= esik) S.push({
    baslik: sosyal > 0 ? 'Emeklilik ve sağlık primi arttı' : 'Emeklilik ve sağlık primi azaldı',
    aciklama: 'Bu kesintiler aylıklara bağlı olarak hesaplanır. Aylıklarınız arttıkça bunlar da artar; tek başına bir sorun işareti değildir.',
    etki: -sosyal,
  });

  // 7) Gelir vergisi
  if (Math.abs(d('gv')) >= esik) {
    const brutO = yuzde(toplam(a).brut, toplam(b).brut);
    const gvO = yuzde(a.gv, b.gv);
    let baslik: string, aciklama: string;
    if (ay === 0 && d('gv') < 0) {
      baslik = 'Yeni yıl: vergi matrahı sıfırlandı';
      aciklama = 'Gelir vergisi yıl içinde birikerek (kümülatif) hesaplanır ve her ocakta sıfırlanır. Bu yüzden ocakta vergi diliminiz %15\'e döner ve vergi azalır.';
    } else if (d('gv') > 0 && (!Number.isFinite(gvO) || !Number.isFinite(brutO) || gvO > brutO + 5)) {
      baslik = 'Vergi dilimi atlamış olabilirsiniz';
      aciklama = 'Gelir vergisi kümülatif hesaplanır: yıl ilerledikçe birikmiş matrahınız büyür ve bir üst dilime (%15 → %20 → %27…) geçersiniz. Maaşınız aynı kalsa bile vergi artar ve net düşer. Bu çoğunlukla yılın ikinci yarısında olur ve ocakta düzelir.';
    } else {
      baslik = d('gv') > 0 ? 'Gelir vergisi arttı' : 'Gelir vergisi azaldı';
      aciklama = d('gv') > 0 ? 'Vergiye tabi ödemeleriniz arttığı için gelir vergisi de arttı.' : 'Vergiye tabi ödemeleriniz azaldığı ya da asgari ücret istisnası arttığı için gelir vergisi azaldı.';
    }
    S.push({ baslik, aciklama, etki: -d('gv') });
  }

  // 8) Damga vergisi
  if (Math.abs(d('dv')) >= esik) S.push({ baslik: 'Damga vergisi değişti', aciklama: 'Damga vergisi brüt ödemelerinize göre hesaplanır; ödemeler değiştikçe küçük farklar çıkar.', etki: -d('dv') });

  // 9) Sendika
  if (Math.abs(d('sendika')) >= esik) S.push({
    baslik: a.sendika === 0 ? 'Sendika aidatı kesilmeye başladı' : b.sendika === 0 ? 'Sendika aidatı kesilmiyor' : 'Sendika aidatı değişti',
    aciklama: 'Sendikaya üye olduğunuzda aidat kesilmeye başlar. Aidat tutarları sendika tüzüğüne göre değişebilir.',
    etki: -d('sendika'),
  });

  // 10) Diğer kesintiler
  if (Math.abs(d('digerKesinti')) >= esik) S.push({
    baslik: d('digerKesinti') > 0 ? 'Yeni bir kesinti var' : 'Bir kesinti sona erdi',
    aciklama: d('digerKesinti') > 0
      ? 'Maaş haczi (icra), kredi taksiti, lojman kirası, nafaka ya da kişi borcu kesintisi başlamış olabilir. Bordrodaki kesinti satırının adına bakın; bilmediğiniz bir kesinti varsa mutemedinize sorun.'
      : 'Bir kredi, haciz ya da borç kesintisi bitmiş olabilir.',
    etki: -d('digerKesinti'),
  });

  S.sort((x, y) => Math.abs(y.etki) - Math.abs(x.etki));
  return { sebepler: S, netFark: r2(toplam(b).net - toplam(a).net) };
}
