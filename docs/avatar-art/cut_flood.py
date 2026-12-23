"""
Cuts out the avatar pieces that rembg cuts badly (pale tummies and white fur vanish). Only the plain background that
reaches in from the top and sides is removed, so everything inside the character stays solid. Run it AFTER
`python scripts/game_art.py avatar tidy`, with a Python that has Pillow, numpy and scipy:

  python docs/avatar-art/cut_flood.py [names]     # default: every name listed below
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageOps
from scipy.spatial import ConvexHull
from scipy.ndimage import binary_dilation, binary_erosion, binary_fill_holes, binary_opening, label

ROOT = Path(__file__).resolve().parents[2]
# name: how far (0-255) a pixel may be from the background colour and still count as background
FLOOD = {
    'kind-bunny': 7, 'kind-dino': 12, 'kind-goblin': 12, 'kind-lion': 12, 'kind-penguin': 12, 'kind-red-panda': 9,
    'kind-shark': 12, 'kind-tiger': 10, 'kind-yeti': 12, 'kind-wolf': 7, 'kind-unicorn': 7,
}

# White on white: the flood nicks the outline, so what rembg is sure about is kept as well (needs rembg)
WITH_REMBG = {'kind-bunny', 'kind-wolf', 'kind-unicorn'}

# rembg's cut is right, but gaps showing the background through the piece must be see-through:
# name: only look below this height (0 top, 1 bottom), so shiny white eyes stay
HOLES = {'face-hero-mask': 0, 'neck-fur-cloak': 0, 'neck-scarf': 0, 'neck-medal': 0, 'neck-chain': 0, 'buddy-baby-dragon': 0.52}
# rembg fades a white edge: everything it half believes in becomes solid
FIRM = {'buddy-owlet', 'neck-lei'}


def trim(out: Image.Image) -> Image.Image:
    ys, xs = np.where(np.asarray(out)[..., 3] > 40)
    return out.crop((max(0, xs.min() - 4), max(0, ys.min() - 4), min(out.width, xs.max() + 5), min(out.height, ys.max() + 5)))


def with_holes(img: Image.Image, below: float) -> Image.Image:
    from rembg import new_session, remove
    img = img.convert('RGB')
    px = np.asarray(remove(img, session=new_session('isnet-general-use'), alpha_matting=True)).copy()
    rgb = np.asarray(img).astype(np.int16)
    solid = binary_fill_holes(px[..., 3] > 128)
    px[solid & (px[..., 3] <= 128), :3] = np.asarray(img)[solid & (px[..., 3] <= 128)]
    px[solid, 3] = 255
    areas, _ = label(rgb.min(axis=2) >= 240)
    sizes = np.bincount(areas.ravel())
    sizes[0] = 0
    gap = (sizes > 150)[areas]
    gap[:int(below * gap.shape[0])] = False
    px[binary_dilation(gap, iterations=3), 3] = 0
    parts, _ = label(px[..., 3] > 40)
    sizes = np.bincount(parts.ravel())
    sizes[0] = 0
    px[parts != sizes.argmax(), 3] = 0
    return trim(Image.fromarray(px, 'RGBA'))


def firm(img: Image.Image) -> Image.Image:
    from rembg import new_session, remove
    a = np.asarray(remove(img.convert('RGB'), session=new_session('isnet-general-use'), only_mask=True))
    solid = binary_erosion(binary_opening(binary_fill_holes(a > 25), iterations=4), iterations=2)
    return trim(Image.fromarray(np.dstack([np.asarray(img.convert('RGB')), (solid * 255).astype(np.uint8)]), 'RGBA'))


def white_key(img: Image.Image) -> Image.Image:
    rgb = np.asarray(img.convert('RGB')).astype(np.float32)
    a = np.clip((255 - rgb.min(axis=2) - 40) / 50, 0, 1)  # colourful or dark is solid; white and pale shadow is not
    return Image.fromarray(np.dstack([rgb, a * 255]).round().astype(np.uint8), 'RGBA')


def halo(img: Image.Image) -> Image.Image:
    # Painted as a round hoop: cut as a true ring (its shine is white), then squashed flat so it floats over a head
    rgb = np.asarray(img.convert('RGB')).astype(np.int16)
    gold = binary_opening((rgb.max(axis=2) - rgb.min(axis=2)) > 70, iterations=4)
    ys, xs = np.where(gold)
    cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
    yy, xx = np.mgrid[:img.height, :img.width]
    r = np.hypot((xx - cx) / (np.ptp(xs) / 2), (yy - cy) / (np.ptp(ys) / 2))
    inner = np.median([r[y, x] for y, x in ((int(cy), xs[(ys == int(cy)) & (xs < cx)].max()), (int(cy), xs[(ys == int(cy)) & (xs > cx)].min()))])
    ring = trim(Image.fromarray(np.dstack([rgb.astype(np.uint8), (((r > inner) & (r < 0.995)) * 255).astype(np.uint8)]), 'RGBA'))
    return ring.resize((ring.width, round(ring.height * 0.3)), Image.LANCZOS)


def laurel(img: Image.Image) -> Image.Image:
    # Painted as a U: its left branch is turned so the tips meet at the top, and mirrored
    whole = trim(white_key(img))
    branch = trim(whole.crop((0, 0, whole.width // 2, whole.height)).rotate(-62, Image.BICUBIC, expand=True))
    out = Image.new('RGBA', (branch.width * 2, branch.height), (0, 0, 0, 0))
    out.alpha_composite(branch, (0, 0))
    out.alpha_composite(ImageOps.mirror(branch), (branch.width, 0))
    return trim(out)


def eyepatch(img: Image.Image) -> Image.Image:
    # The painted leather disc, set over one eye on a drawn strap that crosses the whole face
    rgb = np.asarray(img.convert('RGB'))
    small = np.asarray(img.convert('L').resize((384, 384))) < 110
    disc = binary_opening(small, iterations=14)
    ys, xs = np.where(disc)
    k = img.width / 384
    cx, cy, r = (xs.min() + xs.max() + 1) / 2 * k, (ys.min() + ys.max() + 1) / 2 * k, (np.ptp(xs) + np.ptp(ys) + 2) / 4 * k - 3
    yy, xx = np.mgrid[:img.height, :img.width]
    a = np.clip(r - np.hypot(xx - cx, yy - cy), 0, 1) * 255
    patch = trim(Image.fromarray(np.dstack([rgb, a.astype(np.uint8)]), 'RGBA')).resize((520, 560), Image.LANCZOS)
    out = Image.new('RGBA', (1500, 760), (0, 0, 0, 0))
    draw = ImageDraw.Draw(out)
    strap = [(x, 330 - 250 * ((x - 420) / 1080) ** 1.0 - 60 * np.sin(np.pi * (x - 420) / 1080)) for x in range(420, 1491, 10)]
    left = [(x, 330 - 200 * (420 - x) / 420) for x in range(10, 421, 10)]
    for line in (left, strap):
        draw.line(line, fill=(24, 24, 28, 255), width=34, joint='curve')
        draw.line([(x, y - 7) for x, y in line], fill=(86, 86, 96, 255), width=6, joint='curve')
    out.alpha_composite(patch, (160, 190))
    return trim(out)


def no_frame(img: Image.Image) -> Image.Image:
    m = round(img.width * 0.05)  # the painter added a gold card frame round this one
    return img.convert('RGB').crop((m, m, img.width - m, img.height - m))


def robo_pal(img: Image.Image) -> Image.Image:
    # The flood keeps the white head and antenna; rembg is used near the floor, where there is a shadow
    top = round(img.height * 0.8)
    rgb = np.asarray(img.convert('RGB')).astype(np.int16)
    corner = np.median(rgb[:30, :30].reshape(-1, 3), axis=0)
    areas, _ = label(np.abs(rgb - corner).max(axis=2) <= 8)
    solid = ~np.isin(areas, list(set(np.unique(np.concatenate([areas[0], areas[:, 0], areas[:, -1]]))) - {0}))
    solid[top:] = False
    solid = binary_opening(solid | rembg_mask(img), iterations=3)
    parts, _ = label(solid)
    sizes = np.bincount(parts.ravel())
    sizes[0] = 0
    solid = parts == sizes.argmax()
    # The white top of the head fades into the background: its rounded outline is filled in
    crown = binary_opening(solid, iterations=90)
    crown[round(img.height * 0.3):] = False
    ys, xs = np.where(crown)
    hull = Image.new('L', img.size)
    pts = np.column_stack([xs, ys])
    ImageDraw.Draw(hull).polygon([tuple(map(int, p)) for p in pts[ConvexHull(pts).vertices]], fill=255)
    solid = binary_erosion(solid | (np.asarray(hull) > 0), iterations=2)
    return trim(Image.fromarray(np.dstack([rgb.astype(np.uint8), (solid * 255).astype(np.uint8)]), 'RGBA'))


SPECIAL = {'buddy-robo-pal': robo_pal, 'hat-halo': halo, 'hat-laurel': laurel, 'face-eyepatch': eyepatch, 'style-star-bronze': no_frame}


def rembg_mask(img: Image.Image) -> np.ndarray:
    from rembg import new_session, remove
    a = np.asarray(remove(img.convert('RGB'), session=new_session('isnet-general-use'), only_mask=True))
    return binary_fill_holes(a > 160)


def cut(img: Image.Image, tol: int, also: np.ndarray | None = None) -> Image.Image:
    rgb = np.asarray(img.convert('RGB')).astype(np.int16)
    corner = np.median(np.concatenate([rgb[:30, :30].reshape(-1, 3), rgb[:30, -30:].reshape(-1, 3)]), axis=0)
    near = np.abs(rgb - corner).max(axis=2) <= tol
    areas, _ = label(near)
    seeds = set(np.unique(np.concatenate([areas[0], areas[:, 0], areas[:, -1]]))) - {0}  # never from the bottom: a tummy ends there
    solid = binary_opening(~np.isin(areas, list(seeds)), iterations=2)
    if also is not None:
        solid = binary_opening(solid | also, iterations=6)
    parts, n = label(solid)
    if n > 1:
        sizes = np.bincount(parts.ravel())
        sizes[0] = 0
        solid = parts == sizes.argmax()
    solid = binary_erosion(solid, iterations=2, border_value=1)  # drop the pale rim
    out = Image.fromarray(np.dstack([rgb.astype(np.uint8), (solid * 255).astype(np.uint8)]), 'RGBA')
    return trim(out)


if __name__ == '__main__':
    config = json.loads((ROOT / 'docs/avatar-art/config.json').read_text(encoding='utf-8'))
    picks = json.loads((ROOT / 'docs/avatar-art/picks.json').read_text(encoding='utf-8'))
    by_name = {p['name']: p for p in config['pictures']}
    inbox = Path(config['inbox']).expanduser() / config['style']
    for name in sys.argv[1:] or [*FLOOD, *HOLES, *sorted(FIRM), *SPECIAL]:
        p = by_name[name]
        img = Image.open(inbox / f'{name}-{picks[name]}.png')
        if name in SPECIAL:
            done = SPECIAL[name](img)
        elif name in HOLES:
            done = with_holes(img, HOLES[name])
        elif name in FIRM:
            done = firm(img)
        else:
            done = cut(img, FLOOD[name], rembg_mask(img) if name in WITH_REMBG else None)
        folder = ROOT / config['art_dir'] / p['folder']
        folder.mkdir(parents=True, exist_ok=True)
        for size, tail in ((p['max'], ''), (p['small'], '-small')):
            small = done.copy()
            small.thumbnail((size, size), Image.LANCZOS)
            small.save(folder / f'{p["file"]}{tail}.webp', 'WEBP', quality=82, method=6)
        print(name, done.size)
