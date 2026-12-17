#!/usr/bin/env python3
"""
Paints Toon Flap's pictures (docs/TOON-FLAP-ART-PLAN.md) in ComfyUI on James's gaming PC, over Tailscale. Never part of
the site build. Painting needs only the standard library; tidying needs Pillow, numpy and rembg (~/.cache/rembg-venv).

  python3 scripts/toonflap-art.py paint OUT_DIR [names or prefixes] [--tries 2]   # OUT_DIR/<name>-<try>.png
  ~/.cache/rembg-venv/bin/python scripts/toonflap-art.py tidy [--force]          # docs/toonflap-art/picks.json -> the game

The graph is Diamond Drop's (Z-Image Turbo, 8 steps, a 1.5x second pass). Seeds are fixed, so a try can be painted again
exactly; a flyer's poses share one seed so they look alike. Prompts describe each level's style in words (art plan 1a) and
never name a show or studio. Wording is positive only: this model draws whatever a prompt names, even after "no".
"""
from __future__ import annotations

import json
import os
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

# From the Mac over Tailscale; on the gaming PC itself set TOONFLAP_COMFY=http://127.0.0.1:8188.
COMFY = os.environ.get('TOONFLAP_COMFY', 'http://100.97.96.115:8188')
KIDS = " Children's cartoon art, friendly and fun, wordless, every character an original design."

# Art plan section 1a: each level's look, for scenery (back layers) and for things (walls, flyers, extras).
SCENE = {
    1: 'Flat modern preschool TV cartoon background painting, simple soft flat shapes with no outlines, warm soft pastel colours: '
       'pale sky blue, soft grass green, warm cream, terracotta roofs, gentle blue-grey shadows, one soft shadow tone, a light gentle '
       'gradient in the sky, a calm sunny suburban afternoon. ',
    2: 'Classic 1950s theatrical cartoon short background, hand-painted gouache with soft dry-brush texture and no outlines, burnt '
       'orange, ochre, dusty pink and purple-shadowed mesas under a pale yellow sky, strong perspective, zany slapstick energy. ',
    3: 'Zany undersea TV cartoon art, very bright saturated colours: ocean blue, sand yellow, coral pink, lime green and purple, '
       'medium-thick slightly wobbly black outlines on everything, goofy lopsided rubbery shapes, flat colour with simple one-tone '
       'shadows, flat flower-shaped clouds floating in the water in pale blue-green and pink. ',
    4: 'Classic 1940s cel-animation cartoon background, richly painted mid-century interior with soft light and real shadows and no '
       'outlines, warm wood brown, cream walls, mint green, deep red and cheese gold, everything enormous, seen from floor level. ',
    5: '1990s American prime-time sitcom cel animation background art, hand-drawn with thin slightly wobbly dark brown outlines, flat '
       'cel colours with one hard-edged darker shadow tone, warm saturated palette of salmon pink, mint green, mustard, tan, '
       'orange and lilac, a clean cyan-blue sky with big soft fluffy white clouds that have no outlines, a 1960s American suburb at '
       'normal human scale seen from street level, wide lawns, telephone poles with sagging wires, rounded old cars, lumpy trees. ',
    6: '1970s Saturday-morning mystery cartoon background, moody painted night scene with soft watercolour-like gradients and no '
       'outlines, deep indigo, teal fog, sickly green, orange lamp glow and purple shadows, silly-spooky and not scary. ',
    7: 'Construction-paper cut-out animation, every shape a flat piece of coloured paper with slightly uneven cut edges, no outlines, '
       'faint paper texture and tiny drop shadows between layers, snow white, grey-blue mountains, pine green, paper sky blue, '
       'red and yellow, very simple and deliberately crude. ',
    8: 'Painterly anime-inspired adventure cartoon background, rich warm volcanic palette: lava orange, deep red, dark basalt, gold, '
       'soft steam white and a distant teal sea, soft atmospheric light, curling stylised flames and steam like brush calligraphy. ',
    9: 'Classic Japanese TV anime cel art, crisp black outlines, two-tone hard-edged cel shading, neon night colours: navy, hot pink, '
       'cyan, electric purple and window yellow, glowing lights, rounded retro-futuristic shapes. ',
    10: '1960s space-age TV cartoon art, clean thin black outlines, flat colour with simple gradients and starburst highlights, '
        'atomic-age Googie shapes, boomerang curves and starbursts, deep space blue with teal, atomic orange, cream and pale lilac. ',
    # 11: the Christmas level (Dec and Jan only, 25 Nov 2026): the classic 1960s stop-motion holiday TV special look.
    11: 'Classic 1960s stop-motion holiday TV special look, a handmade miniature set of felt, clay, painted wood and cotton wool, soft '
        'fuzzy fabric textures, warm studio lighting with gentle soft shadows, chunky rounded handmade shapes, cheerful colours of '
        'bright crimson red, sea turquoise, golden sand, leaf green and summer sky blue. ',
    # World 2, Toon Studios (levels 12 to 21; plan docs/plans/toonflap-expansions/PLAN.md). Styles in plain words, no names.
    12: '1930s black-and-white rubber-hose cartoon background, grayscale only in soft charcoal, silver and cream tones, bendy tube-like '
        'shapes with a gentle wobble, thin film scratches, speckles and a soft flicker of old film grain, a cheerful old town. ',
    13: 'Sunday newspaper comic strip art, cream newsprint paper, small halftone dot shading, a limited set of flat printed inks in '
        'cyan, magenta, yellow and black, thin confident ink lines, loose panel borders, a round blank speech bubble. ',
    14: 'Bright pastel noodle-limb cartoon background, candy colours of bubblegum pink, mint, lemon, lilac and sky blue, soft thick '
        'rounded outlines, glossy sugary highlights, bendy wobbly noodle shapes, a sweet cheerful candy land. ',
    15: 'Moody autumn dusk cartoon background painted in soft gradients, russet orange, amber, deep violet and blue-grey mist, dark '
        'rounded silhouettes with warm lit windows, thick drifting mist, silly-spooky and not scary. ',
    16: 'Comic-book pop art, big halftone dots, bold thick black outlines, flat primary colours of red, yellow, blue and black on '
        'cream paper, colour layers printed slightly off to one side, bright starburst shapes. ',
    17: 'Curly storybook picture-book art, hand-inked wobbly lines, crayon-like fills with visible texture, warm cream paper, '
        'stripes and swirls everywhere, rounded curly hills, in cheerful red, teal, mustard and plum. ',
    18: 'Soft watercolour countryside art, loose wet washes with soft blooming edges, visible paper grain, no outlines, gentle '
        'greens, sky blue and warm white, huge soft summer clouds, a calm dreamy afternoon. ',
    19: '8-bit retro video game art, big chunky square pixels with hard stair-step edges, a small palette of bright flat colours '
        'with no smoothing, blocky clouds and mountains, sky blue, grass green, brick orange and white. ',
    20: 'Shiny plastic toy-brick world, every shape built from glossy interlocking bricks with round studs on top, bright primary '
        'red, yellow, blue, green and white plastic, soft toy-shop lighting, tiny reflections, a tidy playroom feel. ',
    21: 'Bold flat action cartoon art of the early 2000s, thick even dark outlines, flat colour with one hard-edged shadow tone, '
        'angular strong shapes, sunset sky in clean bands of gold, orange, magenta and deep purple. ',
    # Expansion 2: two seasonal skies.
    22: 'Calm painterly storybook night sky, soft gradients from deep midnight blue to teal and violet near the horizon, rolling '
        'dark blue-green hills in layers, a small bright cluster of nine twinkling stars rising low in the sky, a sprinkle of '
        'tiny soft stars, a thin silvery moon, gentle and peaceful. ',
    23: 'Bright pastel spring picture-book art, soft rounded shapes with thin light outlines, flat pastel colours of lemon, '
        'baby pink, mint, lilac and sky blue, shiny foil highlights, a happy sunny morning. ',
}
# The boss skies reuse their city's look (the boss comes from that world), with a stormy sky for Grumble.
SCENE[24] = SCENE[5].replace('a clean cyan-blue sky with big soft fluffy white clouds that have no outlines',
                             'a dramatic stormy sky of heavy dark grey-purple clouds with a yellow lightning glow')
assert SCENE[24] != SCENE[5]
SCENE[25] = SCENE[9]
SCENE[26] = SCENE[16]
SCENE[27] = SCENE[21]
THING = {
    1: 'Flat modern preschool TV cartoon style, simple soft rounded flat shapes with no outlines, a slightly darker edge colour, warm soft '
       'pastel colours, one soft shadow tone. ',
    2: 'Classic 1950s theatrical cartoon style, thick-to-thin brush ink outlines, flat colour, bold stretchy squash-and-stretch shapes, '
       'big expressive eyes with black pie-cut pupils, zany slapstick energy. ',
    3: SCENE[3].replace(', flat flower-shaped clouds floating in the water in pale blue-green and pink', '') + 'Big round eyes. ',
    4: 'Classic 1940s cel-animation cartoon style, soft dark-brown outlines, soft painted shading, large oval eyes, elastic and fluid. ',
    5: '1990s American prime-time sitcom cel animation style, thin even dark brown outlines, flat cel colours with one hard-edged '
       'shadow tone, characters with huge round bulging white eyes that touch each other with tiny dot pupils and a big overbite and a round bulb '
       'nose and no chin and thin arms and legs and four-fingered hands and pale peach skin and a gormless happy grin. ',
    6: '1970s Saturday-morning mystery cartoon style, thick black outlines, flat colour, simple limited-animation poses, oval eyes. ',
    7: 'Construction-paper cut-out animation style, every shape a flat piece of coloured paper with slightly uneven cut edges, no '
       'outlines, faint paper texture and tiny drop shadows between layers, very simple and deliberately crude. Two touching round white '
       'eyes with dot pupils. ',
    8: 'Anime-inspired adventure cartoon style, fine clean outlines, cel shading with one shadow tone, rich warm lava orange, deep red '
       'and gold, curling stylised flames. ',
    9: SCENE[9] + 'Big sparkly eyes with highlights. ',
    10: SCENE[10].replace('deep space blue with ', ''),
    11: 'Classic 1960s stop-motion holiday TV special style, a handmade puppet of felt, clay and painted wood, soft fuzzy fabric '
        'textures, chunky rounded shapes, warm studio lighting with soft shadows, little round shiny button eyes. ',
    12: '1930s black-and-white rubber-hose cartoon style, grayscale only in charcoal, silver and cream, thick black outlines, bendy '
        'tube-like arms and legs, round white glove hands, big pie-cut eyes, a soft flicker of old film grain. ',
    13: 'Sunday newspaper comic strip style, cream newsprint paper, small halftone dot shading, flat printed inks in cyan, magenta, '
        'yellow and black, thin confident ink outlines, simple round eyes. ',
    14: 'Bright pastel noodle-limb cartoon style, bubblegum pink, mint, lemon and lilac, soft thick rounded outlines, glossy sugary '
        'highlights, bendy noodle arms and legs, big round shiny eyes. ',
    15: 'Moody autumn dusk cartoon style, thick dark brown outlines, flat colour with soft glowing light, russet, amber and deep '
        'violet, big round glowing eyes. ',
    16: 'Comic-book pop art style, big halftone dots, bold thick black outlines, flat primary red, yellow, blue and black, colour '
        'layers printed slightly off to one side, simple round eyes. ',
    17: 'Curly storybook picture-book style, hand-inked wobbly outlines, crayon-like fills with texture, warm cream paper, stripes '
        'and swirls, red, teal, mustard and plum, small round dot eyes. ',
    18: 'Soft watercolour style, loose wet washes with soft blooming edges, visible paper grain, fine pencil outlines, gentle greens, '
        'sky blue and warm white, kind round dot eyes. ',
    19: '8-bit retro video game sprite style, big chunky square pixels with hard stair-step edges, a small palette of bright flat '
        'colours, no smoothing, square pixel eyes. ',
    20: 'Shiny plastic toy-brick style, every shape built from glossy interlocking bricks with round studs on top, bright primary '
        'red, yellow, blue, green and white plastic, small reflections, simple printed dot eyes. ',
    21: 'Bold flat action cartoon style of the early 2000s, thick even dark outlines, flat colour with one hard-edged shadow tone, '
        'angular strong shapes, sharp expressive eyes. ',
    22: 'Calm painterly storybook night style, soft gradients, deep midnight blue, teal and violet with warm golden glows, rounded '
        'friendly shapes, little round shiny eyes. ',
    23: 'Bright pastel spring picture-book style, soft rounded shapes, thin light outlines, flat pastel lemon, pink, mint and lilac, '
        'shiny foil highlights, little round dot eyes. ',
}
# Not THING[5] itself: its people wording gave Grumble a little peach body under the cloud (17 Dec 2026).
THING[24] = ('1990s American prime-time sitcom cel animation style, thin even dark brown outlines, flat cel colours with one '
             'hard-edged shadow tone, huge round bulging white eyes that touch each other with tiny dot pupils. ')
THING[25] = THING[9]
THING[26] = THING[16]
THING[27] = THING[21]
import re as _re
# Walls and ground rows use the look without any eye or character wording: with it, the model gave every rock a face.
PROP = {n: _re.sub(r'(,\s*|\.\s*)?[^,.]*\b(eyes|hands|poses|expressive|slapstick|elastic)\b[^,.]*', '', t).strip(' ,.') + '. '
        for n, t in THING.items()}
SCENERY = " Children's cartoon art, wordless, plain still objects and scenery only."
PLAIN = 'Bright clean modern children\'s cartoon style, bold smooth dark outlines, flat bright colours with soft shading. '

SPRITE = (' The whole thing visible with space around it, centred, on a plain pure white background, clean empty white all around.')
FLYING = ' Side view facing right, flying, ' + SPRITE.strip()

# name: (back layer, middle layer row, wall)
WORLDS = {
    1: ('a wide sunny suburban backyard, a wooden house on stilts with a veranda and lattice, pale-trunked gum trees, rolling lawn, '
        'a soft sunny sky', 'a row of white picket fence, round bushes and giant smiling sunflowers along the ground',
        'a very tall thick cream wooden fence post with a pointed top, wrapped in green sunflower leaves, with a big bright yellow sunflower on top'),
    2: ('a wide desert canyon with flat-topped mesas, tall skinny impossible rock towers in the distance and a long straight dusty road',
        'a row of flat stylised cactus, orange boulders and small rock stacks along the ground',
        'a very tall skinny red rock tower with a flat top and wobbly layered sides'),
    3: ('a wide undersea cartoon town of goofy lopsided coral houses with round porthole windows, sand, bubbles, flower-shaped clouds '
        'in the water above', 'a row of wavy cartoon kelp, round sea plants, shells and coral lumps along the sea floor',
        'a very tall pink coral tower with knobbly round branches and round holes'),
    4: ('a huge cosy empty kitchen seen from floor level, giant table and chair legs, cupboards, a black and white checked floor, '
        'a little arched mouse hole in the skirting board', 'a row of giant cheese wedges, a fallen spoon, tins and cups along the floor',
        'a very tall polished wooden table leg with a big wedge of holey yellow cheese on top'),
    5: ('a sunny suburban street seen flat side-on from across the road, a long row of 1960s split-level houses in salmon, mint and tan facing the viewer side by side, big front lawns, telephone poles and wires, lumpy '
        'green trees, rolling hills behind and a far-off power station with two grey cooling towers', 'a row of lumpy green hedges, '
        'mailboxes on posts, a fire hydrant and a short white picket fence along the footpath',
        'a very tall thick round advertising pillar with pink and lilac stripes and a little round dome on top'),
    6: ('a creaky crooked haunted mansion on a hill under a big full moon, a purple night sky, bare twisty trees and drifting fog',
        'a row of crooked gravestones, pumpkins, bare twisty bushes and a broken iron fence along the ground',
        'a very tall crooked brick chimney leaning a little, with a lopsided top'),
    7: ('a snowy mountain town with big grey-blue paper mountains, little paper houses with snowy roofs and paper pine trees',
        'a row of paper pine trees and snowy paper bushes along the snowy ground',
        'a very tall paper chimney stack with a cap of white paper snow on top'),
    8: ('a tropical volcano island with a big smoking volcano, glowing lava pools, temple roofs on terraced cliffs and steam, a teal sea',
        'a row of dark lava rocks, glowing lava pools, curling steam and tropical ferns along the ground',
        'a very tall dark lava rock pillar with glowing orange cracks and a carved stone temple cap on top'),
    9: ('a neon night city skyline of tall rounded retro-futuristic towers, sky-bridges, tubes, glowing windows and flying cars',
        'a row of small neon-lit buildings, glowing pipes and little signal lights along the bottom',
        'a very tall thick rounded skyscraper tower block, navy with rows of glowing yellow windows and pink and cyan neon stripes, a short antenna on top'),
    10: ('a starry outer space sky with big ringed planets and flying-saucer houses on tall stilts floating on little asteroids',
         'a row of small cratered asteroids and little bubble-dome houses along the bottom',
         'a very tall thick round space tower of orange and teal metal panels with round portholes and a glowing bubble dome on top'),
    11: ('a sunny New Zealand beach at Christmas in summer, big spreading coastal trees with dark green leaves covered in bright crimson '
         'bottlebrush flowers along the sand, a calm turquoise sea, a little wooden beach hut with strings of fairy lights, a green '
         'headland far off, a clear summer sky', 'a row of little sand dunes with grass tufts, wrapped presents with ribbons, a small '
         'decorated Christmas tree in a pot, a pair of beach jandals and a sandcastle with a gold star on top along the sand',
         'a very tall thick red and white striped candy cane pole wound with shiny green tinsel, a big red ribbon bow and a gold star on top'),
    # World 2, Toon Studios.
    12: ('a wide old black-and-white cartoon town of bendy rubber-hose houses, a wobbly clock tower, a bumpy cobbled street, lamp posts and '
         'puffy clouds, in soft greys with film scratches', 'a row of bendy lamp posts, wobbly barrels, round bushes and little picket fences along the ground',
         'a very tall bendy grey brick chimney stack with a round top and a puff of smoke curl'),
    13: ('a wide Sunday comic strip town on newsprint paper, a row of simple flat houses, trees and hills drawn with halftone dot shading, '
         'little blank round speech bubbles floating in the sky', 'a row of flat comic-strip bushes, mailboxes, benches and fences along the ground',
         'a very tall thick comic-panel tower made of stacked blank square panels with thick black borders and halftone shading'),
    14: ('a wide pastel candy kingdom of gumdrop houses, lollipop trees, swirly noodle hills, a chocolate river and pink cotton-candy clouds',
         'a row of gumdrops, lollipops, jelly mounds and candy swirls along the ground',
         'a very tall thick pink and white candy stick tower with spiral stripes and a big round gumdrop on top'),
    15: ('a wide autumn pine forest at dusk, a wonky wooden cabin with one glowing window, misty ground, orange and purple trees and a '
         'low pale moon', 'a row of pumpkins, leaf piles, mossy logs, toadstools and little bushes along the forest floor',
         'a very tall thick twisty dark pine trunk with a few orange autumn leaves and a knot hole'),
    16: ('a wide comic-book city of tall simple towers with halftone dot shading and bold outlines, yellow starburst shapes in a red and '
         'blue sky, little blank speech bursts', 'a row of small flat city buildings, fire hydrants, mailboxes and street lamps along the ground',
         'a very tall thick comic-book skyscraper in red and yellow with rows of square windows, halftone shading and a short antenna on top'),
    17: ('wide curly storybook hills in stripes of green and mustard, striped round trees, tall wobbly storybook towers with curly roofs and '
         'a swirly sky', 'a row of curly striped bushes, toadstools, little fences and flower swirls along the ground',
         'a very tall thick wobbly storybook tower striped in red and cream with a curly pointed roof'),
    18: ('a wide soft watercolour countryside with rolling green fields, huge soft summer clouds and a few floating grassy islands with '
         'little trees', 'a row of many closely packed round leafy bushes, big hay bales, clumps of wildflowers and low stone walls with bold clear shapes and strong colour, filling the whole ground',
         'a very tall thick floating grassy rock pillar with a leafy tree on top and hanging green vines'),
    19: ('a wide 8-bit video game landscape of chunky pixel mountains, blocky square clouds, pixel hills and a bright pixel sun',
         'a row of chunky pixel bushes, pixel rocks, pixel blocks and pixel flowers along the ground',
         'a very tall thick column of chunky stacked pixel stone blocks in grey and brown with a little tuft of pixel grass on top'),
    20: ('a wide town built of shiny plastic toy bricks, brick houses with studs, a brick bridge, brick trees and a sky of pale blue baseplate',
         'a row of small brick houses, brick bushes, brick fences and brick flowers along the ground',
         'a very tall thick tower of stacked red, yellow and blue toy bricks with round studs on top'),
    21: ('a wide bold flat action-cartoon city of angular towers and bridges against a sunset sky in clean bands of gold, orange, magenta '
         'and purple', 'a row of many closely packed solid dark navy and purple angular rooftops, water tanks and antennas, bold solid shapes filling the whole bottom',
         'a very tall thick angular steel tower in navy and orange with a bright round light on top'),
    # Expansion 2: the seasonal skies.
    22: ('a wide clear winter night sky over rolling dark hills of New Zealand, a small bright cluster of nine twinkling stars rising '
         'before dawn, a thin silver moon, soft wisps of cloud, a calm lake reflecting the stars',
         'a row of low dark flax bushes, tussock grass, round grey boulders and little ferns along the hilltops',
         'a very tall thick frosty blue-grey rock pillar with a snowy top and a few tiny golden stars glowing near the top'),
    23: ('a wide bright spring sky over bouncy flower meadows, towers of shiny foil-wrapped chocolate eggs, strings of pastel bunting, '
         'fluffy white clouds and a rainbow', 'a row of big tulips, daisies, painted eggs in grass nests and little bunting flags along the meadow',
         'a very tall thick tower of stacked pastel foil-wrapped chocolate eggs in pink, mint, lilac and yellow with a big bow on top'),
    # Expansion 2: the boss skies.
    24: ('a wide stormy sky of heavy dark grey-purple clouds with flickers of lightning above a cheerful cartoon town of colourful '
         'rooftops, chimneys and lamp posts', 'a row of many closely packed bright solid red, teal and yellow rooftops with chimneys and television aerials, bold solid colours filling the whole bottom',
         'a very tall thick stack of puffy dark grey storm clouds with a yellow zigzag lightning flash through the middle'),
    25: ('a wide neon night sky high above a robot city, glowing towers far below, gears, floating lights, sparkling stars and sky-bridges',
         'a row of small glowing rooftops, antennas, pipes and signal lights along the bottom',
         'a very tall thick rounded robot tower of navy metal with rows of glowing cyan windows, big gears and a pink glowing antenna on top'),
    26: ('a wide comic-book sky of cream paper with big halftone dots, dripping black ink streaks, colourful starbursts and little blank '
         'speech bursts above a comic city', 'a row of flat comic buildings with halftone shading, ink puddles and ink drips along the bottom',
         'a very tall thick column of dripping black ink with halftone dot shading and a yellow starburst on top'),
    27: ('a wide sunset sky in bands of gold, orange, magenta and purple, full of colourful patchwork hot-air balloons of many sizes '
         'drifting above a flat action-cartoon city', 'a row of angular rooftops, flagpoles with bunting and tiny balloons tied to chimneys along the bottom',
         'a very tall thick tower of three stacked striped hot-air balloons in red, yellow and teal tied together with rope'),
}

# Art plan section 5a. (level style, rider and craft). Riders are our own made-up characters.
FLYERS = {
    'fantail': (None, 'a cute round cartoon New Zealand fantail bird, grey-brown back, cream-yellow belly, a white eyebrow stripe, big '
                'friendly cartoon eyes, a tiny beak and a big spread fan-shaped tail with white edges'),
    'rainbow': (None, 'a cute round cartoon fantail bird with shimmering rainbow feathers in red, orange, yellow, green, blue and purple, '
                'big friendly cartoon eyes, a tiny beak and a big spread rainbow fan-shaped tail, little sparkles around it'),
    'puppy-plane': (1, 'a cheerful little cream puppy with floppy brown ears riding a big folded white paper plane'),
    'rocket-carrot': (2, 'a big orange carrot flying like a rocket with green leaves at the back and a puff of flame, ridden by a small '
                      'round cream-coloured bunny wearing aviator goggles and a red scarf'),
    'bathtub-boat': (3, 'a white claw-foot bathtub flying with bubbles foaming over the top, a little orange fish wearing swimming goggles '
                     'sitting in it'),
    'mousetrap-glider': (4, 'a small grey mouse with big round ears and a green cap riding a wooden mousetrap fitted with paper glider wings'),
    'donut-cruiser': (5, 'a giant pink-iced donut with rainbow sprinkles flying, ridden by a lanky man with spiky black hair, '
                      'a blue cap and a mint green shirt, waving, his big bulging eyes touching, a big overbite'),
    'mini-van': (6, 'a small rounded plain teal and orange minivan with little white feathered wings and round headlights'),
    'toilet-rocket': (7, 'a shiny white porcelain toilet bowl with its lid up, flying with a rocket flame puffing from underneath, a little round boy in a pink knitted '
                      'bobble hat and a yellow raincoat sitting on it, grinning'),
    'lava-lizard': (8, 'a small red-orange fire lizard with glowing yellow spots surfing on a glowing lava rock, little flames trailing'),
    'jet-bot': (9, 'a small round white and cyan robot with a big round visor face showing sparkly eyes, wearing a pink jet pack'),
    'saucer-kid': (10, 'a cute lilac alien kid with three eyes and a little antenna in a teal and orange flying saucer with a glass bubble dome'),
    # The Christmas level's two (25 Nov 2026). Our own Santa: summer clothes for a Kiwi Christmas.
    'surf-sleigh': (11, 'a jolly round Santa with a big fluffy white beard, rosy cheeks, a red Santa hat, a red short-sleeved shirt, red '
                    'board shorts and jandals, riding a flying red sleigh shaped like a surfboard with little gold bells'),
    'santa-fantail': (None, 'a cute round cartoon New Zealand fantail bird, grey-brown back, cream-yellow belly, a white eyebrow stripe, '
                      'big friendly cartoon eyes, a tiny beak and a big spread fan-shaped tail with white edges, wearing a little red '
                      'Santa hat with a white fluffy brim and pom-pom'),
    # World 2 (Toon Studios): one per level, keyed to the level's world number.
    'tin-copter': (12, 'a bendy dented tin can with a little spinning propeller on top and a round-faced cat waving from the opening, '
                   'a curly cat tail hanging out'),
    'paper-kite': (13, 'a big diamond-shaped newspaper kite with a long tail of paper bows, a kid in a stripy shirt holding on tight and grinning'),
    'gummy-balloon': (14, 'a plump see-through orange gummy-bear shaped hot-air balloon with a tiny wicker basket, a stripy candy rope and a happy face'),
    'lantern-owl': (15, 'a round fluffy brown owl with big round eyes carrying a little glowing golden lantern in its claws, wings spread'),
    'hero-pigeon': (16, 'a plump grey pigeon wearing a flowing red cape and a small blue mask, one wing stretched forward in a hero pose'),
    'unicycle-bird': (17, 'a tall long-legged bird with a curly crest balancing on a red and white stripy unicycle, wearing a little propeller hat'),
    'leaf-glider': (18, 'a fluffy round forest critter with big ears and a bushy tail riding a big green leaf like a hang glider'),
    'pixel-dragon': (19, 'a little green dragon with tiny wings and a curly tail, a happy square face and a puff of pixel sparks'),
    'brick-biplane': (20, 'a bright red toy-brick biplane with two yellow brick wings and a spinning propeller, a little round-headed brick figure pilot in goggles'),
    'super-toaster': (21, 'a shiny chrome flying toaster with two little wings and a rocket flame, a tiny hero hamster in a red cape popping out of the top'),
    'silver-screen': (None, 'a cute round cartoon fantail bird made of shining silver feathers like an old film star, big friendly cartoon eyes, '
                      'a tiny beak, a big spread silver fan-shaped tail, and a tiny black and white clapperboard held under one wing'),
    # Expansion 2: seasonal flyers and the boss flyers.
    'night-ruru': (None, 'a sleepy round brown ruru owl with big golden eyes, soft speckled feathers and a little glowing gold star on its chest'),
    'star-kite': (22, 'a kite shaped like a bird glowing softly with golden starlight, sparkling dust trailing from its tail and a long ribbon of tiny stars'),
    'bunny-copter': (23, 'a fluffy white bunny with long pink-lined ears spinning round like helicopter blades, a little yellow bow tie'),
    'egg-pod': (23, 'a shiny golden egg with little feathered wings, a fluffy yellow chick peeking out of a round hole in the top'),
    'little-grumble': (24, 'a small grumpy grey rain cloud whose whole body is one round puffy cloud, the face drawn on the cloud itself with big bushy eyebrows and a little frown, tiny stubby cloud arms, tiny raindrops falling from it'),
    'robo-crow': (25, 'a little clanky robot crow of navy metal with a small jet pack and one big glowing cyan eye, bolts on its wings'),
    'inky': (26, 'a small wobbly black ink blob with big googly eyes and a cheeky grin, a few drips and splats around it'),
    'baron-balloon': (27, 'a little round patchwork hot-air balloon in red, yellow and teal patches with a tiny basket and a big curly moustache'),
}
# The bosses (art.ts BOSS_IDS): level id -> (world n, look from shared/toonflap/levels.ts BOSS_LEVELS boss.look, written out as a design).
BOSSES = {
    'boss-grumble': (24, 'a big friendly-silly grumpy grey rain cloud whose whole body is one huge round puffy cloud, the face drawn on the cloud itself with huge bushy eyebrows, a wobbly pout and chubby cheeks, two stubby puffy cloud arms, a few raindrops dripping from its bottom'),
    'boss-crow': (25, 'a big clanky navy-blue robot crow with a round chubby body, a pair of jet pack nozzles, big bolted metal wings, a goofy beak and one big glowing cyan eye'),
    'boss-ink': (26, 'a big wobbly black ink blob whose whole body is one round glossy blob of ink, huge googly eyes and a cheeky wide grin on the blob itself, two stubby drippy blob arms, drippy edges and a few ink splats around it'),
    'boss-baron': (27, 'a round jolly baron with a big curly moustache, a feathered hat and a tiny monocle, standing in the basket of a giant patchwork hot-air balloon in red, yellow and teal'),
}
BOSS_POSES = {
    'idle': 'a big grumpy-silly grin, arms up ready to throw something, bouncing a little',
    'hurt': 'squashed flat and wobbly after being hit, spiral dizzy eyes, little stars circling its head',
    'defeated': 'flopped down and deflated, tired droopy eyes, one little arm waving a small white flag',
}
# Poses share a seed so they look alike. Birds get two flaps; everything else flies in one picture (code tilts it).
BIRD_POSES = {'glide': 'gliding with wings spread out flat', 'up': 'flapping with both wings raised high above its back'}

TRAILS = {
    'flowers': 'a small sparkly pink and yellow cartoon flower',
    'cookies': 'a round chocolate chip cookie',
    'donut-crumbs': 'a small bite-sized piece of pink-iced donut with sprinkles',
    'pineapples': 'a small cute pineapple',
    'cheese': 'a small wedge of holey yellow cheese',
    'mouse-tail': 'a short curly pink mouse tail with a little heart at the tip',
    'rainbow-stars': 'a plump rainbow-coloured five-pointed star',
    'candy-canes': 'a small red and white striped candy cane with a tiny green bow',
    'film-strip': 'a short curl of black film strip with three little square frames and white sprocket holes',
    'ink-splats': 'a glossy black ink splat with a few little drips',
    'pow-stars': 'a spiky yellow and red comic burst shape with a bold black outline',
    'pixel-blocks': 'a chunky square pixel block in bright green and yellow',
    'sprinkles': 'a little cluster of rainbow sprinkles on a pink icing dot',
    'star-dust': 'a small golden star with a few tiny sparkles floating around it',
    'jelly-beans': 'a plump shiny jelly bean in bright orange with a white highlight',
    'thunder-bolts': 'a zigzag yellow lightning bolt with a thin orange outline',
}
EXTRAS = {
    'jellyfish': (3, 'a goofy pink jellyfish with a round wobbly bell and curly tentacles, big happy eyes, floating alone'),
    'ghost': (6, 'a silly friendly white sheet ghost with a wobbly tail and a goofy grin, puffing its cheeks to blow'),
    'steam': (None, 'a big fluffy round cloud of white steam rising in swirly curls, soft and puffy'),
    'comet': (10, 'a small round comet with a smiling face and a long glowing orange and teal tail'),
    # Zones and bumps the game drew in code until 11 Nov 2026 (James: paint everything possible).
    'gust': (None, 'a swirling gust of icy wind, three curly pale blue wind streaks blowing to the left with snowflakes tumbling in them'),
    'bubble': (None, 'one big round soap bubble, very pale blue and see-through with a rainbow sheen and a white shine spot'),
    'bump-stars': (None, 'a little ring of five spinning yellow cartoon stars and tiny swirls, the kind seen after a bonk'),
    # The Christmas level's pickup (25 Nov 2026).
    'present': (11, 'a small square wrapped Christmas present box in shiny red paper with a gold ribbon tied in a big bow on top'),
    # World 2 (Toon Studios) and Expansion 2.
    'spring': (12, 'a bouncy coiled metal spring bounce pad on a round flat base, squashed a little, with a small puff of dust'),
    'portal': (13, 'an upright rectangular comic panel frame with a thick black border and a swirling blue and magenta whirl in the middle, little sparkles'),
    'key': (19, 'a chunky golden pixel key with a round head and square teeth, shining'),
    'firefly': (None, 'a friendly firefly with a round glowing yellow tail, little wings and a soft golden glow around it'),
    'storm-cloud': (21, 'a goofy dark purple-grey storm cloud with a smirking face, sharp eyebrows and little lightning zigzags'),
    'brick': (20, 'a single chunky bright red toy brick with round studs on top, a little tilted, glossy'),
    'star-pickup': (22, 'a plump glowing golden five-pointed star with a soft halo and tiny sparkles'),
    'egg-pickup': (23, 'a shiny pastel painted egg with pink and mint zigzag stripes, a gold bow and a white sparkle'),
    'throw-grumble': (24, 'a small round puffy grey storm-cloud puff with a tiny cross face and three raindrops falling from it'),
    'throw-crow': (25, 'a chunky metal gear with bolts and a little cyan glow, spinning'),
    'throw-ink': (26, 'a glossy black ink blob splat with a cheeky face and a few drips'),
    'throw-baron': (27, 'a round striped sandbag tied with a little rope, bulging and heavy'),
}
# Workshop (shared/toonflap/workshop.ts): a hat or a sticker, one small chunky icon in the plain style.
HATS = {
    'party': 'a pointed party hat in pink and yellow stripes with a fluffy pom-pom and little stars',
    'cap': 'a blue baseball cap with a round button on top and a curved peak',
    'bow': 'a big red satin bow with two loops and two ribbon tails',
    'top-hat': 'a tall black top hat with a red ribbon band',
    'crown': 'a golden crown with five points, round red and blue jewels and a little cushion at the base',
    'helmet': 'a shiny round yellow hero helmet shown on its own as a single object, seen from the side, a small red star on the front and a chin strap',
    'wizard': 'a tall pointed purple wizard hat with golden stars and moons and a wide curled brim',
    'santa': 'a red Santa hat with a fluffy white brim and a white pom-pom',
    'bunny-ears': 'a thin curved pastel pink headband arc shown on its own as a single object, with two tall white bunny ears with pink insides standing up from it',
    'beanie': 'a cosy knitted teal winter beanie with a stripy cuff and a big woolly pom-pom',
}
STICKERS = {
    'heart': 'a plump shiny red heart with a white highlight',
    'star': 'a plump golden five-pointed star with a white highlight',
    'bolt': 'a bright yellow lightning bolt with an orange edge',
    'film': 'a small square of film strip with three frames and white sprocket holes, a little star in the middle frame',
    'pow': 'a spiky yellow and red comic explosion burst with a bold outline, blank in the middle',
    'rainbow': 'a bright rainbow arch in red, orange, yellow, green, blue and purple with a puffy white cloud at each end',
    'cloud': 'a dark grey storm cloud with a yellow lightning bolt below it',
    'gear': 'a chunky silver gear with a round hole in the middle',
    'ink': 'a glossy black ink splat with a few drips',
    'balloon': 'a round shiny red balloon with a white highlight and a curly string',
    'medal': 'a round golden medal with a star in the middle, hanging from a red and blue ribbon',
}

SQUARE = (832, 832)
WIDE = (1360, 512)       # 2040 x 768 after the 1.5x pass
STRIP = (1360, 352)      # 2040 x 528
TALL = (448, 1344)       # 672 x 2016

PICTURES: dict[str, tuple[str, tuple[int, int], int | None]] = {}  # name -> (words, size, shared seed)
for n, (back, row, wall) in WORLDS.items():
    PICTURES[f'w{n}-back'] = (SCENE[n] + f'Wide side-scrolling game background, {back}. Calm and low in contrast with gentle colours and '
                              'little detail, so things in front stand out. The scene continues off both sides, wide panorama.' + SCENERY, WIDE, None)
    PICTURES[f'w{n}-mid'] = (PROP[n] + f'{row.capitalize()}, all standing on one flat line along the very bottom edge of a very wide picture, '
                             'evenly spread from the left edge to the right edge, everything above them plain pure white background.' + SCENERY, STRIP, None)
    PICTURES[f'w{n}-wall'] = (PROP[n] + f'{wall.capitalize()}, standing straight upright in the middle of a tall narrow picture, rising from '
                              'the very bottom edge to near the top, a thick solid chunky column filling the middle half of the picture\'s width, the '
                              'same width all the way up, plain pure white background on both sides, a sturdy game obstacle.' + SCENERY, TALL, None)
# Pupils' ideas, 26 Nov 2026: Christmas Coast's background becomes Santa's factory (by the beach, so it still fits the level).
PICTURES['w11-factory-back'] = (SCENE[11] + 'Wide side-scrolling game background, Santa\'s big cheerful toy factory beside a sunny New Zealand '
                                'beach at Christmas in summer: a long low red and white wooden workshop building with candy-striped chimneys '
                                'puffing little round clouds, big round windows glowing warm gold with toy machines, cogs and conveyor belts of '
                                'wrapped presents inside, a gold star on the roof, strings of coloured fairy lights along the eaves, crimson-'
                                'flowering coastal trees, golden sand in front and a turquoise sea far off at the sides, a clear summer sky. Calm '
                                'and low in contrast with gentle colours and little detail, so things in front stand out. No writing or signs. '
                                'The scene continues off both sides, wide panorama.' + SCENERY, WIDE, None)
for f, (lvl, words) in FLYERS.items():
    style = THING[lvl] if lvl else PLAIN
    if lvl is None:
        for pose, how in BIRD_POSES.items():
            PICTURES[f'{f}-{pose}'] = (style + f'{words.capitalize()}, {how}.' + FLYING + KIDS, SQUARE, None)
    else:
        PICTURES[f'{f}-glide'] = (style + words.capitalize() + '.' + FLYING + KIDS, SQUARE, None)
        # 12 Nov 2026 (F.6): the flap picture, so a level flyer no longer just tilts its glide picture.
        PICTURES[f'{f}-up'] = (style + words.capitalize() + ', zooming upward at a steep angle with its front tilted up, a burst of '
                               'little speed lines and puffs below it, full of bounce.' + FLYING + KIDS, SQUARE, None)
for f, (lvl, words) in FLYERS.items():
    PICTURES[f'{f}-dizzy'] = ((THING[lvl] if lvl else PLAIN) + words.capitalize() + ', dizzy after a bump, tumbling and tilted, swirly '
                              'spiral eyes and a wobbly grin, little stars circling its head.' + FLYING + KIDS, SQUARE, None)
PICTURES['fantail-perched'] = (PLAIN + FLYERS['fantail'][1].capitalize() + ', perched happily on a small wooden post, wings folded, tail '
                               'fanned, side view facing right.' + SPRITE + KIDS, SQUARE, None)
PICTURES['fantail-cheer'] = (PLAIN + FLYERS['fantail'][1].capitalize() + ', cheering with both wings thrown up in the air and a big happy '
                             'open-beak smile, little stars around it, facing the viewer.' + SPRITE + KIDS, SQUARE, None)
for t, words in TRAILS.items():
    PICTURES[f'trail-{t}'] = (PLAIN + words.capitalize() + ', a single small simple icon, chunky and bright.' + SPRITE, SQUARE, None)
PICTURES['potion'] = (PLAIN + 'A round glass cartoon potion bottle with a cork, full of glowing magenta and gold liquid, little sparkles '
                      'and a soft glow, a single icon.' + SPRITE, SQUARE, None)
for e, (lvl, words) in EXTRAS.items():
    PICTURES[f'extra-{e}'] = ((THING[lvl] if lvl else PLAIN) + words.capitalize() + '.' + SPRITE + KIDS, SQUARE, None)
for b, (n, words) in BOSSES.items():
    for pose, how in BOSS_POSES.items():
        # Same seed across a boss's three poses (seed_for), and the boss faces left, towards the player who flies right.
        PICTURES[f'{b}-{pose}'] = (THING[n] + f'{words.capitalize()}, {how}. A big friendly silly villain for young children, cheerful and not scary. '
                                   'Side view, the whole body turned to face left.' + SPRITE + KIDS, SQUARE, None)
for h, words in HATS.items():
    PICTURES[f'hat-{h}'] = (PLAIN + words.capitalize() + ', a single small chunky icon.' + SPRITE, SQUARE, None)
for k, words in STICKERS.items():
    PICTURES[f'sticker-{k}'] = (PLAIN + words.capitalize() + ', a single small chunky icon.' + SPRITE, SQUARE, None)
PICTURES['ui-perch'] = (PLAIN + 'A short wooden post with a little red and yellow triangle flag on top, a checkpoint marker.' + SPRITE, SQUARE, None)
PICTURES['ui-nest'] = (PLAIN + 'A round cosy bird nest of woven twigs and soft feathers, seen from the side, a finish line goal.' + SPRITE, SQUARE, None)
PICTURES['ui-badge'] = (PLAIN + 'A blank round bright yellow badge coin with a thick orange rim and nothing written on it.' + SPRITE, SQUARE, None)
PICTURES['ui-sign'] = (PLAIN + 'A blank round white wooden sign with a thick friendly border and nothing written on it.' + SPRITE, SQUARE, None)
PICTURES['map'] = (PLAIN + 'A wide cartoon adventure map seen from above, a winding dotted trail passing through ten little worlds in a '
                   'row, each in its own colours: a sunny backyard, a red desert canyon, a bright undersea reef, a giant kitchen, a '
                   'cheerful town, a spooky purple manor, snowy paper mountains, a volcano island, a neon night city and outer space '
                   'with ringed planets.' + KIDS, (1072, 672), None)
PICTURES['hangar'] = (PLAIN + 'A big friendly cartoon aircraft hangar inside, seen from the front, three rows of four empty glowing bays '
                      'with soft spotlights, bunting, tool racks and a big open door to a blue sky, the bays empty and ready.' + KIDS, (1072, 672), None)
PICTURES['card'] = (PLAIN + 'Wide game card scene, 16:9: a cute round grey-brown cartoon fantail bird with a cream belly and a big spread fan '
                    'tail flying joyfully through a gap between two tall chunky walls in the middle of the picture, wings raised. Behind '
                    'it four cartoon worlds blend into each other from left to right: a sunny garden with giant sunflowers, a bright '
                    'undersea reef with bubbles, a red desert canyon with rock towers and a starry sky with a ringed planet. Calm open '
                    'soft sky across the top, the bird in the centre, bright, flat and clean, joyful.' + KIDS, (1216, 688), None)


def seed_for(name: str, n: int) -> int:
    # Poses of one flyer share a seed (the part before the pose), so they look alike.
    base = name.rsplit('-', 1)[0] if name.endswith(('-glide', '-up', '-perched', '-cheer', '-dizzy', '-idle', '-hurt', '-defeated')) else name
    return (sum(map(ord, base)) * 7919 + n * 104729) % 2**32


def graph(text: str, seed: int, width: int, height: int) -> dict:
    sample = lambda latent, denoise: {'class_type': 'KSampler', 'inputs': {
        'model': ['4', 0], 'positive': ['5', 0], 'negative': ['6', 0], 'latent_image': latent, 'seed': seed, 'steps': 8, 'cfg': 1.0,
        'sampler_name': 'res_multistep', 'scheduler': 'simple', 'denoise': denoise}}
    return {
        '1': {'class_type': 'UNETLoader', 'inputs': {'unet_name': 'z_image_turbo_int8_convrot.safetensors', 'weight_dtype': 'default'}},
        '2': {'class_type': 'CLIPLoader', 'inputs': {'clip_name': 'qwen_3_4b_fp8_mixed.safetensors', 'type': 'lumina2', 'device': 'default'}},
        '3': {'class_type': 'VAELoader', 'inputs': {'vae_name': 'ae.safetensors'}},
        '4': {'class_type': 'ModelSamplingAuraFlow', 'inputs': {'model': ['1', 0], 'shift': 3.0}},
        '5': {'class_type': 'CLIPTextEncode', 'inputs': {'clip': ['2', 0], 'text': text}},
        '6': {'class_type': 'ConditioningZeroOut', 'inputs': {'conditioning': ['5', 0]}},
        '7': {'class_type': 'EmptySD3LatentImage', 'inputs': {'width': width, 'height': height, 'batch_size': 1}},
        '8': sample(['7', 0], 1.0),
        '9': {'class_type': 'VAEDecode', 'inputs': {'samples': ['8', 0], 'vae': ['3', 0]}},
        '11': {'class_type': 'ImageScaleBy', 'inputs': {'image': ['9', 0], 'upscale_method': 'lanczos', 'scale_by': 1.5}},
        '12': {'class_type': 'VAEEncode', 'inputs': {'pixels': ['11', 0], 'vae': ['3', 0]}},
        '13': sample(['12', 0], 0.4),
        '14': {'class_type': 'VAEDecode', 'inputs': {'samples': ['13', 0], 'vae': ['3', 0]}},
        '10': {'class_type': 'SaveImage', 'inputs': {'images': ['14', 0], 'filename_prefix': 'toonflap/img'}},
    }


def call(path: str, body: dict | None = None) -> dict:
    req = urllib.request.Request(COMFY + path, data=json.dumps(body).encode() if body else None, headers={'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read())


def paint(out: Path, wanted: list[str], tries: int, first: int):
    out.mkdir(parents=True, exist_ok=True)
    names = [p for p in PICTURES if not wanted or any(p == w or p.startswith(w) for w in wanted)]
    for name in names:
        words, size, _ = PICTURES[name]
        for n in range(first, first + tries):
            dest = out / f'{name}-{n}.png'
            if dest.exists():
                continue
            job = call('/prompt', {'prompt': graph(words, seed_for(name, n), *size)})['prompt_id']
            for _ in range(300):
                time.sleep(2)
                done = call(f'/history/{job}').get(job)
                if done:
                    break
            else:
                sys.exit(f'{dest.name}: ComfyUI took too long')
            img = next(i for o in done['outputs'].values() for i in o.get('images', []))
            q = urllib.parse.urlencode({'filename': img['filename'], 'subfolder': img['subfolder'], 'type': img['type']})
            with urllib.request.urlopen(f'{COMFY}/view?{q}', timeout=60) as r:
                dest.write_bytes(r.read())
            print(f'  {dest.name}', flush=True)


# ---- Tidying: the chosen try of each picture -> src/games/toonflap/art/... (layout agreed with the build, 11 Nov 2026) ----

ROOT = Path(__file__).resolve().parent.parent
ART = ROOT / 'src' / 'games' / 'toonflap' / 'art'
INBOX = Path(os.environ.get('TOONFLAP_INBOX', Path.home() / 'dragon-art-inbox' / 'toonflap-art'))


# The Christmas pictures (stop-motion look) were painted on a grey backdrop: cut those with rembg alone.
PLAIN_CUT = {'w11-wall', 'extra-present'}


def tidy(force: bool):
    import numpy as np
    from PIL import Image
    from rembg import new_session, remove
    session = new_session('isnet-general-use')
    picks = json.loads((ROOT / 'docs' / 'toonflap-art' / 'picks.json').read_text())

    def save(img, out: Path, quality=80):
        out.parent.mkdir(parents=True, exist_ok=True)
        img.save(out, 'WEBP', quality=quality, method=6)
        print(f'  {out.relative_to(ROOT)}  {img.width}x{img.height}  {out.stat().st_size // 1024} KB', flush=True)

    def cut(img, plain=False):
        if plain:  # rembg alone, cropped: for pictures on a grey studio backdrop, which the rule below would keep
            c = remove(img.convert('RGB'), session=session, post_process_mask=True)
            ys, xs = np.where(np.asarray(c)[..., 3] > 40)
            return c.crop((max(0, xs.min() - 4), max(0, ys.min() - 4), min(c.width, xs.max() + 5), min(c.height, ys.max() + 5)))
        # rembg alone drops white parts of a sprite (a white cloud, ghost or wing). So also keep everything that the
        # plain light background can't reach from the picture's edge: white shapes inside a dark outline stay.
        from scipy import ndimage
        rgb = img.convert('RGB')
        c = remove(rgb, session=session, alpha_matting=True)
        px = np.asarray(rgb).astype(np.int16)
        light = (px.min(axis=2) > 225) & (px.max(axis=2) - px.min(axis=2) < 24)
        labels, _ = ndimage.label(light)
        edge = np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
        inside = ~np.isin(labels, edge[edge > 0])
        inside = ndimage.binary_opening(inside, iterations=2)
        keep = ndimage.gaussian_filter(inside.astype(np.float32), 0.8) * 255
        rgba = np.asarray(c).copy()
        rgba[..., :3] = np.asarray(rgb)
        rgba[..., 3] = np.maximum(rgba[..., 3], keep.astype(np.uint8))
        c = Image.fromarray(rgba, 'RGBA')
        a = rgba[..., 3] > 40
        ys, xs = np.where(a)
        return c.crop((max(0, xs.min() - 4), max(0, ys.min() - 4), min(c.width, xs.max() + 5), min(c.height, ys.max() + 5)))

    def square(img, size: int, fill=0.94):
        # Fit inside a square with the body centred (all flyers share one square hit box).
        img = img.copy()
        img.thumbnail((round(size * fill), round(size * fill)), Image.LANCZOS)
        sq = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        sq.paste(img, ((size - img.width) // 2, (size - img.height) // 2), img)
        return sq

    def loop_x(a, k):
        # Cross-fade the right end into the left so the picture repeats left to right.
        fade = np.linspace(0, 1, k)[None, :, None]
        out = a[:, :a.shape[1] - k].copy()
        out[:, :k] = a[:, -k:] * (1 - fade) + a[:, :k] * fade
        return out

    for name, t in picks.items():
        src = INBOX / f'{name}-{t}.png'
        if not src.exists():  # only the pictures painted this time are in the inbox
            continue
        img = Image.open(src)
        if name.endswith('-back'):
            out = ART / 'worlds' / name[1:].split('-')[0] / 'back.webp'
            if out.exists() and not force:
                continue
            a = loop_x(np.asarray(img.convert('RGB'), dtype=np.float32), img.width // 12)
            save(Image.fromarray(a.round().astype(np.uint8)).resize((2048, 768), Image.LANCZOS), out, 74)
        elif name.endswith('-mid'):
            out = ART / 'worlds' / name[1:].split('-')[0] / 'mid.webp'
            if out.exists() and not force:
                continue
            c = remove(img.convert('RGB'), session=session, alpha_matting=True)
            a = loop_x(np.asarray(c, dtype=np.float32), c.width // 12)
            ys = np.where(a[..., 3].max(axis=1) > 40)[0]
            a = a[max(0, ys.min() - 4):]
            strip = Image.fromarray(a.round().astype(np.uint8), 'RGBA')
            save(strip.resize((2048, round(strip.height * 2048 / strip.width)), Image.LANCZOS), out, 74)
        elif name.endswith('-wall'):
            folder = ART / 'worlds' / name[1:].split('-')[0]
            if (folder / 'wall-bottom.webp').exists() and not force:
                continue
            c = cut(img, name in PLAIN_CUT)
            # Centre the post (measured low down, below any hook or bow) so the picture lines up with the wall's hit box.
            alpha = np.asarray(c)[int(c.height * 0.6):, :, 3] > 128
            cols = np.where(alpha.mean(axis=0) > 0.5)[0]
            if len(cols):
                mid = (cols.min() + cols.max()) / 2
                half = int(max(mid, c.width - mid)) + 1
                wide = Image.new('RGBA', (half * 2, c.height), (0, 0, 0, 0))
                wide.paste(c, (half - int(round(mid)), 0))
                c = wide
            c = c.resize((256, round(c.height * 256 / c.width)), Image.LANCZOS)
            # The end piece is the top 512 px (cap pointing up); the stretchy middle is a looped slice from below it.
            end = c.crop((0, 0, 256, min(512, c.height)))
            save(end, folder / 'wall-bottom.webp', 82)
            save(end.transpose(Image.FLIP_TOP_BOTTOM), folder / 'wall-top.webp', 82)
            body = np.asarray(c.crop((0, c.height - 600, 256, c.height - 40)), dtype=np.float32)
            k = 48
            fade = np.linspace(0, 1, k)[:, None, None]
            m = body[:body.shape[0] - k].copy()
            m[:k] = body[-k:] * (1 - fade) + body[:k] * fade
            save(Image.fromarray(m[:512].round().astype(np.uint8), 'RGBA'), folder / 'wall-middle.webp', 82)
        else:
            kind, size, quality = 'flyers', 256, 82
            if name.startswith('trail-'):
                kind, size, name = 'trails', 64, name[6:]
            elif name.startswith('boss-'):
                kind = 'bosses'  # bosses/boss-grumble-idle.webp: the name stays whole
            elif name.startswith('hat-'):
                kind, size = 'hats', 128
            elif name.startswith('sticker-'):
                kind, size = 'stickers', 128
            elif name.startswith('extra-'):
                kind, name = 'extras', name[6:]
            elif name.startswith('ui-'):
                kind, name = 'ui', name[3:]
            elif name == 'potion':
                kind, size = '', 128
            elif name in ('map', 'hangar', 'card'):
                out = ART / f'{name}.webp'
                if not out.exists() or force:
                    full = img.convert('RGB')
                    full.thumbnail((1600, 1600), Image.LANCZOS)
                    save(full, out, 74)
                    if name == 'card':
                        small = full.copy()
                        small.thumbnail((800, 800), Image.LANCZOS)
                        save(small, ART / 'card-small.webp', 72)
                continue
            out = (ART / kind if kind else ART) / f'{name}.webp'
            if out.exists() and not force:
                continue
            save(square(cut(img, f'extra-{name}' in PLAIN_CUT), size), out, quality)


if __name__ == '__main__':
    args = sys.argv[1:]
    if args[:1] == ['tidy']:
        tidy('--force' in args)
        sys.exit()
    if len(args) < 2 or args[0] != 'paint':
        sys.exit(__doc__)
    opts = {'--tries': 2, '--first': 1}
    for o in opts:
        if o in args:
            i = args.index(o)
            opts[o] = int(args[i + 1])
            del args[i:i + 2]
    paint(Path(args[1]), args[2:], opts['--tries'], opts['--first'])
