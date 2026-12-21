# Wand Duel (id `wand`): plan

**Status (22 Dec 2026 NZ):** LIVE with paintings, switched on for pupils from the start (James, 21 Dec 2026: new games on by default), New tag from 22 Dec 2026: PR #1581 (game + paintings), What's new line in the follow-up PR.

James, 22 Dec 2026 NZ: "do all 5" of games list 11 (`docs/handover/open-source-games.md`, game 4). Maths is ladder questions on top, never designed into the play (James 20 Dec 2026).

## Where it comes from (licence)

Wand Duel by Matdata, https://github.com/Matdata-eu/game-wizard-duel (commit 599e3e8, 11 Oct 2026), **MIT licence** (copy in `public/wand/LICENSE.txt`). Wizards, circle, effects and sounds are drawn or made in code; no tracking, no network calls. Credited on the menu and in How to play.

- **Files:** the original single `index.html`, edited in place in `public/wand/` (no build); every change is marked "Games Hub". It runs in a full-window iframe; `src/games/wand/WandGame.tsx` talks to it by postMessage (`public/wand/hub.js`, message key `wand`, save keys `wandduel.*`).
- **Changed:** no PWA (manifest, service worker, icons), no Google Fonts (system fonts); our own wizard names (Ozzie Starcloak, Kai Emberwood, Bodhi Mossbeard, Sienna Frostfern, Nia Stormglen, Maya Quickfeather); the Duelmaster's Latin call-outs are plain English, spoken by Bella's recorded clips (`public/voice/wand/`, same words as `CALLS` in `src/games/wand/words.ts`) instead of the browser's voice; Hub and Goals buttons on the menu; a **Wizard Tower** (12 floors, 1 to 3 stars each, saved as `wandduel.tower`); locked wizards; Star boost button; Lucky shield offer (big gold glowing button, small No thanks) and the gold shield.

## The short version

- Pick a wizard, duel the bot (Easy, Medium, Hard), climb the Tower, or play 2 players on one device. Step, cast, shield on time, fire your super spell; first to the point target wins. Starter and Expert modes from the original.
- A **maths set** (`VISIT_QUESTIONS` = 5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Star boost!** (`boost`) | gold button once a duel against the bot, after 5 s, while the star bar is under 70% | star bar full: super spell ready | nothing |
| **Lucky shield!** (`charm`) | the bot is one point from winning, once a duel (offer) | a gold shield that stops the next hit | duel goes on as normal |
| **New wizard!** (`wizard`) | first pick of each of the 4 locked wizards (Kai and Sienna are free) | wizard unlocked and picked | stays locked |

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** the top of the Wizard Tower with 36 stars, every wizard; achievements and the Golden Wand Trophy.
2. **Season game?** No. 3. **Play a day:** no limit (points stop at 40). 4. **Progress:** tower floors and stars, unlocked wizards, five dots for the maths set.
5. **Achievements:** First Spell Set (1 set), Star Power (5 boosts), Lucky Shield (1 charm), New Friends (2 wizards), Charm Keeper (10 charms), Duel Days (10 days), Full Circle (4 wizards), Starfall Master (25 boosts), Grand Wizard (25 sets). Trophy: **Golden Wand Trophy**, a set on 20 different days.
6. **Home card:** two friendly wizards duelling on a moonlit castle terrace (docs/wand-art/config.json).
7. **Guide:** a 4-card welcome read by Bella (Replay in Goals), plus the menu's own key and touch help.
8. **Learning design:** maths at stops (the duel waits while a question is up); Help me and Hear it from the shared pop-up; a wrong answer shows the right one; nothing ranks by maths. A second player on the same device is not signed in and nothing about them is kept.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "sets" column, Site Pulse "maths sets". **Class quests:** Duel Day (1 set on 5 of 7 days), Duel Week (5 sets).

## Server, data and cost

Migration `20261222062324_wand.sql` (copied from Battle Tank Arena's): `wand_saves` (`stash` = `{ text }`: the game's `wandduel.*` keys; + tallies boost/charm/wizard/visits/days), `wand_visits` (closed over 60 days deleted), `wand_enabled`, `teacher_set_wand`, hub hooks, 9 achievements, the trophy, Progress tab block, class quests. Function `supabase/functions/wand/` (rules `shared/wand/server.ts`). The stash saves at most every 20 s while it changes and on leaving.

## Stages

1. Port the game, hub screen, maths moments, server, migration, tests, Bella's clips (switched on)
2. Paintings (docs/WAND-ART-PLAN.md) on JamesGaming
3. Check live

Preview: `PREVIEW=wand npx vite --config vite.game-preview.config.ts`.

**1 new tower floor a day** (James, 21 Dec 2026): a pupil can win at most `NEW_FLOORS_A_DAY` (1 = max(1, ceil(12/15))) tower floors for the first
time each NZ day; replays of floors already won and all duels against the bot are free. The game counts them in its save (`wandduel.day {date, n}`);
the server's `load` sends `newFloors` (1, 2 on a Double Turns Day, null on Unlimited today, via `turnDay`) and `today`, which the hub passes to the
frame in an `init` message. A floor that is next but rested for today shows a moon.
