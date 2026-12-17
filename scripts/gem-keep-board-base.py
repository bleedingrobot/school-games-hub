#!/usr/bin/env python3
"""
Gem Keep board bases and board paintings for World 2 (docs/plans/gem-keep-world2/ART.md, "Runs"). Runs on James's
gaming PC only, never in the site build. Needs Python with Pillow (and numpy for nothing else).

  python scripts/gem-keep-board-base.py base  N OUT.png                 # the level's rough night base, 1600 x 1000
  python scripts/gem-keep-board-base.py paint N BASE.png OUT.png [--denoise 0.74] [--seed S] [--comfy URL]
  python scripts/gem-keep-board-base.py check N PAINT.png OUT.png       # road check: real path + blocked tiles drawn on top

Then `python scripts/gem-keep-art.py board OUT.png N` makes the 1600 and 800 WebP files.

The base is a dark cave floor on a 16 x 10 grid (100 px tiles) with a lit warm road along every path (one tile wide,
corners joined by straight lines), so the painter keeps the road where the game walks. Rock '^', water '~', rubble '#'
and lava '*' tiles are drawn too; the game draws its own rock, rubble and lava sprites on top. The painter is Z-Image
Turbo img2img, the same model the other art scripts use. Positive words only: the model draws whatever a prompt names,
even after "no".
"""
import io
import json
import random
import sys
import time
import urllib.parse
import urllib.request
import uuid
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
LEVELS = ROOT / 'shared' / 'gem-keep' / 'levels'
T, W, H = 100, 16, 10
PAINT_SIZE = (1536, 960)  # 16:10, a multiple of 16 for the model; gem-keep-art.py resizes to 1600 x 1000

STYLE = ('Crystal Night style: rich painterly fantasy game art, glowing gems are the light, deep blues and violets with '
         'warm lantern glow, bright clear shapes. A game board seen straight from above, top-down, flat ground only: '
         'an underground cave floor of dark stone and moss with small glowing crystals in the cracks, a warm golden '
         'lantern-lit dirt road winding along the light path exactly, ')
THEMES = {
    11: 'a dark echoing cave with tiny glowing blue crystals, small stalagmite stumps and dark mossy stone',
    12: 'glowing violet and teal mushrooms in clusters on the mossy cave floor',
    13: 'the road paved with old cracked grey flagstones like a bridge, deep dark chasm shadows along the edges of the board',
    14: 'an old mine with wooden mine-cart rail tracks beside the road and wooden beams',
    15: 'a still dark blue crystal lake pool where the water is, glittering crystals on its shore',
    16: 'tangled thick twisting tree roots across the cave floor',
    17: 'dark volcanic rock with cracks of glowing orange lava, warm red glow',
    18: 'a dark forge floor with iron plates, glowing embers and small pools of molten metal',
    19: 'a frozen ice cave floor, pale blue frost and ice crystals, a frozen dark pool',
    20: 'a grand underground chamber lit deep red, glowing rose-red heart crystals in the walls',
}
COLOURS = {'floor': (34, 38, 66), 'road': (214, 168, 92), 'rock': (96, 96, 110), 'water': (40, 110, 190),
           'rubble': (120, 112, 104), 'lava': (240, 110, 30)}


def level(n: int) -> dict:
    return json.loads((LEVELS / f'level-{n}.json').read_text(encoding='utf-8'))


def path_tiles(paths) -> set:
    """Every tile a path walks over (corners joined by straight lines), clipped to the board."""
    tiles = set()
    for p in paths:
        for (x0, y0), (x1, y1) in zip(p, p[1:]):
            dx, dy = (x1 > x0) - (x1 < x0), (y1 > y0) - (y1 < y0)
            x, y = x0, y0
            while True:
                if 0 <= x < W and 0 <= y < H:
                    tiles.add((x, y))
                if (x, y) == (x1, y1):
                    break
                x, y = x + dx, y + dy
    return tiles


def base(n: int, out: str):
    lv = level(n)
    rnd = random.Random(n)
    img = Image.new('RGB', (W * T, H * T), COLOURS['floor'])
    d = ImageDraw.Draw(img)
    for _ in range(900):  # a little stone texture so the painter sees ground, not a flat sheet
        x, y, r = rnd.randrange(W * T), rnd.randrange(H * T), rnd.randrange(4, 22)
        c = tuple(v + rnd.randrange(-10, 14) for v in COLOURS['floor'])
        d.ellipse((x - r, y - r, x + r, y + r), fill=c)
    img = img.filter(ImageFilter.GaussianBlur(3))
    d = ImageDraw.Draw(img)
    for (x, y) in path_tiles(lv['paths']):
        d.rectangle((x * T, y * T, x * T + T - 1, y * T + T - 1), fill=COLOURS['road'])
    for y, row in enumerate(lv['map']):
        for x, ch in enumerate(row):
            box = (x * T + 8, y * T + 8, x * T + T - 8, y * T + T - 8)
            if ch == '~':
                d.rectangle((x * T, y * T, x * T + T - 1, y * T + T - 1), fill=COLOURS['water'])
            elif ch == '^':
                d.ellipse(box, fill=COLOURS['rock'])
            elif ch == '#':
                for _ in range(6):
                    cx, cy, r = x * T + rnd.randrange(20, 80), y * T + rnd.randrange(20, 80), rnd.randrange(8, 18)
                    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=COLOURS['rubble'])
            elif ch == '*':
                d.ellipse(box, fill=(60, 30, 30))
                d.ellipse((x * T + 24, y * T + 24, x * T + T - 24, y * T + T - 24), fill=COLOURS['lava'])
    img = img.filter(ImageFilter.GaussianBlur(1.5))
    img.save(out)
    print(out)


def upload(comfy: str, path: str) -> str:
    name = f'gk-base-{uuid.uuid4().hex[:8]}.png'
    buf = io.BytesIO()
    Image.open(path).convert('RGB').resize(PAINT_SIZE, Image.LANCZOS).save(buf, 'PNG')
    b = uuid.uuid4().hex
    body = (f'--{b}\r\nContent-Disposition: form-data; name="image"; filename="{name}"\r\nContent-Type: image/png\r\n\r\n').encode() \
        + buf.getvalue() + f'\r\n--{b}\r\nContent-Disposition: form-data; name="overwrite"\r\n\r\ntrue\r\n--{b}--\r\n'.encode()
    req = urllib.request.Request(comfy + '/upload/image', data=body, headers={'Content-Type': f'multipart/form-data; boundary={b}'})
    return json.loads(urllib.request.urlopen(req, timeout=60).read())['name']


def call(comfy: str, p: str, body=None) -> dict:
    req = urllib.request.Request(comfy + p, data=json.dumps(body).encode() if body else None, headers={'Content-Type': 'application/json'})
    return json.loads(urllib.request.urlopen(req, timeout=60).read())


def paint(n: int, base_png: str, out: str, denoise=0.74, seed=None, comfy='http://127.0.0.1:8188'):
    text = STYLE + THEMES[n] + '.'
    seed = 7700 + n if seed is None else seed
    img = upload(comfy, base_png)
    g = {
        '1': {'class_type': 'UNETLoader', 'inputs': {'unet_name': 'z_image_turbo_int8_convrot.safetensors', 'weight_dtype': 'default'}},
        '2': {'class_type': 'CLIPLoader', 'inputs': {'clip_name': 'qwen_3_4b_fp8_mixed.safetensors', 'type': 'lumina2', 'device': 'default'}},
        '3': {'class_type': 'VAELoader', 'inputs': {'vae_name': 'ae.safetensors'}},
        '4': {'class_type': 'ModelSamplingAuraFlow', 'inputs': {'model': ['1', 0], 'shift': 3.0}},
        '5': {'class_type': 'CLIPTextEncode', 'inputs': {'clip': ['2', 0], 'text': text}},
        '6': {'class_type': 'ConditioningZeroOut', 'inputs': {'conditioning': ['5', 0]}},
        '7': {'class_type': 'LoadImage', 'inputs': {'image': img}},
        '8': {'class_type': 'VAEEncode', 'inputs': {'pixels': ['7', 0], 'vae': ['3', 0]}},
        '9': {'class_type': 'KSampler', 'inputs': {'model': ['4', 0], 'positive': ['5', 0], 'negative': ['6', 0], 'latent_image': ['8', 0],
                                                   'seed': seed, 'steps': 8, 'cfg': 1.0, 'sampler_name': 'res_multistep',
                                                   'scheduler': 'simple', 'denoise': denoise}},
        '10': {'class_type': 'VAEDecode', 'inputs': {'samples': ['9', 0], 'vae': ['3', 0]}},
        '11': {'class_type': 'SaveImage', 'inputs': {'images': ['10', 0], 'filename_prefix': 'gem-keep-world2/board'}},
    }
    job = call(comfy, '/prompt', {'prompt': g})['prompt_id']
    while True:
        time.sleep(2)
        h = call(comfy, f'/history/{job}').get(job)
        if h:
            break
    im = next(i for o in h['outputs'].values() for i in o.get('images', []))
    q = urllib.parse.urlencode({'filename': im['filename'], 'subfolder': im['subfolder'], 'type': im['type']})
    Path(out).write_bytes(urllib.request.urlopen(f'{comfy}/view?{q}', timeout=60).read())
    print(out, f'seed {seed} denoise {denoise}')


def check(n: int, painting: str, out: str):
    lv = level(n)
    img = Image.open(painting).convert('RGB').resize((W * T, H * T), Image.LANCZOS)
    d = ImageDraw.Draw(img)
    for p in lv['paths']:
        pts = [(min(max(x, -0.5), W - 0.5) * T + T / 2, min(max(y, -0.5), H - 0.5) * T + T / 2) for x, y in p]
        d.line(pts, fill=(255, 40, 200), width=6)
    marks = {'^': (200, 200, 200), '~': (60, 200, 255), '#': (255, 230, 60), '*': (255, 80, 40)}
    for y, row in enumerate(lv['map']):
        for x, ch in enumerate(row):
            if ch in marks:
                d.rectangle((x * T + 3, y * T + 3, x * T + T - 4, y * T + T - 4), outline=marks[ch], width=4)
    for i in range(W + 1):
        d.line((i * T, 0, i * T, H * T), fill=(255, 255, 255), width=1)
    for j in range(H + 1):
        d.line((0, j * T, W * T, j * T), fill=(255, 255, 255), width=1)
    img.save(out)
    print(out)


if __name__ == '__main__':
    a = sys.argv[1:]
    opt = lambda k, dflt: type(dflt)(a[a.index(k) + 1]) if k in a else dflt
    if not a or a[0] not in ('base', 'paint', 'check'):
        sys.exit(__doc__)
    if a[0] == 'base':
        base(int(a[1]), a[2])
    elif a[0] == 'paint':
        paint(int(a[1]), a[2], a[3], opt('--denoise', 0.74), opt('--seed', 7700 + int(a[1])), opt('--comfy', 'http://127.0.0.1:8188'))
    else:
        check(int(a[1]), a[2], a[3])
