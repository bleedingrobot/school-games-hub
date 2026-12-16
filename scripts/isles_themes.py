"""
The words for the Sky Isles expansion islands' pictures (docs/plans/isles-expansions/PLAN.md), painted by
scripts/isles-art.py as `<theme>/<picture>` (for example `frost/bld-farm-1`). Every island has the same pieces as Sky
Isle: 5 bases (painted over today's bases, so the clearings stay where the game puts its spots), 6 buildings at 3
levels and the empty-spot marker, 12 decorations, the 4 landmark stages, the garden, 3 backgrounds, 6 islanders and 2
scenes. Only positive wording: the model draws whatever a prompt names.
"""
from __future__ import annotations

BUILDING_KINDS = ['farm', 'mine', 'dock', 'house', 'workshop', 'library']
DECOR_IDS = ['flowers', 'bench', 'lantern', 'cherry', 'chimes', 'bridge', 'fountain', 'balloon', 'rainbow', 'flags', 'arch', 'telescope']
WALKS = ['carrying a basket', 'flying a little kite', 'with a walking stick', 'carrying a loaf of bread', 'with a fishing rod over one shoulder', 'with a watering can']

THEMES: dict[str, dict] = {
    'frost': {
        'top': 'its top a flat snowy meadow of soft white snow with a few small frosted pine trees',
        'under': 'its icy pale-blue underside tapering downwards with sparkling icicles and two small frozen waterfalls',
        'foot': 'a little patch of fresh snow',
        'sky': 'a crisp pale-blue winter sky with soft green and violet northern lights shimmering high above',
        'buildings': {
            'farm': 'glass greenhouse dome full of green vegetables, its frame dusted with snow',
            'mine': 'ice cave mine entrance in a snowy rock with a mine cart of glowing pale-blue ice crystals',
            'dock': 'wooden jetty on a little iceberg with a sky-boat with a white sail moored to it',
            'house': 'cosy snow igloo with a round wooden door and warm light inside',
            'workshop': 'timber windmill workshop with snowy sails and icicles on its roof',
            'library': 'library tower made of clear blue ice with frosted round windows',
        },
        'house_levels': ['A single small round snow igloo with a little wooden door and warm light glowing inside',
                         'A single cosy log cabin with a snowy roof, smoking chimney and a sled by the door',
                         'A single grand ice lodge of logs and blue ice with snowy roofs, many glowing windows and chimney smoke'],
        'decor': {
            'flowers': 'A small cheerful snowman with a carrot nose and a red scarf',
            'bench': 'A small bench carved from blue ice with a fluffy rug on it',
            'lantern': 'A small lantern made of icicles with a warm glow inside',
            'cherry': 'A small snowy pine tree with tiny lights',
            'chimes': 'Sparkling icicle wind chimes hanging from a little wooden frame',
            'bridge': 'A little arched footbridge made of blue ice with snowy rails',
            'fountain': 'A small round fountain frozen into sparkling ice swirls',
            'balloon': 'A small hot-air balloon striped in green and violet like the northern lights, tied down by ropes',
            'rainbow': 'A small garden gate under an arch glowing with green and violet northern lights',
            'flags': 'A tall pole with bright triangular flags with little penguins on them',
            'arch': 'A welcome arch made of packed snow with pine branches on top',
            'telescope': 'A shiny brass telescope on a little snowy platform, pointing up at the northern lights',
        },
        'landmark': [
            'The first stage of a tall ice spire: a round base of carved blue ice blocks with scaffolding around it',
            'A half-built tall spire of clear blue ice, a short tower with frosted windows and scaffolding at the top',
            'A nearly finished tall spire of clear blue ice with a balcony, its crystal top still open',
            'A finished tall spire of clear blue ice with a glowing crystal at its tip, green and violet northern lights flowing up from it into the sky',
        ],
        'people': 'in a warm puffy parka, woolly hat and mittens',
        'night': 'snowy',
    },
    'shore': {
        'top': 'its top a flat sunny beach of soft golden sand with a few palm trees and pōhutukawa trees',
        'under': 'its sandy-rock underside tapering downwards with seashells, little rock pools and two small waterfalls of sparkling sea water',
        'foot': 'a little patch of golden sand',
        'sky': 'a bright summer sky over a sparkling turquoise sea far below, seagulls',
        'buildings': {
            'farm': 'fruit grove of little orange and lemon trees with a wooden fruit stall',
            'mine': 'sea cave in a sandy rock with a wooden cart of shiny pearls and shells',
            'dock': 'wooden surf jetty with a sky-boat with a striped sail moored to it',
            'house': 'beach house',
            'workshop': 'wooden surfboard shed with colourful surfboards leaning on it and a little windmill',
            'library': 'round library tower decorated with seashells, with a blue pointed roof',
        },
        'house_levels': ['A single small New Zealand beach bach, a little painted wooden holiday hut with a deck and a towel on the rail',
                         'A single two-storey wooden beach house with a big deck, a sun umbrella and surfboards',
                         'A single grand beach lodge with white wooden walls, wide verandas, many windows and colourful beach umbrellas'],
        'decor': {
            'flowers': 'A small sandcastle with a little flag on top and a bucket and spade',
            'bench': 'A colourful striped beach umbrella over a beach towel',
            'lantern': 'A small lantern made from a big seashell with a warm glow inside',
            'cherry': 'A small pōhutukawa tree covered in bright red summer flowers',
            'chimes': 'Seashell wind chimes hanging from a piece of driftwood',
            'bridge': 'A little arched footbridge made of driftwood with rope rails',
            'fountain': 'A small rock pool with a starfish and a little crab in clear water',
            'balloon': 'A big colourful diamond kite flying on a string tied to a wooden peg',
            'rainbow': 'A small garden gate under an arch of water spray from a friendly whale with a rainbow in the spray',
            'flags': 'A tall pole with bright colourful beach bunting fluttering',
            'arch': 'An arch made of colourful surfboards with bright painted stripes, a garland of seashells hanging across the top',
            'telescope': 'A shiny brass spyglass on a little wooden stand, pointing out to sea',
        },
        'landmark': [
            'The first stage of a giant sandcastle: one wide round sand wall with a wooden bucket and spade beside it',
            'A half-built giant sandcastle with sand walls and two short towers',
            'A nearly finished giant sandcastle with tall towers, battlements and seashell windows, an empty flagpole on top',
            'A finished giant sandcastle with tall towers and seashell windows, a big bright flag flying on top and sparkling sea spray around it',
        ],
        'people': 'in bright summer swimwear, a sun hat and jandals',
        'night': 'warm summer',
    },
    'ember': {
        'top': 'its top a flat land of dark volcanic rock and warm brown earth with a few small hardy plants and little steam vents',
        'under': 'its black volcanic rock underside tapering downwards with glowing orange cracks and two small falls of glowing lava',
        'foot': 'a little patch of dark volcanic earth',
        'sky': 'a warm orange and pink sunset sky with soft smoky clouds and floating glowing embers',
        'buildings': {
            'farm': 'garden of bright vegetables beside a steaming hot spring pool',
            'mine': 'black rock mine entrance with a mine cart of shiny black obsidian and glowing orange crystals',
            'dock': 'dock made of dark basalt stone with a sky-boat with an orange sail moored to it',
            'house': 'round stone hut of dark volcanic rock with a warm glowing doorway',
            'workshop': 'blacksmith forge workshop with a glowing furnace, an anvil and a little chimney',
            'library': 'stone observatory library tower with a copper dome and glowing windows',
        },
        'decor': {
            'flowers': 'A small cluster of round rocks glowing softly orange from inside',
            'bench': 'A small bench carved from smooth dark stone',
            'lantern': 'A small stone lantern with a glowing orange lava light inside',
            'cherry': 'A small bush covered in bright flame-coloured flowers',
            'chimes': 'Shiny black obsidian wind chimes hanging from a little iron frame',
            'bridge': 'A little arched stone footbridge over a tiny glowing lava stream, a small glowing stone lantern sitting at the top of its arch',
            'fountain': 'A small geyser spouting a tall puff of white steam from a stone ring',
            'balloon': 'A small brass steam balloon with copper pipes and a basket, tied down by ropes',
            'rainbow': 'A small stone gate under an arch glowing orange and gold like warm lava',
            'flags': 'A tall iron pole with bright red and orange flags shaped like flames',
            'arch': 'A gate of two tall dark basalt columns joined by a rough stone beam, glowing orange stones at their feet',
            'telescope': 'A shiny copper telescope on a little stone platform, pointing at the sky',
        },
        'landmark': [
            'The first stage of a big round nest of twigs and golden straw on a small rocky crater, scaffolding around it',
            'A half-built big golden nest on a rocky crater with one large glowing orange egg in it',
            'A big golden nest on a rocky crater with a large glowing egg starting to crack, warm light shining out',
            'A big golden nest on a rocky crater with a friendly baby phoenix bird of red and gold flames spreading its wings above it',
        ],
        'people': 'in sturdy boots, a leather apron and goggles pushed up on the forehead',
        'night': 'warm glowing',
    },
    'ngahere': {
        'top': 'its top a lush New Zealand rainforest floor of soft moss and tree ferns, with a few tall kauri trees',
        'under': 'its mossy brown rock underside tapering downwards with tangled roots, hanging vines and two small waterfalls',
        'foot': 'a little patch of moss and ferns',
        'sky': 'a soft green misty morning sky over a sea of rainforest treetops, sunbeams through the mist',
        'buildings': {
            'farm': 'garden of kūmara and green vegetables in neat raised beds with a little wooden fence',
            'mine': 'mossy rock cave entrance with tiny blue glow-worm lights inside and a cart of smooth river stones',
            'dock': 'wooden river landing with a sky-boat with a green sail moored to it',
            'house': 'treehouse built in a sturdy tree with a rope ladder',
            'workshop': 'timber mill with a turning wooden water wheel and a little stream',
            'library': 'library built high in a giant tree with wooden walkways and round windows',
        },
        'decor': {
            'flowers': 'A small clump of bright green unfurling fern fronds',
            'bench': 'A small bench made from a smooth fallen log',
            'lantern': 'A small lantern jar with tiny blue glow-worm lights inside',
            'cherry': 'A small young kauri tree',
            'chimes': 'A little wooden bird feeder with a friendly tūī bird with a white throat tuft',
            'bridge': 'A little rope and plank bridge strung between two mossy wooden posts, a lantern hanging from the middle of the rope, ferns at each end',
            'fountain': 'A small waterfall splashing over mossy rocks into a clear pool',
            'balloon': 'A big round nest in a small tree with a friendly kererū wood pigeon in it',
            'rainbow': 'A small gate under an arch of giant green fern fronds',
            'flags': 'A tall wooden pole with bright green leaf-shaped flags fluttering',
            'arch': 'A welcome gateway made of two tree ferns arching together',
            'telescope': 'A little wooden lookout platform with a brass telescope on top',
        },
        'landmark': [
            'The first stage of a giant kauri tree: a sturdy young tree trunk with wooden scaffolding and a ladder around it',
            'A tall kauri tree with a wide trunk and a few spreading branches, scaffolding near the top',
            'A huge kauri tree with a broad canopy of green leaves and little wooden platforms in its branches',
            'A huge magnificent kauri tree in full bloom with glowing golden flowers, friendly tūī and kererū birds singing in its branches',
        ],
        'people': 'in a raincoat, gumboots and a little backpack',
        'night': 'misty forest',
    },
    'matariki': {
        'top': 'its top a flat dreamy meadow of soft blue-green grass at night with glowing mushrooms and fireflies',
        'under': 'its deep blue rock underside tapering downwards with glowing crystals and two small waterfalls shimmering with starlight',
        'foot': 'a little patch of soft night grass with tiny glowing flowers',
        'sky': 'a deep blue night sky full of stars, a gentle crescent moon, a cluster of nine bright stars glowing together',
        'buildings': {
            'farm': 'moonlit garden of glowing silver vegetables with a little wooden shed',
            'mine': 'rock mine entrance with a mine cart of glowing golden star crystals',
            'dock': 'silver jetty with a sky-boat with a starry blue sail moored to it',
            'house': 'cosy house hung with glowing paper lanterns',
            'workshop': 'workshop with a little windmill whose sails sparkle with stars',
            'library': 'stargazer library tower with a big brass telescope poking from its dome',
        },
        'decor': {
            'flowers': 'A small cluster of softly glowing blue mushrooms',
            'bench': 'A small wooden bench shaped like a crescent moon',
            'lantern': 'A glowing round paper lantern on a little wooden post',
            'cherry': 'A small tree with glowing silver leaves',
            'chimes': 'Little star-shaped wind chimes hanging from a wooden frame, softly glowing',
            'bridge': 'An empty little arched wooden footbridge glowing with soft silver moonlight, tiny star lanterns on its rails',
            'fountain': 'A small round stone wishing well with starlight sparkling in the water',
            'balloon': 'A friendly little ruru owl sitting on a carved wooden perch',
            'rainbow': 'A small gate under an arch of nine glowing stars',
            'flags': 'A tall pole with deep blue flags with golden stars on them',
            'arch': 'A wooden gate hung with round glowing paper lanterns, little silver stars on its posts',
            'telescope': 'A shiny brass star telescope on a little round platform, pointing at the stars',
        },
        'landmark': [
            'The first stage of a giant traditional New Zealand kite: a wooden frame of light sticks on a stand with a coil of rope',
            'A half-made giant traditional New Zealand kite with a triangular frame partly covered in woven flax and feathers, on a stand',
            'A finished giant woven flax kite decorated with feathers, resting on its stand, its long rope tied to a post',
            'A giant woven flax kite decorated with feathers flying high on its rope, nine bright stars glowing in the sky above it',
        ],
        'people': 'in a warm jacket and scarf, holding a little glowing lantern',
        'night': 'starry',
    },
    'oasis': {
        'top': 'its top a flat golden desert of soft sand dunes with a small clear blue pool and green palm trees',
        'under': 'its warm sandstone underside tapering downwards in striped layers of orange and gold with two small sand falls',
        'foot': 'a little patch of golden sand',
        'sky': 'a clear warm golden desert sky with a big soft sun and gentle heat haze',
        'buildings': {
            'farm': 'garden of date palms and green vegetables watered by little stone channels',
            'mine': 'sandstone quarry with neat carved blocks and a cart of orange stone',
            'dock': 'wooden jetty at an oasis pool with a sky-boat with a silk sail moored to it',
            'house': 'sandstone house with a flat roof, arched windows and colourful rugs',
            'workshop': 'sandstone workshop with a shiny sun mirror on its roof and a little windmill',
            'library': 'sandstone library with a round blue tiled dome',
        },
        'decor': {
            'flowers': 'A small group of round cactus plants in clay pots, one with a pink flower',
            'bench': 'A colourful woven rug with three soft cushions and a shiny brass teapot on it',
            'lantern': 'A shiny brass lantern with star-shaped holes and a warm glow',
            'cherry': 'A small palm tree with dates hanging under its leaves',
            'chimes': 'Little brass bells hanging from a wooden frame',
            'bridge': 'An empty little arched sandstone footbridge over a tiny water channel, palm fronds beside it',
            'fountain': 'A small round tiled pool of clear blue water with a little fountain',
            'balloon': 'A colourful patterned flying carpet hovering just above the ground',
            'rainbow': 'A small gate under an arch shaped like golden sun rays',
            'flags': 'A tall pole with long bright silk flags fluttering',
            'arch': 'A welcome gate made of two palm trees arching together',
            'telescope': 'A sandstone sundial on a little round platform with a brass pointer',
        },
        'landmark': [
            'The first stage of a big fountain: a wide round dry basin of blue and gold tiles, wooden scaffolding planks and a neat stack of spare tiles beside it',
            'A half-built big tiled fountain with a short carved sandstone column in the middle',
            'A nearly finished big tiled fountain with a tall carved sandstone column topped with a golden sun, still dry',
            'A finished big tiled fountain with a golden sun on top, sparkling water bursting high into the air, flowers and palms blooming around it',
        ],
        'people': 'in light flowing clothes and a wide sun hat',
        'night': 'warm desert',
    },
    'coral': {
        'top': 'its top a flat sandy sea floor with bright coral, swaying seaweed and bubbles, under a big clear glass bubble dome',
        'under': 'its rocky underside covered in colourful coral and barnacles, tapering downwards, with two small falls of sparkling water and bubbles',
        'foot': 'a little patch of pale sand with a tiny coral',
        'sky': 'a calm blue underwater scene with sunbeams shining down through the water, bubbles and small colourful fish',
        'buildings': {
            'farm': 'kelp farm of tall green seaweed in neat rows with a little shell fence',
            'mine': 'rock cave with a cart of glowing pearls',
            'dock': 'jetty with a little round yellow submarine moored to it',
            'house': 'round glass bubble house with a coral roof',
            'workshop': 'workshop built from coral with a little turning water wheel',
            'library': 'library tower shaped like a tall spiral seashell',
        },
        'decor': {
            'flowers': 'A small cluster of bright pink and purple sea anemones',
            'bench': 'A small bench made from a giant clam shell',
            'lantern': 'A friendly glowing jellyfish lantern on a little post',
            'cherry': 'A small branching tree of bright orange coral',
            'chimes': 'Little glass bubbles hanging from a coral frame like wind chimes',
            'bridge': 'A little arched footbridge made of colourful sea glass',
            'fountain': 'A small open treasure chest with gold coins and bubbles rising',
            'balloon': 'A little round yellow submarine with a periscope',
            'rainbow': 'A small gate under an arch made by a friendly smiling whale',
            'flags': 'A tall pole with flags shaped like fish fins',
            'arch': 'A welcome gate made of two branches of coral arching together',
            'telescope': 'A shiny brass periscope on a little round platform',
        },
        'landmark': [
            'The first stage of a palace: a round base of pink coral with a giant closed clam shell on it and scaffolding',
            'A giant closed clam shell on a pink coral platform with two small coral towers beside it',
            'A giant clam shell on a pink coral palace with tall spiral towers, the shell just starting to open with light inside',
            'A pink coral palace with tall spiral towers and a giant open clam shell holding a huge glowing pearl, light and bubbles everywhere',
        ],
        'people': 'in a bright diving suit with a round glass helmet',
        'night': 'deep blue glowing',
    },
    'candy': {
        'top': 'its top a flat land of pink and mint-green icing with candy-cane stripes and little lollies scattered about',
        'under': 'its chocolate cake underside tapering downwards with layers of cream and jam, and two small falls of melted chocolate',
        'foot': 'a little patch of pink icing with sprinkles',
        'sky': 'a pastel pink and blue sky with fluffy candy-floss clouds',
        'buildings': {
            'farm': 'field of red and white candy canes growing in neat rows with a little gingerbread shed',
            'mine': 'chocolate rock mine entrance with a cart of shiny wrapped lollies',
            'dock': 'wafer biscuit jetty with a sky-boat made of a lolly with a striped sail moored to it',
            'house': 'gingerbread house with icing on the roof and gumdrop windows',
            'workshop': 'sweet factory with a little candy-striped windmill and pipes of colourful lollies',
            'library': 'library tower shaped like a tall layered cake with candles on top',
        },
        'decor': {
            'flowers': 'A small bunch of big colourful swirly lollipops',
            'bench': 'A small bench made of pink and white marshmallows',
            'lantern': 'A small lantern made from a glowing gumdrop',
            'cherry': 'A small tree with pink candy-floss leaves',
            'chimes': 'Little wrapped lollies hanging from a candy-cane frame like wind chimes',
            'bridge': 'A little arched footbridge made of wafer biscuits',
            'fountain': 'A small round fountain of flowing chocolate',
            'balloon': 'A small hot-air balloon shaped like a cupcake with a cherry on top, tied down by ropes',
            'rainbow': 'A small gate under an arch of rainbow-striped lolly',
            'flags': 'A tall candy-cane pole with bright lolly-coloured flags',
            'arch': 'A welcome gate made of gingerbread with icing',
            'telescope': 'A telescope covered in rainbow sprinkles on a little biscuit platform',
        },
        'landmark': [
            'The first stage of a giant birthday cake: one wide round layer of chocolate sponge on a big plate with scaffolding',
            'A half-built giant birthday cake with two round layers and pink icing',
            'A nearly finished giant three-layer birthday cake with pink icing, cherries and sprinkles, tall unlit candles on top',
            'A finished giant three-layer birthday cake with pink icing and sprinkles, its tall candles lit and colourful fireworks popping above it',
        ],
        'people': 'in bright candy-striped clothes and a little chef hat',
        'night': 'sweet sparkly',
    },
}

LEVEL_WORDS = [
    'A single small {d}.',
    'A single bigger {d}, with more rooms and more detail.',
    'A single grand large {d}, the biggest and most impressive version, with extra towers and lots of detail.',
]
# The top dock had 'extra towers' and came out as a lighthouse (17 Dec 2026), so it grows longer and busier instead.
DOCK_TOP = 'A single grand long {d}, the biggest and most impressive version, a long wide jetty with crates, coiled ropes and lanterns on posts.'
SIZES = ['tiny', 'small', 'medium-sized', 'large wide', 'huge grand wide']
SPOT_COUNTS = ['six', 'eight', 'ten', 'thirteen', 'sixteen']


# Base repaint (17 Dec 2026): the 0.66 bases stayed Sky Isle green, so bases now start with the ground and use 0.8.
BASE_DENOISE = 0.8
# Today's green base is recoloured to these (shadow, light) colours before image-to-image, so the paint starts from the
# theme's ground and the clearings stay where they are.
TINT = {
    'frost': ('#3d5a80', '#f4f8ff'), 'shore': ('#6b4a2b', '#f3d9a0'), 'ember': ('#1c1416', '#d0643a'),
    'ngahere': ('#1f3a1e', '#9ccf6a'), 'matariki': ('#121a45', '#6fd3c8'), 'oasis': ('#7a3f1d', '#f6cf7a'),
    'coral': ('#2a4f7a', '#f7c9a8'), 'candy': ('#5b2d3e', '#ffd1e6'),
}
GROUND = {
    'frost': 'its whole top covered in deep white snow and pale blue ice, frozen white ground everywhere',
    'shore': 'its whole top golden beach sand with scattered seashells, warm sandy ground everywhere',
    'ember': 'its whole top black volcanic rock with glowing orange lava cracks, dark rocky ground everywhere',
    'ngahere': 'its whole top deep green moss and curling fern fronds, a mossy rainforest floor everywhere',
    'matariki': 'its whole top a glowing blue-green meadow under starlight, deep blue night shadows everywhere',
    'oasis': 'its whole top golden desert sand with rippled dunes, warm sandy ground everywhere',
    'coral': 'its whole top pale sea-floor sand with pink and orange coral, a sandy sea floor everywhere',
    'candy': 'its whole top smooth pink and mint-green icing, sugary icing ground everywhere',
}


def theme_pictures(PIECE: str, SIDE: str, WIDE, SQUARE) -> dict[str, tuple]:
    """Every expansion picture: name -> (words, size) or (words, size, init picture for image-to-image, denoise)."""
    out: dict[str, tuple] = {}
    for t, th in THEMES.items():
        alone = f' Standing alone, with only {th["foot"]} right at its foot.'
        for i, (size, n) in enumerate(zip(SIZES, SPOT_COUNTS), 1):
            words = (f'A {size} floating island drifting in the sky, {GROUND[t]}; {th["top"]}, with {n} small round empty clearings spread '
                     f'evenly across it, joined by winding footpaths. {th["under"].capitalize()}.')
            out[f'{t}/base-{i}'] = (words + PIECE, WIDE, f'base-{i}', BASE_DENOISE)
        out[f'{t}/base-garden'] = (f'A small flat floating garden island, {GROUND[t]}; {th["top"]}, with winding paths and about twenty small round bare patches spread across it. {th["under"].capitalize()}.' + PIECE, WIDE, 'base-garden', BASE_DENOISE)
        out[f'{t}/bld-empty'] = ('A little wooden marker post with a small blank sign, a coil of rope and a few stacked planks, ready to build.' + alone + PIECE, SQUARE)
        for kind in BUILDING_KINDS:
            for lv in range(3):
                if kind == 'house' and 'house_levels' in th:
                    words = th['house_levels'][lv] + '.'
                else:
                    words = (DOCK_TOP if kind == 'dock' and lv == 2 else LEVEL_WORDS[lv]).format(d=th['buildings'][kind])
                out[f'{t}/bld-{kind}-{lv + 1}'] = (words + alone + PIECE, SQUARE)
        for d in DECOR_IDS:
            out[f'{t}/dec-{d}'] = (th['decor'][d] + ', small and charming.' + alone + PIECE, SQUARE)
        for n, words in enumerate(th['landmark'], 1):
            out[f'{t}/landmark-{n}'] = (words + '.' + alone + PIECE, SQUARE)
        for n, walk in enumerate(WALKS, 1):
            out[f'{t}/walker-{n}'] = (f'A small round friendly chibi villager {th["people"]}, {walk}, walking happily.' + SIDE, SQUARE)
        out[f'{t}/bg-island'] = (f'A wide open view of {th["sky"]}, a few tiny far-away floating islands near the horizon, lots of calm open space in the middle.', WIDE)
        out[f'{t}/bg-sky'] = (f'A wide panoramic view of {th["sky"]}, many tiny far-away floating islands scattered in the distance, lots of open space.', WIDE)
        out[f'{t}/bg-race'] = (f'A wide sky race course in {th["sky"]}, a line of colourful pennant flags on floating poles curving away, distant floating islands, open space in the middle.', WIDE)
        out[f'{t}/scene-night'] = (f'A small cosy floating island, {th["top"]}, on a {th["night"]} night, warm lights glowing in little windows, everyone asleep, peaceful.', WIDE)
        out[f'{t}/scene-landmark'] = (f'A joyful celebration on a floating island, {th["top"]}: {th["landmark"][3][0].lower() + th["landmark"][3][1:]}, happy villagers {th["people"]} cheering, colourful bunting.', WIDE)
    return out
