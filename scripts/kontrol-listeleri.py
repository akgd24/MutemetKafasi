"""Blog yazılarındaki kontrol listelerini yazdırılabilir PDF'e çevirir.
Çalıştır: python3 scripts/kontrol-listeleri.py  → public/indirmeler/kontrol/*.pdf ve src/data/kontrol-listeleri.json
"""
import re, json, importlib.util
from pathlib import Path
KOK = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('belgeler', KOK / 'scripts/belgeler.py')
bg = importlib.util.module_from_spec(spec); spec.loader.exec_module(bg)

# slug: (yazı, başlangıç başlığı, PDF başlığı, kategori, bitiş başlığı, [yalnız alınacak ## başlıklar])
LISTE = {
 'harcama-belgeleri-kontrol': ('harcama-belgeleri', r'^## 1\. Maaş', 'Harcama Belgeleri — Ödeme Türüne Göre Kontrol Listesi', 'Harcama', r'^## Kendi kontrol'),
 'devir-teslim': ('devir-teslim', r'^## Kontrol listesi', 'Mutemetlik Devir Teslim — Kontrol Listesi', 'Mutemetlik', None),
 'yil-sonu-ayrintili': ('yil-sonu-islemleri', r'^## 1\. Avans', 'Yıl Sonu İşlemleri — Ayrıntılı Kontrol Listesi', 'Mutemetlik', r'^## (Son söz|Kaynaklar|Sık)'),
 'muhsgk': ('muhsgk', r'^## Mutemet için kontrol', 'MUHSGK Beyannamesi — Mutemet Kontrol Listesi', 'Vergi ve SGK', None),
 'sozlesme-damga-vergisi': ('sozlesme-damga-vergisi', r'^## Mutemet için kontrol', 'Sözleşmelerde Damga Vergisi — Kontrol Listesi', 'Vergi ve SGK', None),
 'kdv-tevkifati': ('kdv-tevkifati-kamu', r'^## Mutemet için kontrol', 'KDV Tevkifatı — Mutemet Kontrol Listesi', 'Vergi ve SGK', None),
 'fatura-kontrolu': ('fatura-kontrolu', r'^## Kontrol listesi', 'Fatura Kontrolü — 12 Adımlı Kontrol Listesi', 'Harcama', None),
 'ek-ders-puantaj': ('ek-ders-puantaj-kontrolu', r'^## Kontrol noktaları', 'Ek Ders Puantajı — Kontrol Listesi', 'Bordro', None),
 'kist-maas': ('kist-maas', r'^## Mutemet için kontrol', 'Kıst Maaş — Mutemet Kontrol Listesi', 'Bordro', None),
 'raporlu-gunler': ('raporlu-gunlerde-maas', r'^## Mutemet için kontrol', 'Raporlu Günlerde Maaş — Mutemet Kontrol Listesi', 'Bordro', None),
 'gorevde-yukselme': ('gorevde-yukselme-maas', r'^## Kontrol listesi', 'Görevde Yükselme — Maaş Kontrol Listesi', 'Bordro', None),
 'toplu-sozlesme': ('toplu-sozlesme-donemi', r'^## Mutemet için yapılacaklar', 'Toplu Sözleşme Dönemi — Mutemet İçin Yapılacaklar', 'Bordro', None),
 'maas-nakil': ('maas-nakil-bildirimi', r'^## Kurum değiştirirken', 'Kurum Değiştirirken — Maaş Nakli Kontrol Listesi', 'Personel', None),
 'yolluk-bildirimi': ('yolluk-bildirimi', r'^## Eklenecek belgeler', 'Yolluk Bildirimi — Belgeler ve Kontrol Noktaları', 'Yolluk', r'^## Ne zaman', r'eklenecek|kontrol'),
 'yurt-disi-donus': ('yurt-disi-gorev-yollugu', r'^## Dönüşte yapılacaklar', 'Yurt Dışı Görev Dönüşü — Yapılacaklar', 'Yolluk', None),
 'emeklilige-hazirlik': ('emeklilige-ayrilirken', r'^## Emekliliğe hazırlık', 'Emekliliğe Hazırlık — Personel Kontrol Listesi', 'Emeklilik', None),
 'emeklilik-dilekcesi': ('emeklilik-dilekcesi-nasil-verilir', r'^## Kısa kontrol', 'Emeklilik Dilekçesi — Kısa Kontrol Listesi', 'Emeklilik', None),
 'ucretsiz-izin': ('ucretsiz-izin-maas-emeklilik', r'^## Mutemet olarak tavsiyem', 'Ücretsiz İzne Ayrılmadan Önce — Kontrol Listesi', 'Personel', None),
 'yeni-mutemet-ilk-ay': ('mutemet-olmadan-once', r'^## Bonus', 'Yeni Mutemet — İlk Ay Yapılacaklar Listesi', 'Mutemetlik', None),
}

def temiz(t):
    t = re.sub(r'\[([^\]]+)\]\([^)]*\)', r'\1', t)          # link
    t = re.sub(r'\s*Bakınız:.*$', '', t)                     # "Bakınız: ..." atıfları
    t = t.replace('**', '').replace('__', '').replace('`', '')
    t = re.sub(r'^\d+\.\s*', '', t).strip()
    t = t.rstrip(',;').strip()
    if t.endswith('.') and not t.endswith('..'): t = t[:-1]
    return t[0].upper() + t[1:] if t else t

def cikar(md, bas, son, secici=None):
    """Başlangıç başlığından itibaren maddeleri bölümlere ayırır.
    son verilmezse aynı ya da üst seviye başlıkta durur. ### alt başlıklar bölüm olur;
    altında madde yoksa paragrafın ilk cümlesi madde olarak alınır."""
    s = md.splitlines(); i = next(k for k, l in enumerate(s) if re.match(bas, l))
    sev = len(re.match(r'^#+', s[i]).group())
    genel = re.search(r'kontrol listesi|kontrol noktaları|yapılacak|tavsiyem|bonus', s[i], re.I)
    bolumler, ad, mad, bekle = [], (None if genel else temiz(re.sub(r'^#+\s*(\d+\.\s*)?', '', s[i]))), [], False
    atla = False
    def kapat():
        nonlocal mad
        if mad: bolumler.append((ad or 'Kontrol', mad))
        mad = []
    for l in s[i+1:]:
        m = re.match(r'^(#+) (.*)', l)
        if m and son and re.match(son, l): break
        if m and not son and len(m.group(1)) <= sev: break
        if m:
            kapat(); ad = temiz(re.sub(r'^\d+\.\s*', '', m.group(2))); bekle = True
            atla = bool(secici and len(m.group(1)) == 2 and not re.search(secici, m.group(2), re.I))
            continue
        if atla: continue
        b = re.match(r'^\s*(?:[-*] (?:\[ \] )?|\d+\. )(.*)', l)
        if b:
            mad.append(temiz(b.group(1))); bekle = False; continue
        if bekle and l.strip() and not l.startswith(('|', '>')) and not l.rstrip().endswith(':'):
            mad.append(re.split(r'(?<=[.?!])\s', temiz(l.strip()))[0]); bekle = False
    kapat()
    return bolumler

if __name__ == '__main__':
    cikti = []
    for slug, (yazi, bas, baslik, kat, son, *sec) in LISTE.items():
        md = (KOK / f'src/content/blog/{yazi}.md').read_text(encoding='utf-8')
        md = md.split('\n---\n', 1)[1] if md.startswith('---') else md
        bl = cikar(md, bas, son, sec[0] if sec else None)
        bg.pdf(slug, baslik, bl)
        n = sum(len(m) for _, m in bl)
        cikti.append({'slug': slug, 'baslik': baslik, 'madde': n, 'kategori': kat, 'yazi': yazi})
        print(f'{n:3} {slug}')
    (KOK / 'src/data/kontrol-listeleri.json').write_text(json.dumps(cikti, ensure_ascii=False, indent=1), encoding='utf-8')
