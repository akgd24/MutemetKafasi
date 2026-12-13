#!/usr/bin/env python3
"""Zam günü kiti: aralık enflasyonu açıklandığında siteyi birkaç dakikada günceller.

Kullanım:
  python3 scripts/zam-gunu.py --aralik 1.42 --yillik 29.5 --tarih "5 Ocak 2027"
  python3 scripts/zam-gunu.py --aralik 1.42 --kuru      # dosyalara yazmadan sonucu gösterir

Yaptıkları:
  1. src/data/guncel.ts: AYLIK_TUFE'ye Aralık'ı, YILLIK_TUFE'yi ve GUNCELLEME tarihini yazar.
     (Ana sayfadaki Güncel rakamlar, Maaş kartım ve Ocak 2027 zam hesaplayıcı buradan okur.)
  2. src/content/blog/ocak-2027-memur-zammi-aciklandi.md: kesin zam oranlarıyla duyuru yazısı oluşturur.
  3. src/content/blog/ocak-2027-zammi-son-tablo.md: başına "kesinleşti" notu ekler.
Yapmadıkları (genelge ve 2027 vergi dilimleri yayımlanınca elle):
  - src/data/memur.ts DONEMLER'e Ocak–Haziran 2027 satırı ve VERGI'nin 2027 değerleri.
Yayınlamaz: yayın için ayrıca onay ve [yayinla] commit'i gerekir.
"""
import argparse, re, sys
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
GUNCEL = KOK / 'src/data/guncel.ts'
MEMUR = KOK / 'src/data/memur.ts'
YAZI = KOK / 'src/content/blog/ocak-2027-memur-zammi-aciklandi.md'
ESKI = KOK / 'src/content/blog/ocak-2027-zammi-son-tablo.md'

def tr(x, n=2):
    s = f'{x:,.{n}f}'
    return s.replace(',', 'X').replace('.', ',').replace('X', '.')

def oku_aylik(src):
    return [(m.group(1), float(m.group(2))) for m in re.finditer(r"\{ ay: '([^']+)', oran: ([\d.]+) \}", src)]

def sabit(src, ad):
    return float(re.search(rf'export const {ad} = ([\d.]+)', src).group(1))

def main():
    p = argparse.ArgumentParser()
    p.add_argument('--aralik', type=float, required=True, help='Aralık 2026 aylık TÜFE (%)')
    p.add_argument('--yillik', type=float, help='Aralık 2026 yıllık TÜFE (%)')
    p.add_argument('--tarih', default='5 Ocak 2027', help='Açıklanma tarihi (yazıda ve güncelleme etiketinde)')
    p.add_argument('--kuru', action='store_true', help='Dosyalara yazma, yalnızca sonucu göster')
    a = p.parse_args()

    g = GUNCEL.read_text(encoding='utf-8')
    aylik = [x for x in oku_aylik(g) if x[0] != 'Aralık'] + [('Aralık', a.aralik)]
    if len(aylik) != 6:
        sys.exit(f'Beklenen 6 ay, bulunan {len(aylik)}: {aylik}')
    temmuz, ocak_ts = sabit(g, 'TEMMUZ_ZAMMI'), sabit(g, 'OCAK_TS_ZAMMI')
    k = 1.0
    for _, o in aylik: k *= 1 + o / 100
    fark = max(0.0, k / (1 + temmuz / 100) - 1)
    memur = (1 + fark) * (1 + ocak_ts / 100) - 1
    ssk = k - 1

    m = MEMUR.read_text(encoding='utf-8')
    son = re.findall(r"\{ ad: '([^']+)'.*?aylik: ([\d.]+), taban: ([\d.]+), yan: ([\d.]+) \}", m)[-1]
    if '2027' in son[0]:
        sys.exit('memur.ts zaten 2027 dönemini içeriyor; kiti yeniden çalıştırmayın.')
    ka, kt, ky = (float(x) * (1 + memur) for x in son[1:])

    print(f'6 aylık birikimli enflasyon : %{tr(ssk*100)}')
    print(f'Enflasyon farkı            : %{tr(fark*100)}')
    print(f'Memur / memur emeklisi zammı: %{tr(memur*100)}  (fark + %{tr(ocak_ts,0)} toplu sözleşme)')
    print(f'SSK / Bağ-Kur emeklisi zammı: %{tr(ssk*100)}')
    print(f'Tahmini Ocak 2027 katsayıları: aylık {ka:.6f}  taban {kt:.6f}  yan {ky:.6f}')
    if a.kuru:
        return

    # 1) guncel.ts
    satirlar = ',\n'.join(f"  {{ ay: '{ad}', oran: {o} }}" for ad, o in aylik)
    g = re.sub(r'export const AYLIK_TUFE = \[.*?\];', f'export const AYLIK_TUFE = [\n{satirlar},\n];', g, flags=re.S)
    g = re.sub(r"// TÜİK TÜFE aylık değişim oranları.*\n", f"// TÜİK TÜFE aylık değişim oranları (%), Temmuz–Aralık 2026 ({a.tarih} itibarıyla, kesin)\n", g)
    g = re.sub(r"export const GUNCELLEME = '[^']*';", f"export const GUNCELLEME = '{a.tarih}';", g)
    if a.yillik is not None:
        g = re.sub(r'export const YILLIK_TUFE = \{[^}]*\};', f"export const YILLIK_TUFE = {{ oran: {a.yillik}, ay: 'Aralık 2026' }};", g)
    GUNCEL.write_text(g, encoding='utf-8')
    print('✓ src/data/guncel.ts güncellendi')

    # 2) Duyuru yazısı
    ornekler = [40000, 50000, 60000, 70000, 80000]
    tablo = '\n'.join(f'| {tr(b,0)} TL | +{tr(b*memur)} TL | {tr(b*(1+memur))} TL |' for b in ornekler)
    ay_tablo = '\n'.join(f'| {ad} 2026 | %{tr(o)} |' for ad, o in aylik)
    yillik_satir = f' Yıllık enflasyon ise **%{tr(a.yillik)}** oldu.' if a.yillik is not None else ''
    YAZI.write_text(f'''---
title: "Ocak 2027 Memur Zammı Kesinleşti: %{tr(memur*100)}"
description: "Aralık enflasyonu %{tr(a.aralik)} açıklandı. Memur ve memur emeklisi zammı %{tr(memur*100)}, SSK ve Bağ-Kur emeklisi zammı %{tr(ssk*100)} oldu. Yeni katsayılar ve maaşınıza etkisi."
date: {__import__('datetime').datetime.now().strftime('%Y-%m-%dT%H:%M:00Z')}
tags: ["Zam", "Enflasyon", "Memur Maaşı", "Emekli", "Katsayı"]
category: "Maaş ve Bütçe"
---

TÜİK aralık enflasyonunu **%{tr(a.aralik)}** olarak açıkladı.{yillik_satir} Böylece ocak zammının altı ayı da belli oldu.

## Zam oranları

| Kim? | Ocak 2027 zammı |
|---|---|
| Memur ve memur emeklisi | **%{tr(memur*100)}** |
| SSK ve Bağ-Kur emeklisi | **%{tr(ssk*100)}** |

Memur zammı iki parçadan oluşur: altı aylık enflasyonun temmuz zammını (%{tr(temmuz,0)}) aşan kısmı olan **%{tr(fark*100)} enflasyon farkı** ve 2027'nin ilk yarısı için toplu sözleşmede belirlenen **%{tr(ocak_ts,0)}**. İkisi çarpılarak birleştirilir: (1 + {tr(fark,4)}) × (1 + {tr(ocak_ts/100,2)}) − 1.

SSK ve Bağ-Kur emeklilerinin zammı ise altı aylık birikimli enflasyonun kendisidir.

## Altı aylık enflasyon

| Ay | Aylık TÜFE |
|---|---|
{ay_tablo}
| **Birikimli** | **%{tr(ssk*100)}** |

## Yeni katsayılar (tahmini)

Memur maaş katsayıları zam oranı kadar artar. Ocak–Haziran 2027 katsayılarının şöyle olması beklenir:

| Katsayı | Temmuz–Aralık 2026 | Ocak–Haziran 2027 (tahmini) |
|---|---|---|
| Aylık katsayı | {son[1]} | {ka:.6f} |
| Taban aylık katsayısı | {son[2]} | {kt:.6f} |
| Yan ödeme katsayısı | {son[3]} | {ky:.6f} |

Kesin katsayılar Hazine ve Maliye Bakanlığı'nın mali ve sosyal haklar genelgesiyle ilan edilir; yuvarlama nedeniyle son hanelerde küçük fark olabilir. Genelge yayımlanınca hesaplayıcılar güncellenecek.

## Brüt maaşınız ne kadar artar?

Katsayıya bağlı bütün kalemler aynı oranda artar. Brüt maaşınıza göre yaklaşık artış:

| Aralık brütünüz | Aylık artış | Ocak brütü (yaklaşık) |
|---|---|---|
{tablo}

Netinizdeki artış bundan **daha fazla** görünebilir: ocakta vergi matrahı sıfırlanır ve vergi diliminiz %15'e döner. Bakınız: [Ocak bordronuzu kontrol edin](/blog/ocak-bordrosu-kontrol-listesi)

## Kendi maaşınızı hesaplayın

- [Ocak 2027 zam hesaplayıcı](/maas-ve-butce/ocak-2027-zam-hesaplayici)
- [Memur maaşı hesaplayıcı](/maas-ve-butce/memur-maasi-hesaplayici) — bilgilerinizi kaydederseniz ana sayfadaki **Maaş kartım** size özel sonucu gösterir.
- [Maaşım neden değişti?](/maas-ve-butce/maasim-neden-degisti) — ocak bordronuz gelince aralıkla karşılaştırın.

## Kaynaklar

- TÜİK, Tüketici Fiyat Endeksi, Aralık 2026 bülteni ({a.tarih})
- [375 sayılı KHK](https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=375&MevzuatTur=4&MevzuatTertip=5) ve 2026–2027 dönemi toplu sözleşmesi

Mevzuatın güncel hâlini [mevzuat.gov.tr](https://www.mevzuat.gov.tr) ve [Resmî Gazete](https://www.resmigazete.gov.tr) üzerinden kontrol edebilirsiniz.
''', encoding='utf-8')
    print(f'✓ {YAZI.relative_to(KOK)} oluşturuldu')

    # 3) Eski tablo yazısına not
    e = ESKI.read_text(encoding='utf-8')
    if 'Zam kesinleşti' not in e:
        bas, govde = e.split('---\n', 2)[1], e.split('---\n', 2)[2]
        not_ = f'> **Zam kesinleşti ({a.tarih}):** Aralık enflasyonu %{tr(a.aralik)} açıklandı. Memur zammı **%{tr(memur*100)}**, SSK/Bağ-Kur emeklisi zammı **%{tr(ssk*100)}**. Ayrıntılar: [Ocak 2027 memur zammı kesinleşti](/blog/ocak-2027-memur-zammi-aciklandi)\n\n'
        ESKI.write_text('---\n' + bas + '---\n\n' + not_ + govde.lstrip('\n'), encoding='utf-8')
        print(f'✓ {ESKI.relative_to(KOK)} başına not eklendi')

    print('\nSıradaki adımlar:')
    print('  1. npx astro build ile kontrol edin.')
    print('  2. Sosyal medya: docs/sosyal-medya/ zam şablonu.')
    print('  3. Genelge çıkınca: src/data/memur.ts DONEMLER + VERGI 2027.')

if __name__ == '__main__':
    main()
