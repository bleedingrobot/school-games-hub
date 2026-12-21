/**
 * Games Hub: the game's side of the talk with the hub page (src/games/blocky/BlockyGame.tsx), by postMessage on the same
 * site. The hub owns the maths questions and the pupil's save; this file only reports what happens in a run and applies
 * what an answer wins. Outside the hub (no `hello` from a parent page) every hook stays off and the game is unchanged.
 *
 * Frame -> hub: ready, run (a run begins, new or carried on; the hub counts today's runs; Try again is free),
 * tick {playing} (each second), ask {kind: 'revive' | 'level', source?: 'level' | 'chest',
 * id}, checkpoint {minutes} (a save point was made; play goes on), fallen {minutes} (the run waits for Try again),
 * saved {minutes, hero} (after hello: a save point to carry on from), dirty (a saved setting, best time or save point).
 * Hub -> frame: hello, pause {on}, sound {on}, answer {id, right, cards?}, retry (back to the last save point), finish
 * (a fallen run ends on the results screen, which keeps the best time; the save point stays), carry
 * (start the run from the saved save point), fresh (forget it).
 *
 * James, 20 Dec 2026 NZ: "shorter three min levels, they could be check points where the game saves, the maths power up
 * should not be optional, and happen for each upgrade".
 * - Upgrades: every level-up and boss chest of a solo run holds the run for one question before its cards are drawn; the
 *   answer says how many cards (2 wrong, 3 right, 4 quick and right), as in Goblin Storm.
 * - Save points (James picked "One run with save points"): the run carries on as before, but every LEVEL_SECONDS (once
 *   no boss is left) it is saved in localStorage (the hub keeps it in the pupil's save). The save point holds the robot
 *   and the clock with a clear field and full health. Falling gives one Second wind question per save point; after that,
 *   or a wrong answer, Try again goes back to the last save point. A save point can be carried on another day.
 */
import type Phaser from 'phaser';
import { OFFER_SIZE, TICKS_PER_SECOND } from '../core/balance';
import { hubHooks } from '../core/hubHooks';
import { maxHealth } from '../core/stats';
import type { RunState } from '../core/types';
import type { Sound } from '../audio/sound';

/** Every localStorage key the game keeps starts with this (best times, sound, effects). */
const PREFIX = 'blocky-survivors.';
/** Where the save point is kept (one key of the game's own save, so the hub saves it for the pupil). */
const SAVE_KEY = `${PREFIX}hub-level`;
/** Enemies inside this distance of a revived hero are pushed out to it (world units). */
const CLEAR_RADIUS = 260;
/** Time between save points in a solo run. */
export const LEVEL_SECONDS = 180;
const LEVEL_TICKS = LEVEL_SECONDS * TICKS_PER_SECOND;
/** The first spawn after going back to a save point waits this long, so it starts calmly. */
const BREATHER_TICKS = 2 * TICKS_PER_SECOND;

let hub = false;
let paused = false;
let asking = false;
/** The fallen card is up: the run waits for the hub's retry. */
let carded = false;
let run: RunState | null = null;
let nextId = 1;
const waiting = new Map<number, (right: boolean, cards: number) => void>();
/** Each run's card count an answered upgrade question has set (null = waiting for the answer). */
const upgrades = new WeakMap<RunState, { cards: number | null | undefined }>();

/** A run's save point. */
interface Checkpoint {
  /** Which one: 0 = the run's start, 1 = after LEVEL_SECONDS, 2 = after twice that … */
  level: number;
  state: RunState;
}
const checkpoints = new WeakMap<RunState, Checkpoint>();
/** Runs whose Second wind question is used up since their last save point. */
const windUsed = new WeakSet<RunState>();
/** Fallen runs the pupil chose to stop: they end as in the original game. */
const finished = new WeakSet<RunState>();
/** A save point the hub said to carry on from: the next run starts from it. */
let carryNext: Checkpoint | null = null;

const post = (m: Record<string, unknown>): void => {
  if (window.parent !== window) window.parent.postMessage({ blocky: 1, ...m }, window.location.origin);
};
const hold = (): void => {
  hubHooks.held = paused || asking || carded;
};
const solo = (state: RunState): boolean => hub && state.players.length === 1;

/** A deep copy without the last step's events (they are only for sound and effects). */
const copy = (state: RunState): RunState => {
  const c = structuredClone(state);
  c.events = [];
  c.merges = [];
  return c;
};

/** The last save point due by the run's clock (0 for its first LEVEL_SECONDS). */
const levelOf = (state: RunState): number => Math.floor(state.tick / LEVEL_TICKS);
/** Minutes of play a save point stands for. */
const minutesOf = (level: number): number => Math.round((level * LEVEL_SECONDS) / 6) / 10;

/** Puts `state` back to `saved`, in place (GameScene keeps the same object). */
function restore(state: RunState, saved: RunState): void {
  const c = copy(saved);
  const target = state as unknown as Record<string, unknown>;
  for (const [k, v] of Object.entries(c)) if (k !== 'players') target[k] = v;
  state.players.splice(0, state.players.length, ...c.players);
}

/** Keeps the save point in localStorage, for the hub to save with the pupil's other keys. */
function store(cp: Checkpoint): void {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 2, level: cp.level, hero: cp.state.players[0]?.hero, state: cp.state }));
  } catch {
    // Too big or storage full: the save point still works in this sitting.
  }
}

function readSaved(): Checkpoint | null {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as { v?: number; level?: number; state?: RunState };
    if (v.v !== 2 || !Number.isInteger(v.level) || !v.state || !Array.isArray(v.state.players) || v.state.players.length !== 1) return null;
    return { level: v.level as number, state: v.state };
  } catch {
    return null;
  }
}

/** GameScene calls this with each new run. */
export function hubRun(state: RunState): void {
  run = state;
  if (!checkpoints.has(state)) checkpoints.set(state, { level: levelOf(state), state: copy(state) });
  post({ type: 'run' }); // A run begins: the hub counts it against today's runs.
}

const alive = (s: RunState | null): s is RunState => !!s && s.phase === 'running' && s.players.some((p) => p.health > 0);

/** Brings a fallen solo hero back at full health and pushes the nearest enemies away. */
export function revive(state: RunState): void {
  for (const p of state.players) {
    p.health = maxHealth(p);
    for (const e of state.enemies) {
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d >= CLEAR_RADIUS) continue;
      const k = d > 0.001 ? CLEAR_RADIUS / d : 0;
      e.x = k ? p.x + dx * k : p.x + CLEAR_RADIUS;
      e.y = k ? p.y + dy * k : p.y;
      e.px = e.x;
      e.py = e.y;
    }
  }
}

/**
 * A save point: a copy of the run with the field cleared, full health and the chests lying about owed, so going back
 * to it (or carrying on another day) starts calmly. The run itself plays on untouched.
 */
function savePoint(state: RunState): void {
  const c = copy(state);
  for (const p of c.players) {
    p.health = maxHealth(p);
    p.chestsOwed += c.chests.length;
  }
  c.enemies = [];
  c.bolts = [];
  c.gems = [];
  c.warnings = [];
  c.burns = [];
  c.chests = [];
  c.nextSpawnTick = c.tick + BREATHER_TICKS;
  const cp: Checkpoint = { level: levelOf(state), state: c };
  checkpoints.set(state, cp);
  windUsed.delete(state);
  store(cp);
  post({ type: 'checkpoint', minutes: minutesOf(cp.level) });
}

/** Back to the last save point. */
function retry(state: RunState): void {
  const cp = checkpoints.get(state);
  if (!cp) return;
  restore(state, cp.state);
  windUsed.delete(state);
  upgrades.delete(state);
}

export function startBridge(sound: Sound, game: Phaser.Game): void {
  if (window.parent === window) return;
  let mutedByHub = false;

  const fallen = (state: RunState): void => {
    carded = true;
    hold();
    post({ type: 'fallen', minutes: minutesOf(checkpoints.get(state)?.level ?? 0) });
  };

  hubHooks.fall = (state) => {
    if (!solo(state) || finished.has(state)) return false;
    if (carded || asking) return true; // already waiting on the hub
    if (windUsed.has(state)) {
      fallen(state);
      return true;
    }
    windUsed.add(state);
    asking = true;
    hold();
    const id = nextId++;
    waiting.set(id, (right) => {
      if (right) revive(state);
      else fallen(state);
    });
    post({ type: 'ask', kind: 'revive', id });
    return true;
  };

  hubHooks.levelCards = (state, _player, source) => {
    if (!solo(state)) return OFFER_SIZE;
    let u = upgrades.get(state);
    if (!u) upgrades.set(state, (u = { cards: undefined }));
    if (u.cards === null) return null; // the question is up
    if (typeof u.cards === 'number') {
      const cards = u.cards;
      u.cards = undefined;
      return cards;
    }
    if (asking || carded) return null;
    u.cards = null;
    asking = true;
    hold();
    const id = nextId++;
    const mine = u;
    waiting.set(id, (_right, cards) => {
      mine.cards = cards;
    });
    post({ type: 'ask', kind: 'level', source, id });
    return null;
  };

  hubHooks.step = (state) => {
    if (!solo(state) || carded || state.phase !== 'running') return;
    const cp = checkpoints.get(state);
    if (!cp) return;
    // A save point is due every LEVEL_SECONDS, once no boss is left and no card is waiting.
    const p = state.players[0];
    if (levelOf(state) > cp.level && state.bosses.length === 0 && p && p.health > 0 && p.offer === null) savePoint(state);
  };

  hubHooks.startState = () => {
    const c = carryNext;
    carryNext = null;
    if (!c) return null;
    const state = copy(c.state);
    checkpoints.set(state, { level: c.level, state: copy(c.state) });
    return state;
  };

  window.addEventListener('message', (e: MessageEvent) => {
    if (e.origin !== window.location.origin || e.source !== window.parent) return;
    const m = e.data as { blocky?: number; type?: string; on?: boolean; id?: number; right?: boolean; cards?: number };
    if (!m || m.blocky !== 1) return;
    if (m.type === 'hello') {
      hub = true;
      const saved = readSaved();
      if (saved && saved.level > 0) post({ type: 'saved', minutes: minutesOf(saved.level), hero: saved.state.players[0]?.hero });
    } else if (m.type === 'pause') {
      paused = m.on === true;
      hold();
    } else if (m.type === 'sound') {
      const muted = sound.settings().muted;
      if (m.on === false && !muted) {
        sound.toggleMute();
        mutedByHub = true;
      } else if (m.on === true && muted && mutedByHub) {
        sound.toggleMute();
        mutedByHub = false;
      }
    } else if (m.type === 'answer' && typeof m.id === 'number') {
      const done = waiting.get(m.id);
      waiting.delete(m.id);
      asking = false;
      hold();
      const cards = typeof m.cards === 'number' && m.cards >= 1 && m.cards <= OFFER_SIZE + 1 ? Math.round(m.cards) : OFFER_SIZE;
      done?.(m.right === true, cards);
    } else if (m.type === 'retry') {
      if (run) retry(run);
      carded = false;
      hold();
    } else if (m.type === 'finish') {
      if (run) finished.add(run);
      carded = false;
      hold();
    } else if (m.type === 'carry') {
      const saved = readSaved();
      if (!saved) return;
      carryNext = saved;
      carded = false;
      hold();
      for (const scene of game.scene.getScenes(true)) scene.scene.stop();
      game.scene.start('game', { hero: saved.state.players[0]?.hero });
    } else if (m.type === 'fresh') {
      window.localStorage.removeItem(SAVE_KEY);
    }
  });

  // A saved setting, best time or level: the hub saves the pupil's keys soon.
  const setItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function (this: Storage, key: string, value: string) {
    setItem.call(this, key, value);
    if (key.startsWith(PREFIX)) post({ type: 'dirty' });
  };

  // Each second: is a run playing? No server calls here.
  window.setInterval(() => {
    const playing = performance.now() - hubHooks.playingAt < 600 && alive(run);
    post({ type: 'tick', playing });
  }, 1000);
  post({ type: 'ready' });
}
