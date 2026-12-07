# Chatterbox (multilingual, MIT) toplu seslendirme + kalite seçimi.
# uret-v2.mjs çağırır (TTS_MOTOR=chatterbox). Elle kullanım:
#   <venv>/bin/python chatterbox_toplu.py liste.json '{"exaggeration":1.1,"cfg_weight":0.3,"temperature":0.8}' <ham_dizin>
# liste.json: [{"metin": "...", "cikti": "/yol/x.wav", "hece": 14}, ...]
#
# Model bir kez yüklenir, tüm vuruşlar tek süreçte üretilir. Her (metin, ayar, seed) ham üretimi <ham_dizin>'de
# önbelleğe alınır: seçim kuralları değişse de model yeniden çalışmaz.
#
# Kalite denetimi (Chatterbox bazen kelime atlar, tekrar eder, sona anlamsız ses ya da nefes ekler):
#   - STT: faster-whisper (small, CPU, int8) ile vuruş yazıya dökülür, metinle karşılaştırılır
#     (rakamlar yazıya çevrilir, kesme işareti ve noktalama atılır). Harf benzerliği < 0,90 ya da kelime hatası > %50 ise
#     şüpheli (Whisper'ın Türkçe ek/boşluk hataları yüzünden asıl ölçü harf benzerliğidir).
#   - Konuşma süresi / hece oranı: STT'si temiz adayların medyanına göre %50–%140 (10 heceden kısa metinde %160) dışındaysa şüpheli.
#   - Kuyruk: sonda >= 0,35 sn boşluktan sonra gelen kısa (< 0,5 sn) parça. Seçilen adayda varsa kırpılır.
#   - Chatterbox'ın hizalama denetçisi tekrar (repetition) bildirirse ve STT benzerliği 0,95'in altındaysa şüpheli.
#   Şüpheli vuruş seed 2, 3, 4 ile yeniden üretilir; dört adayın hepsinde STT sorunu varsa seed 5, 6 da denenir.
#   Temiz adaylar arasından, yoksa tüm adaylar arasından en iyi puanlı (STT benzerliği + oran) seçilir.
#   Seçilen adayın baş/son sessizliği kırpılır, 18 ms fade-in/out uygulanır. Ölçümler <cikti>.json'a yazılır.
import os, sys, json, math, logging, hashlib, re, difflib
os.environ.setdefault("TQDM_DISABLE", "1")
import numpy as np, torch, torchaudio as ta

isler = json.load(open(sys.argv[1], encoding="utf-8"))
ayar = json.loads(sys.argv[2]) if len(sys.argv) > 2 else {}
HAM = sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(isler[0]["cikti"]), "cb-ham")
# STT, videoda duyulacak hız üzerinde yapılır (motor vuruşu atempo ile hızlandırır; hızlanınca bozulan aday elenir)
HIZ = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
os.makedirs(HAM, exist_ok=True)
EX, CFG, TEMP = ayar.get("exaggeration", 1.1), ayar.get("cfg_weight", 0.3), ayar.get("temperature", 0.8)
SEEDLER = [1, 2, 3, 4]
SR = 24000
PEN = int(SR * 0.01)


class Topla(logging.Handler):
    def __init__(self):
        super().__init__(); self.kayit = []
    def emit(self, r):
        self.kayit.append(r.getMessage())


toplayici = Topla()
logging.getLogger("chatterbox").addHandler(toplayici)
logging.getLogger("chatterbox").setLevel(logging.WARNING)

_tts = None
def tts():
    global _tts, SR
    if _tts is None:
        from chatterbox.mtl_tts import ChatterboxMultilingualTTS
        _tts = ChatterboxMultilingualTTS.from_pretrained(device="cpu"); SR = _tts.sr
    return _tts

_stt = None
def stt():
    global _stt
    if _stt is None:
        try:
            from faster_whisper import WhisperModel
            _stt = WhisperModel("small", device="cpu", compute_type="int8")
        except Exception as e:  # STT yoksa yalnızca oran denetimi
            print("STT yok, yalnızca oran denetimi:", e, flush=True); _stt = False
    return _stt


def ham(metin, seed):
    """Ham üretim (önbellekli): (ses, uyarılar)"""
    h = hashlib.sha1(f"{EX}|{CFG}|{TEMP}|{seed}|{metin}".encode()).hexdigest()[:14]
    wav, meta = os.path.join(HAM, h + ".wav"), os.path.join(HAM, h + ".json")
    if os.path.exists(wav) and os.path.exists(meta):
        x, sr = ta.load(wav)
        return x[0].numpy(), json.load(open(meta))["uyari"]
    m = tts()
    toplayici.kayit = []
    torch.manual_seed(seed)
    w = m.generate(metin, language_id="tr", exaggeration=EX, cfg_weight=CFG, temperature=TEMP)
    x = w.squeeze(0).cpu().numpy().astype(np.float32)
    uyari = [k for k in toplayici.kayit if "forcing EOS" in k or "repetition" in k]
    ta.save(wav, torch.from_numpy(x).unsqueeze(0), SR)
    json.dump({"metin": metin, "seed": seed, "uyari": uyari}, open(meta, "w", encoding="utf-8"), ensure_ascii=False)
    return x, uyari


def olc(x, hece):
    n = len(x) // PEN
    rms = np.sqrt((x[: n * PEN].reshape(n, PEN) ** 2).mean(axis=1) + 1e-12)
    esik = rms.max() * 10 ** (-38 / 20)
    aktif = np.where(rms > esik)[0]
    if len(aktif) == 0:
        return {"bas": 0, "son": len(x), "konusma": 0.0, "oran": 0.0, "kuyruk": False}
    parcalar, bas, onceki = [], aktif[0], aktif[0]
    for i in aktif[1:]:
        if i - onceki > 25:
            parcalar.append((bas, onceki)); bas = i
        onceki = i
    parcalar.append((bas, onceki))
    kuyruk = len(parcalar) >= 2 and (parcalar[-1][1] - parcalar[-1][0]) < 50 and (parcalar[-1][0] - parcalar[-2][1]) >= 35
    son_kare = parcalar[-2][1] if kuyruk else parcalar[-1][1]
    b = max(0, parcalar[0][0] - 2) * PEN
    s = min(len(x), (son_kare + 5) * PEN)
    konusma = (s - b) / SR
    return {"bas": int(b), "son": int(s), "konusma": round(konusma, 3), "oran": round(konusma / max(1, hece), 4), "kuyruk": bool(kuyruk)}


# ---- metin normalleştirme (STT karşılaştırması) ----
BIR = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"]
ON = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"]
def yuzluk(n):
    y, o, b = n // 100, (n % 100) // 10, n % 10
    return " ".join(p for p in [((BIR[y] + " ") if y > 1 else "") + "yüz" if y else "", ON[o], BIR[b]] if p)
def sayi(n):
    n = int(n)
    if n == 0: return "sıfır"
    b, k = n // 1000, n % 1000
    return " ".join(p for p in [((yuzluk(b) + " ") if b > 1 else "") + "bin" if b else "", yuzluk(k)] if p)
def ondalik(d):
    return " ".join("sıfır" if c == "0" else BIR[int(c)] for c in d) if d.startswith("0") else sayi(d)
def norm(s):
    s = s.replace("İ", "i").replace("I", "ı").lower()
    s = re.sub(r"['’`]", "", s).replace("%", " yüzde ")
    s = re.sub(r"(\d+)[,.](\d+)", lambda m: f"{sayi(m.group(1))} virgül {ondalik(m.group(2))}", s)
    s = re.sub(r"\d+", lambda m: sayi(m.group(0)), s)
    s = re.sub(r"[^\wçğıöşü ]+", " ", s)
    return " ".join(s.split())
def wer(a, b):
    a, b = a.split(), b.split()
    d = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        p, d[0] = d[0], i
        for j in range(1, len(b) + 1):
            p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] != b[j - 1]))
    return d[len(b)] / max(1, len(a))


def dinle(x, metin):
    m = stt()
    if not m:
        return None
    y = ta.functional.resample(torch.from_numpy(x), SR, 16000).numpy().astype(np.float32)
    if abs(HIZ - 1) > 1e-3:
        import subprocess
        r = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", "16000", "-ac", "1", "-i", "-", "-af", f"atempo={HIZ}", "-f", "f32le", "-"],
                           input=y.tobytes(), capture_output=True)
        if r.returncode == 0 and r.stdout: y = np.frombuffer(r.stdout, np.float32).copy()
    seg, _ = m.transcribe(y, language="tr", beam_size=5, vad_filter=False, condition_on_previous_text=False)
    yazi = " ".join(s.text for s in seg).strip()
    a, b = norm(metin), norm(yazi)
    return {"yazi": yazi, "benzerlik": round(difflib.SequenceMatcher(None, a.replace(" ", ""), b.replace(" ", "")).ratio(), 3), "wer": round(wer(a, b), 3)}


HECE = {}


def aday(it, seed, metin=None):
    metin = metin or it["metin"]
    x, uyari = ham(metin, seed)
    o = olc(x, it["hece"])
    tekrar = any("alignment_repetition=tensor(True)" in k or "token_repetition=True" in k for k in uyari)
    # STT, kuyruk kırpılmış hal üzerinde (seçilirse yayınlanacak olan bu)
    st = dinle(x[o["bas"]: o["son"]], it["metin"])
    a = {"seed": seed, "metin": metin, "x": x, "uyari": uyari, "tekrar": tekrar, "stt": st, **o}
    HECE[id(a)] = it["hece"]
    return a


adaylar = [[aday(it, 1)] for it in isler]
for i, it in enumerate(isler):
    a = adaylar[i][0]
    print(f"[{i+1}/{len(isler)}] seed1 oran={a['oran']} kuyruk={a['kuyruk']} tekrar={a['tekrar']} stt={a['stt'] and (a['stt']['benzerlik'], a['stt']['wer'], a['stt']['yazi'])}", flush=True)

# Medyan: STT'si temiz (benzerlik >= 0,93), kuyruksuz tüm adaylardan (önbellekteki ek seed'ler de sayılır)
for i, it in enumerate(isler):
    for seed in SEEDLER[1:]:
        h = hashlib.sha1(f"{EX}|{CFG}|{TEMP}|{seed}|{it['metin']}".encode()).hexdigest()[:14]
        if os.path.exists(os.path.join(HAM, h + ".json")): adaylar[i].append(aday(it, seed))
oranlar = [a["oran"] for ad in adaylar for a in ad if not a["kuyruk"] and a["oran"] > 0 and (a["stt"] is None or a["stt"]["benzerlik"] >= 0.93)]
MED = float(np.median(oranlar)) if len(oranlar) >= 5 else 0.25
print(f"medyan oran (sn/hece): {MED:.4f}", flush=True)


def sorunlar(a):
    s = []
    r = a["oran"] / MED
    # Alt sınır gevşek: uzun cümleler doğal olarak daha hızlı okunur (hece başına süre düşer); atlama STT ile yakalanır.
    ust = 1.6 if HECE.get(id(a), 99) < 10 else 1.4
    if not 0.5 <= r <= ust: s.append(f"oran {r:.2f}")
    if a["kuyruk"]: s.append("kuyruk")
    if a["tekrar"] and not (a["stt"] and a["stt"]["benzerlik"] >= 0.95): s.append("tekrar")
    if a["stt"] and (a["stt"]["benzerlik"] < 0.92 or a["stt"]["wer"] > 0.5): s.append(f"stt {a['stt']['benzerlik']}/{a['stt']['wer']}")
    return s


def puan(a):
    # STT ağırlıklı: metne en yakın aday öne geçer; oran yalnızca eşitlikte ayırır
    p = 0.5 * abs(math.log(max(a["oran"], 1e-3) / MED)) + (0.3 if a["kuyruk"] else 0) + (0.6 if a["tekrar"] else 0)
    if a["stt"]: p += 6 * (1 - a["stt"]["benzerlik"]) + 0.3 * a["stt"]["wer"]
    return p


# Seçim kapısı: aday üret, STT ile metne en yakın olanı seç. Sayı/"virgül"/"sıfır" geçen vuruşlarda 10 adaya kadar,
# diğerlerinde 4 adaya kadar denenir. Vuruşta "alternatif" metinler varsa (aynı anlam ve rakam, Chatterbox'ın daha iyi
# okuduğu yazım; ör. "dokuz, virgül, kırk dokuz") seed'lerle dönüşümlü denenir. STT her zaman asıl metinle karşılaştırılır
# (noktalama atıldığı için yazım farkı ceza almaz). Çok iyi aday (sorunsuz ve STT benzerliği >= 0,95) bulununca durulur.
def cok_iyi(a):
    return not sorunlar(a) and (a["stt"] is None or a["stt"]["benzerlik"] >= 0.95)

for i, it in enumerate(isler):
    sayili = bool(re.search(r"virgül|sıfır", it["metin"]))
    limit = 10 if sayili else 4
    metinler = [it["metin"]] + list(it.get("alternatif") or [])
    sira = [(m, sd) for sd in range(1, 11) for m in metinler]
    # önbellekte hazır olan adaylar (ucuz: yalnızca STT)
    for m, sd in sira[: limit * 2]:
        if any(a["seed"] == sd and a["metin"] == m for a in adaylar[i]): continue
        h = hashlib.sha1(f"{EX}|{CFG}|{TEMP}|{sd}|{m}".encode()).hexdigest()[:14]
        if os.path.exists(os.path.join(HAM, h + ".json")): adaylar[i].append(aday(it, sd, m))
    for m, sd in sira:
        if any(cok_iyi(a) for a in adaylar[i]) or len(adaylar[i]) >= limit: break
        if any(a["seed"] == sd and a["metin"] == m for a in adaylar[i]): continue
        a = aday(it, sd, m); adaylar[i].append(a)
        print(f"[{i+1}] yeniden seed{sd} '{m[:30]}': {sorunlar(a) or 'temiz'} oran={a['oran']} stt={a['stt'] and (a['stt']['benzerlik'], a['stt']['yazi'])}", flush=True)

F = int(SR * 0.018)
for i, it in enumerate(isler):
    temizler = [a for a in adaylar[i] if not sorunlar(a)]
    sec = min(temizler or adaylar[i], key=puan)
    y = sec["x"][sec["bas"]: sec["son"]].copy()
    if len(y) > 2 * F:
        y[:F] *= np.linspace(0, 1, F, dtype=np.float32); y[-F:] *= np.linspace(1, 0, F, dtype=np.float32)
    ta.save(it["cikti"], torch.from_numpy(y).unsqueeze(0), SR)
    json.dump({
        "metin": it["metin"], "secilen_metin": sec["metin"], "hece": it["hece"], "secilen_seed": sec["seed"], "temiz": bool(temizler), "sorun": sorunlar(sec),
        "oran": sec["oran"], "medyan": round(MED, 4), "oran_medyana": round(sec["oran"] / MED, 3), "konusma_sn": sec["konusma"],
        "kuyruk_kirpildi": sec["kuyruk"], "ham_sn": round(len(sec["x"]) / SR, 3), "stt": sec["stt"],
        "denemeler": [{"seed": a["seed"], "metin": a["metin"], "oran": a["oran"], "kuyruk": a["kuyruk"], "tekrar": a["tekrar"], "stt": a["stt"], "sorun": sorunlar(a)} for a in adaylar[i]],
    }, open(it["cikti"] + ".json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("bitti", flush=True)
