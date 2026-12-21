/**
 * Games Hub: the game's side of the talk with the hub page (src/games/blocky/BlockyGame.tsx), by postMessage on the same
 * site. The hub owns the maths questions and the pupil's save; this file only reports what happens in a run and applies
 * what a right answer wins. Outside the hub (no `hello` from a parent page) every hook stays off and the game is unchanged.
 *
 * Frame -> hub: ready, run (a new run begins; the hub counts today's runs), tick {playing} (each second), ask {kind: 'revive', id}, chest, dirty (a saved setting or best time).
 * Hub -> frame: hello, pause {on}, sound {on}, answer {id, right}, grant {what: 'card' | 'chest'}.
 */
import { hubHooks } from '../core/hubHooks';
import { maxHealth } from '../core/stats';
import type { RunState } from '../core/types';
import type { Sound } from '../audio/sound';

/** Every localStorage key the game keeps starts with this (best times, sound, effects). */
const PREFIX = 'blocky-survivors.';
/** Enemies inside this distance of a revived hero are pushed out to it (world units). */
const CLEAR_RADIUS = 260;

let hub = false;
let paused = false;
let asking = false;
let run: RunState | null = null;
let nextId = 1;
/** Runs that have had their Second wind question (one a run), and the ones whose answer was wrong. */
const askedRuns = new WeakSet<RunState>();
const fallenRuns = new WeakSet<RunState>();
const waiting = new Map<number, (right: boolean) => void>();

const post = (m: Record<string, unknown>): void => {
  if (window.parent !== window) window.parent.postMessage({ blocky: 1, ...m }, window.location.origin);
};
const hold = (): void => {
  hubHooks.held = paused || asking;
};

/** GameScene calls this with each new run. */
export function hubRun(state: RunState): void {
  run = state;
  post({ type: 'run' }); // A new run begins: the hub counts it against today's runs.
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

export function startBridge(sound: Sound): void {
  if (window.parent === window) return;
  let mutedByHub = false;

  hubHooks.fall = (state) => {
    if (!hub || state.players.length !== 1 || fallenRuns.has(state)) return false;
    if (askedRuns.has(state)) return true; // still waiting for the answer
    askedRuns.add(state);
    asking = true;
    hold();
    const id = nextId++;
    waiting.set(id, (right) => {
      if (right) revive(state);
      else fallenRuns.add(state);
    });
    post({ type: 'ask', kind: 'revive', id });
    return true;
  };
  hubHooks.chest = (state) => {
    if (hub && state.players.length === 1) post({ type: 'chest' });
  };

  window.addEventListener('message', (e: MessageEvent) => {
    if (e.origin !== window.location.origin || e.source !== window.parent) return;
    const m = e.data as { blocky?: number; type?: string; on?: boolean; id?: number; right?: boolean; what?: string };
    if (!m || m.blocky !== 1) return;
    if (m.type === 'hello') hub = true;
    else if (m.type === 'pause') {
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
      done?.(m.right === true);
    } else if (m.type === 'grant' && alive(run)) {
      const player = run.players[0]!;
      if (m.what === 'card') player.offersOwed += 1;
      else if (m.what === 'chest') player.chestsOwed += 1;
    }
  });

  // A saved setting or best time: the hub saves the pupil's keys soon.
  const setItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function (this: Storage, key: string, value: string) {
    setItem.call(this, key, value);
    if (key.startsWith(PREFIX)) post({ type: 'dirty' });
  };

  // Each second: is a run playing (for the hub's Power crate, which fills only during play)? No server calls here.
  window.setInterval(() => post({ type: 'tick', playing: performance.now() - hubHooks.playingAt < 600 && alive(run) }), 1000);
  post({ type: 'ready' });
}
