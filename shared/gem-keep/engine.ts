/**
 * The Gem Keep simulation. Pure: no screen, no React, no clock. `act` makes one of the
 * player's moves, `step` moves the world on by one sixtieth of a second. Randomness comes
 * from a seeded generator kept in the state, so the same seed and the same moves on the same
 * steps always give the same game (which lets the server replay a run later if it needs to).
 *
 * Both functions change the state they're given, for speed: a level is about 40,000 steps.
 * What happened in a step (shots, hits, kills) is added to `state.events` for the screen to
 * show; the screen empties it.
 */
import { BOSSES, CAVE, ENEMIES, GEM, HEALTH_PER_WAVE, KEEP_HEALTH, MANA, MATHS, SPECIALS, STARS, STEP, TOWER, type EnemyKind } from './config';
import { BASIC_COLOURS, bookKey, combineCost, combined, combineProblem, shotStats, type Colour, type Gem, type ShotStats } from './gems';
import { groundOf, pathShape, pointAlong, type Ground, type LevelData, type PathShape, type Tile } from './level';

export type Targeting = 'first' | 'strongest';
export type Phase = 'build' | 'wave' | 'won' | 'lost';

export interface Tower {
  x: number;
  y: number;
  level: number;
  gem: Gem | null;
  targeting: Targeting;
  /** Seconds until it can fire again. */
  cooldown: number;
  /** In the Gem Thief's smoke: can't fire until then (game seconds). */
  stunnedUntil?: number;
  /** An Amplifier: holds no gem, makes the towers next to it hit harder. */
  amp?: true;
}

export interface Enemy {
  id: number;
  kind: EnemyKind;
  path: number;
  /** How far along its path, in tiles. */
  distance: number;
  x: number;
  y: number;
  health: number;
  maxHealth: number;
  /** Share of speed taken away, until `slowUntil`. */
  slow: number;
  slowUntil: number;
  poisonPerSecond: number;
  poisonUntil: number;
  /** Shell beetles: the shell is still on (half damage). */
  shell?: boolean;
  /** Rockjaw: underground (can't be shot) until then; `dug` once he has. */
  hiddenUntil?: number;
  dug?: boolean;
  /** The Gem Thief's next smoke bomb (game seconds). */
  nextSmoke?: number;
}

export interface Projectile {
  x: number;
  y: number;
  target: number;
  stats: ShotStats;
  colours: Colour[];
}

export type GameEvent =
  | { type: 'shot'; x: number; y: number; colours: Colour[] }
  | { type: 'hit'; x: number; y: number; colours: Colour[]; crit: boolean; splash: number; splashRadius: number }
  /** Purple lightning jumping from one enemy to the next. */
  | { type: 'zap'; from: { x: number; y: number }; to: { x: number; y: number } }
  | { type: 'split'; x: number; y: number }
  | { type: 'crack'; x: number; y: number }
  | { type: 'dig'; x: number; y: number; up: boolean }
  | { type: 'smoke'; x: number; y: number; radius: number }
  | { type: 'stolen'; gem: Gem | null }
  | { type: 'lava'; x: number; y: number; radius: number }
  | { type: 'cleared'; x: number; y: number; right: boolean }
  | { type: 'kill'; x: number; y: number; kind: EnemyKind; mana: number }
  | { type: 'leak'; kind: EnemyKind; damage: number }
  | { type: 'wave-start'; wave: number; surge: number }
  | { type: 'well'; correct: boolean; mana: number; streak: number }
  /** All of a Mana Well round right: a free gem dropped into the bag (none when the bag is full). */
  | { type: 'chest'; gem: Gem | null }
  | { type: 'keep-low' }
  | { type: 'shield'; healed: number }
  | { type: 'wave-clear'; wave: number; mana: number }
  | { type: 'won'; stars: number }
  | { type: 'lost' };

export interface GameState {
  level: LevelData;
  /** Purple gems, the Amplifier and grades 6 and 7 are open (World 2, or World 1 once level 11 is won). */
  extras: boolean;
  /** The top grade a gem can reach here. */
  maxGrade: number;
  ground: Ground[][];
  paths: PathShape[];
  step: number;
  /** Seconds of play (steps × STEP). */
  time: number;
  phase: Phase;
  /** Waves started so far. */
  wave: number;
  mana: number;
  keep: number;
  towers: Tower[];
  inventory: (Gem | null)[];
  enemies: Enemy[];
  projectiles: Projectile[];
  /** Enemies still to come this wave, soonest first. */
  spawns: { at: number; kind: EnemyKind; path: number }[];
  stars: number;
  /** Mana Well questions left before the next wave. */
  wellLeft: number;
  /** Right answers in a row at the Mana Well. */
  wellStreak: number;
  /** Right answers in this break's Mana Well round (all of them right drops the Lucky chest). */
  wellRoundRight: number;
  /** Extra damage this wave from the Wave Gate (0.25 = +25%). */
  surge: number;
  /** 'ready' until the Keep first drops low; then 'offered' until the student answers; then 'used'. */
  shield: 'ready' | 'offered' | 'used';
  nextId: number;
  /** The random generator's state (mulberry32). */
  random: number;
  /** Lava vents on the board, each with its next puff (game seconds). */
  vents: { x: number; y: number; next: number }[];
  events: GameEvent[];
  stats: {
    kills: number;
    leaked: number;
    manaEarned: number;
    manaSpent: number;
    /** Mana from the Mana Well. */
    wellMana: number;
    wellAsked: number;
    wellRight: number;
    /** Every gem made this level, as Gem Book keys ("red+blue:3"), each once. */
    made: string[];
  };
}

/** Where a gem is: an inventory slot, or the tower on a tile. */
export type GemPlace = { slot: number } | { x: number; y: number };

export type Action =
  | { type: 'build'; x: number; y: number; amp?: boolean }
  | { type: 'upgrade'; x: number; y: number }
  | { type: 'targeting'; x: number; y: number; mode: Targeting }
  | { type: 'create'; colour: Colour }
  | { type: 'place'; slot: number; x: number; y: number }
  | { type: 'take-out'; x: number; y: number }
  | { type: 'combine'; from: GemPlace; onto: GemPlace }
  /** `gateRight`: right answers at the Wave Gate (0–3). Only boss waves get the Power Surge. */
  | { type: 'start-wave'; gateRight?: number }
  | { type: 'well-answer'; correct: boolean }
  | { type: 'shield'; right: number }
  /** Rubble: the answer to its one question. Right clears it to grass; wrong leaves it. */
  | { type: 'clear'; x: number; y: number; right: boolean };

export type Refusal =
  | 'game-over'
  | 'not-buildable'
  | 'tower-there'
  | 'no-tower'
  | 'max-level'
  | 'no-mana'
  | 'no-gem'
  | 'inventory-full'
  | 'same-gem'
  | 'different-grades'
  | 'max-grade'
  | 'wave-running'
  | 'no-more-waves'
  | 'well-empty'
  | 'no-shield'
  | 'amp-tower'
  | 'locked'
  | 'no-rubble';

export type ActResult = { ok: true } | { ok: false; reason: Refusal };

export interface GameOptions {
  /** World 2's extras in a World 1 level (the pupil has won level 11). */
  extras?: boolean;
  /** The Keep look the pupil picked (drawing only: the game plays the same). */
  look?: string;
}

export function newGame(level: LevelData, seed = 1, options: GameOptions = {}): GameState {
  const extras = (level.world ?? 1) >= 2 || !!options.extras;
  return {
    level,
    extras,
    maxGrade: extras ? GEM.maxGradeExtras : GEM.maxGrade,
    ground: groundOf(level),
    paths: level.paths.map(pathShape),
    step: 0,
    time: 0,
    phase: 'build',
    wave: 0,
    mana: level.startMana ?? MANA.start,
    keep: KEEP_HEALTH,
    towers: [],
    inventory: Array(GEM.inventorySlots).fill(null),
    enemies: [],
    projectiles: [],
    spawns: [],
    stars: 0,
    wellLeft: MATHS.well.questions,
    wellStreak: 0,
    wellRoundRight: 0,
    surge: 0,
    shield: 'ready',
    nextId: 1,
    random: seed >>> 0,
    vents: ventsOf(level),
    events: [],
    stats: { kills: 0, leaked: 0, manaEarned: 0, manaSpent: 0, wellMana: 0, wellAsked: 0, wellRight: 0, made: [] },
  };
}

function ventsOf(level: LevelData) {
  const vents: GameState['vents'] = [];
  level.map.forEach((row, y) => [...row].forEach((ch, x) => ch === '*' && vents.push({ x, y, next: CAVE.lava.every })));
  return vents;
}

/** A number from 0 up to 1, from the state's own generator (mulberry32). */
function random(state: GameState): number {
  state.random = (state.random + 0x6d2b79f5) >>> 0;
  let t = state.random;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const towerAt = (state: GameState, x: number, y: number) => state.towers.find((t) => t.x === x && t.y === y);

export const canBuildOn = (state: GameState, [x, y]: Tile) =>
  state.ground[y]?.[x] === 'grass' && !towerAt(state, x, y);

export const isBossWave = (level: LevelData, wave: number) =>
  level.waves[wave - 1]?.groups.some((g) => BOSSES.includes(g.kind)) ?? false;

function spend(state: GameState, cost: number): boolean {
  if (state.mana < cost) return false;
  state.mana -= cost;
  state.stats.manaSpent += cost;
  return true;
}

function earn(state: GameState, mana: number) {
  state.mana = Math.min(MANA.max, state.mana + mana);
  state.stats.manaEarned += mana;
}

const freeSlot = (state: GameState) => state.inventory.indexOf(null);

function gemAt(state: GameState, place: GemPlace): Gem | null {
  if ('slot' in place) return state.inventory[place.slot] ?? null;
  return towerAt(state, place.x, place.y)?.gem ?? null;
}

function putGem(state: GameState, place: GemPlace, gem: Gem | null) {
  if ('slot' in place) state.inventory[place.slot] = gem;
  else towerAt(state, place.x, place.y)!.gem = gem;
}

const refuse = (reason: Refusal): ActResult => ({ ok: false, reason });
const OK: ActResult = { ok: true };

/** Makes one of the player's moves, if it's allowed. Nothing changes when it's refused. */
export function act(state: GameState, action: Action): ActResult {
  if (state.phase === 'won' || state.phase === 'lost') return refuse('game-over');
  switch (action.type) {
    case 'build': {
      const { x, y } = action;
      if (towerAt(state, x, y)) return refuse('tower-there');
      if (!canBuildOn(state, [x, y])) return refuse('not-buildable');
      if (action.amp && !state.extras) return refuse('locked');
      if (!spend(state, action.amp ? TOWER.ampCost : TOWER.buildCost)) return refuse('no-mana');
      state.towers.push({ x, y, level: 1, gem: null, targeting: 'first', cooldown: 0, ...(action.amp ? { amp: true as const } : {}) });
      return OK;
    }
    case 'upgrade': {
      const tower = towerAt(state, action.x, action.y);
      if (!tower) return refuse('no-tower');
      if (tower.amp) return refuse('amp-tower');
      if (tower.level >= TOWER.maxLevel) return refuse('max-level');
      if (!spend(state, TOWER.upgradeCost[tower.level - 1])) return refuse('no-mana');
      tower.level++;
      return OK;
    }
    case 'targeting': {
      const tower = towerAt(state, action.x, action.y);
      if (!tower) return refuse('no-tower');
      tower.targeting = action.mode;
      return OK;
    }
    case 'create': {
      if (!state.extras && !BASIC_COLOURS.includes(action.colour)) return refuse('locked');
      const slot = freeSlot(state);
      if (slot < 0) return refuse('inventory-full');
      if (!spend(state, GEM.createCost)) return refuse('no-mana');
      state.inventory[slot] = { id: state.nextId++, grade: 1, colours: [action.colour] };
      noteMade(state, state.inventory[slot]!);
      return OK;
    }
    case 'place': {
      const tower = towerAt(state, action.x, action.y);
      if (!tower) return refuse('no-tower');
      if (tower.amp) return refuse('amp-tower');
      const gem = state.inventory[action.slot];
      if (!gem) return refuse('no-gem');
      // A gem already in the tower swaps into the slot this one came from.
      state.inventory[action.slot] = tower.gem;
      tower.gem = gem;
      tower.cooldown = Math.max(tower.cooldown, 0.3);
      return OK;
    }
    case 'take-out': {
      const tower = towerAt(state, action.x, action.y);
      if (!tower) return refuse('no-tower');
      if (!tower.gem) return refuse('no-gem');
      const slot = freeSlot(state);
      if (slot < 0) return refuse('inventory-full');
      state.inventory[slot] = tower.gem;
      tower.gem = null;
      return OK;
    }
    case 'combine': {
      const a = gemAt(state, action.from);
      const b = gemAt(state, action.onto);
      if (!a || !b) return refuse('no-gem');
      const problem = combineProblem(a, b, state.maxGrade);
      if (problem) return refuse(problem);
      if (!spend(state, combineCost(a.grade))) return refuse('no-mana');
      putGem(state, action.from, null);
      const made = combined(a, b, state.nextId++);
      putGem(state, action.onto, made);
      noteMade(state, made);
      return OK;
    }
    case 'start-wave': {
      if (state.phase === 'wave') return refuse('wave-running');
      if (state.wave >= state.level.waves.length) return refuse('no-more-waves');
      const right = Math.max(0, Math.min(MATHS.gate.questions, Math.floor(action.gateRight ?? 0)));
      startWave(state, isBossWave(state.level, state.wave + 1) ? MATHS.gate.surge[right] : 0);
      return OK;
    }
    case 'well-answer': {
      if (state.wellLeft <= 0) return refuse('well-empty');
      state.wellLeft--;
      state.stats.wellAsked++;
      let mana = 0;
      if (action.correct) {
        state.wellStreak++;
        state.stats.wellRight++;
        mana = MATHS.well.mana + (state.wellStreak >= MATHS.well.streakFrom ? MATHS.well.streakBonus : 0);
        earn(state, mana);
        state.stats.wellMana += mana;
        state.wellRoundRight++;
      } else {
        state.wellStreak = 0;
      }
      state.events.push({ type: 'well', correct: action.correct, mana, streak: state.wellStreak });
      if (state.wellLeft === 0 && state.wellRoundRight === MATHS.well.questions) luckyChest(state);
      return OK;
    }
    case 'clear': {
      if (state.ground[action.y]?.[action.x] !== 'rubble') return refuse('no-rubble');
      if (action.right) state.ground[action.y][action.x] = 'grass';
      state.events.push({ type: 'cleared', x: action.x, y: action.y, right: action.right });
      return OK;
    }
    case 'shield': {
      if (state.shield !== 'offered') return refuse('no-shield');
      const right = Math.max(0, Math.min(MATHS.shield.questions, Math.floor(action.right)));
      const healed = Math.min(KEEP_HEALTH - state.keep, Math.round(right * MATHS.shield.heal * KEEP_HEALTH));
      state.keep += healed;
      state.shield = 'used';
      state.events.push({ type: 'shield', healed });
      return OK;
    }
  }
}

/** Writes a new gem into this level's Gem Book list. */
function noteMade(state: GameState, gem: Gem) {
  const key = bookKey(gem);
  if (!state.stats.made.includes(key)) state.stats.made.push(key);
}

/** Lucky chest: a free grade 1 or 2 gem of a random colour, if the bag has room. */
function luckyChest(state: GameState) {
  const slot = freeSlot(state);
  const grade = random(state) < MATHS.chest.grade2 ? 2 : 1;
  const colour = BASIC_COLOURS[Math.floor(random(state) * BASIC_COLOURS.length)];
  const gem: Gem | null = slot < 0 ? null : { id: state.nextId++, grade, colours: [colour] };
  if (gem) { state.inventory[slot] = gem; noteMade(state, gem); }
  state.events.push({ type: 'chest', gem });
}

/** Rockjaw digs and the Gem Thief throws smoke. */
function specialMoves(state: GameState, e: Enemy) {
  if (e.kind === 'mole') {
    const { digAt, digSeconds, digForward } = SPECIALS.mole;
    const length = trackLength(state, e);
    if (!e.dug && e.distance >= length * digAt) {
      e.dug = true;
      e.hiddenUntil = state.time + digSeconds;
      state.events.push({ type: 'dig', x: e.x, y: e.y, up: false });
      e.distance = Math.min(length - 1, e.distance + length * digForward);
    } else if (e.dug && e.hiddenUntil && e.hiddenUntil <= state.time) {
      e.hiddenUntil = undefined;
      state.events.push({ type: 'dig', x: e.x, y: e.y, up: true });
    }
  }
  if (e.kind === 'thief' && e.nextSmoke !== undefined && state.time >= e.nextSmoke) {
    const { smokeEvery, smokeRadius, stunSeconds } = SPECIALS.thief;
    e.nextSmoke = state.time + smokeEvery;
    for (const t of state.towers) {
      if ((t.x + 0.5 - e.x) ** 2 + (t.y + 0.5 - e.y) ** 2 <= smokeRadius * smokeRadius) t.stunnedUntil = state.time + stunSeconds;
    }
    state.events.push({ type: 'smoke', x: e.x, y: e.y, radius: smokeRadius });
  }
}

/** The Gem Thief got to the Keep: one gem from the bag is gone (the biggest). */
function stealGem(state: GameState) {
  let best = -1;
  state.inventory.forEach((g, i) => {
    if (g && (best < 0 || g.grade > state.inventory[best]!.grade)) best = i;
  });
  const gem = best >= 0 ? state.inventory[best] : null;
  if (best >= 0) state.inventory[best] = null;
  state.events.push({ type: 'stolen', gem });
}

function startWave(state: GameState, surge: number) {
  const wave = state.level.waves[state.wave];
  state.wave++;
  state.phase = 'wave';
  state.surge = surge;
  const pathCount = state.paths.length;
  let turn = 0;
  for (const group of wave.groups) {
    for (let i = 0; i < group.count; i++) {
      state.spawns.push({
        at: state.time + (group.delay ?? 0) + i * group.gap,
        kind: group.kind,
        path: group.path ?? turn++ % pathCount,
      });
    }
  }
  state.spawns.sort((a, b) => a.at - b.at);
  state.events.push({ type: 'wave-start', wave: state.wave, surge });
}

/** Health of this kind of enemy in this wave of a level this tough. */
export const enemyHealth = (kind: EnemyKind, wave: number, toughness = 1) =>
  Math.round(ENEMIES[kind].health * (1 + HEALTH_PER_WAVE * (wave - 1)) * toughness);

/** Puts an enemy on the map (also used by tests and the stress test). */
export function spawnEnemy(state: GameState, kind: EnemyKind, path = 0, distance = 0): Enemy {
  const health = enemyHealth(kind, Math.max(1, state.wave), state.level.toughness);
  const enemy: Enemy = {
    id: state.nextId++, kind, path, distance, x: 0, y: 0, health, maxHealth: health,
    slow: 0, slowUntil: 0, poisonPerSecond: 0, poisonUntil: 0,
    ...(kind === 'beetle' ? { shell: true } : {}),
    ...(kind === 'thief' ? { nextSmoke: state.time + SPECIALS.thief.smokeEvery } : {}),
  };
  Object.assign(enemy, whereIs(state, enemy));
  state.enemies.push(enemy);
  return enemy;
}

/** Bats fly a straight line from where their path starts to the Keep; everyone else walks the path. */
const flies = (kind: EnemyKind) => kind === 'bat';

function flightLine(path: PathShape) {
  const a = path.points[0];
  const b = path.points[path.points.length - 1];
  return { a, b, length: Math.hypot(b.x - a.x, b.y - a.y) };
}

/** How long this enemy's way to the Keep is. */
export function trackLength(state: GameState, e: Pick<Enemy, 'kind' | 'path'>): number {
  const path = state.paths[e.path];
  return flies(e.kind) ? flightLine(path).length : path.length;
}

/** Where an enemy is, from how far along its way it has come. */
export function whereIs(state: GameState, e: Pick<Enemy, 'kind' | 'path' | 'distance'>): { x: number; y: number } {
  const path = state.paths[e.path];
  if (!flies(e.kind)) return pointAlong(path, e.distance);
  const { a, b, length } = flightLine(path);
  const t = length ? Math.max(0, Math.min(1, e.distance / length)) : 1;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

/** Rockjaw underground, or anyone inside a tunnel: no tower can see them. */
export const isHidden = (state: GameState, e: Enemy) =>
  (e.hiddenUntil ?? 0) > state.time ||
  (!flies(e.kind) && (state.level.tunnels ?? []).some((t) => t.path === e.path && e.distance >= t.from && e.distance <= t.to));

/** How far a tower's light reaches in a dark cave. */
export function lightOf(tower: Tower): number {
  if (tower.amp) return CAVE.light.amp;
  if (!tower.gem) return CAVE.light.base * 0.6;
  return CAVE.light.base + CAVE.light.perGrade * (tower.gem.grade - 1) + (tower.gem.colours.includes('yellow') ? CAVE.light.yellow : 0);
}

/** In a dark cave, an enemy can only be shot inside some tower's light. */
export function isLit(state: GameState, e: Enemy): boolean {
  if (!state.level.dark) return true;
  return state.towers.some((t) => (t.x + 0.5 - e.x) ** 2 + (t.y + 0.5 - e.y) ** 2 <= lightOf(t) ** 2);
}

const remaining = (state: GameState, e: Enemy) => trackLength(state, e) - e.distance;

/** The enemy a tower should shoot, or undefined if none is in range. */
export function pickTarget(state: GameState, tower: Tower, range: number): Enemy | undefined {
  const cx = tower.x + 0.5;
  const cy = tower.y + 0.5;
  let best: Enemy | undefined;
  for (const e of state.enemies) {
    if (e.health <= 0 || isHidden(state, e) || !isLit(state, e)) continue;
    const dx = e.x - cx;
    const dy = e.y - cy;
    if (dx * dx + dy * dy > range * range) continue;
    if (!best) best = e;
    else if (tower.targeting === 'strongest') {
      if (e.health > best.health || (e.health === best.health && remaining(state, e) < remaining(state, best))) best = e;
    } else if (remaining(state, e) < remaining(state, best)) best = e;
  }
  return best;
}

/** One shot landing on an enemy: damage, then each colour's effect. */
export function hit(state: GameState, target: Enemy, stats: ShotStats, colours: Colour[]) {
  let damage = stats.damage;
  const crit = stats.critChance > 0 && random(state) < stats.critChance;
  if (crit) damage *= stats.critMultiplier;
  // A shell beetle's shell halves every hit, until a big hit or poison cracks it.
  if (target.shell && (crit || stats.poisonShare > 0)) {
    target.shell = false;
    state.events.push({ type: 'crack', x: target.x, y: target.y });
  }
  target.health -= target.shell ? damage * SPECIALS.beetle.shellShare : damage;
  let splash = 0;
  if (stats.splashRadius > 0) {
    const r2 = stats.splashRadius * stats.splashRadius;
    for (const e of state.enemies) {
      if (e === target || e.health <= 0 || isHidden(state, e)) continue;
      const dx = e.x - target.x;
      const dy = e.y - target.y;
      if (dx * dx + dy * dy <= r2) {
        e.health -= damage * stats.splashShare;
        splash++;
      }
    }
  }
  if (stats.slow > 0) {
    target.slow = Math.max(state.time < target.slowUntil ? target.slow : 0, stats.slow);
    target.slowUntil = state.time + stats.slowSeconds;
  }
  if (stats.poisonShare > 0) {
    const perSecond = damage * stats.poisonShare;
    if (state.time >= target.poisonUntil || perSecond >= target.poisonPerSecond) target.poisonPerSecond = perSecond;
    target.poisonUntil = state.time + stats.poisonSeconds;
  }
  state.events.push({ type: 'hit', x: target.x, y: target.y, colours, crit, splash, splashRadius: stats.splashRadius });
  // Purple: the lightning jumps on to the nearest enemy it hasn't hit yet, again and again.
  if (stats.chainJumps > 0) {
    const zapped = new Set([target.id]);
    let from: Enemy = target;
    const reach = stats.chainRange * stats.chainRange;
    for (let j = 0; j < stats.chainJumps; j++) {
      let next: Enemy | undefined;
      let best = reach;
      for (const e of state.enemies) {
        if (e.health <= 0 || zapped.has(e.id) || isHidden(state, e)) continue;
        const d = (e.x - from.x) ** 2 + (e.y - from.y) ** 2;
        if (d <= best) {
          best = d;
          next = e;
        }
      }
      if (!next) break;
      zapped.add(next.id);
      next.health -= damage * stats.chainShare;
      state.events.push({ type: 'zap', from: { x: from.x, y: from.y }, to: { x: next.x, y: next.y } });
      from = next;
    }
  }
}

/** How much harder this tower hits from the Amplifiers next to it (sides and corners). */
export function ampBoost(state: GameState, tower: Tower): number {
  if (tower.amp) return 0;
  let n = 0;
  for (const t of state.towers) if (t.amp && Math.abs(t.x - tower.x) <= 1 && Math.abs(t.y - tower.y) <= 1) n++;
  return Math.min(n, TOWER.ampMost) * TOWER.ampBoost;
}

/** Moves the game on by one step (1/60 of a second). Does nothing between waves. */
export function step(state: GameState) {
  if (state.phase !== 'wave') return;
  state.step++;
  state.time = state.step * STEP;

  while (state.spawns.length && state.spawns[0].at <= state.time) {
    const s = state.spawns.shift()!;
    spawnEnemy(state, s.kind, s.path);
  }

  // Enemies: poison, then walk. Reaching the Keep hurts it.
  for (const e of state.enemies) {
    if (state.time < e.poisonUntil) e.health -= e.poisonPerSecond * STEP;
    if (e.health <= 0) continue;
    specialMoves(state, e);
    const slow = state.time < e.slowUntil ? e.slow : 0;
    e.distance += ENEMIES[e.kind].speed * (1 - slow) * STEP;
    if (e.distance >= trackLength(state, e)) {
      const damage = ENEMIES[e.kind].damage;
      state.keep = Math.max(0, state.keep - damage);
      state.stats.leaked++;
      state.events.push({ type: 'leak', kind: e.kind, damage });
      if (e.kind === 'thief') stealGem(state);
      e.health = 0;
      e.distance = -1; // gone, not killed: no mana
      continue;
    }
    Object.assign(e, whereIs(state, e));
  }

  // Lava vents puff (faster with a blue gem's tower next to them).
  for (const v of state.vents) {
    if (state.time < v.next) continue;
    const cooled = state.towers.some((t) => t.gem?.colours.includes('blue') && Math.abs(t.x - v.x) <= 1 && Math.abs(t.y - v.y) <= 1);
    v.next = state.time + (cooled ? CAVE.lava.everyCooled : CAVE.lava.every);
    const r2 = CAVE.lava.radius * CAVE.lava.radius;
    for (const e of state.enemies) {
      if (e.health > 0 && !flies(e.kind) && !isHidden(state, e) && (e.x - v.x - 0.5) ** 2 + (e.y - v.y - 0.5) ** 2 <= r2) {
        e.health -= CAVE.lava.damage * (state.level.toughness ?? 1);
      }
    }
    state.events.push({ type: 'lava', x: v.x + 0.5, y: v.y + 0.5, radius: CAVE.lava.radius });
  }

  // Towers fire (not while in the Gem Thief's smoke).
  for (const tower of state.towers) {
    tower.cooldown = Math.max(0, tower.cooldown - STEP);
    if (!tower.gem || tower.cooldown > 0 || (tower.stunnedUntil ?? 0) > state.time) continue;
    const base = shotStats(tower.gem, tower.level);
    const target = pickTarget(state, tower, base.range);
    if (!target) continue;
    const boost = state.surge + ampBoost(state, tower);
    const stats = boost ? { ...base, damage: base.damage * (1 + boost) } : base;
    tower.cooldown = 1 / stats.rate;
    const x = tower.x + 0.5;
    const y = tower.y + 0.5;
    state.projectiles.push({ x, y, target: target.id, stats, colours: tower.gem.colours });
    state.events.push({ type: 'shot', x, y, colours: tower.gem.colours });
  }

  // Shots fly at their target and follow it. A shot whose target has gone just fizzles.
  const move = GEM.projectileSpeed * STEP;
  let kept = 0;
  for (const p of state.projectiles) {
    const target = state.enemies.find((e) => e.id === p.target && e.health > 0 && !isHidden(state, e));
    if (!target) continue;
    const dx = target.x - p.x;
    const dy = target.y - p.y;
    const gap = Math.hypot(dx, dy);
    if (gap <= move) {
      hit(state, target, p.stats, p.colours);
      continue;
    }
    p.x += (dx / gap) * move;
    p.y += (dy / gap) * move;
    state.projectiles[kept++] = p;
  }
  state.projectiles.length = kept;

  // Clear away the dead. Killed ones pay mana; ones that reached the Keep don't. A beaten slime splits.
  kept = 0;
  const born: Enemy[] = [];
  for (const e of state.enemies) {
    if (e.health > 0) {
      state.enemies[kept++] = e;
      continue;
    }
    if (e.distance >= 0) {
      const mana = ENEMIES[e.kind].mana;
      earn(state, mana);
      state.stats.kills++;
      state.events.push({ type: 'kill', x: e.x, y: e.y, kind: e.kind, mana });
      if (e.kind === 'slime') {
        for (let i = 0; i < SPECIALS.slime.splits; i++) born.push(e);
        state.events.push({ type: 'split', x: e.x, y: e.y });
      }
    }
  }
  state.enemies.length = kept;
  born.forEach((parent, i) => spawnEnemy(state, 'slimeling', parent.path, Math.max(0, parent.distance - 0.25 * (i % 2))));

  if (state.keep <= 0) {
    state.phase = 'lost';
    state.events.push({ type: 'lost' });
    return;
  }
  // The Keep Shield is offered once, the first time the Keep drops low.
  if (state.shield === 'ready' && state.keep < MATHS.shield.below * KEEP_HEALTH) {
    state.shield = 'offered';
    state.events.push({ type: 'keep-low' });
  }
  if (state.spawns.length === 0 && state.enemies.length === 0) {
    state.projectiles.length = 0;
    earn(state, MANA.waveClear);
    state.events.push({ type: 'wave-clear', wave: state.wave, mana: MANA.waveClear });
    state.surge = 0;
    state.wellLeft = MATHS.well.questions;
    state.wellRoundRight = 0;
    if (state.wave >= state.level.waves.length) {
      const left = state.keep / KEEP_HEALTH;
      state.stars = left >= STARS.three ? 3 : left >= STARS.two ? 2 : 1;
      state.phase = 'won';
      state.events.push({ type: 'won', stars: state.stars });
    } else {
      state.phase = 'build';
    }
  }
}
