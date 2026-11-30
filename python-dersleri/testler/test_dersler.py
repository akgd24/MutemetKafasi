"""Her dersi doğrular: örnek kod hatasız çalışmalı, çıktısı cikti.txt ile
birebir aynı olmalı, ders.json eksiksiz olmalı ve quiz cevabı gerçek çıktıyla tutmalı."""
import json
import subprocess
import sys
from pathlib import Path

import pytest

DERSLER = sorted(p for p in (Path(__file__).parent.parent / "dersler").iterdir() if p.is_dir())
ALANLAR = {"no", "baslik", "kanca", "ozet", "etiketler", "aciklama", "adimlar", "ipucu", "soru"}


def calistir(kod: str, klasor: Path) -> str:
    sonuc = subprocess.run(
        [sys.executable, "-I", "-c", kod], cwd=klasor, capture_output=True,
        text=True, encoding="utf-8", timeout=20,
    )
    assert sonuc.returncode == 0, sonuc.stderr
    return sonuc.stdout


@pytest.fixture(params=DERSLER, ids=lambda p: p.name)
def ders(request):
    klasor = request.param
    return klasor, json.loads((klasor / "ders.json").read_text(encoding="utf-8"))


def test_klasor_adi(ders):
    klasor, veri = ders
    assert klasor.name.startswith(f"{veri['no']:02d}-"), "Klasör adı ders numarasıyla başlamalı"


def test_alanlar(ders):
    _, veri = ders
    eksik = ALANLAR - veri.keys()
    assert not eksik, f"Eksik alanlar: {eksik}"
    assert veri["aciklama"] and veri["adimlar"]


def test_ornek_ciktisi(ders):
    klasor, _ = ders
    kod = (klasor / "ornek.py").read_text(encoding="utf-8")
    beklenen = (klasor / "cikti.txt").read_text(encoding="utf-8")
    assert calistir(kod, klasor) == beklenen


def test_adim_satirlari(ders):
    klasor, veri = ders
    satir_sayisi = len((klasor / "ornek.py").read_text(encoding="utf-8").splitlines())
    onceki_son = 0
    for adim in veri["adimlar"]:
        bas, son = adim["satir"]
        assert onceki_son < bas <= son <= satir_sayisi, f"Geçersiz satır aralığı: {adim}"
        onceki_son = son
        assert len(adim["not"]) <= 70, f"Video altyazısı çok uzun: {adim['not']}"


def test_quiz_cevabi(ders):
    klasor, veri = ders
    soru = veri["soru"]
    assert 0 <= soru["dogru"] < len(soru["secenekler"])
    assert len(set(soru["secenekler"])) == len(soru["secenekler"])
    cikti = calistir(soru["kod"], klasor).strip()
    assert cikti == soru["secenekler"][soru["dogru"]], f"Quiz cevabı yanlış: kod {cikti!r} yazdırıyor"
