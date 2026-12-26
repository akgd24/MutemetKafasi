// "Size uygun rehber" yönlendiricisi: statü → konu → önerilen yazılar ve araçlar.
// Yazı adresleri src/content/blog altındaki dosya adlarıdır; olmayan bir ad derlemede sessizce atlanır.

export const PROFILLER = [
  { id: 'memur', ad: 'Memurum', alt: '657 sayılı Kanun, kadrolu' },
  { id: '4b', ad: 'Sözleşmeli personelim', alt: '4/B' },
  { id: '4c', ad: 'Geçici personelim', alt: '4/C' },
  { id: 'isci', ad: 'İşçiyim', alt: 'Kamu ya da özel sektör' },
  { id: 'emekli', ad: 'Emekliyim / emekliliğe yakınım', alt: 'SGK, Emekli Sandığı' },
  { id: 'mutemet', ad: 'Mutemetim / mali işlerdeyim', alt: 'Bordro, harcama, denetim' },
] as const;

export const KONULAR = [
  { id: 'maas', ad: 'Maaşım ve kesintilerim' },
  { id: 'haklar', ad: 'İzin, rapor ve yardımlar' },
  { id: 'emeklilik', ad: 'Emeklilik ve SGK' },
  { id: 'yolluk', ad: 'Yolluk ve harcırah' },
  { id: 'borc', ad: 'Borç, icra, yersiz ödeme' },
  { id: 'degisiklik', ad: 'Yeni başladım / durumum değişti' },
  { id: 'is', ad: 'Günlük iş ve süreçler' },
] as const;

type Oneri = { yazilar: string[]; araclar?: string[] };
type Harita = Partial<Record<(typeof KONULAR)[number]['id'], Oneri>>;

const ORTAK_YOLLUK: Oneri = { yazilar: ['gecici-gorev-yollugu-hesaplama', 'tayin-surekli-gorev-yollugu', 'yolluk-bildirimi', 'tedavi-yollugu', 'yurt-disi-gorev-yollugu'] };
const ORTAK_BORC: Oneri = { yazilar: ['fazla-odeme-geri-alinmasi', 'maasa-haciz-geldi', 'aylik-kesme-cezasi', 'yargi-karari-odeme', 'maasim-neden-eksik-yatti'], araclar: ['/maas-ve-butce/ayliksiz-izin-kisi-borcu'] };

export const REHBER: Record<(typeof PROFILLER)[number]['id'], Harita> = {
  memur: {
    maas: { yazilar: ['maas-bordrosu-nasil-okunur', 'memur-maasi-nasil-hesaplanir', 'maasim-neden-eksik-yatti', 'yil-sonunda-maas-neden-dusuyor', 'enflasyon-farki-nedir', 'ek-odeme-nedir', 'tazminatlar-rehberi', 'asgari-ucret-istisnasi-memur', 'damga-vergisi-maas'],
      araclar: ['/maas-ve-butce/memur-maasi-hesaplayici', '/maas-ve-butce/bordromu-anlat', '/maas-ve-butce/ocak-2027-zam-hesaplayici'] },
    haklar: { yazilar: ['raporlu-gunlerde-maas', 'aile-yardimi-odenegi', 'dogum-izni-sut-izni-maas', 'ucretsiz-izin-maas-emeklilik', 'dogum-yardimi', 'aile-durum-bildirimi', 'yabanci-dil-tazminati', 'olum-yardimi', 'mal-bildirimi'],
      araclar: ['/maas-ve-butce/ayliksiz-izin-kisi-borcu'] },
    emeklilik: { yazilar: ['5434-mu-5510-mu', 'emekli-ikramiyesi-hesaplama', 'emeklilige-ayrilirken', 'hitap-nedir', 'sgk-primleri-memur', 'askerlik-suresi-memuriyet', 'dogum-borclanmasi', 'bes-otomatik-katilim'], araclar: ['/maas-ve-butce/emekli-ikramiyesi-hesaplayici'] },
    yolluk: ORTAK_YOLLUK,
    borc: ORTAK_BORC,
    degisiklik: { yazilar: ['ilk-maas-ne-zaman-yatar', 'kist-maas', 'maas-nakil-bildirimi', 'kumulatif-vergi-matrahi', 'ogrenim-degisikligi-maas', 'kademe-derece-ilerlemesi', 'vekalet-ayligi', 'maas-promosyonu'],
      araclar: ['/maas-ve-butce/memur-maasi-hesaplayici'] },
  },
  '4b': {
    maas: { yazilar: ['sozlesmeli-personel-4b', 'maas-bordrosu-nasil-okunur', 'maasim-neden-eksik-yatti', 'yil-sonunda-maas-neden-dusuyor', 'enflasyon-farki-nedir', 'damga-vergisi-maas'], araclar: ['/maas-ve-butce/ocak-2027-zam-hesaplayici'] },
    haklar: { yazilar: ['sozlesmeli-personel-4b', 'raporlu-gunlerde-maas', 'dogum-izni-sut-izni-maas', 'aile-yardimi-odenegi', 'ucretsiz-izin-maas-emeklilik', 'gss-bakmakla-yukumlu'] },
    emeklilik: { yazilar: ['sgk-primleri-memur', 'dogum-borclanmasi', 'bes-otomatik-katilim', 'emeklilige-ayrilirken'] },
    yolluk: ORTAK_YOLLUK,
    borc: ORTAK_BORC,
    degisiklik: { yazilar: ['ilk-maas-ne-zaman-yatar', 'kist-maas', 'kumulatif-vergi-matrahi', 'maas-promosyonu'] },
  },
  '4c': {
    maas: { yazilar: ['gecici-personel-4c', 'maas-bordrosu-nasil-okunur', 'maasim-neden-eksik-yatti', 'yil-sonunda-maas-neden-dusuyor', 'damga-vergisi-maas'] },
    haklar: { yazilar: ['gecici-personel-4c', 'raporlu-gunlerde-maas', 'dogum-izni-sut-izni-maas', 'gss-bakmakla-yukumlu'] },
    emeklilik: { yazilar: ['sgk-primleri-memur', 'dogum-borclanmasi', 'bes-otomatik-katilim'] },
    borc: ORTAK_BORC,
    degisiklik: { yazilar: ['ilk-maas-ne-zaman-yatar', 'kist-maas', 'kumulatif-vergi-matrahi'] },
  },
  isci: {
    maas: { yazilar: ['kamu-iscisi-bordrosu', 'brut-ayni-net-neden-degisiyor', 'yil-sonunda-maas-neden-dusuyor', 'yan-haklar-ve-ek-odemeler', 'fazla-mesai-ucreti-hesaplama', 'kumulatif-vergi-matrahi'],
      araclar: ['/maas-ve-butce/hesaplayici', '/maas-ve-butce/tazminat-hesaplayici'] },
    haklar: { yazilar: ['yillik-izin-ucreti-hesaplama', 'kidem-tazminati-nasil-hesaplanir', 'ihbar-tazminati-nedir', 'fazla-mesai-ucreti-hesaplama', 'gss-bakmakla-yukumlu'], araclar: ['/maas-ve-butce/tazminat-hesaplayici'] },
    emeklilik: { yazilar: ['emekli-maasi-nasil-hesaplanir', 'bes-otomatik-katilim', 'dogum-borclanmasi'] },
    borc: { yazilar: ['maasa-haciz-geldi', 'fazla-odeme-geri-alinmasi'] },
    degisiklik: { yazilar: ['kumulatif-vergi-matrahi', 'kidem-tazminati-nasil-hesaplanir', 'ihbar-tazminati-nedir'] },
  },
  emekli: {
    maas: { yazilar: ['emekli-maasi-nasil-hesaplanir', 'enflasyon-farki-nedir'], araclar: ['/maas-ve-butce/ocak-2027-zam-hesaplayici'] },
    emeklilik: { yazilar: ['emeklilige-ayrilirken', 'emekli-ikramiyesi-hesaplama', '5434-mu-5510-mu', 'hitap-nedir', 'askerlik-suresi-memuriyet', 'dogum-borclanmasi', 'bes-otomatik-katilim'], araclar: ['/maas-ve-butce/emekli-ikramiyesi-hesaplayici', '/maas-ve-butce/ocak-2027-zam-hesaplayici'] },
    haklar: { yazilar: ['olum-yardimi', 'gss-bakmakla-yukumlu'] },
    borc: { yazilar: ['maasa-haciz-geldi', 'fazla-odeme-geri-alinmasi'] },
  },
  mutemet: {
    is: { yazilar: ['mutemet-nedir-ne-is-yapar', 'bir-mutemetin-ay-takvimi', 'mutemetlikte-sik-hatalar', 'onceki-ayla-karsilastirma', 'excel-bordro-kontrolu', 'harcama-belgeleri', 'odeme-emri-belgesi', 'kbs-nedir', 'muhsgk', 'yil-sonu-islemleri'],
      araclar: ['/maas-takvimi', '/maas-ve-butce/memur-maasi-hesaplayici'] },
    maas: { yazilar: ['memur-maasi-nasil-hesaplanir', 'fark-bordrosu', 'hatali-bordro-duzeltme', 'ocak-temmuz-katsayi', 'kist-maas', 'ek-ders-ucreti-hesaplama', 'ek-ders-puantaj-kontrolu', 'nobet-ucreti', 'zor-maas-sorulari'],
      araclar: ['/maas-ve-butce/memur-maasi-hesaplayici', '/maas-ve-butce/bordromu-anlat', '/maas-ve-butce/ayliksiz-izin-kisi-borcu'] },
    borc: { yazilar: ['haciz-ihbarnamesi', 'fazla-odeme-geri-alinmasi', 'kamu-zarari', 'avans-kapatilmazsa', 'yargi-karari-odeme'], araclar: ['/maas-ve-butce/ayliksiz-izin-kisi-borcu'] },
    yolluk: { yazilar: ['yolluk-bildirimi', 'gecici-gorev-yollugu-hesaplama', 'tayin-surekli-gorev-yollugu', 'yurt-disi-gorev-yollugu', 'is-avansi'] },
    degisiklik: { yazilar: ['mutemet-olmadan-once', 'devir-teslim', 'mutemetlikte-kariyer', 'mevzuat-takip-kaynaklari', 'mutemet-stres-yonetimi'] },
  },
};
