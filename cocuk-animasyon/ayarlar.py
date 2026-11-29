"""Ses düzeyi ayarları (desibel). 0 = varsayılan, +3 = daha yüksek, -3 = daha alçak.

Değiştirdikten sonra videoyu yeniden üretmeniz yeterli; seslendirme baştan yapılmaz.
"""
KARAKTER_SES_DB = {
    "anne": 0.0,
    "baba": 0.0,
    "bulut": 0.0,
    "zipzip": 0.0,
    "pofuduk": 0.0,
}
MUZIK_DB = 0.0        # arka plan müziği ve şarkı müzikleri
EFEKT_DB = 0.0        # balon patlaması, alkış, sifon gibi ses efektleri

# ElevenLabs gibi bir uygulamadan gelen ses dosyalarının yüksekliğini otomatik eşitle
DIS_SESLERI_ESITLE = True

# ElevenLabs'te üretilmiş karakter ve arka plan görsellerini kullan (varliklar/ klasörü)
AI_GORSELLER = True
