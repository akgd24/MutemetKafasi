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
  goatcounter: '',
};

export const NAV = [
  { href: '/', label: 'Ana Sayfa' },
  { href: '/blog', label: 'Blog' },
  { href: '/kose-yazarlari', label: 'Köşe Yazarları' },
  { href: '/haberler', label: 'Haberler' },
  { href: '/etiketler', label: 'Etiketler' },
  { href: '/maas-ve-butce', label: 'Maaş ve Bütçe' },
  { href: '/oyun', label: 'Oyun' },
  { href: '/hakkimda', label: 'Hakkımda' },
  { href: '/iletisim', label: 'İletişim' },
];

// Blog kategorileri: yazının başına `category: "Maaş ve Bütçe"` yazınca o kategoriye girer.
export const CATEGORIES = [
  {
    name: 'Maaş ve Bütçe',
    href: '/maas-ve-butce',
    description: 'Bordro, maaş hesabı, bütçe ve harcama takibi üzerine pratik içerikler, hesap araçları ve ücretsiz Excel şablonları.',
  },
];
export const categoryHref = (name?: string) => CATEGORIES.find((c) => c.name === name)?.href;
