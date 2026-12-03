# Moving multiplayer play onto Cloudflare

**Status (2 Dec 2026 NZ, 5:40pm):** EVERY Class Live game and Class Showdown run on Cloudflare for every teacher (James: "cant you just move them all now?", skipping the class test per game). `EDGE_TRIAL` is empty; take a game out of `EDGE_LIVE` to put it back on the school server. Left: watch real lessons, then C9 (ask James before removing school-server code).

**Ask (James, 2 Dec 2026 NZ):** Ghost Tag on Cloudflare worked, and several Class Live games he ran there today were much
smoother than on the school server. Plan, then start, moving all multiplayer play onto Cloudflare for every teacher:
every Class Live game, plus the multiplayer parts of other games that would benefit.

Builds on `docs/plans/classlive-edge/PLAN.md` (the Ghost Tag pilot and how the room works). Read that first.

## What the Ghost Tag move taught us

- **Worked:** one Durable Object per room (`cloudflare/classlive-edge`, location hint `oc`), devices on a WebSocket with
  a signed ticket from the `classlive` function, the function syncing roles after each save (`EdgeSync`) and reading
  spots back (`roomSpots`). 30-pupil test: fresh spots every 0.1 s instead of 0.39 s, position calls to the database
  went from ~3,800 a minute to 0, no 5xx.
- **Worked:** two lists in `shared/classlive/edge.ts`: `EDGE_TRIAL` (James only, with the "Run it on" choice to compare)
  then `EDGE_LIVE` (everyone). Set-time games follow `EDGE_LIVE` by themselves (`autoEdge`). That is the switch: take a
  game out of `EDGE_LIVE` and its next game is back on the school server.
- **Gap 1, no fallback:** if Cloudflare is down when a game opens, the room still opens as a Cloudflare room and pads
  can't move. Fixed in C2.
- **Gap 2, only spots moved:** every Class Live pupil device still asks the function for the room (`look`) every 2 s,
  so a class of 30 is ~15 function calls and database reads a second in *every* Class Live game, moving or not. This is
  now the biggest steady load. Fixed in C4 (the room pushes the view).
- **Gap 3, the stats:** `classlive_netstats` only records Ghost Tag; the other games have no before/after numbers.
  James's class tests (rooms 72, 73, 85-88 on Cloudflare) are the evidence for them.
- **Tidy:** the Worker's class is still named `GhostRoom` (renaming needs a Durable Object migration; not worth it), and
  `EDGE_TEACHERS` comments still say "pilot".

## Class tests so far (from `classlive_rooms`)

| Game | On Cloudflare with a full class | Next |
|---|---|---|
| Ghost Tag | 27 Nov, 30 pupils | already every teacher |
| Four Corners | 2 Dec, 25 pupils | C1: every teacher |
| Musical Thrones | 30 Nov 34, 2 Dec 25 | C1 |
| Floor is Lava | 30 Nov, 34 | C1 |
| Glitches | 2 Dec, 25 (twice) | C1 |
| Shark Bay | never on Cloudflare | C3: one class test, then every teacher |
| Colour Clash | 30 Nov, 3-6 only | C3: one full-class test, then every teacher |
| Star Web, Serpent Chain, Mystery Mural, Toon Flap Relay, Real-life Four Corners, Maths Mingle, Rocket Relay, Stand Up If, Heads Up Numbers | don't move pieces; on the school server | C4: room pushes the view |

## What moves and what stays

- **Moves to Cloudflare:** anything sent many times a second or to the whole class at once: positions, paint, the room
  view every device watches, and (C6, later) the game clock.
- **Stays in Supabase:** sign-in, classes and pupils, questions and answers (marked on the server), points, trophies,
  stats, the saved session (so a restart or a fallback can carry on). Cloudflare never holds pupil data beyond the
  room's ids, factory names and spots for the length of a game.

## Stages (in order: smallest and most-used first)

- **C1. Class-tested moving games to every teacher.** Four Corners, Musical Thrones, Floor is Lava, Glitches move from
  `EDGE_TRIAL` to `EDGE_LIVE`. The daily set-time Four Corners follows. One PR (a list change; the code went in with
  PRs #937-#940).
- **C2. Fallback when Cloudflare is down.** When a game opens (a teacher's, or a set-time game's first step), the
  function asks the Worker's `/` (1.5 s limit, `EdgeServices.up`); no answer means that game runs on the school
  server, as before the move, and the function logs it. A game already running when Cloudflare goes down: the teacher
  ends it and opens a new one, which lands on the school server. Built with C1.
- **C3. Shark Bay and Colour Clash.** No build: James runs each once with a full class ("Run it on: Cloudflare"), then a
  one-line PR moves it to `EDGE_LIVE`.
- **C4. The room pushes the view (every Class Live game).** After each save the function already syncs Cloudflare
  rooms; it adds the room view (`RoomView`, the same for every pupil) to the sync, and the room sends it to every
  device straight away. Pads with an open socket stop the 2 s `look` and keep an 8 s safety look; the pupil's own row
  still comes from Realtime (`watchMe`). Every Class Live game gets a Cloudflare room (not only moving ones), via a new
  trial list. Built in one PR (`EdgeSync.rv`/`rvn`, the Worker sends `{v, n}` on each sync and to each new pupil socket,
  `useEdgeView` in Controller.tsx, one shared socket per room on a device, the "Run it on" choice on every card): the
  games that don't move are on `EDGE_TRIAL` (James only). Each moves to `EDGE_LIVE` after a class test, most used
  first: Real-life Four Corners, Toon Flap Relay, Stand Up If, Heads Up Numbers, Mystery Mural, Star Web, Serpent
  Chain, Rocket Relay, Maths Mingle. Set-time games keep the 2 s look (with no big screen the pupils' looks move them
  on).
- **C5. Netstats for every game.** `useNetStats` on every Cloudflare pad and big screen (not just Ghost Tag), so each
  game has numbers before it moves to every teacher.
- **C6. The game clock in the room (later, only if needed).** The projector's 0.5 s `view` tick and catch checks move
  into the Durable Object, writing only results to Supabase. Measure after C4 first; likely not needed.
- **C7. Class Showdown** (James chose "Showdown only", 2 Dec 2026 NZ): its own room on the same Worker pushes the room/boss view to every pupil, as C4. Built: Worker routes `/sd/<id>/(ws|sync)` (Durable Object `sd-<id>`), tickets carry `g: 'sd'` so a Class Live ticket can't open a Showdown room with the same number, `round.edge` set on open (and kept by "Again?"), the `showdown` function syncs after each save and gives tickets (`action: 'edge'`), pupils' iPads look every 8 s while the socket is open (`useEdgeViewWith`). `'showdown'` is on `EDGE_TRIAL`; the projector still uses Realtime plus its 1 s tick. Iron Thunder's race plan is left as it is; every other multiplayer game stays on Supabase.
- **C9. Remove the school-server path** for a game once it has run smoothly in real lessons. Ask James first (question
  card), game by game. Until then the code stays and the lists are the switch.

## Other multiplayer games: move or stay?

| Game | How it plays | Proposal |
|---|---|---|
| Class Showdown | whole class, ~30 devices, 5-8 saves a second, Realtime to every pupil | **Move** (as C4: the room pushes the boss/room view). Same load shape as Class Live; it hung on Realtime limits on 24 Nov. |
| Iron Thunder live races | 2-4 cars at 30 steps a second (planned, not built) | **Build on Cloudflare from the start** (already in docs/IRON-PLAN.md). |
| Chess, Checkers | 1v1, turn-based | Stay: a move every few seconds; one Realtime row works fine. |
| 101 card game | small table, turn-based | Stay. |
| Power Clash | 1v1 rounds with a clock | Stay: few saves; clock already from the server's time. |
| Wormholes & Black Holes | 1v1 board game | Stay. |
| Dragon Maths arena, Clan Duels, Archery duels | 1v1, the server plays each round | Stay. |
| Clan raids, Village raids | not live (rival offline) | Stay. |

## Cost at full-school load

Workers Paid US$5/month includes 1M Durable Object requests and 400k GB-s. Incoming WebSocket messages count 20 to 1.

- A moving game: 30 pads x 10 a second / 20 = 15 requests a second, ~18k for a 20-minute game. Awake time 1,200 s x
  0.125 GB = 150 GB-s.
- A whole school, say 15 classes x 1 game a school day x 20 days = 300 games: ~5.4M requests (~US$0.65 over the
  included 1M at US$0.15 per million) and 45k GB-s (inside the 400k).
- C4 pushes are outgoing (free) plus one sync a save. Showdown would add about the same as a moving game.
- **Total: about US$5-6 a month**, against US$15 a month for the next Supabase size, which this avoids.

## Review (3 Dec 2026 NZ)

A careful review of #1118-#1120 before the first real lessons with every game on Cloudflare (none had run yet). Fixed:

- **Four Corners and Shark Bay iPads missed the dice:** the room view hides the rolled corner until the dice lands
  (`publicRound`), the pushed view at the run's end still hid it, and the next save was the next round, so with the 8 s
  look most pupils never saw the roll or their "Caught!"/"Safe!". The Controller now looks once just after the dice lands.
- **Late syncs:** two saves' syncs can reach the room the other way round. An older one (lower `rvn`) now keeps only its
  `places`, so it can't put back old roles, take the game out of live, or wipe Colour Clash's new round's board.
- **Worker deploy list:** the publish only redeployed the Worker when a hand-written list of files changed, and it missed
  `shared/classlive/clash.ts` (Colour Clash's paint rules run in the room). `scripts/edge-inputs.mjs` now lists every file
  the Worker imports.
- **Same pupil on two devices or tabs:** the room replaces the older socket (close 4000); both came straight back and
  swapped all lesson, a ticket call (a database read) each time. A replaced socket now waits 30 s; reconnects are spread.
- **Sync wait:** every save waits for the room's sync; a hanging Cloudflare held each answer up to 3 s, now 1.5 s.

Known and left as they are: a Cloudflare outage mid-game freezes moving games until the teacher ends it and opens a new
one (games that don't move fall back to the 2 s look by themselves); a Worker deploy drops every socket for ~1 s, so
don't merge Worker changes during lessons; netstats are still Ghost Tag only (C5).

## Gotchas

- New Class Live functions or tables: update `supabase/tests/database/security.test.sql` and
  `progress_access.test.sql` counts (memory `ghost-tag`).
- The container's proxy blocks `workers.dev`: probe the Worker from James's built-in browser.
- Changing `SUPABASE_ACCESS_TOKEN` changes the shared secret: run "Test and publish" by hand.
