#!/usr/bin/env python3
"""
Slices Bolt Brawlers' painted pose sheets (docs/brawl-poses-art/raw/<robot>-<a|b|c>.webp, 4 poses in a row on white) into
one frame per pose: src/games/brawl/art/paint/poses/<robot>/<pose>.webp plus poses/<robot>/frames.json (docs/plans/brawl-combat).

Every frame goes on the same canvas (CANVAS) with the robot's feet-middle at ANCHOR and a standing robot STAND px tall, so the game
draws all frames the same way. Sheet scale: the median of (pose height / that pose's usual height). frames.json gives each pose
the head's top point (for the pupil's head top) in canvas px.

  python3 -I scripts/brawl-poses.py [robot ...]      (needs numpy, scipy, Pillow)
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / 'docs/brawl-poses-art/raw'
OUT = ROOT / 'src/games/brawl/art/paint/poses'
ROBOTS = ['hero'] + [str(i) for i in range(1, 13)]
SHEETS = {
    'a': ['guard', 'punch', 'kick', 'hit'],
    'b': ['crouch', 'sweep', 'jump', 'flykick'],
    'c': ['block', 'throw', 'down', 'win'],
}
# A pose's height next to standing.
USUAL = {'guard': 1, 'punch': 1, 'kick': 1, 'hit': 1, 'crouch': 0.85, 'sweep': 0.72, 'jump': 0.95, 'flykick': 0.85,
         'block': 1, 'throw': 1, 'down': 0.42, 'win': 1.1, 'glove': 0.3}
CANVAS = (640, 512)
ANCHOR = (320, 492)
STAND = 360


def cut(img: Image.Image) -> np.ndarray:
    """RGBA array with the white background see-through (holes inside the robot kept solid)."""
    a = np.asarray(img.convert('RGB')).astype(np.float32)
    dist = (255 - a).max(axis=2)
    solid = dist > 26
    solid = ndimage.binary_closing(solid, iterations=2)
    # Fill only small holes (white paint inside the robot); a big walled-in gap (between the legs) is background.
    holes = ndimage.binary_fill_holes(solid) & ~solid
    lab, n = ndimage.label(holes)
    if n:
        sizes = ndimage.sum(holes, lab, range(1, n + 1))
        small = np.zeros(n + 1, dtype=bool)
        small[1:] = sizes < 1500
        solid = solid | small[lab]
    alpha = np.clip((dist - 8) / 24, 0, 1)
    alpha = np.where(ndimage.binary_erosion(solid, iterations=2), 1.0, alpha * solid)
    return np.dstack([a, alpha * 255]).astype(np.uint8)


def figures(rgba: np.ndarray, n: int) -> list[tuple[slice, slice, np.ndarray]]:
    """The n biggest shapes left to right; small bits (sparks, an energy ball) join the nearest big shape."""
    mask = rgba[..., 3] > 40
    lab, count = ndimage.label(mask)
    if count == 0:
        return []
    sizes = ndimage.sum(mask, lab, range(1, count + 1))
    order = np.argsort(sizes)[::-1]
    big = [int(i) + 1 for i in order[:n] if sizes[i] > sizes[order[0]] * 0.08]
    cents = {b: ndimage.center_of_mass(mask, lab, b)[1] for b in big}
    owner = np.zeros(count + 1, dtype=np.int32)
    for i in range(1, count + 1):
        if sizes[i - 1] < 30:
            continue
        cx = ndimage.center_of_mass(mask, lab, i)[1]
        owner[i] = i if i in big else min(big, key=lambda b: abs(cents[b] - cx))
    out = []
    for b in sorted(big, key=lambda b: cents[b]):
        m = owner[lab] == b
        ys, xs = np.nonzero(m)
        out.append((slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1), m))
    return out


def place(robot: str, nm: str, rgba: np.ndarray, ys: slice, xs: slice, m: np.ndarray, scale: float) -> dict:
    """Writes one pose frame on the shared canvas; returns its info (the head's top point)."""
    piece = rgba[ys, xs].copy()
    piece[..., 3] = np.where(m[ys, xs], piece[..., 3], 0)
    # A pale ground shadow under the feet: light, grey pixels in the bottom eighth go see-through.
    hgt = piece.shape[0]
    low = piece[int(hgt * 0.87):]
    rgbf = low[..., :3].astype(np.float32)
    pale = (rgbf.min(axis=2) > 170) & ((rgbf.max(axis=2) - rgbf.min(axis=2)) < 40)
    low[..., 3] = np.where(pale, 0, low[..., 3])
    im = Image.fromarray(piece, 'RGBA')
    w, h = im.size
    im = im.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.LANCZOS)
    al = np.asarray(im)[..., 3].astype(np.float32)
    cx = float((al.sum(axis=0) * np.arange(al.shape[1])).sum() / max(1.0, al.sum()))
    canvas = Image.new('RGBA', CANVAS, (0, 0, 0, 0))
    ox = round(ANCHOR[0] - cx)
    oy = ANCHOR[1] - im.size[1]
    canvas.paste(im, (ox, oy), im)
    ca = np.asarray(canvas)[..., 3]
    rows = np.nonzero(ca.max(axis=1) > 60)[0]
    top_y = int(rows[0]) if len(rows) else 0
    top_xs = np.nonzero(ca[min(top_y + 12, CANVAS[1] - 1)] > 60)[0]
    top_x = int(top_xs.mean()) if len(top_xs) else ANCHOR[0]
    folder = OUT / robot
    folder.mkdir(parents=True, exist_ok=True)
    canvas.save(folder / f'{nm}.webp', quality=86, method=6)
    return {'head': [top_x, top_y]}


def slice_robot(robot: str, order: dict) -> None:
    frames: dict[str, dict] = {}
    for sheet, names in SHEETS.items():
        src = RAW / f'{robot}-{sheet}.webp'
        if not src.exists():
            print(f'  {robot}-{sheet}: missing')
            continue
        names = order.get(f'{robot}-{sheet}', names)
        rgba = cut(Image.open(src))
        figs = figures(rgba, len(names))
        if len(figs) != len(names):
            print(f'  {robot}-{sheet}: found {len(figs)} shapes, wanted {len(names)}; skipped')
            continue
        heights = [(f[0].stop - f[0].start) / USUAL[nm] for f, nm in zip(figs, names) if nm != 'glove']
        scale = STAND / float(np.median(heights))
        for (ys, xs, m), nm in zip(figs, names):
            if nm == 'glove' or nm in frames:
                continue
            frames[nm] = place(robot, nm, rgba, ys, xs, m, scale)
        print(f'  {robot}-{sheet}: {", ".join(names)}')
    # Single-pose paintings (<robot>-<pose>.webp) fill poses the sheets missed.
    for nm in USUAL:
        src = RAW / f'{robot}-{nm}.webp'
        if nm == 'glove' or nm in frames or not src.exists():
            continue
        rgba = cut(Image.open(src))
        figs = figures(rgba, 1)
        if not figs:
            continue
        ys, xs, m = figs[0]
        scale = STAND * USUAL[nm] / (ys.stop - ys.start)
        frames[nm] = place(robot, nm, rgba, ys, xs, m, scale)
        print(f'  {robot}-{nm}: single')
    if frames:
        (OUT / robot / 'frames.json').write_text(json.dumps(frames, sort_keys=True) + '\n')


def main() -> None:
    robots = sys.argv[1:] or ROBOTS
    order_file = RAW / 'ORDER.json'
    order = json.loads(order_file.read_text()) if order_file.exists() else {}
    for r in robots:
        slice_robot(r, order)


if __name__ == '__main__':
    main()
