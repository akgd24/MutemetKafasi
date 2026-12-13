"""Enflasyonla ocak/temmuz zammı hesaplama Excel şablonunu üretir: public/indirmeler/enflasyon-zam-hesaplama.xlsx

Kullanıcı altı aylık enflasyon oranını (ve toplu sözleşme oranlarını) kendisi girer; memur, memur emeklisi
ve SSK/Bağ-Kur emeklisinin zammı ile yeni maaşı formüllerle hesaplanır. Varsayılan değerler
src/data/guncel.ts ile aynıdır (Temmuz–Kasım 2026 TÜFE, Temmuz zammı %7, Ocak 2027 toplu sözleşme %5).

Kullanım:
    python3 scripts/enflasyon-zam-excel.py            # üretir
    python3 scripts/enflasyon-zam-excel.py --dogrula  # üretir, LibreOffice ile hesaplatıp sonucu kontrol eder
"""
import pathlib
import shutil
import subprocess
import sys
import tempfile

from openpyxl import Workbook, load_workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Protection, Side
from openpyxl.worksheet.datavalidation import DataValidation

KOK = pathlib.Path(__file__).resolve().parent.parent
CIKTI = KOK / 'public/indirmeler/enflasyon-zam-hesaplama.xlsx'

# Varsayılanlar (src/data/guncel.ts)
AYLAR = [('Temmuz', 1.78), ('Ağustos', 1.84), ('Eylül', 1.84), ('Ekim', 2.58), ('Kasım', 1.11), ('Aralık', None)]
TEMMUZ_ZAMMI = 7
OCAK_TS = 5

TL = '#,##0.00 "TL"'
YUZDE = '0.00%'
SAYI = '0.00'
SARI = PatternFill('solid', fgColor='FFF2CC')
GRI = PatternFill('solid', fgColor='EDEDED')
BASLIK = PatternFill('solid', fgColor='C2410C')
ALT = PatternFill('solid', fgColor='FBE5D6')
INCE = Side(style='thin', color='BFBFBF')
KENAR = Border(left=INCE, right=INCE, top=INCE, bottom=INCE)
KALIN = Font(bold=True)
ACIK = Protection(locked=False)


def girdi(c, fmt=SAYI):
    c.fill, c.protection, c.border, c.number_format = SARI, ACIK, KENAR, fmt


def formul(c, fmt=YUZDE, bold=False):
    c.fill, c.border, c.number_format = GRI, KENAR, fmt
    if bold:
        c.font = KALIN


def baslik(ws, satir, metin, genislik=4):
    ws.merge_cells(start_row=satir, start_column=1, end_row=satir, end_column=genislik)
    c = ws.cell(satir, 1, metin)
    c.fill, c.font = BASLIK, Font(bold=True, color='FFFFFF', size=12)
    c.alignment = Alignment(vertical='center')
    ws.row_dimensions[satir].height = 22


wb = Workbook()
ws = wb.active
ws.title = 'Zam Hesabı'
ws.sheet_view.showGridLines = False
for col, w in zip('ABCDEFG', (40, 18, 18, 18, 18, 18, 18)):
    ws.column_dimensions[col].width = w

ws['A1'] = 'Enflasyonla Zam Hesaplama'
ws['A1'].font = Font(bold=True, size=16, color='C2410C')
ws['A2'] = 'Sarı hücreleri siz doldurun; gri hücreler formülle kendiliğinden hesaplanır. Oranları yüzde olarak yazın: %1,78 için 1,78.'
ws['A3'] = 'MutemetKafası · mutemetkafasi.netlify.app · Bilgi amaçlıdır; kesin oranlar resmî açıklamayla belli olur.'
ws['A3'].font = Font(italic=True, color='7F7F7F', size=9)

# 1) Aylık enflasyon
baslik(ws, 5, '1. Altı aylık enflasyon (TÜİK aylık TÜFE değişimi, %)', 2)
ws['A6'], ws['B6'] = 'Ay', 'Aylık enflasyon (%)'
for c in (ws['A6'], ws['B6']):
    c.font, c.fill, c.border = KALIN, ALT, KENAR
for i, (ay, oran) in enumerate(AYLAR):
    r = 7 + i
    ws.cell(r, 1, ay).border = KENAR
    c = ws.cell(r, 2, oran)
    girdi(c)
ws['C12'] = '← Açıklanmadıysa boş bırakın ya da tahmininizi yazın'
ws['C12'].font = Font(italic=True, color='7F7F7F', size=9)
dv = DataValidation(type='decimal', operator='between', formula1='-20', formula2='50', allow_blank=True,
                    error='Aylık oranı yüzde olarak yazın, örneğin 1,78', errorTitle='Geçersiz oran')
ws.add_data_validation(dv)
dv.add('B7:B12')

# 2) Toplu sözleşme oranları
baslik(ws, 14, '2. Toplu sözleşme oranları (%)', 2)
ws['A15'] = 'Önceki dönemde (temmuz) yapılan zam'
ws['A16'] = 'Yeni dönem toplu sözleşme zammı (ocak)'
for r, v in ((15, TEMMUZ_ZAMMI), (16, OCAK_TS)):
    ws.cell(r, 1).border = KENAR
    girdi(ws.cell(r, 2, v))
ws['C15'] = '← 2026 ikinci yarı: %7'
ws['C16'] = '← 2027 birinci yarı: %5'
for a in ('C15', 'C16'):
    ws[a].font = Font(italic=True, color='7F7F7F', size=9)

# 3) Sonuçlar
baslik(ws, 18, '3. Sonuç: zam oranları', 2)
sonuc = [
    ('Altı aylık birikimli enflasyon', '=(1+N(B7)/100)*(1+N(B8)/100)*(1+N(B9)/100)*(1+N(B10)/100)*(1+N(B11)/100)*(1+N(B12)/100)-1'),
    ('Enflasyon farkı (temmuz zammını aşan kısım)', '=MAX(0,(1+B19)/(1+N(B15)/100)-1)'),
    ('Memur ve memur emeklisi zammı', '=(1+B20)*(1+N(B16)/100)-1'),
    ('SSK ve Bağ-Kur emeklisi zammı', '=B19'),
]
for i, (etiket, f) in enumerate(sonuc):
    r = 19 + i
    ws.cell(r, 1, etiket).border = KENAR
    formul(ws.cell(r, 2, f), bold=r in (21, 22))
for r in (21, 22):
    ws.cell(r, 1).font = KALIN

# 4) Yeni maaş
baslik(ws, 24, '4. Yeni maaşınız (isteğe bağlı)', 4)
for j, t in enumerate(('', 'Bugünkü tutar', 'Zam oranı', 'Yeni tutar (yaklaşık)')):
    c = ws.cell(25, 1 + j, t)
    c.font, c.fill, c.border = KALIN, ALT, KENAR
satirlar = [
    ('Memur net maaşı', '=B21'),
    ('Memur emeklisi aylığı', '=B21'),
    ('SSK / Bağ-Kur emekli aylığı', '=B22'),
]
for i, (etiket, oran) in enumerate(satirlar):
    r = 26 + i
    ws.cell(r, 1, etiket).border = KENAR
    girdi(ws.cell(r, 2), TL)
    formul(ws.cell(r, 3, oran))
    formul(ws.cell(r, 4, f'=IF(N(B{r})=0,"",B{r}*(1+C{r}))'), TL, bold=True)
ws['A30'] = ('Not: Memurda zam katsayılara uygulanır; net maaş aşağı yukarı aynı oranda artar. Ocakta vergi matrahı '
             'sıfırlandığı için ocak neti bu tablodan biraz daha yüksek çıkabilir.')
ws['A30'].alignment = Alignment(wrap_text=True, vertical='top')
ws.merge_cells('A30:D31')
ws.row_dimensions[30].height = 30

# 5) Aralık senaryoları
baslik(ws, 33, '5. Aralık enflasyonu farklı gelirse (diğer aylar yukarıdaki gibi)', 7)
ws['A34'] = 'Aralık enflasyonu (%)'
ws['A35'] = 'Memur ve memur emeklisi zammı'
ws['A36'] = 'SSK ve Bağ-Kur emeklisi zammı'
for r in (34, 35, 36):
    ws.cell(r, 1).font, ws.cell(r, 1).border = KALIN, KENAR
ilk5 = '(1+N($B$7)/100)*(1+N($B$8)/100)*(1+N($B$9)/100)*(1+N($B$10)/100)*(1+N($B$11)/100)'
for j, d in enumerate((0, 1, 2, 3, 4, 5)):
    col = 2 + j
    L = ws.cell(34, col).column_letter
    girdi(ws.cell(34, col, d))
    formul(ws.cell(35, col, f'=(1+MAX(0,{ilk5}*(1+{L}34/100)/(1+N($B$15)/100)-1))*(1+N($B$16)/100)-1'))
    formul(ws.cell(36, col, f'={ilk5}*(1+{L}34/100)-1'))

# Açıklama sayfası
ac = wb.create_sheet('Nasıl hesaplanır')
ac.column_dimensions['A'].width = 110
satir = [
    ('Nasıl hesaplanır?', True),
    ('', False),
    ('1. Birikimli enflasyon: Aylık oranlar toplanmaz, üst üste eklenir.', False),
    ('   (1 + temmuz) × (1 + ağustos) × … × (1 + aralık) − 1', False),
    ('2. Enflasyon farkı: Altı aylık enflasyonun, önceki dönemde yapılan zammı aşan kısmıdır.', False),
    ('   (1 + birikimli enflasyon) ÷ (1 + temmuz zammı) − 1   (sonuç eksiye düşerse 0)', False),
    ('3. Memur ve memur emeklisi zammı: Enflasyon farkı ile yeni dönemin toplu sözleşme zammı üst üste eklenir.', False),
    ('   (1 + enflasyon farkı) × (1 + toplu sözleşme zammı) − 1', False),
    ('4. SSK ve Bağ-Kur emeklisi zammı: Doğrudan altı aylık birikimli enflasyondur.', False),
    ('', False),
    ('Temmuz zammı için: aylara ocak–haziran oranlarını, "önceki dönem" hücresine ocakta yapılan zammı,', False),
    ('"yeni dönem" hücresine temmuz toplu sözleşme zammını yazın. Formüller aynı şekilde çalışır.', False),
    ('', False),
    ('Kaynak: TÜİK aylık TÜFE değişimleri; toplu sözleşme oranları Kamu Görevlileri Hakem Kurulu kararıyla belirlenir.', False),
    ('Bu tablo bilgi amaçlıdır. Kesin oranlar resmî açıklamayla belli olur.', False),
    ('Daha fazlası: mutemetkafasi.netlify.app/hesaplamalar', False),
]
for i, (t, b) in enumerate(satir, 1):
    c = ac.cell(i, 1, t)
    if b:
        c.font = Font(bold=True, size=14, color='C2410C')

ws.protection.sheet = True
ws.protection.formatCells = False
ws.protection.formatColumns = False
ws.freeze_panes = None
CIKTI.parent.mkdir(parents=True, exist_ok=True)
wb.save(CIKTI)
print('Yazıldı:', CIKTI)

if '--dogrula' in sys.argv:
    soffice = shutil.which('soffice') or shutil.which('libreoffice')
    if not soffice:
        sys.exit('LibreOffice bulunamadı')
    with tempfile.TemporaryDirectory() as d:
        subprocess.run([soffice, '--headless', '--convert-to', 'xlsx', '--outdir', d, str(CIKTI)],
                       check=True, capture_output=True)
        h = load_workbook(pathlib.Path(d) / CIKTI.name, data_only=True)['Zam Hesabı']
        deger = {k: h[k].value for k in ('B19', 'B20', 'B21', 'B22', 'B35', 'C35', 'D35', 'B36', 'C36')}
        print({k: round(v * 100, 2) for k, v in deger.items()})
        assert round(deger['B21'] * 100, 2) == 7.44 and round(deger['B22'] * 100, 2) == 9.49
        assert round(deger['C35'] * 100, 2) == 8.51 and round(deger['C36'] * 100, 2) == 10.58
        print('Doğrulama tamam: sitedeki hesapla aynı.')
