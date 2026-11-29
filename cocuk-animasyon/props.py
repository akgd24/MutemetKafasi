"""Nesneler: balon, meyveler, şekiller, hayvanlar, lazımlık..."""
import math
from gfx import (col, fill_stroke, ellipse, circle, rrect, polygon, star, heart,
                 limb, text, lighten, darken, hexc, OUTLINE)

COLORS = {
    "kirmizi": "#ef3b3b", "mavi": "#2f7de1", "sari": "#ffd21f", "yesil": "#3cbf4a",
    "turuncu": "#ff8c1a", "mor": "#9b4de0", "pembe": "#ff6fb1", "beyaz": "#ffffff",
    "kahverengi": "#9a5b2e", "siyah": "#333333",
}


def eyes(ctx, x, y, d, r):
    for sx in (-1, 1):
        circle(ctx, x + d * sx, y, r)
        col(ctx, "#ffffff")
        ctx.fill_preserve()
        col(ctx, OUTLINE)
        ctx.set_line_width(2)
        ctx.stroke()
        circle(ctx, x + d * sx, y + r * 0.15, r * 0.6)
        col(ctx, "#2b1d2b")
        ctx.fill()
        circle(ctx, x + d * sx + r * 0.2, y - r * 0.2, r * 0.22)
        col(ctx, "#ffffff")
        ctx.fill()


def smile(ctx, x, y, w):
    ctx.new_path()
    col(ctx, OUTLINE)
    ctx.set_line_width(max(2, w * 0.15))
    ctx.arc(x, y - w * 0.3, w * 0.6, 0.5, math.pi - 0.5)
    ctx.stroke()


def balloon(ctx, x, y, s, c, t):
    c = c or COLORS["kirmizi"]
    sway = math.sin(t * 1.7 + x * 0.01) * 0.08
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(sway)
    col(ctx, OUTLINE)
    ctx.set_line_width(2.5)
    ctx.new_path()
    ctx.move_to(0, s * 0.62)
    ctx.curve_to(s * 0.15, s * 0.9, -s * 0.15, s * 1.1, 0, s * 1.4)
    ctx.stroke()
    ellipse(ctx, 0, 0, s * 0.48, s * 0.58)
    fill_stroke(ctx, c)
    polygon(ctx, [(-s * 0.08, s * 0.66), (s * 0.08, s * 0.66), (0, s * 0.56)])
    fill_stroke(ctx, c, lw=2)
    ellipse(ctx, -s * 0.18, -s * 0.22, s * 0.09, s * 0.16)
    col(ctx, (1, 1, 1, 0.6))
    ctx.fill()
    ctx.restore()


def apple(ctx, x, y, s, c, t):
    c = c or COLORS["kirmizi"]
    ctx.new_path()
    ctx.move_to(x, y - s * 0.3)
    ctx.curve_to(x - s * 0.6, y - s * 0.6, x - s * 0.7, y + s * 0.4, x - s * 0.15, y + s * 0.48)
    ctx.curve_to(x - s * 0.05, y + s * 0.42, x + s * 0.05, y + s * 0.42, x + s * 0.15, y + s * 0.48)
    ctx.curve_to(x + s * 0.7, y + s * 0.4, x + s * 0.6, y - s * 0.6, x, y - s * 0.3)
    ctx.close_path()
    fill_stroke(ctx, c)
    limb(ctx, x, y - s * 0.28, x + s * 0.05, y - s * 0.5, s * 0.06, "#7a4a2a", None)
    ctx.save()
    ctx.translate(x + s * 0.18, y - s * 0.45)
    ctx.rotate(-0.5)
    ellipse(ctx, 0, 0, s * 0.16, s * 0.07)
    fill_stroke(ctx, "#3cbf4a", lw=2)
    ctx.restore()
    ellipse(ctx, x - s * 0.25, y - s * 0.1, s * 0.07, s * 0.14)
    col(ctx, (1, 1, 1, 0.5))
    ctx.fill()


def ball(ctx, x, y, s, c, t):
    c = c or COLORS["mavi"]
    circle(ctx, x, y, s * 0.45)
    fill_stroke(ctx, c)
    ctx.save()
    circle(ctx, x, y, s * 0.45)
    ctx.clip()
    col(ctx, "#ffffff")
    ctx.rectangle(x - s, y - s * 0.08, 2 * s, s * 0.16)
    ctx.fill()
    ctx.restore()
    circle(ctx, x, y, s * 0.45)
    col(ctx, OUTLINE)
    ctx.set_line_width(4)
    ctx.stroke()
    circle(ctx, x - s * 0.15, y - s * 0.2, s * 0.08)
    col(ctx, (1, 1, 1, 0.6))
    ctx.fill()


def car(ctx, x, y, s, c, t):
    c = c or COLORS["kirmizi"]
    rrect(ctx, x - s * 0.55, y - s * 0.15, s * 1.1, s * 0.35, s * 0.1)
    fill_stroke(ctx, c)
    rrect(ctx, x - s * 0.3, y - s * 0.42, s * 0.6, s * 0.32, s * 0.12)
    fill_stroke(ctx, c)
    rrect(ctx, x - s * 0.22, y - s * 0.36, s * 0.2, s * 0.18, s * 0.04)
    fill_stroke(ctx, "#bfe8ff", lw=2)
    rrect(ctx, x + s * 0.02, y - s * 0.36, s * 0.2, s * 0.18, s * 0.04)
    fill_stroke(ctx, "#bfe8ff", lw=2)
    for wx in (-0.3, 0.3):
        circle(ctx, x + s * wx, y + s * 0.2, s * 0.14)
        fill_stroke(ctx, "#444444")
        circle(ctx, x + s * wx, y + s * 0.2, s * 0.05)
        col(ctx, "#dddddd")
        ctx.fill()


def starp(ctx, x, y, s, c, t):
    star(ctx, x, y, s * 0.5, 5, 0.48, math.sin(t * 2) * 0.1)
    fill_stroke(ctx, c or COLORS["sari"])
    eyes(ctx, x, y - s * 0.02, s * 0.1, s * 0.06)
    smile(ctx, x, y + s * 0.12, s * 0.1)


def flower(ctx, x, y, s, c, t):
    c = c or COLORS["pembe"]
    limb(ctx, x, y, x, y + s * 0.6, s * 0.06, "#3cbf4a", OUTLINE)
    ctx.save()
    ctx.translate(x + s * 0.1, y + s * 0.4)
    ctx.rotate(-0.6)
    ellipse(ctx, 0, 0, s * 0.15, s * 0.06)
    fill_stroke(ctx, "#3cbf4a", lw=2)
    ctx.restore()
    for i in range(6):
        a = i * math.pi / 3 + t * 0.3
        circle(ctx, x + math.cos(a) * s * 0.18, y + math.sin(a) * s * 0.18, s * 0.14)
        fill_stroke(ctx, c, lw=3)
    circle(ctx, x, y, s * 0.13)
    fill_stroke(ctx, "#ffd21f", lw=3)


def duck(ctx, x, y, s, c, t):
    c = c or COLORS["sari"]
    bob = math.sin(t * 3 + x) * s * 0.03
    y += bob
    ellipse(ctx, x, y + s * 0.1, s * 0.42, s * 0.28)
    fill_stroke(ctx, c)
    ellipse(ctx, x + s * 0.12, y + s * 0.05, s * 0.18, s * 0.1)
    col(ctx, darken(c if c.startswith("#") else "#ffd21f", 0.12))
    ctx.fill()
    circle(ctx, x - s * 0.2, y - s * 0.2, s * 0.22)
    fill_stroke(ctx, c)
    ellipse(ctx, x - s * 0.45, y - s * 0.15, s * 0.14, s * 0.07)
    fill_stroke(ctx, "#ff8c1a", lw=2)
    circle(ctx, x - s * 0.25, y - s * 0.26, s * 0.05)
    col(ctx, "#2b1d2b")
    ctx.fill()


def fish(ctx, x, y, s, c, t):
    c = c or COLORS["turuncu"]
    w = math.sin(t * 6 + x) * 0.15
    polygon(ctx, [(x + s * 0.3, y), (x + s * 0.55, y - s * (0.2 + w)), (x + s * 0.55, y + s * (0.2 - w))])
    fill_stroke(ctx, c)
    ellipse(ctx, x, y, s * 0.38, s * 0.25)
    fill_stroke(ctx, c)
    eyes(ctx, x - s * 0.18, y - s * 0.05, 0, s * 0.07)


def butterfly(ctx, x, y, s, c, t):
    c = c or COLORS["mor"]
    f = abs(math.sin(t * 9 + x))
    for sx in (-1, 1):
        ellipse(ctx, x + sx * s * 0.2 * (0.4 + 0.6 * f), y - s * 0.1, s * 0.2 * (0.4 + 0.6 * f), s * 0.22)
        fill_stroke(ctx, c, lw=3)
        ellipse(ctx, x + sx * s * 0.15 * (0.4 + 0.6 * f), y + s * 0.15, s * 0.14 * (0.4 + 0.6 * f), s * 0.14)
        fill_stroke(ctx, lighten(c, 0.3), lw=3)
    ellipse(ctx, x, y, s * 0.05, s * 0.25)
    col(ctx, OUTLINE)
    ctx.fill()


def block(ctx, x, y, s, c, t, label=None):
    c = c or COLORS["mavi"]
    rrect(ctx, x - s * 0.4, y - s * 0.4, s * 0.8, s * 0.8, s * 0.1)
    fill_stroke(ctx, c)
    rrect(ctx, x - s * 0.3, y - s * 0.3, s * 0.6, s * 0.6, s * 0.06)
    col(ctx, (1, 1, 1, 0.25))
    ctx.fill()
    if label:
        text(ctx, label, x, y, s * 0.55)


def shape(kind):
    def f(ctx, x, y, s, c, t):
        c = c or COLORS["sari"]
        if kind == "daire":
            circle(ctx, x, y, s * 0.45)
        elif kind == "kare":
            rrect(ctx, x - s * 0.42, y - s * 0.42, s * 0.84, s * 0.84, s * 0.06)
        elif kind == "ucgen":
            polygon(ctx, [(x, y - s * 0.48), (x + s * 0.5, y + s * 0.4), (x - s * 0.5, y + s * 0.4)])
        elif kind == "yildiz":
            star(ctx, x, y, s * 0.52, 5, 0.47)
        elif kind == "kalp":
            heart(ctx, x, y - s * 0.05, s * 0.42)
        elif kind == "dikdortgen":
            rrect(ctx, x - s * 0.55, y - s * 0.32, s * 1.1, s * 0.64, s * 0.06)
        ctx.set_line_join(1)
        fill_stroke(ctx, c, lw=5)
        eyes(ctx, x, y - s * 0.02, s * 0.11, s * 0.07)
        smile(ctx, x, y + s * 0.14, s * 0.1)
    return f


def banana(ctx, x, y, s, c, t):
    ctx.new_path()
    ctx.move_to(x - s * 0.5, y - s * 0.2)
    ctx.curve_to(x - s * 0.3, y + s * 0.4, x + s * 0.3, y + s * 0.4, x + s * 0.5, y - s * 0.25)
    ctx.curve_to(x + s * 0.25, y + s * 0.12, x - s * 0.25, y + s * 0.12, x - s * 0.5, y - s * 0.2)
    ctx.close_path()
    fill_stroke(ctx, c or COLORS["sari"])
    circle(ctx, x + s * 0.5, y - s * 0.25, s * 0.04)
    col(ctx, "#6b4a2a")
    ctx.fill()


def orange(ctx, x, y, s, c, t):
    circle(ctx, x, y, s * 0.42)
    fill_stroke(ctx, c or COLORS["turuncu"])
    col(ctx, (0, 0, 0, 0.12))
    for dx, dy in ((-0.15, 0.1), (0.1, 0.18), (0.18, -0.05), (-0.05, -0.15)):
        circle(ctx, x + dx * s, y + dy * s, s * 0.025)
        ctx.fill()
    ellipse(ctx, x + s * 0.1, y - s * 0.44, s * 0.14, s * 0.06)
    fill_stroke(ctx, "#3cbf4a", lw=2)


def grapes(ctx, x, y, s, c, t):
    c = c or COLORS["mor"]
    pts = [(-0.2, -0.2), (0, -0.22), (0.2, -0.2), (-0.1, -0.02), (0.1, -0.02),
           (-0.2, 0.02), (0.2, 0.02), (0, 0.16), (-0.1, 0.32), (0.1, 0.16), (0.0, 0.0)]
    for dx, dy in sorted(pts, key=lambda p: p[1]):
        circle(ctx, x + dx * s, y + dy * s, s * 0.13)
        fill_stroke(ctx, c, lw=3)
    limb(ctx, x, y - s * 0.34, x + s * 0.05, y - s * 0.48, s * 0.05, "#6b4a2a", None)
    ellipse(ctx, x + s * 0.16, y - s * 0.4, s * 0.14, s * 0.07)
    fill_stroke(ctx, "#3cbf4a", lw=2)


def strawberry(ctx, x, y, s, c, t):
    ctx.new_path()
    ctx.move_to(x - s * 0.38, y - s * 0.22)
    ctx.curve_to(x - s * 0.4, y + s * 0.2, x - s * 0.1, y + s * 0.5, x, y + s * 0.5)
    ctx.curve_to(x + s * 0.1, y + s * 0.5, x + s * 0.4, y + s * 0.2, x + s * 0.38, y - s * 0.22)
    ctx.curve_to(x + s * 0.2, y - s * 0.32, x - s * 0.2, y - s * 0.32, x - s * 0.38, y - s * 0.22)
    ctx.close_path()
    fill_stroke(ctx, c or COLORS["kirmizi"])
    col(ctx, "#ffe680")
    for dx, dy in ((-0.15, -0.05), (0.12, -0.08), (0, 0.12), (-0.18, 0.18), (0.16, 0.16), (0, 0.32)):
        ellipse(ctx, x + dx * s, y + dy * s, s * 0.025, s * 0.04)
        ctx.fill()
    star(ctx, x, y - s * 0.28, s * 0.2, 5, 0.45)
    fill_stroke(ctx, "#3cbf4a", lw=2)


def carrot(ctx, x, y, s, c, t):
    polygon(ctx, [(x - s * 0.18, y - s * 0.3), (x + s * 0.18, y - s * 0.3), (x, y + s * 0.5)])
    ctx.set_line_join(1)
    fill_stroke(ctx, c or COLORS["turuncu"])
    for a in (-0.4, 0, 0.4):
        ctx.save()
        ctx.translate(x, y - s * 0.32)
        ctx.rotate(a)
        ellipse(ctx, 0, -s * 0.14, s * 0.05, s * 0.15)
        fill_stroke(ctx, "#3cbf4a", lw=2)
        ctx.restore()


def leaf(ctx, x, y, s, c, t):
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(-0.5 + math.sin(t * 2) * 0.1)
    ctx.new_path()
    ctx.move_to(-s * 0.45, 0)
    ctx.curve_to(-s * 0.2, -s * 0.35, s * 0.3, -s * 0.3, s * 0.45, 0)
    ctx.curve_to(s * 0.3, s * 0.3, -s * 0.2, s * 0.35, -s * 0.45, 0)
    fill_stroke(ctx, c or COLORS["yesil"])
    col(ctx, OUTLINE)
    ctx.set_line_width(2)
    ctx.move_to(-s * 0.45, 0)
    ctx.line_to(s * 0.35, 0)
    ctx.stroke()
    ctx.restore()


def frog(ctx, x, y, s, c, t):
    c = c or COLORS["yesil"]
    ellipse(ctx, x, y + s * 0.1, s * 0.45, s * 0.32)
    fill_stroke(ctx, c)
    for sx in (-1, 1):
        circle(ctx, x + sx * s * 0.2, y - s * 0.18, s * 0.14)
        fill_stroke(ctx, c)
    eyes(ctx, x, y - s * 0.18, s * 0.2, s * 0.08)
    smile(ctx, x, y + s * 0.14, s * 0.2)


def potty(ctx, x, y, s, c, t):
    """Lazımlık (oturma kısmı yere değer)."""
    c = c or "#5fc4ff"
    ctx.new_path()
    ctx.move_to(x - s * 0.5, y - s * 0.35)
    ctx.curve_to(x - s * 0.5, y + s * 0.1, x - s * 0.35, y + s * 0.2, x - s * 0.3, y + s * 0.2)
    ctx.line_to(x + s * 0.3, y + s * 0.2)
    ctx.curve_to(x + s * 0.35, y + s * 0.2, x + s * 0.5, y + s * 0.1, x + s * 0.5, y - s * 0.35)
    ctx.close_path()
    fill_stroke(ctx, c)
    ellipse(ctx, x, y - s * 0.35, s * 0.56, s * 0.14)
    fill_stroke(ctx, lighten(c, 0.4))
    ellipse(ctx, x, y - s * 0.35, s * 0.36, s * 0.07)
    fill_stroke(ctx, "#e8f4ff", lw=2)
    # sırt
    rrect(ctx, x - s * 0.42, y - s * 0.85, s * 0.84, s * 0.45, s * 0.18)
    fill_stroke(ctx, c)
    starp(ctx, x, y - s * 0.62, s * 0.4, "#ffd21f", t)


def toilet(ctx, x, y, s, c, t):
    """Klozet; y = zemin."""
    rrect(ctx, x - s * 0.28, y - s * 1.35, s * 0.56, s * 0.55, s * 0.08)
    fill_stroke(ctx, "#ffffff")
    rrect(ctx, x + s * 0.12, y - s * 1.28, s * 0.1, s * 0.06, s * 0.03)
    fill_stroke(ctx, "#c8d0dc", lw=2)
    ctx.new_path()
    ctx.move_to(x - s * 0.22, y - s * 0.55)
    ctx.line_to(x - s * 0.15, y)
    ctx.line_to(x + s * 0.15, y)
    ctx.line_to(x + s * 0.22, y - s * 0.55)
    ctx.close_path()
    fill_stroke(ctx, "#ffffff")
    ellipse(ctx, x, y - s * 0.62, s * 0.45, s * 0.14)
    fill_stroke(ctx, "#ffffff")
    ellipse(ctx, x, y - s * 0.64, s * 0.32, s * 0.08)
    fill_stroke(ctx, "#bfe8ff", lw=2)


def stool(ctx, x, y, s, c, t):
    rrect(ctx, x - s * 0.4, y - s * 0.3, s * 0.8, s * 0.12, s * 0.05)
    fill_stroke(ctx, c or "#3cbf4a")
    for sx in (-1, 1):
        rrect(ctx, x + sx * s * 0.28 - s * 0.06, y - s * 0.2, s * 0.12, s * 0.2, s * 0.03)
        fill_stroke(ctx, c or "#3cbf4a")


def soap(ctx, x, y, s, c, t):
    rrect(ctx, x - s * 0.4, y - s * 0.18, s * 0.8, s * 0.36, s * 0.16)
    fill_stroke(ctx, c or "#ff9fd0")
    bubbles(ctx, x, y - s * 0.3, s * 0.6, None, t)


def bubbles(ctx, x, y, s, c, t):
    for i in range(7):
        ph = (t * 0.35 + i * 0.137) % 1.0
        bx = x + math.sin(i * 2.3 + t * 1.5) * s * 0.5
        by = y - ph * s * 1.4
        r = s * (0.06 + 0.05 * ((i * 37) % 5) / 5) * (0.5 + ph)
        circle(ctx, bx, by, r)
        col(ctx, (0.85, 0.95, 1, 0.55 * (1 - ph)))
        ctx.fill_preserve()
        col(ctx, (0.4, 0.7, 0.9, 0.8 * (1 - ph)))
        ctx.set_line_width(2)
        ctx.stroke()


def toothbrush(ctx, x, y, s, c, t):
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(-0.5)
    rrect(ctx, -s * 0.5, -s * 0.06, s * 0.8, s * 0.12, s * 0.06)
    fill_stroke(ctx, c or "#3cbf4a")
    rrect(ctx, s * 0.25, -s * 0.2, s * 0.25, s * 0.14, s * 0.03)
    fill_stroke(ctx, "#ffffff", lw=2)
    ctx.restore()


def towel(ctx, x, y, s, c, t):
    rrect(ctx, x - s * 0.35, y - s * 0.45, s * 0.7, s * 0.9, s * 0.08)
    fill_stroke(ctx, c or "#ffd21f")
    col(ctx, (1, 1, 1, 0.6))
    ctx.rectangle(x - s * 0.35, y + s * 0.25, s * 0.7, s * 0.06)
    ctx.fill()


def underpants(ctx, x, y, s, c, t):
    c = c or "#2f7de1"
    ctx.new_path()
    ctx.move_to(x - s * 0.45, y - s * 0.3)
    ctx.line_to(x + s * 0.45, y - s * 0.3)
    ctx.line_to(x + s * 0.4, y + s * 0.05)
    ctx.curve_to(x + s * 0.15, y + s * 0.1, x + s * 0.1, y + s * 0.25, x, y + s * 0.25)
    ctx.curve_to(x - s * 0.1, y + s * 0.25, x - s * 0.15, y + s * 0.1, x - s * 0.4, y + s * 0.05)
    ctx.close_path()
    fill_stroke(ctx, c)
    starp(ctx, x, y - s * 0.08, s * 0.28, "#ffd21f", t)


def sticker(ctx, x, y, s, c, t):
    circle(ctx, x, y, s * 0.48)
    fill_stroke(ctx, "#ffffff")
    starp(ctx, x, y, s * 0.75, c or "#ffd21f", t)


def cup(ctx, x, y, s, c, t):
    polygon(ctx, [(x - s * 0.3, y - s * 0.4), (x + s * 0.3, y - s * 0.4), (x + s * 0.22, y + s * 0.4), (x - s * 0.22, y + s * 0.4)])
    fill_stroke(ctx, c or "#36c2c9")


def sun(ctx, x, y, s, c, t):
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(t * 0.3)
    for i in range(12):
        ctx.rotate(math.pi / 6)
        polygon(ctx, [(-s * 0.07, -s * 0.42), (s * 0.07, -s * 0.42), (0, -s * 0.62)])
        col(ctx, "#ffb81f")
        ctx.fill()
    ctx.restore()
    circle(ctx, x, y, s * 0.38)
    fill_stroke(ctx, c or "#ffd21f")
    eyes(ctx, x, y - s * 0.05, s * 0.12, s * 0.06)
    smile(ctx, x, y + s * 0.1, s * 0.12)


def cloud(ctx, x, y, s, c, t):
    for cx, cy, r in ((-0.3, 0.05, 0.22), (0, -0.1, 0.3), (0.3, 0.05, 0.22), (0, 0.1, 0.22)):
        circle(ctx, x + cx * s, y + cy * s, r * s)
    col(ctx, c or "#ffffff")
    ctx.fill()


def moon(ctx, x, y, s, c, t):
    circle(ctx, x, y, s * 0.42)
    col(ctx, (1, 0.95, 0.6, 0.25))
    ctx.fill()
    circle(ctx, x, y, s * 0.36)
    fill_stroke(ctx, c or "#fff3a0")
    for dx, dy, r in ((-0.18, -0.14, 0.05), (0.16, -0.18, 0.04), (0.2, 0.12, 0.035)):
        circle(ctx, x + dx * s, y + dy * s, r * s)
        col(ctx, (0.85, 0.75, 0.35, 0.5))
        ctx.fill()
    col(ctx, OUTLINE)
    ctx.set_line_width(3)
    for sx in (-1, 1):
        ctx.new_path()
        ctx.arc(x + sx * s * 0.12, y - s * 0.02, s * 0.055, 0.2, math.pi - 0.2)
        ctx.stroke()
    smile(ctx, x, y + s * 0.14, s * 0.09)


def rainbow(ctx, x, y, s, c, t):
    cols = ["#ef3b3b", "#ff8c1a", "#ffd21f", "#3cbf4a", "#2f7de1", "#9b4de0"]
    w = s * 0.07
    for i, cc in enumerate(cols):
        ctx.new_path()
        ctx.arc(x, y, s * 0.6 - i * w, math.pi, 2 * math.pi)
        col(ctx, cc)
        ctx.set_line_width(w + 1)
        ctx.stroke()
    cloud(ctx, x - s * 0.5, y, s * 0.35, None, t)
    cloud(ctx, x + s * 0.5, y, s * 0.35, None, t)


def gift(ctx, x, y, s, c, t):
    rrect(ctx, x - s * 0.4, y - s * 0.25, s * 0.8, s * 0.6, s * 0.05)
    fill_stroke(ctx, c or "#ef3b3b")
    rrect(ctx, x - s * 0.46, y - s * 0.4, s * 0.92, s * 0.2, s * 0.05)
    fill_stroke(ctx, c or "#ef3b3b")
    col(ctx, "#ffd21f")
    ctx.rectangle(x - s * 0.06, y - s * 0.4, s * 0.12, s * 0.75)
    ctx.fill()
    for sx in (-1, 1):
        ellipse(ctx, x + sx * s * 0.15, y - s * 0.48, s * 0.15, s * 0.09)
        fill_stroke(ctx, "#ffd21f", lw=3)


def cake(ctx, x, y, s, c, t):
    rrect(ctx, x - s * 0.45, y - s * 0.15, s * 0.9, s * 0.45, s * 0.08)
    fill_stroke(ctx, "#ffb3cf")
    rrect(ctx, x - s * 0.45, y - s * 0.2, s * 0.9, s * 0.15, s * 0.07)
    fill_stroke(ctx, "#ffffff")
    for i, cx in enumerate((-0.25, 0, 0.25)):
        rrect(ctx, x + cx * s - s * 0.03, y - s * 0.42, s * 0.06, s * 0.22, s * 0.02)
        fill_stroke(ctx, ["#2f7de1", "#3cbf4a", "#9b4de0"][i], lw=2)
        fl = 1 + 0.15 * math.sin(t * 12 + i)
        ellipse(ctx, x + cx * s, y - s * 0.48, s * 0.035 * fl, s * 0.06 * fl)
        col(ctx, "#ffb81f")
        ctx.fill()


def book(ctx, x, y, s, c, t):
    for sx in (-1, 1):
        polygon(ctx, [(x, y - s * 0.25), (x + sx * s * 0.45, y - s * 0.32), (x + sx * s * 0.45, y + s * 0.25), (x, y + s * 0.32)])
        fill_stroke(ctx, "#ffffff", lw=3)
    rrect(ctx, x - s * 0.03, y - s * 0.28, s * 0.06, s * 0.6, s * 0.02)
    col(ctx, c or "#9b4de0")
    ctx.fill()
    star(ctx, x - s * 0.22, y, s * 0.1)
    fill_stroke(ctx, "#ffd21f", lw=2)
    moon(ctx, x + s * 0.22, y, s * 0.25, None, 0)


def bee(ctx, x, y, s, c, t):
    y += math.sin(t * 4 + x) * s * 0.08
    f = abs(math.sin(t * 20))
    for sx in (-1, 1):
        ellipse(ctx, x + sx * s * 0.08, y - s * 0.25, s * 0.13, s * 0.16 * (0.5 + 0.5 * f))
        col(ctx, (0.85, 0.95, 1, 0.8))
        ctx.fill_preserve()
        col(ctx, OUTLINE)
        ctx.set_line_width(2)
        ctx.stroke()
    ellipse(ctx, x, y, s * 0.33, s * 0.24)
    fill_stroke(ctx, "#ffd21f")
    ctx.save()
    ellipse(ctx, x, y, s * 0.33, s * 0.24)
    ctx.clip()
    col(ctx, OUTLINE)
    for bx in (0.0, 0.17):
        ctx.rectangle(x + bx * s, y - s * 0.3, s * 0.08, s * 0.6)
    ctx.fill()
    ctx.restore()
    eyes(ctx, x - s * 0.2, y - s * 0.04, s * 0.06, s * 0.05)


# --- hayvanlar
def cow(ctx, x, y, s, c, t):
    ellipse(ctx, x + s * 0.12, y + s * 0.15, s * 0.45, s * 0.28)
    fill_stroke(ctx, "#ffffff")
    for dx, dy, r in ((0.25, 0.1, 0.1), (0.0, 0.25, 0.08), (0.4, 0.25, 0.07)):
        ellipse(ctx, x + dx * s, y + dy * s, r * s * 1.3, r * s)
        col(ctx, "#333333")
        ctx.fill()
    for lx in (-0.15, 0.05, 0.3, 0.45):
        rrect(ctx, x + lx * s - s * 0.04, y + s * 0.3, s * 0.08, s * 0.2, s * 0.03)
        fill_stroke(ctx, "#ffffff", lw=3)
    for sx in (-1, 1):
        ellipse(ctx, x - s * 0.25 + sx * s * 0.2, y - s * 0.25, s * 0.08, s * 0.04)
        fill_stroke(ctx, "#ffffff", lw=3)
        ellipse(ctx, x - s * 0.25 + sx * s * 0.12, y - s * 0.36, s * 0.03, s * 0.07)
        fill_stroke(ctx, "#f1e0a0", lw=2)
    ellipse(ctx, x - s * 0.25, y - s * 0.15, s * 0.2, s * 0.22)
    fill_stroke(ctx, "#ffffff")
    ellipse(ctx, x - s * 0.25, y - s * 0.02, s * 0.16, s * 0.1)
    fill_stroke(ctx, "#ffb3cf", lw=3)
    eyes(ctx, x - s * 0.25, y - s * 0.2, s * 0.07, s * 0.045)


def cat(ctx, x, y, s, c, t):
    c = c or "#ffa04d"
    ctx.save()
    ctx.translate(x + s * 0.3, y + s * 0.2)
    ctx.rotate(math.sin(t * 3) * 0.3)
    ellipse(ctx, 0, -s * 0.2, s * 0.05, s * 0.22)
    fill_stroke(ctx, c, lw=3)
    ctx.restore()
    ellipse(ctx, x, y + s * 0.2, s * 0.3, s * 0.25)
    fill_stroke(ctx, c)
    for sx in (-1, 1):
        polygon(ctx, [(x + sx * s * 0.25, y - s * 0.12), (x + sx * s * 0.22, y - s * 0.4), (x + sx * s * 0.05, y - s * 0.25)])
        fill_stroke(ctx, c, lw=3)
    circle(ctx, x, y - s * 0.1, s * 0.26)
    fill_stroke(ctx, c)
    eyes(ctx, x, y - s * 0.13, s * 0.1, s * 0.055)
    polygon(ctx, [(x - s * 0.03, y - s * 0.03), (x + s * 0.03, y - s * 0.03), (x, y)])
    fill_stroke(ctx, "#ff7fa8", lw=2)
    smile(ctx, x, y + s * 0.04, s * 0.06)


def dog(ctx, x, y, s, c, t):
    c = c or "#d9a066"
    ctx.save()
    ctx.translate(x + s * 0.3, y + s * 0.1)
    ctx.rotate(math.sin(t * 10) * 0.4 + 0.6)
    ellipse(ctx, 0, -s * 0.12, s * 0.05, s * 0.14)
    fill_stroke(ctx, c, lw=3)
    ctx.restore()
    ellipse(ctx, x + s * 0.08, y + s * 0.2, s * 0.32, s * 0.22)
    fill_stroke(ctx, c)
    circle(ctx, x - s * 0.08, y - s * 0.1, s * 0.25)
    fill_stroke(ctx, c)
    for sx in (-1, 1):
        ellipse(ctx, x - s * 0.08 + sx * s * 0.24, y - s * 0.08, s * 0.08, s * 0.16)
        fill_stroke(ctx, darken(c, 0.35), lw=3)
    ellipse(ctx, x - s * 0.08, y, s * 0.12, s * 0.08)
    fill_stroke(ctx, "#fbe3c4", lw=2)
    circle(ctx, x - s * 0.08, y - s * 0.03, s * 0.04)
    col(ctx, OUTLINE)
    ctx.fill()
    eyes(ctx, x - s * 0.08, y - s * 0.15, s * 0.09, s * 0.05)


def chick(ctx, x, y, s, c, t):
    c = c or "#ffffff"
    circle(ctx, x, y + s * 0.12, s * 0.3)
    fill_stroke(ctx, c)
    circle(ctx, x - s * 0.12, y - s * 0.2, s * 0.18)
    fill_stroke(ctx, c)
    polygon(ctx, [(x - s * 0.2, y - s * 0.36), (x - s * 0.12, y - s * 0.46), (x - s * 0.05, y - s * 0.36)])
    fill_stroke(ctx, "#ef3b3b", lw=2)
    polygon(ctx, [(x - s * 0.3, y - s * 0.22), (x - s * 0.42, y - s * 0.17), (x - s * 0.3, y - s * 0.12)])
    fill_stroke(ctx, "#ff8c1a", lw=2)
    circle(ctx, x - s * 0.17, y - s * 0.23, s * 0.035)
    col(ctx, OUTLINE)
    ctx.fill()
    for lx in (-0.08, 0.08):
        limb(ctx, x + lx * s, y + s * 0.4, x + lx * s, y + s * 0.5, s * 0.03, "#ff8c1a", None)


def sheep(ctx, x, y, s, c, t):
    for i in range(10):
        a = i * 2 * math.pi / 10
        circle(ctx, x + math.cos(a) * s * 0.3, y + s * 0.15 + math.sin(a) * s * 0.18, s * 0.13)
        fill_stroke(ctx, "#ffffff", lw=3)
    ellipse(ctx, x, y + s * 0.15, s * 0.33, s * 0.2)
    col(ctx, "#ffffff")
    ctx.fill()
    for lx in (-0.18, 0.18):
        rrect(ctx, x + lx * s - s * 0.03, y + s * 0.32, s * 0.06, s * 0.16, s * 0.03)
        fill_stroke(ctx, "#555555", lw=2)
    ellipse(ctx, x - s * 0.33, y, s * 0.14, s * 0.17)
    fill_stroke(ctx, "#555555")
    eyes(ctx, x - s * 0.33, y - s * 0.03, s * 0.06, s * 0.04)


def animal_text(ctx, x, y, s, c, t, label="?"):
    text(ctx, label, x, y, s)


def blanket(ctx, x, y, s, c, t):
    """Yatak örtüsü: karakteri göğsüne kadar örter (s = genişlik)."""
    rrect(ctx, x - s * 0.5, y - s * 0.12, s, s * 0.5, s * 0.1)
    fill_stroke(ctx, c or "#7fd1c3")
    rrect(ctx, x - s * 0.5, y - s * 0.12, s, s * 0.08, s * 0.04)
    fill_stroke(ctx, "#ffffff", lw=3)
    for i in range(4):
        star(ctx, x - s * 0.36 + i * s * 0.24, y + s * 0.12 + (i % 2) * s * 0.08, s * 0.045)
        fill_stroke(ctx, "#ffd21f", lw=2)


PROPS = {
    "battaniye": blanket,
    "balon": balloon, "elma": apple, "top": ball, "araba": car, "yildiz": starp,
    "cicek": flower, "ordek": duck, "balik": fish, "kelebek": butterfly, "blok": block,
    "daire": shape("daire"), "kare": shape("kare"), "ucgen": shape("ucgen"),
    "yildizsekil": shape("yildiz"), "kalp": shape("kalp"), "dikdortgen": shape("dikdortgen"),
    "muz": banana, "portakal": orange, "uzum": grapes, "cilek": strawberry, "havuc": carrot,
    "yaprak": leaf, "kurbaga": frog, "lazimlik": potty, "klozet": toilet, "basamak": stool,
    "sabun": soap, "kopuk": bubbles, "dis_fircasi": toothbrush, "havlu": towel,
    "kulot": underpants, "cikartma": sticker, "bardak": cup, "gunes": sun, "bulut": cloud,
    "ay": moon, "gokkusagi": rainbow, "hediye": gift, "pasta": cake, "kitap": book, "ari": bee,
    "inek": cow, "kedi": cat, "kopek": dog, "tavuk": chick, "koyun": sheep,
}


def draw_prop(ctx, kind, x, y, size, color, t, label=None):
    c = COLORS.get(color, color) if color else None
    f = PROPS[kind]
    if kind == "blok":
        f(ctx, x, y, size, c, t, label)
    else:
        f(ctx, x, y, size, c, t)
