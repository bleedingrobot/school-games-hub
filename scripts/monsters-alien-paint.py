#!/usr/bin/env python3
"""
Paint ALL the art for the Maths Monsters alien world (Planet Numora) in one run: ONE try per picture
(docs/plans/monsters-alien-world/ART.md lists every picture and where it ends up; weak ones are repainted later).

  python3 scripts/monsters-alien-paint.py --list                      every picture: name, size, group (one per line)
  python3 scripts/monsters-alien-paint.py --list --only monster-      only the names that match (see --only)
  python3 scripts/monsters-alien-paint.py [--out DIR]                 paint everything not yet in DIR (default alien-raw)
  python3 scripts/monsters-alien-paint.py --only monster-,person-zib  paint only these (comma list; a name, a start such as
                                                                      "monster-" or "scene-", a group such as "walker", or a * pattern)
  python3 scripts/monsters-alien-paint.py --only scene-dark-side --force --seed-add 1   repaint one with a new seed

It uses only the Python standard library, so it runs on the gaming PC with any Python 3. It talks to ComfyUI at COMFY
(default http://127.0.0.1:8188, the gaming PC itself), never restarts ComfyUI or changes its model, and skips pictures
that already exist (so a stopped run can just be started again). A picture that fails is reported at the end and the run
carries on with the next one. The raw PNGs are named like the slots of scripts/monsters-art.py
(monster-<family>-<stage>, person-<slug>, scene-<map>, badge-<type>, item-<id>, avatar-space-suit) plus the extra groups in ART.md
(walker-, prop-, maptex-, mapspr-, puzzle-, trophy-, picture-). Cut-outs, tiling and webp are made later, cloud side.
"""
import fnmatch, json, os, re, sys, time, urllib.parse, urllib.request, zlib
from pathlib import Path

COMFY = os.environ.get('COMFY', 'http://127.0.0.1:8188')

# ---------- the words ----------
STYLE = 'hand-painted, soft painterly brush strokes, bright cheerful colours, polished modern cosy top-down RPG game art, friendly for children'
SPR = ('hand-painted polished cosy RPG game sprite, bright friendly colours, soft shading, '
       'isolated on a plain flat pure white background, no ground, no shadow, no text')
TOP = 'seen from a high three-quarter top-down view, ' + SPR
FRONT = 'seen straight from the front, ' + SPR
TILE = 'seamless tileable top-down painted texture of {s}, ' + STYLE + ', flat even soft lighting, one even surface spreading all over, organic and irregular'
WALLTEX = 'seamless tileable flat front view of an indoor wall of {s}, ' + STYLE + ', flat even soft lighting, straight on'
SCENE = ('{s}, an empty wide landscape with a wide open flat clearing in the lower third, a calm sky at the top, ' + STYLE +
         ', wide storybook battle background, the middle and lower part clear and uncluttered, nothing written anywhere')
MON = ('{d}. {t}. A cute friendly original cartoon monster for a children\'s game, big expressive eyes, one creature alone, whole body in view, centred, '
       'bright cheerful hand-painted storybook style, soft shading, thick clean outline, on a plain flat pure white background, no text')
TURN = ('a character turnaround sheet for a cosy top-down RPG game: the same {who} drawn three times side by side in one row, '
        'on the left a front view facing the viewer, in the middle a side view in profile walking towards the right, on the right a back view facing away from the viewer. '
        '{what}. Each figure full body from head to shoes, cute small proportions with a slightly large head, the same clothes and colours in all three, '
        'hand-painted, soft painterly brush strokes, bright cheerful colours, polished modern cosy RPG game art, evenly spaced, plain flat pure white background')
PORTRAIT = ('a friendly {who}, standing, full body from head to shoes, facing the viewer with a warm smile, {what}. '
            'Hand-painted storybook character portrait for a children\'s game, bright cheerful colours, soft shading, clean outline, one person alone on a plain flat pure white background, no text')
EPIC = ('Epic collectible-card illustration, luminous painterly fantasy art, a radiant sunburst of light rays behind the subject, glowing magic particles and lens sparkles, '
        'rich saturated colour, deep dark midnight-blue and violet jewel-toned background, one subject, large and centred, filling the square, bold clear silhouette, bright, cheerful and heroic, '
        'a lone object like a trophy icon, no text, no letters, no numbers. ')
METAL = {
    'bronze': 'the medal made of warm reddish-brown bronze metal, sturdy and plain with hammered marks, a soft amber glow and just a few small sparkles',
    'silver': 'the medal made of bright gleaming silver, finely engraved, set with blue sapphires, a cool blue-white glow and frosty sparkles all around, ornate and precious',
    'gold': 'the medal made of dazzling polished gold, richly ornate, crusted with rubies, emeralds and diamonds, brilliant golden light rays bursting out behind it, clouds of golden sparkles, the grandest treasure of all',
}

# name -> (group, paint width, paint height, prompt). The group is what the cloud-side step does to it (ART.md).
JOBS: dict[str, tuple[str, int, int, str]] = {}

def add(name, group, w, h, prompt):
    assert name not in JOBS, name
    JOBS[name] = (group, w, h, prompt)

def slug(name):  # the same rule as art/painted.ts
    return re.sub(r'^-+|-+$', '', re.sub(r'[^a-z0-9]+', '-', name.lower()))

# ---------- 1. the 73 alien monsters (shared/monsters/monsterBook.ts) ----------
TYPE_LOOK = {
    'goo': 'a glossy translucent jelly body in bright lime green, teal and bubblegum pink, wobbly and squishy',
    'plasma': 'a body glowing with hot pink and electric violet energy, little sparks and a soft glow around it',
    'crystal': 'a shiny faceted glass-crystal body in sparkling cyan, ice blue and soft violet, with bright highlights',
    'gravity': 'a soft lilac and silver body, floating a little above the ground with tiny stones circling around it',
    'spore': 'a soft fuzzy mushroom-textured body in warm orange and teal with glowing spots and little puffs of spores',
    'void': 'a deep midnight-indigo body with tiny twinkling stars inside it and glowing yellow eyes, dark but cuddly',
}
# family -> (type, [form 1, form 2, form 3]); the order follows ALIEN_FAMILIES.
FAMILIES = {
    'blorbit': ('goo', ['a small wobbly cube of green jelly with two big eyes and a tiny smile', 'a bigger jelly cube with a smaller jelly cube on top like a head and little jelly arms', 'a grand jelly cube king with a big cube body, a wobbly crown on top and three little jelly cubes floating around it']),
    'squishle': ('goo', ['a small round squishy pink blob with a flat squashed top and big sleepy eyes', 'a wide squashy pink blob with stubby legs and a big happy grin', 'a huge squashed jelly lord wearing a flowing cape made of slime, a proud smile']),
    'gloopop': ('goo', ['a little drip-shaped blue goo creature popping tiny bubbles', 'a bubbly goo creature with a rocket-shaped body and bubbles streaming out behind it', 'a goo robot with a glass dome head full of bubbles and strong goo arms']),
    'zappik': ('plasma', ['a tiny round pink spark-ball chick with a zigzag tail and tiny wings', 'a plasma bird with long glowing feather plumes on its head and tail', 'a huge storm bird with wide wings of pink lightning, strong and proud']),
    'kitelash': ('plasma', ['a small diamond-shaped kite creature with a smiling face and two curly tentacle tails', 'a bigger kite creature with four curly tentacles crackling with pink sparks', 'a giant storm kite creature with many long tentacles crackling with lightning']),
    'fizzlit': ('plasma', ['a small round fizzy bubble creature like a glowing soda bubble with eyes', 'a bubbly creature with a cork-shaped top ready to pop and fizz streaming out', 'a big bubble creature with two bubble cannon arms and a fizzing crown']),
    'zingle': ('crystal', ['a small glass bell creature with a little clapper tongue and big eyes', 'a glazed crystal bell creature with little chime-stick arms and a gleaming glassy shine', 'a big bell monster of sharp crystal shards with spiky shards all round']),
    'glintsnail': ('crystal', ['a small snail with a crystal shell, a soft body and two eye stalks', 'a snail with a big prism shell that throws little rainbows', 'a majestic snail with a giant towering crystal shell like a glittering crown']),
    'quartzling': ('crystal', ['a small crystal critter on four legs with a quartz spike on its back', 'a sturdy beast with strong kicking legs and quartz spines along its back', 'a kangaroo-like quartz monster with powerful hind legs and a pouch full of shiny gems']),
    'floatbit': ('gravity', ['a small round floating pebble creature with sleepy eyes and tiny stones orbiting it', 'a hovering creature with a glowing ring around its middle and orbiting stones', 'a little planet creature with rings and two tiny moons orbiting around it']),
    'squonk': ('gravity', ['a plump heavy round goose-like creature with a big honking beak and short stubby legs, looks very heavy', 'a bigger heavy honker with a wide beak, sturdy legs and ripples in the ground beneath it', 'a mega huge heavy honking bird with a giant beak and tiny wings, very very heavy']),
    'tumblob': ('gravity', ['a small blob curled up rolling like a ball with swirl marks', 'a spinning top shaped blob with a spiral pattern', 'a blob in the middle of a swirling vortex of tiny stars']),
    'puffpod': ('spore', ['a small seed-pod creature with a puffy cap, sneezing a little cloud of spores', 'a spotted mushroom-cap creature with a wide cap and happy eyes', 'a big mushroom king with a crown-shaped cap and a cape of spore puffs']),
    'fungeye': ('spore', ['a small mushroom with one big round eye in its cap', 'a mushroom with many small eyes on little stalks around its cap', 'a big glowing mushroom with one huge friendly eye and glowing spots']),
    'mossmop': ('spore', ['a small walking mop of green moss with hair over its eyes and tiny feet', 'a mop-like creature with long moss strands waving like tentacles', 'a big shaggy hulking moss monster with glowing eyes peeking out of its moss']),
    'eyebob': ('void', ['a small floating eyeball, one big round indigo eye with little wings of dark mist', 'a floating eyeball with eyelids and two small eyeballs orbiting beside it', 'a giant floating eye with long lashes and a swirling galaxy pupil']),
    'chompuff': ('void', ['a small fluffy dark cloud with a big toothy grin and two eyes', 'a bigger round fluffy dark-blue puffball creature with stubby legs, its own two eyes and a wide grin of friendly sharp teeth on its round body, tiny sparkling raindrops around it', 'a huge round fluffy dark-navy puffball creature with stubby legs, glowing yellow eyes and a giant toothy grin on its body, little lightning sparks around it']),
    'shadoodle': ('void', ['a small scribble creature drawn like a doodle in dark ink with glowing eyes', 'a smoky shadow doodle with a wavy body and long scribbly arms', 'a shadow lord with a swirling cape of darkness full of tiny stars']),
}
RARE = {
    'wobbluxe': ('goo', ['a luxury pink jelly blob with golden trim and little jewels set in it', 'a big grand jelly blob wearing a golden collar and many jewels, wobbling proudly']),
    'plasmink': ('plasma', ['a small squid made of glowing pink plasma, ink-like swirls trailing', 'a giant manta ray made of pink and violet plasma gliding with glowing wings']),
    'geodon': ('crystal', ['a puppy-like creature with a cracked-open geode on its back full of purple crystals', 'a crystal dragon with glittering geode wings and a gem-studded tail']),
    'orbitoad': ('gravity', ['a round toad with a tiny moon floating over its head', 'a huge toad shaped like a planet with rings and little moons orbiting it']),
    'sporacorn': ('spore', ['an acorn creature with a glowing mushroom cap and little legs', 'a mighty oak tree creature with glowing mushrooms growing from its branches']),
    'nullowl': ('void', ['an owl made of night sky with star-filled feathers and huge round eyes', 'a big owl with galaxy-swirl wings spread wide and glowing eyes']),
    'gloopling': ('goo', ['a sleepy baby giant jelly monster curled up, eyes closed, a little snore bubble', 'a gigantic friendly jelly monster as tall as a hill, wobbling, a big happy face']),
    'prismite': ('crystal', ['a sleepy baby crystal giant curled up with closed eyes, soft sparkles', 'a huge crystal giant with a wide gleaming jaw and prism spikes, yawning and friendly']),
    'snoozlet': ('void', ['a sleepy baby dark moon creature wearing a tiny nightcap, eyes closed', 'a huge dark moon beast with crescent moon horns, sleepy and gentle, stars on its back']),
}
for fam, (ty, forms) in FAMILIES.items():
    for i, d in enumerate(forms, 1):
        add(f'monster-{fam}-{i}', 'monster', 1024, 1024, MON.format(d=d, t=TYPE_LOOK[ty]))
for fam, (ty, forms) in RARE.items():
    for i, d in enumerate(forms, 1):
        add(f'monster-{fam}-{i}', 'monster', 1024, 1024, MON.format(d=d, t=TYPE_LOOK[ty]))
add('monster-starkeeper-1', 'monster', 1024, 1024, MON.format(
    d='the legendary Star Keeper, a majestic and friendly guardian creature, half glowing white-blue crystal and half starry darkness, wearing a cloak of night sky, two small moons floating by its head like horns, calm and wise',
    t='crystal and void together, a sparkling glass body with a deep indigo starry cape, gentle glowing eyes'))

# ---------- 2. the people (planet.mjs): portrait + walking sheet each ----------
SKIN = ['light teal skin', 'soft lilac skin', 'sunny orange skin', 'pale pink skin', 'minty green skin', 'sky blue skin']
PEOPLE = [
    # name, who, what
    ('Zib', 'friendly alien kid', 'light teal skin, two small antennae with glowing tips, big round dark eyes, a silver and orange jumpsuit, a yellow scarf, round boots'),
    ('Lumi', 'kind grown-up lantern maker', 'soft lilac skin, a tall pointed hat, a deep blue robe covered in tiny stars, a belt of little glowing lanterns, soft slippers'),
    ('Market keeper Vex', 'cheerful grown-up alien shopkeeper', 'sunny orange skin, three small antennae, a purple robe, a round hat with a star, a big apron with many pockets full of colourful gadgets'),
    ('Old Orbo', 'wise elderly alien man', 'pale blue skin, a long white beard, a round glass helmet-hat, a grey knitted jumper with a planet pattern, brown trousers, walking stick'),
    ('Old Glorp', 'wise elderly alien man', 'lime green skin, a bald head with a few wobbly hairs, a big smile, a teal poncho with jelly-blob patterns, sandals'),
    ('Old Prisma', 'wise elderly alien woman', 'sparkly pale cyan skin, silver hair in a bun, a long robe of shimmering glass-like pieces, a crystal pendant'),
    ('Old Spark', 'wise elderly alien man', 'pink skin, wild white hair standing up with tiny sparks, a bright magenta coat with zigzag trim, big round glasses'),
    ('Old Nox', 'wise elderly alien man', 'deep indigo skin with tiny star freckles, a long dark cloak with a hood pushed back, a silver crescent moon necklace, kind glowing eyes'),
    ('Nana Plonk', 'jolly elderly alien grandmother', 'soft lilac skin, white curly hair, a floaty lavender dress, a shawl, round glasses, a tiny floating pebble beside her'),
    ('Nana Fungi', 'jolly elderly alien grandmother', 'warm orange skin, a big mushroom-shaped hat with spots, a green dress with moss trim, a basket of glowing mushrooms'),
    ('Wibble', 'friendly grown-up alien villager', 'bright lime green skin, a round body, a yellow raincoat with jelly cube buttons, big rubber boots'),
    ('Tinkle', 'cheerful grown-up alien woman', 'light cyan skin, hair of glassy blue crystals, a shimmering silver dress, tiny bell earrings'),
    ('Shard', 'jokey grown-up alien man', 'icy white-blue skin, spiky crystal hair, a sharp-collared jacket of pale blue with silver studs, grey trousers, boots'),
    ('Hoverly', 'cheerful grown-up alien man', 'soft lilac skin, hair floating upwards, a silver flight jacket, baggy trousers and glowing hover boots'),
    ('Spudge', 'jolly round grown-up alien man', 'warm orange skin, a spotted mushroom-cap hat, a brown vest, green dungarees, wellington boots'),
    ('Fizz', 'excited grown-up alien man', 'hot pink skin, spiky bright hair, a shiny pink and violet jumpsuit with fizzy bubble patterns, white gloves'),
    ('Gloam', 'quiet grown-up alien person in a hood', 'deep violet skin, big gentle glowing yellow eyes, a dark blue hooded cloak scattered with tiny stars, dark boots'),
    ('Ranger Drift', 'sporty grown-up alien ranger woman', 'sky blue skin, a silver ponytail, a lilac ranger jacket with a gravity badge, backpack, hiking boots'),
    ('Nurse Pip', 'friendly alien nurse woman', 'pale pink skin, a white and mint nurse uniform with a heart badge, a little white cap, a tiny medical bag'),
    ('Nurse Blip', 'friendly alien nurse woman', 'bright lime green skin, a white and teal nurse uniform with a heart badge, a nurse cap with a jelly-drop pattern'),
    ('Nurse Quib', 'friendly alien nurse man', 'pale cyan skin, a white and blue nurse uniform with a crystal heart badge, a little white cap'),
    ('Nurse Zora', 'friendly alien nurse woman', 'soft lilac skin, a white and lavender nurse uniform with a heart badge, hair floating up, silver boots'),
    ('Nurse Mella', 'friendly alien nurse woman', 'warm orange skin, a white and green nurse uniform with a heart badge, a mushroom-print nurse cap'),
    ('Nurse Zappa', 'friendly alien nurse man', 'hot pink skin, a white and magenta nurse uniform with a heart badge, a nurse cap with a little zigzag'),
    ('Nurse Umbra', 'friendly alien nurse woman', 'deep indigo skin with tiny star freckles, a white and dark blue nurse uniform with a glowing heart badge, a little white cap'),
    ('Jelly fan Bop', 'bouncy grown-up alien trainer man', 'warm orange skin, two eyes, a round bald head with one short curly antenna, a green and pink bouncy-castle-print jacket, a wobbly pink jelly cube hat, trainers'),
    ('Swamp ranger Quix', 'sturdy grown-up alien ranger woman', 'teal skin, a green ranger coat, rubber waders, a wide-brimmed hat with a feather'),
    ('Gem hunter Lix', 'adventurous grown-up alien explorer man', 'pale blue skin, a brown explorer vest covered in pockets, a pickaxe on his back, a headlamp, sturdy boots'),
    ('Echo singer Vee', 'grown-up alien singer woman', 'light cyan skin, long glittering silver hair, a shimmering glass-blue gown, a little crystal microphone'),
    ('Sky diver Pell', 'daring grown-up alien sky diver', 'soft lilac skin, a hooded silver jumpsuit, goggles on his forehead, an orange scarf, glowing hover boots'),
    ('Mushroom picker Tam', 'happy grown-up alien mushroom picker man', 'warm orange skin, a woven hat with a mushroom, a brown vest, a wicker basket on his back full of glowing mushrooms'),
    ('Glow dancer Ree', 'graceful grown-up alien dancer woman', 'minty green skin, long hair glowing blue-green, a flowing teal dancing dress with glowing spots, ribbons'),
    ('Falls diver Kix', 'brave grown-up alien diver', 'hot pink skin, a shiny magenta wetsuit, a round diving helmet pushed back, flippers over one shoulder'),
    ('Shadow hunter Vex', 'sneaky-looking but friendly grown-up alien hunter', 'deep violet skin, a dark hooded cloak with silver star stitching, a lantern, a long scarf'),
    ('Night watcher Oona', 'strong grown-up alien guard woman', 'dark indigo skin with star freckles, a silver and midnight-blue guard armour with a moon badge, a tall spear with a glowing tip'),
    ('Jelly queen Wob', 'grand grown-up alien queen woman', 'bright pink jelly-like skin, a wobbly jelly crown, a glossy lime and pink gown, a jelly sceptre'),
    ('Mirror twin Lu', 'mysterious grown-up alien person', 'pale silver-blue skin, a shimmering mirror-patterned coat, a mirror mask pushed up on the forehead, glittering boots'),
    ('Moon watcher Sol', 'ancient wise alien elder', 'pale blue skin, a very long silver beard, a dark robe with two moons embroidered, a telescope in one hand'),
    ('Dome guide Splorp', 'friendly alien dome guide', 'soft pink skin, two eyes, long floppy ears, a round bald head with no helmet, a bright teal tunic with a goo droplet badge, a clipboard, a happy grin'),
    ('Dome guide Glint', 'friendly alien dome guide', 'light cyan skin, a pale blue tunic with a crystal badge, hair of crystal spikes'),
    ('Dome guide Heft', 'friendly alien dome guide', 'soft lilac skin, a lilac tunic with a ringed-planet badge, floating hair'),
    ('Dome guide Puff', 'friendly alien dome guide', 'warm orange skin, a green tunic with a mushroom badge, a puffy hat'),
    ('Dome guide Volt', 'friendly alien dome guide', 'hot pink skin, a magenta tunic with a lightning badge, spiky bright hair'),
    ('Dome guide Hush', 'friendly alien dome guide in a hood', 'deep violet skin, a dark blue hooded tunic with a crescent badge, glowing yellow eyes'),
    ('Dome Leader Gloria', 'proud grown-up alien dome leader woman', 'bright lime green skin, glossy jelly-green armour with pink jelly trim, a jelly-drop crown, a cape'),
    ('Dome Leader Facet', 'proud grown-up alien dome leader man', 'pale cyan skin, shining crystal armour in blue and violet, a faceted gem helmet, a broad shining cape'),
    ('Dome Leader Orbit', 'proud grown-up alien dome leader woman', 'soft lilac skin, silver and lilac armour with rings floating around her shoulders, a small moon floating by her'),
    ('Dome Leader Myco', 'proud grown-up alien dome leader woman', 'warm orange skin, green and orange armour with a big spotted mushroom cap helmet, a cape of moss'),
    ('Dome Leader Nova', 'proud grown-up alien dome leader woman', 'hot pink skin, glowing magenta and violet armour crackling with tiny sparks, wild bright hair, a cape of light'),
    ('Dome Leader Eclipse', 'proud grown-up alien dome leader man', 'deep indigo skin with star freckles, midnight-blue armour with a golden eclipse symbol, a starry cape'),
]
for name, who, what in PEOPLE:
    s = slug(name)
    add(f'person-{s}', 'person', 768, 1152, PORTRAIT.format(who=who, what=what))
    add(f'walker-{s}', 'walker', 1536, 640, TURN.format(who=who, what=what))
SUIT = ('a friendly young space ranger, a sleek white and silver space suit with orange and teal trim, a round glass helmet visor pushed up showing a smiling face, a star badge on the chest, glowing boots, a small jetpack')
add('avatar-space-suit', 'avatar', 768, 1152, PORTRAIT.format(who='young trainer', what=SUIT))
add('walker-space-suit', 'walker', 1536, 640, TURN.format(who='young space ranger', what=SUIT))

# ---------- 3. battle backgrounds (scenes/<map id>) ----------
SCENES = {
    'crater-landing': 'the floor of a huge round moon crater with a little landing town, soft purple-grey dust, a rocket pad glowing in the distance and a purple sky with two moons',
    'wobble-swamp': 'a bright alien swamp of bouncy translucent jelly pools in lime green and pink, wobbly jelly reeds, a teal sky with two moons',
    'crystal-canyons': 'a canyon of tall glassy crystal rocks in cyan and violet that glitter and ring, a pale lilac sky with two moons',
    'floating-rocks': 'sky islands of grass and pale stone floating in a pink and lilac sky, tiny rocks drifting upward, wispy clouds, two moons',
    'glowshroom-forest': 'a forest of giant glowing mushrooms in teal, orange and blue, floating spore lights, a dusky blue sky with two moons',
    'plasma-falls': 'waterfalls of glowing pink light pouring down magenta rocks into a glowing pool, electric sparkles, a violet sky with two moons',
    'dark-side': 'a dark moonlit alien land that never sees the sun, deep indigo ground sprinkled with faint glowing star dust, tall dark rocks, a sky full of stars and two dim moons',
    'jelly-caves': 'a bright cave full of giant glowing jelly drums and wobbly jelly walls in pink and green, soft light from above',
    'mirror-maze': 'a cave of tall shining mirror crystals in silver and cyan, glittering reflections, a soft glow',
    'moon-crater': 'a quiet silver moon crater under a huge starry sky with a big pale moon, soft grey dust, tiny glowing stones',
    'keeper-hall': 'a grand round hall of glowing white crystal pillars and deep starry darkness, a ring of soft light on the floor, a big window to a starry sky with two moons',
    'dome-1': 'inside a round Star Dome hall with glossy lime green and pink jelly walls and a jelly floor, warm soft light',
    'dome-2': 'inside a round Star Dome hall with sparkling cyan and violet crystal walls and a glassy floor, soft light',
    'dome-3': 'inside a round Star Dome hall of silver and lilac stone with floating rings and a few drifting stones, a window to a pink sky',
    'dome-4': 'inside a round Star Dome hall of warm orange and green mushroom wood with glowing mushroom lamps',
    'dome-5': 'inside a round Star Dome hall with magenta walls and pink lightning glowing in glass tubes, soft glow',
    'dome-6': 'inside a round Star Dome hall of deep indigo stone with tiny stars in the walls and a glowing crescent moon window',
    'blast-off': 'a rocket launch scene: a small white and red rocket on a launch pad about to blast off, a trail of fire and smoke, a blue sky turning to space with stars, Earth green hills below',
    'moons-lit': 'the ending scene: two big moons shining brightly again in a starry night sky over a happy alien landscape, soft silver and gold light, little glowing stars, a tiny rocket in the distance',
}
for sid, words in SCENES.items():
    s = SCENE.format(s=words)
    if sid in ('blast-off', 'moons-lit'):
        s = f'{words}, {STYLE}, wide storybook scene, nothing written anywhere'
    add(f'scene-{sid}', 'scene', 1600, 896, s)

# ---------- 4. map parts (textures and sprites) for the planet maps ----------
# Each region gets its own ground, path, long-grass and water; the cloud-side step adds a BIOME for each (ART.md).
TEX = {
    'crater-ground': 'smooth lilac-grey moon dust with a few tiny pebbles and faint round dents',
    'crater-path': 'a packed pale silver-grey dust path with scattered small metal-grey pebbles',
    'swamp-ground': 'soft teal-green spongy moss ground with tiny pink jelly speckles',
    'swamp-path': 'a springy pink and purple rubbery path with soft wobbly ridges',
    'swamp-long': 'dense tall wobbly lime green jelly reeds, thick tufts in several shades of green with pink tips',
    'swamp-water': 'shiny translucent turquoise jelly pool with soft wobble ripples and bubbles',
    'canyon-ground': 'pale lilac crystal sand with fine glittering grains and tiny crystal splinters',
    'canyon-path': 'a smooth glassy cyan path of fused crystal with soft glints',
    'canyon-long': 'tall silvery blue crystal grass, thin glassy blades in clusters with tiny sparkles',
    'canyon-water': 'clear violet glass-like pool water with sparkling reflections and soft ripples',
    'sky-ground': 'soft pale lavender and pink grassy stone with tiny floating pebbles and silver moss',
    'sky-path': 'a cream-coloured pebble path with soft pink dust',
    'sky-long': 'fluffy pink and white wispy space grass like little clouds',
    'sky-water': 'swirling soft blue and pink mist like a pool of cloud, gentle glowing swirls',
    'glow-ground': 'dark teal mossy forest floor dotted with tiny glowing blue and orange spots',
    'glow-path': 'a soft glowing pale blue spore dust path with scattered tiny luminous dots',
    'glow-long': 'tall bioluminescent grass in deep teal with glowing orange tips and floating glow dots',
    'glow-water': 'dark teal pool water with glowing blue spores floating on it and soft ripples',
    'plasma-ground': 'smooth magenta and plum rock with soft glowing pink veins and a little sparkling dust',
    'plasma-path': 'a pale pink glassy stone path with a faint electric glow in its cracks',
    'plasma-long': 'tall glowing pink and violet energy grass, thin blades crackling with tiny sparks',
    'plasma-water': 'glowing pink and magenta liquid light with soft swirling streaks and sparkles',
    'dark-ground': 'dark navy-indigo ground sprinkled with faint glowing star dust and tiny pale blue specks',
    'dark-path': 'a dim blue-grey stone path with tiny glowing white specks',
    'dark-long': 'a dense carpet of tall deep purple and black-violet grass tufts on dark indigo ground, tiny glowing yellow dots on the tips, no green anywhere',
    'dark-water': 'open deep inky indigo water filling the whole picture edge to edge, reflections of tiny stars and faint ripples, no edges, no frame, no stones',
    'rockwall-crystal': 'jagged dark violet and blue crystal rock seen from above, layered facets and deep shadowed crevices',
    'rockwall-dark': 'rough black-indigo rock seen from above, layered ridges with faint glinting edges and deep crevices',
    'rockwall-moon': 'rough pale grey moon rock seen from above, layered ridges and deep crevices',
}
for n, words in TEX.items():
    add(f'maptex-{n}', 'maptex', 1024, 1024, TILE.format(s=words))
DOME = {
    'goo': ('glossy lime green and pink jelly floor tiles with a soft wobbly shine', 'lime green and pink jelly bricks with glossy bubbles inside', 'hanging cloth banner, lime green with a big pink jelly drop, gold trim',
            'glossy statue on a round plinth of a friendly jelly cube monster with big eyes'),
    'crystal': ('smooth pale cyan glass floor tiles with violet crystal inlays', 'pale blue crystal bricks with sparkling violet facets', 'hanging cloth banner, pale blue with a big sparkling violet crystal, silver trim',
                'statue carved of clear blue crystal on a round plinth of a friendly glass bell monster'),
    'gravity': ('silver and lilac stone floor with faint ring patterns and a few tiny floating pebbles', 'lilac and silver stone bricks with ring carvings', 'hanging cloth banner, lilac with a big silver ringed planet, silver trim',
                'silver statue on a round plinth of a friendly floating pebble monster with rings around it'),
    'spore': ('warm orange and green mossy wooden floor with little glowing mushrooms in the gaps', 'orange and green mushroom wood planks with moss and glowing spots', 'hanging cloth banner, green with a big orange spotted mushroom, gold trim',
              'wooden statue on a round plinth of a friendly mushroom monster with a spotted cap'),
    'plasma': ('dark plum floor tiles with thin glowing pink lines running between them', 'magenta stone bricks with glass tubes of pink light', 'hanging cloth banner, magenta with a big golden lightning bolt, gold trim',
               'glass statue on a round plinth of a friendly spark-ball bird monster glowing pink inside'),
    'void': ('deep indigo floor with tiny twinkling stars inside the stone', 'deep indigo stone bricks with tiny stars and a crescent moon pattern', 'hanging cloth banner, deep indigo with a big silver crescent moon, silver trim',
             'dark stone statue on a round plinth of a friendly floating eyeball monster with tiny stars on it'),
}
for t, (floor, wall, banner, statue) in DOME.items():
    add(f'maptex-floor-{t}', 'maptex', 1024, 1024, TILE.format(s=floor))
    add(f'maptex-wall-{t}', 'maptex', 1024, 1024, WALLTEX.format(s=wall))
    add(f'mapspr-banner-{t}', 'mapspr', 512, 768, f'one single {banner}, hanging from a short wooden pole, seen straight on, ' + SPR)
    add(f'mapspr-statue-{t}', 'mapspr', 768, 1024, f'one single {statue}, ' + FRONT)
add('maptex-floor-keeper', 'maptex', 1024, 1024, TILE.format(s='white crystal floor tiles with deep starry darkness showing through the cracks and a soft glow'))
add('maptex-wall-keeper', 'maptex', 1024, 1024, WALLTEX.format(s='glowing white crystal and deep starry night-sky stone'))
REGIONS = {
    'swamp': ('a wobbly alien jelly tree with a translucent lime green trunk and a big round pink jelly top', 'a tall thin jelly tree with a drooping lime green top and pink jelly drops',
              'a round bouncy green jelly bush with pink bubbles', 'a round translucent teal jelly boulder with a bubble inside'),
    'canyon': ('a tall crystal tree with a glassy cyan trunk and a fan of violet crystal leaves', 'a slim spire of stacked cyan and violet crystal shards like a tree',
               'a cluster of small sparkling cyan crystal bushes', 'a faceted violet crystal boulder with bright highlights'),
    'sky': ('a floating alien tree with a pale pink trunk and a cloud-like lilac top, tiny pebbles circling it', 'a tall slim silver tree with soft pink puffy leaves and tiny floating stones',
            'a fluffy pink and white round bush like a little cloud', 'a smooth lilac stone boulder floating a little above the ground with a tiny shadow below'),
    'glow': ('a giant glowing mushroom with a wide teal cap dotted with orange spots and a thick pale stalk', 'a tall slim glowing mushroom with a blue cap dotted with glowing white spots',
             'a small cluster of glowing orange and teal mushrooms', 'a mossy dark teal boulder with tiny glowing mushrooms on it'),
    'plasma': ('an alien tree of twisted magenta glass with glowing pink sparks in its branches', 'a tall thin violet glass tree with a crackling pink light on top',
               'a round bush of glowing pink energy tendrils', 'a magenta rock boulder with glowing pink cracks'),
    'dark': ('a bare dark violet alien tree with a few tiny glowing yellow lights hanging from its branches', 'a tall twisted black-indigo tree with a glowing pale blue crescent shape in its branches',
             'a round black-violet bush with tiny glowing yellow dots', 'a black-indigo boulder with a faint blue glow in its cracks'),
}
for r, (a, b, bush, boulder) in REGIONS.items():
    add(f'mapspr-tree-{r}-a', 'mapspr', 768, 1024, f'one single {a}, whole tree with a short trunk visible at the bottom, {TOP} no people')
    add(f'mapspr-tree-{r}-b', 'mapspr', 768, 1024, f'one single {b}, whole tree with a short trunk visible at the bottom, {TOP} no people')
    add(f'mapspr-bush-{r}', 'mapspr', 768, 768, f'one single {bush}, {TOP}')
    add(f'mapspr-boulder-{r}', 'mapspr', 768, 768, f'one single {boulder}, {TOP}')
MAPSPR = {
    'star-dome-goo': ('a round Star Dome building made of glossy lime green and pink jelly with a glass dome on top, a big arched door at the bottom centre, the front facing us, symmetrical', 1024, 1280),
    'star-dome-crystal': ('a round Star Dome building made of cyan and violet crystal with a glass dome on top, a big arched door at the bottom centre, the front facing us, symmetrical', 1024, 1280),
    'star-dome-gravity': ('a round Star Dome building made of silver and lilac stone with a glass dome on top and a ring floating around it, a big arched door at the bottom centre, the front facing us, symmetrical', 1024, 1280),
    'star-dome-spore': ('a round Star Dome building shaped like a giant orange and green mushroom with a glass dome cap, a big arched door at the bottom centre, the front facing us, symmetrical', 1024, 1280),
    'star-dome-plasma': ('a round Star Dome building made of magenta glass with pink lightning inside its glass dome, a big arched door at the bottom centre, the front facing us, symmetrical', 1024, 1280),
    'star-dome-void': ('a round Star Dome building made of deep indigo stone with a glass dome full of tiny stars and a crescent moon on top, a big arched door at the bottom centre, the front facing us, symmetrical', 1024, 1280),
    'pod': ('a cosy small round healing pod house with a white and mint shell, a round glowing window with a heart, a clear round door in the middle of the front wall, the front facing us, symmetrical', 1024, 1024),
    'sign-a': ('a small alien signpost with a blank glowing teal board on a curly silver post, nothing written on it', 768, 768),
    'sign-b': ('a small alien sign on two posts with a blank lilac board and a tiny star on top, nothing written on it', 768, 768),
    'crystal-pink': ('a cluster of glowing pink crystals', 768, 768),
    'crystal-cyan': ('a cluster of glowing cyan crystals', 768, 768),
    'crystal-violet': ('a cluster of glowing violet crystals', 768, 768),
    'stalagmite': ('a tall pointy alien cave stalagmite of violet and blue glowing stone', 768, 1024),
    'nest-jelly': ('a round empty nest made of soft pink and lime green jelly', 768, 768),
    'nest-gem': ('a round empty nest made of glittering crystal shards in cyan and violet', 768, 768),
    'nest-shadow': ('a round empty nest of dark violet smoky wisps with a few tiny stars in it', 768, 768),
    'puzzle-sign': ('a small alien wooden-and-silver sign on a post with a big glowing question mark shape on it', 768, 768),
}
for n, (words, w, h) in MAPSPR.items():
    add(f'mapspr-{n}', 'mapspr', w, h, f'one single {words}, {TOP}')

# ---------- 5. props, items, badges, puzzle bit ----------
PROPS = {
    'rocket': 'a small friendly white and red rocket standing upright, round window, three fins, fully built and ready to fly',
    'rocket-pad': 'a round grey metal launch pad with yellow and black edges, a small gantry tower and an empty spot in the middle where a rocket will stand',
    'falling-star': 'a glowing golden shooting star that has fallen to the ground, a small crater of glowing dust around it',
    'comet-crater': 'a round smoking crater with a glowing blue-white ice rock in the middle and a ring of sparkling dust',
    'heavy-box': 'a big heavy dark grey metal crate with yellow warning stripes, rivets and a big handle',
    'giant-gloopzilla': 'a gigantic sleeping jelly monster curled up like a huge lime green and pink hill, eyes closed, a snore bubble',
    'giant-prismaw': 'a huge sleeping crystal monster curled up, cyan and violet crystal spikes all over its back, eyes closed',
    'giant-snoozar': 'a huge sleeping dark moon beast curled up, deep indigo with tiny stars on its back and crescent horns, eyes closed',
    'giant-starkeeper': 'the glowing Star Keeper creature standing calm, crystal body and a starry cloak, two small moons floating by its head',
}
for n, words in PROPS.items():
    add(f'prop-{n}', 'prop', 768, 768, f'one single {words}, {TOP}')
ITEMS = {
    'star-net': 'a round-handled fishing-style net with a glowing silver mesh woven with tiny stars, a deep blue handle with a star on the end',
    'moon-berry': 'one single plump glowing moon berry, pale silver-blue with a soft glow, a little green leaf on top',
    'egg-jelly': 'a meteor egg, a rough grey space rock egg split with glowing lime green and pink jelly showing through cracks',
    'egg-zappy': 'a meteor egg, a rough grey space rock egg with hot pink lightning and glowing violet cracks',
    'egg-gem': 'a meteor egg, a rough grey space rock egg with sparkling cyan and violet crystals bursting out of its cracks',
    'egg-floaty': 'a meteor egg, a smooth grey space rock egg floating a little with tiny stones circling it and silver cracks',
    'egg-puffy': 'a meteor egg, a rough grey space rock egg with orange and teal glowing mushroom spots and little puffs of spores',
    'egg-shadow': 'a meteor egg, a dark grey space rock egg with deep indigo cracks full of tiny stars',
}
for n, words in ITEMS.items():
    add(f'item-{n}', 'item', 768, 768, f'one single {words}, {FRONT}')
BADGE = {
    'goo': 'a round Star badge in lime green and pink jelly with a glossy jelly drop in the middle and a small gold star',
    'crystal': 'a round Star badge in cyan and violet crystal with a faceted gem in the middle and a small gold star',
    'gravity': 'a round Star badge in silver and lilac with a ringed planet in the middle and a small gold star',
    'spore': 'a round Star badge in orange and green with a spotted mushroom in the middle and a small gold star',
    'plasma': 'a round Star badge in magenta and pink with a lightning bolt in the middle and a small gold star',
    'void': 'a round Star badge in deep indigo with a silver crescent moon in the middle and a small gold star',
}
for n, words in BADGE.items():
    add(f'badge-{n}', 'badge', 768, 768, f'{words}, polished metal and enamel game medal style, ' + FRONT)
add('puzzle-bit-star', 'puzzle', 768, 768, 'one single small bright golden five-pointed star bit with a soft glow, ' + FRONT)

# ---------- 6. profile art: trophies in three metals, and the Alien Collector picture ----------
TROPHIES = {
    'space-explorer': 'An explorer\'s badge: a big round medal with a small rocket flying past a ringed planet and two tiny moons in the middle, a laurel wreath around it, hanging from a short ribbon',
    'star-champion': 'A champion\'s badge: a big round medal with one large six-pointed star in the middle and six small stars around it, a laurel wreath around it, hanging from a short ribbon',
    'two-world-champion': 'A champion\'s badge: a big round medal with two little planets side by side in the middle, a green Earth and a purple alien world with two moons, a laurel wreath around it, hanging from a short ribbon',
}
for n, words in TROPHIES.items():
    for tier, metal in METAL.items():
        add(f'trophy-{n}-{tier}', 'trophy', 1024, 1024, f'{EPIC}{words}, {metal}. Nothing else in the picture.')
add('picture-alien-collector', 'picture', 1024, 1024,
    'Epic collectible-card illustration, luminous painterly fantasy art, a radiant sunburst of light rays behind the subject, glowing magic particles and sparkles, rich saturated colour, deep midnight-blue and violet background, '
    'a glowing purple ringed planet in the middle with a happy crowd of tiny cute alien monsters around it: a green jelly cube, a glass bell, a floating eyeball, a spotted mushroom, a crystal snail and a toothy cloud, '
    'bright, cheerful and heroic, no text, no letters, no numbers. Nothing else in the picture.')


# ---------- ComfyUI (the same graph as scripts/monsters-puzzle-paint.py: Z-Image Turbo, 8 steps) ----------
def call(path, body=None):
    req = urllib.request.Request(COMFY + path, data=json.dumps(body).encode() if body else None, headers={'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read())

def run(graph, dest):
    job = call('/prompt', {'prompt': graph})['prompt_id']
    for _ in range(3600):  # waits up to 2 hours: other jobs may be ahead in the queue
        time.sleep(2)
        done = call(f'/history/{job}').get(job)
        if done:
            break
    else:
        raise RuntimeError('ComfyUI took too long')
    img = next(i for o in done['outputs'].values() for i in o.get('images', []))
    q = urllib.parse.urlencode({'filename': img['filename'], 'subfolder': img['subfolder'], 'type': img['type']})
    tmp = dest.with_suffix('.part')
    tmp.write_bytes(urllib.request.urlopen(f'{COMFY}/view?{q}', timeout=120).read())
    tmp.replace(dest)  # a stopped run never leaves half a picture that looks finished

def graph(text, seed, w, h):
    return {
        '1': {'class_type': 'UNETLoader', 'inputs': {'unet_name': 'z_image_turbo_int8_convrot.safetensors', 'weight_dtype': 'default'}},
        '2': {'class_type': 'CLIPLoader', 'inputs': {'clip_name': 'qwen_3_4b_fp8_mixed.safetensors', 'type': 'lumina2', 'device': 'default'}},
        '3': {'class_type': 'VAELoader', 'inputs': {'vae_name': 'ae.safetensors'}},
        '4': {'class_type': 'ModelSamplingAuraFlow', 'inputs': {'model': ['1', 0], 'shift': 3.0}},
        '5': {'class_type': 'CLIPTextEncode', 'inputs': {'clip': ['2', 0], 'text': text}},
        '6': {'class_type': 'ConditioningZeroOut', 'inputs': {'conditioning': ['5', 0]}},
        '7': {'class_type': 'EmptySD3LatentImage', 'inputs': {'width': w, 'height': h, 'batch_size': 1}},
        '8': {'class_type': 'KSampler', 'inputs': {'model': ['4', 0], 'positive': ['5', 0], 'negative': ['6', 0], 'latent_image': ['7', 0],
              'seed': seed, 'steps': 8, 'cfg': 1.0, 'sampler_name': 'res_multistep', 'scheduler': 'simple', 'denoise': 1.0}},
        '9': {'class_type': 'VAEDecode', 'inputs': {'samples': ['8', 0], 'vae': ['3', 0]}},
        '10': {'class_type': 'SaveImage', 'inputs': {'images': ['9', 0], 'filename_prefix': 'monsters-alien/img'}},
    }

def seed_of(name, add_=0):  # from the name, so adding pictures later never changes the others
    return 8100000 + zlib.crc32(name.encode()) % 900000 + add_

def pick(only):
    if not only:
        return list(JOBS)
    out = []
    for n, (group, _, _, _) in JOBS.items():
        for pat in only:
            if n == pat or group == pat or fnmatch.fnmatch(n, pat) or (not any(c in pat for c in '*?[') and n.startswith(pat)):
                out.append(n)
                break
    return out

def main(argv):
    out, only, force, seed_add, listing = Path('alien-raw'), [], False, 0, False
    it = iter(argv)
    for a in it:
        if a == '--list': listing = True
        elif a == '--force': force = True
        elif a == '--out': out = Path(next(it))
        elif a == '--only': only += [x for x in next(it).split(',') if x]
        elif a == '--seed-add': seed_add = int(next(it))
        else: sys.exit(__doc__)
    names = pick(only)
    if only and not names:
        sys.exit(f'Nothing matches {only}. Try --list.')
    if listing:
        for n in names:
            g, w, h, _ = JOBS[n]
            print(f'{n}\t{w}x{h}\t{g}')
        print(f'{len(names)} pictures', file=sys.stderr)
        return
    out.mkdir(parents=True, exist_ok=True)
    failed, t0 = [], time.time()
    for i, n in enumerate(names, 1):
        dest = out / f'{n}.png'
        if dest.exists() and not force:
            continue
        _, w, h, text = JOBS[n]
        try:
            run(graph(text, seed_of(n, seed_add), w, h), dest)
        except Exception as e:  # keep going: one bad picture must not stop the night
            failed.append(n)
            print(f'{i}/{len(names)} FAILED {n}: {e}', flush=True)
            continue
        print(f'{i}/{len(names)} {dest} ({round(time.time() - t0)}s)', flush=True)
    done = sum((out / f'{n}.png').exists() for n in names)
    print(f'{done}/{len(names)} pictures in {out}' + (f'; FAILED: {" ".join(failed)} (run again to retry them)' if failed else ''))
    if failed:
        sys.exit(1)

if __name__ == '__main__':
    try:
        main(sys.argv[1:])
    except BrokenPipeError:  # `--list | head`
        sys.stderr.close()
        os._exit(0)
