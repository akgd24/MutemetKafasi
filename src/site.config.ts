// Sitenin genel ayarları — isim, açıklama, sosyal bağlantılar ve servisler buradan yönetilir.
export const SITE = {
  title: 'MutemetKafası',
  author: 'MutemetKafası',          // Kendi adınla değiştirebilirsin
  tagline: 'Hesabı kitabı tutulmuş yazılar, güncel gelişmeler.',
  description: 'MutemetKafası — yazılar, düşünceler ve güncel haberler.',
  lang: 'tr',
  postsPerPage: 6,
  social: {
    github: '',     // Boş bırakılanlar sitede görünmez
    x: '',
    linkedin: '',
    instagram: '',
    email: 'adegirmenci013@gmail.com',
  },
};

// Yorumlar (Giscus — GitHub Discussions). Değerleri https://giscus.app adresinden al.
// repoId boş kaldıkça yorum bölümü gösterilmez.
export const COMMENTS = {
  repo: '',          // 'kullanici/mutemetkafasi'
  repoId: '',
  category: 'Yorumlar',
  categoryId: '',
};

// Ziyaretçi istatistikleri (GoatCounter — ücretsiz, çerezsiz). https://www.goatcounter.com
// 'mutemetkafasi' gibi kod girildiğinde aktif olur.
export const ANALYTICS = {
  goatcounter: 'mutemetkafasi',
};

// Üst menü (ilk sıra). Oyun sayfası alt bilgide (Footer.astro) yer alır. `highlight: true` olan bağlantı menüde ayrı renkle öne çıkar.
export const NAV: { href: string; label: string; highlight?: boolean }[] = [
  { href: '/', label: 'Ana Sayfa' },
  { href: '/blog', label: 'Blog' },
  { href: '/araclar', label: 'Araçlar' },
  { href: '/haberler', label: 'Haberler' },
  { href: '/anit-sayac', label: 'Anıt Sayaç', highlight: true },
  { href: '/kose-yazarlari', label: 'Köşe Yazarları' },
  { href: '/hakkimda', label: 'Hakkımda' },
  { href: '/iletisim', label: 'İletişim' },
];

// Blog kategorileri: yazının başına `category: "Maaş ve Bütçe"` yazınca o kategoriye girer.
// Üst menünün ikinci sırasında tek tek listelenir. Yeni kategori eklemek için buraya bir satır ekle;
// /kategori/<slug> sayfası kendiliğinden oluşur (Maaş ve Bütçe'nin kendi sayfası var).
export const CATEGORIES = [
  {
    name: 'Maaş ve Bütçe',
    slug: 'maas-ve-butce',
    href: '/maas-ve-butce',
    description: 'Bordro, maaş hesabı, bütçe ve harcama takibi üzerine pratik içerikler, hesap araçları ve ücretsiz Excel şablonları.',
  },
  {
    name: 'Haklar ve İzinler',
    slug: 'haklar-ve-izinler',
    href: '/kategori/haklar-ve-izinler',
    description: 'Rapor, ücretsiz izin, doğum izni, aile yardımı ve kamu personelinin diğer hakları.',
  },
  {
    name: 'Emeklilik ve SGK',
    slug: 'emeklilik-ve-sgk',
    href: '/kategori/emeklilik-ve-sgk',
    description: 'Emekli ikramiyesi, 5434 ve 5510, borçlanmalar, SGK primleri ve emekliliğe hazırlık.',
  },
  {
    name: 'Yolluk ve Harcırah',
    slug: 'yolluk-ve-harcirah',
    href: '/kategori/yolluk-ve-harcirah',
    description: 'Geçici ve sürekli görev yolluğu, yurt dışı görev, tedavi yolluğu ve yolluk bildirimi.',
  },
  {
    name: 'Mutemet Rehberi',
    slug: 'mutemet-rehberi',
    href: '/kategori/mutemet-rehberi',
    description: 'Mutemetler için harcama süreci, avans, belgeler, denetim, kontrol ve meslek üzerine rehber yazılar.',
  },
];
export const categoryHref = (name?: string) => CATEGORIES.find((c) => c.name === name)?.href;
