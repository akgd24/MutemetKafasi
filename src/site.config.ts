// Sitenin genel ayarları — isim, açıklama, sosyal bağlantılar ve servisler buradan yönetilir.
export const SITE = {
  title: 'MutemetKafası',
  author: 'MutemetKafası',          // Kendi adınla değiştirebilirsin
  tagline: 'Hesabı kitabı tutulmuş yazılar, güncel gelişmeler.',
  description: 'Kamu maaşları, bordro, emeklilik, yolluk ve mutemetlik üzerine sahadan, dayanaklı ve anlaşılır rehberler; ücretsiz hesap araçları ve şablonlar.',
  lang: 'tr',
  postsPerPage: 6,
  // Yazar fotoğrafı: kare bir fotoğrafı public/images/ altına koyup yolunu yaz (ör. '/images/abdulkadir.jpg').
  // Boş kaldıkça Hakkımda sayfasında ve ana sayfada baş harfler (AD) görünür.
  authorPhoto: '',
  social: {
    github: '',     // Boş bırakılanlar sitede görünmez
    x: '',
    linkedin: 'https://www.linkedin.com/in/AbdulkadirDe%C4%9Firmenci',
    instagram: 'https://www.instagram.com/mutemetkafasi/',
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

// Forum (Supabase — üyelik ve veritabanı). Kurulum: README.md → "Forum kurulumu".
// İki değer de Supabase panelinde: Project Settings → API. anon key herkese açık olacak şekilde tasarlanmıştır;
// güvenliği supabase/forum.sql'deki erişim kuralları sağlar. Boş kaldıkça forum "hazırlanıyor" olarak görünür.
export const FORUM = {
  supabaseUrl: '',      // 'https://xxxxxxxx.supabase.co'
  supabaseAnonKey: '',  // 'eyJhbGciOi...' (anon / public key)
};

// Ziyaretçi istatistikleri (GoatCounter — ücretsiz, çerezsiz). https://www.goatcounter.com
// 'mutemetkafasi' gibi kod girildiğinde aktif olur.
export const ANALYTICS = {
  goatcounter: 'mutemetkafasi',
};

// Üst menü (ilk sıra). Oyun sayfası alt bilgide (Footer.astro) yer alır. `highlight: true` olan bağlantı menüde ayrı renkle öne çıkar.
export const NAV: { href: string; label: string; highlight?: boolean }[] = [
  { href: '/', label: 'Ana Sayfa' },
  { href: '/hesaplamalar', label: 'Hesaplamalar ve Veriler' },
  { href: '/haberler', label: 'Haberler' },
  { href: '/blog', label: 'Blog' },
  // Forum (üyelik kurulunca) ve Kişisel Alanım (ilk yazı yayımlanınca) 18.12.2026'da sahibinin kararıyla menüden
  // gizlendi; sayfalar adresleriyle açık kalır. Hazır olunca şu iki satırı geri ekleyin:
  // { href: '/kisisel-alanim', label: 'Kişisel Alanım' },
  // { href: '/forum', label: 'Forum' },
  { href: '/takvim/', label: 'Takvim' }, // Vişne Takvimi: public/takvim (ayrı uygulama)
  { href: '/hakkimda', label: 'Hakkımda' },
  { href: '/iletisim', label: 'İletişim' },
  { href: '/anit-sayac', label: 'Anıt Sayaç', highlight: true },
];

// Üst menüde olmayan, alt bilgide (Footer.astro) listelenen sayfalar.
export const NAV_ALT: { href: string; label: string }[] = [];

// Blog kategorileri (renk ve simgeleriyle): yazının başına `category: "Maaş ve Bütçe"` yazınca o kategoriye girer.
// Üst menünün ikinci sırasında tek tek listelenir. Yeni kategori eklemek için buraya bir satır ekle;
// /kategori/<slug> sayfası kendiliğinden oluşur (Maaş ve Bütçe'nin kendi sayfası var).
export const CATEGORIES = [
  {
    name: 'Maaş ve Bütçe',
    slug: 'maas-ve-butce',
    color: '#c2410c', colorDark: '#fb923c',   // açık / koyu tema rengi
    icon: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M7 9v.01M17 15v.01"/>',
    href: '/maas-ve-butce',
    description: 'Bordro, maaş hesabı, bütçe ve harcama takibi üzerine pratik içerikler, hesap araçları ve ücretsiz Excel şablonları.',
  },
  {
    name: 'Haklar ve İzinler',
    slug: 'haklar-ve-izinler',
    color: '#15803d', colorDark: '#4ade80',   // açık / koyu tema rengi
    icon: '<path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z"/><path d="m9 12 2 2 4-4"/>',
    href: '/kategori/haklar-ve-izinler',
    description: 'Rapor, ücretsiz izin, doğum izni, aile yardımı ve kamu personelinin diğer hakları.',
  },
  {
    name: 'Emeklilik ve SGK',
    slug: 'emeklilik-ve-sgk',
    color: '#1d4ed8', colorDark: '#93c5fd',   // açık / koyu tema rengi
    icon: '<circle cx="12" cy="8" r="3.5"/><path d="M5 21c0-3.9 3.1-7 7-7s7 3.1 7 7"/>',
    href: '/kategori/emeklilik-ve-sgk',
    description: 'Emekli ikramiyesi, 5434 ve 5510, borçlanmalar, SGK primleri ve emekliliğe hazırlık.',
  },
  {
    name: 'Yolluk ve Harcırah',
    slug: 'yolluk-ve-harcirah',
    color: '#be185d', colorDark: '#f9a8d4',   // açık / koyu tema rengi
    icon: '<path d="M3 17h18M5 17l2-6h10l2 6"/><circle cx="8" cy="19" r="1.5"/><circle cx="16" cy="19" r="1.5"/><path d="M9 11V7h6v4"/>',
    href: '/kategori/yolluk-ve-harcirah',
    description: 'Geçici ve sürekli görev yolluğu, yurt dışı görev, tedavi yolluğu ve yolluk bildirimi.',
  },
  {
    name: 'Mutemet Rehberi',
    slug: 'mutemet-rehberi',
    color: '#a16207', colorDark: '#fcd34d',   // açık / koyu tema rengi
    icon: '<path d="M5 4h11l3 3v13H5z"/><path d="M9 10h6M9 14h6M9 18h4"/>',
    href: '/kategori/mutemet-rehberi',
    description: 'Mutemetler için harcama süreci, avans, belgeler, denetim, kontrol ve meslek üzerine rehber yazılar.',
  },
  {
    name: 'Okur Soruları',
    slug: 'okur-sorulari',
    color: '#0f766e', colorDark: '#5eead4',   // açık / koyu tema rengi
    icon: '<path d="M4 5h16v11H9l-5 4z"/><path d="M10 9a2 2 0 1 1 2.5 1.9c-.3.1-.5.4-.5.7V12M12 14.5v.01"/>',
    href: '/kategori/okur-sorulari',
    description: 'Okurlarımızın isim vermeden gönderdiği maaş, bordro, emeklilik ve yolluk sorularına her ay verilen yanıtlar.',
  },
];
export const categoryOf = (name?: string) => CATEGORIES.find((c) => c.name === name);
export const categoryHref = (name?: string) => categoryOf(name)?.href;
// Bir öğeyi kategori rengine boyamak için style="" değeri (global.css → [data-cat-color]).
export const categoryStyle = (name?: string) => {
  const c = categoryOf(name);
  return c ? `--cc:${c.color};--cc-d:${c.colorDark}` : undefined;
};

// Resmî kaynak bağlantıları: üst menünün ikinci satırında ve alt bilgide görünür, yeni sekmede açılır.
export const RESMI = {
  gazete: { label: 'Resmî Gazete', href: 'https://www.resmigazete.gov.tr/', title: 'Resmî Gazete — günün sayısı (resmigazete.gov.tr)' },
  kanun657: { label: '657 sayılı Kanun', href: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=657&MevzuatTur=1&MevzuatTertip=5', title: '657 sayılı Devlet Memurları Kanunu — güncel metin (mevzuat.gov.tr)' },
};
