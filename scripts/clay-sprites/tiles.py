"""Clay Brigade's ground: thumb-pressed clay that repeats without seams. python3 scripts/clay-sprites/tiles.py"""
from pathlib import Path
import numpy as np
from PIL import Image

S = 320
OUT = Path(__file__).parent / 'out'
Y, X = np.mgrid[0:S, 0:S] / S


def noise(rng, cells):
    """Smooth noise that wraps round at the edges."""
    g = rng.random((cells, cells))
    fx, fy = X * cells, Y * cells
    x0, y0 = fx.astype(int) % cells, fy.astype(int) % cells
    u, v = fx % 1, fy % 1
    u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
    x1, y1 = (x0 + 1) % cells, (y0 + 1) % cells
    return (g[y0, x0] * (1 - u) + g[y0, x1] * u) * (1 - v) + (g[y1, x0] * (1 - u) + g[y1, x1] * u) * v


def wrap(d):
    return np.abs((d + 0.5) % 1 - 0.5)


def thumbs(rng, n, inner=False):
    """Shallow oval presses with a soft raised rim."""
    h = np.zeros((S, S))
    for _ in range(n):
        cx, cy, r, a = *(rng.uniform(0.28, 0.72, 2) if inner else rng.random(2)), rng.uniform(0.07, 0.13), rng.uniform(0, 3.14)
        dx, dy = (X - cx + 0.5) % 1 - 0.5, (Y - cy + 0.5) % 1 - 0.5
        q = np.hypot(dx * np.cos(a) + dy * np.sin(a), (dy * np.cos(a) - dx * np.sin(a)) * 1.45) / r
        h += -0.02 * np.exp(-(q ** 2) * 1.6) + 0.007 * np.exp(-((q - 1.25) ** 2) * 9)
    return h


def ground(seed, inner=0):
    rng = np.random.default_rng(seed)
    h = thumbs(rng, 26) + 0.02 * noise(rng, 4) + 0.008 * noise(rng, 11) + 0.0022 * noise(rng, 40)
    return 0.55 * (h + (thumbs(np.random.default_rng(seed + inner), 5, True) if inner else 0))


def cobbles(seed, inner=0):
    rng = np.random.default_rng(seed)
    rows, cols = 6, 4
    h = np.zeros((S, S))
    tone = np.zeros((S, S))
    wob = (noise(rng, 9) - 0.5) * 0.02
    for r in range(rows):
        for c in range(cols):
            cx, cy = (c + (0.5 if r % 2 else 0)) / cols, (r + 0.5) / rows
            dx, dy = wrap(X - cx + wob), wrap(Y - cy + wob)
            edge = np.maximum(dx * cols * 2, dy * rows * 2) ** 1
            edge = ((dx * cols * 2) ** 5 + (dy * rows * 2) ** 5) ** 0.2
            lump = np.clip((0.95 - edge) / 0.3, 0, 1)
            lump = lump * lump * (3 - 2 * lump)
            h = np.maximum(h, lump * (0.035 + 0.006 * rng.random()))
            pick = rng.random() if not inner else np.random.default_rng(seed + inner + r * 9 + c).random()
            on_edge = r in (0, rows - 1) or c == 0
            tone += (edge < 1) * ((pick if not on_edge else 0.5) - 0.5)
    return h + 0.4 * ground(seed + 3), tone


def light(h, base, tone=None, deep=0.0):
    gy, gx = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * S / 2, (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * S / 2
    n = np.sqrt(gx * gx + gy * gy + 1)
    lit = (gx * 0.5 + gy * 0.55 + 0.75) / n / 0.75
    base = np.array([int(base[i:i + 2], 16) for i in (1, 3, 5)], float)
    k = 0.5 + 0.5 * lit
    img = base * np.clip(k, 0.35, 1.32)[..., None]
    if tone is not None:
        img *= (1 + 0.13 * tone)[..., None]
    if deep:
        img *= (1 - deep * np.clip(1 - h / 0.02, 0, 1))[..., None]
    return img


def save(name, img):
    Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(OUT / f'{name}.png')


def main():
    OUT.mkdir(exist_ok=True)
    sets = {1: ('#d3a267', '#86ab4b', '#a9713f'), 2: ('#a9744a', '#4d8547', '#7c4f30'), 3: ('#c26c4a', '#dba54e', '#94452f'), 4: ('#a3a39c', '#6f9a5c', '#7f8084')}
    for n, (road, verge, lip) in sets.items():
        seed = n * 100
        if n == 4:
            (ha, ta), (hb, tb) = cobbles(seed), cobbles(seed, 7)
            ra, rb = light(ha, road, ta, 0.4), light(hb, road, tb, 0.4)
        else:
            ra, rb = light(ground(seed), road), light(ground(seed, 5), road)
        rng = np.random.default_rng(seed + 9)
        gh = ground(seed + 40) * 1.15
        for _ in range(26):  # little tufts of rolled clay on the verge
            cx, cy = rng.random(2)
            gh += 0.02 * np.exp(-((wrap(X - cx) / 0.012) ** 2 + (wrap(Y - cy) / 0.03) ** 2))
        ve = light(gh, verge)
        save(f't{n}_roada', ra), save(f't{n}_roadb', rb), save(f't{n}_verge', ve)
        # the edge: verge, then a rolled lip of clay (kerb stones on the last road), then road
        line = 0.31 + (0 if n == 4 else 0.018 * np.sin(Y * 2 * np.pi) + 0.012 * np.sin(Y * 6 * np.pi + 1))
        d = (X - line) / 0.034
        roll = np.sqrt(np.clip(1 - d * d, 0, 1)) * 0.045
        if n == 4:
            roll *= np.clip(wrap(Y * 5) * 9, 0, 1) ** 0.5
        le = light(roll + ground(seed + 60) * 0.6, lip)
        img = np.where((X < line)[..., None], ve, ra)
        img *= (1 - 0.4 * np.exp(-(np.clip(d - 1, 0, None) ** 2) * 1.6) * (d > 0))[..., None]
        img = np.where((np.abs(d) < 1)[..., None], le, img)
        save(f't{n}_edge', img)


main()
