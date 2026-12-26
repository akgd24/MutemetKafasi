// "Maaş ve Bütçe" kategorisinin indirilebilir dosyaları ve paylaşım kartları.
// Yeni bir şablon ya da kart eklemek için dosyayı public/ altına koyup buraya bir satır ekle.

export const TEMPLATES = [
  { href: '/indirmeler/enflasyon-zam-hesaplama.xlsx', title: 'Enflasyonla Zam Hesaplama',
    desc: 'Altı aylık enflasyonu kendin gir; memur, memur emeklisi ve SSK/Bağ-Kur emeklisinin zammı, yeni maaşın ve aralık senaryoları formüllerle hesaplanır.' },
  { href: '/indirmeler/bordro-hesaplama-2026.xlsx', title: 'Bordro Hesaplama 2026',
    desc: 'Brüt ücretten SGK, işsizlik, gelir ve damga vergisini ay ay hesaplar. Kümülatif matrah ve asgari ücret istisnası dahil.' },
  { href: '/indirmeler/aylik-butce-2026.xlsx', title: 'Aylık Bütçe Planı',
    desc: 'Gelirini ve kalemlerini yaz; planlanan ve gerçekleşen harcamayı, ay sonunda kalanı ve 50/30/20 kuralına uyumunu görürsün.' },
  { href: '/indirmeler/harcama-takip-2026.xlsx', title: 'Harcama Takibi',
    desc: 'Her harcamayı tarih ve kategoriyle bir satıra gir; özet sayfası 12 ayı kategori kategori kendiliğinden toplar ve grafiğe döker.' },
  { href: '/indirmeler/ayliksiz-izin-kisi-borcu.xlsx', title: 'Aylıksız İzin Kişi Borcu',
    desc: 'İzin tarihini ve bordro kalemlerini gir; fazla ödenen gün, net kişi borcu, SGK / kesenek ve vergi düzeltmesi formüllerle hesaplanır. Doldurulmuş hayali örnek ve açıklama sayfası dahil.' },
];

export const CARDS = [
  { src: '/images/kartlar/01-brut-maasin-dagilimi.png', alt: '50.000 TL brüt maaşın bir yıllık dağılımı: net ücret, SGK, işsizlik primi, gelir ve damga vergisi' },
  { src: '/images/kartlar/02-ay-ay-net-maas.png', alt: '50.000 TL brüt maaşın 2026 yılında ay ay neti' },
  { src: '/images/kartlar/03-asgari-ucret-2026.png', alt: '2026 asgari ücretinin brütten nete hesabı' },
  { src: '/images/kartlar/04-50-30-20-kurali.png', alt: '50/30/20 bütçe kuralına göre 40.000 TL net gelirin dağılımı' },
];
