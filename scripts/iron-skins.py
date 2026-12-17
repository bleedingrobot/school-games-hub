#!/usr/bin/env python3
"""
Iron Thunder car skins (docs/IRON-ART-PLAN.md, "Car skins"): after `game_art.py iron tidy`, turns each painted skin in
src/games/iron/art/paint/skins/ into a light grey texture, so the part's own colour (and the Garage's paint jobs) tint it.
Door badges are centred on a square. Each skin is made grey, then stretched so its average sits at MEAN (detail kept, colour from the car). Run it once after each tidy (it stretches contrast again on a second run).

  python3 -I scripts/iron-skins.py
"""
from pathlib import Path

from PIL import Image, ImageOps, ImageStat

SKINS = Path(__file__).resolve().parent.parent / 'src/games/iron/art/paint/skins'
# How light each skin ends up on average (0-255): body paint stays close to the car's colour, glass and grille keep more
# of their painted shading.
MEAN = {'sprint': 215, 'muscle': 225, 'heavy': 205, 'dark': 190, 'chrome': 215, 'glass': 200, 'tread': 170}
CONTRAST = {'sprint': 1.0, 'muscle': 1.0, 'heavy': 1.0, 'dark': 1.2, 'chrome': 1.2, 'glass': 1.0, 'tread': 1.4}

for f in sorted(SKINS.glob('*.webp')):
    name = f.stem
    g = ImageOps.grayscale(Image.open(f))
    if name == 'tread':
        # Painted with the lugs running up the picture: turn it so they run round the tyre.
        g = g.rotate(90)
    mean = ImageStat.Stat(g).mean[0]
    target = MEAN.get(name, 210)
    k = CONTRAST.get(name, 1.0)
    lut = [max(0, min(255, round(target + (v - mean) * k))) for v in range(256)]
    out = g.point(lut).convert('RGB')
    out.save(f, 'WEBP', quality=82, method=6)
    print(f'  {f.name}: mean {mean:.0f} -> {ImageStat.Stat(out.convert("L")).mean[0]:.0f}, {f.stat().st_size // 1024} KB')

# Door badges sit on a square, so centre each trimmed badge on a see-through square.
for f in sorted((SKINS.parent / 'emblems').glob('*.webp')):
    img = Image.open(f).convert('RGBA')
    side = max(img.size)
    if img.width == img.height:
        continue
    sq = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    sq.paste(img, ((side - img.width) // 2, (side - img.height) // 2))
    sq.save(f, 'WEBP', quality=85, method=6)
    print(f'  {f.name}: squared to {side}x{side}')
