"""Özgün müzik ve ses efektleri (numpy ile sentez)."""
import numpy as np

SR = 44100
rng = np.random.default_rng(42)

NOTE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def hz(n):
    """'C5', 'A4' gibi nota isimlerini frekansa çevirir."""
    name, octv = n[:-1], int(n[-1])
    semi = NOTE[name[0]] + (1 if "#" in name else 0) - (1 if "b" in name[1:] else 0)
    midi = 12 * (octv + 1) + semi
    return 440.0 * 2 ** ((midi - 69) / 12)


def env(n, a=0.005, d=0.3, s=0.0, r=0.05):
    t = np.arange(n) / SR
    e = np.minimum(t / max(a, 1e-4), 1.0)
    e *= s + (1 - s) * np.exp(-np.maximum(t - a, 0) / max(d, 1e-4))
    rel = int(r * SR)
    if rel and n > rel:
        e[-rel:] *= np.linspace(1, 0, rel)
    return e


def marimba(f, dur, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) * env(n, 0.002, 0.35)
    y += 0.35 * np.sin(2 * np.pi * f * 4 * t) * env(n, 0.001, 0.05)
    y += 0.12 * np.sin(2 * np.pi * f * 10 * t) * env(n, 0.001, 0.015)
    return y * vel


def bell(f, dur, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) * env(n, 0.002, 0.9)
    y += 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * env(n, 0.001, 0.3)
    y += 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * env(n, 0.001, 0.12)
    return y * vel


def pluck(f, dur, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for k, a in ((1, 1), (2, 0.5), (3, 0.25), (4, 0.12)):
        y += a * np.sin(2 * np.pi * f * k * t) * env(n, 0.003, 0.25 / k)
    return y * vel * 0.6


def bass(f, dur, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)
    return y * env(n, 0.01, 0.4, 0.5, 0.05) * vel


def pad(freqs, dur, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for f in freqs:
        for det in (0.997, 1.003):
            y += np.sin(2 * np.pi * f * det * t + rng.random() * 6)
    e = np.minimum(t / 0.3, 1) * np.minimum((dur - t) / 0.3, 1)
    return y * e * vel / (2 * len(freqs))


def kick(vel=1.0):
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    f = 50 + 90 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14) * vel


def snare(vel=1.0):
    n = int(0.18 * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    noise = np.diff(np.concatenate([[0], noise]))
    return (0.6 * noise * np.exp(-t * 25) + 0.4 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30)) * vel * 0.6


def hat(vel=1.0):
    n = int(0.05 * SR)
    t = np.arange(n) / SR
    noise = np.diff(np.concatenate([[0], rng.standard_normal(n)]))
    return noise * np.exp(-t * 90) * vel * 0.25


def shaker(vel=1.0):
    n = int(0.08 * SR)
    t = np.arange(n) / SR
    noise = np.diff(np.concatenate([[0], rng.standard_normal(n)]))
    e = np.sin(np.pi * t / 0.08)
    return noise * e * vel * 0.12


def add(buf, y, at):
    i = int(at * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(y))
    buf[i:j] += y[: j - i]


# ------------------------------------------------------------------ parçalar
# Akor: (kök, üçlü notalar)
PROGS = {
    "C": [("C3", ["C4", "E4", "G4"]), ("G2", ["B3", "D4", "G4"]), ("A2", ["A3", "C4", "E4"]), ("F2", ["A3", "C4", "F4"])],
    "F": [("F2", ["A3", "C4", "F4"]), ("C3", ["C4", "E4", "G4"]), ("D3", ["D4", "F4", "A4"]), ("Bb2", ["Bb3", "D4", "F4"])],
    "G": [("G2", ["B3", "D4", "G4"]), ("E3", ["E4", "G4", "B4"]), ("C3", ["C4", "E4", "G4"]), ("D3", ["D4", "F#4", "A4"])],
    "Cb": [("C3", ["C4", "E4", "G4"]), ("F2", ["A3", "C4", "F4"]), ("G2", ["B3", "D4", "G4"]), ("C3", ["C4", "E4", "G4"])],
}

# Melodiler: (nota, vuruş) -- her biri 4 ölçü = 16 vuruş
MELODIES = {
    "theme": [("E5", 1), ("G5", 1), ("C6", 1), ("G5", 1), ("D5", 1), ("G5", 1), ("B5", 2),
              ("C5", 1), ("E5", 1), ("A5", 1), ("E5", 1), ("F5", 1), ("A5", 1), ("C6", 1), ("A5", 1)],
    "theme2": [("G5", 0.5), ("G5", 0.5), ("E5", 1), ("C5", 1), ("E5", 1), ("D5", 1), ("B4", 1), ("D5", 2),
               ("E5", 1), ("C5", 1), ("A4", 1), ("C5", 1), ("F5", 1), ("E5", 1), ("D5", 1), ("C5", 1)],
    "song": [("C5", 1), ("C5", 1), ("G5", 1), ("G5", 1), ("B4", 1), ("D5", 1), ("G5", 2),
             ("A4", 1), ("C5", 1), ("E5", 1), ("C5", 1), ("F5", 1), ("E5", 1), ("D5", 1), ("C5", 1)],
    "fsong": [("A4", 1), ("C5", 0.5), ("C5", 0.5), ("F5", 1), ("C5", 1), ("G4", 1), ("C5", 1), ("E5", 2),
              ("D5", 1), ("F5", 1), ("A5", 1), ("F5", 1), ("D5", 1), ("F5", 1), ("Bb4", 2)],
    "gsong": [("B4", 1), ("D5", 1), ("G5", 1), ("D5", 1), ("B4", 1), ("E5", 1), ("G5", 2),
              ("C5", 1), ("E5", 1), ("G5", 1), ("E5", 1), ("D5", 1), ("F#5", 1), ("A5", 2)],
    "lullaby": [("G5", 2), ("E5", 1), ("C5", 1), ("D5", 2), ("G4", 2),
                ("A4", 2), ("C5", 1), ("E5", 1), ("D5", 3), ("C5", 1)],
}

STYLES = {
    # bpm, ton, melodi, enstrüman, davul, ses seviyesi
    "theme": dict(bpm=118, key="C", mel="theme", inst=marimba, drums="pop", vol=0.9),
    "song": dict(bpm=120, key="C", mel="song", inst=marimba, drums="pop", vol=0.8),
    "fsong": dict(bpm=112, key="F", mel="fsong", inst=pluck, drums="pop", vol=0.8),
    "gsong": dict(bpm=124, key="G", mel="gsong", inst=marimba, drums="pop", vol=0.8),
    "bed": dict(bpm=96, key="C", mel=None, inst=marimba, drums="soft", vol=0.55),
    "bedf": dict(bpm=92, key="F", mel=None, inst=pluck, drums="soft", vol=0.55),
    "bedg": dict(bpm=100, key="G", mel=None, inst=marimba, drums="soft", vol=0.55),
    "playful": dict(bpm=108, key="Cb", mel="theme2", inst=pluck, drums="soft", vol=0.6),
    "lullaby": dict(bpm=66, key="Cb", mel="lullaby", inst=bell, drums=None, vol=0.55),
}


def bar_len(style):
    return 4 * 60.0 / STYLES[style]["bpm"]


def render_loop(style):
    """4 ölçülük (tekrarlanabilir) parça."""
    st = STYLES[style]
    beat = 60.0 / st["bpm"]
    total = 16 * beat
    buf = np.zeros(int(total * SR) + SR)
    prog = PROGS[st["key"]]
    for b, (root, chord) in enumerate(prog):
        t0 = b * 4 * beat
        # bas
        for k in range(2 if st["drums"] != "pop" else 4):
            step = 4 / (2 if st["drums"] != "pop" else 4)
            add(buf, bass(hz(root), beat * step * 0.9, 0.5), t0 + k * step * beat)
        # arpej
        arp = chord + [chord[1], chord[2][:-1] + str(int(chord[2][-1]) + 1), chord[1]]
        if st["inst"] is bell:
            add(buf, pad([hz(n) for n in chord], 4 * beat, 0.35), t0)
            for k in range(4):
                add(buf, bell(hz(chord[k % 3][:-1] + str(int(chord[k % 3][-1]) + 1)), beat * 1.8, 0.12), t0 + k * beat)
        else:
            for k in range(8):
                n = arp[k % len(arp)]
                add(buf, st["inst"](hz(n), beat * 0.9, 0.18 if st["mel"] else 0.26), t0 + k * beat / 2)
            add(buf, pad([hz(n) for n in chord], 4 * beat, 0.12), t0)
        # davul
        if st["drums"] == "pop":
            for k in range(4):
                add(buf, kick(0.7), t0 + k * beat) if k % 2 == 0 else add(buf, snare(0.5), t0 + k * beat)
                add(buf, hat(0.6), t0 + k * beat + beat / 2)
                add(buf, hat(0.35), t0 + k * beat)
        elif st["drums"] == "soft":
            for k in range(8):
                add(buf, shaker(0.6 if k % 2 else 0.35), t0 + k * beat / 2)
            add(buf, kick(0.35), t0)
    if st["mel"]:
        t = 0.0
        for n, d in MELODIES[st["mel"]]:
            if n != "R":
                add(buf, st["inst"](hz(n), d * beat * 1.2, 0.33), t)
                if st["inst"] is not bell:
                    add(buf, bell(hz(n), d * beat, 0.05), t)
            t += d * beat
    out = buf[: int(total * SR)] + np.concatenate([buf[int(total * SR):], np.zeros(int(total * SR) - len(buf[int(total * SR):]))])[: int(total * SR)]
    return out * st["vol"]


_loops = {}


def music(style, dur):
    if style not in _loops:
        _loops[style] = render_loop(style)
    lp = _loops[style]
    n = int(dur * SR)
    reps = n // len(lp) + 1
    y = np.tile(lp, reps)[:n]
    f = min(int(0.4 * SR), n // 4)
    if f > 0:
        y[:f] *= np.linspace(0, 1, f)
        y[-f:] *= np.linspace(1, 0, f)
    return y


# ------------------------------------------------------------------ efektler
def sfx(name):
    n = lambda d: int(d * SR)
    t = lambda d: np.arange(n(d)) / SR
    if name == "pop":
        tt = t(0.12)
        f = 400 + 900 * tt / 0.12
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 30) * 0.6
    if name == "ding":
        return bell(hz("E6"), 1.2, 0.45) + bell(hz("B6"), 1.2, 0.2)
    if name == "boing":
        tt = t(0.45)
        f = 180 + 200 * tt / 0.45 + 40 * np.sin(2 * np.pi * 18 * tt)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 6) * 0.5
    if name == "whoosh":
        tt = t(0.5)
        noise = rng.standard_normal(len(tt))
        k = np.exp(-((tt - 0.25) / 0.12) ** 2)
        y = np.convolve(noise, np.ones(12) / 12, "same") * k
        return y * 0.5
    if name == "sparkle":
        y = np.zeros(n(1.2))
        for i, nn in enumerate(["C6", "E6", "G6", "C7", "E7"]):
            add(y, bell(hz(nn), 0.7, 0.18), i * 0.07)
        return y
    if name == "tada":
        y = np.zeros(n(1.6))
        for i, nn in enumerate(["C5", "E5", "G5"]):
            add(y, marimba(hz(nn), 0.3, 0.4), i * 0.09)
        for nn in ["C5", "E5", "G5", "C6"]:
            add(y, marimba(hz(nn), 1.2, 0.3), 0.3)
            add(y, bell(hz(nn), 1.2, 0.08), 0.3)
        return y
    if name == "flush":
        tt = t(2.2)
        noise = rng.standard_normal(len(tt))
        y = np.convolve(noise, np.ones(30) / 30, "same")
        e = np.minimum(tt / 0.2, 1) * np.exp(-tt * 1.4)
        gurgle = np.sin(2 * np.pi * (300 - 80 * tt) * tt + 3 * np.sin(2 * np.pi * 6 * tt)) * 0.15
        return (y * 3 + gurgle) * e * 0.6
    if name == "splash":
        tt = t(0.8)
        noise = rng.standard_normal(len(tt))
        y = np.convolve(noise, np.ones(6) / 6, "same") * np.exp(-tt * 6)
        return y * 0.7
    if name == "clap":
        y = np.zeros(n(1.2))
        for i in range(8):
            c = rng.standard_normal(n(0.05)) * np.exp(-t(0.05) * 60)
            add(y, c * 0.35, i * 0.14 + rng.random() * 0.02)
        return y
    if name == "step":
        return kick(0.25)
    if name == "drum":
        y = np.zeros(n(0.6))
        add(y, kick(0.6), 0)
        add(y, snare(0.5), 0.15)
        add(y, kick(0.6), 0.3)
        return y
    if name == "twinkle":
        y = np.zeros(n(1.0))
        for i, nn in enumerate(["G6", "E6", "C7"]):
            add(y, bell(hz(nn), 0.6, 0.15), i * 0.12)
        return y
    if name == "brush":
        tt = t(1.2)
        noise = np.diff(np.concatenate([[0], rng.standard_normal(len(tt))]))
        return noise * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * tt)) * 0.08
    if name == "water":
        tt = t(2.0)
        noise = rng.standard_normal(len(tt))
        y = np.convolve(noise, np.ones(4) / 4, "same")
        e = np.minimum(tt / 0.1, 1) * np.minimum((2.0 - tt) / 0.3, 1)
        return y * e * 0.18
    raise KeyError(name)
