# Citty 3D world

The 3D world of **Citty** (the cat, the night city, its monsters, bosses, code locks, shard guardians, compass, sounds),
ported from <https://github.com/r4nt/citty> (MIT, Copyright (c) 2026 Manuel Klimek; see `LICENSE-citty.txt`).
Models are Kenney's (CC0) in `public/citty/kenney/` (licences included there). Only the world is here: the story, maths,
spellbook and dialogue UI are written by the hub.

Mount it: `const c = startCitty(container, { onDistrictChanged, onKeeperSpeech, onInteractableChanged })`, then drive
`c.game` (`setMonsterLives`, `defeatMonster`, `setCompassObjective`, ...). `c.destroy()` removes everything it added.
`MONSTER_SPECS` lists the roaming monsters (id, archetype, name, baseLife, district).

## What changed from the original

- English only: `text.ts` keeps the `{ de, en }` data and `pick()` returns `en`.
- Six spell schools (`schools.ts`) instead of maths skill tracks; `getMonsterAffinity` returns weak/immune schools
  (never immune to `spark`). `scaleMonstersForTracks` is gone; use `setMonsterLives({ id: life })`.
- No telemetry and no auto-update checker.
- Sound goes through the hub's shared player (`src/lib/audio.ts`); `setMuted()` added.
- Models load from `${BASE_URL}citty/kenney/...`.
- `startCitty()` (index.ts) builds the canvas and touch controls (`ct-` classes, `world.css`); the game listens through
  one AbortController and sizes itself to its container (`resize()`); `dispose()` frees everything.
- New: `respawnMonsters()`, `setMuted()`, `isMuted()`, `resize()`; monster spec data is exported from `city.ts`.
- The Lilita One font is not used by the world itself (the floating badges use the system font), so it is not included.
