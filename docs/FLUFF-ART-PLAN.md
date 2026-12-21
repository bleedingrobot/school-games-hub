# Fists of Fluff art plan (docs/FLUFF-PLAN.md)

Everything you see is painted for the hub, replacing the original's pictures (a crime story with a cigar-smoking bear). Until a painting exists the game draws a simple stand-in in code.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Heroes | `docs/fluff-art/config.json` (`bear-*`, `fox-*`, `panda-*`, `dino-*`) | 4 heroes, 8 poses each; every pose starts from the original game's MIT pose picture (`docs/fluff-art/init/`, img2img), all shrunk by the same amount (`scale`) so poses match | `public/fluff/art/heroes/` |
| Grumpy toys and bosses | same (`rat` … `cotton`, `-strike`) | 9 toys and 6 bosses, 2 poses each | `public/fluff/art/foes/` |
| Things, lost toys, places | same (`box-*`, `pal-*`, `bg-*`) | 12 things, 36 lost toys, 6 districts | `public/fluff/art/` |
| Home card | same (`home-fluff`) | Bear leaping down a toy street with friends | `src/assets/home/fluff*.webp` |
| Quests | `docs/quests-art/config.json` (`quest-fluff-*`) | Rescue Day, Rescue Week | `src/quests/art/` |
| Trophy | `docs/fluff-trophies-art/config.json` | Golden Button Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Music | `public/fluff/music/MAKING.json` | an adventure loop and a boss loop (ACE-Step on JamesGaming) | `public/fluff/music/` |

One try each, repaint only weak ones (James, 14 Dec 2026).

The town background is painted at dusk; its two webp files were then lightened (gamma 0.72) so the toys stand out. Pose dummies for the hero punch, kick, grab and hurt poses and the clean-floor starting pictures are on JamesGaming in `Games Hub/fluff-init`; repainting those from this config alone gives a weaker pose.
