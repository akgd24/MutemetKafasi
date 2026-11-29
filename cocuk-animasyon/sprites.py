"""Yapay zekâ ile çizilmiş (ElevenLabs / Seedream) karakter görsellerini hareketlendirir.

varliklar/karakterler/<ad>.png       : ağzı kapalı, şeffaf arka planlı tam boy çizim
varliklar/karakterler/<ad>_acik.png  : aynı çizimin ağzı açık hâli (ağız yaması buradan alınır)
"""
import math
import os

import cairo
import numpy as np
from PIL import Image, ImageFilter

from characters import pose, DEFAULT_SCALE
from gfx import col, ellipse

DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "varliklar", "karakterler")
# s=1 ölçeğinde ekrandaki boy (piksel)
HEIGHT = {"bulut": 300, "anne": 450, "baba": 475, "zipzip": 330, "pofuduk": 255}


def remove_white(img, tol=18):
    """Düz beyaz arka planı kenarlardan taşma dolgusuyla şeffaf yapar."""
    a = np.asarray(img.convert("RGB")).astype(np.int16)
    h, w, _ = a.shape
    white = (np.abs(a - 255).max(axis=2) <= tol)
    mask = np.zeros((h, w), bool)
    stack = [(0, 0), (0, w - 1), (h - 1, 0), (h - 1, w - 1)]
    from collections import deque
    q = deque([p for p in stack if white[p]])
    for p in q:
        mask[p] = True
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and not mask[ny, nx] and white[ny, nx]:
                mask[ny, nx] = True
                q.append((ny, nx))
    rgba = np.dstack([a.astype(np.uint8), np.where(mask, 0, 255).astype(np.uint8)])
    out = Image.fromarray(rgba, "RGBA")
    al = out.getchannel("A").filter(ImageFilter.GaussianBlur(1.2))
    out.putalpha(al)
    return out


def to_surface(img):
    """PIL RGBA -> cairo ARGB32 (önceden çarpılmış alfa)."""
    a = np.asarray(img.convert("RGBA")).astype(np.float32)
    al = a[:, :, 3:4] / 255.0
    rgb = a[:, :, :3] * al
    bgra = np.dstack([rgb[:, :, 2], rgb[:, :, 1], rgb[:, :, 0], a[:, :, 3]]).astype(np.uint8)
    h, w = bgra.shape[:2]
    stride = cairo.ImageSurface.format_stride_for_width(cairo.FORMAT_ARGB32, w)
    buf = np.zeros((h, stride), np.uint8)
    buf[:, :w * 4] = bgra.reshape(h, w * 4)
    s = cairo.ImageSurface.create_for_data(bytearray(buf.tobytes()), cairo.FORMAT_ARGB32, w, h, stride)
    out = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h)
    c = cairo.Context(out)
    c.set_source_surface(s, 0, 0)
    c.paint()
    return out


def load_rgba(path):
    im = Image.open(path)
    if im.mode != "RGBA" or np.asarray(im)[:, :, 3].min() == 255:
        im = remove_white(im)
    return im


class View:
    """Bir bakış açısı (önden ya da yandan): ağzı kapalı çizim + ağız yaması."""

    def __init__(self, name, closed, opened=None):
        bbox = closed.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox()
        target = HEIGHT[name] * 1.6  # çözünürlük payı (yakın çekim için)
        k = target / (bbox[3] - bbox[1])
        self.bbox = bbox
        self.img = closed.crop(bbox).resize((max(1, int((bbox[2] - bbox[0]) * k)), int(target)), Image.LANCZOS)
        self.surf = to_surface(self.img)
        self.w, self.h = self.img.size
        self.mouth = None
        if opened is not None:
            self._build_mouth(opened)

    def _build_mouth(self, open_full):
        o = open_full.crop(self.bbox).resize(self.img.size, Image.LANCZOS)
        a = np.asarray(self.img).astype(np.int16)
        b = np.asarray(o).astype(np.int16)
        diff = np.abs(a[:, :, :3] - b[:, :, :3]).max(axis=2)
        diff[(a[:, :, 3] < 128) | (b[:, :, 3] < 128)] = 0
        h = diff.shape[0]
        diff[int(h * 0.6):] = 0  # ağız başın içinde: alt kısmı yok say
        m = diff > 40
        if m.sum() < 30:
            return
        ys, xs = np.where(m)
        cy, cx = np.median(ys), np.median(xs)
        r = max(int(self.w * 0.09), 14)
        y0, y1 = int(max(0, cy - r)), int(min(h, cy + r))
        x0, x1 = int(max(0, cx - r * 1.3)), int(min(self.w, cx + r * 1.3))
        patch = o.crop((x0, y0, x1, y1))
        yy, xx = np.mgrid[0:y1 - y0, 0:x1 - x0]
        ry, rx = (y1 - y0) / 2, (x1 - x0) / 2
        d = ((yy - ry) / ry) ** 2 + ((xx - rx) / rx) ** 2
        mk = np.clip((1.0 - d) * 3.0, 0, 1)
        al = np.asarray(patch.getchannel("A")).astype(np.float32) / 255
        patch.putalpha(Image.fromarray((mk * al * 255).astype(np.uint8)))
        self.mouth = (to_surface(patch), x0, y0)


def _load_view(name, suffix):
    p = os.path.join(DIR, f"{name}{suffix}.png")
    if not os.path.exists(p):
        return None
    po = os.path.join(DIR, f"{name}{suffix}_acik.png")
    return View(name, load_rgba(p), load_rgba(po) if os.path.exists(po) else None)


class SpriteCharacter:
    def __init__(self, name):
        self.name = name
        self.front = _load_view(name, "")
        self.side = _load_view(name, "_yan")  # sağa bakan ¾ görünüm; sola bakış = aynası
        self.head = (0, -HEIGHT[name] * 0.78)
        self.seed = (hash(name) % 100) / 17.0

    def draw(self, ctx, x, y, s=1.0, action="idle", t=0.0, mouth=0.0, look=0.0, emotion="happy", flip=False):
        p = pose(action, t, self.seed)
        view, mirror = self.front, False
        if self.side and abs(look) > 0.5:
            view, mirror = self.side, look < 0
        scale = s * HEIGHT[self.name] / view.h
        sway = 0.0
        if action in ("dance", "wave", "wave2", "cheer"):
            sway = math.sin(t * 5 + self.seed) * 4
        elif action in ("talk", "sit_talk", "point_l", "point_r", "point_up", "pump"):
            sway = math.sin(t * 3 + self.seed) * 1.6
        elif action == "walk":
            sway = math.sin(t * 7) * 3
        elif action == "think":
            sway = 5
        if mirror:
            sway = -sway
        rot = math.radians(p["rot"] * 0.6 + sway)
        dy = p["dy"] + (40 if p["sit"] else 0)
        squash = p["squash"] * (1 + 0.015 * mouth)
        if emotion == "sad":
            squash *= 0.97
        ctx.save()
        sh = max(0.4, 1 + dy / 200)
        col(ctx, (0, 0, 0, 0.18))
        ellipse(ctx, x, y + 2, 0.27 * self.front.w * HEIGHT[self.name] / self.front.h * s * sh, 11 * s * sh)
        ctx.fill()
        ctx.translate(x, y + dy * s)
        ctx.rotate(rot)
        ctx.scale(scale / squash ** 0.5 * (-1 if (mirror ^ flip) else 1), scale * squash)
        ctx.translate(-view.w / 2, -view.h)
        ctx.set_source_surface(view.surf, 0, 0)
        ctx.get_source().set_filter(cairo.FILTER_GOOD)
        ctx.paint()
        if view.mouth and mouth > 0.18:
            surf, mx, my = view.mouth
            ctx.set_source_surface(surf, mx, my)
            ctx.get_source().set_filter(cairo.FILTER_GOOD)
            ctx.paint_with_alpha(min(1.0, (mouth - 0.18) * 4))
        ctx.restore()


def available():
    return all(os.path.exists(os.path.join(DIR, f"{n}.png")) for n in HEIGHT)


def load_all():
    return {n: SpriteCharacter(n) for n in HEIGHT}
