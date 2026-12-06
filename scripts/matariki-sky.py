"""Draws the Matariki pictures with the nine stars where they really are (docs/plans/holiday-quests/PLAN.md, James 6 Dec 2026:
"make sure Matariki pictures are accurate, it has to align with Māori beliefs").

An AI painting can't be trusted to put nine stars in the right shape (it painted seven cartoon stars), so the painted parts
are a starless pre-dawn sky (docs/holiday-art/config.json, matariki-sky-*) and this script draws the cluster on top from the
stars' real positions, turned the way it looks from Aotearoa (south up, so upside down next to northern star charts). It also
draws each star's token (the cluster with that star lit) and the Matariki Stars frame.

Stars (Western name in brackets) from Prof. Rangi Matamua / Wellington City Council's "nine stars of Matariki":
Matariki (Alcyone), Pōhutukawa (Sterope), Tupuānuku (Pleione), Tupuārangi (Atlas), Waitī (Maia), Waitā (Taygeta),
Waipuna-ā-Rangi (Electra), Ururangi (Merope), Hiwa-i-te-rangi (Celaeno).

    python3 -I scripts/matariki-sky.py      (needs Pillow; reads src/holidays/matariki-sky/, writes src/holidays/art/,
                                             src/avatar/art/frames/ and src/avatar/art/pictures/)
"""
import math
import os

from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ART = os.path.join(ROOT, 'src', 'holidays', 'art')
SKY = os.path.join(ROOT, 'src', 'holidays', 'matariki-sky')
FRAMES = os.path.join(ROOT, 'src', 'avatar', 'art', 'frames')

# (game the star's challenge is in, star, RA h m s, Dec ° ' ", visual magnitude), J2000.
STARS = [
    ('potion', 'Matariki', (3, 47, 29.08), (24, 6, 18.5), 2.87),
    ('neonjump', 'Pōhutukawa', (3, 45, 54.47), (24, 33, 16.2), 5.76),
    ('diamond', 'Tupuānuku', (3, 49, 11.22), (24, 8, 12.2), 5.05),
    ('toonflap', 'Tupuārangi', (3, 49, 9.74), (24, 3, 12.3), 3.62),
    ('marble', 'Waitī', (3, 45, 49.61), (24, 22, 3.9), 3.87),
    ('isles', 'Waitā', (3, 45, 12.50), (24, 28, 2.2), 4.30),
    ('goblinstorm', 'Waipuna-ā-Rangi', (3, 44, 52.54), (24, 6, 48.0), 3.70),
    ('archery', 'Ururangi', (3, 46, 19.57), (23, 56, 54.1), 4.18),
    ('dragon-maths', 'Hiwa-i-te-rangi', (3, 44, 48.21), (24, 17, 22.1), 5.45),
]


def layout():
    """Each star's place in arc minutes from Matariki, as seen from New Zealand (south up), and its magnitude."""
    ra0 = sum((h + m / 60 + s / 3600) * 15 for _, _, (h, m, s), _, _ in STARS) / len(STARS)
    de0 = sum(d + m / 60 + s / 3600 for _, _, _, (d, m, s), _ in STARS) / len(STARS)
    out = []
    for game, name, (h, m, s), (d, dm, ds), mag in STARS:
        ra = (h + m / 60 + s / 3600) * 15
        de = d + dm / 60 + ds / 3600
        # North up would put east on the left; from Aotearoa the cluster is seen turned half way round.
        x = (ra - ra0) * math.cos(math.radians(de0)) * 60
        y = (de - de0) * 60
        out.append((game, name, x, y, mag))
    return out


def glow_star(layer, cx, cy, r, colour=(220, 238, 255), rays=True):
    """A point of starlight: a soft glow, a bright core and four faint rays."""
    glow = Image.new('RGBA', layer.size, (0, 0, 0, 0))
    g = ImageDraw.Draw(glow)
    for k in range(6, 0, -1):
        rr = r * (1 + k * 0.9)
        a = int(28 * (7 - k) / 6)
        g.ellipse((cx - rr, cy - rr, cx + rr, cy + rr), fill=colour + (a,))
    if rays:
        for dx, dy in ((1, 0), (0, 1)):
            g.line((cx - dx * r * 7, cy - dy * r * 7, cx + dx * r * 7, cy + dy * r * 7), fill=colour + (70,), width=max(1, int(r / 3)))
    glow = glow.filter(ImageFilter.GaussianBlur(max(1, r / 2)))
    layer.alpha_composite(glow)
    d = ImageDraw.Draw(layer)
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(255, 255, 255, 255))


def fit(width):
    """Pixels per arc minute that make the cluster `width` px across."""
    xs = [x for _, _, x, _, _ in layout()]
    return width / (max(xs) - min(xs))


def draw_cluster(img, cx, cy, scale, size=1.0, lit=None, dim=False):
    """The nine stars centred on (cx, cy); `scale` px per arc minute. `lit` makes one star big and the rest faint."""
    xs = [x for _, _, x, _, _ in layout()]
    ys = [y for _, _, _, y, _ in layout()]
    cx -= (max(xs) + min(xs)) / 2 * scale
    cy -= (max(ys) + min(ys)) / 2 * scale
    layer = Image.new('RGBA', img.size, (0, 0, 0, 0))
    for game, _, x, y, mag in layout():
        r = size * max(1.6, (6.6 - mag) * 1.5)
        if lit is not None:
            r = 9.0 if game == lit else size * 1.6
        colour = (220, 238, 255)
        if dim or (lit is not None and game != lit):
            colour = (150, 175, 210)
        glow_star(layer, cx + x * scale, cy + y * scale, r, colour, rays=(lit is None or game == lit))
    img.alpha_composite(layer)


def save(img, path, size=None, quality=86):
    im = img if size is None else img.resize(size, Image.LANCZOS)
    im.save(path, 'WEBP', quality=quality)
    print('wrote', os.path.relpath(path, ROOT))


def sky(name, fallback):
    p = os.path.join(SKY, f'{name}.webp')
    if os.path.exists(p):
        return Image.open(p).convert('RGBA')
    # Until the starless sky is painted: a plain pre-dawn gradient.
    w, h = fallback
    im = Image.new('RGBA', (w, h))
    d = ImageDraw.Draw(im)
    for yy in range(h):
        t = yy / h
        d.line((0, yy, w, yy), fill=(int(8 + 40 * t ** 3), int(14 + 30 * t ** 2), int(48 + 60 * t), 255))
    return im


def main():
    os.makedirs(ART, exist_ok=True)
    # Banner: the cluster low in the north-east before dawn (the painted sky has no stars).
    b = sky('banner', (1600, 667))
    w, h = b.size
    draw_cluster(b, w * 0.64, h * 0.42, scale=fit(w * 0.2), size=w / 1100)
    save(b, os.path.join(ART, 'matariki-banner.webp'), quality=80)
    save(b, os.path.join(ART, 'matariki-banner-800.webp'), (800, round(800 * h / w)), quality=78)

    # The school picture the meter lights from the bottom up.
    s = sky('scene', (900, 1286))
    w, h = s.size
    draw_cluster(s, w * 0.5, h * 0.36, scale=fit(w * 0.72), size=w / 450)
    save(s, os.path.join(ART, 'matariki-scene.webp'), quality=82)

    # One token per star: the cluster on a round night-sky badge, that star lit.
    for game, *_ in STARS:
        t = Image.new('RGBA', (320, 320), (0, 0, 0, 0))
        d = ImageDraw.Draw(t)
        d.ellipse((8, 8, 312, 312), fill=(10, 20, 58, 255), outline=(120, 160, 230, 255), width=6)
        draw_cluster(t, 160, 160, scale=fit(220), size=1.15, lit=game)
        mask = Image.new('L', t.size, 0)
        ImageDraw.Draw(mask).ellipse((8, 8, 312, 312), fill=255)
        t.putalpha(Image.composite(t.getchannel('A'), Image.new('L', t.size, 0), mask))
        save(t, os.path.join(ART, f'matariki-token-{game}.webp'))
        save(t, os.path.join(ART, f'matariki-token-{game}-small.webp'), (128, 128))
    for old in ('matariki-token.webp', 'matariki-token-small.webp'):
        p = os.path.join(ART, old)
        if os.path.exists(p):
            os.remove(p)
            print('removed', os.path.relpath(p, ROOT))

    # The frame: a night-sky ring with little points of light and the cluster at the top.
    f = Image.new('RGBA', (512, 512), (0, 0, 0, 0))
    d = ImageDraw.Draw(f)
    d.ellipse((6, 6, 506, 506), fill=(14, 30, 84, 255))
    d.ellipse((58, 58, 454, 454), fill=(0, 0, 0, 0))
    d.ellipse((6, 6, 506, 506), outline=(150, 190, 255, 255), width=5)
    d.ellipse((58, 58, 454, 454), outline=(150, 190, 255, 255), width=4)
    layer = Image.new('RGBA', f.size, (0, 0, 0, 0))
    for i in range(28):
        a = math.radians(i * 360 / 28 + 6)
        rr = 230
        glow_star(layer, 256 + rr * math.cos(a), 256 + rr * math.sin(a), 1.6 + (i % 3) * 0.7, (200, 220, 255), rays=False)
    f.alpha_composite(layer)
    d = ImageDraw.Draw(f)
    d.ellipse((196, 2, 316, 80), fill=(8, 18, 60, 255), outline=(150, 190, 255, 255), width=3)
    draw_cluster(f, 256, 41, scale=fit(84), size=0.55)
    save(f, os.path.join(FRAMES, 'matariki-stars.webp'))
    save(f, os.path.join(FRAMES, 'matariki-stars-small.webp'), (160, 160))

    # The trophies: the AI painted random sparkles in each dome's sky, so wipe those and draw the real cluster there.
    for metal, (cx, cy, r) in TROPHY_DOMES.items():
        src = os.path.join(SKY, f'trophy-{metal}.webp')
        if not os.path.exists(src):
            continue
        t = Image.open(src).convert('RGBA')
        t = clear_sparkles(t, cx, cy, r)
        draw_cluster(t, cx + r * 0.14, cy - r * 0.3, scale=fit(r * 0.85), size=0.7)
        save(t, os.path.join(TROPHIES, f'holiday-matariki-{metal}.webp'))
        save(t, os.path.join(TROPHIES, f'holiday-matariki-{metal}-small.webp'), (160, 160))

    # The profile picture reward: the cluster bright above the hills before dawn (a square from the scene's starless sky).
    s = sky('scene', (1120, 1600))
    w, h = s.size
    pic = s.crop((0, h - w, w, h))
    draw_cluster(pic, w * 0.5, w * 0.31, scale=fit(w * 0.62), size=w / 380)
    save(pic, os.path.join(PICTURES, 'quest-matariki.webp'), (512, 512))
    save(pic, os.path.join(PICTURES, 'quest-matariki-small.webp'), (160, 160))


# Each painted trophy's glass dome (centre x, centre y, radius) in its 512 px picture, src/holidays/matariki-sky/trophy-*.webp.
TROPHY_DOMES = {'bronze': (256, 193, 132), 'silver': (256, 205, 122), 'gold': (256, 197, 113)}
TROPHIES = os.path.join(ROOT, 'src', 'avatar', 'art', 'trophies')
PICTURES = os.path.join(ROOT, 'src', 'avatar', 'art', 'pictures')


def clear_sparkles(img, cx, cy, r):
    """Wipes small points of light from the dome's sky (above its painted hills), keeping the big glass highlights."""
    smooth = img.filter(ImageFilter.MedianFilter(27)).filter(ImageFilter.GaussianBlur(4))
    dark = smooth.convert('L').point(lambda v: 255 if v < 110 else 0)
    area = Image.new('L', img.size, 0)
    ImageDraw.Draw(area).ellipse((cx - r * 0.9, cy - r * 0.9, cx + r * 0.9, cy + r * 0.9), fill=255)
    ImageDraw.Draw(area).rectangle((0, cy + r * 0.22, img.width, img.height), fill=0)
    mask = Image.composite(dark, Image.new('L', img.size, 0), area).filter(ImageFilter.GaussianBlur(2))
    return Image.composite(smooth, img, mask)


if __name__ == '__main__':
    main()
