"""Run after `game_art.py docs/diamond-fossils-art/config.json tidy`: the tidy fills every walled-in gap with its painted
colour (right for a white tummy, wrong for the white sky between a skeleton's ribs). This makes the near-white walled-in
patches of the skeleton cut-outs see-through again. Run with the rembg venv python (needs numpy, scipy, Pillow):
  python docs/diamond-fossils-art/open_holes.py
"""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, label

FOLDER = Path(__file__).resolve().parents[2] / 'src/games/diamond/art/paint/fossils'
SKELETONS = ['moa', 'haast', 'kumimanu', 'triceratops', 'stegosaurus', 'sabretooth', 'mosasaur', 'plesiosaur',
             'mammoth', 'trex', 'brachiosaurus', 'megalodon']

for name in SKELETONS:
    path = FOLDER / f'{name}.webp'
    px = np.asarray(Image.open(path).convert('RGBA')).astype(np.float32)
    far = (255 - px[..., :3]).max(axis=2)                # how far from pure white
    spread = px[..., :3].max(axis=2) - px[..., :3].min(axis=2)
    white = (far < 26) & (spread < 18) & (px[..., 3] > 0)
    areas, n = label(white)
    sizes = np.bincount(areas.ravel())
    keep = np.zeros_like(white)
    for i in range(1, n + 1):
        if sizes[i] >= 12:                               # a real gap, not a small highlight on a bone
            keep |= areas == i
    keep = binary_dilation(keep, iterations=1) & (far < 40)
    a = np.clip((far - 8) / 32, 0, 1)                    # soft edge: pure white clear, cream stays solid
    px[keep, 3] = np.minimum(px[keep, 3], a[keep] * 255)
    Image.fromarray(px.round().astype(np.uint8), 'RGBA').save(path, 'WEBP', quality=82)
    print(name, int(keep.sum()), 'px opened')
