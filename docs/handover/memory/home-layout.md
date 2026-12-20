---
name: home-layout
description: Pupils' home page layout after the dashboard plan (12 Nov 2026): My games, one switches read, chips, phone cards, how a game gets a card
metadata:
  type: project
  modified: 2026-11-12T05:43:05.079Z
---

Home page (src/pages/Dashboard.tsx), as of the dashboard plan D1-D9, all LIVE 12 Nov 2026 (PRs #437-#448):

- Top: **My games** = pinned games, then the pupil's most played in 14 days (`my_top_games()`, inside `my_home_page()` as `topGames`); with neither, "Popular in your class". No big Play button. `MY_GAMES_ON = false` brings back the old Pinned section + hero Play (James wants that way back kept).
- Games still going: one yellow line of chips (first 4, then "+N more" to the lobby).
- Sections fold (Hide/Show) and cards pin, kept in `home_layouts` + localStorage `home-layout:<id>` (fetched once per visit). Early-years games stay at the TOP for every class (James 11 Nov).
- Teacher switches: ONE settings read for all games (`src/data/classSwitches.ts` useClassSwitches; `useGameSwitch(id)` elsewhere). A game opts in with `teacherSwitch: true` in its GameDefinition; column from `gameSwitchColumn` (src/data/settingsChanges.ts). The old per-game useXEnabled hooks are gone.
- Below the hero, the page appears once (grey cards until `my_home_page` + switches answer); device remembers cards in `home-cards:<id>`. Layout shift ~0.002.
- Under 700px: two small cards per row, bot level as an "Easy ▾" chip.
- Card pictures found by file name: `src/assets/home/<id>.webp` + `<id>-small.webp`; `src/games/art.test.ts` fails on a missing or spare picture (NOT_PAINTED_YET list).
- Every page except home, games and sign-in is lazy (D7); tests that render AppRoutes/teacherRoutes wait for `[data-page-loading]` to go.
- 'In development' tag stays for pupils (James uses it to ask for feedback).

Related: [[dashboard-review]], [[home-art-plan]].

- 17 Dec 2026: COMPACT home page per person (PR #1374): Profile "🏠 Home page" Full/Compact + Compact/Full page button in the hero. Stored as `view:compact` inside home_layouts `collapsed` (COMPACT_VIEW in src/data/homeLayout.ts, no migration). Each Tile has `mini` (src/components/CompactTile.tsx, css compactHome.css), built from the same registry list so new games get tiles automatically. Compact hides What's new, trophies strip, season note, Class Warp card, bottom panels (incl. My maths).
- 17 Dec 2026: ONE "⚔️ Quests" panel (PR #1385) holds class quests (QuestBar), Christmas Spirit and holiday quests; folds via section id `quests` in `collapsed`; shows only when a quest exists (Xmas/Holiday report via `onFound`). New seasonal quest cards go inside it.
- 18 Dec 2026 NZ (PR #1411): Easy vs Complex maths groups re-sorted by how much there is to learn: Complex = building/saving-up/long progress (Monsters, Dragon, Clans, Trader, Diamond, Isles, Potion, Hollow, Tiny Town, Cinderwatch, Cozy, Kingdom); Easy = quick pick-up-and-play (racers, Class Live, Showdown, Star Web etc.). New games: pick group by that rule. Teacher Quests tab keeps its own grouping.
- 25 Nov 2026: James had both season strips (Clan Quest + Dragon Maths) taken OFF the pupils home page (PR #875); SeasonStrip/DragonSeasonStrip components deleted. Season roads stay inside the games only. Do not put them back on the home page unless he asks.
