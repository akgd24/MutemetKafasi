"""Türkçe seslendirme: Piper (VITS) Türkçe ses modelleri + WORLD vokoderle karakter sesleri.

Modeller: tr_TR-dfki-medium, tr_TR-fahrettin-medium, tr_TR-fettah-medium
(github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models). Her karakter için bir temel
ses seçilir; perde (F0) ve formant hafifçe değiştirilerek anne, çocuk ve hayvan sesleri elde edilir.
"""
import hashlib
import os
import re

import numpy as np
import soundfile as sf

MODEL_DIR = os.environ.get("TTS_MODEL_DIR", "/opt/tts")
CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "build", "tts_cache")
SR = 44100

# perde çarpanı, formant çarpanı, konuşma yavaşlığı (length_scale), tonlama abartısı
# temel ses, perde çarpanı, formant çarpanı, konuşma yavaşlığı (length_scale), tonlama abartısı
VOICES = {
    "baba": ("fahrettin", 1.0, 1.0, 0.95, 1.15),
    "anne": ("dfki", 1.55, 1.1, 0.95, 1.2),
    "bulut": ("dfki", 1.75, 1.14, 0.9, 1.25),
    "zipzip": ("fettah", 1.35, 1.12, 0.85, 1.3),
    "pofuduk": ("fettah", 0.92, 1.0, 1.02, 1.15),
}
CHORUS = {"hep": ["bulut", "zipzip", "pofuduk"],
          "herkes": ["anne", "baba", "bulut", "zipzip", "pofuduk"]}

_synth = None


def tr_lower(s):
    s = s.replace("I", "ı").replace("İ", "i").replace("Â", "a").replace("â", "a")
    s = s.lower()
    s = s.replace("î", "i").replace("û", "u")
    s = re.sub(r"[\"“”…]", "", s)
    s = s.replace("’", "'")
    s = re.sub(r"[^abcdefghijklmnoprstuvyzçöüğış!'(),\-.:;? ]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


_voices = {}


def _base_tts(text, base, length_scale):
    from piper import PiperVoice, SynthesisConfig
    if base not in _voices:
        d = os.path.join(MODEL_DIR, f"vits-piper-tr_TR-{base}-medium")
        _voices[base] = PiperVoice.load(f"{d}/tr_TR-{base}-medium.onnx", config_path=f"{d}/tr_TR-{base}-medium.onnx.json")
    v = _voices[base]
    chunks = list(v.synthesize(text, SynthesisConfig(length_scale=length_scale, noise_scale=0.6, noise_w_scale=0.8)))
    x = np.concatenate([c.audio_float_array for c in chunks]).astype(np.float64)
    return x, chunks[0].sample_rate


def _voice(x, sr, pitch, formant, expr):
    import pyworld as pw
    f0, tt = pw.harvest(x, sr, f0_floor=60, f0_ceil=400, frame_period=5)
    sp = pw.cheaptrick(x, f0, tt, sr)
    ap = pw.d4c(x, f0, tt, sr)
    voiced = f0 > 0
    if voiced.any() and (pitch != 1.0 or expr != 1.0):
        m = np.exp(np.log(f0[voiced]).mean())
        f0n = f0.copy()
        f0n[voiced] = m * pitch * (f0[voiced] / m) ** expr
    else:
        f0n = f0
    n = sp.shape[1]
    idx = np.arange(n) / formant
    base = np.arange(n)
    sp2 = np.empty_like(sp)
    for i in range(sp.shape[0]):
        sp2[i] = np.interp(idx, base, sp[i])
    y = pw.synthesize(f0n, sp2, ap, sr, 5)
    return y


def _resample(x, sr_in, sr_out):
    if sr_in == sr_out:
        return x
    n = int(round(len(x) * sr_out / sr_in))
    return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x)


def _trim(x, thr=0.02):
    a = np.abs(x)
    idx = np.where(a > thr * a.max())[0]
    if len(idx) == 0:
        return x
    s = max(0, idx[0] - int(0.03 * SR))
    e = min(len(x), idx[-1] + int(0.08 * SR))
    return x[s:e]


def key(speaker, text):
    return hashlib.md5(f"v6|{speaker}|{text}".encode()).hexdigest()[:16]


def path_for(speaker, text):
    return os.path.join(CACHE, f"{speaker}_{key(speaker, text)}.wav")


def synth_single(speaker, text):
    p = path_for(speaker, text)
    if os.path.exists(p):
        return p
    os.makedirs(CACHE, exist_ok=True)
    base, pitch, formant, ls, expr = VOICES[speaker]
    t = text.strip()
    if not t.endswith(("!", ".", "?")):
        t += "."
    x, sr = _base_tts(t, base, ls)
    y = _voice(x, sr, pitch, formant, expr) if (pitch != 1.0 or formant != 1.0) else x
    y = _resample(y, sr, SR)
    # yumuşak alçak geçiren + normalize
    y = _trim(y)
    # tüm karakterler aynı ses yüksekliğinde: RMS'e göre normalize (+ tepe sınırlama)
    act = y[np.abs(y) > 0.02 * np.abs(y).max()]
    rms = np.sqrt((act ** 2).mean()) + 1e-9
    y = y * (0.12 / rms)
    y = np.tanh(y / 0.9) * 0.9
    fade = int(0.01 * SR)
    y[:fade] *= np.linspace(0, 1, fade)
    y[-fade:] *= np.linspace(1, 0, fade)
    sf.write(p + ".tmp.wav", y.astype(np.float32), SR)
    os.replace(p + ".tmp.wav", p)
    return p


def synth(speaker, text):
    """Ses dosyasının yolunu döndürür (gerekirse üretir)."""
    if speaker in CHORUS:
        p = path_for(speaker, text)
        if os.path.exists(p):
            return p
        parts = []
        for i, sp in enumerate(CHORUS[speaker]):
            y, _ = sf.read(synth_single(sp, text))
            parts.append(np.concatenate([np.zeros(int(SR * 0.018 * i)), y]))
        n = max(len(y) for y in parts)
        mix = np.zeros(n)
        for y in parts:
            mix[:len(y)] += y
        mix = mix / (np.abs(mix).max() + 1e-9) * 0.85
        sf.write(p, mix.astype(np.float32), SR)
        return p
    return synth_single(speaker, text)


def needed(lines):
    """(konuşmacı, metin) çiftleri için hangi tekil seslerin üretilmesi gerektiğini döndürür."""
    out = set()
    for sp, tx in lines:
        for s in CHORUS.get(sp, [sp]):
            out.add((s, tx))
    return sorted(out)


def _worker(items):
    for sp, tx in items:
        synth_single(sp, tx)
    return len(items)


def synth_all(lines, procs=4):
    items = [it for it in needed(lines) if not os.path.exists(path_for(*it))]
    if items:
        from multiprocessing import Pool
        chunks = [items[i::procs] for i in range(procs)]
        with Pool(procs) as pool:
            pool.map(_worker, chunks)
    for sp, tx in lines:
        synth(sp, tx)
