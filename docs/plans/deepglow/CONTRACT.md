# Deepglow: build contract (for the thread and helpers building it)

Read first: `docs/DEEPGLOW-PLAN.md` (what the game is), `docs/game-guide/README.md` (rules + checklist), and the example game
**Falcon Flight**, which Deepglow copies file for file for all its plumbing: `shared/falcon/`, `supabase/functions/falcon/`,
`src/games/falcon/`, `preview/falcon/`, `supabase/migrations/20261217151112_falcon.sql` (+ `_falcon_rewards.sql` for
trophies), `docs/plans/falcon/CONTRACT.md`. **Leave out everything Falcon added after its first build:** Boss Rush / Endless
modes (`modes.ts`), Far Islands, paint jobs, magnet, tail gun, hazards.

The game itself is ported from **WYRDLOOM** (MIT), cloned read-only at `/tmp/ext/wyrd/wyrdloom` (if missing:
`git clone --depth 1 https://github.com/Ryvos/wyrdloom /tmp/ext/wyrd/wyrdloom`). Every file that ports wyrdloom code starts
with a header line `// Ported from WYRDLOOM <path> (MIT, (c) 2026 WYRDLOOM contributors; see shared/deepglow/WYRDLOOM-LICENSE.txt).`
Wyrdloom uses `seedrandom` and PixiJS: **don't add either** (no new dependencies). Use our own integer RNG and Canvas 2D.

Id `deepglow`, name **Deepglow**, guide character **Pip** (a glow-worm), critters **Gloomlings**, CSS prefix `.dg-`, card
group `'easy-maths'`. Migration `supabase/migrations/20261218013440_deepglow.sql`.

## Files and owners

| Area | Files | Owner |
|---|---|---|
| Rules | `shared/deepglow/` WYRDLOOM-LICENSE.txt, config.ts, rng.ts, iso.ts, pathfinding.ts, procgen.ts, floors.ts, heroes.ts, loot.ts, camp.ts, engine.ts, bot.ts, collection.ts, maths.ts, server.ts, memoryServices.ts, deepglow.test.ts; `scripts/deepglow-sim.mjs` | helper A |
| Server + DB | `supabase/functions/deepglow/` handler.ts, entry.ts, handler.test.ts; the migration; `supabase/tests/database/deepglow.test.sql`; `src/games/deepglow/backend.ts`, `serverBackend.ts`, `trial.ts`, `api.ts`, `teacher.ts`, `teacherData.ts`, `TeacherDeepglow.tsx` | helper B |
| Screens | `src/games/deepglow/` (all the rest), `preview/deepglow/` | helper C |
| Shared one-liners, docs, voice, art plan, merge | registry test, unlimited, Games switch list, SkillMap, package.json, privacy, news | main thread |

Never touch shared code from a helper (`shared/maths/`, `src/maths/`, `src/components/`, `src/styles.css`, `shared/kit/`,
`src/kit/`, `supabase/functions/_shared/`, other games). Never commit `supabase/functions/deepglow/index.ts`. Don't run
`git push`, don't merge `main`: the main thread does git. Commit your own files on the current branch only when told.

## Determinism (critical, same as Falcon)

The browser plays a floor live; the server replays the same commands with `replayRun` and must get the same result on
Safari/iPad and in Deno. Only `+ - * /`, `Math.sqrt`, `Math.floor/round/ceil/abs/min/max/sign`, integer maths. **No
`Math.sin/cos/tan/atan2/exp/log/pow`, no `Math.random`, no `Date`.** Iterate arrays in index order, never over `Object.keys`
of a map built at runtime unless sorted. Randomness from `rng.ts`: `hashSeed(text) -> uint32` (FNV-1a) and
`makeRng(seed: number) -> { next(): number /* [0,1) */, int(n): number, pick<T>(xs): T }` (mulberry32 written with `| 0`,
`>>> 0`, `Math.imul`). A floor's layout and critters come from `makeRng(hashSeed('deepglow-floor-' + n))` (same every time,
so pupils can learn it); loot comes from the **run seed** (server-made) and the chest's index.

## Rules (shared/deepglow)

### Ported pieces (helper A)
- `iso.ts`: wyrdloom `src/engine/iso.ts` as is (TILE_W 64, TILE_H 32, tileToScreen, screenToTile, roundTile, depthFor).
- `pathfinding.ts`: wyrdloom A* (4-connected, Manhattan) as is, plus `findPath(grid, start, goal, maxNodes = 4096)` cap.
- `procgen.ts`: wyrdloom BSP room-and-corridor generator with its flood-fill validator, on our `rng.ts`. `generateDungeon({ w,
  h, seed: number, rooms })` -> `DungeonMap { w, h, tiles: Uint8Array (0 wall, 1 floor), rooms: Rect[], entrance: Rect, boss:
  Rect, corridors: Array<{x,y}[]> }`. Map at most 48 x 48.
- `loot.ts`: wyrdloom's loot roller cut down (`src/systems/loot.ts`, `data/items.json`, `data/affixes.json`): slots
  `weapon | armour | charm`; rarities `common | magic | rare | epic` (affix counts 0, 1, 2, 2 with a bigger roll); bases by tier
  1 to 4 (weapons: Rusty Dagger, Iron Sword, Steel Blade, Glow Blade; armour: Padded Tunic, Chain Vest, Plate Coat, Crystal
  Mail; charms: Tin Charm, Silver Charm, Gold Charm, Glow Charm). Affix stats: `power`, `health`, `speed` (percent), `luck`
  (percent more gems). Kid-friendly names only (prefix "Sharp", "Mighty", "Sparkly"…; suffix "of the Bear", "of Speed",
  "of Luck", "of the Glow"…). `rollLoot(runSeed: string, chest: number, floorN: number, bossChest: boolean) -> Item`.
  `Item { id: string /* runSeed:chest */, slot, rarity, tier, name, power, health, speed, luck }`. Rarity odds improve with
  floor; a boss floor's last chest is rare or better. `salvageValue(item)` 5 / 15 / 40 / 100.

### config.ts (every tuning number)
`STEPS_PER_SECOND = 30`, `MAX_RUN_STEPS = 10 * 60 * 30`, `MAX_INPUT_TEXT = 200_000`, hero speed (tiles/s), attack
ranges/cooldowns, critter defs, boss defs, `FIRST_RUN_FLOOR = 30` (health can't drop below 30 on the first run), `QUIET_S = 20`
on floor 1, `GENTLE_DAMAGE = 0.5`, `GENTLE_SPEED = 0.8`, medal rates `SILVER_RATE 0.6`, `GOLD_RATE 0.85`, `GOLD_HEALTH 0.5`,
`POINTS = { finish: 2, firstClear: 5, newGold: 3 }`, `POINT_RUNS_A_DAY = 10`, `RUNS_A_DAY = 10`, `GEMS_A_DAY = 600`,
`REPLAY_SHARE = 0.25`, `CHEST_CONSOLATION = 5`, `DOOR_TRIES = 3`, `POTION_HEAL = 0.4`, `POTION_CAP = 3`, `BAG_SIZE = 20`,
`BOSS_STUN_HIT = 0.25` (of max hp).

### heroes.ts
`HeroId = 'knight' | 'mage' | 'guardian'`. Per hero: base hp, power, attack range (knight/guardian 1.3 tiles, mage 4.5),
attack cooldown, projectile or not, two skills `{ id, name, cooldownS, kind }`: knight `spin` (hits all within 1.6) + `dash`
(jumps up to 3 tiles toward nearest critter and hits it), mage `nova` (hits all within 2.5 and slows them 3 s) + `blink`
(teleports 3 tiles away from the nearest critter, along a walkable line), guardian `bash` (big hit + stun 2 s on nearest in 1.6)
+ `heal` (+30% health). Skill names/words in `src/games/deepglow/words.ts` for the screens.

### floors.ts
`FloorDef { n, id: String(n), name, cave: 1|2|3, rooms, chests, doors: 1|2, critters: Array<{ kind, count }>, boss?: BossKind,
news, quiet }` for the 12 floors in the plan (section 2). `CAVES = [{ n: 1, name: 'Mossglow Caves' }, { n: 2, name: 'Crystal
Deep' }, { n: 3, name: 'Ember Depths' }]`. `floorById(id)`.

`buildCourse(def, gentle) -> Course`:
```ts
interface Course {
  def: FloorDef; gentle: boolean;
  map: DungeonMap;
  start: { tx: number; ty: number };          // entrance room centre
  stairs: { tx: number; ty: number };         // in the boss/last room; hidden on boss floors until the boss falls
  critters: Array<{ kind: CritterKind; tx: number; ty: number; room: number }>;  // index order = id order
  chests: Array<{ tx: number; ty: number; room: number }>;   // chest index = position here (NOT opening order)
  doors: Array<{ tx: number; ty: number }>;   // corridor tiles next to a room, unwalkable until opened
  boss: { kind: BossKind; tx: number; ty: number } | null;
  damageScale: number; speedScale: number;    // gentle 0.5 / 0.8
  quietSteps: number;
  slots: SlotPlan;                            // from maths.ts
}
```
Every floor must be clearable: stairs reachable from start with every door open; chests and critters on floor tiles, not on
doors, start or stairs; nothing in the entrance room on floor 1 except the 3 sleepy slimes it shows. Tested for all 12.

### maths.ts
Question slots for a run, in this fixed order: chests `0 .. c-1` (by chest index), doors `c .. c + 3d - 1` (door k's tries
are `c + 3k + try`), boss stuns after that (`phases - 1` slots: one per phase line). `slotPlan(course) -> { chests, doors,
doorTries: DOOR_TRIES, boss, total }`, `slotOf(plan, kind, index, try?)`, `rightFrom(marks, total, maths) -> boolean[]`
(marked right counts; wrong or never answered counts wrong; maths off: every slot right).

### camp.ts (Falcon's gear.ts)
`Upgrade = 'power' | 'health' | 'lantern' | 'potion'` with levels and prices as the plan's section 3. `CampState { hero:
HeroId, heroesPicked: boolean, power: 1..5, health: 1..5, lantern: 1..3, potions: 0..3, equipped: { weapon: string|null,
armour: string|null, charm: string|null } }`. `Loadout { hero, power, health, lantern, potions, items: Item[] /* equipped */ }`
and `statsOf(loadout) -> { maxHp, power, speed, luck, lanternR }`. `buyUpgrade(p, id)`, `equipItem(p, itemId)`,
`unequip(p, slot)`, `salvage(p, itemId)` (never an equipped item), `pickHero(p, hero)` -> `Progress | CampRefusal`
(`{ refused: 'unknown' | 'maxed' | 'gems' | 'not-owned' | 'equipped' }`).

### engine.ts
- Fixed step 1/30 s. Positions are floats in tile units (`x, y`; tile = round). The hero follows an A* path; critters chase
  with A* (recomputed at most every 10 steps, capped nodes) when awake; asleep critters wake when the hero is within their
  `wake` radius or hit. Wyrdloom's AI (`src/systems/ai.ts`) and combat (`src/systems/combat.ts`) are the starting point.
- **Commands** (one per step at most; 0 = none): `TAP = 1 + tx + ty * 64`; `SKILL_1 = 5001`, `SKILL_2 = 5002`, `POTION =
  5003`. A tap on a critter (within 0.7 of its position: the engine finds the nearest live critter to the tapped tile) sets it
  as the target: walk into range and attack until it pops. A tap on a chest or door walks next to it and then opens/asks. A
  tap on stairs walks there. Anything else walks there (nearest walkable tile if a wall). `makeTap(tx, ty)`.
  `encodeInputs(cmds: Array<[step, cmd]>) -> string` (`step:cmd` base 36, comma separated, steps rising),
  `decodeInputs(text) -> Array<[number, number]> | null` (null when malformed, steps not rising, past `MAX_RUN_STEPS` or text
  over `MAX_INPUT_TEXT`).
- **Questions pause the run.** Opening a chest, trying a door or a boss reaching a phase line sets `s.pending = { kind:
  'chest' | 'door' | 'boss', slot, index, x, y }` and emits a `question` event; `stepRun` does nothing while `s.pending` is set
  (returns []). `resolveQuestion(course, s, right) -> RunEvent[]` applies it: chest right = loot (`rollLoot(s.seed, index,
  …)`, pushed to `s.loot`; one chest in 4 gives a potion instead when potions < cap… keep it simple: chests always loot, a
  potion drops from every 5th critter popped); chest wrong = `CHEST_CONSOLATION` gems; door right = open; door wrong = try+1,
  open anyway at `DOOR_TRIES`; boss right = `BOSS_STUN_HIT` of max hp; boss wrong = nothing. The live browser must not step
  again until resolved. `replayRun` resolves straight away from the server's marks.
- Damage: critter hits × `damageScale`; after a hit the hero is safe for 0.6 s. On the pupil's first run (`opts.firstRun`)
  health never drops below `FIRST_RUN_FLOOR`; floor 1 critters don't attack for `QUIET_S`.
- Gems: each popped critter drops its gems (× (1 + luck%)), counted when popped. `s.gems`.
- **Clear:** hero stands on the stairs (boss floors: after the boss falls) -> outcome `'cleared'`. **Fainted:** hp 0 ->
  `'fainted'`. Run longer than `MAX_RUN_STEPS` -> `'fainted'`.
- Medal: bronze cleared; silver `popped / poppable >= 0.6`; gold `>= 0.85` and hp ≥ half and not gentle (poppable = every
  critter in the course + summoned ones; boss not counted).
- `RunState` holds at least: `step, seed, x, y, hp, maxHp, target, path, cooldowns, critters (id, kind, x, y, hp, maxHp,
  awake, alive, stunUntil, slowUntil, facing), shots (enemy pebbles: x, y, vx, vy), doorsOpen: boolean[], doorTries: number[],
  chestsOpen: boolean[], revealed rooms: boolean[], boss state (hp, maxHp, phase, move, stunned), potions, gems, popped,
  poppable, loot: Item[], outcome: 'playing' | 'cleared' | 'fainted', pending, flawless (no damage taken), potionsUsed`.
- Exports (keep stable): `newRun(course, loadout, opts: { seed: string; firstRun?: boolean }) -> RunState`,
  `stepRun(course, s, cmd, ctx?) -> RunEvent[]`, `resolveQuestion(course, s, right) -> RunEvent[]`,
  `replayRun(course, loadout, cmds, rights: boolean[], opts) -> { valid, state, steps }`, `medalFor(s, course)`,
  `encodeInputs`, `decodeInputs`, `makeTap`, `stateKey(s)`, plus small read helpers the screens need (`heroTile`,
  `isWalkable(course, s, tx, ty)`, `skillReady(s, k) -> 0..1`, `bossBar(s)`).
  `RunEvent { kind: 'step' | 'hit' | 'hurt' | 'pop' | 'gem' | 'potion' | 'skill' | 'question' | 'loot' | 'door' | 'chest' |
  'boss-in' | 'boss-phase' | 'boss-down' | 'room' | 'clear' | 'faint' | 'shot', x, y, amount?, id?, text? }` (text = what the
  screens can show, e.g. a loot name).

### bot.ts
A simple player: fight the nearest awake critter, else walk to the nearest unopened chest, else the nearest closed door (on
the way to the stairs), else the stairs; drink a potion under 35%. Tests fail unless the bot **clears every floor** with the
starting camp (each hero) in gentle mode, and with a mid camp (power 3, health 3, a rare weapon) in normal mode, with every
answer right and with every answer wrong. Floors 1 to 3 must be cleared with the starting camp in normal mode too.
`scripts/deepglow-sim.mjs` (copy falcon-sim): every floor, each hero, gems, pop rate, time, health left.

### collection.ts (Falcon's collection.ts)
Saved JSON names read by the database's achievement counts, so keep them: `floors."1".."12".{ clears, best, medal, bestGems }`,
`gems` (to spend), `gemsTotal`, `popped`, `chests`, `epics`, `flawless`, `upgrades` (bought), `heroesCleared: HeroId[]`,
`guideDone`, `firstClearDay`, `camp: CampState`, `bag: Item[]`, `gemsBanked { day, n }`, `runs`, `ask`. Functions as Falcon's
(`floorRecord, floorsCleared, golds, bossesBeaten, floorOpen, opensTomorrow, gemsLeftToday, addRun, buy/equip/unequip/
salvage/pickHero, readProgress, publicProgress, nextStep`). `addRun` adds the run's loot to the bag (over `BAG_SIZE`: the
lowest-value new items are salvaged straight away and counted), counts epics found.

### server.ts (`handleDeepglow(services, player, body)`), copy Falcon's without modes
- `load` -> `{ enabled, maths, gentle, unlimited, double?, progress, today, opensTomorrow, nextStep, pointRunsLeft, goesLeft,
  gemsLeftToday }`
- `start {floor, gentle}` -> `{ seed, floor, gentle, maths, loadout, questions: PublicQuestion[], firstRun }` (one question per
  slot in `slotPlan`; none with maths off).
- `answer {seed, slot, value, ms}` -> `{ correct, answer }` (marks once, records `once = seed:slot`).
- `finish {seed, inputs}` -> `{ valid, outcome, medal, gems, gemsBanked, popped, poppable, loot: Item[], hpLeft, unlocks,
  progress }`.
- `shop`: `{ask: upgrade}` -> `{ ask, item }` (maths off: buys at once), `{answer, ms}` -> `{ correct, answer, bought,
  progress }`, `{equip: itemId}`, `{unequip: slot}`, `{salvage: itemId}`, `{hero: id}` -> `{ progress }`.
- `guide` -> `{ progress }`.
`DeepglowServices` = Falcon's `FalconServices` with the names changed. Settings from `settings_of`: `deepglow_enabled`,
`deepglow_maths` (parseMathsSwitch), `deepglow_gentle`, `turnDay(row, 'deepglow')`.

## Database (one migration, `20261218013440_deepglow.sql`, helper B)

Copy `20261217151112_falcon.sql` (and the trophy part of `20261217185514_falcon_rewards.sql`) and change names:
`deepglow_saves`, `deepglow_runs` (`floor text, gentle, loadout jsonb, questions jsonb, marks jsonb, open, inputs, outcome,
medal, gems, gems_banked, popped, poppable, loot jsonb, hp_left`), functions `deepglow_load`, `deepglow_runs_today`,
`deepglow_start`, `deepglow_run`, `deepglow_claim`, `deepglow_finish`, `deepglow_save_progress`; class settings
`deepglow_enabled boolean not null default true`, `deepglow_maths text not null default 'on'`, `deepglow_gentle boolean not
null default false`, `teacher_set_deepglow()`; `hub_games` row; measures and the 12 achievements (plan section 5); two
`trophy_types` (`deepglow-trophy`, `golden-lantern`) with the trigger; `teacher_progress_other_games` block (**newest**
body); `teacher_set_unlimited_today()` (**newest** body + `'deepglow'`); revoke/grant block. Check each shared body you copy is
the newest: `grep -l "function public.<name>" supabase/migrations/*.sql | tail -1`. Site Pulse: if Falcon needed
`20261217161020_falcon_pulse.sql`, Deepglow needs the same in a second migration (`pulse_plays` newest body + deepglow).

## Screens (src/games/deepglow, helper C)

Full window (`.dg-window`), Canvas 2D isometric renderer, camera following the hero, map edge to edge at any screen shape.
Drawn stand-in art ported from wyrdloom's `src/fx/tiles.ts`, `sprites.ts`, `npc_sprite.ts`, `ground_item.ts`,
`damage_popup.ts` (Pixi Graphics calls turned into canvas paths), made friendly and bright: mossy green / crystal blue / ember
orange floor diamonds per cave, chunky wall blocks, round cute critters with big eyes, a hero per class, chests, rune doors,
glowing stairs, lantern darkness (radial gradient cut out of a dark layer), glow-worm dots. Painted pictures replace them when
present (`art.ts` lists optional files under `art/paint/…`, like Falcon's). Screens: Map (cave path, 12 floors over 3 caves,
opens-tomorrow, next-step line, ⌂ Hub + sound), Hero pick (first time), Camp (Smith upgrades with Buy -> QuestionModal;
bag grid with rarity colours + shapes, equip/unequip/salvage; hero swap; Go down), Play (HUD hearts, gems, potions, 2 skill
buttons with cooldown rings, pause, tap to walk, chest/door/boss -> QuestionModal, boss title card + bar, loot popup), Results
(medal, gems count-up, popped %, loot found, Next floor / Camp / Map), How to play (numbers from config), guided first go with
**Pip** (`Pip.tsx`, `hints.ts`), first-time tips, keys (1, 2 skills, Q potion, P/Esc pause, arrows/WASD one tile). Pause when
hidden. Reduced motion respected. `GameMusic` with `game-deepglow.mp3` if present. `words.ts` + `voiceLines.ts` (copy
Falcon's). `index.tsx` GameDefinition copied from Falcon's (order: 10 more than the highest now; `on: deepglowOn` from
`switch.ts`, `DEEPGLOW_ON = false` until the switch-on PR).

## API notes (helper A, rules: additions to the shapes above; nothing above was renamed)

- **Commands:** `QUIT = 5004` (config) ends the run as `'fainted'` at that step (the screens' Leave button; gems and loot kept,
  `s.quit = true`). Send it rather than stopping the inputs, so the replay ends where the pupil left. `tapTile(cmd)` reads a tap.
- **`newRun` opts** also take `maths?: boolean` (default true). Off: every question is answered right at once (no `pending`, no
  `question` event). The server passes `run.maths`; the screens should pass the class's maths switch.
- **RunState extras:** `target` is a critter id (index in `s.critters`) or `BOSS_TARGET` (-1); `intent` (`chest | door | stairs |
  walk`); `facing`; `bolts` (mage ice bolts); `trails` (imp fires: draw a small flame, they sting); `chestRight` (null: not opened);
  `stairsShown`; `quit`; `nextId`. Critter: `windupAt > step` = winding up a hit (show it); hopper `act` 1 = crouching with its
  landing spot at `ax, ay` (draw a ring there), 2 = in the air; bones `downUntil > 0` = lying down (gets up once); `sleepy` =
  floor 1's entrance slimes; `summoned` = called by the Mushroom King. Boss: `tele[]` rings `{ kind, x, y, r, from, at }` to draw
  from `from` until `at` (they land at `at`); `hidden` = the Wyrm burrowed; `stunUntil > step` = dazed; `move`.
- **`bossBar(s)`** -> `{ kind, name, hp, maxHp, phase, phases, lines (phase lines as shares, e.g. [0.5]), alive } | null` (null
  until the boss wakes when the hero walks into its room: event `boss-in` with `text` = its name). `bossName(kind)`.
- **Course extras:** `doors[k].room` (the room it opens into), `critters[i].sleepy`. On a boss floor the **last chest** is in the
  boss room and stays shut until the boss falls (a tap gives a `chest` event with `text: 'locked'`, nothing pending).
  `checkCourse(course)` lists problems (tests). `floorByN(n)`.
- **Event texts:** `chest` 'open' | 'locked'; `door` 'open' | 'crack' (opened after 3 wrong); `potion` 'drink' | 'heal' (Glow
  Heal) | 'found' (every 5th critter popped); `skill` the skill kind ('spin' …) or 'summon' (boss); `hurt` the source (critter
  kind, 'pebble', 'shard', 'fire', a boss move); `faint` 'quit' | 'time' | none; `hit` with `text: 'weak spot'` for the boss
  question's big hit, `'up'` when rattle-bones get up; `step` = the hero stepped onto a new tile (footsteps); `question` has
  `id` = slot, `text` = kind.
- **camp.ts:** `Loadout = { hero, power, health, lantern, potions, items: Item[] }`; `startLoadout(hero)`, `loadoutFrom(camp,
  bag)`, `fixCamp(raw)`, `emptyCamp()`, `UPGRADES` (`{ id, name, prices, max, what }`), `upgradeById`, `levelOf`, `nextLevel`,
  `priceOf(camp, id)` (null: maxed). `statsOf` adds hero bonus (Mage −10 hearts, Guardian +30) and items.
- **collection.ts:** `buy(p, upgrade)` (counts `upgrades`), `equip`, `unequip(p, slot)`, `salvage`, `pickHero` (contract
  names; camp.ts has the plain `buyUpgrade/equipItem/unequip/salvage/pickHero` on any `{ gems, camp, bag }`). `betterItem(p)`.
  `RunSummary { floor, hero, maths, gentle, outcome, medal, popped, poppable, gems, chestsOpened, loot, potionsLeft, flawless }`.
  `Unlocks { firstClear, newBest, newGold, newMedal, newFloor, floorTomorrow, bossDown, fainted, gemsEarned, gemsBanked, replay,
  capped, salvaged, salvageGems }`. Potions left at the end of a run go back to `camp.potions`; loot is kept even when fainted.
  `Ask = { upgrade, question, at }`.
- **server.ts:** shop answers are `{ answer: value, ms }` (as Falcon); every shop reply is `{ progress, item?, ask?, correct?,
  answer?, bought? }` (`item` = the upgrade id). `FinishedRun = { inputs, outcome, medal, gems, gemsBanked, popped, poppable,
  loot, hpLeft }` (the `deepglow_runs` columns). Refusal codes: `unknown`, `maxed`, `gems`, `not-owned`, `equipped`, plus
  Falcon's `locked`, `turns`, `off`, `busy`, `again`, `not-yours`, `ended`, `not-done`, `too-fast`, `no-ask`, `bad`.
- **loot.ts extras:** `itemScore(item)`, `isItem(v)`, `rarityWeights(floor, bossChest)`, `BASES`, `PREFIXES`, `SUFFIXES`, `RARITIES`.
- **bot.ts:** `botRun(course, loadout, { right, firstRun, maths, seed, maxSteps, every }) -> { cmds, state, rights }`,
  `midLoadout(hero)`, `botDecide`, `newMemo`.
- **Deeper floors (stage 4):** `floors.ts` `DEEPER` (12 more `FloorDef`s, `n` 13 to 24, `id` "13" to "24", `base` = the floor
  k whose course it is, `name` "Deeper: <name>", `quiet` false) and `ALL_FLOORS` (all 24); `FLOORS` is still the 12, so golds,
  bosses and Golden Lantern keep meaning floors 1 to 12. `floorById` / `floorByN` look in `ALL_FLOORS`. `isDeep(def)`,
  `floorTitle(def)` ("Floor 4: Boss: Mushroom King" / "Deeper 4: Mushroom King"), `floorTier(def)` -> `{ growthN, lootN, hp, damage,
  gems, bossHp, bossDamage }` (all 1 and the floor's own n on floors 1 to 12; `DEEP` in config.ts on deeper ones), which the engine
  uses for critter and boss stats, boss gems and the loot floor. A deeper course is built from its base floor's seed (same rooms)
  with `ceil(count × 1.25)` of each critter kind. `collection.ts`: `floorOpen` / `opensTomorrow` / `addRun` run over all 24 (deeper
  1 follows floor 12, one a day); `deeperCleared(p)`, `deeperGolds(p)`, `deeperOpen(p)` (floor 12 cleared), `goDownLine(def)` ("Go
  down to floor 3: …" / "Go deeper: Deeper 3, …"); `nextStep` points on into the deeper floors. `bot.ts` `strongLoadout(hero)`.
  The server takes `floor` "13" to "24" (or 13 to 24) like any other floor. Database: `deepglow_counts` adds `deepglow_deeper` and
  `deepglow_deeper_golds`; trophy `deep-delver` (steps 1 to 3 at 4, 8 and 12 deeper floors cleared).
- **memoryServices.ts** is Falcon's (defaults `now = Date.now`, `random = Math.random` when not passed; the engine never uses either).

## Art files

Painted pictures are optional: until a file exists the canvas draws its code stand-in (src/games/deepglow tiles.ts, sprites.ts,
items.ts), so nothing waits for art. Put them in `src/games/deepglow/art/paint/`, all `.webp` (`art.ts` finds them):

- `back/map.webp`, `back/camp.webp`, `back/title.webp` (plus optional `-800` phone sizes): the cave map, the camp, and behind How
  to play, the hero pick and the results.
- `tiles/<cave>-floor.webp` (one 2:1 floor diamond, 128 x 64) and `tiles/<cave>-wall.webp` (one wall block, 128 wide), for
  `<cave>` = `mossglow`, `crystal`, `ember`.
- `heroes/knight.webp`, `heroes/mage.webp`, `heroes/guardian.webp` (standing, facing down-right).
- `critters/<kind>.webp` for `slime`, `bat`, `hopper`, `crab`, `wisp`, `imp`, `bones`, `archer`.
- `bosses/king.webp`, `bosses/wyrm.webp`, `bosses/golem.webp`.
- `props/chest.webp`, `props/chest-open.webp`, `props/door.webp`, `props/stairs.webp`.
- `items/<slot>-<tier>.webp`: square loot icons, slot `weapon`, `armour` or `charm`, tier 1 to 4 (12 files).
- `guide/pip.webp`: Pip the glow-worm's face.
