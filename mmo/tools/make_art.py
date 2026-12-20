"""Builds the prototype's stand-in art and the plaza map from Ninja Adventure (CC0, pixel-boy).

Usage: python3 -I tools/make_art.py <NinjaAdventure repo folder>
(the folder is a clone of https://github.com/pixel-boy/NinjaAdventure). Everything is scaled 2x (16px -> 32px tiles).
"""
import os, sys, random
from PIL import Image, ImageDraw

SRC = sys.argv[1]
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TILED = os.path.join(HERE, 'src', 'tiled')
SHEETS = os.path.join(HERE, 'public', 'spritesheets')
S = 2
T = 32
W, H = 30, 18

def up(img):
    return img.resize((img.width * S, img.height * S), Image.NEAREST)

def tileset(name, src, collide):
    raw = Image.open(os.path.join(SRC, src)).convert('RGBA')
    raw = raw.crop((0, 0, raw.width // 16 * 16, raw.height // 16 * 16))
    im = up(raw)
    im.save(os.path.join(TILED, name + '.png'))
    cols, rows = im.width // T, im.height // T
    lines = [f'<?xml version="1.0" encoding="UTF-8"?>',
             f'<tileset version="1.10" tiledversion="1.10.2" name="{name}" tilewidth="{T}" tileheight="{T}" tilecount="{cols*rows}" columns="{cols}">',
             f' <image source="{name}.png" width="{cols*T}" height="{rows*T}"/>']
    for i in range(cols * rows):
        x, y = i % cols, i // cols
        box = im.crop((x * T, y * T, x * T + T, y * T + T))
        solid = collide and sum(1 for p in box.getdata() if p[3] > 0) > T * T * 0.35
        if solid:
            lines.append(f' <tile id="{i}"><properties><property name="collision" type="bool" value="true"/></properties></tile>')
    lines.append('</tileset>')
    open(os.path.join(TILED, name + '.tsx'), 'w').write('\n'.join(lines))
    return cols, rows

fc, fr = tileset('floor', 'content/map/tileset_floor.png', False)
vc, vr = tileset('village', 'content/map/tileset_village_abandoned.png', True)
FV = 1 + fc * fr

random.seed(7)
g = [[0] * W for _ in range(H)]
o = [[0] * W for _ in range(H)]
def put(grid, x, y, gid):
    if 0 <= x < W and 0 <= y < H:
        grid[y][x] = gid
def F(x, y): return 1 + y * fc + x
def V(x, y): return FV + y * vc + x
def block(x0, y0, cx, cy, w, h):
    for dy in range(h):
        for dx in range(w):
            put(o, x0 + dx, y0 + dy, V(cx + dx, cy + dy))
def patch(x0, y0, w, h):
    for y in range(h):
        for x in range(w):
            sx = 0 if x == 0 else (2 if x == w - 1 else 1)
            sy = 0 if y == 0 else (2 if y == h - 1 else 1)
            put(g, x0 + x, y0 + y, F(sx, 7 + sy))

grass = [(0, 12)] * 5 + [(1, 12), (2, 12), (3, 12), (4, 12), (2, 11), (3, 11)]
for y in range(H):
    for x in range(W):
        put(g, x, y, F(*random.choice(grass)))
# number line path (row 12-14) and the path north to the gate
patch(2, 12, 26, 3)
for y in range(5, 12):
    put(g, 14, y, F(1, 8)); put(g, 15, y, F(1, 8))
# hedge across row 5 with a gap for the gate (cols 14-15)
for x in range(W):
    if x not in (14, 15):
        block(x, 5, 4 + (x % 2), 5, 1, 1)
# houses, trees, bushes
block(3, 7, 11, 3, 3, 3)
block(24, 7, 11, 3, 3, 3)
block(0, 0, 0, 6, 4, 3)
block(26, 0, 0, 9, 4, 3)
block(8, 1, 4, 6, 2, 2)
block(20, 1, 4, 6, 2, 2)
block(0, 15, 0, 6, 4, 3)
block(26, 15, 0, 9, 4, 3)
for (x, y, cx, cy) in [(9, 9, 4, 5), (20, 9, 5, 5), (7, 16, 4, 5), (22, 16, 5, 5), (12, 2, 5, 5), (17, 3, 4, 5)]:
    block(x, y, cx, cy, 1, 1)

def layer(i, name, grid):
    csv = ',\n'.join(','.join(str(v) for v in row) for row in grid)
    return f' <layer id="{i}" name="{name}" width="{W}" height="{H}">\n  <data encoding="csv">\n{csv}\n  </data>\n </layer>'
tmx = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    f'<map version="1.10" tiledversion="1.10.2" orientation="orthogonal" renderorder="right-down" width="{W}" height="{H}" tilewidth="{T}" tileheight="{T}" infinite="0" nextlayerid="4" nextobjectid="2">',
    ' <tileset firstgid="1" source="floor.tsx"/>',
    f' <tileset firstgid="{FV}" source="village.tsx"/>',
    layer(1, 'ground', g),
    layer(2, 'objects', o),
    ' <objectgroup id="3" name="points">',
    f'  <object id="1" name="start" class="start" x="{15*T}" y="{10*T}"><point/></object>',
    ' </objectgroup>',
    '</map>',
]
open(os.path.join(TILED, 'plaza.tmx'), 'w').write('\n'.join(tmx))

# Characters: Ninja Adventure sheets are 4 columns (down, up, left, right) x walk frames.
# RPG-JS's RMSpritesheet(3, 4) wants 3 frames across and rows down, left, right, up.
def rm_sheet(src, out):
    im = Image.open(os.path.join(SRC, src)).convert('RGBA')
    sheet = Image.new('RGBA', (3 * 16, 4 * 16))
    for row, col in enumerate([0, 2, 3, 1]):
        for i, frame in enumerate([1, 0, 3]):
            sheet.paste(im.crop((col * 16, frame * 16, col * 16 + 16, frame * 16 + 16)), (i * 16, row * 16))
    up(sheet).save(os.path.join(SHEETS, out))
rm_sheet('content/character/ninja_blue/sprite.png', 'hero-blue.png')
rm_sheet('content/character/samurai_blue/sprite.png', 'hero-teal.png')
rm_sheet('content/character/samurai_green/samurai_green.png', 'hero-green.png')
rm_sheet('content/character/samurai_green/samurai_green.png', 'guide.png')

# Drawn stand-ins (ours): a number stone, a gate shut and open.
def stone(out, fill, edge):
    im = Image.new('RGBA', (3 * 32, 4 * 32))
    d = ImageDraw.Draw(im)
    for r in range(4):
        for c in range(3):
            x, y = c * 32, r * 32
            d.ellipse((x + 3, y + 9, x + 28, y + 28), fill=fill, outline=edge, width=2)
    im.save(os.path.join(SHEETS, out))
stone('stone.png', (214, 204, 182, 255), (92, 74, 58, 255))
stone('stone-lit.png', (255, 226, 120, 255), (150, 96, 20, 255))
def gate(out, shut):
    im = Image.new('RGBA', (3 * 32, 4 * 32))
    d = ImageDraw.Draw(im)
    for r in range(4):
        for c in range(3):
            x, y = c * 32, r * 32
            if shut:
                for px in (x + 4, x + 14, x + 24):
                    d.rectangle((px, y + 4, px + 5, y + 30), fill=(150, 98, 56, 255), outline=(70, 42, 24, 255))
                d.rectangle((x + 1, y + 10, x + 31, y + 15), fill=(120, 76, 40, 255), outline=(70, 42, 24, 255))
            else:
                d.rectangle((x + 1, y + 26, x + 7, y + 31), fill=(120, 76, 40, 255))
    im.save(os.path.join(SHEETS, out))
gate('gate-shut.png', True)
gate('gate-open.png', False)
print('made', W, 'x', H, 'map; firstgid village', FV)
