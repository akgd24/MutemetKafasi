// Sitedeki tüm araçların tek listesi: Araçlar sayfası, arama, ana sayfa ve alt bilgi buradan beslenir.
// Yeni bir araç eklediğinde buraya bir satır eklemen yeterli.
export type Arac = { href: string; title: string; desc: string; tag: string; kitle: string; yeni?: boolean; keywords?: string };

export const ARACLAR: Arac[] = [
  { href: '/maas-ve-butce/memur-maasi-hesaplayici', title: 'Memur Maaşı Hesaplayıcı', tag: 'Hesap aracı', kitle: 'Memur', yeni: true,
    desc: 'Derece, kademe, ek gösterge, kıdem ve aile durumunuzla maaşınızı kalem kalem ve 12 ay boyunca vergi etkisiyle görün.',
    keywords: 'gösterge katsayı taban aylık ek gösterge kıdem yan ödeme aile yardımı memur net maaş' },
  { href: '/maas-ve-butce/bordromu-anlat', title: 'Bordromu Anlat', tag: 'Etkileşimli rehber', kitle: 'Memur', yeni: true,
    desc: 'Örnek bir memur bordrosunda her satıra tıklayın; ne olduğunu, nasıl hesaplandığını ve neden değiştiğini öğrenin.',
    keywords: 'bordro okuma kesinti damga vergisi gelir vergisi emekli keseneği gss' },
  { href: '/maas-ve-butce/ocak-2027-zam-hesaplayici', title: 'Ocak 2027 Zam Hesaplayıcı', tag: 'Hesap aracı', kitle: 'Memur ve emekli',
    desc: 'Kasım enflasyonuyla memur, memur emeklisi ve SSK/Bağ-Kur emeklisinin ocak zammı. Aralık tahminini girin.',
    keywords: 'zam enflasyon farkı toplu sözleşme emekli zammı memur zammı' },
  { href: '/maas-ve-butce/emekli-ikramiyesi-hesaplayici', title: 'Emekli İkramiyesi Hesaplayıcı', tag: 'Hesap aracı', kitle: 'Memur', yeni: true,
    desc: 'Emeklilik derece-kademeniz, ek göstergeniz ve hizmet yılınızla ikramiyenizi hesaplayın; ek göstergenin etkisini karşılaştırın.',
    keywords: 'emekli ikramiyesi emeklilik ikramiye hizmet yılı 30 yıl ek gösterge 3600 5434' },
  { href: '/maas-ve-butce/hesaplayici', title: 'Maaş ve Bütçe Hesaplayıcı', tag: 'Hesap aracı', kitle: 'Özel sektör',
    desc: 'Brütten nete ve netten brüte; 12 ayın neti, kesintiler, vergi dilimi geçişleri ve 50/30/20 bütçe planı.',
    keywords: 'brütten nete netten brüte asgari ücret işçi bordro bütçe' },
  { href: '/maas-ve-butce/tazminat-hesaplayici', title: 'Tazminat ve İzin Hesaplayıcı', tag: 'Hesap aracı', kitle: 'İşçi',
    desc: 'Kıdem ve ihbar tazminatı, fazla mesai ve kullanılmayan yıllık izin ücreti; adım adım dökümüyle.',
    keywords: 'kıdem tazminatı ihbar fazla mesai yıllık izin' },
  { href: '/maas-takvimi', title: 'Maaş ve Mevzuat Takvimi', tag: 'Takvim', kitle: 'Herkes', yeni: true,
    desc: 'Maaş günleri, enflasyon açıklamaları, katsayı dönemleri ve beyanname tarihleri; telefon takviminize ekleyin.',
    keywords: 'maaş günü ne zaman yatar enflasyon açıklama tarihi takvim muhsgk' },
  { href: '/rehber', title: 'Size Uygun Rehber', tag: 'Yönlendirici', kitle: 'Herkes', yeni: true,
    desc: 'Statünüzü ve merak ettiğiniz konuyu seçin; 109 yazı arasından size uyanları ve doğru aracı gösterelim.',
    keywords: 'memur 4b 4c işçi emekli mutemet rehber' },
  { href: '/maas-ve-butce#sablonlar', title: 'Ücretsiz Excel Şablonları', tag: 'İndir', kitle: 'Herkes',
    desc: 'Bordro hesaplama, aylık bütçe ve harcama takibi için hazır, formüllü şablonlar.',
    keywords: 'excel şablon xlsx indir bütçe harcama' },
];
