# Snack Hole (the `snack` game's 3D world)

This folder is an adapted copy of **Snack Hole** by SamadiPour, https://github.com/SamadiPour/snack-hole-game, used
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
| `snack.css` | `src/ui/styles.css` |
| `music/*.mp3` | `public/music/` |
| `ui/root.ts`, `index.ts` | new: where the game's parts live, and `startSnackHole(container, savedText, hooks)` for the React page |

Music (CC0, from OpenGameArt, re-encoded by the original author): Sunny Suburb "Happy Clappy Loop" by OwlishMedia;
Happy Farm "Gone Fishin'" by Memoraphile @ You're Perfect Studio; Downtown "Funked Up" by Joth; Harbor "Happy Vibes" by
Ruskerdax; Airport "Funky House" by Of Far Different Nature; Spaceport "Joyfully" by MintoDog; Moon Base "Cosmic
Navigation" by Synth-thetic.

The `.ts` files are the original's strict TypeScript, not shortcut-typed.

## What changed

- **One game per call, no globals.** `startSnackHole` makes a `.sn-root` element in the container with the canvas
  (`#sn-game`) and the screen layer (`#sn-ui`) inside it; `destroy()` stops the loop, removes every window and document
  listener, frees the renderer, the shared prop shapes and the picture-maker, stops the sound and removes its elements.
  Nothing is built at import time. One game runs at a time (a few small pieces of state are shared by the folder).
- **Mounts in a container**, sized by a ResizeObserver on the container. Pixel ratio at most 2. The toasts, dialogs,
  joystick and error screen are all inside the root; the original's `body` classes (`in-round`, `abilities-left`) are on
  the root as `sn-in-round` and `sn-abilities-left`. Touch and mouse steering use the canvas box, not the window.
- **Styles** are `snack.css`: every rule is under `.sn-root`, every class, id and animation name starts with `sn-`, and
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
