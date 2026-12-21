# Fists of Fluff (id `fluff`): plan

**Status (22 Dec 2026 NZ):** built with paintings, music and Bella's clips, every level played through, and switched on for pupils in one PR (new games on by default, with a 3-week New tag).

James approved it on 22 Dec 2026 NZ (games list 12, `docs/handover/open-source-games.md`), with the story rewritten as a toy rescue. Maths is ladder questions on top, never designed into the bopping.

## Where it comes from (licence)

Fists of Fluff by Lumi Pakkanen, https://github.com/frostburn/firsts-of-fluff, **MIT licence** (copy in `public/fluff/LICENSE.txt`). Plain JavaScript and canvas. The original is a crime story with a cigar-smoking bear; we kept the belt-scrolling fight rules and the pose sheets as starting points and rewrote the rest: story, levels, foes, menus, sounds, all pictures and the music. Credited in How to play. Fredoka font: OFL (`public/fluff/fonts/OFL.txt`).

| File | What |
|---|---|
| `public/fluff/js/levels.js` | heroes, grumpy toys, bosses, 6 places, 36 lost toys, 36 levels, upgrades, story |
| `public/fluff/js/engine.js` | the rules (no drawing), also run by the playthrough bot |
| `public/fluff/js/render.js`, `sound.js`, `app.js` | drawing (a simple toy stands in for any missing picture), sound, menus and controls |
| `public/fluff/js/hub.js` | postMessage to `src/games/fluff/FluffGame.tsx`, key `fluff: 1`; save key `fluff.save` |

`node scripts/fluff-playthrough.mjs [plays] [first] [last]` plays every level with a so-so bot and a beginner bot, neither using the maths help. Run it after any change to levels or rules: every level should stay won by both, 15 seconds or longer. `?debug` (or sessionStorage `fluff-test` = `1`) exposes `window.__fluff`.

## The short version

- Mr Cotton has boxed up every old toy in Plushmore. Bear walks through 6 places (6 levels each), bops grumpy toys until their grumpy button pops off and they cheer up, then opens the toy box and brings one lost toy home.
- Bop, kick, grab and throw, roll, Fluff Spin; pillows to swing; crates and stalls to break; trains, wind, steam and marbles as hazards; levels where a friend must be kept safe or a machine stopped; a boss at the end of each place, Mr Cotton last (he comes to tea in the end).
- Four heroes, six upgrades bought with buttons, an album of 36 toys, gold ribbons and 3 stars a level.
- Nobody is hurt: toys lose stuffing, cheer up and wave.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Super Fluff!** (`power`) | gold button after 6 s of a level (key 1), once a level | twice as strong for 12 s | nothing |
| **Patch up!** (`heal`) | gold button under half stuffing (key 2), once a level | half the stuffing back | nothing |
| **Back on your paws!** (`revive`) | when knocked down, once a level | stand up with full stuffing | try that stretch again, free |
| **New hero!** (`hero`) | picking Rosie Fox, Bamboo or Patch the first time | unlocked for good | stays locked, ask again |
| **Gold ribbon!** (`bonus`) | every time a toy is rescued | a ribbon in the album and 50% more buttons | the buttons as they were |

Five moments make a **maths set** (`VISIT_QUESTIONS`): 2 points + 1 per right answer, inside 40 a day.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** all 36 toys home (Golden Button Trophy), then every star and ribbon.
2. **Season game?** No.
3. **Play a day:** 2 new levels a day (4 on a Double Turns Day, no limit on Unlimited today); replays are free.
4. **Progress:** the map, the album, stars, five dots on the Goals button for the maths set.
5. **Achievements (10):** First Rescue (1 toy), Super Fluff (5), Back on Your Paws (1), Ribbon Starter (5), Toy Town Hero (6 toys), Halfway Home (18), The Fluff Squad (3 heroes), Rescue Days (10 days), Ribbon Champion (30), Everyone Home (36). Trophy: **Golden Button Trophy**, all 36.
6. **Leaderboard:** longest run of bops, toys cheered up, most stars, fastest King Ratty (level 6).
7. **Home card:** Bear leaping down a toy street with friends (`docs/FLUFF-ART-PLAN.md`).
8. **Guide:** a 4-card welcome read by Bella, then level 1 shows one thing to do at a time and lights the button to press.
9. **Learning design:** maths at natural stops; Help me and Hear it from the shared pop-up; a wrong answer shows the right one and never costs anything; nothing ranks by maths.

### Days of new play

| School day | What's new |
|---|---|
| 1 | levels 1 and 2, the workshop, heroes to unlock |
| 3 | King Ratty; Toy Town finished |
| 4 to 6 | The Big Playroom (falling blocks, friends to walk home), Jumbo Jester |
| 7 to 9 | Toot Toot Station (trains), Boxer Bunny |
| 10 to 12 | Fluff Fair (balls), Ringmaster Roary |
| 13 to 15 | The Stuffing Factory (steam, moving floor), Gizmo |
| 16 to 18 | Cotton Tower (wind), Mr Cotton |
| after | missing stars, ribbons, upgrades, quicker bosses |

So a pupil who plays every school day has something new for about 3½ weeks.

**Teacher:** on/off switch (starts on), maths column line, Progress tab "toys rescued" column, Site Pulse. **Class quests:** Rescue Day (`fluff-daily`), Rescue Week (`fluff-total`, 10 levels).

## Server, data and cost

Migration `*_fluff.sql`: `fluff_saves` (`stash` = `{ text }`, at most 20 KB; level, new levels today, tallies), `fluff_visits` (closed over 60 days deleted), `fluff_enabled`, `teacher_set_fluff`, hub hooks, achievements, trophy (sort 683), 4 `game_measures`, Progress tab block, class quests (sort 546/547). Function `supabase/functions/fluff/` (rules `shared/fluff/server.ts`): it marks the maths and counts levels in order, at most 2 new a day and 15 s apart; the browser's stars, buttons and upgrades decide nothing that counts.

## Stages

1. The whole game in one PR.

Ideas for later: a second story (six new places), costumes from gold ribbons, two players on one screen.

Preview: `PREVIEW=fluff npx vite --config vite.game-preview.config.ts`.
