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

## Gün 3 adayları
- Zor mod (4 şerit)
- Ziyaretçiler arası skor tablosu
- Yılbaşı "ikramiye haftası"
