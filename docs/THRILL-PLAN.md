# Thrill Park plan (id `thrill`)

**Status (20 Dec 2026 NZ):** LIVE and on for pupils (build PR #1469, then the switch-on PR). Teachers switch it on per class. Art not painted yet.

James picked the name Thrill Park for a game from [OpenCoaster](https://github.com/tilework-tech/opencoaster) (MIT, Tilework).
Pick for fun only (James, 20 Dec 2026): the maths is the pupil's own ladder added on top, never built into the park.

## How the maths gets in
- **Park grants.** The top bar's "Park grant" opens 5 questions from the pupil's ladder (way A, shared QuestionModal, made and
  marked by the `thrill` function). $1,500 per right answer, +$2,500 for all five; maths off gives $7,500. 6 a day (Unlimited
  today lifts it; Double turns doubles it). The money goes in with OpenCoaster's own addCash command, then the park is saved.
- **Points:** 3 a grant + 2 if perfect, first 5 grants a day.
- A grant left open (tab closed) is paid at the next load (`owed`).

## Parts
1. Vendor: vendor/opencoaster (pinned commit, hub.patch, build.sh). The patch: no analytics or PWA, no cheats, multiplayer or
   custom scenarios, a hub save menu and title screen, `window.__oc` for the hub. build.sh halves the sprites to 1x, packs 1024 px
   pages and makes WebP under 390 KB, then builds into public/thrill (about 86 MB; GitHub Pages caps the site at 1 GB).
2. Server: shared/thrill/{config,park,progress,server,memoryServices}.ts, supabase/functions/thrill, migration
   `20261220164739_thrill.sql`. The save is the OpenCoaster file, gzipped, base64 (about 140 KB). The server reads only its JSON
   header for rides, guests, rating and scenario won.
3. Screens: ThrillGame.tsx (full window, slim top bar over a same-origin iframe of public/thrill/index.html?hub=1, Kiri the kea's
   tips, grants, welcome, How to play). Autosave every 3 minutes and when the tab hides.
4. Achievements (8): Opening Day, Fun Fair, Theme Park Tycoon, Big Crowd, Packed Park, Park Champion, Grant Winner, Top Marks.
   Trophy: Golden Coaster Trophy (reach the goal of 3 parks). Class quests `thrill-daily` (Park Day) and `thrill-total` (Park Week).
5. Teacher: Games table switch, maths switch, Progress column (park grants), summary line.
6. Voice: Bella clips in public/voice/thrill (21 lines). Preview: `PREVIEW=thrill npx vite --config vite.game-preview.config.ts`.
7. Art: docs/THRILL-ART-PLAN.md.
