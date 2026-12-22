# Bite (id `bite`): plan

**Status (22 Dec 2026 NZ):** built in one PR, switched on for pupils when it merges (James, 21 Dec 2026: new games on by default, with a 3-week New tag).

James, 22 Dec 2026 NZ, approved games list 14 (`docs/handover/open-source-games.md`, "List 14"), and named it just **Bite**. Maths is ladder questions on top, never designed into the play (James, 20 Dec 2026).

## Where it comes from (licence)

KUS.io / BITE.io by Antropos7, https://github.com/antropos17/kus-io, commit `f6f3d2b2`, **MIT licence** (copy in `src/games/bite/tray/LICENSE` and `public/bite/LICENSE.txt`). Fonts Nunito and Rubik Bubbles are SIL OFL 1.1; its sound effects were made with earshot (MIT); its tune is played live by the game, no recording. Credited in How to play.

- **Kept:** the soft jelly bodies, bites, wounds, tongue and dash, the rival candies, hedgehog, piranhas and cakes, free play with the Big Cake, the 3 minutes game, Candy of the Day (8 twists), missions, sugar, wardrobe, sticker album, levels and ranks, sounds and tune.
- **Left out:** the studio's splash video, logo and pictures, Russian and the language switch, adverts, the shop, share links, cheats, gamepad, names typed by the player, the lucky-dip chest, saves on a phone's own store.
- **Ours:** Sweet Road (20 trays), the menu and screens, the maths moments, four painted tray pictures, English and New Zealand sweets, a mark on dangerous candies that isn't only a colour, cheaper looks (the original took about 30 hours to fill).
- **Build:** `src/games/bite/tray/` (plain JS pieces joined in name order) built by `node scripts/bite-tray.mjs` into `public/bite/`, checked by `scripts/bite-tray.test.ts`. It runs in a full-window iframe; `BiteGame.tsx` talks to it by postMessage (message key `bite`, save keys `bite.*`). `?debug` exposes `window.__bite`.

## The short version

- **Play:** steer a round candy about a tray (mouse, finger, WASD or arrows). Your mouth bites by itself; **Bite!** is a dash with a bigger bite, **Tongue** pulls a candy in. Eat sprinkles, bite pieces off bigger candies, swallow small ones whole.
- **Sweet Road:** 20 trays in four worlds (Chocolate, Strawberry, Mint, Gold). Each has one goal and a clock; the fifth tray in each world is a cake boss. If you get eaten you come back and the clock keeps going. Three stars each: clear it, its bonus goal, the gold star. The first three trays are open, then **one new tray a day** (about 17 school days, 3 to 4 weeks); replays are free. Rivals ease off after goes that miss.
- **Always open:** Free Play (piranhas, sprinkle rain, then the Big Cake), 3 Minutes, Candy of the Day.
- **Maths moments (way A, ladder questions):** `boost` sugar rush, a gold button once a go; `rescue` not over yet, once a go in Free Play when you're eaten; `star` the gold star after clearing a tray; `look` each new look (it costs sugar too); `double` double sugar on the end card. A set is five moments: 2 points and 1 for each right answer.
- **Leaderboard** (`game_measures`, read from the save key `bite.board`, JSON `{ big, three, cake, whole }`): biggest candy, best 3 Minutes, fastest Big Cake (seconds, lower is better), candies swallowed whole.
- **Achievements:** 9, and the Golden Tooth Trophy (a go on 20 different days). Quests: Bite Day, Bite Week.

## Checking the trays

`node scripts/bite-play.mjs` plays every tray with pretend pupils on the real game; run it after changing `tray/js/19-road.js` (rules), `20-road-run.js` (a go), `21-menu.js` (menu, map), tuning, bites or bots.

## Class quests

In the game's own migration, 20261222184811_bite.sql (tested in supabase/tests/database/bite.test.sql). A go is one Sweet Road tray, a Free Play, a 3 Minutes game or a Candy of the Day; it counts when the server counts its finish (won or not; at most one every 30 seconds).

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Bite | **Bite Day** | days | Finish **2 goes** (won or not), 5 of 7 days | `bite_saves.finishes` going up |
| Bite | **Bite Week** | total | Finish **12 goes** this week | same |

## Files

| What | Where |
|---|---|
| Sweet Road rules | `tray/js/19-road.js` (rules), `20-road-run.js` (a go), `21-menu.js` (menu, map) |
| Menu and screens | `tray/index.html`, `tray/js/21-menu.js`, `tray/style.css` |
| Hub link, saves | `tray/js/00-hub.js`, `tray/js/00-save.js` |
| Hub page | `src/games/bite/BiteGame.tsx`, words in `words.ts` |
| Server | `shared/bite/`, `supabase/functions/bite/`, the `_bite.sql` migration |
| Art | docs/BITE-ART-PLAN.md |
