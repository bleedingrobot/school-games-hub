# Disc Dogs (id `discdogs`): plan

**Status (21 Dec 2026 NZ):** built with paintings and switched on for pupils in one PR (#1566; James 21 Dec 2026: new games go live switched on).

James, 21 Dec 2026 NZ: "Build all five" (list 8 in `docs/handover/open-source-games.md`, game 1). Maths is ladder questions on top, never designed into the frisbee.

## Where it comes from (licence)

Disc Dogs by BillBaggs, https://github.com/BillBaggs/disc-dogs, **MIT licence** (`public/discdogs/LICENSE.txt`, the original README is `public/discdogs/SOURCE.md`). Engine LittleJS by Frank Force (MIT, `public/discdogs/lib/LICENSE.txt`, only the minified build is shipped). Dog and cat sprites from LuizMelo's Pet Dogs Pack and Pet Cat Pack (CC0), barks, meows and applause from BigSoundBank (CC0); licence files in `public/discdogs/art/`. Music is note data played by ZzFX. No network calls, no tracking. Credited in How to play.

- **Engine:** the original plain scripts edited in place in `public/discdogs/` (no build step). Games Hub edits are marked "Games Hub" in `game.js` and `music.js`; `hub.js` (loaded first) is the bridge, message key `dd`, save keys `zoomies*`. The hub screen is `src/games/discdogs/DiscDogsGame.tsx` (copied from Rugby Goal Kick, CSS prefix `dd-`), full window, Turn your phone card (wide game).
- **Changed:** 8 disc designs drawn in code (`game.js` DISCS, `src/games/discdogs/discs.ts`, Classic free); the hub pauses the game (LittleJS `setPaused`) while a question or card is up; the hub's sound switch is the game's speaker.

## The short version

- Dogs v cats ultimate frisbee, five a side (six in the City Cup). Tap a dog to throw, and you become the dog who catches it. First to 3, or ahead when the minute is up. Wind, Zoomies meter, pickups, comeback in the last 20 seconds.
- The Park Cup (five cat teams, round robin), then the City Cup at night. Paws for each win (bronze, silver by 2, gold 3-0).
- A **maths set** (`VISIT_QUESTIONS` = 5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Point bonus!** (`bonus`) | the game asks during the cheering after each point your dogs score, if the match goes on | every dog gets speed bones for 6 s at the next kickoff | the match carries on |
| **Pre-match treat!** (`treat`) | big gold offer on the matchup screen, once a match (tap the field to just play) | the match starts with Zoomies ready | plain start |
| **Rematch!** (`rematch`) | after a lost cup match, once a round: big gold offer, small No thanks | the match is forgotten and played again | the loss stands |
| **New disc!** (`disc`) | Discs picker on the cup screens, each of 7 designs | disc unlocked and used | stays locked |

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** win both cups, collect every paw and every disc; achievements and the Golden Frisbee Trophy.
2. **Season game?** No. 3. **Play a day:** 10 matches a NZ day (James, 21 Dec 2026, "a few weeks out of each game"; points also stop at 40). 4. **Progress:** the original's cup tables and paws, and five dots for the maths set.
5. **Achievements:** First Set, Good Dog (5 point bonuses), Treat Time (1 treat), Disc Collector (3 discs), Never Give Up (1 rematch), Top Dog (25 point bonuses), Park Days (10 days), Every Disc (7 discs), Pack Leader (25 sets). Trophy: **Golden Frisbee Trophy**, a set on 20 different days.
6. **Home card:** dogs in blue bibs leaping for a red frisbee in a sunny park, cats trying to block (docs/discdogs-art/config.json).
7. **Guide:** a 4-card welcome read by Bella (Replay in Goals), plus the original's own first match where everyone waits for your first throw, with a pointing hand.
8. **Learning design:** maths at stops (the cheering after a point, the matchup screen, the results, the disc picker); Help me and Hear it from the shared pop-up; a wrong answer shows the right one; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "sets" column. **Class quests:** Frisbee Day (1 set on 5 of 7 days), Disc Dogs Week (5 sets).

**10 matches a day** (21 Dec 2026): counted when a match starts (`MATCHES_A_DAY`; a rematch counts, and isn't offered once they're used up). The game keeps the count in its save (`zoomies-day {date, matches}`, `hubBridge` in `public/discdogs/hub.js`); the server's `load` sends `matches` (10, 20 on a Double Turns Day, null on Unlimited today, via `turnDay`) and `today`, which the page posts to the game as `limit` when it's ready. With none left the matchup screen says to come back tomorrow, taps do nothing and no pre-match treat is offered. Disc Dogs is in `UNLIMITED_GAMES`.

## Server, data and cost

Migration `20261221195212_discdogs.sql` (copied from Rugby Goal Kick's): `discdogs_saves` (`stash` = `{ text }`: the game's `zoomies*` keys; + tallies bonus/treat/rematch/disc/visits/days), `discdogs_visits` (closed over 60 days deleted), `discdogs_enabled`, `teacher_set_discdogs`, hub hooks, 9 achievements, the trophy, Progress tab block, class quests. Function `supabase/functions/discdogs/` (rules `shared/discdogs/server.ts`). The stash saves at most every 20 s while it changes and on leaving: under 60 requests a pupil a lesson.

## Stages

1. Port the game, hub screen, maths moments, server, migration, tests (code switch off)
2. Paintings (docs/DISCDOGS-ART-PLAN.md) on JamesGaming
3. Check live, switch on

Preview: `PREVIEW=discdogs npx vite --config vite.game-preview.config.ts`; the game on its own: `public/discdogs/index.html` (no maths without the hub).
