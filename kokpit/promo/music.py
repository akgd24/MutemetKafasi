# Tanıtım videosu müziği: yumuşak ambiyans + yumuşak tını vuruşları + uygulamanın kendi efektleri.
import sys, numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 44100; DUR = 51.0
snd_dir, out = sys.argv[1], sys.argv[2]
N = int(SR * DUR); t = np.arange(N) / SR
rng = np.random.default_rng(3)
def note(m): return 440 * 2 ** ((m - 69) / 12)
# Am – F – C – G, her akor 3.2 sn (BPM 75: 4 vuruş)
chords = [[45, 57, 60, 64, 69], [41, 53, 57, 60, 65], [48, 55, 60, 64, 67], [43, 55, 59, 62, 67]]
bar = 3.2
pad = np.zeros(N)
for i in range(int(DUR / bar) + 1):
    s0 = i * bar; seg = (t >= s0 - 0.4) & (t < s0 + bar + 0.8)
    tt = t[seg] - s0
    env = np.clip((tt + 0.4) / 1.0, 0, 1) * np.clip((bar + 0.8 - tt) / 1.2, 0, 1)
    for m in chords[i % 4]:
        f = note(m)
        for det in (-0.004, 0.004):
            pad[seg] += env * signal.sawtooth(2 * np.pi * f * (1 + det) * tt + rng.uniform(0, 6)) * 0.05
pad = signal.lfilter(*signal.butter(2, 1100 / (SR / 2)), pad)
# Yumuşak tını vuruşları (akorun notalarından arpej), 8'lik
pl = np.zeros(N); step = bar / 8
for k in range(int(DUR / step)):
    s0 = k * step; i = int(s0 // bar) % 4
    m = chords[i][1:][k % 4] + 12
    n = int(SR * 0.6); tt = np.arange(n) / SR; a = int(SR * s0)
    if a + n > N: break
    pl[a:a + n] += np.sin(2 * np.pi * note(m) * tt) * np.exp(-tt / 0.18) * 0.09 * (0.6 + 0.4 * (k % 2 == 0))
# Sub vuruş, 2. sahneden sonra başlar
kick = np.zeros(N)
for k in range(int(DUR / (bar / 4))):
    s0 = k * bar / 4
    if s0 < 4.4 or s0 > 46.0: continue
    n = int(SR * 0.35); tt = np.arange(n) / SR; a = int(SR * s0)
    kick[a:a + n] += np.sin(2 * np.pi * (48 + 60 * np.exp(-tt / 0.03)) * tt) * np.exp(-tt / 0.12) * 0.22
music = pad + pl + kick
# Giriş ve kapanışta yumuşak geçiş; efektler sırasında müziği kıs
fade = np.clip(t / 1.5, 0, 1) * np.clip((DUR - t) / 2.5, 0, 1)
duck = 1 - 0.55 * np.clip(1 - np.abs(t - 1.6) / 2.0, 0, 1)
music *= fade * duck
def load(name):
    sr, x = wavfile.read(f"{snd_dir}/{name}.wav"); return x.astype(float) / 32768
def place(x, at, gain):
    a = int(SR * at); b = min(N, a + len(x)); music[a:b] += x[:b - a] * gain
place(load("snd_ignition"), 0.25, 0.75)
place(load("snd_warp"), 22.2, 0.35)
place(load("snd_chime"), 46.6, 0.55)
music /= np.max(np.abs(music)) + 1e-9
music *= 0.89
wavfile.write(out, SR, np.stack([music, music], 1).astype(np.float32))
print("ok", len(music) / SR)
