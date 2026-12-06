"""Aylıksız izin kişi borcu Excel şablonunu üretir: public/indirmeler/ayliksiz-izin-kisi-borcu.xlsx

Oranlar ve hayali örnek, sitedeki hesap çekirdeğinden (src/data/ayliksiz-izin.ts + src/data/memur.ts) alınır:
    node scripts/ayliksiz-izin-test.mjs --json
Böylece site ile şablon aynı kaynaktan beslenir.

Kullanım:
    python3 scripts/ayliksiz-izin-excel.py            # üretir
    python3 scripts/ayliksiz-izin-excel.py --dogrula  # üretir, LibreOffice ile formülleri hesaplatıp
                                                      # "Örnek" sayfasını sitedeki sonuçla karşılaştırır
Gerekenler: openpyxl (pip install openpyxl), Node; doğrulama için LibreOffice (soffice).
"""
import datetime as dt
import json
import pathlib
import shutil
import subprocess
import sys
import tempfile

from openpyxl import Workbook, load_workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Protection, Side
from openpyxl.worksheet.datavalidation import DataValidation

KOK = pathlib.Path(__file__).resolve().parent.parent
CIKTI = KOK / 'public/indirmeler/ayliksiz-izin-kisi-borcu.xlsx'

veri = json.loads(subprocess.run(['node', str(KOK / 'scripts/ayliksiz-izin-test.mjs'), '--json'],
                                 check=True, capture_output=True, text=True).stdout)
P = veri['parametreler']
ORNEK = veri['ornek']
SONUC = veri['sonuc']
ORNEK5434 = veri['ornek5434']
SONUC5434 = veri['sonuc5434']

TL = '#,##0.00 "TL"'
YUZDE = '0.00%'
TARIH = 'dd.mm.yyyy'
SARI = PatternFill('solid', fgColor='FFF2CC')
GRI = PatternFill('solid', fgColor='EDEDED')
BASLIK = PatternFill('solid', fgColor='C2410C')
ALT = PatternFill('solid', fgColor='FBE5D6')
INCE = Side(style='thin', color='BFBFBF')
KENAR = Border(left=INCE, right=INCE, top=INCE, bottom=INCE)
KALIN = Font(bold=True)
ACIK = Protection(locked=False)


def girdi(c, fmt=None):
    c.fill, c.protection, c.border = SARI, ACIK, KENAR
    if fmt:
        c.number_format = fmt


def formul(c, fmt=TL, bold=False):
    c.fill, c.border = GRI, KENAR
    if fmt:
        c.number_format = fmt
    if bold:
        c.font = KALIN


def baslik(ws, row, text, cols=6):
    c = ws.cell(row, 2, text)
    c.font = Font(bold=True, color='FFFFFF')
    for col in range(2, 2 + cols):
        ws.cell(row, col).fill = BASLIK


def tablo_basi(ws, row, basliklar):
    for i, b in enumerate(basliklar):
        c = ws.cell(row, 2 + i, b)
        c.font, c.fill, c.border = KALIN, ALT, KENAR
        c.alignment = Alignment(wrap_text=True, vertical='center')


def girdi_blogu(ws, r, g, sayfa=''):
    """Girdi hücrelerini yazar; hücre adreslerini döndürür. g: doldurulacak değerler (None: boş şablon)."""
    pre = f"'{sayfa}'!" if sayfa else ''
    ref = {}
    baslik(ws, r, '1. İzin bilgileri'); r += 1
    satirlar = [
        ('tarih', 'İzin başlangıç tarihi', TARIH),
        ('statu', 'Statü (5510 / 5434)', None),
        ('tur', 'İzin türü (Diğer / Doğum sonrası)', None),
        ('bas', 'İzin başlangıç günü çalışılmış sayılsın mı? (Evet / Hayır)', None),
    ]
    degerler = {
        'tarih': dt.date.fromisoformat(g['izinTarihi']) if g else None,
        'statu': g['statu'] if g else '5510',
        'tur': ('Doğum sonrası' if g['izinTuru'] == 'dogum' else 'Diğer') if g else 'Diğer',
        'bas': ('Evet' if g['baslangicCalisilmis'] else 'Hayır') if g else 'Hayır',
    }
    listeler = {'statu': '"5510,5434"', 'tur': '"Diğer,Doğum sonrası"', 'bas': '"Evet,Hayır"'}
    for key, ad, fmt in satirlar:
        ws.cell(r, 2, ad)
        c = ws.cell(r, 3, degerler[key])
        girdi(c, fmt)
        if key == 'statu':
            c.number_format = '@'
        if key in listeler:
            dv = DataValidation(type='list', formula1=listeler[key], allow_blank=False)
            ws.add_data_validation(dv)
            dv.add(c)
        ref[key] = f'{pre}$C${r}'
        r += 1
    r += 1
    baslik(ws, r, '2. İzne ayrılış ayında peşin ödenen aylık (brüt, bordrodan)'); r += 1
    tablo_basi(ws, r, ['Kalem', 'Aylık tutar', "5510 PEK'e dahil", '5434 kesenek matrahına dahil']); r += 1
    ilk = r
    tutarlar = {k['key']: k['tutar'] for k in g['kalemler']} if g else {}
    for k in veri['kalemler']:
        ws.cell(r, 2, k['ad']).border = KENAR
        girdi(ws.cell(r, 3, tutarlar.get(k['key']) or None), TL)
        for col, b in ((4, k['pek']), (5, k['kesenek'])):
            c = ws.cell(r, col, 'Evet' if b else 'Hayır')
            girdi(c)
            dv = DataValidation(type='list', formula1='"Evet,Hayır"')
            ws.add_data_validation(dv)
            dv.add(c)
        r += 1
    son = r - 1
    ref['kalem_ad'] = [f'{pre}$B${i}' for i in range(ilk, son + 1)]
    ref['kalem'] = [f'{pre}$C${i}' for i in range(ilk, son + 1)]
    ref['ekg'] = f'{pre}$C${ilk + [k["key"] for k in veri["kalemler"]].index("ekgosterge")}'
    ref['K'] = f'{pre}$C${ilk}:$C${son}'
    ref['PEK'] = f'{pre}$D${ilk}:$D${son}'
    ref['KES'] = f'{pre}$E${ilk}:$E${son}'
    r += 1
    baslik(ws, r, '3. Diğer girdiler'); r += 1
    for key, ad, val in (
        ('net', 'Tek net toplam (kalem girmeyecekseniz; aylık net ödenen)', g['netToplam'] if g else None),
        ('mat', 'PEK (5510) / kesenek matrahı (5434). Boşsa kalemlerden bulunur', g['matrah'] if g else None),
        ('gv', 'O ayın bordrosunda kesilen gelir vergisi', g['gelirVergisi'] if g else None),
        ('dv', 'O ayın bordrosunda kesilen damga vergisi', g['damgaVergisi'] if g else None),
        ('eeg', 'Yalnız 5434: emekliliğe esas ek gösterge (boşsa ek gösterge kaleminden bulunur)', (g.get('emekliEkGosterge') or None) if g else None),
        ('akat', f"Yalnız 5434: izin ayının aylık katsayısı (ek 70 için; {P['donem']}: {str(P['aylik']).replace('.', ',')}). DİKKAT: izin başka bir döneme (ör. Ocak–Haziran) düşüyorsa o dönemin katsayısını yazın", P['aylik']),
    ):
        ws.cell(r, 2, ad)
        girdi(ws.cell(r, 3, val or None), '0.000000' if key == 'akat' else ('0' if key == 'eeg' else TL))
        ref[key] = f'{pre}$C${r}'
        r += 1
    return ref, r


def parametre_blogu(ws, r):
    """Oranlar (src/data/memur.ts). Kilitli."""
    baslik(ws, r, f"Oranlar (sitedeki src/data/memur.ts ile aynı; {P['donem']})"); r += 1
    ref = {}
    for key, ad, val, notu in (
        ('k5510e', '5510 MYÖ primi, kişi', P['PRIM']['5510']['emeklilik'], '5510 md. 81/a'),
        ('k5510g', '5510 GSS primi, kişi', P['PRIM']['5510']['gss'], '5510 md. 81/f'),
        ('i5510e', '5510 MYÖ primi, kurum', P['KURUM_PAYI']['5510']['emeklilik'], '5510 md. 81/a; 7566 sayılı Kanunla Ocak 2026\'dan itibaren %12'),
        ('i5510g', '5510 GSS primi, kurum', P['KURUM_PAYI']['5510']['gss'], '5510 md. 81/f'),
        ('ayl', 'Aylıksız izin GSS primi, kurum', P['AYLIKSIZ_GSS'], '5510 md. 45 son fıkra; süre teyit edilmeli'),
        ('k5434e', '5434 emekli keseneği, kişi', P['PRIM']['5434']['emeklilik'], ''),
        ('i5434e', '5434 kurum karşılığı', P['KURUM_PAYI']['5434']['emeklilik'], 'TEYİT EDİLMELİ' if P['KURUM_TEYIT']['5434'] else ''),
        ('i5434g', '5434 GSS primi, kurum', P['KURUM_PAYI']['5434']['gss'], '5510 geç. md. 4'),
    ):
        ws.cell(r, 2, ad)
        formul(ws.cell(r, 3, val), YUZDE)
        ws.cell(r, 4, notu).font = Font(italic=True, color='7F7F7F')
        ref[key] = f'$C${r}'
        r += 1
    return ref, r


def hesap_blogu(ws, r, g, p):
    """Formüllü hesap. g: girdi adresleri, p: oran adresleri. Önemli sonuç hücrelerinin adreslerini döndürür."""
    out = {}
    S = f'({g["statu"]}&"")="5510"'

    def satir(ad, f, fmt=TL, bold=False, key=None, aciklama=''):
        nonlocal r
        ws.cell(r, 2, ad).font = Font(bold=bold)
        formul(ws.cell(r, 3, f), fmt, bold)
        if aciklama:
            ws.cell(r, 4, aciklama).font = Font(italic=True, color='7F7F7F')
        if key:
            out[key] = f'$C${r}'
        r += 1
        return f'$C${r - 1}'

    baslik(ws, r, 'A. Gün hesabı'); r += 1
    DB = satir('Maaş dönemi başı', f'=IF(DAY({g["tarih"]})>=15,DATE(YEAR({g["tarih"]}),MONTH({g["tarih"]}),15),DATE(YEAR({g["tarih"]}),MONTH({g["tarih"]})-1,15))', TARIH, key='db', aciklama='Ayın 15\'i; izin 15\'inden önceyse önceki ayın 15\'i')
    satir('Maaş dönemi sonu', f'=DATE(YEAR({DB}),MONTH({DB})+1,14)', TARIH, key='ds')
    W = satir('Çalışılan gün', f'=MIN(30,{g["tarih"]}-{DB}+IF({g["bas"]}="Evet",1,0))', '0', True, 'w', 'Dönem başından izin gününe kadar; izin günü seçeneğe göre')
    F = satir('Fazla ödenen gün', f'=30-{W}', '0', True, 'f', '30 − çalışılan gün')
    MOD = satir('Hesap şekli', f'=IF(SUM({g["K"]})>0,"Kalem","Toplam")', None, aciklama='Kalem girildiyse kalem kalem, yoksa tek net toplam')
    r += 1

    baslik(ws, r, 'B. Kişi borcu (net) = aylık net ödenen ÷ 30 × fazla gün'); r += 1
    tablo_basi(ws, r, ['Kalem', 'Aylık tutar', 'İzne düşen (tutar ÷ 30 × fazla gün)']); r += 1
    pay_ilk = r
    for ad_ref, t_ref in zip(g['kalem_ad'], g['kalem']):
        formul(ws.cell(r, 2, f'={ad_ref}'), None)
        formul(ws.cell(r, 3, f'=N({t_ref})'))
        formul(ws.cell(r, 4, f'=ROUND(C{r}*{F}/30,2)'))
        r += 1
    pay_son = r - 1
    BRUT = satir('Brüt toplam', f'=ROUND(SUM(C{pay_ilk}:C{pay_son}),2)', bold=True, key='brut')
    ws.cell(r - 1, 4, f'=SUM(D{pay_ilk}:D{pay_son})'); formul(ws.cell(r - 1, 4))
    # 5434: kesenek matrahına ödenmeyen ek 70/b tazminat aylığı eklenir (memur.ts ek70Katki ile aynı).
    EG = satir('5434: emekliliğe esas ek gösterge', f'=IF(N({g["eeg"]})>0,{g["eeg"]},IF(N({g["akat"]})>0,ROUND(N({g["ekg"]})/{g["akat"]},0),0))', '0', aciklama='Girildiyse o; yoksa ek gösterge kalemi ÷ aylık katsayı')
    oran = '0.55'
    for alt, o in sorted(((a, o) for a, o in P['EK70_ORAN'] if a > 0)):
        oran = f'IF({EG}>={alt},{o},{oran})'
    UY = satir('5434: ek gösterge uyarısı', f'=IF(AND(NOT({S}),N({g["eeg"]})>0,N({g["akat"]})>0,N({g["eeg"]})<>ROUND(N({g["ekg"]})/{g["akat"]},0)),"UYARI: emekliliğe esas ek gösterge ödemeye esas olandan farklı. Ek gösterge aylığı farkı ve ek 67 kurum karşılığı hesaplanmaz; kesenek matrahını bordrodan elle girin.","")', '@', aciklama='5434 ek md. 67 durumu')
    ws[UY.replace('$', '')].font = Font(bold=True, color='C00000')
    E70O = satir('5434: ek 70 oranı', f'={oran}', YUZDE, aciklama='5434 mülga ek md. 70/b, ek gösterge grubuna göre')
    E70 = satir('5434: ek 70 tazminat aylığı (ödenmez, yalnız matraha girer)', f'=IF(AND(NOT({S}),N({g["mat"]})=0,SUMPRODUCT(--({g["KES"]}="Evet"),{g["K"]})>0),ROUND(9500*N({g["akat"]})*{E70O},2),0)', key='e70', aciklama='9.500 × aylık katsayı × oran')
    M = satir('Matrah (PEK / kesenek)', f'=IF(N({g["mat"]})>0,ROUND({g["mat"]},2),IF({S},ROUND(SUMPRODUCT(--({g["PEK"]}="Evet"),{g["K"]}),2),ROUND(SUMPRODUCT(--({g["KES"]}="Evet"),{g["K"]})+{E70},2)))', key='m', aciklama='Girildiyse o; yoksa işaretli kalemlerin toplamı (5434: + ek 70)')
    OE = satir('Emeklilik / kesenek kişi oranı', f'=IF({S},{p["k5510e"]},{p["k5434e"]})', YUZDE)
    OG = satir('GSS kişi oranı', f'=IF({S},{p["k5510g"]},0)', YUZDE)
    kes_ilk = r
    for ad, f in (('− Emeklilik / kesenek kişi payı', f'=ROUND({M}*{OE},2)'),
                  ('− GSS kişi payı', f'=ROUND({M}*{OG},2)'),
                  ('− Gelir vergisi', f'=ROUND(N({g["gv"]}),2)'),
                  ('− Damga vergisi', f'=ROUND(N({g["dv"]}),2)')):
        ws.cell(r, 2, ad)
        formul(ws.cell(r, 3, f))
        formul(ws.cell(r, 4, f'=IF({MOD}="Kalem",ROUND(C{r}*{F}/30,2),0)'))
        r += 1
    kes_son = r - 1
    NET = satir('Aylık net ödenen', f'=IF({MOD}="Kalem",ROUND({BRUT}-SUM(C{kes_ilk}:C{kes_son}),2),ROUND(N({g["net"]}),2))', bold=True, key='net')
    satir('KİŞİ BORCU (net)', f'=ROUND({NET}*{F}/30,2)', bold=True, key='borc', aciklama='Memurdan istenecek tutar')
    satir('Yuvarlama farkı (kalem toplamına göre)', f'=IF({MOD}="Kalem",ROUND(C{r-1}-(SUM(D{pay_ilk}:D{pay_son})-SUM(D{kes_ilk}:D{kes_son})),2),0)', key='yuv')
    r += 1

    baslik(ws, r, 'C. SGK / kesenek düzeltmesi'); r += 1
    MY = satir('Çalışılan güne düşen matrah', f'=ROUND({M}*{W}/30,2)', key='my')
    MF = satir('Fazla günlere düşen matrah', f'=ROUND({M}-{MY},2)', key='mf')
    tablo_basi(ws, r, ['Kalem', 'Taraf', 'Oran', 'Ödenen (tam ay)', 'Olması gereken', 'Fark (+ iade/mahsup, − ek ödeme)']); r += 1
    sgk_ilk = r
    rows = [
        (f'=IF({S},"Malullük, yaşlılık, ölüm primi","Emekli keseneği")', 'Kişi', f'=IF({S},{p["k5510e"]},{p["k5434e"]})', None),
        (f'=IF({S},"Malullük, yaşlılık, ölüm primi","Kurum karşılığı")', 'Kurum', f'=IF({S},{p["i5510e"]},{p["i5434e"]})', None),
        ('Genel sağlık sigortası primi', 'Kişi', f'=IF({S},{p["k5510g"]},0)', None),
        ('Genel sağlık sigortası primi', 'Kurum', f'=IF({S},{p["i5510g"]},{p["i5434g"]})', 'gss'),
        ('Aylıksız izin GSS primi (fazla günler; GSS iptal edilmez)', 'Kurum', f'=IF({S},{p["ayl"]},0)', 'ayl'),
    ]
    for ad, taraf, oran, tip in rows:
        formul(ws.cell(r, 2, ad), None)
        formul(ws.cell(r, 3, taraf), None)
        formul(ws.cell(r, 4, oran), YUZDE)
        if tip == 'ayl':
            eski, yeni = '=0', f'=ROUND({MF}*D{r},2)'
        elif tip == 'gss':
            eski, yeni = f'=ROUND({M}*D{r},2)', f'=IF({S},ROUND({MY}*D{r},2),E{r})'
        else:
            eski, yeni = f'=ROUND({M}*D{r},2)', f'=ROUND({MY}*D{r},2)'
        formul(ws.cell(r, 5, eski)); formul(ws.cell(r, 6, yeni)); formul(ws.cell(r, 7, f'=ROUND(E{r}-F{r},2)'))
        r += 1
    sgk_son = r - 1
    satir('SGK / kesenek kişi payı düzeltmesi', f'=SUMIF(C{sgk_ilk}:C{sgk_son},"Kişi",G{sgk_ilk}:G{sgk_son})', bold=True, key='sgk_kisi', aciklama='Kurumca iade / mahsup; memurdan istenmez')
    satir('SGK / kesenek kurum payı düzeltmesi (net)', f'=SUMIF(C{sgk_ilk}:C{sgk_son},"Kurum",G{sgk_ilk}:G{sgk_son})', bold=True, key='sgk_kurum')
    satir('GSS süresi', f'=IF({S},IF({g["tur"]}="Doğum sonrası","Doğum sonrası izin: izin boyunca kurumca (süre teyit edilmeli)","Diğer izin: 1 yıl kurumca (5510 md. 45 son fıkra)"),"5434: GSS kurumca; izinde sürdüğü varsayıldı (teyit edilmeli)")', None)
    r += 1

    baslik(ws, r, 'D. Vergi (bilgi amaçlı, kurumca düzeltilir)'); r += 1
    GV = satir('Fazla kesilen gelir vergisi', f'=ROUND(N({g["gv"]})*{F}/30,2)', key='fgv', aciklama='Muhtasar ve prim hizmet beyannamesi düzeltmesi')
    DV = satir('Fazla kesilen damga vergisi', f'=ROUND(N({g["dv"]})*{F}/30,2)', key='fdv', aciklama='Damga vergisi beyannamesi düzeltmesi')
    r += 1
    baslik(ws, r, 'E. Sağlama'); r += 1
    satir('Kişi borcu + SGK kişi payı + vergi', f'={out["borc"]}+{out["sgk_kisi"]}+{GV}+{DV}', key='mut')
    satir('Brütün izne düşen kısmı', f'=ROUND({BRUT}*{F}/30,2)', aciklama='Kalem modunda yukarıdakiyle aynı olmalı (birkaç kuruş yuvarlama olabilir)')
    return out, r


def sutunlar(ws):
    ws.column_dimensions['A'].width = 2
    ws.column_dimensions['B'].width = 58
    for c, w in zip('CDEFG', (20, 26, 22, 20, 30)):
        ws.column_dimensions[c].width = w
    ws.sheet_view.showGridLines = False


def koru(ws):
    ws.protection.sheet = True
    ws.protection.formatCells = False
    ws.protection.formatColumns = False


wb = Workbook()

# --- Girdiler
wg = wb.active
wg.title = 'Girdiler'
sutunlar(wg)
wg['B1'] = 'Aylıksız izin kişi borcu ve SGK / kesenek düzeltmesi'
wg['B1'].font = Font(bold=True, size=14)
wg['B2'] = 'Sarı hücreleri doldurun; sonuçlar "Hesap" sayfasında. Gri hücreler formüldür ve kilitlidir (şifresiz).'
wg['B2'].font = Font(italic=True, color='7F7F7F')
g_ref, _ = girdi_blogu(wg, 4, None, 'Girdiler')
koru(wg)

# --- Hesap
wh = wb.create_sheet('Hesap')
sutunlar(wh)
wh['B1'] = 'Hesap (Girdiler sayfasından)'
wh['B1'].font = Font(bold=True, size=14)
p_ref, r = parametre_blogu(wh, 3)
hesap_blogu(wh, r + 1, g_ref, p_ref)
koru(wh)

# --- Örnek
wo = wb.create_sheet('Örnek')
sutunlar(wo)
wo['B1'] = 'HAYALİ ÖRNEK: 20 Aralık 2026\'da aylıksız izne ayrılış (gerçek kişi verisi değildir)'
wo['B1'].font = Font(bold=True, size=14, color='C2410C')
wo['B2'] = ('5510\'lu, gösterge 1.110, ek gösterge 2.200, 10 hizmet yılı, yan ödeme 800 puan, çalışmayan eş, 0–6 yaş bir çocuk. '
            'Özel hizmet tazminatı ve ek ödeme hayali tutardır. Sitedeki araçla birebir aynı sonucu verir.')
wo['B2'].alignment = Alignment(wrap_text=True)
wo.row_dimensions[2].height = 45
o_ref, r = girdi_blogu(wo, 4, ORNEK)
po_ref, r = parametre_blogu(wo, r + 1)
o_out, _ = hesap_blogu(wo, r + 1, o_ref, po_ref)
koru(wo)

# --- Örnek 5434
wo2 = wb.create_sheet('Örnek 5434')
sutunlar(wo2)
wo2['B1'] = 'HAYALİ ÖRNEK (5434): aynı kadro, Emekli Sandığı\'na tabi (gerçek kişi verisi değildir)'
wo2['B1'].font = Font(bold=True, size=14, color='C2410C')
wo2['B2'] = ('Kesenek matrahı = gösterge + ek gösterge + taban + kıdem aylığı + ek 70 tazminat aylığı (9.500 × aylık katsayı × %55; '
             'ek gösterge 2.200). %16 kişi, %20 kurum karşılığı ve %12 GSS bu matrah üzerinden. Sitedeki araçla birebir aynı sonucu verir.')
wo2['B2'].alignment = Alignment(wrap_text=True)
wo2.row_dimensions[2].height = 45
o2_ref, r = girdi_blogu(wo2, 4, ORNEK5434)
po2_ref, r = parametre_blogu(wo2, r + 1)
o2_out, _ = hesap_blogu(wo2, r + 1, o2_ref, po2_ref)
koru(wo2)

# --- Açıklama
wa = wb.create_sheet('Açıklama')
wa.column_dimensions['A'].width = 2
wa.column_dimensions['B'].width = 120
wa.sheet_view.showGridLines = False
satirlar = [
    ('Aylıksız izin kişi borcu şablonu: kurallar, dayanaklar, teyit notları', 'h'),
    ('Kaynak: MutemetKafası, /maas-ve-butce/ayliksiz-izin-kisi-borcu. Oranlar sitedeki src/data/memur.ts ile aynıdır. Bilgi amaçlıdır.', 'i'),
    ('', ''),
    ('Kurallar', 'b'),
    ('• Memur aylığı her ayın 15\'inde peşin ödenir. Maaş dönemi ayın 15\'inden ertesi ayın 14\'üne kadardır ve 30 gün sayılır.', ''),
    ('• Çalışılan gün: dönem başından izin başlangıcına kadar. İznin başladığı gün çalışılmamış sayılır (20\'sinde izin → 15–19 = 5 gün, fazla 25 gün). Bazı kurumlar başlangıç gününü de sayar (6 gün): Girdiler!C7.', ''),
    ('• Kişi borcu (net) = aylık net ödenen ÷ 30 × fazla gün. Net = brüt ödemeler − (emeklilik/kesenek kişi payı + GSS kişi payı + gelir vergisi + damga vergisi). İcra, nafaka, sendika, BES neti azaltmaz.', ''),
    ('• 5510: PEK çalışılan gün oranına çekilir; fazla günün MYÖ (%9 kişi + %12 kurum) ve GSS (%5 kişi + %7,5 kurum) primleri iade/mahsup edilir. Aylıksız izinde %12 GSS kurumca ödenmeye devam eder (ayrı satır).', ''),
    ('• 5434: kesenek matrahı = gösterge + ek gösterge + taban + kıdem aylığı + ek 70 tazminat aylığı (9.500 × aylık katsayı × ek gösterge grubuna göre oran; 5434 mülga ek md. 70/b). Ek 70 memura ödenmez, kişi borcuna girmez. Matrah gün oranına çekilir; fazla günün %16 kişi keseneği ve %20 kurum karşılığı düzeltilir; %12 GSS aynı matrah üzerinden kurumca ödenir.', ''),
    ('• SGK ve vergi tarafını kurum düzeltir (KBS eksiltme/düzeltme bordrosu, SGK/kesenek bildirimi, muhtasar ve damga vergisi beyannamesi). Şablon fazla kesilen vergiyi bilgi amaçlı, orantılı yaklaşımla gösterir.', ''),
    ('• Tahsil: süresinde ödenirse faiz yok, ödenmezse kanuni faiz. Peşin ödeme ya da alacaktan mahsup (dayanak teyit edilmeli).', ''),
    ('', ''),
    ('Adım adım yapılacaklar', 'b'),
    *[(f'{i}. {a}', '') for i, a in enumerate(veri['adimlar'], 1)],
    ('', ''),
    ('Dayanaklar', 'b'),
    *[(f"• {d['konu']}: {d['ref']}{' [DAYANAK TEYİT EDİLMELİ]' if d['teyit'] else ''}{(' — ' + d['url']) if d['url'] else ''}", '') for d in veri['dayanaklar']],
    ('', ''),
    ('Renkler', 'b'),
    ('Sarı: girdi hücresi. Gri: formül hücresi (sayfa korumalı, şifre yok; Gözden Geçir > Sayfa Korumasını Kaldır).', ''),
]
for i, (t, s) in enumerate(satirlar, 1):
    c = wa.cell(i, 2, t)
    c.alignment = Alignment(wrap_text=True, vertical='top')
    if s == 'h':
        c.font = Font(bold=True, size=14)
    elif s == 'b':
        c.font = Font(bold=True, color='C2410C')
    elif s == 'i':
        c.font = Font(italic=True, color='7F7F7F')
koru(wa)

for ws in wb.worksheets:
    ws.sheet_properties.pageSetUpPr.fitToPage = True
CIKTI.parent.mkdir(parents=True, exist_ok=True)
wb.save(CIKTI)
print('Yazıldı:', CIKTI.relative_to(KOK))

# --- Doğrulama: LibreOffice ile hesaplat, Örnek sayfasını sitedeki sonuçla karşılaştır
if '--dogrula' in sys.argv:
    soffice = shutil.which('soffice') or shutil.which('libreoffice')
    if not soffice:
        sys.exit('LibreOffice bulunamadı; doğrulama yapılamadı.')
    with tempfile.TemporaryDirectory() as d:
        subprocess.run([soffice, '--headless', '--calc', '--convert-to', 'xlsx', '--outdir', d, str(CIKTI)],
                       check=True, capture_output=True)
        wbv = load_workbook(pathlib.Path(d) / CIKTI.name, data_only=True)
        hata = 0
        for sayfa, out, SON in (('Örnek', o_out, SONUC), ('Örnek 5434', o2_out, SONUC5434)):
            ws = wbv[sayfa]
            v = lambda k: ws[out[k].replace('$', '')].value
            beklenen = {
                'w': SON['calisilan'], 'f': SON['fazla'], 'brut': SON['brut'], 'm': SON['matrah'],
                'net': SON['net'], 'borc': SON['kisiBorcu'], 'yuv': SON['yuvarlama'],
                'my': SON['matrahYeni'], 'mf': SON['matrahFazla'],
                'sgk_kisi': SON['sgkKisiFark'], 'sgk_kurum': SON['sgkKurumFark'],
                'fgv': SON['vergi']['fazlaGv'], 'fdv': SON['vergi']['fazlaDv'], 'mut': SON['mutabakat'],
                'e70': (SON['ek70'] or {}).get('tutar', 0),
            }
            print(f'  [{sayfa}]')
            for k, b in beklenen.items():
                x = v(k)
                ok = x is not None and abs(float(x) - float(b)) < 0.005
                hata += not ok
                print(f"  {'OK ' if ok else 'HATA'} {k:10} Excel={x}  site={b}")
        # Boş şablon da hatasız hesaplanmalı (hata değeri yok)
        for name in ('Hesap', 'Örnek', 'Örnek 5434'):
            for row in wbv[name].iter_rows():
                for c in row:
                    if isinstance(c.value, str) and c.value.startswith('#') or (isinstance(c.value, str) and c.value.startswith('Err:')):
                        hata += 1
                        print('  HATA hücresi', name, c.coordinate, c.value)
        if hata:
            sys.exit(f'{hata} uyuşmazlık')
        print('Örnek sayfaları (5510 ve 5434) sitedeki sonuçla birebir aynı.')
