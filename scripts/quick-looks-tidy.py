#!/usr/bin/env python3
"""
Cuts out Quick looks' painted tries and writes them where the game finds them (docs/quick-looks-art/config.json has the prompts).
Runs anywhere with rembg, pillow, numpy and scipy; it does not need the gaming PC.

  python3 scripts/quick-looks-tidy.py RAW_DIR [names]     # RAW_DIR/<name>-<try>.webp or .png; the try comes from picks.json (else 1)

Every plant's soil mound ends up the same width with its foot at the same place, so the plants line up in the beds.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from rembg import new_session, remove
from scipy.ndimage import binary_closing, binary_erosion, binary_fill_holes, label

ROOT = Path(__file__).resolve().parent.parent
ART = ROOT / 'src' / 'subitising' / 'art'
TROPHIES = ROOT / 'src' / 'avatar' / 'art' / 'trophies'
CONFIG = ROOT / 'docs' / 'quick-looks-art'


def save(img, path, size, quality):
    im = img.copy()
    im.thumbnail((size, size), Image.LANCZOS)
    im.save(path, 'WEBP', quality=quality, method=6)


# These flower white, so a pale gap in them is petals and not the backdrop showing through.
WHITE_FLOWERS = ('plant-16-', 'plant-20-')


def cut(src, session, name):
    rgb = src.convert('RGB')
    px = np.asarray(remove(rgb, session=session)).copy()
    solid = px[..., 3] > 128
    hole = binary_fill_holes(solid) & ~solid
    if name.startswith('plant-') and not name.startswith(WHITE_FLOWERS):
        raw = np.asarray(rgb).astype(int)
        hole &= ~((raw.min(2) > 150) & (raw.max(2) - raw.min(2) < 24))
    px[hole, :3] = np.asarray(rgb)[hole]
    px[hole, 3] = 255
    if name.startswith('visitor-'):
        # The white of an eye at the edge of a face comes out see-through: make it solid again.
        body = binary_fill_holes(binary_closing(px[..., 3] > 60, iterations=4))
        inside = binary_erosion(body, iterations=2) & (px[..., 3] < 250)
        inside[int(np.where(solid)[0].min() + np.ptp(np.where(solid)[0]) * 0.45):] = False  # eyes, not the gaps between feet
        px[inside, :3] = np.asarray(rgb)[inside]
        px[inside, 3] = 255
    # Specks the cutting left behind, away from the picture.
    parts, n = label(px[..., 3] > 30)
    if n > 1:
        sizes = np.bincount(parts.ravel())
        sizes[0] = 0
        px[(sizes < sizes.max() * 0.004)[parts], 3] = 0
    return Image.fromarray(px, 'RGBA')


def on_canvas(c, name):
    a = np.asarray(c)[..., 3] > 40
    ys, xs = np.where(a)
    top, bottom, left, right = ys.min(), ys.max(), xs.min(), xs.max()
    if name.startswith('bed'):
        box = c.crop((left, top, right + 1, bottom + 1))
        return box.resize((512, round(box.height * 512 / box.width)), Image.LANCZOS)
    if name.startswith('plant-'):
        band = range(max(top, bottom - (bottom - top) // 8 - 4), bottom + 1)
        row = np.where(a[max(band, key=lambda y: a[y].sum())])[0]
        scale, middle, foot = min(300 / (row.max() - row.min()), 490 / (bottom - top + 1)), (row.max() + row.min()) / 2, 500
    else:
        scale, middle, foot = min(492 / (right - left + 1), 492 / (bottom - top + 1)), (left + right) / 2, 502
    big = c.resize((round(c.width * scale), round(c.height * scale)), Image.LANCZOS)
    canvas = Image.new('RGBA', (512, 512), (0, 0, 0, 0))
    layer = Image.new('RGBA', (512, 512), (0, 0, 0, 0))
    layer.paste(big, (round(256 - middle * scale), round(foot - bottom * scale)))
    canvas.alpha_composite(layer)
    return canvas


def main(raw, names):
    picks_file = CONFIG / 'picks.json'
    picks = json.loads(picks_file.read_text()) if picks_file.exists() else {}
    session = new_session('isnet-general-use')
    for p in json.loads((CONFIG / 'config.json').read_text(encoding='utf-8'))['pictures']:
        name = p['name']
        if names and name not in names:
            continue
        found = [f for e in ('webp', 'png') if (f := raw / f'{name}-{picks.get(name, 1)}.{e}').exists()]
        if not found:
            print('not painted yet:', name)
            continue
        src = Image.open(found[0])
        if name.startswith('scene-'):
            save(src.convert('RGB').resize((1600, round(src.height * 1600 / src.width)), Image.LANCZOS), ART / f'{name}.webp', 1600, 78)
            save(src.convert('RGB'), ART / f'{name}-small.webp', 900, 74)
        elif name.startswith('trophy-'):
            for metal in ('bronze',):  # won once, so it is always shown at its first level
                save(src.convert('RGB'), TROPHIES / f'quick-looks-{name[7:]}-{metal}.webp', 512, 84)
                save(src.convert('RGB'), TROPHIES / f'quick-looks-{name[7:]}-{metal}-small.webp', 160, 82)
        else:
            img = on_canvas(cut(src, session, name), name)
            save(img, ART / f'{name}.webp', 512, 84)
            save(img, ART / f'{name}-small.webp', 256, 82)


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    main(Path(sys.argv[1]).expanduser(), sys.argv[2:])
