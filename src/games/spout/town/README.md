# Spout Town (the `spout` game's 3D world): Snack Hole turned round

Spout Town is Snack Hole played in reverse. It starts as a straight copy of `src/games/snack/hole/` (the live Snack
Hole world, itself an adapted copy of the original game; see below), with every number, map, prop, upgrade, ability,
save field and maths moment kept, and the hole turned into a **spout**: instead of eating what fits, it builds it. The
plan is [docs/SPOUT-PLAN.md](../../../../docs/SPOUT-PLAN.md) ("Engine: turning the hole round"). What changed from
Snack Hole is listed under [Spout Town changes](#spout-town-changes); the older notes after it describe how the Snack
Hole copy was adapted from the original.

The original is **Snack Hole** by SamadiPour, https://github.com/SamadiPour/snack-hole-game, used
under the MIT licence ([LICENSE-snack-hole.txt](LICENSE-snack-hole.txt), "Copyright (c) 2026 SamadiPour"). The props,
maps, textures and sound effects are all made in code. The only files are the seven map music tracks in `music/`
(all CC0, credited below).

| File or folder | From the original |
|---|---|
| `core/` | `src/core/`: the round simulation (`world.ts`), the economy, saving rules (`save.ts`), the seven map generators, Casual Tour, trophies (now "Snack medals"), the bot behind the menu |
| `config/` | `src/config/`: the numbers (`balance.ts`) and the prop catalogue (`objects.ts`) |
| `render/` | `src/render/`: the three.js scene, ground, hole, instanced props, particles, thumbnails |
| `audio/` | `src/audio/`: the made-in-code sounds and ambience, and the music player |
| `ui/` | `src/ui/`: the hub, shop tabs, HUD, dialogs, toasts, input, fatal screen |
| `game.ts`, `round-fx.ts`, `settings-flow.ts` | `src/game.ts`, `src/round-fx.ts`, `src/settings-flow.ts` |
| `persistence.ts` | `src/persistence.ts`, rewritten: the page keeps the save |
| `town.css` | `src/ui/styles.css` |
| `music/*.mp3` | `public/music/` |
| `ui/root.ts`, `index.ts` | new: where the game's parts live, and `startSpoutTown(container, savedText, hooks)` for the React page |

Music (CC0, from OpenGameArt, re-encoded by the original author): Sunny Suburb "Happy Clappy Loop" by OwlishMedia;
Happy Farm "Gone Fishin'" by Memoraphile @ You're Perfect Studio; Downtown "Funked Up" by Joth; Harbor "Happy Vibes" by
Ruskerdax; Airport "Funky House" by Of Far Different Nature; Spaceport "Joyfully" by MintoDog; Moon Base "Cosmic
Navigation" by Synth-thetic.

The `.ts` files are the original's strict TypeScript, not shortcut-typed.

## Spout Town changes

Copied from `src/games/snack/hole/` with the CSS prefix `sn-` renamed `spt-`, `snack.css` renamed `town.css`, and
`startSnackHole` / `SnackHandle` / `SnackHooks` renamed `startSpoutTown` / `SpoutHandle` / `SpoutHooks` (same
arguments, same hooks: `ask('overtime' | 'bonus' | 'shop')`, `save`, `startRound`, `roundsLeft`). Then:

1. **Plots and building** (`core/world.ts`). Prop states are `PLOT`, `RISING`, `BUILT` (Snack Hole's `ALIVE`,
   `FALLING`, `GONE`, same numbers) and `DORMANT`. Every map prop starts as a plot: in the spatial grid for the
   unchanged fit test (fits when footprint <= `SIZE.fit` x R), not solid. When the spout passes over a plot that fits,
   `World.build` (Snack Hole's `swallow` turned round) sets it rising out of the ground over `RISE_TIME` (0.4 s, ease out
   with a small overshoot, a little squash and stretch, a dust puff and sparkles), then it stands `BUILT` for the rest of
   the round. Cash, XP, combo, golden x10, the little spouts' `roundCashShare`, map %, `biggest` and the Town Book count
   are exactly `swallow`'s. The event is `{ k: 'build', ... }` (was `'eat'`). Only plots are ever built, so a built prop
   is never built twice, and built props never stop the spout (it passes over them). The round waits for rising props to
   finish (was: falling ones) before `end`.
2. **Plot look** (`render/plotMarks.ts`, `render/objectsView.ts`, `render/materials.ts`). Plots draw as a faint
   see-through ghost of the prop (one instanced mesh per prop type, `createPlotMaterial`) and a flat outline of its
   footprint on the ground (three instanced meshes in all). Fit hint (`plotHint`): fits now = a pulsing green frame with
   a see-through green fill and a green ghost; fits one or two sizes up (`NEXT_LEVELS`) = a pale dashed frame and a pale
   ghost; bigger = a thin grey frame and a very faint grey ghost. Golden plots have a gold ghost and sparkle. Outlines
   are re-sorted only when a plot changes (built, moved, arrived) or the fit limits move. Outlines are at least 0.7 m
   across so tiny plots still read on a phone. A built plot leaves its ghost slot and takes a normal prop slot.
3. **Movers.** Cars, animals, people and planes start as plots parked at their start spot; once built they start on
   Snack Hole's traffic paths and wander areas. `blocked()` now reads built (or rising) solid props instead of uneaten
   ones, so walkers walk round the buildings you put up. Small things no longer run away from the spout.
4. **Round end.** `snackedOut()` (name kept) means nothing in reach is left to build; same early end and time bonus,
   banner "TOWN BUILT!". Map cleared = `MAP_CLEARED_FRACTION` of the map's weight built ("MAP BUILT!"). Overtime is the
   same rule as before (clock hits 0 with a plot still in reach, once a round, not in Tour, not after quitting).
5. **Abilities.** Dash unchanged. Vortex is shown as **Sprinkle Burst**: while it runs, every fitting plot within
   Vortex's range is built (the range sweeps out from the ring over the first 0.6 s), no pulling. Mega Mouth is **Mega
   Spout**: widens the ring. The Magnet upgrade is **Long Spray**: fitting plots are built from Magnet's range past the
   rim (`magnetRangeFrac`), since there is nothing to slide. Internal ids (`vortex`, `mega`, `magnet`, ...) are kept, so
   saves, balance and art file names are the same.
6. **The spout look** (`render/holeView.ts`, `render/scene.ts`, `render/particles.ts`). No pit and no cut in the
   ground: a glowing pool of water inside a bright rim, a soft outer glow, a low see-through curtain of spray rising
   from the rim and a steady stream of droplet particles (`Particles.spray`). The skin's swirl pattern plays on the
   water. The default skin is Fountain Blue; every skin keeps its id, cost and unlock, with spout names (True Void is
   now a silver "Moonlight", since a dark spout would vanish). Little spouts are cyan. The build sound slides up where
   the gulp slid down. The menu bot builds instead of eats, so the menu fills up a town.
7. **Camera.** Unchanged tilt and zoom. Built (and rising) props of any size that stand between the camera and the
   ring fade to see-through (Snack Hole faded only props too big to eat), so the ring is never hidden.
8. **Random events** (same timing and chances): rush hour = **Delivery rush** (vehicle plots land on the roads and
   drive off once built), UFO = **Sky drop** (the flier is built and drops golden plots), stampede = **Parade** (a line
   of animal plots walks across; build them as they pass, built ones parade on off the map).
9. **Words.** Eat, swallow and snack became build throughout the UI. Singularity = **Big Bang**, Dark Matter =
   **Stardust**; the tree is Bright Star (Event Horizon), Strong Spout (Dense Core), Head Start, Spout Twins (Quantum
   Helpers), Wide Spray (Gravity Well), Night Shift (Hawking Radiation), Keep the Map (Wormhole). Gulpedia = **Town
   Book**, Snack medals = **Builder medals**, helper holes = **little spouts**, Cash Value = **Rent**. The results
   card's bonus button is "Rent day: +25% cash" (right adds 25% exactly as before; wrong: "No rent this time").
   Achievements keep their ids and goals with builder names. Map blurbs say "Build ...". NZ English, short.
10. **Numbers and saves.** No number in `config/balance.ts` changed. The save is still the `serialize()` JSON with the
    same keys (`tier` and `stats.prestiges` included), so the server reads it as before; internal field names such as
    `gulpedia`, `stats.totalEaten`, `dm` and `eaten` are kept on purpose.
11. **Test:** `core/plots.test.ts` checks a plot goes plot, rising, built, pays once and stays built, movers wait until
    built, and the fit hint for each size.

Snack Hole's notes follow.

## What changed

- **One game per call, no globals.** `startSpoutTown` makes a `.spt-root` element in the container with the canvas
  (`#spt-game`) and the screen layer (`#spt-ui`) inside it; `destroy()` stops the loop, removes every window and document
  listener, frees the renderer, the shared prop shapes and the picture-maker, stops the sound and removes its elements.
  Nothing is built at import time. One game runs at a time (a few small pieces of state are shared by the folder).
- **Mounts in a container**, sized by a ResizeObserver on the container. Pixel ratio at most 2. The toasts, dialogs,
  joystick and error screen are all inside the root; the original's `body` classes (`in-round`, `abilities-left`) are on
  the root as `spt-in-round` and `spt-abilities-left`. Touch and mouse steering use the canvas box, not the window.
- **Styles** are `town.css`: every rule is under `.spt-root`, every class, id and animation name starts with `spt-`, and
  there are no page-wide rules. Fonts are never downloaded: the stack is `'Nunito', 'Segoe UI', Tahoma, system-ui,
  sans-serif`. Media queries still follow the window width (as the original's did).
- **Saving** goes through `hooks.save(text)` instead of localStorage: the save text is the original's `serialize()` JSON
  (about 1.8 KB new, about 4.4 KB with everything unlocked), sent about 2 s after a change and at once at the end of a
  round, on pagehide, when the tab is hidden and on `destroy()`. `savedText` loads from that JSON (or its base64 form);
  `null` or unreadable text starts a fresh save. Offline earnings work as before from `lastSeen`.
- **Sound** uses the site's shared player (`sharedAudio()`), never a player of its own. It is not suspended or closed:
  muting only turns the levels down and stops the music. `setSound(false)` mutes the effects, ambience and music; the
  game's own Volume, Music and Ambient settings work on top. The seven music files are Vite `?url` imports.
- **Maths moments** (`hooks.ask`):
  - `overtime`: when a round's timer runs out with something still reachable to eat (not on a cleared or snacked-out
    map, not in Casual Tour, not when the player ends the round from the pause menu), the round freezes once and asks.
    Right: +10 s and the banner "Extra time! +10 s"; wrong: the round ends as usual.
  - `bonus`: the round results get "Bonus bite: +25% cash" (once, when the round earned cash). Right adds 25% of the
    round's cash to the save and the shown total; wrong shows "No bonus this time".
  - `shop`: buying an upgrade, a helper hole, a helper level or an ability asks first. Right buys as usual; wrong keeps
    the cash and shows "Not bought. Tap again for a new question." Nothing is asked when the item could not be bought
    anyway (not enough cash), and a second tap while waiting does nothing. Dark Matter upgrades, skins and the
    Singularity have no question.
- **Paused** (`setPaused(true)`, while the page's pop-up is open): the clock and everything in the world stand still,
  keys, taps and gamepad buttons are ignored, the picture keeps drawing. Keys are also ignored while the focus is in a
  box or on a button outside the game.
- **Taken out:** the debug panel, URL flags, fixtures and round log; the service worker and app manifest; links to
  GitHub, itch.io and sharing, and the install bits; save export, import, backups, "restore backup", the second-tab
  guard and the "copy save" button; the balance tools, scripts and tests.
- **Kept as it was:** the seven maps, props, upgrades, helper holes, abilities, Dark Matter tree, Singularity,
  skins, Gulpedia, Casual Tour, settings (with "Reset progress" behind its confirm), the WebGL 2 check and the error
  screen (now inside the root).
- **Words:** the trophies are called "Snack medals" (so they don't clash with the site's trophies; the icon is a medal).
  New text is plain New Zealand English for ages 7 to 11; the rest keeps the original's words.
- Hub adds a "Change map" button under the map name (Classic, once the Maps tab shows) that opens the Maps tab; the tab icons have no names on phones.
- Upgrades, Helpers, Abilities and the Dark Matter tree have a Buy ×1 / Buy max switch (James, 19 Dec 2026; one remembered choice): max buys every level the cash (or DM) covers, for one maths question.
- Vortex and Mega Mouth cards have an Auto on/off toggle (James, 20 Dec 2026): when on, the ability fires itself whenever it is ready in a round; its round button shows AUTO.
- Dark Matter tree caps raised (James, 20 Dec 2026): Event Horizon 25, Dense Core 20, Head Start 10, Quantum Helpers 4, Gravity Well 10.
- 10 rounds a day (James, 20 Dec 2026): the server counts each round start; the hub shows "N rounds left today", and the shop keeps working when they run out.
