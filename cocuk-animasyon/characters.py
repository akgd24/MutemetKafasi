"""Karakterler: Bulut, Anne, Baba, Tavşan Zıpzıp ve Ayıcık Pofuduk.

Her karakter ayak ucu ortası (x, y) noktasına göre çizilir.
"""
import math
from gfx import (col, fill_stroke, ellipse, circle, rrect, limb, polygon,
                 hexc, darken, lighten, heart, star, OUTLINE)

SKIN = "#ffd6b5"
SKIN2 = "#f2b48e"


def pose(action, t, seed=0.0):
    p = dict(dy=0.0, rot=0.0, aL=0.25, aR=0.25, legL=0.0, legR=0.0,
             sit=False, eyes_closed=False, squash=1.0)
    br = math.sin(t * 2.2 + seed)
    p["dy"] = 2.5 * br
    p["aL"] = 0.22 + 0.04 * br
    p["aR"] = 0.22 - 0.04 * br
    if action == "talk":
        p["aR"] = 0.55 + 0.35 * math.sin(t * 4.5 + seed)
        p["aL"] = 0.3 + 0.1 * math.sin(t * 3 + seed)
    elif action == "wave":
        p["aR"] = 2.55 + 0.38 * math.sin(t * 11)
    elif action == "wave2":
        p["aR"] = 2.55 + 0.38 * math.sin(t * 11)
        p["aL"] = 2.55 + 0.38 * math.sin(t * 11 + 1.5)
    elif action == "jump":
        ph = (t * 1.5 + seed) % 1.0
        h = math.sin(math.pi * ph)
        p["dy"] = -70 * h
        p["squash"] = 1.0 + (0.08 if ph < 0.08 or ph > 0.92 else -0.03 * h)
        p["aL"] = p["aR"] = 1.2 + 1.5 * h
    elif action == "dance":
        b = t * math.pi * 2 * 1.0
        p["dy"] = -abs(math.sin(b)) * 22
        p["rot"] = 9 * math.sin(b / 2 + seed)
        p["aL"] = 1.6 + 1.0 * math.sin(b + seed)
        p["aR"] = 1.6 - 1.0 * math.sin(b + seed)
        p["legL"] = 0.15 * math.sin(b)
        p["legR"] = -0.15 * math.sin(b)
    elif action == "clap":
        k = (math.sin(t * 2 * math.pi * 2.2) + 1) / 2
        p["aL"] = p["aR"] = -0.95 + 0.6 * k
        p["dy"] = -4 * k
    elif action == "cheer":
        p["aL"] = 2.6 + 0.25 * math.sin(t * 8)
        p["aR"] = 2.6 + 0.25 * math.sin(t * 8 + 1)
        p["dy"] = -abs(math.sin(t * 5)) * 14
    elif action == "point_r":
        p["aR"] = 1.75
    elif action == "point_l":
        p["aL"] = 1.75
    elif action == "point_up":
        p["aR"] = 2.8
    elif action == "sit":
        p["sit"] = True
        p["aL"] = p["aR"] = 0.35 + 0.05 * br
    elif action == "sit_talk":
        p["sit"] = True
        p["aR"] = 0.6 + 0.3 * math.sin(t * 4.5)
    elif action == "sleep":
        p["eyes_closed"] = True
        p["rot"] = 6
        p["dy"] = 3 * math.sin(t * 1.2)
        p["aL"] = p["aR"] = 0.15
    elif action == "walk":
        b = t * 7 + seed
        p["dy"] = -abs(math.sin(b)) * 9
        p["legL"] = 0.3 * math.sin(b)
        p["legR"] = -0.3 * math.sin(b)
        p["aL"] = 0.3 - 0.3 * math.sin(b)
        p["aR"] = 0.3 + 0.3 * math.sin(b)
    elif action == "hold":
        p["aL"] = p["aR"] = -0.75
    elif action == "wash":
        k = math.sin(t * 2 * math.pi * 3.2)
        p["aL"] = -0.85 + 0.12 * k
        p["aR"] = -0.85 - 0.12 * k
    elif action == "brush":
        p["aR"] = -2.45 + 0.12 * math.sin(t * 25)
    elif action == "hug":
        p["aL"] = p["aR"] = 1.35 + 0.08 * math.sin(t * 3)
    elif action == "think":
        p["aR"] = -2.2
        p["rot"] = 4
    elif action == "shrug":
        p["aL"] = p["aR"] = 1.1
    elif action == "pump":
        k = abs(math.sin(t * 6))
        p["aR"] = 2.2 + 0.6 * k
        p["dy"] = -8 * k
    return p


def blink_amount(t, seed):
    ph = (t + seed * 1.7) % 3.7
    if ph < 0.14:
        return 1 - abs(ph - 0.07) / 0.07
    return 0.0


class Character:
    name = ""
    height = 300
    shoulder = (48, -135)
    arm_len = 62
    arm_w = 22
    arm_color = SKIN
    hand_color = SKIN
    head = (0, -215)
    head_r = 70
    seed = 0.0
    head_scale = 1.0

    def draw(self, ctx, x, y, s=1.0, action="idle", t=0.0, mouth=0.0, look=0.0,
             emotion="happy", flip=False):
        p = pose(action, t, self.seed)
        ctx.save()
        ctx.translate(x, y)
        # gölge
        sh = max(0.4, 1 + p["dy"] / 200)
        col(ctx, (0, 0, 0, 0.15))
        ellipse(ctx, 0, 0, 70 * s * sh, 12 * s * sh)
        ctx.fill()
        ctx.scale(s, s)
        ctx.translate(0, p["dy"] + (45 if p["sit"] else 0))
        if flip:
            ctx.scale(-1, 1)
            look = -look
        ctx.rotate(math.radians(p["rot"]) * 0.5)
        ctx.scale(1 / p["squash"] ** 0.5, p["squash"])
        self.draw_body(ctx, p, t)
        ctx.save()
        hx, hy = self.head
        ctx.translate(hx, hy)
        # konuşurken başı hafifçe sallama ve eğme (daha canlı oyunculuk)
        nod = mouth * 0.05 * math.sin(t * 7.0 + self.seed) + 0.03 * math.sin(t * 1.3 + self.seed)
        ctx.translate(0, -mouth * 3)
        ctx.rotate(math.radians(p["rot"]) * 0.6 + nod)
        ctx.scale(self.head_scale, self.head_scale)
        ctx.translate(-hx, -hy)
        self.draw_head(ctx, p, t, mouth, look, emotion)
        ctx.restore()
        ctx.restore()

    # --- kollar
    def arm_end(self, side, a):
        sx, sy = self.shoulder
        L = self.arm_len
        if side > 0:
            return sx, sy, sx + math.sin(a) * L, sy + math.cos(a) * L
        return -sx, sy, -sx - math.sin(a) * L, sy + math.cos(a) * L

    def draw_arms(self, ctx, p, front=True):
        for side, a in ((-1, p["aL"]), (1, p["aR"])):
            x1, y1, x2, y2 = self.arm_end(side, a)
            limb(ctx, x1, y1, x2, y2, self.arm_w, self.arm_color)
            circle(ctx, x2, y2, self.arm_w * 0.62)
            fill_stroke(ctx, self.hand_color, lw=3)

    # --- yüz
    def draw_eyes(self, ctx, ex, ey, erx, ery, look, p, t, emotion, pupil="#2b1d2b"):
        b = 1.0 if p["eyes_closed"] else blink_amount(t, self.seed)
        for sx in (-1, 1):
            cx = ex * sx
            if b > 0.85:
                ctx.set_line_width(4)
                col(ctx, OUTLINE)
                ctx.new_path()
                ctx.arc(cx, ey, erx * 0.8, 0.2, math.pi - 0.2)
                ctx.stroke()
                continue
            sc = (1.2 if emotion == "surprised" else 1.0) * 1.12
            erx2, ery2 = erx * sc, ery * (1 - b) * sc
            ellipse(ctx, cx, ey, erx2, ery2)
            fill_stroke(ctx, "#ffffff", lw=3)
            px = cx + look * erx * 0.3
            ellipse(ctx, px, ey + ery2 * 0.06, erx2 * 0.74, ery2 * 0.8)
            col(ctx, pupil)
            ctx.fill()
            # iris parıltısı
            ellipse(ctx, px, ey + ery2 * 0.35, erx2 * 0.5, ery2 * 0.3)
            col(ctx, (1, 1, 1, 0.18))
            ctx.fill()
            circle(ctx, px + erx2 * 0.25, ey - ery2 * 0.28, erx2 * 0.28)
            col(ctx, "#ffffff")
            ctx.fill()
            circle(ctx, px - erx2 * 0.22, ey + ery2 * 0.3, erx2 * 0.12)
            ctx.fill()

    def draw_mouth(self, ctx, mx, my, w, mouth, emotion):
        if emotion == "surprised" and mouth < 0.1:
            ellipse(ctx, mx, my + 4, w * 0.28, w * 0.34)
            fill_stroke(ctx, "#8a2b3a", lw=3)
            return
        if mouth < 0.08:
            ctx.new_path()
            ctx.set_line_width(4.5)
            col(ctx, OUTLINE)
            if emotion == "sad":
                ctx.arc_negative(mx, my + w * 0.55, w * 0.45, -0.6, -math.pi + 0.6)
            else:
                ctx.arc(mx, my - w * 0.25, w * 0.55, 0.55, math.pi - 0.55)
            ctx.stroke()
            return
        h = 6 + 26 * min(mouth, 1.0)
        ctx.save()
        ctx.new_path()
        ctx.move_to(mx - w * 0.5, my)
        ctx.curve_to(mx - w * 0.5, my + h * 1.2, mx + w * 0.5, my + h * 1.2, mx + w * 0.5, my)
        ctx.curve_to(mx + w * 0.2, my - 3, mx - w * 0.2, my - 3, mx - w * 0.5, my)
        ctx.close_path()
        fill_stroke(ctx, "#8a2b3a", lw=3.5)
        ellipse(ctx, mx, my + h * 0.7, w * 0.25, h * 0.22)
        col(ctx, "#ff7b8f")
        ctx.fill()
        ctx.restore()

    def cheeks(self, ctx, x, y, r):
        for sx in (-1, 1):
            circle(ctx, x * sx, y, r)
            col(ctx, (1, 0.42, 0.5, 0.5))
            ctx.fill()


def hair_shine(ctx, x, y, r, a0=1.15, a1=1.45):
    ctx.new_path()
    ctx.set_line_cap(1)
    ctx.set_line_width(max(3, r * 0.09))
    col(ctx, (1, 1, 1, 0.35))
    ctx.arc(x, y, r, math.pi * a0, math.pi * a1)
    ctx.stroke()


class Bulut(Character):
    """2 yaşında minik kahramanımız."""
    name = "bulut"
    shoulder = (46, -138)
    arm_len = 58
    arm_w = 22
    arm_color = "#ffcc33"
    head = (0, -218)
    head_r = 72
    seed = 0.3

    def draw_body(self, ctx, p, t):
        # bacaklar
        if p["sit"]:
            for sx in (-1, 1):
                ellipse(ctx, 22 * sx, -62, 22, 18)
                fill_stroke(ctx, SKIN)
                ellipse(ctx, 28 * sx, -50, 22, 13)
                fill_stroke(ctx, "#ff5a5a")
        else:
            for sx, a in ((-1, p["legL"]), (1, p["legR"])):
                x1, y1 = 20 * sx, -70
                x2, y2 = x1 + math.sin(a) * 55, y1 + math.cos(a) * 58
                limb(ctx, x1, y1, x2, y2 - 6, 24, SKIN)
                ellipse(ctx, x2 + 6 * sx, y2 - 4, 24, 13)
                fill_stroke(ctx, "#ff5a5a")
        # şort
        rrect(ctx, -50, -95, 100, 40, 14)
        fill_stroke(ctx, "#3d7bd9")
        self.draw_arms(ctx, p)
        # tişört
        ctx.new_path()
        ctx.move_to(-46, -150)
        ctx.curve_to(-60, -120, -62, -95, -56, -82)
        ctx.line_to(56, -82)
        ctx.curve_to(62, -95, 60, -120, 46, -150)
        ctx.curve_to(20, -160, -20, -160, -46, -150)
        ctx.close_path()
        fill_stroke(ctx, "#ffcc33")
        # bulut arması
        col(ctx, "#ffffff")
        for cx, cy, r in ((-12, -112, 12), (4, -118, 15), (18, -110, 11), (3, -106, 12)):
            circle(ctx, cx, cy, r)
            ctx.fill()
        # kollar tişörtün önünde kalsın diye tekrar el
        for side, a in ((-1, p["aL"]), (1, p["aR"])):
            if a < 0:
                x1, y1, x2, y2 = self.arm_end(side, a)
                limb(ctx, x1, y1, x2, y2, self.arm_w, self.arm_color)
                circle(ctx, x2, y2, 14)
                fill_stroke(ctx, SKIN, lw=3)

    def draw_head(self, ctx, p, t, mouth, look, emotion):
        hx, hy = self.head
        # kulaklar
        for sx in (-1, 1):
            circle(ctx, hx + 68 * sx, hy + 5, 15)
            fill_stroke(ctx, SKIN)
        circle(ctx, hx, hy, self.head_r)
        fill_stroke(ctx, SKIN)
        # saç: kıvırcık perçem
        hair = "#7a4a2a"
        ctx.new_path()
        ctx.arc(hx, hy, self.head_r + 1, math.pi * 1.05, math.pi * 1.95)
        ctx.curve_to(hx + 40, hy - 40, hx - 40, hy - 40, hx - 68, hy - 22)
        ctx.close_path()
        fill_stroke(ctx, hair)
        for i, (cx, cy, r) in enumerate(((-40, -56, 18), (-12, -66, 20), (18, -64, 19), (44, -50, 16))):
            circle(ctx, hx + cx, hy + cy, r)
            fill_stroke(ctx, hair, lw=3)
        hair_shine(ctx, hx - 4, hy - 30, 52)
        # perçem kıvrımı
        ctx.new_path()
        ctx.set_line_width(7)
        col(ctx, hair)
        sw = math.sin(t * 3) * 3
        ctx.move_to(hx + 2, hy - 80)
        ctx.curve_to(hx + 10 + sw, hy - 112, hx + 34 + sw, hy - 102, hx + 22 + sw, hy - 90)
        ctx.stroke()
        # kaşlar
        col(ctx, hair)
        ctx.set_line_width(5)
        lift = -6 if emotion == "surprised" else 0
        for sx in (-1, 1):
            ctx.new_path()
            ctx.arc(hx + 26 * sx, hy - 18 + lift, 12, math.pi * 1.2, math.pi * 1.8)
            ctx.stroke()
        self.draw_eyes(ctx, 26, hy + 2, 15, 19, look, p, t, emotion)
        self.cheeks(ctx, 44, hy + 26, 11)
        ellipse(ctx, hx, hy + 18, 6, 4.5)
        col(ctx, SKIN2)
        ctx.fill()
        self.draw_mouth(ctx, hx, hy + 36, 30, mouth, emotion)


class Anne(Character):
    name = "anne"
    shoulder = (52, -305)
    arm_len = 112
    arm_w = 20
    arm_color = "#ff7eb6"
    head = (0, -372)
    head_r = 60
    seed = 1.1
    head_scale = 1.2

    def draw_body(self, ctx, p, t):
        hair = "#5b3420"
        # arka saç
        ctx.new_path()
        hx, hy = self.head
        ctx.move_to(hx - 74, hy - 12)
        ctx.curve_to(hx - 108, hy + 60, hx - 96, hy + 120, hx - 70, hy + 132)
        ctx.line_to(hx + 70, hy + 132)
        ctx.curve_to(hx + 96, hy + 120, hx + 108, hy + 60, hx + 74, hy - 12)
        ctx.close_path()
        fill_stroke(ctx, hair)
        # bacaklar
        if p["sit"]:
            for sx in (-1, 1):
                ellipse(ctx, 25 * sx, -110, 26, 18)
                fill_stroke(ctx, SKIN)
        else:
            for sx, a in ((-1, p["legL"]), (1, p["legR"])):
                x1, y1 = 24 * sx, -130
                x2, y2 = x1 + math.sin(a) * 110, y1 + math.cos(a) * 118
                limb(ctx, x1, y1, x2, y2, 20, SKIN)
                ellipse(ctx, x2 + 8 * sx, y2 - 2, 22, 11)
                fill_stroke(ctx, "#b03a6a")
        self.draw_arms(ctx, p)
        # elbise
        ctx.new_path()
        ctx.move_to(-48, -318)
        ctx.curve_to(-60, -260, -70, -200, -92, -120)
        ctx.curve_to(-30, -108, 30, -108, 92, -120)
        ctx.curve_to(70, -200, 60, -260, 48, -318)
        ctx.curve_to(20, -330, -20, -330, -48, -318)
        ctx.close_path()
        fill_stroke(ctx, "#ff7eb6")
        # kemer ve puantiye
        rrect(ctx, -58, -238, 116, 16, 8)
        fill_stroke(ctx, "#ffffff", lw=3)
        col(ctx, (1, 1, 1, 0.7))
        for cx, cy in ((-40, -180), (0, -160), (40, -185), (-55, -140), (55, -138), (-15, -200), (20, -135)):
            circle(ctx, cx, cy, 6)
            ctx.fill()
        # boyun
        rrect(ctx, -12, -330, 24, 20, 6)
        col(ctx, SKIN)
        ctx.fill()
        for side, a in ((-1, p["aL"]), (1, p["aR"])):
            if a < 0:
                x1, y1, x2, y2 = self.arm_end(side, a)
                limb(ctx, x1, y1, x2, y2, self.arm_w, SKIN)
                circle(ctx, x2, y2, 13)
                fill_stroke(ctx, SKIN, lw=3)

    def draw_arms(self, ctx, p, front=True):
        for side, a in ((-1, p["aL"]), (1, p["aR"])):
            x1, y1, x2, y2 = self.arm_end(side, a)
            limb(ctx, x1, y1, x2, y2, self.arm_w, SKIN)
            circle(ctx, x2, y2, 13)
            fill_stroke(ctx, SKIN, lw=3)
            # kol ağzı
            mx, my = x1 + (x2 - x1) * 0.25, y1 + (y2 - y1) * 0.25
            limb(ctx, x1, y1, mx, my, 28, "#ff7eb6")

    def draw_head(self, ctx, p, t, mouth, look, emotion):
        hx, hy = self.head
        hair = "#5b3420"
        circle(ctx, hx, hy, self.head_r)
        fill_stroke(ctx, SKIN)
        # perçem
        ctx.new_path()
        ctx.arc(hx, hy, self.head_r + 3, math.pi * 1.0, math.pi * 2.0)
        ctx.curve_to(hx + 50, hy - 20, hx + 10, hy - 40, hx - 5, hy - 25)
        ctx.curve_to(hx - 25, hy - 40, hx - 50, hy - 20, hx - 63, hy)
        ctx.close_path()
        fill_stroke(ctx, hair)
        hair_shine(ctx, hx - 6, hy - 6, 58, 1.12, 1.4)
        # çiçek toka
        for i in range(5):
            a = i * 2 * math.pi / 5 + t * 0.5
            circle(ctx, hx + 44 + math.cos(a) * 9, hy - 46 + math.sin(a) * 9, 7)
            fill_stroke(ctx, "#ffe14d", lw=2)
        circle(ctx, hx + 44, hy - 46, 5)
        col(ctx, "#ff8a3d")
        ctx.fill()
        lift = -6 if emotion == "surprised" else 0
        col(ctx, hair)
        ctx.set_line_width(4)
        for sx in (-1, 1):
            ctx.new_path()
            ctx.arc(hx + 22 * sx, hy - 4 + lift, 11, math.pi * 1.2, math.pi * 1.8)
            ctx.stroke()
        self.draw_eyes(ctx, 22, hy + 14, 12, 15, look, p, t, emotion)
        # kirpik
        col(ctx, OUTLINE)
        ctx.set_line_width(3)
        for sx in (-1, 1):
            ctx.new_path()
            ctx.move_to(hx + 32 * sx, hy + 2)
            ctx.line_to(hx + 38 * sx, hy - 4)
            ctx.stroke()
        self.cheeks(ctx, 38, hy + 32, 9)
        ellipse(ctx, hx, hy + 28, 5, 4)
        col(ctx, SKIN2)
        ctx.fill()
        self.draw_mouth(ctx, hx, hy + 42, 26, mouth, emotion)


class Baba(Character):
    name = "baba"
    shoulder = (60, -330)
    arm_len = 118
    arm_w = 24
    arm_color = "#4aa3df"
    head = (0, -398)
    head_r = 62
    seed = 2.4
    head_scale = 1.2

    def draw_body(self, ctx, p, t):
        if p["sit"]:
            for sx in (-1, 1):
                ellipse(ctx, 28 * sx, -150, 30, 20)
                fill_stroke(ctx, "#5a6472")
        else:
            for sx, a in ((-1, p["legL"]), (1, p["legR"])):
                x1, y1 = 28 * sx, -175
                x2, y2 = x1 + math.sin(a) * 150, y1 + math.cos(a) * 160
                limb(ctx, x1, y1, x2, y2, 32, "#5a6472")
                ellipse(ctx, x2 + 10 * sx, y2 - 4, 28, 13)
                fill_stroke(ctx, "#3a2a2a")
        self.draw_arms(ctx, p)
        # gömlek
        rrect(ctx, -66, -345, 132, 180, 34)
        fill_stroke(ctx, "#4aa3df")
        # kemer
        rrect(ctx, -64, -190, 128, 22, 6)
        fill_stroke(ctx, "#5a3a22", lw=3)
        rrect(ctx, -12, -188, 24, 18, 4)
        fill_stroke(ctx, "#ffd34d", lw=2)
        # yaka ve düğmeler
        polygon(ctx, [(-24, -345), (0, -315), (24, -345)])
        fill_stroke(ctx, "#ffffff", lw=3)
        col(ctx, "#ffffff")
        for yy in (-295, -265, -235):
            circle(ctx, 0, yy, 5)
            ctx.fill()
        for side, a in ((-1, p["aL"]), (1, p["aR"])):
            if a < 0:
                x1, y1, x2, y2 = self.arm_end(side, a)
                limb(ctx, x1, y1, x2, y2, self.arm_w, "#4aa3df")
                circle(ctx, x2, y2, 15)
                fill_stroke(ctx, SKIN, lw=3)

    def draw_arms(self, ctx, p, front=True):
        for side, a in ((-1, p["aL"]), (1, p["aR"])):
            x1, y1, x2, y2 = self.arm_end(side, a)
            limb(ctx, x1, y1, x2, y2, self.arm_w, "#4aa3df")
            circle(ctx, x2, y2, 15)
            fill_stroke(ctx, SKIN, lw=3)

    def draw_head(self, ctx, p, t, mouth, look, emotion):
        hx, hy = self.head
        for sx in (-1, 1):
            circle(ctx, hx + 60 * sx, hy + 8, 13)
            fill_stroke(ctx, SKIN)
        circle(ctx, hx, hy, self.head_r)
        fill_stroke(ctx, SKIN)
        hair = "#4a3028"
        # kabarık, yumuşak saç
        ctx.new_path()
        ctx.arc(hx, hy, self.head_r + 3, math.pi * 1.02, math.pi * 1.98)
        ctx.curve_to(hx + 40, hy - 30, hx - 20, hy - 46, hx - 62, hy - 8)
        ctx.close_path()
        fill_stroke(ctx, hair)
        for cx, cy, r in ((-36, -50, 17), (-10, -62, 19), (18, -60, 18), (42, -44, 15)):
            circle(ctx, hx + cx, hy + cy, r)
            fill_stroke(ctx, hair, lw=3)
        hair_shine(ctx, hx - 4, hy - 30, 50)
        # perçem dalgası
        sw = math.sin(t * 2.5) * 2
        ctx.new_path()
        col(ctx, hair)
        ctx.set_line_width(6)
        ctx.move_to(hx - 6, hy - 76)
        ctx.curve_to(hx - 2 + sw, hy - 100, hx + 22 + sw, hy - 94, hx + 14 + sw, hy - 82)
        ctx.stroke()
        col(ctx, hair)
        ctx.set_line_width(4.5)
        lift = -6 if emotion == "surprised" else 0
        for sx in (-1, 1):
            ctx.new_path()
            ctx.arc(hx + 23 * sx, hy - 22 + lift, 12, math.pi * 1.25, math.pi * 1.75)
            ctx.stroke()
        self.draw_eyes(ctx, 23, hy + 2, 12, 14, look, p, t, emotion)
        # yuvarlak, ince gözlük
        col(ctx, "#6b4a3a")
        ctx.set_line_width(3)
        for sx in (-1, 1):
            ctx.new_path()
            circle(ctx, hx + 23 * sx, hy + 2, 20)
            ctx.stroke()
        ctx.new_path()
        ctx.move_to(hx - 4, hy - 1)
        ctx.curve_to(hx - 2, hy - 5, hx + 2, hy - 5, hx + 4, hy - 1)
        ctx.stroke()
        self.cheeks(ctx, 40, hy + 26, 10)
        ellipse(ctx, hx, hy + 20, 6, 4.5)
        col(ctx, SKIN2)
        ctx.fill()
        self.draw_mouth(ctx, hx, hy + 36, 26, mouth, emotion)


class Zipzip(Character):
    """Tavşan arkadaş: hoplayıp zıplamayı sever."""
    name = "zipzip"
    shoulder = (40, -112)
    arm_len = 44
    arm_w = 20
    arm_color = "#f4f0fa"
    hand_color = "#f4f0fa"
    head = (0, -172)
    head_r = 60
    seed = 3.7
    FUR = "#f4f0fa"

    def draw_body(self, ctx, p, t):
        F = self.FUR
        if p["sit"]:
            for sx in (-1, 1):
                ellipse(ctx, 26 * sx, -30, 26, 16)
                fill_stroke(ctx, F)
        else:
            for sx, a in ((-1, p["legL"]), (1, p["legR"])):
                ellipse(ctx, 26 * sx + math.sin(a) * 20, -12, 30, 16)
                fill_stroke(ctx, F)
        # kuyruk
        circle(ctx, 52, -52, 16)
        fill_stroke(ctx, "#ffffff", lw=3)
        self.draw_arms(ctx, p)
        ellipse(ctx, 0, -70, 54, 62)
        fill_stroke(ctx, F)
        ellipse(ctx, 0, -60, 34, 42)
        col(ctx, "#ffe3ef")
        ctx.fill()
        # mavi atkı
        rrect(ctx, -46, -128, 92, 22, 11)
        fill_stroke(ctx, "#36c2c9", lw=3)
        rrect(ctx, 14, -116, 20, 44, 8)
        fill_stroke(ctx, "#36c2c9", lw=3)
        for side, a in ((-1, p["aL"]), (1, p["aR"])):
            if a < 0:
                x1, y1, x2, y2 = self.arm_end(side, a)
                limb(ctx, x1, y1, x2, y2, self.arm_w, F)
                circle(ctx, x2, y2, 12)
                fill_stroke(ctx, F, lw=3)

    def draw_head(self, ctx, p, t, mouth, look, emotion):
        F = self.FUR
        hx, hy = self.head
        sway = math.sin(t * 2.5 + 1) * 0.08
        for sx in (-1, 1):
            ctx.save()
            ctx.translate(hx + 24 * sx, hy - 45)
            ctx.rotate(sx * (0.15 + sway) + (0.25 * sx if emotion == "sad" else 0))
            ellipse(ctx, 0, -62, 22, 70)
            fill_stroke(ctx, F)
            ellipse(ctx, 0, -60, 11, 52)
            col(ctx, "#ffb3cf")
            ctx.fill()
            ctx.restore()
        ellipse(ctx, hx, hy, self.head_r + 4, self.head_r)
        fill_stroke(ctx, F)
        self.draw_eyes(ctx, 24, hy - 6, 14, 18, look, p, t, emotion, pupil="#3a2a5a")
        self.cheeks(ctx, 40, hy + 20, 10)
        # burun
        polygon(ctx, [(hx - 8, hy + 12), (hx + 8, hy + 12), (hx, hy + 20)])
        fill_stroke(ctx, "#ff7fa8", lw=2)
        # bıyıklar
        col(ctx, (0.3, 0.2, 0.3, 0.6))
        ctx.set_line_width(2)
        for sx in (-1, 1):
            for dy in (-4, 4):
                ctx.new_path()
                ctx.move_to(hx + 16 * sx, hy + 20)
                ctx.line_to(hx + 54 * sx, hy + 18 + dy * 2)
                ctx.stroke()
        if mouth >= 0.08:
            self.draw_mouth(ctx, hx, hy + 30, 24, mouth, emotion)
        else:
            self.draw_mouth(ctx, hx, hy + 28, 22, mouth, emotion)
        # dişler
        rrect(ctx, hx - 7, hy + 26, 14, 10, 2)
        fill_stroke(ctx, "#ffffff", lw=2)


class Pofuduk(Character):
    """Ayıcık arkadaş: sakin, tatlı ve biraz uykucu."""
    name = "pofuduk"
    shoulder = (50, -112)
    arm_len = 46
    arm_w = 26
    arm_color = "#b87842"
    hand_color = "#b87842"
    head = (0, -182)
    head_r = 68
    seed = 5.2
    FUR = "#b87842"

    def draw_body(self, ctx, p, t):
        F = self.FUR
        if p["sit"]:
            for sx in (-1, 1):
                ellipse(ctx, 28 * sx, -30, 28, 20)
                fill_stroke(ctx, F)
        else:
            for sx, a in ((-1, p["legL"]), (1, p["legR"])):
                ellipse(ctx, 28 * sx + math.sin(a) * 20, -18, 28, 22)
                fill_stroke(ctx, F)
                ellipse(ctx, 28 * sx + math.sin(a) * 20, -14, 14, 10)
                col(ctx, "#f1cf9f")
                ctx.fill()
        self.draw_arms(ctx, p)
        ellipse(ctx, 0, -72, 62, 66)
        fill_stroke(ctx, F)
        # kırmızı tişört
        ctx.save()
        ellipse(ctx, 0, -72, 62, 66)
        ctx.clip()
        rrect(ctx, -70, -140, 140, 80, 10)
        col(ctx, "#ef4b4b")
        ctx.fill()
        ctx.restore()
        ellipse(ctx, 0, -72, 62, 66)
        col(ctx, OUTLINE)
        ctx.set_line_width(4)
        ctx.stroke()
        heart(ctx, 0, -100, 12)
        col(ctx, "#ffffff")
        ctx.fill()
        ellipse(ctx, 0, -40, 32, 22)
        col(ctx, "#f1cf9f")
        ctx.fill()
        for side, a in ((-1, p["aL"]), (1, p["aR"])):
            if a < 0:
                x1, y1, x2, y2 = self.arm_end(side, a)
                limb(ctx, x1, y1, x2, y2, self.arm_w, F)
                circle(ctx, x2, y2, 15)
                fill_stroke(ctx, F, lw=3)

    def draw_head(self, ctx, p, t, mouth, look, emotion):
        F = self.FUR
        hx, hy = self.head
        for sx in (-1, 1):
            circle(ctx, hx + 52 * sx, hy - 52, 24)
            fill_stroke(ctx, F)
            circle(ctx, hx + 52 * sx, hy - 52, 12)
            col(ctx, "#f1cf9f")
            ctx.fill()
        circle(ctx, hx, hy, self.head_r)
        fill_stroke(ctx, F)
        ellipse(ctx, hx, hy + 26, 34, 26)
        fill_stroke(ctx, "#f1cf9f", lw=3)
        self.draw_eyes(ctx, 26, hy - 10, 12, 15, look, p, t, emotion)
        self.cheeks(ctx, 46, hy + 14, 10)
        ellipse(ctx, hx, hy + 14, 12, 8)
        col(ctx, "#3a2420")
        ctx.fill()
        circle(ctx, hx - 4, hy + 11, 3)
        col(ctx, "#ffffff")
        ctx.fill()
        self.draw_mouth(ctx, hx, hy + 34, 22, mouth, emotion)


CAST = {c.name: c for c in (Bulut(), Anne(), Baba(), Zipzip(), Pofuduk())}

# Karakter boyları (ekran ölçeğinde)
DEFAULT_SCALE = {"bulut": 1.0, "anne": 0.92, "baba": 0.9, "zipzip": 0.95, "pofuduk": 0.95}
