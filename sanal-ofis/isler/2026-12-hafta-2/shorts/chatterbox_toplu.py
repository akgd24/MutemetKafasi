# Chatterbox (multilingual, MIT) toplu seslendirme: model bir kez yüklenir, tüm vuruşlar tek süreçte üretilir.
# uret-v2.mjs çağırır (TTS_MOTOR=chatterbox). Elle kullanım:
#   <venv>/bin/python chatterbox_toplu.py liste.json '{"exaggeration":1.1,"cfg_weight":0.3,"temperature":0.8}'
# liste.json: [{"metin": "...", "cikti": "/yol/x.wav", "hece": 14}, ...]
#
# Kalite denetimi (Chatterbox bazen kelime atlar, tekrar eder ya da sona anlamsız ses ekler):
#   - Konuşma süresi / hece oranı, partinin medyanına göre %72–%130 dışındaysa aykırı sayılır.
#   - Sonda uzun bir boşluktan (>= 0,45 sn) sonra gelen kısa (< 0,5 sn) parça "kuyruk" sayılır.
#   - Chatterbox'ın kendi hizalama denetçisi tekrar (repetition) bildirirse şüpheli sayılır.
#   Şüpheli vuruş seed 2, 3, 4, 5 ile yeniden üretilir; ilk temiz aday, yoksa medyana en yakın aday seçilir.
#   Seçilen adayın baş/son sessizliği (ve varsa kuyruğu) kırpılır. Ölçümler <cikti>.json'a yazılır.
import os, sys, json, math, logging
os.environ.setdefault("TQDM_DISABLE", "1")
import numpy as np, torch, torchaudio as ta
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

isler = json.load(open(sys.argv[1], encoding="utf-8"))
ayar = json.loads(sys.argv[2]) if len(sys.argv) > 2 else {}
EX, CFG, TEMP = ayar.get("exaggeration", 1.1), ayar.get("cfg_weight", 0.3), ayar.get("temperature", 0.8)
SEEDLER = [1, 2, 3, 4, 5]


class Topla(logging.Handler):
    def __init__(self):
        super().__init__(); self.kayit = []
    def emit(self, r):
        self.kayit.append(r.getMessage())


toplayici = Topla()
logging.getLogger("chatterbox").addHandler(toplayici)
logging.getLogger("chatterbox").setLevel(logging.WARNING)

m = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
SR = m.sr
PEN = int(SR * 0.01)


def olc(x, hece):
    n = len(x) // PEN
    rms = np.sqrt((x[: n * PEN].reshape(n, PEN) ** 2).mean(axis=1) + 1e-12)
    esik = rms.max() * 10 ** (-38 / 20)
    aktif = np.where(rms > esik)[0]
    if len(aktif) == 0:
        return {"bas": 0, "son": len(x), "konusma": 0.0, "oran": 0.0, "kuyruk": False}
    # Parçalar: >= 0,30 sn boşlukla ayrılan konuşma bölümleri
    parcalar, bas, onceki = [], aktif[0], aktif[0]
    for i in aktif[1:]:
        if i - onceki > 30:
            parcalar.append((bas, onceki)); bas = i
        onceki = i
    parcalar.append((bas, onceki))
    kuyruk = len(parcalar) >= 2 and (parcalar[-1][1] - parcalar[-1][0]) < 50 and (parcalar[-1][0] - parcalar[-2][1]) >= 45
    son_kare = parcalar[-2][1] if kuyruk else parcalar[-1][1]
    b = max(0, parcalar[0][0] - 3) * PEN
    s = min(len(x), (son_kare + 6) * PEN)
    konusma = (s - b) / SR
    return {"bas": int(b), "son": int(s), "konusma": round(konusma, 3), "oran": round(konusma / max(1, hece), 4), "kuyruk": bool(kuyruk)}


def uret(metin, seed):
    toplayici.kayit = []
    torch.manual_seed(seed)
    w = m.generate(metin, language_id="tr", exaggeration=EX, cfg_weight=CFG, temperature=TEMP)
    x = w.squeeze(0).cpu().numpy().astype(np.float32)
    uyari = [k for k in toplayici.kayit if "forcing EOS" in k or "repetition" in k]
    tekrar = any("alignment_repetition=tensor(True)" in k or "token_repetition=True" in k for k in uyari)
    return x, uyari, tekrar


# 1. geçiş: hepsi seed 1
adaylar = []
for i, it in enumerate(isler):
    x, uyari, tekrar = uret(it["metin"], 1)
    o = olc(x, it["hece"])
    adaylar.append([{"seed": 1, "x": x, "uyari": uyari, "tekrar": tekrar, **o}])
    print(f"[{i+1}/{len(isler)}] seed1 oran={o['oran']} kuyruk={o['kuyruk']} tekrar={tekrar} {it['metin'][:40]}", flush=True)

oranlar = [a[0]["oran"] for a in adaylar if not a[0]["kuyruk"] and not a[0]["tekrar"] and a[0]["oran"] > 0]
MED = float(np.median(oranlar)) if len(oranlar) >= 5 else 0.27
print(f"medyan oran (sn/hece): {MED:.4f}", flush=True)


def temiz(a):
    r = a["oran"] / MED
    return 0.72 <= r <= 1.30 and not a["kuyruk"] and not a["tekrar"]


def puan(a):
    return abs(math.log(max(a["oran"], 1e-3) / MED)) + (0.5 if a["kuyruk"] else 0) + (0.5 if a["tekrar"] else 0)


# 2. geçiş: şüpheliler başka seed'lerle
for i, it in enumerate(isler):
    for seed in SEEDLER[1:]:
        if any(temiz(a) for a in adaylar[i]):
            break
        x, uyari, tekrar = uret(it["metin"], seed)
        o = olc(x, it["hece"])
        adaylar[i].append({"seed": seed, "x": x, "uyari": uyari, "tekrar": tekrar, **o})
        print(f"[{i+1}] yeniden seed{seed} oran={o['oran']} (medyan oranı {o['oran']/MED:.2f}) kuyruk={o['kuyruk']} tekrar={tekrar}", flush=True)

for i, it in enumerate(isler):
    temizler = [a for a in adaylar[i] if temiz(a)]
    sec = temizler[0] if temizler else min(adaylar[i], key=puan)
    y = sec["x"][sec["bas"]: sec["son"]].copy()
    k = min(len(y), int(SR * 0.03))  # 30 ms yumuşak bitiş
    if k: y[-k:] *= np.linspace(1, 0, k, dtype=np.float32)
    ta.save(it["cikti"], torch.from_numpy(y).unsqueeze(0), SR)
    json.dump({
        "metin": it["metin"], "hece": it["hece"], "secilen_seed": sec["seed"], "temiz": bool(temizler),
        "oran": sec["oran"], "medyan": round(MED, 4), "oran_medyana": round(sec["oran"] / MED, 3), "konusma_sn": sec["konusma"],
        "kuyruk_kirpildi": sec["kuyruk"], "ham_sn": round(len(sec["x"]) / SR, 3),
        "denemeler": [{k2: a[k2] for k2 in ("seed", "oran", "kuyruk", "tekrar", "uyari")} for a in adaylar[i]],
    }, open(it["cikti"] + ".json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("bitti", flush=True)
