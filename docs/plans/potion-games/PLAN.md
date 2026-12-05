# Potion Shop game bubbles (James's Yes votes, 6 Dec 2026 NZ)

James voted Yes on 9 of the 20 bubble ideas (ideas page NejaMCgPvBnuMhUYkVBhrP, db collection `votes`). All 9 are built.

## How they work

- `GAME_BUBBLES` in shared/potion/config.ts: id, name, emoji, odds (1 in N per 10 s chance, like the other specials) and
  `prize` = seconds of full speed paid in coins for each score.
- They float up on the pupil's secret seed (`specialSchedule`, `view.games[kind]`), one taken index per kind
  (`Saved.gamesTaken`). Popping sends `gameAt: {kind, at}`; the server checks it with `realSpecial` and opens the game
  (`Saved.game = {kind, until: now + 5 min}`), one at a time, never during fast fingers.
- The game runs in the browser (src/games/potion/Games.tsx) and the room pauses like a menu (open/close). The end sends
  `gameEnd: {kind, score}`; the server pays `gamePrize(shop, kind, score)` (score clamped to the prize table) once.
  Scores come from the browser, so prizes are small and capped: at most 240 s of full speed (Double or nothing x3).
- Rival witch: win = `rivalPrize` (best maker x3 for 5 minutes, paid at once).
- Dragon egg: no game. It lands in `shop.egg = {day, warm}`; each unhurried right answer the same NZ day warms it;
  `EGG_WARMTH` (20) hatches the first pet kind not owned yet (`shop.pets`). Each kind owned: whole shop +5% (`petBoost`
  inside `shopCharm`). Like charms, pets are NOT in potion_speed() SQL (the board stays a little under).

| Game | Score | Prize (s of full speed) |
| --- | --- | --- |
| Guess jar 🫙 | 0 far, 1 within 25%, 2 within 10% | 10 / 40 / 120 |
| Hidden number 🔢 | guesses (12 = gave up) | 150 down to 20 |
| Perfect pour 🧪 | 0 off, 1 within 8%, 2 within 3% | 10 / 50 / 120 |
| Treasure map 🗺️ | 1 = first dig right | 90 |
| Swelling bubble 🎈 | size popped at (burst or wrong = 0) | 20 per size, up to 200 |
| Double or nothing 🎲 | 1 + doubles won, 0 lost | 30 / 60 / 120 / 240 |
| Rival witch 🧹 | 1 = 5 right in 45 s | best maker x3 for 5 min |
| Magic mirror 🪞 | 1 = exact reflection | 90 |
| Dragon egg 🥚 | 20 right today | a pet, +5% shop for good |

Art: painted on JamesGaming 6 Dec 2026 NZ (src/games/potion/art/paint/games/ incl. grizzle, and pets/), emoji fallback.
