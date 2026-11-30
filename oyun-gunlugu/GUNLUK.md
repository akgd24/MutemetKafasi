# Oyun Geliştirme Günlüğü: Evrak Yağmuru

Küçük, özgün bir tarayıcı oyununu adım adım geliştirip her aşamayı paylaşıyorum.

## Gün 1: Oynanabilir ilk sürüm

**Fikir:** Bir mutemetin masasına durmadan evrak yağıyor. Altta bir klasör var ve onu üç şerit arasında kaydırıyorsun. Doğru evrakları yakalıyorsun, sahtelerden kaçıyorsun.

**Bugün yapılanlar**
- Üç şeritli, tuval (canvas) tabanlı oyun döngüsü kuruldu.
- Dört evrak türü eklendi:
  - BORDRO: +10 puan
  - FATURA: +5 puan
  - KAHVE: +1 sabır
  - SAHTE: −1 sabır
- Mesai saati 09:00'da başlıyor, 17:00'de bitiyor (yaklaşık 90 saniye). Gün ilerledikçe evraklar hızlanıyor ve sıklaşıyor.
- Üst üste 5 doğru yakalamada seri bonusu devreye giriyor ve puanlar ×2 sayılıyor. Kaçırılan bir bordro seriyi bozuyor.
- Klavye (← → / A D), dokunmatik tuşlar ve ekrana dokunma ile kontrol edilebiliyor.
- En yüksek puan tarayıcıda saklanıyor.
- Görsel kimlik: defter kâğıdı zemin, dolma kalem mavisi, ıslak imza kırmızısı.

**Paylaşım için içerik notu:** "Bir mutemet bir günde kaç bordro yetiştirir?" sorusuyla 15 saniyelik bir oynanış videosu çekilebilir.

**Sıradaki adımlar (Gün 2 adayları)**
- Ses efektleri: zımba, damga, kâğıt hışırtısı.
- "Müdür geliyor" olayı: kısa süre ekran kararıyor, sadece bordrolar düşüyor.
- Haftanın günleri: her gün yeni bir kural (Cuma: fazla mesai).
- Oyunu MutemetKafası sitesine bir sayfa olarak eklemek.
