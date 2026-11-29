"""Zaman çizelgesi, ses miksajı ve kare çizimi."""
import math
import os
import random
import subprocess

import cairo
import numpy as np
import soundfile as sf

import music as M
import props as PR
import scenes as SC
import tts
import ayarlar
import sprites
from characters import CAST, DEFAULT_SCALE
from gfx import (W, H, FONT, col, text, ease_out_back, ease_in_out, lerp, star, circle,
                 rrect, hexc, heart, fill_stroke, OUTLINE)

if ayarlar.AI_GORSELLER and sprites.available():
    CAST = sprites.load_all()

FPS = 24
SR = M.SR
FADE = 0.25


def P(kind, x, y, s=120, c=None, id=None, **kw):
    d = dict(kind=kind, x=x, y=y, s=s, c=c, id=id or f"{kind}_{x}_{y}")
    d.update(kw)
    return d


def row(kind, n, y=330, s=120, c=None, x0=None, x1=None, ids=None, **kw):
    """n tane nesneyi yatayda eşit aralıkla dizer."""
    x0 = 220 if x0 is None else x0
    x1 = 1060 if x1 is None else x1
    out = []
    for i in range(n):
        x = (x0 + x1) / 2 if n == 1 else x0 + (x1 - x0) * i / (n - 1)
        cc = c[i] if isinstance(c, (list, tuple)) else c
        kk = kind[i] if isinstance(kind, (list, tuple)) else kind
        out.append(P(kk, int(x), y, s, cc, id=(ids[i] if ids else f"{kk}{i}"), **kw))
    return out


class Event:
    def __init__(self, speaker=None, text=None, dur=None, act=None, acts=None, show=None, hide=None,
                 label=None, sfx=None, pause=0.28, move=None, hl=None, emo=None, fx=None, sub=None, to=None):
        self.to = to
        self.speaker, self.text, self.dur = speaker, text, dur
        self.act, self.acts = act, acts or {}
        if isinstance(show, dict):
            show = [show]
        self.show = show or []
        self.hide = hide
        self.label = label
        self.sfx = sfx if isinstance(sfx, (list, tuple)) else ([sfx] if sfx else [])
        self.pause = pause
        self.move = move or {}
        self.hl = hl or []
        self.emo = emo or {}
        self.fx = fx
        self.sub = sub


class Shot:
    def __init__(self, scene, cast=None, music="bed", quant=False, overlay=None, tail=0.25, camera="auto"):
        self.scene = scene
        self.camera = camera
        self.music = music
        self.quant = quant
        self.overlay = overlay
        self.tail = tail
        self.events = []
        self.cast = {}
        for name, v in (cast or {}).items():
            if isinstance(v, (int, float)):
                v = dict(x=v)
            elif isinstance(v, tuple):
                v = dict(x=v[0], act=v[1]) if isinstance(v[1], str) else dict(x=v[0], s=v[1])
            d = dict(x=640, y=SC.FLOOR_Y, s=DEFAULT_SCALE[name], act="idle", flip=False, enter=None)
            d.update(v)
            self.cast[name] = d

    def say(self, speaker, text, **kw):
        # Koro yok: "hep"/"herkes" replikleri sahnedeki karakterlere sırayla dağıtılır,
        # böylece aynı anda yalnızca bir karakter konuşur.
        if speaker in tts.CHORUS:
            group = [c for c in tts.CHORUS[speaker] if c in self.cast] or \
                    [c for c in ("bulut", "zipzip", "pofuduk", "anne", "baba") if c in self.cast] or ["bulut"]
            self._turn = getattr(self, "_turn", -1) + 1
            speaker = group[self._turn % len(group)]
        self.events.append(Event(speaker, text, **kw))
        return self

    def wait(self, dur, **kw):
        self.events.append(Event(dur=dur, **kw))
        return self


class Episode:
    def __init__(self, no, title, slug):
        self.no, self.title, self.slug = no, title, slug
        self.shots = []

    def shot(self, *a, **kw):
        s = Shot(*a, **kw)
        self.shots.append(s)
        return s

    def lines(self):
        return [(e.speaker, e.text) for s in self.shots for e in s.events if e.speaker]


# ------------------------------------------------------------------ zamanlama
def envelope(wav):
    hop = SR // FPS
    n = len(wav) // hop + 1
    out = np.zeros(n)
    for i in range(n):
        seg = wav[i * hop:(i + 1) * hop]
        if len(seg):
            out[i] = np.sqrt((seg ** 2).mean())
    if out.max() > 0:
        out = out / np.percentile(out[out > 0], 90)
    out = np.clip((out - 0.12) * 1.3, 0, 1)
    sm = np.convolve(out, [0.25, 0.5, 0.25], "same")
    return sm


WIDE = (640.0, 360.0, 1.0)


def camera_for(shot, e, pos, visible, idx):
    """Kamera: konuşan karaktere yakın plan; nesne/etiket/şarkı varken geniş plan."""
    if shot.camera == "wide" or shot.quant or shot.overlay:
        return WIDE
    if not e.speaker or e.speaker not in shot.cast or visible or e.show or e.hl or e.fx \
            or (e.label and e.label[0]) or e.move:
        return WIDE
    c = shot.cast[e.speaker]
    others = [n for n in shot.cast if n != e.speaker]
    # her üç replikten birinde geniş plan: izleyici sahneyi kaybetmesin
    if len(others) >= 1 and idx % 3 == 2:
        return WIDE
    z = 1.45 if e.speaker in ("bulut", "zipzip", "pofuduk") else 1.3
    headY = c["y"] + CAST[e.speaker].head[1] * c["s"] * 0.75
    return clamp_cam(pos[e.speaker], headY + 90, z)


def clamp_cam(cx, cy, z):
    hw, hh = W / 2 / z, H / 2 / z
    return (min(max(cx, hw), W - hw), min(max(cy, hh), H - hh), z)


VOICE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "seslendirme")


def voice_folder(ep):
    return os.path.join(VOICE_DIR, f"{ep.no:02d}-{ep.slug}")


LIB_DIR = os.path.join(VOICE_DIR, "kutuphane")


def voice_key(speaker, text):
    import hashlib
    return f"{speaker}_{hashlib.md5(text.strip().encode()).hexdigest()[:12]}"


def external_voice(ep, idx, speaker, text=None):
    """Önce ses kütüphanesine (metne göre), sonra seslendirme/<bölüm>/sesler/0001_bulut.mp3 dosyasına bakar."""
    cands = []
    if text:
        cands += [os.path.join(LIB_DIR, f"{voice_key(speaker, text)}.{ext}") for ext in ("mp3", "wav")]
    d = os.path.join(voice_folder(ep), "sesler")
    cands += [os.path.join(d, f"{idx:04d}_{speaker}.{ext}") for ext in ("mp3", "wav", "m4a", "ogg", "flac")]
    for src in cands:
        if os.path.exists(src):
            out = os.path.join(tts.CACHE, "dis", os.path.basename(src).rsplit(".", 1)[0] + f"_{int(os.path.getmtime(src))}.wav")
            if not os.path.exists(out):
                os.makedirs(os.path.dirname(out), exist_ok=True)
                subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-ac", "1", "-ar", str(SR),
                                "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
                                       "silenceremove=start_periods=1:start_threshold=-45dB,areverse", out], check=True)
                if ayarlar.DIS_SESLERI_ESITLE:
                    y, _ = sf.read(out)
                    act = y[np.abs(y) > 0.02 * (np.abs(y).max() + 1e-9)]
                    if len(act):
                        y = np.tanh(y * (0.12 / (np.sqrt((act ** 2).mean()) + 1e-9)) / 0.9) * 0.9
                        sf.write(out, y.astype(np.float32), SR)
            return out
    return None


def export_script(ep):
    """ElevenLabs için replik listesi çıkarır."""
    names = {"anne": "Anne", "baba": "Baba", "bulut": "Bulut", "zipzip": "Zıpzıp", "pofuduk": "Pofuduk"}
    d = voice_folder(ep)
    os.makedirs(os.path.join(d, "sesler"), exist_ok=True)
    rows = []
    i = 0
    for shot in ep.shots:
        for e in shot.events:
            if e.speaker:
                i += 1
                rows.append((i, e.speaker, e.text))
    import csv
    with open(os.path.join(d, "replikler.csv"), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f, delimiter=";")
        w.writerow(["dosya_adi", "karakter", "metin"])
        for i, sp, tx in rows:
            w.writerow([f"{i:04d}_{sp}.mp3", names[sp], tx])
    with open(os.path.join(d, "senaryo.txt"), "w", encoding="utf-8") as f:
        f.write(f"BÖLÜM {ep.no}: {ep.title}\n\nHer satırı ElevenLabs'te ilgili karakterin sesiyle üretin ve\n"
                f"köşeli parantezdeki adla kaydedip 'sesler' klasörüne koyun.\n\n")
        for i, sp, tx in rows:
            f.write(f"[{i:04d}_{sp}.mp3]  {names[sp].upper()}: {tx}\n")
    for sp in names:
        mine = [(i, tx) for i, s2, tx in rows if s2 == sp]
        if mine:
            with open(os.path.join(d, f"karakter_{sp}.txt"), "w", encoding="utf-8") as f:
                f.write(f"{names[sp]} – {len(mine)} replik\n\n")
                for i, tx in mine:
                    f.write(f"{i:04d}_{sp}.mp3  |  {tx}\n")
    return d, len(rows)


def schedule(ep):
    """Her olaya mutlak başlangıç/bitiş zamanı ve durum anlık görüntüsü atar."""
    T = 0.0
    plan = []
    ep._line = 0
    for si, shot in enumerate(ep.shots):
        start = T
        bar = M.bar_len(shot.music) if shot.quant else None
        cur = T + (0.6 if si == 0 else 0.25)
        if any(v["enter"] for v in shot.cast.values()):
            cur += 1.0
        props = {}
        label = None
        pos = {n: v["x"] for n, v in shot.cast.items()}
        evs = []
        spk = [e for e in shot.events if e.speaker]
        for i, e in enumerate(spk):
            if e.to is None:
                prev = next((x.speaker for x in reversed(spk[:i]) if x.speaker != e.speaker), None)
                nxt = next((x.speaker for x in spk[i + 1:] if x.speaker != e.speaker), None)
                e.to = prev or nxt or "izleyici"
        face_ref = (None, None)
        for e in shot.events:
            if e.speaker:
                ep._line = getattr(ep, "_line", 0) + 1
                path = external_voice(ep, ep._line, e.speaker, e.text) or tts.synth(e.speaker, e.text)
                wav, _ = sf.read(path)
                alen = len(wav) / SR
                env = envelope(wav)
            else:
                path, alen, env = None, 0, None
            if bar:
                k = math.ceil((cur - start) / bar - 1e-6)
                cur = start + k * bar
            dur = e.dur if e.dur is not None else alen + e.pause
            if bar and e.speaker:
                dur = max(dur, math.ceil((alen + 0.15) / (bar / 2)) * (bar / 2))
            t0, t1 = cur, cur + dur
            # durum güncelle
            if e.hide == "all":
                for p in props.values():
                    p.setdefault("t_hide", t0)
            elif e.hide:
                for pid in e.hide:
                    if pid in props:
                        props[pid].setdefault("t_hide", t0)
            props = {k: v for k, v in props.items() if not ("t_hide" in v and v["t_hide"] < t0 - 1.0)}
            for spec in e.show:
                s = dict(spec)
                s["t_show"] = t0 + s.pop("delay", 0)
                props[s["id"]] = s
            if e.label is not None:
                label = None if (e.label == "" or not e.label[0]) else (e.label[0], e.label[1], t0)
            pos_before = dict(pos)
            pos.update(e.move)
            visible = [p for p in props.values() if "t_hide" not in p and p.get("layer") != "back"]
            cam = camera_for(shot, e, pos, visible, len(evs))
            if e.speaker:
                face_ref = (e.speaker, e.to)
            evs.append(dict(face=face_ref, cam=cam, t0=t0, t1=t1, speaker=e.speaker, text=e.text, wav=path, env=env, alen=alen,
                            act=e.act, acts=e.acts, props={k: dict(v) for k, v in props.items()},
                            label=label, sfx=e.sfx, pos0=pos_before, pos1=dict(pos), hl=e.hl,
                            emo=e.emo, fx=e.fx, sub=e.sub))
            cur = t1
        end = cur + shot.tail
        plan.append(dict(shot=shot, t0=start, t1=end, events=evs))
        T = end
    return plan, T


# ------------------------------------------------------------------ ses
def build_audio(plan, total, out_wav):
    n = int((total + 1) * SR)
    speech = np.zeros(n)
    fxbuf = np.zeros(n)
    for sh in plan:
        for e in sh["events"]:
            if e["wav"]:
                w, _ = sf.read(e["wav"])
                g = 10 ** (ayarlar.KARAKTER_SES_DB.get(e["speaker"], 0.0) / 20)
                M.add(speech, w * g, e["t0"])
            for s in e["sfx"]:
                M.add(fxbuf, M.sfx(s) * 0.55, e["t0"])
            for pid, p in e["props"].items():
                if abs(p["t_show"] - e["t0"]) < 1e-6 and not p.get("silent") and not e["sfx"]:
                    M.add(fxbuf, M.sfx("pop") * 0.35, p["t_show"])
                    break
    # müzik: aynı tarzdaki ardışık sahneler birleşir; şarkı sahneleri kendi başlar
    segs = []
    for sh in plan:
        st = sh["shot"].music
        if st is None:
            segs.append([None, sh["t0"], sh["t1"]])
            continue
        if segs and segs[-1][0] == st and not sh["shot"].quant and not getattr(segs[-1], "q", False):
            segs[-1][2] = sh["t1"]
        else:
            segs.append([st, sh["t0"], sh["t1"]])
    mus = np.zeros(n)
    for st, a, b in segs:
        if st is None:
            continue
        y = M.music(st, b - a + 0.4)
        M.add(mus, y, a)
    # konuşma sırasında müziği kıs (ducking)
    hop = 512
    act = np.array([np.abs(speech[i:i + hop]).max() if i < n else 0 for i in range(0, n, hop)])
    act = (act > 0.02).astype(float)
    k = int(0.5 * SR / hop)
    act = np.convolve(act, np.ones(k) / k, "same")
    act = np.clip(act * 2, 0, 1)
    gain_t = 1 - 0.55 * act
    gain = np.repeat(gain_t, hop)[:n]
    mix = speech * 1.0 + mus * 0.32 * gain * 10 ** (ayarlar.MUZIK_DB / 20) + fxbuf * 10 ** (ayarlar.EFEKT_DB / 20)
    # basit limitleyici
    pk = np.abs(mix).max()
    if pk > 0.98:
        mix = np.tanh(mix / pk * 1.4) / np.tanh(1.4) * 0.95
    sf.write(out_wav, mix[: int(total * SR)].astype(np.float32), SR)


def write_srt(plan, path):
    def ts(t):
        h, r = divmod(t, 3600)
        m, s = divmod(r, 60)
        return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int((s % 1) * 1000):03d}"
    names = {"anne": "Anne", "baba": "Baba", "bulut": "Bulut", "zipzip": "Zıpzıp",
             "pofuduk": "Pofuduk", "hep": "Hep birlikte", "herkes": "Herkes"}
    i = 1
    with open(path, "w", encoding="utf-8") as f:
        for sh in plan:
            for e in sh["events"]:
                if e["speaker"]:
                    f.write(f"{i}\n{ts(e['t0'])} --> {ts(e['t0'] + e['alen'] + 0.2)}\n"
                            f"{names[e['speaker']]}: {e['text']}\n\n")
                    i += 1


# ------------------------------------------------------------------ çizim
SPEAK_ACT = {"idle": "talk", "sit": "sit_talk"}


def find(plan, t):
    lo, hi = 0, len(plan) - 1
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if plan[mid]["t0"] <= t:
            lo = mid
        else:
            hi = mid - 1
    sh = plan[lo]
    ev = None
    for e in sh["events"]:
        if e["t0"] <= t:
            ev = e
        else:
            break
    return sh, ev


def confetti(ctx, t, seed=0):
    if t < 0 or t > 3:
        return
    rnd = random.Random(seed)
    cols = ["#ef3b3b", "#2f7de1", "#ffd21f", "#3cbf4a", "#9b4de0", "#ff6fb1", "#ff8c1a"]
    for i in range(70):
        x0 = rnd.uniform(0, W)
        vy = rnd.uniform(160, 320)
        y = -30 + vy * t
        x = x0 + math.sin(t * rnd.uniform(2, 5) + i) * 30
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(t * rnd.uniform(-6, 6))
        col(ctx, rnd.choice(cols))
        if i % 3 == 0:
            star(ctx, 0, 0, 10)
        else:
            ctx.rectangle(-7, -4, 14, 8)
        ctx.fill()
        ctx.restore()


def sparkles(ctx, x, y, r, t):
    for i in range(8):
        a = i * math.pi / 4 + t * 2
        k = 0.5 + 0.5 * math.sin(t * 8 + i)
        star(ctx, x + math.cos(a) * r, y + math.sin(a) * r, 8 + 8 * k, 4, 0.35)
        col(ctx, (1, 0.95, 0.4, 0.4 + 0.6 * k))
        ctx.fill()


def draw_title(ctx, ov, t):
    kind = ov[0]
    if kind == "title":
        _, sub, title = ov
        # logo
        word = "Bulut ve Arkadaşları"
        cols = ["#ef3b3b", "#ff8c1a", "#ffd21f", "#3cbf4a", "#2f7de1", "#9b4de0", "#ff6fb1"]
        ctx.select_font_face(FONT)
        size = 92
        ctx.set_font_size(size)
        total = ctx.text_extents(word).x_advance
        x = 640 - total / 2
        ci = 0
        for i, ch in enumerate(word):
            adv = ctx.text_extents(ch).x_advance if ch != " " else size * 0.3
            k = ease_out_back((t - 0.3 - i * 0.04) / 0.5)
            if ch != " " and k > 0:
                yy = 120 + math.sin(t * 3 + i * 0.5) * 6
                ctx.save()
                ctx.translate(x + adv / 2, yy)
                ctx.scale(k, k)
                text(ctx, ch, 0, 0, size, cols[ci % len(cols)], "#ffffff", 16)
                text(ctx, ch, 0, 0, size, cols[ci % len(cols)], OUTLINE, 5)
                ctx.restore()
                ci += 1
            x += adv
        k = ease_out_back((t - 1.6) / 0.5)
        if k > 0:
            ctx.save()
            ctx.translate(640, 245)
            ctx.scale(k, k)
            ctx.select_font_face(FONT)
            ctx.set_font_size(52)
            tw = ctx.text_extents(f"{sub}: {title}").width
            bw = max(660, tw + 90)
            rrect(ctx, -bw / 2, -50, bw, 100, 50)
            fill_stroke(ctx, "#ffffff", lw=5)
            text(ctx, f"{sub}: {title}", 0, 0, 52, "#ff6fb1", None)
            ctx.restore()
    elif kind == "end":
        k = ease_out_back((t - 0.2) / 0.5)
        if k > 0:
            ctx.save()
            ctx.translate(640, 140)
            ctx.scale(k, k)
            text(ctx, ov[1], 0, 0, 96, "#ffd21f", "#ffffff", 18)
            text(ctx, ov[1], 0, 0, 96, "#ffd21f", OUTLINE, 6)
            ctx.restore()


class Renderer:
    def __init__(self, plan):
        self.plan = plan
        self.surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
        self.ctx = cairo.Context(self.surface)

    @staticmethod
    def facing(n, ev, pos):
        """-1 sola, +1 sağa, 0 kameraya bakar."""
        if not ev or not ev.get("face") or not ev["face"][0]:
            return 0.0
        sp, to = ev["face"]
        if n == sp:
            target = to
        elif sp in pos:
            target = sp
        else:
            return 0.0
        if target not in pos or target == n:
            return 0.0
        dx = pos[target] - pos[n]
        if abs(dx) < 30:
            return 0.0
        return 1.0 if dx > 0 else -1.0

    def frame(self, t):
        ctx = self.ctx
        sh, ev = find(self.plan, t)
        shot = sh["shot"]
        # kamera: önceki plandan yumuşak geçiş + geniş planda yavaş yakınlaşma
        cam = ev["cam"] if ev else WIDE
        prev = WIDE
        if ev:
            i = sh["events"].index(ev)
            prev = sh["events"][i - 1]["cam"] if i > 0 else cam
        k = ease_in_out((t - ev["t0"]) / 0.55) if ev else 1.0
        cx, cy, z = (lerp(prev[j], cam[j], k) for j in range(3))
        drift = 1.0 + 0.035 * ((t - sh["t0"]) / max(1.0, sh["t1"] - sh["t0"]))
        z *= drift
        cx, cy, z = clamp_cam(cx, cy, z)
        ctx.save()
        ctx.translate(W / 2, H / 2)
        ctx.scale(z, z)
        ctx.translate(-cx, -cy)
        ctx.set_source_surface(SC.background(shot.scene), 0, 0)
        ctx.get_source().set_filter(cairo.FILTER_GOOD)
        ctx.paint()
        SC.draw_dynamic(ctx, shot.scene, t)
        st = t - sh["t0"]

        props = ev["props"] if ev else {}
        # karakter konumları
        pos = {}
        moving = set()
        for n, c in shot.cast.items():
            x = c["x"]
            if ev:
                x0, x1 = ev["pos0"].get(n, x), ev["pos1"].get(n, x)
                if x0 != x1:
                    k = (t - ev["t0"]) / min(1.6, max(0.5, ev["t1"] - ev["t0"]))
                    x = lerp(x0, x1, ease_in_out(k))
                    if k < 1:
                        moving.add(n)
                else:
                    x = x1
            if c["enter"] and st < 1.4:
                k = ease_in_out(st / 1.4)
                sx = -200 if c["enter"] == "l" else W + 200
                x = lerp(sx, x, k)
                if k < 1:
                    moving.add(n)
            pos[n] = x

        def prop_xy(p):
            if p.get("on") and p["on"] in pos:
                c = shot.cast[p["on"]]
                return pos[p["on"]] + p.get("dx", 0) * c["s"], c["y"] + p.get("dy", -150) * c["s"]
            return p["x"], p["y"]

        def draw_props(layer):
            for pid, p in props.items():
                if p.get("layer", "front") != layer:
                    continue
                age = t - p["t_show"]
                if age < 0:
                    continue
                x, y = prop_xy(p)
                k = ease_out_back(age / 0.45)
                anim = p.get("anim", "pop")
                if anim == "drop":
                    y = y - (1 - min(1, ease_in_out(age / 0.5))) * 500
                    k = 1
                elif anim == "fade":
                    k = 1
                if "t_hide" in p:
                    ha = t - p["t_hide"]
                    if ha > 0:
                        if p["kind"] == "balon" or p.get("fly"):
                            y -= ha * ha * 600
                        else:
                            k *= max(0, 1 - ha / 0.3)
                    if k <= 0.001:
                        continue
                bob = p.get("bob", 4)
                y += math.sin(t * 2.2 + hash(pid) % 7) * bob
                if ev and pid in ev["hl"]:
                    hk = abs(math.sin((t - ev["t0"]) * 6)) * 0.22
                    k *= 1 + hk
                    sparkles(ctx, x, y, p["s"] * 0.65, t)
                ctx.save()
                ctx.translate(x, y)
                ctx.scale(max(k, 0.001), max(k, 0.001))
                PR.draw_prop(ctx, p["kind"], 0, 0, p["s"], p.get("c"), t, p.get("label"))
                ctx.restore()

        draw_props("back")

        # karakterler
        speakers = set()
        if ev and ev["speaker"] and t < ev["t0"] + ev["alen"] + 0.05:
            sp = ev["speaker"]
            speakers = set(tts.CHORUS.get(sp, [sp]))
        mouth_val = 0.0
        if speakers:
            i = int((t - ev["t0"]) * FPS)
            envv = ev["env"]
            mouth_val = float(envv[i]) if 0 <= i < len(envv) else 0.0
        talker_x = None
        if speakers:
            xs = [pos[s] for s in speakers if s in pos]
            if xs:
                talker_x = sum(xs) / len(xs)
        order = sorted(shot.cast.items(), key=lambda kv: (kv[1]["y"], -kv[1]["s"] * 1000 if kv[0] in ("anne", "baba") else 0))
        for n, c in order:
            act = c["act"]
            if ev:
                if n in ev["acts"]:
                    act = ev["acts"][n]
                elif n in speakers and ev["speaker"] == n:
                    act = ev["act"] or SPEAK_ACT.get(act, act)
                elif n in speakers and ev["act"]:
                    act = ev["act"]
            if n in moving:
                act = "walk"
            m = mouth_val if n in speakers else 0.0
            look = self.facing(n, ev, pos)
            emo = ev["emo"].get(n, "happy") if ev else "happy"
            CAST[n].draw(ctx, pos[n], c["y"], c["s"], act, t, m, look, emo, c["flip"])

        draw_props("front")
        ctx.restore()
        # hafif vinyet: daha sinematik görünüm
        g = cairo.RadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 0.95)
        g.add_color_stop_rgba(0, 0, 0, 0, 0)
        g.add_color_stop_rgba(1, 0.15, 0.05, 0.2, 0.18)
        ctx.set_source(g)
        ctx.paint()

        # büyük etiket
        if ev and ev["label"] and ev["label"][0]:
            txt, cc, t0 = ev["label"]
            cc = cc or "#ff6fb1"
            k = ease_out_back((t - t0) / 0.5)
            ctx.save()
            ctx.translate(640, 105 + math.sin(t * 3) * 5)
            ctx.scale(k, k)
            size = 120 if len(txt) <= 3 else (96 if len(txt) < 10 else 76)
            fillc = PR.COLORS.get(cc, cc)
            text(ctx, txt, 0, 0, size, fillc, "#ffffff", size * 0.28)
            text(ctx, txt, 0, 0, size, fillc, OUTLINE, size * 0.07)
            ctx.restore()

        # efektler
        if ev:
            for sh2 in (sh,):
                for e2 in sh2["events"]:
                    if e2["fx"] == "confetti" and 0 <= t - e2["t0"] < 3:
                        confetti(ctx, t - e2["t0"], int(e2["t0"] * 10))
                    if e2["fx"] == "hearts" and 0 <= t - e2["t0"] < 3:
                        rnd = random.Random(int(e2["t0"]))
                        for i in range(14):
                            tt = t - e2["t0"]
                            x = rnd.uniform(100, 1180)
                            y = 650 - tt * rnd.uniform(120, 220)
                            heart(ctx, x + math.sin(tt * 3 + i) * 20, y, 18)
                            col(ctx, (1, 0.4, 0.6, max(0, 1 - tt / 3)))
                            ctx.fill()

        if shot.overlay:
            draw_title(ctx, shot.overlay, st)

        # geçiş: beyaz/kreme kararma
        # aynı mekânda düz kesme; mekân değişince kısa beyaz geçiş
        a = 0.0
        i = self.plan.index(sh)
        sc_prev = self.plan[i - 1]["shot"].scene if i > 0 else None
        sc_next = self.plan[i + 1]["shot"].scene if i + 1 < len(self.plan) else None
        if st < FADE and sc_prev != shot.scene:
            a = 1 - st / FADE
        elif sh["t1"] - t < FADE and sc_next != shot.scene:
            a = 1 - (sh["t1"] - t) / FADE
        if a > 0:
            col(ctx, (1, 0.98, 0.94, a))
            ctx.paint()
        self.surface.flush()
        return bytes(self.surface.get_data())


def _render_chunk(args):
    plan, f0, f1, out = args
    r = Renderer(plan)
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra",
           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast",
           "-crf", "21", "-pix_fmt", "yuv420p", "-threads", "1", out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for f in range(f0, f1):
        p.stdin.write(r.frame(f / FPS))
    p.stdin.close()
    p.wait()
    return out


def render_episode(ep, outdir, procs=4, preview=None):
    os.makedirs(outdir, exist_ok=True)
    tts.synth_all(ep.lines(), procs)
    plan, total = schedule(ep)
    work = os.path.join(outdir, "_work", ep.slug)
    os.makedirs(work, exist_ok=True)
    wav = os.path.join(work, "audio.wav")
    build_audio(plan, total, wav)
    base = os.path.join(outdir, f"{ep.no:02d}-{ep.slug}")
    write_srt(plan, base + ".srt")
    nframes = int(total * FPS)
    if preview:
        nframes = min(nframes, int(preview * FPS))
    k = procs * 3
    bounds = [nframes * i // k for i in range(k + 1)]
    jobs = [(plan, bounds[i], bounds[i + 1], os.path.join(work, f"c{i:03d}.mp4")) for i in range(k)]
    from multiprocessing import Pool
    with Pool(procs) as pool:
        parts = pool.map(_render_chunk, jobs)
    lst = os.path.join(work, "list.txt")
    with open(lst, "w") as f:
        for p in parts:
            f.write(f"file '{os.path.abspath(p)}'\n")
    out = base + ".mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst,
                    "-i", wav, "-c:v", "copy", "-af", "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", "44100",
                    "-c:a", "aac", "-b:a", "160k", "-shortest",
                    "-movflags", "+faststart", out], check=True)
    for p in parts:
        os.remove(p)
    return out, total
