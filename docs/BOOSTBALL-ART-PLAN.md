# Boost Ball: art plan

The 3D stadium, pitch, ball, cars, sky and trees are KICKOFF's (public/boostball, credits in public/boostball/CREDITS.md); they
are not repainted. Some textures were shrunk to stay under 400 KB (trees.webp 896 x 1680, sky.jpg quality 72, grass at 80).

Painted on JamesGaming (one try each, 18 Dec 2026 NZ):

| Picture | Config | Where |
|---|---|---|
| Home card | docs/boostball-art/config.json (`home-boostball`) | src/assets/home/boostball(.webp, -small.webp) |
| Champions Cup, Golden Boot trophies (bronze, silver, gold) | docs/boostball-trophies-art/config.json | src/avatar/art/trophies |
| Daily Kickoff, Boost Week quest banners | docs/quests-art/config.json | src/quests/art |

Garage car pictures (public/boostball/garage/<id>.webp) are drawn from the four .glb cars with three.js, not painted.

Prompt lesson: "cartoon racing car" paints Pixar-style cars with faces. Say "toy rally buggy seen from behind, vehicle only,
not a character, no face, no eyes".
