# Ocak 2027 güncelleme kontrol listesi

1 Ocak 2027'de yeni katsayılar, 2027 gelir vergisi dilimleri ve yeni asgari ücret yürürlüğe girer. Aşağıdaki dosyalarda 2026 rakamları var. Güncel rakamlar açıklandıkça kutuları işaretle; hepsi bitince commit mesajına `[yayinla]` yazarak yayına al.

Yeni rakamlar açıklanana kadar bir şey bozulmaz: 1 Ocak'tan itibaren ilgili yazılar ve araçlardaki güncellik etiketi ziyaretçiye kendiliğinden "yeni dönem parametreleri yürürlüğe girdi" uyarısını gösterir.

## 1. Açıklanma sırası (beklenen)

| Ne? | Ne zaman? | Kaynak |
|---|---|---|
| 2027 gelir vergisi dilimleri | Aralık sonu (Gelir Vergisi Genel Tebliği) | Resmî Gazete |
| 2027 asgari ücret | Aralık sonu | Asgari Ücret Tespit Komisyonu |
| Aralık 2026 enflasyonu | 4 Ocak 2027 Pazartesi, 10.00 (3 Ocak Pazar'a denk geliyor; TÜİK takviminden teyit edilmeli) | TÜİK |
| Ocak–Haziran 2027 memur katsayıları | Aralık enflasyonundan sonraki birkaç gün | Hazine ve Maliye Bakanlığı genelgesi |
| SGK tavanı, kıdem tazminatı tavanı | Ocak başı | SGK, ÇSGB |

## 2. Kod ve veri dosyaları

- [ ] **`src/data/memur.ts`**
  - [ ] `DONEMLER` dizisine `Ocak–Haziran 2027` satırını ekle (aylık, taban, yan ödeme katsayıları).
  - [ ] `VERGI`: `yil: 2027`, yeni `asgariBrut` ve `dilim` değerleri.
  - [ ] `AILE` göstergeleri değiştiyse güncelle (genelgedeki eş/çocuk tutarı ÷ aylık katsayı).
  - Not: Hesaplayıcı yıllık tabloyu `DONEMLER` içinden aya göre seçer. 2027'ye geçince Ocak–Haziran 2027 satırı yeterli; Temmuz–Aralık 2027 için temmuzda bir satır daha eklenir.
  - Memur maaşı hesaplayıcı ve Bordromu Anlat sayfalarındaki yıl yazıları `VERGI.yil` değerinden gelir; ayrıca değiştirmen gerekmez.
- [ ] **`araclar/hesap-araclari/index.html`** (Maaş ve Bütçe hesaplayıcı): `asgari`, `tavan`, `dilim` parametreleri ve 2026 metinleri.
- [ ] **`araclar/tazminat-araclari/index.html`**: `tavan` dizisine 2027 ilk yarı kıdem tavanını ekle; `dilim` dizisini 2027 gelir vergisi dilimleriyle güncelle (ihbar, izin ve fazla mesai netleri bunu kullanır).
- [ ] **`src/pages/maas-ve-butce/ocak-2027-zam-hesaplayici.astro`**: Aralık oranını `AYLIK` dizisine ekle, "açıklanacak" satırını kaldır; sayfayı "kesinleşti" diliyle güncelle. Ardından **Temmuz 2027 zam hesaplayıcı** için kopyala (Ocak–Haziran 2027 enflasyonu).
- [ ] **`public/indirmeler/*.xlsx`**: bordro şablonundaki parametre sayfası (2027 dosya adlarıyla yeniden yükle ve `src/data/maas-ve-butce.ts` içindeki bağlantıları güncelle).
- [ ] **Paylaşım kartları** (`public/images/kartlar/`, kaynak: `araclar/paylasim-kartlari/kartlar.html`): asgari ücret ve net maaş kartları.
- Not: Gelir vergisi dilimleri **4 ayrı yerde** elle yazılı: `src/data/memur.ts` (`VERGI.dilim`, esas), `araclar/hesap-araclari/index.html` (`P.dilim`), `araclar/tazminat-araclari/index.html` (`dilim`), `araclar/paylasim-kartlari/kartlar.html` (`P.dilim`). 2026 değerleri dördünde de aynı (190.000 / 400.000 / 1.500.000 / 5.300.000; %15–%40). 2027'de dördü birlikte güncellenmeli. İleride tek kaynağa toplanmalı.

## 3. Rakam içeren yazılar

Her yazıda rakamları güncelledikten sonra yazının başındaki `updated:` alanını güncelleme tarihiyle doldur. Böylece dönem etiketi yeni döneme geçer.

- [ ] `memur-maasi-nasil-hesaplanir.md`: katsayı tablosuna Ocak–Haziran 2027 sütunu, en düşük memur maaşı.
- [ ] `brut-ayni-net-neden-degisiyor.md`: asgari ücret, vergi dilimleri.
- [ ] `yan-haklar-ve-ek-odemeler.md`: istisna tutarları.
- [ ] `asgari-ucret-istisnasi-memur.md`, `yil-sonunda-maas-neden-dusuyor.md`, `kumulatif-vergi-matrahi.md`: dilimler ve istisna.
- [ ] `kidem-tazminati-nasil-hesaplanir.md`: yeni tavan.
- [ ] `aile-yardimi-odenegi.md`, `dogum-yardimi.md`, `olum-yardimi.md`: tutarlar.
- [ ] `emekli-ikramiyesi-hesaplama.md`, `emekli-maasi-nasil-hesaplanir.md`: örnek rakamlar.
- [ ] `enflasyon-farki-nedir.md`: kesinleşen ocak enflasyon farkı.
- [ ] Haber: "Ocak 2027 memur ve emekli zammı kesinleşti" (`src/content/haberler/`).

Rakam geçen diğer yazıları bulmak için:

```bash
grep -rln "2026" src/content/blog | xargs grep -l "TL"
```

## 4. Yayından sonra

- [ ] Memur maaşı hesaplayıcıda örnek bir bordroyu gerçek Ocak 2027 bordrosuyla karşılaştır.
- [ ] Maaş takvimi (`src/data/takvim.ts`) derleme tarihinden itibaren 13 ay üretir; yayın yeterli, ek iş yok.
