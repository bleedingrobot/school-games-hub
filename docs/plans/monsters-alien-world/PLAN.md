# Maths Monsters: the alien world (Planet Numora)

*Plan, 17 Dec 2026 NZ. James asked (17 Dec, project thread "Build Maths Monsters alien world") for a whole new world:
once the current world is finished, kids travel to an alien planet where every monster is an alien type. Ideas page
https://claude.ai/artifact/3rsrBWCTUHaQKFB5kVsMfc: James voted **Yes to all 41 ideas**. Build every stage through to
live without stopping (standing rule, 23 Nov). Kept separate from the Star Trader alien invasion: these aliens are
friendly monsters to catch and help. No invasion.*

**Status:** AW.1-AW.9 LIVE (#1322, #1324, #1327, #1329, #1330, #1332, #1333, #1334, #1337). AW.10 in PR: migration `20261217124659_monsters_alien_rewards.sql`: `monster_alien_counts(world)` read from the saved world (no new count columns) and added to `monster_quest_counts`; 12 achievements (`mm-lift-off` … `mm-star-keeper`, sorts 14-25); trophies `mm-space`, `mm-stars`, `mm-aliens` (picture), `mm-two-worlds` plus the special title `space-ranger` and `monster_saves.landed_at`, all from the BEFORE trigger `monster_alien_rewards`; `monster_alien_board(scope, which)` (Leaderboard → Maths Monsters → Most aliens / First to land, with the who-filter); `teacher_monster_aliens(class)` table and the `app_settings.monsters_alien` switch (`teacher_set_monsters_alien`) on the Monsters teacher settings (off = the rocket stays on Earth; client-side only); space suit look (`SPACE_SUIT_LOOK`, all six Star badges, save-checked). Trophy art is not mapped in `src/avatar/paintedArt.ts` yet (AW.11). Next: AW.11.

Rules today: [MONSTER-PLAN.md](../../MONSTER-PLAN.md), [MONSTERS-QUESTS-PLAN.md](../../MONSTERS-QUESTS-PLAN.md).
Code: `shared/monsters/` (rules, save check), `src/games/monsters/` (screens), `scripts/monster-maps/` (maps),
`supabase/functions/monster/` (server). Map text lives in BOTH `shared/monsters/maps/*.json` and
`scripts/monster-maps/*.mjs`: make maps with the scripts, never hand-edit the JSON.

## 1. What a pupil sees

1. **From day one** a locked rocket pad stands in Harbour Town. Tapping it shows the **World complete** ticket:
   6 Tower badges, 3 sleeping giants woken, the Teacher's big question. The map menu has the same checklist.
2. **The world is complete** when all three are done (`badges.length === 6`, `woke:snorumble/drowsea/yawnberg`,
   `quest-done:finale`). That save sets flag `world-done`. A falling star lands on Shell Beach: a crackling alien egg
   and a message from Planet Numora ("our two moons have lost their light").
3. **Build the rocket** quest: six parts from six old friends (Hermit's fuel seeds, Hine's shell hatch, Old Kui's
   engine, Ranger Fern's cold tank, Glow Gran's glow lights, Captain Tui's steering wheel). Each asks one short
   maths puzzle from the pupil's ladder.
4. **Blast-off**: painted launch scene, Bella counts down 10 to 1, short flight past the moon, land in **Crater
   Landing**. Every Earth monster wears a bubble helmet on the planet.
5. The pad works both ways from then on. Team, bag and box travel with you; Earth stays as it is.
6. On Numora: six regions, each with a **Star Dome** (an alien Topic Tower) and a Dome Leader who gives a Star badge.
   Wild monsters are all aliens. Earth monsters still work (normal strength against aliens, extra against their
   buddy type). Zib, a cheeky alien kid, battles you three times and becomes your friend.
7. Six Star badges open the **Star Keeper**'s door on the Dark Side. Beat it and the moons light up again (the
   ending), and it can be caught once.

## 2. The planet

| Area | Map id | Region | Type | Wild levels | Key / gate |
|---|---|---|---|---|---|
| 7 (town) | `crater-landing` | Crater Landing: healing pod, alien market, rocket pad, Zib | – | – | `world-done` + rocket built |
| 8 | `wobble-swamp` | Wobble Swamp: jelly pools that bounce you | Goo | 46-50 | – |
| 9 | `crystal-canyons` | Crystal Canyons: ringing glass rocks | Crystal | 50-54 | Star badge 1 |
| 10 | `floating-rocks` | Floating Rocks: sky islands, low gravity | Gravity | 54-58 | Star badge 2 + **Moon boots** |
| 11 | `glowshroom-forest` | Glowshroom Forest: giant glowing mushrooms | Spore | 58-62 | Star badge 3 |
| 12 | `plasma-falls` | Plasma Falls: pink light waterfalls | Plasma | 62-66 | Star badge 4 |
| 13 | `dark-side` | The Dark Side: never sees the sun | Void | 66-70 | Star badge 5 + **Star lantern** |

Each region: ~25 x 20 like the Earth areas, a Star Dome (hall + top), a nurse pod, 2-3 trainers, 2 chests, a puzzle
spot, a hatching spot, a welcome sign with hints. Star Domes give badges `goo, crystal, gravity, spore, plasma, void`.
Area numbers 8-13 carry on `AREA_LEVELS`, `BAND_TABLE` and weather; `maxAreaFor` gets a second ladder for the
planet (`STAR_BADGE_ORDER`), and every planet map needs `landed`.

## 3. Alien types (ideas 14-18)

- **Six alien types**: `goo, crystal, gravity, spore, plasma, void`. Their own wheel: Goo > Plasma > Crystal >
  Gravity > Spore > Void > Goo (×1.5 strong, ×0.75 weak, like Earth).
- **Earth meets alien**: Earth vs alien is ×1, except each Earth type is ×1.5 against one *buddy* alien type
  (Leaf→Spore, Water→Plasma, Fire→Crystal, Ice→Goo, Spark→Void, Stone→Gravity). Alien attacks on Earth monsters are
  ×1. The type wheel by the map menu shows two rings on the planet.
- **Alien Monster Book**: 18 alien families × 3 forms (54), 6 rare alien families × 2 (12), 3 space giants × 2 (6),
  the Star Keeper (ultra, two types). 73 new entries in a second tab of the book; the Earth tab is unchanged.
- **Properly weird designs**: floating eyeballs, jelly cubes, crystal snails, tentacle kites, a cloud with teeth.
  Silly alien names (Blorbit, Zingle, Squonk...). Names in `monsterBook.ts` `ALIEN_FAMILIES`, for James to see in the PR.
- **Glitch shinies**: an alien shiny (same 1 in 64 roll, same `shiny` flag) is drawn flickering with a pixel trail,
  and has its own fanfare (`RareArrival` "glitch").

## 4. Growing (ideas 19-21, 35)

- **Cosmic forms**: a fully grown Earth monster (final form) that reaches **level 55** while the pupil has landed
  grows once more: same species id with `cosmic: true` on the monster (no new species ids, so saves stay simple),
  stats ×1.15, starry glowing look, one new big attack "Cosmic <type big attack>". The save check allows `cosmic`
  only on final forms at level ≥ 55 and only once `landed`.
- **Level cap 70** once landed (50 before). `BattleSetup.cap` carries it; the save check works it out from the last
  good save, so it cannot be faked.
- **Space helmets**: Earth monsters on planet maps are drawn with a bubble helmet (screens only).
- **Stretch questions**: on planet maps the power-up question comes from the pupil's *next* ladder rung
  (`makeFocusPack` stretch mode), right = ×1.4 (quick ×1.6) instead of ×1.25/×1.4. Catch questions stay normal.
  The server marks it the same way (`solveClaim`).

## 5. Bosses and people (ideas 22-26)

- **Six Star Domes**: hall trainers + Dome Leader per region (`dome-N-hall`, `dome-N-top`), levels 50 to 72.
- **Three sleeping space giants**: Gloopzilla (goo, Wobble Swamp, opens `jelly-caves`), Prismaw (crystal, Crystal
  Canyons, opens `mirror-maze`), Snoozar (void, Dark Side, opens `moon-crater`). Woken with alien made items:
  Jelly drum, Crystal chime, Moon horn. Each opens a small bonus area with rare aliens and an egg nest.
- **Zib**: alien kid in Crater Landing. Battles at Floating Rocks (after badge 2), Plasma Falls (after badge 4) and
  before the Star Keeper. Team grows each time. Ends as a friend who trades eggs.
- **The Star Keeper**: final battle behind a door that opens with six Star badges. Ultra rare (crystal + void), one
  per player, can be caught. Win or catch sets `moons-lit`: the ending scene, the planet's sky changes.
- **Comet visitor of the day**: one alien rides in on a comet to a region each NZ day (from the date only, like
  weather). Battle it once a day for a bonus of Star bits; it counts toward the comet achievement.

## 6. Items, money and eggs (ideas 27-30)

- **Star bits**: one new currency (`bits.star`), dropped by alien wins (wild 1-2, trainers 4, comet 10). Earth bits
  are unchanged.
- **Alien market** (Crater Landing): Star nets, Moon berries (heal 60), a meteor egg a week, space suit look.
- **Star nets**: catch tool, ×2 on aliens, ×1 on Earth monsters.
- **Moon boots** (Floating Rocks quest) and **Star lantern** (Glowshroom quest) are key items (flags), not in the bag.
- **Meteor eggs**: six kinds (one per alien type), found in nests and at the market, hatch by days of play like
  Earth eggs; rare chance of a glitch shiny.

## 7. Puzzles (ideas 31-32)

- **Alien number door** (Crater Landing, needed before Floating Rocks): alien symbols for 0-9; the door shows a few
  alien numbers beside ours, the pupil works out the symbols, then reads a 3-digit alien number. New symbols each try
  (seeded), place-value detective work.
- **Six alien puzzle spots**, one per region, same pattern as the Earth puzzles (`quests/puzzles.ts`, `PuzzlePage`):
  jelly bounce order (Wobble Swamp), mirror beams (Crystal Canyons), gravity flip slide (Floating Rocks), spore
  count (Glowshroom), star-join shape (Plasma Falls), moon phase pattern (Dark Side). Each gives Star bits + a chest.

## 8. Story and weather (ideas 33-34)

- The two moons lost their light; each Star Dome keeps one piece of moonlight; signs and people tell it bit by bit.
- **Space weather** on planet maps: meteor shower (more rares), double-moon night (rares ×2), star storm (Plasma
  and Void ×2), calm. From the NZ date like Earth weather.

## 9. Rewards (ideas 36-39) and teachers (41)

Achievements (game `monsters`, from new counts on `monster_saves`):

| Id | Name | Needs |
|---|---|---|
| `mm-lift-off` | Lift-off: land on Planet Numora | landed |
| `mm-first-contact` | First contact: catch an alien | 1 alien owned |
| `mm-star-badge` | Star trainer: win a Star badge | 1 star badge |
| `mm-three-stars` | Halfway to the moons: 3 Star badges | 3 |
| `mm-six-stars` | Star Champion: all 6 Star badges | 6 |
| `mm-space-giant` | Space wake-up: wake a space giant | 1 |
| `mm-glitch` | Glitch hunter: own a glitch shiny | 1 |
| `mm-cosmic` | Cosmic: grow a Cosmic form | 1 |
| `mm-alien-25` | Alien spotter: 25 aliens in the book | 25 |
| `mm-alien-all` | Alien Collector: every alien in the book | 73 |
| `mm-comet` | Comet chaser: beat 10 comet visitors | 10 |
| `mm-star-keeper` | Moon bringer: beat or catch the Star Keeper | 1 |

Trophies (painted): **Space Explorer** (land), **Star Champion** (6 Star badges), **Alien Collector** (all aliens),
**Two-World Champion** (Earth world complete + Star Keeper). Hero title **Space Ranger** (Star Keeper) and a space
suit player look (6 Star badges). **Alien board**: "Most aliens caught" + "First to land" on the Monsters page,
with year and class filters. **Teacher**: Students tab shows Earth done / landed / Star badges; a teacher switch
"Alien world" (on by default) can hold a class back.

## 10. Art and music (idea 40)

All painted on JamesGaming (Remote Control, local ComfyUI, one try each then repaint weak ones; rules in
memory `art-fetching`): 73 alien monsters + shinies' glitch look is code; 18 cosmic overlays are code (glow/stars);
7 planet maps + 6 dome rooms + 3 bonus areas (`scripts/monsters-map-paint.py`), rocket pad, launch scene, ending
scene, Zib, Star Keeper, 4 trophies, market. Music: ACE-Step tracks for the planet, Star Domes, Star Keeper battle
(check with silencedetect, memory `game-music-quality`). Stand-ins until painted; nothing waits for art.

## 11. Stages (one PR each, each to live)

| Stage | What | Status |
|---|---|---|
| AW.0 | This plan | LIVE (#1321) |
| AW.1 | Alien types, two-ring wheel, buddy rule; alien book data (73) + book tab; level cap by world; glitch shiny look; stand-in alien art; save check | LIVE (#1322) |
| AW.2 | World complete checklist + rocket pad teaser; falling star; Build the rocket quest; blast-off scene; Crater Landing; two-way travel; helmets; `landed`; Lift-off achievement | LIVE (#1324) |
| AW.3 | Wobble Swamp, Crystal Canyons, Floating Rocks + Domes 1-3, Moon boots, Zib battle 1, alien number door | LIVE (#1327) |
| AW.4 | Glowshroom Forest, Plasma Falls, Dark Side + Domes 4-6, Star lantern, Zib battle 2 | LIVE (#1329) |
| AW.5 | Space giants + bonus areas; Star Keeper + Zib finale + ending (`moons-lit`) | LIVE (#1332) |
| AW.6 | Star bits, alien market, Star nets, Moon berries, meteor eggs | LIVE (#1330) |
| AW.7 | Comet visitor of the day + space weather | LIVE (#1333) |
| AW.8 | Six alien puzzle spots | LIVE (#1334) |
| AW.9 | Cosmic forms + stretch questions | LIVE (#1337) |
| AW.10 | Achievements, trophies, Space Ranger title + suit look, alien board, teacher view + switch | PR |
| AW.11 | Paint all art + music via Remote Control; swap stand-ins | |

Every stage: save check + tests for what it adds (Monsters test budget is full: extend existing tests rather than add
files), `npm run typecheck`, `test:changed`, `build`, update from main before merging (shared `shared/monsters` code),
check "Test and publish" goes green, then the Status line, memory `monsters-alien-world` and the Prompts board.
