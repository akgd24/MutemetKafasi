"""ElevenLabs'te tek seferde üretilen karakter kaydını replik dosyalarına böler.

Kullanım: python el_bol.py <bölüm_klasörü> <karakter> <kayıt.mp3> <satır_json>
Replikler arasındaki en uzun N-1 sessizlikten bölünür.
"""
import json
import os
import subprocess
import sys

import numpy as np
import soundfile as sf

SR = 44100


def load(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def split(y, n, weights=None, hop=441):
    """Sessizlikleri bulur; replik uzunluklarına (harf sayısı) en iyi uyan N-1 kesimi dinamik programlamayla seçer."""
    e = np.array([np.sqrt((y[i:i + hop] ** 2).mean()) for i in range(0, len(y) - hop, hop)])
    thr = max(0.006, np.percentile(e, 95) * 0.035)
    quiet = e < thr
    gaps = []
    i = 0
    while i < len(quiet):
        if quiet[i]:
            j = i
            while j < len(quiet) and quiet[j]:
                j += 1
            if i > 0 and j < len(quiet) and j - i >= 12:
                gaps.append((j - i, i, j))
            i = j
        else:
            i += 1
    if len(gaps) < n - 1:
        raise SystemExit(f"Yeterli sessizlik yok: {len(gaps)} boşluk, {n - 1} gerekli")
    voiced = (~quiet).sum()
    w = np.array(weights if weights is not None else [1] * n, dtype=float)
    exp = w / w.sum() * voiced  # beklenen konuşma çerçevesi
    # konuşma çerçevelerinin kümülatif toplamı
    cum = np.concatenate([[0], np.cumsum(~quiet)])
    G = len(gaps)
    pos = [(a + b) // 2 for _, a, b in gaps]
    L = len(quiet)
    INF = 1e18

    def cost(k, a, b):  # k. replik a..b çerçeveleri arasında
        v = cum[b] - cum[a]
        return ((v - exp[k]) / max(exp[k], 20)) ** 2

    # dp[k][g]: ilk k kesim, son kesim g. boşlukta
    dp = np.full((n, G), INF)
    bk = np.zeros((n, G), dtype=int)
    for g in range(G):
        dp[1][g] = cost(0, 0, pos[g]) - 0.004 * gaps[g][0]
    for k in range(2, n):
        for g in range(k - 1, G):
            best, arg = INF, -1
            for h in range(k - 2, g):
                c = dp[k - 1][h] + cost(k - 1, pos[h], pos[g])
                if c < best:
                    best, arg = c, h
            dp[k][g] = best - 0.004 * gaps[g][0]
            bk[k][g] = arg
    if n == 1:
        sel = []
    else:
        fin = [dp[n - 1][g] + cost(n - 1, pos[g], L) for g in range(G)]
        g = int(np.argmin(fin))
        sel = [g]
        for k in range(n - 1, 1, -1):
            g = bk[k][g]
            sel.append(g)
        sel = sorted(sel)
    best = [gaps[g] for g in sel]
    cuts = [0] + [pos[g] * hop for g in sel] + [len(y)]
    return [y[cuts[k]:cuts[k + 1]] for k in range(n)], best or [(0, 0, 0)]


def main():
    folder, sp, rec, js = sys.argv[1:5]
    lines = json.load(open(js))[sp]
    y = load(rec)
    import re
    weights = [len(re.sub(r"\[[^\]]*\]", "", t).strip()) + 4 for _, t in lines]
    parts, best = split(y, len(lines), weights)
    out = os.path.join(folder, "sesler")
    os.makedirs(out, exist_ok=True)
    for (idx, txt), seg in zip(lines, parts):
        a = np.abs(seg)
        nz = np.where(a > 0.01)[0]
        if len(nz):
            seg = seg[max(0, nz[0] - 1500): nz[-1] + 3000]
        p = os.path.join(out, f"{idx:04d}_{sp}.wav")
        sf.write(p, seg, SR)
        print(f"{idx:04d}_{sp}.wav  {len(seg) / SR:5.2f} sn  {txt}")
    print("en kısa bölme boşluğu:", min(g[0] for g in best) * 10, "ms")


if __name__ == "__main__":
    main()
