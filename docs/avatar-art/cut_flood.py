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
from PIL import Image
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
    for name in sys.argv[1:] or [*FLOOD, *HOLES, *sorted(FIRM)]:
        p = by_name[name]
        img = Image.open(inbox / f'{name}-{picks[name]}.png')
        if name in HOLES:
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
