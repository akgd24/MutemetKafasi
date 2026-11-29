"""Arka planlar. Statik kısım bir kere çizilip önbelleğe alınır, hareketli süsler her karede çizilir."""
import math
import os
import random
import cairo
from gfx import W, H, col, fill_stroke, limb, ellipse, circle, rrect, polygon, star, heart, hexc, lighten, darken, text, OUTLINE
import props as P

FLOOR_Y = 655  # karakterlerin ayak hizası


def grad(ctx, y0, y1, c0, c1):
    g = cairo.LinearGradient(0, y0, 0, y1)
    g.add_color_stop_rgba(0, *hexc(c0))
    g.add_color_stop_rgba(1, *hexc(c1))
    ctx.set_source(g)
    ctx.rectangle(0, y0, W, y1 - y0)
    ctx.fill()


def window(ctx, x, y, w, h, night=False):
    rrect(ctx, x - 12, y - 12, w + 24, h + 24, 14)
    fill_stroke(ctx, "#ffffff")
    g = cairo.LinearGradient(0, y, 0, y + h)
    if night:
        g.add_color_stop_rgba(0, *hexc("#1d2a5e"))
        g.add_color_stop_rgba(1, *hexc("#3b4a8f"))
    else:
        g.add_color_stop_rgba(0, *hexc("#7cc8ff"))
        g.add_color_stop_rgba(1, *hexc("#c9ecff"))
    rrect(ctx, x, y, w, h, 8)
    ctx.set_source(g)
    ctx.fill()
    if not night:
        P.cloud(ctx, x + w * 0.3, y + h * 0.35, w * 0.35, None, 0)
        ellipse(ctx, x + w / 2, y + h + 5, w * 0.7, h * 0.25)
        ctx.save()
        rrect(ctx, x, y, w, h, 8)
        ctx.clip()
        ellipse(ctx, x + w * 0.4, y + h * 1.05, w * 0.6, h * 0.3)
        col(ctx, "#8fd46a")
        ctx.fill()
        ctx.restore()
    col(ctx, "#ffffff")
    ctx.rectangle(x + w / 2 - 5, y, 10, h)
    ctx.rectangle(x, y + h / 2 - 5, w, 10)
    ctx.fill()
    rrect(ctx, x, y, w, h, 8)
    col(ctx, OUTLINE)
    ctx.set_line_width(4)
    ctx.stroke()


def curtains(ctx, x, y, w, h, c):
    for sx in (0, 1):
        cx = x - 40 if sx == 0 else x + w + 40
        ctx.new_path()
        ctx.move_to(cx - 35, y - 30)
        ctx.line_to(cx + 35, y - 30)
        ctx.curve_to(cx + 10, y + h * 0.5, cx + 40, y + h * 0.9, cx + 30, y + h + 30)
        ctx.line_to(cx - 30, y + h + 30)
        ctx.curve_to(cx - 40, y + h * 0.9, cx - 10, y + h * 0.5, cx - 35, y - 30)
        ctx.close_path()
        fill_stroke(ctx, c)
    rrect(ctx, x - 90, y - 42, w + 180, 16, 8)
    fill_stroke(ctx, "#9a5b2e")


def hills(ctx, base, c1, c2):
    ctx.new_path()
    ctx.move_to(0, base)
    ctx.curve_to(250, base - 120, 450, base - 60, 640, base - 40)
    ctx.curve_to(850, base - 20, 1000, base - 140, 1280, base - 60)
    ctx.line_to(1280, H)
    ctx.line_to(0, H)
    ctx.close_path()
    col(ctx, c1)
    ctx.fill()
    ctx.new_path()
    ctx.move_to(0, base + 40)
    ctx.curve_to(300, base - 20, 700, base + 60, 1280, base + 10)
    ctx.line_to(1280, H)
    ctx.line_to(0, H)
    ctx.close_path()
    col(ctx, c2)
    ctx.fill()


def tree(ctx, x, y, s, c="#3cbf4a", fruit=None):
    rrect(ctx, x - s * 0.1, y - s * 0.8, s * 0.2, s * 0.8, s * 0.05)
    fill_stroke(ctx, "#9a5b2e")
    for cx, cy, r in ((-0.3, -0.95, 0.35), (0.3, -0.95, 0.35), (0, -1.25, 0.42), (0, -0.85, 0.35)):
        circle(ctx, x + cx * s, y + cy * s, r * s)
        fill_stroke(ctx, c)
    for cx, cy, r in ((-0.3, -0.95, 0.35), (0.3, -0.95, 0.35), (0, -1.25, 0.42), (0, -0.85, 0.35)):
        circle(ctx, x + cx * s, y + cy * s, r * s - 2)
        col(ctx, c)
        ctx.fill()
    if fruit:
        for fx, fy in ((-0.3, -1.0), (0.25, -0.9), (0.05, -1.3), (0.35, -1.15), (-0.15, -0.8)):
            circle(ctx, x + fx * s, y + fy * s, s * 0.07)
            fill_stroke(ctx, fruit, lw=2)


def fence(ctx, y, c="#ffffff"):
    for x in range(-20, W + 40, 60):
        polygon(ctx, [(x, y), (x + 20, y - 20), (x + 40, y), (x + 40, y + 70), (x, y + 70)])
        fill_stroke(ctx, c, lw=3)
    rrect(ctx, -10, y + 15, W + 20, 14, 5)
    fill_stroke(ctx, c, lw=3)
    rrect(ctx, -10, y + 45, W + 20, 14, 5)
    fill_stroke(ctx, c, lw=3)


def wallpaper_dots(ctx, top, bottom, c):
    col(ctx, c)
    for yy in range(top + 30, bottom, 70):
        for xx in range(30 + (35 if (yy // 70) % 2 else 0), W, 70):
            circle(ctx, xx, yy, 6)
            ctx.fill()


def floor_wood(ctx, y0):
    grad(ctx, y0, H, "#e0a86e", "#c98c52")
    col(ctx, (0.45, 0.25, 0.1, 0.25))
    ctx.set_line_width(2)
    for yy in range(y0 + 25, H, 30):
        ctx.move_to(0, yy)
        ctx.line_to(W, yy)
    ctx.stroke()
    col(ctx, (0.45, 0.25, 0.1, 0.4))
    ctx.rectangle(0, y0, W, 8)
    ctx.fill()


# ---------------------------------------------------------------- sahneler
def bg_salon(ctx):
    grad(ctx, 0, 520, "#ffeccc", "#ffe0b0")
    wallpaper_dots(ctx, 0, 500, (1, 0.8, 0.6, 0.35))
    floor_wood(ctx, 520)
    window(ctx, 520, 90, 240, 200)
    curtains(ctx, 520, 90, 240, 200, "#7fd1c3")
    # tablo
    rrect(ctx, 130, 110, 170, 130, 8)
    fill_stroke(ctx, "#ffffff")
    rrect(ctx, 145, 125, 140, 100, 6)
    col(ctx, "#bfe8ff")
    ctx.fill()
    P.sun(ctx, 190, 165, 60, None, 0)
    P.flower(ctx, 255, 175, 50, "#ff6fb1", 0)
    # raf
    rrect(ctx, 960, 170, 220, 18, 6)
    fill_stroke(ctx, "#9a5b2e")
    P.block(ctx, 1000, 145, 50, "#ef3b3b", 0, "A")
    P.block(ctx, 1050, 145, 50, "#2f7de1", 0, "B")
    P.ball(ctx, 1120, 145, 50, "#ffd21f", 0)
    # halı
    ellipse(ctx, 640, 640, 560, 70)
    fill_stroke(ctx, "#ffb3cf")
    ellipse(ctx, 640, 640, 470, 52)
    col(ctx, "#ffd1e3")
    ctx.fill()
    # koltuk (arkada, sol)
    rrect(ctx, 30, 380, 300, 90, 30)
    fill_stroke(ctx, "#8f7be8")
    rrect(ctx, 50, 440, 260, 90, 20)
    fill_stroke(ctx, "#a593ff")
    rrect(ctx, 10, 420, 60, 120, 24)
    fill_stroke(ctx, "#8f7be8")
    rrect(ctx, 290, 420, 60, 120, 24)
    fill_stroke(ctx, "#8f7be8")
    # bitki
    polygon(ctx, [(1130, 520), (1210, 520), (1195, 440), (1145, 440)])
    fill_stroke(ctx, "#ff8c1a")
    for a in (-0.6, -0.2, 0.2, 0.6):
        ctx.save()
        ctx.translate(1170, 440)
        ctx.rotate(a)
        ellipse(ctx, 0, -55, 18, 55)
        fill_stroke(ctx, "#3cbf4a", lw=3)
        ctx.restore()


def bg_bahce(ctx):
    grad(ctx, 0, 520, "#6cc6ff", "#d4f1ff")
    hills(ctx, 470, "#9ee07a", "#7fd15a")
    tree(ctx, 120, 470, 200, "#47b84f", "#ef3b3b")
    tree(ctx, 1150, 460, 230, "#3aa845")
    fence(ctx, 420)
    for i in range(18):
        rnd = random.Random(i)
        x = rnd.randint(20, 1260)
        y = rnd.randint(560, 700)
        cc = rnd.choice(["#ff6fb1", "#ffd21f", "#ffffff", "#9b4de0", "#ef3b3b"])
        for j in range(5):
            a = j * 2 * math.pi / 5
            circle(ctx, x + math.cos(a) * 7, y + math.sin(a) * 7, 6)
            col(ctx, cc)
            ctx.fill()
        circle(ctx, x, y, 4)
        col(ctx, "#ffb81f")
        ctx.fill()


def bg_park(ctx):
    grad(ctx, 0, 520, "#7fd0ff", "#e0f6ff")
    hills(ctx, 480, "#a8e68a", "#8cd96b")
    tree(ctx, 1180, 470, 220, "#47b84f")
    tree(ctx, 80, 480, 180, "#3aa845")
    # kaydırak
    rrect(ctx, 880, 300, 16, 200, 6)
    fill_stroke(ctx, "#ef3b3b")
    rrect(ctx, 960, 300, 16, 200, 6)
    fill_stroke(ctx, "#ef3b3b")
    for yy in (340, 380, 420, 460):
        rrect(ctx, 880, yy, 96, 10, 4)
        fill_stroke(ctx, "#ffd21f", lw=3)
    rrect(ctx, 870, 290, 116, 18, 6)
    fill_stroke(ctx, "#2f7de1")
    ctx.new_path()
    ctx.move_to(976, 295)
    ctx.curve_to(1050, 320, 1060, 470, 1110, 500)
    ctx.line_to(1110, 520)
    ctx.curve_to(1040, 500, 1030, 340, 976, 320)
    ctx.close_path()
    fill_stroke(ctx, "#ffd21f")
    # salıncak
    for x in (200, 400):
        limb(ctx, x, 280, x + (20 if x == 200 else -20), 500, 14, "#9b4de0")
    limb(ctx, 200, 280, 400, 280, 16, "#9b4de0")
    # kum havuzu / yol
    ellipse(ctx, 640, 690, 700, 90)
    col(ctx, "#f3d9a4")
    ctx.fill()


def bg_banyo(ctx):
    grad(ctx, 0, 520, "#d8f1ff", "#c4e8ff")
    col(ctx, (1, 1, 1, 0.6))
    ctx.set_line_width(3)
    for yy in range(0, 520, 60):
        ctx.move_to(0, yy)
        ctx.line_to(W, yy)
    for xx in range(0, W, 60):
        ctx.move_to(xx, 0)
        ctx.line_to(xx, 520)
    ctx.stroke()
    # zemin: dama
    col(ctx, "#ffffff")
    ctx.rectangle(0, 520, W, 200)
    ctx.fill()
    col(ctx, "#a8dcff")
    for i, yy in enumerate(range(520, H, 50)):
        for xx in range(-50 + (50 if i % 2 else 0), W, 100):
            ctx.rectangle(xx, yy, 50, 50)
    ctx.fill()
    # lavabo ve ayna (sol)
    rrect(ctx, 95, 120, 170, 190, 80)
    fill_stroke(ctx, "#ffffff")
    rrect(ctx, 110, 135, 140, 160, 70)
    col(ctx, "#e6f8ff")
    ctx.fill()
    polygon(ctx, [(130, 175), (160, 150), (170, 160), (140, 185)])
    col(ctx, (1, 1, 1, 0.9))
    ctx.fill()
    rrect(ctx, 165, 400, 30, 160, 8)
    fill_stroke(ctx, "#ffffff")
    rrect(ctx, 80, 360, 200, 60, 26)
    fill_stroke(ctx, "#ffffff")
    rrect(ctx, 170, 330, 20, 40, 6)
    fill_stroke(ctx, "#c8d0dc", lw=3)
    rrect(ctx, 150, 326, 40, 14, 6)
    fill_stroke(ctx, "#c8d0dc", lw=3)
    P.soap(ctx, 245, 350, 45, "#ff9fd0", 0)
    # havlu askısı
    rrect(ctx, 330, 250, 130, 10, 5)
    fill_stroke(ctx, "#c8d0dc", lw=3)
    P.towel(ctx, 395, 320, 120, "#ffd21f", 0)
    # klozet (sağ)
    P.toilet(ctx, 1080, 600, 230, None, 0)
    P.stool(ctx, 1080, 640, 160, "#3cbf4a", 0)
    # tuvalet kâğıdı
    circle(ctx, 1225, 420, 26)
    fill_stroke(ctx, "#ffffff")
    circle(ctx, 1225, 420, 8)
    col(ctx, "#c8d0dc")
    ctx.fill()
    # küvet ipucu (orta arka)
    rrect(ctx, 560, 380, 300, 120, 50)
    fill_stroke(ctx, "#ffffff")
    for i in range(6):
        circle(ctx, 600 + i * 45, 385 - (i % 2) * 10, 24)
        fill_stroke(ctx, "#f4fbff", lw=2)
    P.duck(ctx, 760, 352, 60, "#ffd21f", 0)


def bg_mutfak(ctx):
    grad(ctx, 0, 520, "#fff6c2", "#ffefa0")
    col(ctx, (1, 1, 1, 0.5))
    for yy in range(250, 380, 40):
        for xx in range(0, W, 40):
            if (xx // 40 + yy // 40) % 2:
                ctx.rectangle(xx, yy, 40, 40)
    ctx.fill()
    floor_wood(ctx, 520)
    # üst dolaplar
    for x in (60, 230, 870, 1040):
        rrect(ctx, x, 40, 160, 160, 12)
        fill_stroke(ctx, "#7fd1c3")
        circle(ctx, x + 140, 170, 7)
        fill_stroke(ctx, "#ffffff", lw=2)
    window(ctx, 510, 70, 260, 170)
    # tezgah
    rrect(ctx, 0, 380, W, 26, 6)
    fill_stroke(ctx, "#f4f0fa")
    rrect(ctx, 0, 404, W, 120, 0)
    fill_stroke(ctx, "#7fd1c3")
    for x in range(40, W, 200):
        rrect(ctx, x, 420, 170, 90, 10)
        col(ctx, (1, 1, 1, 0.3))
        ctx.fill()
    # buzdolabı
    rrect(ctx, 1110, 140, 150, 380, 22)
    fill_stroke(ctx, "#ffffff")
    ctx.move_to(1110, 300)
    ctx.line_to(1260, 300)
    col(ctx, OUTLINE)
    ctx.set_line_width(4)
    ctx.stroke()
    rrect(ctx, 1130, 240, 12, 50, 6)
    fill_stroke(ctx, "#c8d0dc", lw=2)
    P.starp(ctx, 1200, 220, 50, "#ff6fb1", 0)
    P.heart(ctx, 1190, 380, 18)
    fill_stroke(ctx, "#ef3b3b", lw=3)
    # tezgah üstü
    P.cup(ctx, 120, 350, 50, "#ef3b3b", 0)
    P.apple(ctx, 330, 355, 50, None, 0)
    P.banana(ctx, 400, 360, 60, None, 0)


def bg_yatak(ctx):
    grad(ctx, 0, 520, "#3a4a9a", "#5466b8")
    col(ctx, (1, 1, 0.8, 0.35))
    rnd = random.Random(7)
    for i in range(40):
        star(ctx, rnd.randint(0, W), rnd.randint(0, 500), rnd.randint(5, 10))
        ctx.fill()
    grad(ctx, 520, H, "#7a6ad0", "#6656c0")
    window(ctx, 760, 80, 220, 200, night=True)
    curtains(ctx, 760, 80, 220, 200, "#b39ddb")
    # yatak
    rrect(ctx, 60, 300, 40, 240, 12)
    fill_stroke(ctx, "#ffb3cf")
    rrect(ctx, 60, 420, 520, 100, 26)
    fill_stroke(ctx, "#ffffff")
    rrect(ctx, 200, 400, 380, 120, 30)
    fill_stroke(ctx, "#7fd1c3")
    for i in range(5):
        P.starp(ctx, 250 + i * 70, 450 + (i % 2) * 20, 38, "#ffd21f", 0)
    rrect(ctx, 90, 380, 120, 60, 26)
    fill_stroke(ctx, "#ffffff")
    rrect(ctx, 540, 380, 40, 150, 12)
    fill_stroke(ctx, "#ffb3cf")
    # gece lambası
    rrect(ctx, 1110, 440, 90, 80, 10)
    fill_stroke(ctx, "#ffb3cf")
    polygon(ctx, [(1120, 360), (1190, 360), (1210, 420), (1100, 420)])
    fill_stroke(ctx, "#fff3a0")
    rrect(ctx, 1148, 418, 14, 24, 4)
    fill_stroke(ctx, "#ffffff", lw=2)


def bg_ciftlik(ctx):
    grad(ctx, 0, 520, "#8fd8ff", "#e8f8ff")
    hills(ctx, 470, "#b5e48c", "#99d66e")
    # ahır
    polygon(ctx, [(880, 470), (880, 260), (1030, 170), (1180, 260), (1180, 470)])
    fill_stroke(ctx, "#e04a3a")
    polygon(ctx, [(860, 270), (1030, 150), (1200, 270), (1180, 280), (1030, 175), (880, 280)])
    fill_stroke(ctx, "#ffffff")
    rrect(ctx, 975, 340, 110, 130, 6)
    fill_stroke(ctx, "#ffffff")
    ctx.move_to(975, 340)
    ctx.line_to(1085, 470)
    ctx.move_to(1085, 340)
    ctx.line_to(975, 470)
    col(ctx, OUTLINE)
    ctx.set_line_width(4)
    ctx.stroke()
    rrect(ctx, 1000, 230, 60, 50, 8)
    fill_stroke(ctx, "#ffd21f")
    # saman
    for x, y in ((820, 470), (770, 480)):
        rrect(ctx, x - 50, y - 40, 100, 60, 18)
        fill_stroke(ctx, "#f7d36b")
    tree(ctx, 120, 470, 190, "#47b84f", "#ff8c1a")
    fence(ctx, 430, "#e6c79a")


def bg_oyun(ctx):
    grad(ctx, 0, 520, "#e8e0ff", "#d9ceff")
    col(ctx, (1, 1, 1, 0.5))
    rnd = random.Random(3)
    for i in range(25):
        star(ctx, rnd.randint(0, W), rnd.randint(0, 480), rnd.randint(8, 16))
        ctx.fill()
    grad(ctx, 520, H, "#9ee0c9", "#7fd1b0")
    # yapboz paspas
    cols = ["#ef3b3b", "#2f7de1", "#ffd21f", "#3cbf4a"]
    for i, xx in enumerate(range(140, 1140, 125)):
        for j, yy in enumerate((560, 640)):
            rrect(ctx, xx, yy, 120, 76, 8)
            col(ctx, lighten(cols[(i + j) % 4], 0.55))
            ctx.fill()
    # raflar
    for y in (150, 300):
        rrect(ctx, 60, y, 300, 16, 6)
        fill_stroke(ctx, "#9a5b2e")
        rrect(ctx, 920, y, 300, 16, 6)
        fill_stroke(ctx, "#9a5b2e")
    P.car(ctx, 140, 125, 70, "#ef3b3b", 0)
    P.ball(ctx, 260, 120, 60, "#3cbf4a", 0)
    P.block(ctx, 980, 120, 50, "#ffd21f", 0, "1")
    P.block(ctx, 1035, 120, 50, "#ef3b3b", 0, "2")
    P.block(ctx, 1090, 120, 50, "#2f7de1", 0, "3")
    P.book(ctx, 1170, 270, 70, "#9b4de0", 0)
    P.duck(ctx, 120, 270, 60, "#ffd21f", 0)
    P.starp(ctx, 240, 270, 60, "#ff6fb1", 0)
    P.gift(ctx, 1000, 270, 60, "#3cbf4a", 0)
    # yazı tahtası
    rrect(ctx, 470, 90, 340, 230, 16)
    fill_stroke(ctx, "#9a5b2e")
    rrect(ctx, 488, 108, 304, 194, 8)
    col(ctx, "#2f6b4f")
    ctx.fill()


def bg_sahne(ctx):
    """Şarkı ve öğrenme sahnesi: ışınlı renkli arka plan."""
    g = cairo.RadialGradient(640, 360, 50, 640, 360, 800)
    g.add_color_stop_rgba(0, *hexc("#fff7d6"))
    g.add_color_stop_rgba(1, *hexc("#ffc8e4"))
    ctx.set_source(g)
    ctx.paint()
    grad(ctx, 560, H, "#ffe08a", "#ffcf5a")
    col(ctx, (1, 0.7, 0.3, 0.6))
    ctx.rectangle(0, 556, W, 8)
    ctx.fill()


def bg_title(ctx):
    g = cairo.LinearGradient(0, 0, 0, H)
    g.add_color_stop_rgba(0, *hexc("#6cc6ff"))
    g.add_color_stop_rgba(1, *hexc("#c9f0ff"))
    ctx.set_source(g)
    ctx.paint()
    hills(ctx, 560, "#9ee07a", "#7fd15a")


BACKGROUNDS = {
    "salon": bg_salon, "bahce": bg_bahce, "park": bg_park, "banyo": bg_banyo,
    "mutfak": bg_mutfak, "yatak": bg_yatak, "ciftlik": bg_ciftlik, "oyun": bg_oyun,
    "sahne": bg_sahne, "title": bg_title,
}

_cache = {}


def depth_of_field(surf, radius=1.8, sat=0.88, haze=0.06):
    """Arka planı hafif flu ve soluk yapar: karakterler öne çıkar, derinlik hissi oluşur."""
    import numpy as np
    from PIL import Image, ImageFilter, ImageEnhance
    surf.flush()
    buf = np.ndarray((H, W, 4), dtype=np.uint8, buffer=surf.get_data()).copy()
    img = Image.fromarray(buf[:, :, [2, 1, 0]])
    img = img.filter(ImageFilter.GaussianBlur(radius))
    img = ImageEnhance.Color(img).enhance(sat)
    arr = np.asarray(img).astype(np.float32)
    # üstte hafif açık pus (hava perspektifi)
    ramp = np.linspace(haze, 0, H, dtype=np.float32)[:, None, None]
    arr = arr * (1 - ramp) + 255 * ramp
    out = np.zeros((H, W, 4), dtype=np.uint8)
    out[:, :, :3] = arr[:, :, [2, 1, 0]].clip(0, 255).astype(np.uint8)
    out[:, :, 3] = 255
    s2 = cairo.ImageSurface.create_for_data(bytearray(out.tobytes()), cairo.FORMAT_ARGB32, W, H, W * 4)
    res = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    c = cairo.Context(res)
    c.set_source_surface(s2, 0, 0)
    c.paint()
    return res


IMG_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "varliklar", "arka_plan")
IMG_MAP = {"sahne": "bahce", "title": "bahce"}


def image_background(name):
    import ayarlar
    if not ayarlar.AI_GORSELLER:
        return None
    p = os.path.join(IMG_DIR, IMG_MAP.get(name, name) + ".jpg")
    return p if os.path.exists(p) else None


def background(name):
    if name not in _cache and image_background(name):
        import numpy as np
        from PIL import Image, ImageFilter
        im = Image.open(image_background(name)).convert("RGB").resize((W, H), Image.LANCZOS)
        im = im.filter(ImageFilter.GaussianBlur(0.8))
        a = np.asarray(im)
        out = np.zeros((H, W, 4), np.uint8)
        out[:, :, 0], out[:, :, 1], out[:, :, 2], out[:, :, 3] = a[:, :, 2], a[:, :, 1], a[:, :, 0], 255
        s0 = cairo.ImageSurface.create_for_data(bytearray(out.tobytes()), cairo.FORMAT_ARGB32, W, H, W * 4)
        s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
        c = cairo.Context(s)
        c.set_source_surface(s0, 0, 0)
        c.paint()
        _cache[name] = s
    if name not in _cache:
        s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
        c = cairo.Context(s)
        BACKGROUNDS[name](c)
        if name not in ("title",):
            s = depth_of_field(s)
        _cache[name] = s
    return _cache[name]


def draw_dynamic(ctx, name, t):
    """Her karede değişen süsler."""
    if image_background(name):
        if name in ("bahce", "park", "sahne", "title"):
            P.butterfly(ctx, 300 + 120 * math.sin(t * 0.4), 380 + 40 * math.sin(t * 1.3), 40, "#ff6fb1", t)
        return
    if name in ("bahce", "park", "ciftlik", "title"):
        if name != "title":
            P.sun(ctx, 1110 if name != "ciftlik" else 640, 95, 130, None, t)
        for i, (y, sp, s) in enumerate(((80, 14, 170), (160, 9, 130), (60, 11, 120))):
            x = (i * 520 + t * sp) % (W + 400) - 200
            P.cloud(ctx, x, y, s, None, t)
        if name in ("bahce", "park"):
            P.butterfly(ctx, 300 + 120 * math.sin(t * 0.4), 380 + 40 * math.sin(t * 1.3), 50, "#ff6fb1", t)
        if name == "bahce":
            P.butterfly(ctx, 900 + 100 * math.sin(t * 0.33 + 2), 330 + 50 * math.sin(t * 1.1), 44, "#9b4de0", t)
    elif name == "yatak":
        P.moon(ctx, 870, 180, 110, None, t)
        for i in range(6):
            a = 0.3 + 0.7 * abs(math.sin(t * 1.3 + i * 1.7))
            star(ctx, 140 + i * 190, 60 + (i % 3) * 50, 10 + 4 * a)
            col(ctx, (1, 0.95, 0.5, a))
            ctx.fill()
    elif name == "sahne":
        ctx.save()
        ctx.translate(640, 330)
        ctx.rotate(t * 0.08)
        for i in range(16):
            ctx.rotate(math.pi / 8)
            polygon(ctx, [(0, 0), (-90, -900), (90, -900)])
            col(ctx, (1, 1, 1, 0.22 if i % 2 else 0.0))
            ctx.fill()
        ctx.restore()
        rnd = random.Random(1)
        for i in range(14):
            bx = rnd.randint(0, W)
            by = (rnd.randint(0, 560) - t * (10 + i)) % 600
            r = rnd.randint(10, 30)
            circle(ctx, bx, by, r)
            cc = hexc(rnd.choice(["#ef3b3b", "#2f7de1", "#ffd21f", "#3cbf4a", "#9b4de0", "#ff6fb1"]))
            col(ctx, (*cc[:3], 0.18))
            ctx.fill()
    elif name == "salon":
        P.cloud(ctx, 560 + (t * 8) % 200, 140, 60, None, t)
    elif name == "banyo":
        P.bubbles(ctx, 700, 380, 140, None, t)
