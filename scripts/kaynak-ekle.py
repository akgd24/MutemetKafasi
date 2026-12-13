"""Blog yazılarının sonuna "Kaynaklar" bölümü ekler (ilgili mevzuat, madde ve Resmî Gazete bilgisi).

Bağlantılar ve Resmî Gazete tarih/sayıları mevzuat.gov.tr sayfalarından doğrulanmıştır (13 Aralık 2026).
Bir yazıda zaten "## Kaynaklar" başlığı varsa dokunulmaz. Yeniden çalıştırmak güvenlidir.

Kullanım: python3 scripts/kaynak-ekle.py [--kuru]   (--kuru: dosyaya yazmadan listeler)
"""
import pathlib
import sys

KOK = pathlib.Path(__file__).resolve().parent.parent
BLOG = KOK / 'src/content/blog'


def u(no, tur=1, tertip=5):
    return f'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo={no}&MevzuatTur={tur}&MevzuatTertip={tertip}'


# anahtar: (ad, bağlantı, RG tarihi, RG sayısı)
K = {
    '657': ('657 sayılı Devlet Memurları Kanunu', u(657), '23.07.1965', '12056'),
    '193': ('193 sayılı Gelir Vergisi Kanunu', u(193, tertip=4), '06.01.1961', '10700'),
    '5510': ('5510 sayılı Sosyal Sigortalar ve Genel Sağlık Sigortası Kanunu', u(5510), '16.06.2006', '26200'),
    '5434': ('5434 sayılı T.C. Emekli Sandığı Kanunu', u(5434, tertip=3), '17.06.1949', '7235'),
    '6245': ('6245 sayılı Harcırah Kanunu', u(6245, tertip=3), '18.02.1954', '8637'),
    '5018': ('5018 sayılı Kamu Malî Yönetimi ve Kontrol Kanunu', u(5018), '24.12.2003', '25326'),
    '4734': ('4734 sayılı Kamu İhale Kanunu', u(4734), '22.01.2002', '24648'),
    '4857': ('4857 sayılı İş Kanunu', u(4857), '10.06.2003', '25134'),
    '1475': ('1475 sayılı (eski) İş Kanunu', u(1475), '01.09.1971', '13943'),
    '375': ('375 sayılı Kanun Hükmünde Kararname', u(375, tur=4), '30.06.1989', '20211'),
    '2004': ('2004 sayılı İcra ve İflas Kanunu', u(2004, tertip=3), '19.06.1932', '2128'),
    '4688': ('4688 sayılı Kamu Görevlileri Sendikaları ve Toplu Sözleşme Kanunu', u(4688), '12.07.2001', '24460'),
    '6698': ('6698 sayılı Kişisel Verilerin Korunması Kanunu', u(6698), '07.04.2016', '29677'),
    '3065': ('3065 sayılı Katma Değer Vergisi Kanunu', u(3065), '02.11.1984', '18563'),
    '213': ('213 sayılı Vergi Usul Kanunu', u(213, tertip=4), '10.01.1961', '10705'),
    '3628': ('3628 sayılı Mal Bildiriminde Bulunulması, Rüşvet ve Yolsuzluklarla Mücadele Kanunu', u(3628), '04.05.1990', '20508'),
    '6085': ('6085 sayılı Sayıştay Kanunu', u(6085), '19.12.2010', '27790'),
    '4632': ('4632 sayılı Bireysel Emeklilik Tasarruf ve Yatırım Sistemi Kanunu', u(4632), '07.04.2001', '24366'),
    '2946': ('2946 sayılı Kamu Konutları Kanunu', u(2946), '11.11.1983', '18218'),
    '4447': ('4447 sayılı İşsizlik Sigortası Kanunu', u(4447), '08.09.1999', '23810'),
}

# yazı → [(kanun, madde)]  (madde boşsa yalnızca kanun gösterilir)
M = {
    'emeklilik-dilekcesi-nasil-verilir': [('5434', 'md. 39'), ('5510', 'md. 28, 29, 30')],
    'memur-emeklilik-yasi-ve-hizmet-sarti': [('5434', 'md. 39'), ('5510', 'md. 28')],
    'emekli-olurken-son-maas': [('657', 'md. 164')],
    'emeklilikte-kullanilmayan-izin': [('657', 'md. 102'), ('4857', 'md. 59')],
    'emekli-olduktan-sonra-calismak': [('5510', 'md. 30')],
    'yurt-ici-gundelik-tutarlari-2027': [('6245', 'md. 33')],
    'harcirah-vergi-istisnasi': [('193', 'md. 24'), ('6245', '')],
    'yolluk-avansi': [('5018', 'md. 35'), ('6245', '')],
    'ozel-aracla-gecici-gorev': [('6245', 'md. 33')],
    'gecici-gorev-yollugu-ornekler': [('6245', 'md. 33')],
    '5018-mutemet-gozuyle': [('5018', 'md. 32, 33, 35, 60–62, 71')],
    '5434-mu-5510-mu': [('5434', ''), ('5510', 'md. 4')],
    'aile-durum-bildirimi': [('657', 'md. 202–206')],
    'aile-yardimi-odenegi': [('657', 'md. 202–206')],
    'asgari-ucret-istisnasi-memur': [('193', 'md. 23/18'), ('193', 'md. 103')],
    'askerlik-suresi-memuriyet': [('5510', 'md. 41'), ('657', '')],
    'avans-kapatilmazsa': [('5018', 'md. 35, 71')],
    'aylik-kesme-cezasi': [('657', 'md. 125')],
    'ayrintili-harcama-programi': [('5018', '')],
    'bes-otomatik-katilim': [('4632', 'ek md. 2')],
    'bir-mutemetin-ay-takvimi': [('5018', ''), ('193', 'md. 94'), ('5510', '')],
    'brut-ayni-net-neden-degisiyor': [('193', 'md. 61, 103'), ('5510', '')],
    'butce-odenek': [('5018', '')],
    'damga-vergisi-maas': [('193', 'md. 23/18')],
    'devir-teslim': [('5018', '')],
    'dijitallesme': [('5018', ''), ('6698', '')],
    'dogrudan-temin': [('4734', 'md. 22')],
    'dogum-borclanmasi': [('5510', 'md. 41')],
    'dogum-izni-sut-izni-maas': [('657', 'md. 104')],
    'dogum-yardimi': [('657', 'md. 207')],
    'e-devlet-maas-bordrosu': [('657', 'md. 164')],
    'e-fatura-kamu': [('213', 'mükerrer md. 242'), ('3065', '')],
    'ek-ders-puantaj-kontrolu': [('657', 'md. 176')],
    'ek-ders-ucreti-hesaplama': [('657', 'md. 176'), ('193', 'md. 103')],
    'ek-odeme-nedir': [('657', 'md. 152')],
    'ekonomik-kodlar': [('5018', '')],
    'emekli-ikramiyesi-hesaplama': [('5434', 'md. 89'), ('5510', '')],
    'emekli-maasi-nasil-hesaplanir': [('5510', ''), ('5434', '')],
    'emeklilige-ayrilirken': [('5434', 'md. 89'), ('5510', ''), ('657', 'md. 164')],
    'enflasyon-farki-nedir': [('4688', '')],
    'engelli-vergi-indirimi': [('193', 'md. 31')],
    'excel-bordro-kontrolu': [('193', 'md. 103'), ('5510', '')],
    'fark-bordrosu': [('657', ''), ('193', 'md. 103')],
    'fatura-kontrolu': [('213', ''), ('3065', ''), ('5018', '')],
    'fazla-calisma-ucreti': [('657', 'md. 178')],
    'fazla-mesai-ucreti-hesaplama': [('4857', 'md. 41')],
    'fazla-odeme-geri-alinmasi': [('5018', 'md. 71')],
    'gecici-gorev-yollugu-hesaplama': [('6245', 'md. 14, 33')],
    'gecici-personel-4c': [('657', 'md. 4/C')],
    'gorevde-yukselme-maas': [('657', 'md. 43, 152'), ('5434', 'md. 89')],
    'gss-bakmakla-yukumlu': [('5510', '')],
    'haciz-ihbarnamesi': [('2004', 'md. 83')],
    'harcama-belgeleri': [('5018', 'md. 33, 61, 62')],
    'harcama-sureci-aktorler': [('5018', 'md. 32, 33, 61, 62')],
    'hatali-bordro-duzeltme': [('5018', 'md. 71'), ('193', 'md. 94')],
    'hitap-nedir': [('5510', ''), ('5434', '')],
    'ic-kontrol': [('5018', 'md. 55–58')],
    'ihbar-tazminati-nedir': [('4857', 'md. 17')],
    'ilk-maas-ne-zaman-yatar': [('657', 'md. 164')],
    'is-avansi': [('5018', 'md. 35')],
    'kademe-derece-ilerlemesi': [('657', 'md. 64, 68')],
    'kamu-iscisi-bordrosu': [('4857', ''), ('4447', ''), ('193', 'md. 103')],
    'kamu-zarari': [('5018', 'md. 71')],
    'kbs-nedir': [('5018', '')],
    'kdv-tevkifati-kamu': [('3065', 'md. 9')],
    'kidem-tazminati-nasil-hesaplanir': [('1475', 'md. 14'), ('193', 'md. 25/7')],
    'kist-maas': [('657', 'md. 164')],
    'kredi-mutemedi': [('5018', 'md. 35')],
    'kumulatif-vergi-matrahi': [('193', 'md. 103')],
    'kvkk-bordro-gizliligi': [('6698', 'md. 10, 12')],
    'lojman-kira-kesintisi': [('2946', '')],
    'maas-bordrosu-nasil-okunur': [('657', 'md. 43, 152'), ('193', 'md. 103'), ('5510', '')],
    'maas-gunu-sss': [('657', 'md. 164')],
    'maas-nakil-bildirimi': [('657', ''), ('193', 'md. 103')],
    'maas-promosyonu': [('5018', '')],
    'maas-sozlugu': [('657', ''), ('193', ''), ('5510', '')],
    'maasa-haciz-geldi': [('2004', 'md. 83')],
    'maasim-neden-eksik-yatti': [('657', ''), ('193', 'md. 103')],
    'mal-bildirimi': [('3628', '')],
    'mali-belge-arsivleme': [('5018', ''), ('213', 'md. 253')],
    'memur-ek-is-yapabilir-mi': [('657', 'md. 28, 125')],
    'memur-maasi-nasil-hesaplanir': [('657', 'md. 43, 152'), ('193', 'md. 103')],
    'mevzuat-takip-kaynaklari': [('5018', ''), ('657', '')],
    'muhsgk': [('193', 'md. 94'), ('5510', '')],
    'mutemet-nedir-ne-is-yapar': [('5018', 'md. 62')],
    'mutemet-olmadan-once': [('5018', '')],
    'mutemetligin-gorunmeyen-yuzu': [('5018', '')],
    'mutemetlikte-sik-hatalar': [('5018', 'md. 71'), ('193', 'md. 103')],
    'nobet-ucreti': [('657', '')],
    'ocak-2027-zammi-son-tablo': [('4688', '')],
    'ocak-bordrosu-kontrol-listesi': [('193', 'md. 23/18, 103'), ('657', 'md. 64')],
    'ocak-temmuz-katsayi': [('657', 'md. 154'), ('4688', '')],
    'odeme-emri-belgesi': [('5018', 'md. 33, 61')],
    'ogrenim-degisikligi-maas': [('657', 'md. 36, 64')],
    'olum-yardimi': [('657', 'md. 209')],
    'onceki-ayla-karsilastirma': [('193', 'md. 103')],
    'piyasa-fiyat-arastirmasi': [('4734', 'md. 22')],
    'raporlu-gunlerde-maas': [('657', 'md. 105')],
    'sayistay-denetimi': [('6085', ''), ('5018', '')],
    'sendika-aidati-ikramiye': [('4688', '')],
    'sgk-primleri-memur': [('5510', 'md. 4'), ('5434', '')],
    'sozlesme-damga-vergisi': [('4734', '')],
    'sozlesmeli-personel-4b': [('657', 'md. 4/B')],
    'tasinir-mal-yonetimi': [('5018', '')],
    'tayin-surekli-gorev-yollugu': [('6245', 'md. 10, 33')],
    'tazminatlar-rehberi': [('657', 'md. 152')],
    'tedavi-yollugu': [('6245', '')],
    'toplu-sozlesme-donemi': [('4688', '')],
    'ucretsiz-izin-maas-emeklilik': [('657', 'md. 108'), ('5510', 'md. 41')],
    'vekalet-ayligi': [('657', 'md. 86')],
    'yabanci-dil-tazminati': [('375', 'md. 2')],
    'yan-haklar-ve-ek-odemeler': [('193', 'md. 61'), ('5510', '')],
    'yargi-karari-odeme': [('5018', '')],
    'yil-sonu-islemleri': [('5018', 'md. 35')],
    'yil-sonunda-maas-neden-dusuyor': [('193', 'md. 103')],
    'yillik-izin-ucreti-hesaplama': [('4857', 'md. 53, 59')],
    'yolluk-bildirimi': [('6245', '')],
    'yurt-disi-gorev-yollugu': [('6245', '')],
    'zor-maas-sorulari': [('657', ''), ('193', 'md. 103')],
}

# Kişisel deneme / oyun yazıları: mevzuat kaynağı anlamsız olduğu için eklenmez.
ATLA = {'mutemet-kafasi-ile-dusunmek', 'mutemet-stres-yonetimi', 'mutemetlikte-kariyer',
        'oyun-gunlugu-evrak-yagmuru', 'mutemetten-ev-butcesi-dersleri', 'ayni-is-farkli-maas'}


def bolum(liste):
    satir = ['', '## Kaynaklar', '']
    gorulen = {}
    for k, madde in liste:  # aynı kanun iki kez geçerse maddeleri birleştir
        gorulen.setdefault(k, [])
        if madde:
            gorulen[k].append(madde)
    for k, maddeler in gorulen.items():
        ad, link, tarih, sayi = K[k]
        m = (', ' + ', '.join(maddeler).replace(', md. ', ', ')) if maddeler else ''
        satir.append(f'- [{ad}]({link}){m} (Resmî Gazete: {tarih}, sayı {sayi})')
    satir += ['', 'Mevzuatın güncel hâlini [mevzuat.gov.tr](https://www.mevzuat.gov.tr) ve '
              '[Resmî Gazete](https://www.resmigazete.gov.tr) üzerinden kontrol edebilirsiniz. '
              'Kanun maddeleri zaman içinde değişebilir; işlem yapmadan önce güncel metni esas alın.', '']
    return '\n'.join(satir)


kuru = '--kuru' in sys.argv
eklenen, atlanan, eksik = 0, [], []
for f in sorted(BLOG.glob('*.md')):
    slug = f.stem
    metin = f.read_text()
    if slug in ATLA or '## Kaynaklar' in metin:
        atlanan.append(slug)
        continue
    if slug not in M:
        eksik.append(slug)
        continue
    yeni = metin.rstrip('\n') + '\n' + bolum(M[slug])
    if kuru:
        print(f'--- {slug}{bolum(M[slug])}')
    else:
        f.write_text(yeni)
    eklenen += 1
print(f'\nEklenen: {eklenen} · Atlanan: {len(atlanan)} {atlanan} · Eşlemesi olmayan: {eksik}')
