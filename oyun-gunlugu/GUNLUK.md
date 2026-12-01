# Oyun Geliştirme Günlüğü: Evrak Yağmuru

Küçük, özgün bir tarayıcı oyununu adım adım geliştirip her aşamayı paylaşıyorum.

- Oyunun kaynağı: `oyun-gunlugu/evrak-yagmuru/index.html` (tek dosya)
- Sitedeki sayfası: `/oyun` (`src/pages/oyun.astro` aynı dosyayı kullanır)
- Okurlar için günlük: `src/content/blog/oyun-gunlugu-evrak-yagmuru.md`

## Gün 1: Oynanabilir ilk sürüm
- Üç şeritli, tuval (canvas) tabanlı oyun döngüsü kuruldu.
- Dört evrak türü eklendi:
  - BORDRO: +10 puan
  - FATURA: +5 puan
  - KAHVE: +1 sabır
  - SAHTE: −1 sabır
- Mesai saati 09:00'da başlıyor, 17:00'de bitiyor. Gün ilerledikçe evraklar hızlanıyor.
- Üst üste 5 doğru yakalamada seri bonusu (×2) devreye giriyor.
- Klavye, dokunmatik tuşlar ve ekrana dokunma ile kontrol edilebiliyor. En yüksek puan tarayıcıda saklanıyor.

## Gün 2: Ses, müdür, hafta, site sayfası
- **Ses efektleri:** Web Audio ile üretiliyor, dosya yok.
  - Bordro yakalayınca zımba, fatura yakalayınca damga sesi.
  - Sahte evrakta uyarı sesi.
  - Evrak düşerken kâğıt hışırtısı, müdür gelirken alarm, gün sonunda kapanış sesi.
  - Ses düğmesi ve M kısayolu var; tercih saklanıyor.
- **Müdür geliyor:**
  - 1,6 saniyelik uyarının ardından ekran kararıyor.
  - Sonraki 6 saniye boyunca sadece bordro düşüyor. Bordrolar daha hızlı ve sık geliyor, tanesi 15 puan.
- **Haftanın günleri:**
  - Pazartesi: ısınma
  - Salı: fatura yağmuru
  - Çarşamba: sahte evrak operasyonu
  - Perşembe: iki müdür denetimi
  - Cuma: 19:00'a kadar fazla mesai
  - Gün sonu özetinin ardından sonraki güne geçiliyor. Sabır biterse hafta bitiyor. En iyi hafta puanı saklanıyor.
- **Site:** `/oyun` sayfası eklendi, menüye "Oyun" bağlantısı kondu ve günlük blog yazısı yayımlandı.

## Gün 3: Modlar ve rekor tablosu
- **Mod seçimi** hafta başında yapılıyor ve hatırlanıyor.
  - Normal: 3 şerit.
  - Zor: 4 şerit, %20 daha hızlı, puanlar ×1,5. Şerit genişliği ve klasör boyu moda göre ayarlanıyor.
  - İkramiye haftası: kar yağışı, altın ikramiye zarfı (+25, hızlı düşer). Aralık ayında varsayılan mod oluyor ve "ARALIK" rozetiyle öne çıkıyor.
- **Rekor tablosu:** İlk 10 hafta; ad, puan ve mod tarayıcıda saklanıyor.
  - Hafta sonunda puan tabloya giriyorsa ad soruluyor ve kayıt tabloda vurgulanıyor.
  - Giriş ekranında ilk 5 gösteriliyor.
  - Tarayıcı veri saklamaya izin vermezse "Kaydedilemedi" deniyor.
- **Düzeltmeler:**
  - Gün bitince üstteki puan göstergesi son günü iki kez sayıyordu.
  - Ad yazarken A, D ve M tuşları oyunu yönetiyordu.

## Gün 4 adayları
- Ziyaretçiler arası ortak skor tablosu (Netlify Functions + Blobs gibi bir sunucu tarafı gerekir)
- Telefonda kaydırma (swipe) ile kontrol
- Yeni evrak türü: "Yolluk bildirimi"
