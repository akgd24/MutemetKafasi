#!/usr/bin/env python3
"""Mutemet belge kütüphanesi: Word dilekçe/yazı örnekleri ve PDF kontrol listeleri üretir.
Çıktı: public/indirmeler/belgeler/*.docx ve public/indirmeler/kontrol/*.pdf
Metinleri değiştirmek için bu dosyadaki BELGELER ve LISTELER sözlüklerini düzenleyip yeniden çalıştırın."""
from pathlib import Path
from docx import Document
from docx.shared import Pt, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib import colors

KOK = Path(__file__).resolve().parent.parent
WORD = KOK / 'public/indirmeler/belgeler'
PDF = KOK / 'public/indirmeler/kontrol'
NOT = 'Bu belge MutemetKafası tarafından örnek olarak hazırlanmıştır (mutemetkafasi.netlify.app). Köşeli parantez içindeki alanları doldurun; kurumunuzun yazışma kurallarına ve güncel mevzuata göre uyarlayın.'

# tur: 'dilekce' (personelden kuruma) ya da 'yazi' (kurumdan personele/birime)
BELGELER = {
  'emeklilik-dilekcesi': ('dilekce', 'Emekliliğe Ayrılma Dilekçesi', '[KURUM / BİRİM ADI] MÜDÜRLÜĞÜNE', [
    'Kurumunuzda [unvan] olarak görev yapmaktayım. [gün.ay.yıl] tarihi itibarıyla kendi isteğimle emekliye ayrılmak istiyorum.',
    'Emeklilik işlemlerimin başlatılması, hizmet bilgilerimin Sosyal Güvenlik Kurumuna bildirilmesi ve emekli aylığı ile emekli ikramiyemin aşağıda bilgilerini verdiğim banka hesabına ödenmesi hususunda gereğini arz ederim.'],
    ['Banka / şube: [.....]', 'Emeklilik sonrası iletişim adresi: [.....]', 'Telefon: [.....]']),
  'yolluk-avansi-talep': ('dilekce', 'Geçici Görev Yolluğu Avans Talebi', '[KURUM / BİRİM ADI] MÜDÜRLÜĞÜNE', [
    '[Görevlendirme onayının tarih ve sayısı] ile [gün.ay.yıl]–[gün.ay.yıl] tarihleri arasında [görev yeri] ilinde [görevin konusu] amacıyla geçici görevlendirildim.',
    'Görev süresince yapılacak yol, gündelik ve konaklama giderleri için tahmini yolluk tutarı olan [tutar] TL\'nin avans olarak ödenmesini; görev dönüşünde yolluk bildirimimi süresi içinde vererek avansı kapatacağımı arz ederim.'],
    ['Ek: Görevlendirme onayının örneği', 'Tahmini hesap: [gündelik] TL × [gün] gün + [yol] TL yol + [konaklama] TL konaklama']),
  'ayliksiz-izin-talep': ('dilekce', 'Aylıksız İzin Talep Dilekçesi', '[KURUM / BİRİM ADI] MÜDÜRLÜĞÜNE', [
    'Kurumunuzda [unvan] olarak görev yapmaktayım. [Gerekçe: doğum / askerlik / eşin yurt dışı görevi / ağır hastalık vb.] nedeniyle 657 sayılı Devlet Memurları Kanunu\'nun 108. maddesi kapsamında [gün.ay.yıl] tarihinden itibaren [süre] süreyle aylıksız izin kullanmak istiyorum.',
    'Aylıksız izin süresince genel sağlık sigortası primi ve kişi borcu durumum hakkında tarafıma bilgi verilmesi hususunda gereğini arz ederim.'],
    ['Ek: [Gerekçeyi gösteren belge]']),
  'aile-durum-degisikligi': ('dilekce', 'Aile Durumu Değişikliği Bildirimi', '[KURUM / BİRİM ADI] MÜDÜRLÜĞÜNE', [
    'Aile durumumda aşağıdaki değişiklik meydana gelmiştir: [Eşimin işe başlaması / işten ayrılması · çocuk doğumu · çocuğun öğrenimini bitirmesi vb.] — Değişiklik tarihi: [gün.ay.yıl].',
    'Aile yardımı ödeneğimin bu değişikliğe göre düzenlenmesi için güncel aile durum bildirimimi ekte sunuyorum. Gereğini arz ederim.'],
    ['Ek: Aile durum bildirimi', 'Ek: [Doğum belgesi / SGK işe giriş belgesi vb.]']),
  'kist-maas-iade-bildirimi': ('yazi', 'Kıst Maaş İade Bildirimi', 'Sayın [Ad Soyad]', [
    '[gün.ay.yıl] tarihi itibarıyla [görevden ayrılma / emeklilik / aylıksız izin] nedeniyle görevinizden ayrıldığınız tespit edilmiştir.',
    'Memur aylıkları 657 sayılı Kanun\'un 164. maddesi gereğince peşin ödendiğinden, [gün.ay.yıl]–[gün.ay.yıl] maaş döneminin çalışılmayan [gün sayısı] günlük kısmına ait toplam [tutar] TL fazla ödenmiştir.',
    'Söz konusu tutarın bu yazının tebliğinden itibaren [süre] içinde aşağıdaki hesaba yatırılması, aksi hâlde kişi borcu olarak takibe alınacağı hususunu bilgilerinize rica ederim.'],
    ['Hesap: [Muhasebe birimi / IBAN]', 'Ek: İade hesap tablosu']),
  'kisi-borcu-bildirimi': ('yazi', 'Kişi Borcu Bildirimi', 'Sayın [Ad Soyad]', [
    'Kurumumuzca yapılan inceleme sonucunda, [borcun nedeni: fazla ödenen aylık / yersiz ödenen aile yardımı / kapatılmayan avans vb.] nedeniyle adınıza [tutar] TL kişi borcu tespit edilmiştir.',
    'Borcun bu yazının tebliğinden itibaren [süre] içinde ödenmesi gerekmektedir. Süresinde ödenmeyen borçlar ilgili mevzuat hükümlerine göre takip edilir. Borcunuzu taksitle ödemek ya da itiraz etmek için aynı süre içinde kurumumuza başvurabilirsiniz.',
    'Bilgilerinizi rica ederim.'],
    ['Borç hesap tablosu ekte sunulmuştur.', 'Ödeme hesabı: [Muhasebe birimi / IBAN]']),
  'maas-nakil-bildirimi-talep': ('yazi', 'Maaş Nakil Bildirimi İsteği', '[ESKİ KURUM ADI] MÜDÜRLÜĞÜNE', [
    'Kurumunuzda görev yapmakta iken [atama / naklen atama] suretiyle kurumumuza atanan [Ad Soyad, unvan] [gün.ay.yıl] tarihinde görevine başlamıştır.',
    'Adı geçenin maaş ödemelerinin aksamaması için son ödeme dönemi, derece-kademe, kıdem, aile durumu ve kişi borcu bilgilerini içeren maaş nakil bildiriminin kurumumuza gönderilmesini rica ederim.'],
    ['Göreve başlama yazısı ektedir.']),
}

LISTELER = {
  'goreve-baslayan-personel': ('Göreve Başlayan Personel — Maaş Kontrol Listesi', [
    ('Atama ve başlama', ['Atama onayı ve göreve başlama yazısı alındı', 'Göreve başlama tarihi ve maaş dönemi belirlendi (kıst hesabı)', 'Önceki kurumdan maaş nakil bildirimi istendi / geldi']),
    ('Kişisel bilgiler', ['Kimlik ve IBAN (personelin kendi adına) alındı', 'Aile durum bildirimi alındı', 'Öğrenim belgesi ve hizmet belgeleri alındı', 'Sendika üyeliği ve aidat bilgisi alındı']),
    ('Bordro', ['Derece, kademe, kıdem yılı ve gösterge doğru girildi', 'Ek gösterge, yan ödeme, tazminat ve ek ödeme oranları kontrol edildi', 'Emeklilik statüsü (5510 / 5434) doğru seçildi', 'Kümülatif vergi matrahı önceki kurumdan alındı', 'İlk maaş kıst olarak hesaplandı ve kontrol edildi']),
    ('Sistem', ['KBS / HİTAP kaydı güncellendi', 'SGK işe giriş bildirimi süresinde yapıldı']),
  ]),
  'emekliye-ayrilan-personel': ('Emekliye Ayrılan Personel — Kontrol Listesi', [
    ('Başvuru', ['Emeklilik dilekçesi alındı ve kayda girdi', 'Ayrılış tarihi maaş dönemine göre planlandı (kıst iade)', 'Kullanılmayan yıllık izin durumu personele hatırlatıldı']),
    ('Hizmet ve SGK', ['HİTAP hizmet kayıtları ve borçlanmalar kontrol edildi', 'Görevden ayrılış onayı alındı', 'Emeklilik işlemi SGK\'ya süresinde gönderildi']),
    ('Maaş ve borç', ['Fazla ödenen günler için kıst iade hesaplandı ve bildirildi', 'Açık avans, kişi borcu ve icra kesintisi kontrol edildi', 'Son ay bordrosu ve vergi matrahı kapatıldı']),
    ('Devir', ['Zimmet, kimlik kartı ve devir teslim tamamlandı', 'Emekli kimlik ve banka bilgisi personele teyit ettirildi']),
  ]),
  'ocak-bordrosu': ('Ocak Bordrosu — Kontrol Listesi', [
    ('Katsayı ve zam', ['Ocak–Haziran katsayıları sisteme girildi', 'Toplu sözleşme ve enflasyon farkı zammı yansıdı', 'Aralık–Ocak arası fark bordrosu gerekiyorsa hazırlandı']),
    ('Vergi', ['Kümülatif vergi matrahları sıfırlandı', 'Yeni yılın gelir vergisi dilimleri girildi', 'Asgari ücret istisnası yeni yılın tutarıyla güncellendi', 'Damga vergisi istisnası güncellendi']),
    ('Personel', ['Kademe ilerlemesi gelenler işlendi', 'Aile durum bildirimleri yenilendi', 'Sendika aidat tutarları kontrol edildi', 'Engelli indirimi belgeleri geçerli']),
    ('Son kontrol', ['Örnek 3 personelin bordrosu elle hesaplanıp karşılaştırıldı', 'Toplamlar önceki ayla karşılaştırıldı, büyük farklar incelendi']),
  ]),
  'yil-sonu-islemleri': ('Yıl Sonu İşlemleri — Mutemet Kontrol Listesi', [
    ('Ödemeler', ['Açık avanslar ve kredi mutemetliği hesapları kapatıldı', 'Yıl içinde kalan ödeme emirleri tamamlandı', 'Emanet hesapları kontrol edildi']),
    ('Bordro ve vergi', ['Kümülatif matrahlar yıl sonu itibarıyla kontrol edildi', 'MUHSGK beyanlarıyla bordro toplamları karşılaştırıldı', 'Kişi borçları listesi güncellendi']),
    ('Arşiv', ['Yılın bordroları ve ödeme belgeleri dosyalandı', 'Ayrılan personelin nakil bildirimleri gönderildi', 'Gelecek yıl için personel bilgileri (aile, sendika, kademe) güncellendi']),
  ]),
}

def word(slug, tur, baslik, hitap, paragraflar, ekler):
    d = Document()
    for s in d.sections:
        s.top_margin = s.bottom_margin = Cm(2.5); s.left_margin = s.right_margin = Cm(2.5)
    st = d.styles['Normal']; st.font.name = 'Times New Roman'; st.font.size = Pt(12)
    def p(t, bold=False, align=None, sonra=6):
        x = d.add_paragraph(); r = x.add_run(t); r.bold = bold
        if align is not None: x.alignment = align
        x.paragraph_format.space_after = Pt(sonra); return x
    if tur == 'yazi':
        p('T.C.', True, WD_ALIGN_PARAGRAPH.CENTER, 0)
        p('[KURUM ADI]', True, WD_ALIGN_PARAGRAPH.CENTER, 0)
        p('[Birim Adı]', False, WD_ALIGN_PARAGRAPH.CENTER, 18)
        p('Sayı : [.....]', sonra=0); p(f'Konu : {baslik}', sonra=18)
        p(hitap, True, sonra=12)
    else:
        p('[gün.ay.yıl]', False, WD_ALIGN_PARAGRAPH.RIGHT, 18)
        p(hitap, True, WD_ALIGN_PARAGRAPH.CENTER, 18)
    for t in paragraflar:
        x = p(t, sonra=10); x.paragraph_format.first_line_indent = Cm(1.25); x.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    d.add_paragraph()
    if tur == 'yazi':
        p('[Ad Soyad]', True, WD_ALIGN_PARAGRAPH.RIGHT, 0); p('[Unvan]', False, WD_ALIGN_PARAGRAPH.RIGHT, 18)
    else:
        p('İmza', False, WD_ALIGN_PARAGRAPH.RIGHT, 0); p('[Ad Soyad]', True, WD_ALIGN_PARAGRAPH.RIGHT, 0)
        p('T.C. Kimlik No: [.....]', False, WD_ALIGN_PARAGRAPH.RIGHT, 0); p('[Unvan / Birim]', False, WD_ALIGN_PARAGRAPH.RIGHT, 18)
    for e in ekler: p(e, sonra=2)
    d.add_paragraph()
    n = p(NOT, sonra=0); n.runs[0].font.size = Pt(8); n.runs[0].italic = True
    d.core_properties.title = baslik; d.core_properties.author = 'MutemetKafası'
    d.save(WORD / f'{slug}.docx')

def pdf(slug, baslik, bolumler):
    pdfmetrics.registerFont(TTFont('DV', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'))
    pdfmetrics.registerFont(TTFont('DVB', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'))
    turuncu = colors.HexColor('#c2410c')
    H = ParagraphStyle('h', fontName='DVB', fontSize=17, leading=22, textColor=turuncu, spaceAfter=4)
    A = ParagraphStyle('a', fontName='DV', fontSize=9, leading=12, textColor=colors.HexColor('#57534e'), spaceAfter=14)
    B = ParagraphStyle('b', fontName='DVB', fontSize=11.5, leading=15, spaceBefore=10, spaceAfter=4)
    M = ParagraphStyle('m', fontName='DV', fontSize=10.5, leading=14)
    el = [Paragraph(baslik, H), Paragraph('Personel / dönem: ______________________________   Tarih: ____________   Kontrol eden: ________________', A)]
    for b, maddeler in bolumler:
        el.append(Paragraph(b, B))
        t = Table([['☐', Paragraph(m, M), ''] for m in maddeler], colWidths=[18, 380, 90])
        t.setStyle(TableStyle([('FONT', (0, 0), (0, -1), 'DV', 13), ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                               ('LINEBELOW', (2, 0), (2, -1), 0.4, colors.HexColor('#d6d3d1')), ('BOTTOMPADDING', (0, 0), (-1, -1), 5)]))
        el.append(t)
    el += [Spacer(1, 16), Paragraph('Notlar: ' + '_' * 76, M), Spacer(1, 6), Paragraph('_' * 84, M), Spacer(1, 18),
           Paragraph('MutemetKafası · mutemetkafasi.netlify.app · Bu liste genel bir hatırlatma aracıdır; kurumunuzun uygulamasına ve güncel mevzuata göre uyarlayın.', A)]
    SimpleDocTemplate(str(PDF / f'{slug}.pdf'), pagesize=A4, title=baslik, author='MutemetKafası',
                      leftMargin=48, rightMargin=48, topMargin=48, bottomMargin=40).build(el)

if __name__ == '__main__':
    WORD.mkdir(parents=True, exist_ok=True); PDF.mkdir(parents=True, exist_ok=True)
    for slug, (tur, b, h, ps, ek) in BELGELER.items(): word(slug, tur, b, h, ps, ek)
    for slug, (b, bl) in LISTELER.items(): pdf(slug, b, bl)
    print(f'{len(BELGELER)} Word, {len(LISTELER)} PDF üretildi.')
