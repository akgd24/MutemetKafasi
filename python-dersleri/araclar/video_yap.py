"""'Bir Dakikada Python' videolarını üretir (dikey 1080x1920, ~1 dk, MP4).

Kullanım:
    python araclar/video_yap.py            # tüm dersler
    python araclar/video_yap.py 01 03      # yalnızca seçilen dersler

Gerekenler: Python 3.9+, Pillow, Pygments ve PATH'te ffmpeg.
Videoda gösterilen çıktı, örnek kod gerçekten çalıştırılarak alınır.
"""
from __future__ import annotations

import json
import os
import subprocess
import sys
from dataclasses import dataclass, field
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont
from pygments.lexers import PythonLexer
from pygments.token import Comment, Keyword, Name, Number, Operator, Punctuation, String, Token

KOK = Path(__file__).resolve().parent.parent
DERSLER = KOK / "dersler"
CIKIS = KOK.parent / "public" / "python" / "videolar"
SITE = "mutemetkafasi.netlify.app/python"

G, Y = 1080, 1920
FPS = 30
KENAR = 60

# Renkler (sitenin koyu temasıyla uyumlu)
ARKA = (20, 22, 26)
YUZEY = (28, 31, 37)
KENARLIK = (44, 48, 56)
METIN = (232, 230, 225)
SOLUK = (154, 161, 171)
VURGU = (251, 146, 60)
TURKUAZ = (45, 212, 191)
KOD_ARKA = (24, 26, 31)
KOD_METIN = (171, 178, 191)
RENKLER = [
    (Comment, (127, 132, 142)),
    (Keyword, (198, 120, 221)),
    (Name.Builtin, (97, 175, 239)),
    (Name.Function, (97, 175, 239)),
    (Name.Namespace, (229, 192, 123)),
    (String, (152, 195, 121)),
    (Number, (209, 154, 102)),
    (Operator, (86, 182, 194)),
    (Punctuation, (171, 178, 191)),
]


# ---------------------------------------------------------------- yazı tipleri
def _font_bul(adaylar: list[str], ortam: str) -> str:
    if os.environ.get(ortam):
        return os.environ[ortam]
    for a in adaylar:
        if Path(a).exists():
            return a
    sys.exit(f"Yazı tipi bulunamadı. {ortam} ortam değişkeniyle bir .ttf/.otf yolu ver.")


SANS = {
    "bold": _font_bul([
        "/usr/share/fonts/opentype/inter/Inter-Bold.otf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "C:/Windows/Fonts/segoeuib.ttf", "/Library/Fonts/Arial Bold.ttf",
    ], "PY_FONT_BOLD"),
    "semi": _font_bul([
        "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "C:/Windows/Fonts/seguisb.ttf", "/Library/Fonts/Arial Bold.ttf",
    ], "PY_FONT_SEMI"),
    "normal": _font_bul([
        "/usr/share/fonts/opentype/inter/Inter-Regular.otf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "C:/Windows/Fonts/segoeui.ttf", "/Library/Fonts/Arial.ttf",
    ], "PY_FONT_NORMAL"),
}
MONO = _font_bul([
    "/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Regular.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
    "C:/Windows/Fonts/consola.ttf", "/System/Library/Fonts/Menlo.ttc",
], "PY_FONT_MONO")

_font_onbellek: dict = {}


def font(tur: str, boyut: int) -> ImageFont.FreeTypeFont:
    anahtar = (tur, boyut)
    if anahtar not in _font_onbellek:
        yol = MONO if tur == "mono" else SANS[tur]
        _font_onbellek[anahtar] = ImageFont.truetype(yol, boyut)
    return _font_onbellek[anahtar]


# ---------------------------------------------------------------- yardımcılar
def sar(metin: str, f: ImageFont.FreeTypeFont, genislik: int) -> list[str]:
    """Metni piksel genişliğine göre satırlara böler (çok uzun kelimeyi de böler)."""
    satirlar: list[str] = []
    for paragraf in metin.split("\n"):
        satir = ""
        for kelime in paragraf.split(" "):
            aday = f"{satir} {kelime}".strip()
            if f.getlength(aday) <= genislik:
                satir = aday
                continue
            if satir:
                satirlar.append(satir)
            while f.getlength(kelime) > genislik:
                kes = len(kelime)
                while f.getlength(kelime[:kes]) > genislik:
                    kes -= 1
                satirlar.append(kelime[:kes])
                kelime = kelime[kes:]
            satir = kelime
        satirlar.append(satir)
    return satirlar


def renk_bul(tur) -> tuple:
    for ust, renk in RENKLER:
        if tur in ust:
            return renk
    return KOD_METIN


def renklendir(kod: str) -> list[list[tuple[str, tuple]]]:
    """Her satır için (metin, renk) parçaları."""
    satirlar: list[list[tuple[str, tuple]]] = [[]]
    for tur, deger in PythonLexer().get_tokens(kod):
        parcalar = deger.split("\n")
        for i, parca in enumerate(parcalar):
            if i:
                satirlar.append([])
            if parca:
                satirlar[-1].append((parca, renk_bul(tur)))
    while satirlar and not satirlar[-1]:
        satirlar.pop()
    return satirlar


def yazi(c: ImageDraw.ImageDraw, xy, metin, f, renk, ortala=False):
    x, y = xy
    if ortala:
        x = (G - f.getlength(metin)) / 2
    c.text((x, y), metin, font=f, fill=renk)


# ---------------------------------------------------------------- zaman çizelgesi
@dataclass
class Sahne:
    tur: str            # giris | adim | cikti | ipucu | soru | kapanis
    sure: float
    adim: int = -1
    yazim: float = 0.0  # adım sahnesinde yazma animasyonunun süresi
    ekstra: dict = field(default_factory=dict)


def cizelge(ders: dict, kod_satirlari: list[str], cikti: list[str]) -> list[Sahne]:
    sahneler = [Sahne("giris", 4.0)]
    hiz = 30.0  # karakter / saniye
    for i, adim in enumerate(ders["adimlar"]):
        bas, son = adim["satir"]
        karakter = sum(len(s) + 1 for s in kod_satirlari[bas - 1:son])
        yazim = karakter / hiz
        okuma = max(3.2, len(adim["not"]) / 11)
        sahneler.append(Sahne("adim", yazim + okuma, adim=i, yazim=yazim))
    sahneler.append(Sahne("cikti", 1.0 + 0.35 * len(cikti) + 3.0))
    sahneler.append(Sahne("ipucu", 5.0))
    sahneler.append(Sahne("soru", 5.5))
    sahneler.append(Sahne("kapanis", 3.0))
    toplam = sum(s.sure for s in sahneler)
    if toplam > 59:  # bir dakikayı aşmasın: adım sahnelerini orantılı kısalt
        adimlar = [s for s in sahneler if s.tur == "adim"]
        fazla = toplam - 59
        adim_top = sum(s.sure for s in adimlar)
        for s in adimlar:
            oran = 1 - fazla / adim_top
            s.sure *= oran
            s.yazim *= oran
    return sahneler


# ---------------------------------------------------------------- çizim
class Cizer:
    def __init__(self, klasor: Path, ders: dict, kod: str, cikti: list[str], sonraki: dict | None):
        self.klasor = klasor
        self.ders = ders
        self.kod_satirlari = kod.rstrip("\n").split("\n")
        self.renkli = renklendir(kod)
        self.cikti = cikti
        self.sonraki = sonraki
        # kod yazı boyutunu en uzun satıra göre ayarla
        en_uzun = max(len(s) for s in self.kod_satirlari) + 4  # +4 satır numarası
        ic_genislik = G - 2 * KENAR - 2 * 36
        boyut = 44
        while boyut > 26 and font("mono", boyut).getlength("M" * en_uzun) > ic_genislik:
            boyut -= 1
        self.kod_font = font("mono", boyut)
        self.kod_satir_y = int(boyut * 1.55)
        self.char_w = self.kod_font.getlength("M")
        self.baslik_satirlari = sar(ders["baslik"], font("bold", 66), G - 2 * KENAR)
        self.kod_ust = 300 + len(self.baslik_satirlari) * 80 + 40
        self.kod_alt = self.kod_ust + 70 + len(self.kod_satirlari) * self.kod_satir_y + 40

    # ---- ortak parçalar
    def zemin(self) -> tuple[Image.Image, ImageDraw.ImageDraw]:
        img = Image.new("RGB", (G, Y), ARKA)
        c = ImageDraw.Draw(img)
        # üst marka satırı
        yazi(c, (KENAR, 70), "BİR DAKİKADA PYTHON", font("bold", 34), VURGU)
        rozet = f"#{self.ders['no']:02d}"
        f = font("bold", 34)
        w = f.getlength(rozet)
        c.rounded_rectangle((G - KENAR - w - 36, 60, G - KENAR, 118), 29, fill=VURGU)
        yazi(c, (G - KENAR - w - 18, 68), rozet, f, ARKA)
        yazi(c, (0, Y - 110), SITE, font("normal", 32), SOLUK, ortala=True)
        return img, c

    def baslik(self, c):
        for i, s in enumerate(self.baslik_satirlari):
            yazi(c, (KENAR, 280 + i * 80), s, font("bold", 66), METIN)

    def kod_penceresi(self, c, gorunur: int, son_kismi: int, vurgu: tuple[int, int] | None, imlec: bool):
        """gorunur: tamamen görünen satır sayısı; son_kismi: sonraki satırın kaç karakteri yazıldı."""
        x0, x1 = KENAR, G - KENAR
        y0, y1 = self.kod_ust, self.kod_alt
        c.rounded_rectangle((x0, y0, x1, y1), 24, fill=KOD_ARKA, outline=KENARLIK, width=2)
        for i, r in enumerate([(255, 95, 86), (255, 189, 46), (39, 201, 63)]):
            c.ellipse((x0 + 28 + i * 34, y0 + 24, x0 + 50 + i * 34, y0 + 46), fill=r)
        yazi(c, (x0 + 150, y0 + 17), "ornek.py", font("normal", 30), SOLUK)
        ust = y0 + 80
        if vurgu:
            a, b = vurgu
            c.rectangle((x0 + 2, ust + (a - 1) * self.kod_satir_y - 6,
                         x1 - 2, ust + b * self.kod_satir_y - 6), fill=(48, 38, 30))
            c.rectangle((x0 + 2, ust + (a - 1) * self.kod_satir_y - 6,
                         x0 + 8, ust + b * self.kod_satir_y - 6), fill=VURGU)
        sx = x0 + 36
        imlec_xy = None
        for i, parcalar in enumerate(self.renkli):
            if i > gorunur:
                break
            y = ust + i * self.kod_satir_y
            yazi(c, (sx, y), f"{i + 1:>2}", self.kod_font, (75, 81, 92))
            x = sx + self.char_w * 4
            kalan = None if i < gorunur else son_kismi
            for metin, renk in parcalar:
                if kalan is not None:
                    if kalan <= 0:
                        break
                    metin = metin[:kalan]
                    kalan -= len(metin)
                c.text((x, y), metin, font=self.kod_font, fill=renk)
                x += self.kod_font.getlength(metin)
            imlec_xy = (x, y)
            if i == gorunur:
                break
        if imlec and imlec_xy:
            x, y = imlec_xy
            c.rectangle((x + 2, y + 2, x + 6, y + self.kod_satir_y - 14), fill=VURGU)

    def altyazi(self, c, metin: str, y: int):
        f = font("semi", 50)
        satirlar = sar(metin, f, G - 2 * KENAR - 80)
        h = len(satirlar) * 66 + 56
        c.rounded_rectangle((KENAR, y, G - KENAR, y + h), 24, fill=YUZEY)
        c.rectangle((KENAR, y + 18, KENAR + 8, y + h - 18), fill=VURGU)
        for i, s in enumerate(satirlar):
            yazi(c, (KENAR + 44, y + 26 + i * 66), s, f, METIN)
        return y + h

    def cikti_paneli(self, c, n: int, y: int):
        f = font("mono", 36)
        satirlar: list[str] = []
        for s in self.cikti[:n]:
            satirlar += sar(s, f, G - 2 * KENAR - 72) if s else [""]
        h = 90 + max(1, len(satirlar)) * 52 + 24
        c.rounded_rectangle((KENAR, y, G - KENAR, y + h), 24, fill=(12, 14, 17), outline=TURKUAZ, width=2)
        yazi(c, (KENAR + 36, y + 22), "▶ ÇIKTI", font("bold", 32), TURKUAZ)
        for i, s in enumerate(satirlar):
            yazi(c, (KENAR + 36, y + 86 + i * 52), s, f, METIN)

    # ---- sahneler
    def giris(self, t: float) -> Image.Image:
        img, c = self.zemin()
        f = font("bold", 220)
        yazi(c, (0, 520), f"#{self.ders['no']:02d}", f, VURGU, ortala=True)
        ft = font("bold", 76)
        satirlar = sar(self.ders["baslik"], ft, G - 2 * KENAR)
        y = 820
        for s in satirlar:
            yazi(c, (0, y), s, ft, METIN, ortala=True)
            y += 96
        if t > 0.8:
            fk = font("normal", 48)
            y += 60
            for s in sar(self.ders["kanca"], fk, G - 2 * KENAR - 40):
                yazi(c, (0, y), s, fk, SOLUK, ortala=True)
                y += 66
        return img

    def adim(self, sahne: Sahne, t: float) -> Image.Image:
        img, c = self.zemin()
        self.baslik(c)
        adim = self.ders["adimlar"][sahne.adim]
        bas, son = adim["satir"]
        # bu adımın satırlarındaki karakterlerin ne kadarı yazıldı
        hedef = self.kod_satirlari[bas - 1:son]
        toplam = sum(len(s) + 1 for s in hedef)
        yazilan = int(toplam * min(1.0, t / sahne.yazim)) if sahne.yazim > 0 else toplam
        gorunur, kismi = bas - 1, 0
        kalan = yazilan
        for s in hedef:
            if kalan > len(s):
                kalan -= len(s) + 1
                gorunur += 1
            else:
                kismi = kalan
                break
        else:
            gorunur, kismi = son - 1, len(self.kod_satirlari[son - 1])
        yaziyor = t < sahne.yazim
        imlec = yaziyor or int(t * 2.5) % 2 == 0
        self.kod_penceresi(c, gorunur, kismi, (bas, son), imlec)
        self.altyazi(c, adim["not"], self.kod_alt + 50)
        return img

    def cikti_sahnesi(self, t: float) -> Image.Image:
        img, c = self.zemin()
        self.baslik(c)
        self.kod_penceresi(c, len(self.kod_satirlari) - 1, len(self.kod_satirlari[-1]), None, False)
        n = max(0, min(len(self.cikti), int((t - 1.0) / 0.35) + 1)) if t >= 1.0 else 0
        y = self.altyazi(c, "Çalıştıralım!", self.kod_alt + 50)
        self.cikti_paneli(c, n, y + 30)
        return img

    def ipucu(self, t: float) -> Image.Image:
        img, c = self.zemin()
        self.baslik(c)
        self.kod_penceresi(c, len(self.kod_satirlari) - 1, len(self.kod_satirlari[-1]), None, False)
        y = self.kod_alt + 50
        f = font("semi", 44)
        satirlar = sar(self.ders["ipucu"], f, G - 2 * KENAR - 80)
        h = 110 + len(satirlar) * 60 + 30
        c.rounded_rectangle((KENAR, y, G - KENAR, y + h), 24, fill=(46, 36, 22), outline=VURGU, width=3)
        yazi(c, (KENAR + 40, y + 30), "★ İPUCU", font("bold", 38), VURGU)
        for i, s in enumerate(satirlar):
            yazi(c, (KENAR + 40, y + 100 + i * 60), s, f, METIN)
        return img

    def soru(self, t: float) -> Image.Image:
        img, c = self.zemin()
        soru = self.ders["soru"]
        yazi(c, (0, 330), "SENCE?", font("bold", 120), VURGU, ortala=True)
        yazi(c, (0, 490), soru["metin"], font("semi", 56), METIN, ortala=True)
        fk = font("mono", 38)
        satirlar: list[str] = []
        for s in soru["kod"].split("\n"):
            satirlar += sar(s, fk, G - 2 * KENAR - 80)
        y = 600
        h = 50 + len(satirlar) * 56
        c.rounded_rectangle((KENAR, y, G - KENAR, y + h), 24, fill=KOD_ARKA, outline=KENARLIK, width=2)
        for i, s in enumerate(satirlar):
            yazi(c, (KENAR + 40, y + 26 + i * 56), s, fk, KOD_METIN)
        y += h + 50
        fs = font("mono", 40)
        for i, secenek in enumerate(soru["secenekler"]):
            harf = "ABCD"[i]
            ss = sar(secenek, fs, G - 2 * KENAR - 150)
            kh = 40 + len(ss) * 54
            c.rounded_rectangle((KENAR, y, G - KENAR, y + kh), 20, fill=YUZEY, outline=KENARLIK, width=2)
            yazi(c, (KENAR + 36, y + 20), harf, font("bold", 42), VURGU)
            for j, s in enumerate(ss):
                yazi(c, (KENAR + 110, y + 22 + j * 54), s, fs, METIN)
            y += kh + 22
        yazi(c, (0, y + 40), "Cevabını yorumlara yaz, doğrusu sitede!", font("normal", 42), SOLUK, ortala=True)
        return img

    def kapanis(self, t: float) -> Image.Image:
        img, c = self.zemin()
        yazi(c, (0, 640), "Bir dakika doldu!", font("bold", 84), METIN, ortala=True)
        yazi(c, (0, 770), "Kodu tarayıcıda çalıştır:", font("normal", 48), SOLUK, ortala=True)
        yazi(c, (0, 840), SITE, font("bold", 52), TURKUAZ, ortala=True)
        if self.sonraki:
            yazi(c, (0, 1060), f"SIRADAKİ  #{self.sonraki['no']:02d}", font("bold", 40), VURGU, ortala=True)
            y = 1120
            for s in sar(self.sonraki["baslik"], font("semi", 54), G - 2 * KENAR):
                yazi(c, (0, y), s, font("semi", 54), METIN, ortala=True)
                y += 70
        yazi(c, (0, 1450), "Takip et, kaçırma.", font("semi", 48), SOLUK, ortala=True)
        return img

    def kare(self, sahne: Sahne, t: float) -> Image.Image:
        return {
            "giris": lambda: self.giris(t),
            "adim": lambda: self.adim(sahne, t),
            "cikti": lambda: self.cikti_sahnesi(t),
            "ipucu": lambda: self.ipucu(t),
            "soru": lambda: self.soru(t),
            "kapanis": lambda: self.kapanis(t),
        }[sahne.tur]()


# ---------------------------------------------------------------- video
def ders_yukle(klasor: Path) -> tuple[dict, str, list[str]]:
    ders = json.loads((klasor / "ders.json").read_text(encoding="utf-8"))
    kod = (klasor / "ornek.py").read_text(encoding="utf-8")
    calisma = subprocess.run([sys.executable, "-I", "ornek.py"], cwd=klasor, capture_output=True,
                             text=True, encoding="utf-8", timeout=20)
    if calisma.returncode != 0:
        sys.exit(f"{klasor.name}: örnek kod hata verdi:\n{calisma.stderr}")
    beklenen = (klasor / "cikti.txt").read_text(encoding="utf-8")
    if calisma.stdout != beklenen:
        sys.exit(f"{klasor.name}: çıktı cikti.txt ile uyuşmuyor. Önce testleri çalıştır.")
    return ders, kod, calisma.stdout.rstrip("\n").split("\n")


def video_yap(klasor: Path, sonraki: dict | None) -> Path:
    ders, kod, cikti = ders_yukle(klasor)
    cizer = Cizer(klasor, ders, kod, cikti, sonraki)
    sahneler = cizelge(ders, cizer.kod_satirlari, cikti)
    toplam_kare = int(sum(s.sure for s in sahneler) * FPS)
    CIKIS.mkdir(parents=True, exist_ok=True)
    hedef = CIKIS / f"{klasor.name}.mp4"
    ffmpeg = subprocess.Popen([
        "ffmpeg", "-y", "-loglevel", "error",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{G}x{Y}", "-r", str(FPS), "-i", "-",
        "-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=44100",
        "-shortest", "-c:v", "libx264", "-preset", "medium", "-crf", "24", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "64k", "-movflags", "+faststart", str(hedef),
    ], stdin=subprocess.PIPE)
    onbellek: dict = {}
    kare_no = 0
    baslangic = 0.0
    for sahne in sahneler:
        son_kare = int((baslangic + sahne.sure) * FPS)
        while kare_no < son_kare:
            t = kare_no / FPS - baslangic
            # aynı görünen kareleri bir kez çiz: zamanı 1/30 s'lik dilime yuvarla
            anahtar = (id(sahne), round(t * FPS) if sahne.tur == "adim" and t < sahne.yazim
                       else int(t * 10))
            if anahtar not in onbellek:
                onbellek.clear()
                onbellek[anahtar] = cizer.kare(sahne, t)
            img = onbellek[anahtar].copy()
            # ilerleme çubuğu
            ImageDraw.Draw(img).rectangle((0, 0, int(G * kare_no / toplam_kare), 10), fill=VURGU)
            ffmpeg.stdin.write(img.tobytes())
            kare_no += 1
        if sahne.tur == "giris":
            cizer.kare(sahne, 2.0).save(CIKIS / f"{klasor.name}.jpg", quality=88)
        baslangic += sahne.sure
    ffmpeg.stdin.close()
    if ffmpeg.wait() != 0:
        sys.exit("ffmpeg başarısız oldu.")
    paylasim_yaz(klasor, ders)
    print(f"✓ {hedef.relative_to(KOK.parent)}  ({kare_no / FPS:.1f} sn, {hedef.stat().st_size / 1e6:.1f} MB)")
    return hedef


def paylasim_yaz(klasor: Path, ders: dict) -> None:
    """Instagram / YouTube Shorts / TikTok için hazır açıklama metni."""
    etiketler = " ".join("#" + e.replace(" ", "") for e in ders["etiketler"])
    metin = (
        f"Bir Dakikada Python #{ders['no']:02d}: {ders['baslik']}\n\n"
        f"{ders['kanca']}\n{ders['ozet']}\n\n"
        f"Soru: {ders['soru']['metin']}\n{ders['soru']['kod']}\n"
        + "\n".join(f"{'ABCD'[i]}) {s}" for i, s in enumerate(ders['soru']['secenekler']))
        + f"\nCevabını yorumlara yaz!\n\n"
        f"Kodu tarayıcında çalıştır: https://{SITE}/{klasor.name}\n\n"
        f"#python #yazılım #kodlama #birdakikadapython {etiketler}\n"
    )
    hedef = KOK / "paylasim" / f"{klasor.name}.txt"
    hedef.parent.mkdir(exist_ok=True)
    hedef.write_text(metin, encoding="utf-8")


def main():
    klasorler = sorted(p for p in DERSLER.iterdir() if p.is_dir())
    secim = sys.argv[1:]
    for i, klasor in enumerate(klasorler):
        if secim and not any(klasor.name.startswith(s) for s in secim):
            continue
        sonraki = None
        if i + 1 < len(klasorler):
            sonraki = json.loads((klasorler[i + 1] / "ders.json").read_text(encoding="utf-8"))
        video_yap(klasor, sonraki)


if __name__ == "__main__":
    main()
