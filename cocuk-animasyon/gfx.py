"""Cairo çizim yardımcıları."""
import math
import cairo

W, H = 1280, 720
FONT = "Baloo Toddler"


def hexc(h, a=1.0):
    h = h.lstrip("#")
    return (int(h[0:2], 16) / 255, int(h[2:4], 16) / 255, int(h[4:6], 16) / 255, a)


def lighten(h, k=0.35):
    r, g, b, _ = hexc(h)
    return (r + (1 - r) * k, g + (1 - g) * k, b + (1 - b) * k, 1)


def darken(h, k=0.3):
    r, g, b, _ = hexc(h)
    return (r * (1 - k), g * (1 - k), b * (1 - k), 1)


def col(ctx, c):
    if isinstance(c, str):
        c = hexc(c)
    if len(c) == 3:
        c = (*c, 1)
    ctx.set_source_rgba(*c)


OUTLINE = "#3a2a3a"


SHADE = True  # yumuşak gölge/ışık degradesi


def _rgba(c):
    if isinstance(c, str):
        return hexc(c)
    return c if len(c) == 4 else (*c, 1)


def fill_stroke(ctx, fill, stroke=OUTLINE, lw=4):
    """Dolgu + kontur. Varsayılan kontur siyah değil, dolgu renginin koyu tonudur (profesyonel çizgi film görünümü).
    Dolguya üstten ışık, alttan gölge veren yumuşak bir degrade uygulanır."""
    r, g, b, a = _rgba(fill)
    if SHADE and a > 0.99:
        x0, y0, x1, y1 = ctx.path_extents()
        hgt = max(y1 - y0, 1)
        gr = cairo.LinearGradient(x0, y0, x0 + (x1 - x0) * 0.25, y1)
        gr.add_color_stop_rgba(0.0, r + (1 - r) * 0.22, g + (1 - g) * 0.22, b + (1 - b) * 0.22, 1)
        gr.add_color_stop_rgba(0.45, r, g, b, 1)
        gr.add_color_stop_rgba(1.0, r * 0.8, g * 0.8, b * 0.84, 1)
        ctx.set_source(gr)
    else:
        ctx.set_source_rgba(r, g, b, a)
    if stroke:
        ctx.fill_preserve()
        if stroke == OUTLINE:
            ctx.set_source_rgba(r * 0.45, g * 0.38, b * 0.45 + 0.05, 1)
            lw = lw * 0.8
        else:
            col(ctx, stroke)
        ctx.set_line_width(lw)
        ctx.set_line_join(cairo.LINE_JOIN_ROUND)
        ctx.stroke()
    else:
        ctx.fill()


def ellipse(ctx, x, y, rx, ry):
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(max(rx, 0.01), max(ry, 0.01))
    ctx.new_sub_path()
    ctx.arc(0, 0, 1, 0, 2 * math.pi)
    ctx.restore()


def circle(ctx, x, y, r):
    ctx.new_sub_path()
    ctx.arc(x, y, max(r, 0.01), 0, 2 * math.pi)


def rrect(ctx, x, y, w, h, r):
    r = min(r, w / 2, h / 2)
    ctx.new_sub_path()
    ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0)
    ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
    ctx.arc(x + r, y + r, r, math.pi, 3 * math.pi / 2)
    ctx.close_path()


def star(ctx, x, y, r, points=5, inner=0.5, rot=0):
    ctx.new_sub_path()
    for i in range(points * 2):
        a = rot - math.pi / 2 + i * math.pi / points
        rr = r if i % 2 == 0 else r * inner
        px, py = x + math.cos(a) * rr, y + math.sin(a) * rr
        if i == 0:
            ctx.move_to(px, py)
        else:
            ctx.line_to(px, py)
    ctx.close_path()


def heart(ctx, x, y, s):
    ctx.new_sub_path()
    ctx.move_to(x, y + s * 0.9)
    ctx.curve_to(x - s * 1.4, y - s * 0.1, x - s * 0.7, y - s * 1.1, x, y - s * 0.4)
    ctx.curve_to(x + s * 0.7, y - s * 1.1, x + s * 1.4, y - s * 0.1, x, y + s * 0.9)
    ctx.close_path()


def polygon(ctx, pts):
    ctx.new_sub_path()
    ctx.move_to(*pts[0])
    for p in pts[1:]:
        ctx.line_to(*p)
    ctx.close_path()


def limb(ctx, x1, y1, x2, y2, w, color, outline=OUTLINE):
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    if outline:
        if outline == OUTLINE:
            r, g, b, _ = _rgba(color)
            ctx.set_source_rgba(r * 0.45, g * 0.38, b * 0.45 + 0.05, 1)
        else:
            col(ctx, outline)
        ctx.set_line_width(w + 6)
        ctx.move_to(x1, y1)
        ctx.line_to(x2, y2)
        ctx.stroke()
    col(ctx, color)
    ctx.set_line_width(w)
    ctx.move_to(x1, y1)
    ctx.line_to(x2, y2)
    ctx.stroke()


def text(ctx, s, x, y, size, fill="#ffffff", stroke=OUTLINE, lw=None, anchor="c"):
    ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(size)
    ext = ctx.text_extents(s)
    if anchor == "c":
        tx = x - ext.width / 2 - ext.x_bearing
    elif anchor == "l":
        tx = x - ext.x_bearing
    else:
        tx = x - ext.width - ext.x_bearing
    ty = y - ext.height / 2 - ext.y_bearing
    ctx.new_path()
    ctx.move_to(tx, ty)
    ctx.text_path(s)
    if stroke:
        col(ctx, stroke)
        ctx.set_line_width(lw or max(4, size * 0.12))
        ctx.set_line_join(cairo.LINE_JOIN_ROUND)
        ctx.stroke_preserve()
    col(ctx, fill)
    ctx.fill()
    ctx.new_path()
    return ext.width


def ease_out_back(x):
    x = min(max(x, 0), 1)
    c1, c3 = 1.70158, 2.70158
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2


def ease_in_out(x):
    x = min(max(x, 0), 1)
    return 0.5 - 0.5 * math.cos(math.pi * x)


def lerp(a, b, k):
    return a + (b - a) * k
