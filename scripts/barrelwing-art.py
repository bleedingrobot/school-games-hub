#!/usr/bin/env python3
"""
Barrelwing's own pictures (public domain, made for School Games Hub), drawn as pixel sheets the game's size:

    python3 scripts/barrelwing-art.py && node scripts/barrelwing-engine.mjs

They take the place of the original's "Sideview Fantasy" sheets, whose licence doesn't clearly allow a web game: the fox, the
rabbit, the frog, the bird, the drake, the storm wisp, the Storm Baron (from our painting, engine/paint/cast/baron.webp), the
storm sky (engine/paint/places/storm.webp), the clouds, the gems and every flash and swipe. Pip and Mallow stay (SunnyLand, CC0).
Everything is drawn eight times too big and read back one pixel in eight, so the edges are crisp.
"""
import math
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent / 'src/games/barrelwing/engine'
OUT = ROOT / 'public/assets'
S = 8
INK = (43, 24, 38, 255)


class Pen:
    """A frame w by h, drawn at S times the size in frame pixels."""

    def __init__(self, w, h):
        self.w, self.h = w, h
        self.im = Image.new('RGBA', (w * S, h * S))
        self.d = ImageDraw.Draw(self.im)

    def oval(self, x, y, rx, ry, c, turn=0):
        if turn:
            pts = []
            for i in range(40):
                a = i / 40 * math.tau
                px, py = math.cos(a) * rx, math.sin(a) * ry
                t = math.radians(turn)
                pts.append((x + px * math.cos(t) - py * math.sin(t), y + px * math.sin(t) + py * math.cos(t)))
            self.poly(pts, c)
        else:
            self.d.ellipse([(x - rx) * S, (y - ry) * S, (x + rx) * S, (y + ry) * S], fill=c)

    def poly(self, pts, c):
        self.d.polygon([(x * S, y * S) for x, y in pts], fill=c)

    def line(self, pts, c, w):
        pts = [(x * S, y * S) for x, y in pts]
        self.d.line(pts, fill=c, width=max(1, round(w * S)), joint='curve')
        for x, y in (pts[0], pts[-1]):
            r = w * S / 2
            self.d.ellipse([x - r, y - r, x + r, y + r], fill=c)

    def small(self, outline=INK, turn=0, about=None, scale=(1, 1), shift=(0, 0)):
        im = self.im
        if turn or scale != (1, 1) or shift != (0, 0):
            cx, cy = [v * S for v in (about or (self.w / 2, self.h / 2))]
            t = math.radians(turn)
            sx, sy = scale
            # Where each finished pixel comes from.
            a, b = math.cos(t) / sx, math.sin(t) / sx
            c, d = -math.sin(t) / sy, math.cos(t) / sy
            ox, oy = cx + shift[0] * S, cy + shift[1] * S
            im = im.transform(im.size, Image.AFFINE, (a, b, cx - a * ox - b * oy, c, d, cy - c * ox - d * oy), Image.NEAREST)
        im = im.transform((self.w, self.h), Image.AFFINE, (S, 0, S / 2, 0, S, S / 2), Image.NEAREST)
        return edged(im, outline) if outline else im


def edged(im, ink=INK):
    """One dark pixel all round."""
    out = im.copy()
    src, dst = im.load(), out.load()
    for y in range(im.height):
        for x in range(im.width):
            if src[x, y][3] > 127:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                a, b = x + dx, y + dy
                if 0 <= a < im.width and 0 <= b < im.height and src[a, b][3] > 127:
                    dst[x, y] = ink
                    break
    return out


def sheet(frames, path):
    w, h = frames[0].size
    im = Image.new('RGBA', (w * len(frames), h))
    for i, f in enumerate(frames):
        im.paste(f, (i * w, 0))
    im.save(OUT / path)


# ------------------------------------------------------------------ the couriers (57 x 45, feet at 35, facing right)
LOOKS = {
    'fenn': dict(fur=(236, 118, 44), dark=(181, 74, 28), pale=(255, 232, 200), scarf=(255, 206, 58), foot=(92, 48, 40)),
    'clover': dict(fur=(176, 126, 86), dark=(130, 86, 58), pale=(250, 236, 212), scarf=(70, 168, 92), foot=(130, 86, 58)),
    'reed': dict(fur=(96, 196, 72), dark=(56, 140, 58), pale=(238, 242, 178), scarf=(116, 204, 246), foot=(56, 140, 58)),
}


def courier(kind, bob=0, legs=(0, 0), arms=(0, 0), tail=0, ears=0, turn=0, crouch=0, hurt=False, kick=0, tuck=False, blink=False, shift=(0, 0)):
    """legs, arms: how far forward each is, in pixels. crouch: how far the body sinks. kick: how far the front leg shoots out."""
    c = LOOKS[kind]
    p = Pen(57, 45)
    cx, floor = 27, 35
    hip = floor - 6 + crouch * .5
    by = hip - 4 + bob + crouch * .4
    hx, hy = cx + 2 + crouch * .5, by - 9 + bob * .6 + crouch * .5
    # tail
    if kind == 'fenn':
        tx, ty = cx - 13, by + 1 - tail
        p.line([(cx - 4, hip - 1), (cx - 9, hip), (tx, ty)], c['fur'], 5)
        p.oval(tx - 1, ty - 2, 5.2, 4, c['fur'], -38 + tail * 6)
        p.oval(tx - 4, ty - 4.5, 3, 2.6, c['pale'], -38)
    elif kind == 'clover':
        p.oval(cx - 7, hip - 1, 2.8, 2.8, c['pale'])
    # far arm and leg
    if not tuck:
        p.line([(cx - 1, hip), (cx - 1 + legs[1], floor - 1.4)], c['dark'], 3)
        p.line([(cx - 1 + legs[1], floor - 1.2), (cx + 2 + legs[1], floor - 1.2)], c['foot'], 2.2)
    p.line([(cx + 2, by - 1), (cx + 3 + arms[1], by + 3 - abs(arms[1]) * .5)], c['dark'], 2.4)
    # body
    p.oval(cx, by + .5, 6, 6.6 - crouch * .3, c['fur'])
    p.oval(cx + 2, by + 1.4, 3.8, 5, c['pale'])
    # near leg
    if kick:
        p.line([(cx + 1, hip - 1), (cx + 5 + kick * .5, hip - 2), (cx + 6 + kick, hip - 3)], c['fur'], 3.6)
        p.line([(cx + 6 + kick, hip - 5), (cx + 6 + kick, hip - 1)], c['foot'], 2.6)
    elif tuck:
        p.oval(cx + 3, hip + 1, 4, 2.6, c['fur'])
        p.oval(cx + 6, hip + 2.4, 2.4, 1.5, c['foot'])
    else:
        p.line([(cx + 1.5, hip), (cx + 1.5 + legs[0], floor - 1.4)], c['fur'], 3.4)
        p.line([(cx + 1.5 + legs[0], floor - 1.2), (cx + 5 + legs[0], floor - 1.2)], c['foot'], 2.4)
    # ears behind the head
    if kind == 'clover':
        for dx, lean in ((-3.4, -14), (0.6, 4)):
            a = math.radians(lean - ears * 9)
            ex, ey = hx + dx + math.sin(a) * 5, hy - 5 - math.cos(a) * 3.6
            p.oval(ex, ey, 2, 4.9, c['fur'], math.degrees(a))
            p.oval(ex + .3, ey + .6, .8, 3.1, (240, 170, 160), math.degrees(a))
    if kind == 'fenn':
        for dx in (-4, 2.6):
            p.poly([(hx + dx - 2.4, hy - 3), (hx + dx - .4 - ears * .5, hy - 10.4), (hx + dx + 3, hy - 3.6)], c['fur'])
            p.poly([(hx + dx - 1.1, hy - 7), (hx + dx - .4 - ears * .5, hy - 10.4), (hx + dx + 1, hy - 7)], (70, 38, 40))
    # head
    if kind == 'reed':
        p.oval(hx, hy + .8, 7.4, 5, c['fur'])
        p.oval(hx + 1.6, hy + 3, 5.4, 2.6, c['pale'])
        for dx in (-3, 3.4):
            p.oval(hx + dx, hy - 4, 2.9, 2.9, c['fur'])
    else:
        p.oval(hx, hy, 6.6, 5.8, c['fur'])
        p.oval(hx + 4, hy + 2.2, 3.7, 2.7, c['pale'])
        p.oval(hx + 7.2, hy + 1, 1.2, 1.1, (45, 26, 40))
    # scarf, flying back
    p.line([(hx - 5, hy + 5.6), (hx + 4, hy + 6.2)], c['scarf'], 2.6)
    p.line([(hx - 5, hy + 5.6), (hx - 9, hy + 5.4 + ears), (hx - 12, hy + 6.8 - ears)], c['scarf'], 2.2)
    if kind == 'clover':
        p.oval(hx + .4, hy - 4.6, 6, 2.6, c['scarf'])
        p.line([(hx + 4, hy - 3.4), (hx + 8, hy - 3)], (44, 120, 66), 1.5)
    # eyes
    eyes = [(hx - 2.6, hy - 4.2), (hx + 3.8, hy - 4.2)] if kind == 'reed' else [(hx + 2.4, hy - .8)]
    for ex, ey in eyes:
        if hurt:
            p.line([(ex - 1.3, ey - 1.3), (ex + 1.3, ey + 1.3)], INK, .9)
            p.line([(ex - 1.3, ey + 1.3), (ex + 1.3, ey - 1.3)], INK, .9)
        elif blink:
            p.line([(ex - 1.4, ey), (ex + 1.4, ey)], INK, 1)
        else:
            p.oval(ex, ey, 1.9, 2.1, (255, 255, 255))
            p.oval(ex + .7, ey + .1, 1.1, 1.5, (30, 20, 40))
    if kind == 'reed':
        p.line([(hx - 2, hy + 1.6), (hx + 3, hy + 2.2), (hx + 6, hy + 1)], (40, 90, 46), .9)
    # near arm
    p.line([(cx - 1, by - 2), (cx + 1 + arms[0], by + 3 - abs(arms[0]) * .7)], c['fur'], 2.6)
    if hurt:
        for x, y in ((hx - 9, hy - 5), (hx + 9, hy - 6)):
            p.poly([(x, y - 2.5), (x + 1, y - 1), (x + 2.5, y), (x + 1, y + 1), (x, y + 2.5), (x - 1, y + 1), (x - 2.5, y), (x - 1, y - 1)], (255, 236, 130))
    return p.small(turn=turn, about=(cx, by), shift=shift)


def courier_sheet(kind):
    f = []
    for i in range(8):
        f.append(courier(kind, bob=-.9 * (math.sin(i / 8 * math.tau) > 0), tail=round(2 * math.sin(i / 8 * math.tau)), ears=.5 * math.sin(i / 8 * math.tau), blink=i == 6))
    for i in range(6):
        a = i / 6 * math.tau
        f.append(courier(kind, bob=-abs(math.sin(a)) * 1.8, legs=(6.5 * math.cos(a), -6.5 * math.cos(a)), arms=(-5 * math.cos(a), 5 * math.cos(a)), tail=2 + 2 * math.sin(a), ears=1.4, turn=8))
    f.append(courier(kind, legs=(3, -5), arms=(6, 5), ears=-1.4, tail=-3, turn=-14, shift=(0, -2)))
    f.append(courier(kind, tuck=True, arms=(5, 6), ears=-1, tail=-2, turn=-6, shift=(0, -3)))
    f.append(courier(kind, tuck=True, arms=(4, 5), ears=1, tail=3, turn=8, shift=(0, -3)))
    f.append(courier(kind, legs=(4, -3), arms=(-6, 6), ears=2, tail=5, turn=4, shift=(0, -2)))
    f.append(courier(kind, hurt=True, arms=(-7, 7), legs=(3, -3), ears=2, turn=-14))
    f.append(courier(kind, hurt=True, arms=(-6, 8), legs=(5, -2), ears=-1, turn=-22, shift=(0, -1)))
    f.append(courier(kind, crouch=7, legs=(3, -3), ears=1.6, tail=-1))
    f.append(courier(kind, crouch=8, legs=(3.5, -3.5), ears=2, tail=-2))
    if kind == 'reed':
        f.append(courier(kind, crouch=5, legs=(-3, -5), arms=(-6, -3), turn=-8))
        f.append(courier(kind, kick=9, legs=(0, -4), arms=(-7, -5), turn=-6, shift=(2, -2)))
        f.append(courier(kind, kick=12, legs=(0, -6), arms=(-8, -6), turn=6, shift=(3, -3)))
        f.append(courier(kind, tuck=True, arms=(4, 5), turn=10, shift=(1, -1)))
    sheet(f, f'sprites/{kind}.png')


# ------------------------------------------------------------------ baddies
def bird():
    """A round grumpy post bird (32 x 32, facing right)."""
    f = []
    for i in range(7):
        a = math.sin(i / 7 * math.tau)
        p = Pen(32, 32)
        y = 19 - a
        far = [(14, y - 2), (9, y - 9 * a - 3), (4, y - 11 * a - 1), (9, y + 2)]
        p.poly(far, (142, 76, 60))
        p.poly([(8, y), (1, y - 3), (2, y + 1), (1, y + 4), (8, y + 3)], (170, 66, 52))
        p.oval(15, y, 8.4, 7.4, (222, 92, 66))
        p.oval(17, y + 3, 5.8, 4, (255, 224, 176))
        p.oval(21, y - 3.4, 3, 3.2, (255, 255, 255))
        p.oval(22, y - 3, 1.4, 1.9, (32, 20, 40))
        p.line([(18, y - 7), (23.6, y - 5.2)], (92, 34, 42), 1.6)
        p.poly([(23, y - 1.6), (29.6, y + .6), (23, y + 3)], (255, 190, 50))
        p.poly([(17, y - 1), (12, y - 10 * a - 2), (5, y - 13 * a + 1), (9, y + 3.5)], (176, 66, 54))
        f.append(p.small())
    sheet(f, 'sprites/bird.png')


def drake():
    """One of the Baron's little helpers (48 x 44, facing left)."""
    f = []
    for i in range(9):
        a = math.sin(i / 9 * math.tau)
        p = Pen(48, 44)
        y = 28 - a * 1.4
        teal, dark, pale = (58, 150, 170), (34, 100, 128), (222, 240, 190)
        p.poly([(22, y - 3), (28, y - 6 - 13 * a), (38, y - 7 - 14 * a), (32, y - 1)], (190, 90, 44))
        p.line([(30, y + 2), (36, y + 4 + a), (41, y + 1 + 2 * a), (44, y - 4 + 2 * a)], teal, 3.4)
        p.poly([(42, y - 4 + 2 * a), (45, y - 9 + 2 * a), (47, y - 3 + 2 * a)], (240, 140, 60))
        p.oval(24, y, 9, 7, teal)
        p.oval(22, y + 2.6, 7, 4, pale)
        for x in (20, 27):
            p.oval(x, y + 7, 2.4, 1.8, dark)
        p.oval(13, y - 5, 7, 6, teal)
        p.oval(8.4, y - 3, 4.4, 3.4, teal)
        p.oval(6, y - 4, .8, .8, dark)
        for x in (14, 18):
            p.poly([(x - 1.6, y - 9), (x + 2.6, y - 14.6), (x + 2.2, y - 8)], (255, 224, 150))
        p.oval(11.6, y - 7, 2.6, 2.8, (255, 255, 255))
        p.oval(10.8, y - 6.6, 1.3, 1.7, (32, 20, 40))
        p.line([(9, y - 10.4), (14, y - 9.4)], dark, 1.4)
        p.line([(6, y - 1), (11, y - .8)], dark, .9)
        p.poly([(25, y - 2), (22, y - 6 - 15 * a), (32, y - 6 - 18 * a), (36, y - 4 - 8 * a), (31, y)], (240, 140, 60))
        f.append(p.small())
    sheet(f, 'sprites/drake.png')


def wisp():
    """A little cross storm cloud with a tail of rain (64 x 64)."""
    f = []
    for i in range(6):
        a = math.sin(i / 6 * math.tau)
        p = Pen(64, 64)
        y = 42 + a * 1.6
        light, mid = (196, 186, 246), (142, 126, 216)
        for x, l in ((25, 5), (32, 8), (39, 5)):
            p.line([(x, y + 7), (x - 2 * a, y + 10 + l + a)], (120, 208, 250), 2)
        for x, dy, r in ((22, 2, 6.5), (42, 2, 6.5), (27, -4, 7), (37, -5, 7.6), (32, 2, 9)):
            p.oval(x, y + dy, r, r * .92, mid)
        for x, dy, r in ((22, 0, 5), (42, 0, 5), (27, -5.4, 5.6), (37, -6.4, 6.2), (32, 0, 8)):
            p.oval(x, y + dy, r, r * .86, light)
        for x in (28, 37):
            p.oval(x, y - .6, 2.5, 3, (255, 255, 255))
            p.oval(x + .5, y, 1.3, 1.9, (40, 26, 70))
        p.line([(25, y - 5), (30, y - 3.2)], (74, 58, 140), 1.5)
        p.line([(40, y - 5), (35, y - 3.2)], (74, 58, 140), 1.5)
        p.line([(30.6, y + 5), (32.5, y + 4), (34.4, y + 5)], (74, 58, 140), 1.2)
        f.append(p.small(outline=(66, 50, 128, 255)))
    sheet(f, 'sprites/wisp.png')


# ------------------------------------------------------------------ the Baron, from the painting
def small_painting(im, size, colours):
    im = im.resize(size, Image.BOX)
    alpha = im.getchannel('A').point(lambda v: 255 if v > 120 else 0)
    flat = im.convert('RGB').quantize(colours, method=Image.MAXCOVERAGE, kmeans=2, dither=Image.NONE).convert('RGBA')
    flat.putalpha(alpha)
    return flat


def baron():
    art = Image.open(ROOT / 'paint/cast/baron.webp').convert('RGBA')
    art = art.resize((450, round(art.height * 450 / art.width)), Image.LANCZOS)
    W, H = art.size
    # The wings are the only orange in the top half (the crown is yellow): lift them off so they can beat.
    wing = Image.new('L', art.size)
    src, m = art.load(), wing.load()
    for y in range(int(H * .56)):
        for x in range(W):
            r, g, b, a = src[x, y]
            if a > 100 and r > 105 and b < 75 and r > g * 1.75 and r > b * 2:
                m[x, y] = 255
    from PIL import ImageFilter
    wing = wing.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(3))
    empty = Image.new('RGBA', art.size)
    wings = Image.composite(art, empty, wing)
    body = Image.composite(empty, art, wing.filter(ImageFilter.MinFilter(3)))
    left = wings.crop((0, 0, W, H)); left.paste(empty.crop((0, 0, W - W // 2, H)), (W // 2, 0))
    right = wings.crop((0, 0, W, H)); right.paste(empty.crop((0, 0, W // 2, H)), (0, 0))
    shoulders = ((W * .285, H * .43), (W * .52, H * .45))

    def frame(beat=0, lean=0, squash=1.0, shift=0, glow=0):
        big = Image.new('RGBA', (W + 160, H + 160))
        for w, at, way in ((left, shoulders[0], 1), (right, shoulders[1], -1)):
            big.alpha_composite(w.rotate(way * beat, Image.BICUBIC, center=at), (80, 160))
        big.alpha_composite(body, (80, 160))
        if lean:
            big = big.rotate(lean, Image.BICUBIC, center=(80 + W * .45, 160 + H * .98))
        k = 47 / H
        small = small_painting(big, (round(big.width * k), round(big.height * k * squash)), 32)
        if glow:
            d = ImageDraw.Draw(small)
            x, y = (80 + W * .235) * k, (160 + H * .36) * k * squash
            for r, c in ((3.4, (255, 140, 40, 255)), (2.2, (255, 206, 70, 255)), (1.1, (255, 250, 210, 255))):
                r *= glow
                d.ellipse([x - r, y - r, x + r, y + r], fill=c)
        out = Image.new('RGBA', (208, 64))
        out.alpha_composite(edged(small), (104 - round((80 + W * .43) * k) + shift, 63 - round((160 + H * .985) * k * squash)))
        return out

    turn = lambda i, n: math.sin(i / n * math.tau)
    sheet([frame(beat=11 * turn(i, 6), squash=1 - .025 * (1 + turn(i, 6))) for i in range(6)], 'sprites/boss_idle.png')
    rear = [(0, 0, 0), (10, -5, 0), (18, -9, .5), (4, 3, 1), (-6, 7, 1.15), (-9, 7, 1), (-6, 6, 1.15)]
    sheet([frame(beat=b, lean=l, glow=g) for b, l, g in rear], 'sprites/boss_breath.png')
    sheet([frame(beat=20 * turn(i, 4), lean=9 + 3 * turn(i, 4), squash=.94) for i in range(8)], 'sprites/boss_tail.png')


# ------------------------------------------------------------------ flashes and swipes
def fireball():
    f = []
    for i in range(6):
        p = Pen(26, 29)
        a = i / 6 * math.tau
        p.poly([(16, 9), (2 + 2 * math.sin(a), 11 + math.cos(a)), (8, 14), (1 + 2 * math.cos(a), 17), (16, 20)], (255, 120, 40))
        p.oval(17, 14.5, 6.6, 6, (255, 150, 44))
        p.oval(18, 14.5, 4.6, 4.2, (255, 214, 84))
        p.oval(19 + .5 * math.sin(a), 14, 2.4, 2.3, (255, 250, 214))
        f.append(p.small(outline=(196, 62, 30, 255)))
    sheet(f, 'sprites/fireball.png')


def nova():
    """Acorn boom: a ring of light and flying acorns (64 x 96)."""
    f = []
    for i in range(16):
        t = i / 15
        p = Pen(64, 96)
        r = 4 + 27 * (1 - (1 - t) ** 2)
        fade = int(255 * (1 - t) ** .7)
        if t < .5:
            p.oval(32, 48, r * .8, r * .8, (255, 244, 190, int(230 * (1 - t * 2))))
        p.d.ellipse([(32 - r) * S, (48 - r) * S, (32 + r) * S, (48 + r) * S], outline=(255, 214, 80, fade), width=round(S * (4 * (1 - t) + .8)))
        for k in range(8):
            a = k / 8 * math.tau + .3
            x, y = 32 + math.cos(a) * r * .86, 48 + math.sin(a) * r * .86
            p.oval(x, y, 2.6 * (1 - t * .6), 2.9 * (1 - t * .6), (206, 120, 50, fade))
            p.oval(x, y - 1.6, 2.7 * (1 - t * .6), 1.3, (120, 66, 36, fade))
        f.append(p.small(outline=None))
    sheet(f, 'sprites/energy_smack.png')


def shield():
    f = []
    for i in range(8):
        p = Pen(51, 47)
        p.oval(25.5, 23.5, 17, 17, (120, 206, 255, 46))
        p.d.ellipse([8.5 * S, 6.5 * S, 42.5 * S, 40.5 * S], outline=(150, 224, 255, 255), width=int(1.4 * S))
        a = i / 8 * 360
        p.d.arc([12 * S, 10 * S, 39 * S, 37 * S], a, a + 58, fill=(255, 255, 255, 235), width=int(1.8 * S))
        p.d.arc([12 * S, 10 * S, 39 * S, 37 * S], a + 180, a + 205, fill=(255, 255, 255, 190), width=int(1.4 * S))
        f.append(p.small(outline=None))
    sheet(f, 'sprites/shield_aura.png')


def swipe(w, h, n, box, start, sweep, name):
    """A white arc that runs round and thins out, one part of the way in each frame."""
    f = []
    for i in range(n):
        t = i / (n - 1)
        p = Pen(w, h)
        head = start + sweep * min(1, t * 1.6 + .25)
        tail = start + sweep * max(0, t * 1.5 - .35)
        x0, y0, x1, y1 = box
        for k in range(26):
            s = k / 25
            a = math.radians(tail + (head - tail) * s)
            r = (1.1 + 2.9 * math.sin(s * math.pi * .8 + .5)) * (1 - t * .55)
            x, y = (x0 + x1) / 2 + math.cos(a) * (x1 - x0) / 2, (y0 + y1) / 2 + math.sin(a) * (y1 - y0) / 2
            p.oval(x, y, r, r, (150, 222, 255) if s < .45 else (255, 255, 255))
        f.append(p.small(outline=None))
    sheet(f, f'sprites/slash-{name}.png')


# ------------------------------------------------------------------ things and places
def gem(light, mid, dark, path, size=20):
    p = Pen(size, size)
    k = size / 20
    q = lambda pts: [(x * k, y * k) for x, y in pts]
    p.poly(q([(6, 4), (14, 4), (18, 9), (10, 18), (2, 9)]), mid)
    p.poly(q([(6, 4), (10, 9), (2, 9)]), light)
    p.poly(q([(6, 4), (14, 4), (10, 9)]), (255, 255, 255))
    p.poly(q([(14, 4), (18, 9), (10, 9)]), mid)
    p.poly(q([(10, 9), (18, 9), (10, 18)]), dark)
    p.small(outline=(28, 34, 78, 255)).save(OUT / path)


def clouds():
    """Soft storm clouds that join up side to side (459 x 142)."""
    import random
    rng = random.Random(7)
    w, h = 459, 142
    im = Image.new('RGBA', (w, h))
    d = ImageDraw.Draw(im)
    puffs = [(rng.uniform(0, w), rng.uniform(50, 128), rng.uniform(18, 40)) for _ in range(46)]
    for tone, lift, grow in (((150, 150, 208), 0, 1), ((190, 190, 234), 5, .9), ((232, 232, 252), 12, .72)):
        for x, y, r in puffs:
            r *= grow
            for off in (-w, 0, w):
                d.ellipse([x + off - r, y - lift - r * .7, x + off + r, y - lift + r * .7], fill=tone + (255,))
        d.rectangle([0, 128 - lift + 6, w, h], fill=(150, 150, 208, 255))
    im.save(OUT / 'bg/clouds.png')


def storm():
    art = Image.open(ROOT / 'paint/places/storm.webp').convert('RGB').resize((480, 240), Image.LANCZOS)
    both = Image.new('RGB', (960, 240))
    both.paste(art, (0, 0))
    both.paste(art.transpose(Image.FLIP_LEFT_RIGHT), (480, 0))
    both.quantize(40, dither=Image.NONE).save(OUT / 'bg/storm_sky.png')


if __name__ == '__main__':
    for who in LOOKS:
        courier_sheet(who)
    bird(); drake(); wisp(); baron(); fireball(); nova(); shield(); clouds(); storm()
    swipe(52, 48, 6, (8, 6, 44, 42), -60, 400, 'circular')
    swipe(65, 40, 5, (-20, 6, 58, 34), 60, -120, 'horizontal')
    swipe(52, 56, 5, (4, 8, 44, 52), 100, -200, 'upward')
    gem((176, 240, 255), (84, 196, 248), (38, 128, 214), 'objects/gem_blue.png')
    gem((255, 214, 236), (255, 128, 176), (214, 62, 122), 'objects/gem_red.png')
    gem((176, 240, 255), (84, 196, 248), (38, 128, 214), 'ui/gem.png', 16)
    for old in ('objects/gems.png',):
        (OUT / old).unlink(missing_ok=True)
