# Tiny Town plan (id `tinytown`)

**Status (18 Dec 2026 NZ):** LIVE and on for pupils (PR #1370 build + paintings, then the switch-on PR). Teachers switch it on per class.

James asked for a game from [littlecity.io](https://github.com/yaoderek/littlecity.io) (MIT, Derek Yao and contributors) and
picked the name Tiny Town. The town builder itself is Little City, copied into `vendor/littlecity/` (changes listed in its
README). Credit is on the How to play sheet (`CREDIT` in src/games/tinytown/words.ts).

## How the maths gets in
- **Bricks.** Every building piece (block, floor, wall/edge) costs one brick. Trees and shaping the land are free; taking a piece
  away gives its brick back. Everyone starts with 40 (`START_BRICKS`).
- **Brick carts.** "Get bricks" opens a cart of 5 questions from the pupil's own focus (way A, shared QuestionModal; never read
  aloud). 5 bricks per right answer, +5 for a perfect cart. Maths switched off: a cart simply gives 25. 8 carts a day (James, 18 Dec 2026 NZ; was 6)
  (Unlimited today lifts it; Double turns doubles it).
- **Server checks.** The `tinytown` function makes and marks every question, and on each save decodes the town code and counts
  its bricks (`shared/tinytown/bricks.ts`); a town using more than earned is refused. In the browser the same count guards every
  edit (`GameStart.guard` in vendor app/game.ts), and Pip says "You need more bricks!".
- **Points:** 3 a finished cart + 2 if perfect, first 5 carts a day, inside the daily cap.

## Parts
1. Vendor Little City (no analytics, shared AudioContext, no share/forum/tip links, no auto-grown towns, no nuke).
2. Server: shared/tinytown/{config,bricks,progress,server,memoryServices}.ts, supabase/functions/tinytown, migration
   `20261218042235_tinytown.sql` (saves, carts, settings + teacher switch, counts, 8 achievements, Tiny Town Trophy at 500
   pieces, class quests `tinytown-daily` 1 cart on 5 of 7 days and `tinytown-total` 8 carts a week, century list, Unlimited).
3. Screens: TinyTownGame.tsx (full window, HUD under Little City's corners, Pip the pūkeko's tips, carts, welcome, How to play).
4. Teacher: Games table switch, maths switch drawer, Progress column (pieces in biggest town), summary line.
5. Voice: Bella clips in public/voice/tinytown (20 lines). Preview: `PREVIEW=tinytown npx vite --config vite.game-preview.config.ts`.
6. Art (docs/TINYTOWN-ART-PLAN.md): home card, Pip, trophy (3 metals), 2 quest paintings.
7. Five maps (James, 17 Dec 2026 NZ; shared/tinytown/maps.ts, migration `20261218095216_tinytown_maps.sql`): Home Island,
   Rolling Hills (hills), River Valley (valley), Island Chain (islands), Big Mountain (mountain), each a fresh Little City island
   of that kind. Map N+1 opens when map N holds 30 / 50 / 80 / 120 pieces and stays open (progress.maps). Bricks are shared:
   the server counts every map against bricks earned. Map 1 stays in tinytown_saves.town; maps 2-5 in tinytown_towns. Maps
   sheet (🗺️ Maps; the map you are on has Start over: type yes, fresh island of the same kind, every brick back, maps/awards kept), Pip's "You opened ..." line, achievements Explorer (2) / Voyager (4) / Five Towns (5), Five Towns Trophy.

## Later ideas (not built)
Class town gallery (visit classmates' towns read-only), seasonal pieces, a "special building" achievement per Little City combo.
