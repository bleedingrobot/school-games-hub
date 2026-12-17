#!/usr/bin/env python3
"""
Paints every outdoor Maths Monsters map in the round 2 style James chose (docs/MONSTERS-QUESTS-PLAN.md, Q.6).
Runs on this computer; the painting happens in ComfyUI on James's gaming PC.

  python scripts/monsters-map-paint.py parts [name]   paint the textures and sprites the maps need (skips ones already made)
  python scripts/monsters-map-paint.py map <id>|all   build a painted map from its paint plan
  python scripts/monsters-map-paint.py map indoor     build the 13 indoor rooms (Healing Centre, tower halls and tops) from their tile maps
  python scripts/monsters-map-paint.py planet-parts   turn the raw Planet Numora maptex-/mapspr- pictures into parts (tex-<name>.png, alien-<name>.png)
  python scripts/monsters-map-paint.py map planet     build the 23 Planet Numora maps (11 outdoor + 12 Star Dome rooms)
  python scripts/monsters-map-paint.py sheet          a contact sheet of every part

Each map's plan (scripts/monster-maps/paint-plans/<id>.json, written by `node scripts/make-monster-maps.mjs`) says
which squares are path and long grass and what stands where. A map becomes two pictures in
src/games/monsters/art/painted/maps/: <id>.webp (the ground with everything that never changes) and <id>-above.webp
(tree tops and roofs, drawn over the walkers). Every square stays exactly where the game expects it: 64 px a square.
Use ~/.cache/rembg-venv/bin/python (Pillow, numpy, scipy, rembg).
"""
import importlib.util, json, sys, time
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import distance_transform_edt, gaussian_filter, zoom

ROOT = Path(__file__).resolve().parent.parent
PARTS = ROOT / 'docs/monsters-art/map-parts'
PLANS = ROOT / 'scripts/monster-maps/paint-plans'
OUT = ROOT / 'src/games/monsters/art/painted/maps'
S = 64
OUTDOOR = ['harbour-town', 'kauri-bush', 'shell-beach', 'fire-mountain', 'snowy-peaks', 'glowworm-caves', 'harbour-city', 'steam-valley', 'lagoon-isle', 'aurora-hollow']

spec = importlib.util.spec_from_file_location('wa', ROOT / 'scripts/monsters-world-art.py')
wa = importlib.util.module_from_spec(spec); spec.loader.exec_module(wa)

# ---------- the parts ----------
STYLE = 'hand-painted, soft painterly brush strokes, bright cheerful colours, polished modern cosy top-down RPG game art, friendly for children'
# Positive words only: this model paints whatever a prompt names, even after "no" ("no grid" gave grids).
FLAT = 'flat even soft lighting, one even natural surface spreading all over, organic and irregular'
def texture(words, style=STYLE): return f'seamless tileable top-down texture of {words}, {style}, {FLAT}'
# The game-art words drew coins and smiley faces on bare stone, so plain rock and dark water use these instead.
NATURAL = 'painterly digital painting of real natural stone, soft brush strokes, muted natural colours'
# Textures repainted with a new seed after the first tries came out wrong.
RESEED = {'cavefloor': 900, 'rockwall': 900, 'cavewater': 900}
TEX = {
    # green bush and town
    'grass': texture('a lush bright green meadow lawn, short soft grass blades with subtle light and dark patches, no flowers'),
    'path': texture('a firm packed light-brown earth footpath with small scattered pebbles and crisp little stones, clear detail, dry and sunny, no grass'),
    'long': texture('dense tall wild grass, deep dark green, thick tufts of long blades in several shades of dark green, darker and richer than a lawn, no flowers'),
    'water': texture('calm turquoise blue pond water, soft organic curved ripple lines and a few light sparkles, smooth continuous surface, no tiles, no grid'),
    # beach
    'sand': texture('soft pale golden beach sand with gentle wind ripples and a few tiny shells'),
    'sandpath': texture('firm damp darker tan sand, smooth and packed, a walking track along a beach'),
    'dune': texture('tall green and golden dune grass, spiky marram grass tufts growing thickly in sand'),
    'sea': texture('clear shallow tropical sea water, bright turquoise and blue, soft wave ripples and sparkles, no tiles, no grid'),
    # snow
    'snow': texture('fresh clean white snow with soft pale blue shading and gentle drifts'),
    'snowpath': texture('a trodden snowy footpath, packed snow with footprints and a little grey grit, crisp detail'),
    'tussock': texture('thick frosty alpine tussock grass, pale green and silver blades dusted with snow'),
    'ice': texture('smooth glassy pale blue frozen lake ice with long thin white cracks and soft frosty swirls, organic and irregular'),
    # volcanic ash
    'ash': texture('dark grey volcanic ash ground, soft powdery ash scattered with small black pumice pebbles and thin glowing orange cracks'),
    'ashpath': texture('a winding reddish brown volcanic gravel track of small crunchy scoria pebbles, loose and irregular'),
    'scorched': texture('dry scorched orange and brown tussock grass, thick tufts, hot and dusty'),
    'lava': texture('flowing molten orange and yellow lava with swirling dark red crust and bright glowing rivers, liquid and irregular'),
    'hotwater': texture('steaming milky turquoise hot spring water with soft bubbles, no tiles, no grid'),
    # cave
    'cavefloor': texture('smooth dark slate grey cave ground, soft uneven damp stone with gentle blue-grey shading and fine sandy grit, all one grey stone', NATURAL),
    'cavepath': texture('a worn sandy-grey stone path through a cave, flat stepping slabs, crisp detail'),
    'moss': texture('thick soft cave moss in teal and green with tiny glowing blue dots, like glowworms'),
    'rockwall': texture('rough jagged dark grey cliff rock seen from above, layered slate ridges and deep shadowed crevices, all one grey stone', NATURAL),
    'cavewater': texture('dark still underground pool water, deep navy blue with soft pale blue ripple reflections, all one smooth liquid surface', NATURAL),
    # city
    'cobble': texture('a neat grey cobblestone street, rounded stones in tidy rows, crisp detail'),
}
SOLO = 'seen from a high three-quarter top-down view, hand-painted polished cosy RPG game sprite, bright friendly colours, soft shading, isolated on a plain flat pure white background, no ground, no shadow, no text, no people'
def tree(kind): return (f'one single {kind}, whole tree with a short trunk visible at the bottom, {SOLO}', 768, 1024)
def solo(thing, w=768, h=768): return (f'one single {thing}, {SOLO}', w, h)
SPR = {
    'tree-a': tree('New Zealand kauri tree with a rounded dense leafy dome canopy of layered green foliage'),
    'tree-b': tree('tall slim New Zealand kauri tree with a tufted conical canopy of layered green foliage'),
    'tree-d': tree('New Zealand pohutukawa tree with a wide rounded canopy of dark green leaves dotted with bright red flowers'),
    'tree-e': tree('New Zealand rimu tree with soft drooping weeping branches of fine green foliage'),
    'tree-f': tree('small round New Zealand karaka tree with glossy bright green leaves'),
    'bush-a': solo('round leafy green bush with a few tiny pink flowers'),
    'bush-b': solo('small round dark green native shrub, fluffy foliage'),
    'flax': solo('clump of New Zealand flax, harakeke, with long sword-shaped green leaves fanning out'),
    'nikau': tree('New Zealand nikau palm with a smooth ringed trunk and a neat crown of long green fronds'),
    'pine-snow': tree('snowy pine tree, dark green branches heavy with white snow'),
    'tall-snow': tree('tall snowy fir tree, a narrow cone of dark green branches covered in snow and icicles'),
    'bush-snow': solo('small round bush covered in white snow'),
    'rock-snow': solo('grey boulder with a cap of white snow'),
    'boulder-dark': solo('dark volcanic boulder, black and charcoal grey rough rock with a faint orange glow in its cracks'),
    'tree-autumn': tree('tree with bright orange and red autumn leaves'),
    'stalagmite': solo('tall pointy cave stalagmite of grey and blue stone', 768, 1024),
    'crystal': solo('cluster of glowing blue and purple cave crystals'),
    'house-red': solo('cosy small cottage with a red tiled roof, wooden plank walls, two small windows and a clear wooden front door in the middle of the front wall, the front wall facing us, symmetrical', 1024, 1024),
    'house-blue': solo('cosy small stone cottage with a blue-grey slate roof, stone walls, two small windows and a clear wooden front door in the middle of the front wall, the front wall facing us, symmetrical', 1024, 1024),
    'tower': solo('tall square stone tower with a pointed blue roof, a big arched wooden door at the bottom centre, small windows and a little flag on top, the front facing us, symmetrical', 1024, 1280),
    'sign-a': solo('small wooden signpost with a blank wooden board on a post, no writing'),
    'sign-b': solo('small wooden sign on two posts with a blank board, no writing'),
    'board': solo('wooden notice board on two posts with a little roof and a few blank paper notes pinned on it, no writing'),
    'fence': solo('short straight wooden fence, three posts with two rails, running left to right', 1024, 512),
    'flowers-a': solo('small cluster of yellow and white daisies with green leaves'),
    'flowers-b': solo('small cluster of pink and purple wildflowers with green leaves'),
    'nest-warm': solo('round bird nest of sticks and warm sand with steam rising, empty'),
    'nest-water': solo('round nest of soft green seaweed and shells, empty'),
    'nest-cold': solo('round nest scraped into snow, lined with white feathers, empty'),
    'monster-box': solo('small friendly storage machine like a big blue metal chest with a round glowing window and a handle'),
    'monster-book': solo('wooden reading stand holding a big open red book'),
}

# ---------- indoor rooms: the Healing Centre and both rooms of every Topic Tower, each in its own look ----------
INDOOR = ['healing-centre'] + [f'tower-{n}-{r}' for n in range(1, 7) for r in ('hall', 'top')]
# A wall seen straight on, for the back wall (the floor textures are top-down like the outdoor ones).
def wall(words): return f'seamless tileable flat front view of an indoor wall of {words}, {STYLE}, flat even soft lighting, straight on'
# Per room look: floor, wall, banner, and (tower tops) the two statues. A tower's hall and top share one look.
ROOM_LOOK = {
    'heal': ('clean pale honey-coloured wooden floorboards, smooth polished planks', 'soft pale pink painted wooden wall planks running straight up and down, smooth and clean',
             'hanging cloth banner, white with a big soft red cross and a little pink heart, gold trim'),
    'leaf': ('old wooden floorboards with thin lines of soft green moss in the gaps between the planks and a few fallen leaves', 'mossy green-grey stone bricks with small ferns and ivy growing between them',
             'hanging cloth banner, deep green with a big golden fern leaf, gold trim'),
    'water': ('smooth pale blue and white tiled floor with soft wavy patterns, like a bathhouse', 'pale blue stone bricks with little shells and starfish set into them',
              'hanging cloth banner, deep blue with a big white wave and a water drop, gold trim'),
    'fire': ('warm reddish brown stone flagstones with thin glowing orange cracks between them', 'dark red bricks with warm orange glow and soot marks',
             'hanging cloth banner, red with a big golden flame, gold trim'),
    'ice': ('frosty pale blue stone slabs dusted with snow and thin ice', 'big pale blue ice blocks with frost and white snow on their edges',
            'hanging cloth banner, icy pale blue with a big white snowflake, silver trim'),
    'spark': ('dark blue-grey slate flagstones of mixed sizes with thin glowing yellow cracks running between some of them', 'purple-grey stone bricks with copper pipes and small glowing yellow lamps',
              'hanging cloth banner, purple with a big yellow lightning bolt, gold trim'),
    'stone': ('old castle floor of big plain weathered flagstones, every stone soft warm grey, a little moss in some cracks', 'dry stone wall of rough flat grey slate pieces stacked in uneven layers, all cool grey and blue-grey',
              'hanging cloth banner, slate grey with a big golden mountain and gem, gold trim'),
}
STATUE = {
    'leaf': 'stone statue on a round plinth of a friendly little dinosaur monster with smiling eyes and a big leaf growing on its head, green moss on it',
    'water': 'stone statue on a round plinth of a friendly crab monster, with a little fountain of water',
    'fire': 'stone statue on a round plinth of a friendly fire lizard monster, with a small flame burning in a bowl',
    'ice': 'statue carved from clear blue ice on a round plinth of a friendly penguin monster',
    'spark': 'brass statue on a round plinth of a friendly lightning bug monster, with small yellow sparks',
    'stone': 'carved granite statue on a round plinth of a friendly rock golem monster holding a gem',
}
ROOM_THEME = {'healing-centre': 'heal', **{f'tower-{n}-{r}': t for n, t in enumerate(['leaf', 'water', 'fire', 'ice', 'spark', 'stone'], 1) for r in ('hall', 'top')}}
for t, (floor, w_, banner) in ROOM_LOOK.items():
    TEX[f'floor-{t}'] = texture(floor)
    TEX[f'wall-{t}'] = wall(w_)
    SPR[f'banner-{t}'] = solo(banner + ', hanging from a short wooden pole, seen straight on', 512, 768)
for t, words in STATUE.items(): SPR[f'statue-{t}'] = solo(words, 768, 1024)
SPR.update({
    'window': solo('small arched stone window in a wall with wooden shutters open and blue sky in it, seen straight on', 768, 768),
    'door-in': solo('arched wooden door with iron studs and a round handle in a stone doorway, seen straight on from inside a room', 768, 1024),
    'counter': solo('long low wooden shop counter seen straight on from the front, perfectly level with a flat bottom edge resting on the floor, panelled front, smooth top, a little bell on it', 1024, 768),
    'poster': solo('small wooden easel standing on the floor holding a bright poster of a smiling cartoon monster with a heart, no writing', 768, 1024),
    'plant-pot': solo('round green leafy plant in a big terracotta pot'),
    'cupboard': solo('tall wooden cupboard with two doors and a shelf of jars on top, seen from the front', 768, 1024),
    'barrel': solo('round wooden barrel with iron hoops, upright'),
    'ladder-up': solo('tall wooden ladder standing straight up, leading to a square hole in a ceiling, seen from the front', 512, 1024),
    'ladder-down': solo('looking straight down from above at a dark square hole in wooden floorboards with a thin wooden frame, the top rungs of a wooden ladder inside going down into darkness, flat top-down view', 768, 768),
})
# Old tile number (the `walls` layer of the room's tile map) → what stands there.
ROOM_TILE = {161: 'window', 162: 'banner', 205: 'counter', 94: 'poster', 6: 'plant-pot', 90: 'door-in', 196: 'cupboard', 199: 'barrel', 201: 'ladder', 197: 'statue', 84: 'sign'}
WALL_TILE = 173

def txt2img(text, w, h, seed, dest):
    latent = {'7': {'class_type': 'EmptySD3LatentImage', 'inputs': {'width': w, 'height': h, 'batch_size': 1}}}
    wa.run(wa.base(text, seed, 1.0, latent), dest)

def tileable(im):
    """Offset by half, then cross-fade the original back in along the seams."""
    a = np.asarray(im.convert('RGB'), np.float32)
    h, w = a.shape[:2]
    r = np.roll(a, (h // 2, w // 2), (0, 1))
    xs, ys = np.arange(w), np.arange(h)
    bx = smooth(1 - np.abs(xs - w / 2) / 190)[None, :]
    by = smooth(1 - np.abs(ys - h / 2) / 190)[:, None]
    ex = smooth(np.minimum(xs, w - 1 - xs) / 230)[None, :]
    ey = smooth(np.minimum(ys, h - 1 - ys) / 230)[:, None]
    k = np.maximum(bx * ey, by * ex)[..., None]
    return Image.fromarray((a * k + r * (1 - k)).clip(0, 255).astype(np.uint8))

_session = None
def cutout(src, dest):
    global _session
    from rembg import new_session, remove
    _session = _session or new_session('isnet-general-use')
    cut = remove(Image.open(src).convert('RGB'), session=_session, alpha_matting=True)
    cut.crop(cut.getbbox()).save(dest)

# The model keeps dropping coloured gems into grey stone walls whatever the words, so these lose their colour after painting.
GREY = {'wall-stone'}

def parts(only=None):
    PARTS.mkdir(parents=True, exist_ok=True)
    t0 = time.time()
    for i, (n, text) in enumerate(TEX.items()):
        d = PARTS / f'tex-{n}.png'
        if (only and only != n) or d.exists(): continue
        raw = PARTS / f'_raw-tex-{n}.png'
        txt2img(text, 1024, 1024, 100 + i + RESEED.get(n, 0), raw)
        im = tileable(Image.open(raw))
        if n in GREY: im = Image.blend(im, im.convert('L').convert('RGB'), 0.92)
        im.save(d); print(d.name, round(time.time() - t0), flush=True)
    for i, (n, (text, w, h)) in enumerate(SPR.items()):
        d = PARTS / f'{n}.png'
        if (only and only != n) or d.exists(): continue
        raw = PARTS / f'_raw-{n}.png'
        txt2img(text, w, h, 200 + i * 7, raw)
        cutout(raw, d); print(d.name, round(time.time() - t0), flush=True)

# ---------- the biomes: which part paints what ----------
BIOMES = {
    'green': {'ground': 'grass', 'path': 'path', 'long': 'long', 'water': 'water', 'trees': ['tree-a', 'tree-b', 'tree-d', 'tree-e', 'tree-f'], 'bush': ['bush-a', 'bush-b'], 'flowers': True},
    'city': {'ground': 'grass', 'path': 'cobble', 'long': 'long', 'water': 'sea', 'trees': ['tree-a', 'tree-d', 'tree-f'], 'bush': ['bush-a', 'bush-b'], 'flowers': True},
    'beach': {'ground': 'sand', 'path': 'sandpath', 'long': 'dune', 'water': 'sea', 'trees': ['nikau'], 'bush': ['flax', 'bush-b']},
    'snow': {'ground': 'snow', 'path': 'snowpath', 'long': 'tussock', 'water': 'ice', 'trees': ['pine-snow'], 'bush': ['bush-snow']},
    'ash': {'ground': 'ash', 'path': 'ashpath', 'long': 'scorched', 'water': 'hotwater', 'trees': ['tree-autumn'], 'bush': ['boulder-dark']},
    'cave': {'ground': 'cavefloor', 'path': 'cavepath', 'long': 'moss', 'water': 'cavewater', 'trees': ['stalagmite'], 'bush': ['crystal']},
}
# What each marked thing is drawn with: (parts to pick from, height in squares or None for a width, tiles tall it covers).
ONE = {'tree': None, 'bush': None, 'snowPine': ['pine-snow'], 'snowBush': ['bush-snow'], 'boulder': ['rock-snow'], 'boulderDark': ['boulder-dark'],
       'stalagmite': ['stalagmite'], 'crystal': ['crystal'], 'autumnSmall': ['tree-autumn'], 'sign': ['sign-a', 'sign-b'], 'board': ['board'],
       'box': ['monster-box'], 'book': ['monster-book'], 'nest-warm': ['nest-warm'], 'nest-water': ['nest-water'], 'nest-cold': ['nest-cold'],
       'nest-jelly': ['alien-nest-jelly'], 'nest-gem': ['alien-nest-gem'], 'nest-shadow': ['alien-nest-shadow']}
TALL = {'bigTree': None, 'snowTree': ['tall-snow'], 'palm': ['nikau'], 'autumnTree': ['tree-autumn']}

# ---------- Planet Numora (alien world): the same maker, new parts ----------
# The raw pictures are painted by the alien art run (maptex-<name>.png, mapspr-<name>.png). `planet-parts` makes them into
# docs/monsters-art/map-parts/tex-<name>.png (made seamless) and alien-<name>.png (cut out). Alien sprites carry an `alien-`
# prefix so they never overwrite an Earth part (sign-a, stalagmite...).
ALIEN_RAW = Path('/tmp/alien2/art-inbox/monsters-alien')
def _pb(prefix, trees, bush, dome, rock, use=None, house='alien-pod', long=None, water=None, ground=None, path=None):
    return {'ground': ground or f'{prefix}-ground', 'path': path or f'{prefix}-path', 'long': long or f'{prefix}-long', 'water': water or f'{prefix}-water',
            'trees': [f'alien-{t}' for t in trees], 'bush': [f'alien-{t}' for t in bush], 'dome': f'alien-star-dome-{dome}' if dome else None,
            'rock': rock, 'house': house, 'puzzle': ['alien-puzzle-sign'], 'sign': ['alien-sign-a', 'alien-sign-b'],
            'use': {**{k: [f'alien-{n}' for n in v] for k, v in (use or {}).items()}}}
BIOMES.update({
    'crater': _pb('crater', ['stalagmite'], ['crystal-violet'], None, 'rockwall-moon', long='crater-ground', water='crater-path',
                  use={'crystal': ['crystal-violet', 'crystal-cyan'], 'stalagmite': ['stalagmite']}),
    'swamp': _pb('swamp', ['tree-swamp-a', 'tree-swamp-b'], ['bush-swamp', 'boulder-swamp'], 'goo', 'rockwall-moon'),
    'canyon': _pb('canyon', ['tree-canyon-a', 'tree-canyon-b'], ['bush-canyon', 'boulder-canyon'], 'crystal', 'rockwall-crystal',
                  use={'crystal': ['crystal-cyan', 'crystal-violet', 'crystal-pink'], 'stalagmite': ['stalagmite']}),
    'sky': _pb('sky', ['tree-sky-a', 'tree-sky-b'], ['bush-sky', 'boulder-sky'], 'gravity', 'rockwall-moon', use={'boulderDark': ['boulder-sky']}),
    'glow': _pb('glow', ['tree-glow-a', 'tree-glow-b'], ['bush-glow', 'boulder-glow'], 'spore', 'rockwall-dark', use={'autumnTree': ['tree-glow-b']}),
    'plasma': _pb('plasma', ['tree-plasma-a', 'tree-plasma-b'], ['bush-plasma', 'boulder-plasma'], 'plasma', 'rockwall-crystal',
                  use={'crystal': ['crystal-pink', 'crystal-violet']}),
    'dark': _pb('dark', ['tree-dark-a', 'tree-dark-b'], ['bush-dark', 'boulder-dark'], 'void', 'rockwall-dark', use={'stalagmite': ['stalagmite']}),
    # the moon crater: the dark side's parts with pale moon rock round the edge
    'moon': _pb('dark', ['tree-dark-a', 'tree-dark-b'], ['bush-dark', 'boulder-dark'], 'void', 'rockwall-moon', use={'stalagmite': ['stalagmite']}),
    # the Star Keeper's hall: the keeper's pale floor with a deep navy walkway
    'keeper': _pb('dark', ['tree-dark-a'], ['boulder-dark'], 'void', 'rockwall-dark', ground='floor-keeper', path='floor-void', long='floor-keeper', water='floor-void'),
})
PLANET_MAPS = ['crater-landing', 'wobble-swamp', 'jelly-caves', 'crystal-canyons', 'mirror-maze', 'floating-rocks', 'glowshroom-forest', 'plasma-falls',
               'dark-side', 'moon-crater', 'keeper-hall']
DOMES = ['goo', 'crystal', 'gravity', 'spore', 'plasma', 'void']   # Star Dome 1..6, same order as planet.mjs
DOME_ROOMS = [f'dome-{n}-{r}' for n in range(1, 7) for r in ('hall', 'top')]
ROOM_THEME.update({f'dome-{n}-{r}': t for n, t in enumerate(DOMES, 1) for r in ('hall', 'top')})
# The Earth room parts (cupboard, barrel...) are not in the repo, so a dome room borrows alien parts or draws a plain one.
PLANET_ALIAS = {'cupboard': 'alien-stalagmite', 'barrel': 'alien-crystal-cyan',
                **{f'{k}-{t}': f'alien-{k}-{t}' for t in DOMES for k in ('banner', 'statue')}}
def _draw_door():
    im = Image.new('RGBA', (512, 768), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((20, 20, 492, 768), 230, fill=(170, 190, 215, 255)); d.rounded_rectangle((60, 60, 452, 768), 200, fill=(40, 30, 90, 255))
    for i in range(14): d.ellipse((250 - 8 + (i * 97) % 300 - 150, 100 + (i * 131) % 600, 250 + 4 + (i * 97) % 300 - 150, 112 + (i * 131) % 600), fill=(255, 240, 160, 255))
    return im
def _draw_window():
    im = Image.new('RGBA', (512, 512), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((30, 30, 482, 482), 200, fill=(190, 200, 225, 255)); d.rounded_rectangle((70, 70, 442, 442), 170, fill=(20, 25, 80, 255))
    for x, y in [(160, 190), (300, 150), (340, 300), (200, 340), (250, 240)]: d.ellipse((x - 8, y - 8, x + 8, y + 8), fill=(255, 250, 200, 255))
    return im
def _draw_ladder_up():
    im = Image.new('RGBA', (256, 768), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for x in (50, 190): d.rounded_rectangle((x - 14, 0, x + 14, 768), 12, fill=(150, 170, 200, 255), outline=(70, 80, 120, 255), width=4)
    for y in range(40, 768, 90): d.rounded_rectangle((40, y - 10, 200, y + 10), 8, fill=(200, 215, 240, 255), outline=(70, 80, 120, 255), width=3)
    return im
def _draw_ladder_down():
    im = Image.new('RGBA', (512, 512), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((20, 20, 492, 492), 40, fill=(150, 170, 200, 255)); d.rounded_rectangle((60, 60, 452, 452), 24, fill=(15, 15, 50, 255))
    for y in (150, 260, 370): d.rounded_rectangle((110, y - 12, 402, y + 12), 10, fill=(200, 215, 240, 255))
    return im
PLANET_DRAWN = {'door-in': _draw_door, 'window': _draw_window, 'ladder-up': _draw_ladder_up, 'ladder-down': _draw_ladder_down}

def planet_parts():
    """Raw alien maptex-/mapspr- pictures → PARTS: textures made seamless (tex-<name>.png), sprites cut out (alien-<name>.png). Skips ones already made."""
    PARTS.mkdir(parents=True, exist_ok=True)
    for f in sorted(ALIEN_RAW.glob('maptex-*.png')):
        d = PARTS / f'tex-{f.name[len("maptex-"):]}'
        if d.exists(): continue
        tileable(Image.open(f)).save(d, optimize=True); print(d.name, flush=True)
    for f in sorted(ALIEN_RAW.glob('mapspr-*.png')):
        d = PARTS / f'alien-{f.name[len("mapspr-"):]}'
        if d.exists(): continue
        cutout(f, d); print(d.name, flush=True)

# ---------- building a map ----------
def smooth(t): t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)
def noise(h, w, scale, seed):
    n = np.random.default_rng(seed).random((h // scale + 3, w // scale + 3))
    n = zoom(n, scale, order=3)[:h, :w]
    return (n - n.mean()) / (n.std() + 1e-6)
def fbm(h, w, seed): return 0.65 * noise(h, w, 56, seed) + 0.35 * noise(h, w, 26, seed + 1)
_tex = {}
def tex(name, h, w, ox=0, oy=0, scale=0.62):
    key = (name, scale)
    if key not in _tex:
        t = Image.open(PARTS / f'tex-{name}.png').convert('RGB')
        _tex[key] = np.asarray(t.resize((int(t.width * scale), int(t.height * scale)), Image.LANCZOS), np.float32)
    a = _tex[key]
    return a[(np.arange(h) + oy) % a.shape[0]][:, (np.arange(w) + ox) % a.shape[1]]
def mask(cells, W, H, grow=0.0, blur=11, wob=0.2, seed=1):
    """A soft, slightly wobbly 0..1 mask at 64 px a square from a set of (x, y) squares."""
    m = np.zeros((H, W), np.float32)
    for x, y in cells: m[y, x] = 1
    big = np.pad(np.kron(m, np.ones((S, S), np.float32)), 40, mode='edge')
    f = gaussian_filter(big, blur) + wob * fbm(*big.shape, seed) * 0.5 + grow
    return smooth((f - 0.5) / 0.12 + 0.5)[40:-40, 40:-40]
def rim(m, width): return 1 - smooth(distance_transform_edt(m > 0.5) / width)
def blend(base, layer, m): return base * (1 - m[..., None]) + layer * m[..., None]
def rects(things, kind):
    return {(t['x'] + i, t['y'] + j) for t in things if t['kind'] == kind for j in range(t.get('h', 1)) for i in range(t.get('w', 1))}

def ground(plan, b):
    W, H = plan['width'], plan['height']
    h, w = H * S, W * S
    cells = lambda idx: {(i % W, i // W) for i in idx}
    img = tex(b['ground'], h, w, 100, 50)
    img = img * (0.97 + 0.03 * noise(h, w, 80, 5)[..., None])
    def area(cells_, name, seed, *, grow=0.06, blur=15, wob=0.45, rim_w=22, rim_k=0.30, shore=(120, 90, 50), foam=True, scale=0.5):
        nonlocal img
        if not cells_: return
        m = mask(cells_, W, H, grow=grow, blur=blur, wob=wob, seed=seed)
        s2 = gaussian_filter(m, 9)
        edge = np.clip(s2 - m * 0.9, 0, 1)
        img = img * (1 - 0.35 * edge[..., None]) + np.array(shore, np.float32) * 0.21 * edge[..., None]
        t = tex(name, h, w, 20, 20, scale) * (1 - rim_k * rim(m, rim_w)[..., None])
        if foam:
            f = (rim(m, 4) * 0.5)[..., None]
            t = t * (1 - f * 0.6) + 255 * f * 0.6
        img = blend(img, t, m)
    # long grass: darker tufts with a dark edge, so it reads clearly
    longm = mask(cells(plan['grass']), W, H, blur=14, wob=0.5, seed=11)
    img = blend(img, tex(b['long'], h, w, 300, 200, 0.33) * 0.9 * (1 - 0.18 * rim(longm, 9)[..., None]), longm)
    img = img * (1 - 0.12 * (gaussian_filter(longm, 7) * (1 - longm))[..., None])
    # paths: crisper than round 2 (less blur and wobble, a firmer edge)
    pathm = mask(cells(plan['paths']), W, H, blur=9, wob=0.25, seed=21)
    pt = tex(b['path'], h, w, 40, 70, 0.55) * (1 + 0.04 * noise(h, w, 30, 9)[..., None]) * (1 - 0.16 * rim(pathm, 10)[..., None])
    img = img * (1 - 0.18 * (gaussian_filter(pathm, 5) * (1 - pathm))[..., None])
    img = blend(img, pt, pathm)
    # ice is a floor you walk on; water, lava and rock walls are areas you can't
    area(rects(plan['things'], 'ice'), 'ice', 41, grow=0.0, blur=10, wob=0.2, rim_w=10, rim_k=0.15, shore=(200, 220, 240), foam=False)
    area(rects(plan['things'], 'water'), b['water'], 31)
    area(rects(plan['things'], 'lava'), 'lava', 51, rim_k=0.4, shore=(40, 20, 10), foam=False)
    area(rects(plan['things'], 'rock'), b.get('rock', 'rockwall'), 61, grow=0.08, blur=8, wob=0.3, rim_w=14, rim_k=-0.25, shore=(10, 15, 25), foam=False, scale=0.6)
    return Image.fromarray(img.clip(0, 255).astype(np.uint8))

_spr = {}
def sprite(name):
    if name not in _spr:
        f = PARTS / f'{PLANET_ALIAS.get(name, name)}.png'
        _spr[name] = Image.open(f).convert('RGBA') if f.exists() or name not in PLANET_DRAWN else PLANET_DRAWN[name]()
    return _spr[name]
def fit(im, w=None, h=None):
    if h: w = round(im.width * h / im.height)
    else: h = round(im.height * w / im.width)
    return im.resize((max(1, w), max(1, h)), Image.LANCZOS)
def shadow(w, h, cx, base, rx, ry, k=0.34):
    a = Image.new('L', (w, h), 0)
    ImageDraw.Draw(a).ellipse((cx - rx, base - ry, cx + rx, base + ry), fill=int(255 * k))
    return a.filter(ImageFilter.GaussianBlur(ry * 0.5))
def upper(sp, cut):
    """The part of a sprite above `cut` (px from its top), fading over 10 px: what stands in front of a walker."""
    a = np.asarray(sp.getchannel('A'), np.float32) * smooth(1 - (np.arange(sp.height) - cut) / 10)[:, None]
    up = sp.copy(); up.putalpha(Image.fromarray(a.astype(np.uint8))); return up

def paint_map(map_id):
    plan = json.load(open(PLANS / f'{map_id}.json'))
    b = BIOMES['city' if map_id == 'harbour-city' else plan['biome']]
    W, H = plan['width'], plan['height']
    h, w = H * S, W * S
    full = ground(plan, b).convert('RGBA')
    above = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    rng = np.random.default_rng(sum(map(ord, map_id)))
    items = []  # (base y, sprite, left, top, cut or None, shadow)
    pick = lambda names, i: names[(i * 7 + int(rng.integers(0, 97))) % len(names)]
    edge = lambda x, y: x in (0, W - 1) or y in (0, H - 1)
    for i, t in enumerate(plan['things']):
        k, x, y = t['kind'], t['x'], t['y']
        cx = x * S + 32
        if k in ONE or k.startswith('puzzle-'):
            names = b.get('use', {}).get(k) or ONE.get(k) or (b['trees'] if k == 'tree' else b['bush'] if k == 'bush' else b.get('puzzle') or ['sign-a', 'sign-b'])
            n = pick(names, i)
            treeish = k in ('tree', 'snowPine', 'autumnSmall', 'stalagmite')
            if treeish:
                ht = (88 if edge(x, y) else 112) + int(rng.integers(-10, 12))
                sp = fit(sprite(n), h=ht)
            elif k in ('sign', 'board') or k.startswith('puzzle-'): sp = fit(sprite(n), w=(66 if n == 'alien-puzzle-sign' else 58) if k != 'board' else 70)
            else: sp = fit(sprite(n), w=int(76 + rng.integers(0, 14)))
            if rng.random() < 0.5 and k not in ('sign', 'board', 'box', 'book'): sp = sp.transpose(Image.FLIP_LEFT_RIGHT)
            base = y * S + 60
            cut = sp.height - 40 if treeish else (sp.height - 24 if k in ('bush', 'snowBush') else None)
            items.append((base + (1000 if k in ('sign', 'board') else 0), sp, cx - sp.width // 2, base - sp.height, cut, (cx, base - 2, 30 if treeish else 24, 8)))
        elif k in TALL:
            names = b.get('use', {}).get(k) or TALL[k] or b['trees']
            sp = fit(sprite(pick(names, i)), h=200 + int(rng.integers(-12, 14)))
            if rng.random() < 0.5: sp = sp.transpose(Image.FLIP_LEFT_RIGHT)
            base = y * S + 62
            items.append((base, sp, cx - sp.width // 2, base - sp.height, sp.height - 48, (cx, base, 36, 10)))
        elif k in ('house', 'tower', 'dome'):
            n = b['dome'] if k == 'dome' else b['house'] if k == 'house' and b.get('house') else 'tower' if k == 'tower' else ('house-red' if t.get('roof') == 'red' else 'house-blue')
            tw, th = t['w'], t['h']
            sp = fit(sprite(n), w=tw * S + 20)
            if n.startswith('alien-') and sp.height > th * S + 24: sp = fit(sprite(n), h=th * S + 24)
            base = (y + th) * S + 4
            items.append((base, sp, x * S - 10, base - sp.height, int(sp.height * 0.6), None))
        elif k == 'fence':
            for j in range(t['w']):
                sp = fit(sprite('fence'), w=S + 6)
                base = y * S + 52
                items.append((base, sp, (x + j) * S - 3, base - sp.height, None, None))
    # flowers on the green maps, where the tile map had them (ground tile 3)
    if b.get('flowers'):
        M = json.load(open(ROOT / f'shared/monsters/maps/{map_id}.json'))
        g = next(l['data'] for l in M['layers'] if l['name'] == 'ground')
        for i, v in enumerate(g):
            if v != 3: continue
            x, y = i % W, i // W
            sp = fit(sprite('flowers-a' if rng.random() < .5 else 'flowers-b'), w=int(rng.integers(34, 48)))
            ox, oy = int(rng.integers(-8, 8)), int(rng.integers(-6, 6))
            items.append((y * S - 1000, sp, x * S + 32 - sp.width // 2 + ox, y * S + 46 + oy - sp.height // 2, None, None))
    items.sort(key=lambda t: t[0])
    shadows = np.zeros((h, w), np.uint8)
    for *_, shd in items:
        if shd: shadows = np.maximum(shadows, np.asarray(shadow(w, h, *shd)))
    sh = Image.new('RGBA', (w, h), (25, 40, 20, 0)); sh.putalpha(Image.fromarray(shadows))
    full = Image.alpha_composite(full, sh)
    for _, sp, x0, y0, cut, _ in items:
        layer = Image.new('RGBA', (w, h), (0, 0, 0, 0)); layer.paste(sp, (x0, y0)); full.alpha_composite(layer)
        if cut:
            top = Image.new('RGBA', (w, h), (0, 0, 0, 0)); top.paste(upper(sp, cut), (x0, y0)); above.alpha_composite(top)
    OUT.mkdir(parents=True, exist_ok=True)
    full.convert('RGB').save(OUT / f'{map_id}.webp', quality=78, method=6)
    above.save(OUT / f'{map_id}-above.webp', quality=78, method=6)
    full.convert('RGB').save(PARTS / f'_map-{map_id}.png')
    print(map_id, (OUT / f'{map_id}.webp').stat().st_size // 1024, 'KB +', (OUT / f'{map_id}-above.webp').stat().st_size // 1024, 'KB', flush=True)

def paint_room(map_id):
    """An indoor room, straight from its tile map: the floor, the back wall seen straight on, the other walls from above,
    and each old tile's thing painted where it stood. Same two pictures and 64 px squares as the outdoor maps."""
    M = json.load(open(ROOT / f'shared/monsters/maps/{map_id}.json'))
    W, H = M['width'], M['height']
    h, w = H * S, W * S
    t = ROOM_THEME[map_id]
    walls = next(l['data'] for l in M['layers'] if l['name'] == 'walls')
    at = lambda x, y: walls[y * W + x]
    face_rows = 0
    while face_rows < H and all(at(x, face_rows) for x in range(W)): face_rows += 1
    # the floor, a little uneven, then the back wall with a skirting line and its shadow on the floor
    img = tex(f'floor-{t}', h, w, 30, 30, 0.45) * (0.97 + 0.03 * noise(h, w, 80, 5)[..., None])
    fy = face_rows * S
    img[:fy] = tex(f'wall-{t}', fy, w, 0, 0, 0.4)
    img[fy - 6:fy] *= 0.55
    img[fy:fy + 40] *= (1 - 0.3 * smooth(1 - np.arange(40) / 40))[:, None, None]
    # the side and front walls seen from above: darker, with a soft shadow where they meet the floor
    tops = {(x, y) for y in range(face_rows, H) for x in range(W) if at(x, y) == WALL_TILE}
    if tops:
        m = np.kron(np.array([[1. if (x, y) in tops else 0. for x in range(W)] for y in range(H)], np.float32), np.ones((S, S), np.float32))
        sh = gaussian_filter(m, 10) * (1 - m)
        img = img * (1 - 0.35 * sh[..., None])
        img = blend(img, tex(f'wall-{t}', h, w, 17, 9, 0.4) * 0.62 * (1 + 0.25 * rim(1 - m, 6)[..., None]), m)
    full = Image.fromarray(img.clip(0, 255).astype(np.uint8)).convert('RGBA')
    above = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    items = []  # (base y, sprite, left, top, cut or None, shadow)
    hall = map_id.endswith('-hall')
    seen = set()
    for i, g in enumerate(walls):
        k = ROOM_TILE.get(g)
        x, y = i % W, i // W
        if not k or (x, y) in seen: continue
        cx, bottom = x * S + 32, (y + 1) * S
        if k == 'counter':  # side-by-side counter squares make one long counter
            run = 1
            while x + run < W and at(x + run, y) == g: seen.add((x + run, y)); run += 1
            sp = fit(sprite('counter'), w=run * S + 4)
            items.append((bottom - 2, sp, x * S - 2, bottom - 2 - sp.height, None, (x * S + run * 32, bottom - 6, run * 32, 6)))
        elif k == 'window' and ROOM_TILE.get(at(x, y + 1)) == 'statue': continue  # a statue in front would half hide it
        elif k in ('window', 'banner'):  # on the back wall
            sp = fit(sprite(f'banner-{t}' if k == 'banner' else k), w=58 if k == 'banner' else 54)
            top = y * S - 34 if k == 'banner' else y * S + 32 - sp.height // 2
            # a ladder up in front of the banner would hide it: hang one either side instead
            spots = [cx - S, cx + S] if k == 'banner' and ROOM_TILE.get(at(x, y + 1)) == 'ladder' and hall else [cx]
            items += [(-1000, sp, c - sp.width // 2, top, None, None) for c in spots]
        elif k == 'door-in':
            sp = fit(sprite('door-in'), h=S - 4)
            items.append((-999, sp, cx - sp.width // 2, y * S + 2, None, None))
        elif k == 'ladder' and not hall:  # a hole in the floor: nothing stands up
            sp = fit(sprite('ladder-down'), w=60)
            items.append((-998, sp, cx - sp.width // 2, y * S + 32 - sp.height // 2, None, None))
        else:
            n, size = {'ladder': ('ladder-up', {'h': 150}), 'cupboard': ('cupboard', {'h': 112}), 'statue': (f'statue-{t}', {'h': 116}),
                       'barrel': ('barrel', {'w': 54}), 'poster': ('poster', {'h': 84}), 'plant-pot': ('plant-pot', {'w': 60}), 'sign': ('sign-a', {'w': 58})}[k]
            sp = fit(sprite(n), **size)
            base = bottom - 4 if k in ('ladder', 'cupboard') else y * S + 60
            cut = None if k in ('ladder', 'sign') else sp.height - 30
            items.append((base, sp, cx - sp.width // 2, base - sp.height, cut, None if k == 'ladder' else (cx, base - 2, 26, 8)))
    items.sort(key=lambda it: it[0])
    shadows = np.zeros((h, w), np.uint8)
    for *_, shd in items:
        if shd: shadows = np.maximum(shadows, np.asarray(shadow(w, h, *shd)))
    sh = Image.new('RGBA', (w, h), (30, 20, 15, 0)); sh.putalpha(Image.fromarray(shadows))
    full = Image.alpha_composite(full, sh)
    for _, sp, x0, y0, cut, _ in items:
        layer = Image.new('RGBA', (w, h), (0, 0, 0, 0)); layer.paste(sp, (x0, y0)); full.alpha_composite(layer)
        if cut:
            top = Image.new('RGBA', (w, h), (0, 0, 0, 0)); top.paste(upper(sp, cut), (x0, y0)); above.alpha_composite(top)
    OUT.mkdir(parents=True, exist_ok=True)
    full.convert('RGB').save(OUT / f'{map_id}.webp', quality=80, method=6)
    above.save(OUT / f'{map_id}-above.webp', quality=78, method=6)
    full.convert('RGB').save(PARTS / f'_map-{map_id}.png')
    print(map_id, (OUT / f'{map_id}.webp').stat().st_size // 1024, 'KB', flush=True)

def sheet():
    names = [f'tex-{n}' for n in TEX] + list(SPR)
    have = [n for n in names if (PARTS / f'{n}.png').exists()]
    cols = 8; c = 200
    out = Image.new('RGB', (cols * c, ((len(have) + cols - 1) // cols) * (c + 20)), (120, 140, 120))
    d = ImageDraw.Draw(out)
    for i, n in enumerate(have):
        im = Image.open(PARTS / f'{n}.png').convert('RGBA'); im.thumbnail((c - 10, c - 10))
        x, y = (i % cols) * c, (i // cols) * (c + 20)
        out.paste(im, (x + 5, y + 5), im); d.text((x + 5, y + c), n, fill='white')
    out.save(ROOT / 'docs/monsters-art-test/map-parts-sheet.png'); print('sheet', len(have), 'of', len(names))

if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'parts': parts(*(sys.argv[2:3]))
    elif cmd == 'planet-parts': planet_parts()
    elif cmd == 'map':
        ids = {'all': OUTDOOR, 'indoor': INDOOR, 'planet': PLANET_MAPS + DOME_ROOMS}.get(sys.argv[2], sys.argv[2:])
        [paint_room(m) if m in INDOOR + DOME_ROOMS else paint_map(m) for m in ids]
    elif cmd == 'sheet': sheet()
