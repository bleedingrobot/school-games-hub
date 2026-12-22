# Sky Bashers (id `bashers`): plan

**Status (22 Dec 2026 NZ):** live on gameshub.nz (PR #1630, publish green, page files, database and server function checked). Not yet played live as a signed-in pupil. Built with paintings, its own music and Bella's clips, and switched on for pupils in one PR (James, 21 Dec 2026: new games on by default, with a 3-week New tag).

James, 22 Dec 2026 NZ, approved games list 12, which had Avatars Battleverse in it. Maths is ladder questions on top, never designed into the fighting.

## Where it comes from (licence)

Avatars Battleverse by QuestGalaxy gives only its **code** under MIT; its `ASSETS.md` keeps every character, model, picture, sound and animation "all rights reserved". James chose "Yes, make our own heroes" (22 Dec 2026 NZ). So nothing of theirs is here: the engine, heroes, islands, words, pictures and music are ours. How to play says the idea follows theirs.

## The short version

A 3D platform fighter seen from the side. Every hit raises a hero's number, and the bigger the number, the further they fly; the last one on the island wins. Ten worlds of four fights (Last one standing; Knock-out rush, Team battle or Hang on!; Last one standing; a giant boss), eight animal superheroes with their own power and four colours each, and quick battles (1 to 7 rivals, four levels of cleverness, two players on one computer). It is cartoon knock-about: heroes fly off, float back and carry on.

- A **maths set** (`VISIT_QUESTIONS` = 5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Super power!** (`power`) | gold button 8 s into a fight (key 1), once a fight | big, strong and speedy for 12 s | nothing |
| **Comeback!** (`heal`) | out of lives, once a fight | one more life | the fight is lost |
| **Double coins!** (`bonus`) | after a win | the fight's coins doubled | the coins as they were |
| **New hero!** (`hero`) | each of the 6 locked heroes, once its maths days are done | the hero joins | try again |

Not in two-player battles. The fight stands still while a question or card is up.

## Code map

- `src/games/bashers/engine/`: `sim.ts` (the fight: 60 steps a second, no drawing, same seed same fight), `bot.ts`, `heroes.ts`, `arenas.ts`, `levels.ts` (the 40 fights, what is open); `view.ts`, `heroModel.ts`, `arenaModel.ts`, `shapes.ts`, `portraits.ts` (three.js); `sounds.ts`.
- `BashersGame.tsx` (load, save, home, worlds, heroes, quick battle, results, questions), `FightScreen.tsx` (one fight), `controls.ts` (keys, controllers, touch), `quick.ts`, `progress.ts` (the save), `words.ts`.
- `npx esbuild scripts/bashers-sim.ts --bundle --platform=node --format=esm --outfile=/tmp/sim.mjs && node /tmp/sim.mjs 24` plays every fight with computer players of three skills and prints the share won. Run it after changing any number in the engine.
- Preview: `PREVIEW=bashers npx vite --config vite.game-preview.config.ts`. There (never live) `window.__bashersHub.play('storm-4')` starts any fight and `window.__bashers.autopilot(0.5)`, `.run(20)` play it on.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** beat Captain Cosmos in world 10, three stars in all 40 fights, every hero and colour.
2. **Season game?** No. 3. **Play a day:** never stopped (points stop at 40 a day); the worlds and heroes are paced by maths days. 4. **Progress:** stars on every fight, coins, five dots for the maths set, My bests in Goals.
5. **Achievements:** First Set (1 set), Super Basher (5 super powers), Comeback Kid (1), Hero Squad (3 heroes), Coin Doubler (10), Bash Days (10 days), Full Team (6 heroes), Super Star Basher (25 super powers), Sky Champion (25 sets). Trophy: **Golden Basher Trophy**, a set on 20 different days.
6. **Home card:** a caped kiwi, sheep and tuatara (docs/BASHERS-ART-PLAN.md).
7. **Guide:** a 4-card welcome read by Bella (Replay in Goals), then tips in the first fight that move on as each is done.
8. **Learning design:** maths at stops; Help me and Hear it from the shared pop-up; a wrong answer shows the right one; nothing ranks by maths. Losing a fight makes its rivals a little easier each time (up to four times), so nobody is stuck.

**Boards** (docs/game-guide/11-leaderboards.md): knock-outs in one fight, longest winning streak, fastest Big Baa win, adventure stars.

### Days of new play

A maths day is a day with a finished maths set, counted by the server (`bashers_saves.days`). `WORLD_DAYS` and `HERO_DAYS` in `shared/bashers/config.ts`. A world also needs the boss before it beaten.

| Maths days finished | What's new |
|---|---|
| 0 | Meadow Isles; Pebble the penguin can be won |
| 1, 3 | Boing Beach, Candy Clouds |
| 2 | Swoop the kea |
| 5 | Ice Peaks; Boulder the tuatara |
| 7, 8 | Jungle Ruins; Zapper the robot |
| 9, 11 | Volcano Forge; Toy Town and Ember the dragon |
| 10 | Bash Days achievement |
| 13, 14, 15 | Storm Castle; Pounce the tiger; Crystal Cave |
| 18 | Star Station |
| 20 | Golden Basher Trophy |

So a pupil who plays every school day has something new for about 4 weeks.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "sets" column, Site Pulse "maths sets". **Class quests:** Bash Day (1 set on 5 of 7 days), Bash Week (5 sets).

## Server, data and cost

Migration `*_bashers.sql` (copied from Magic Star Adventure's): `bashers_saves` (`stash` = `{ text }`, at most 20 KB; + tallies power/heal/hero/bonus/visits/days), `bashers_visits` (closed over 60 days deleted), `bashers_enabled`, `teacher_set_bashers`, hub hooks, 9 achievements, the trophy (sort 742), 4 boards, Progress tab block, class quests (sort 562/563). Function `supabase/functions/bashers/` (rules `shared/bashers/server.ts`). The save goes once after each fight, hero or colour.
