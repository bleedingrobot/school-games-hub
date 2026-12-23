/**
 * What Dungeon Scoundrel keeps for a pupil (docs/SCOUNDREL-PLAN.md): coins, the hideout, heroes and the half-finished go. Everything
 * that counts (floors, stars, bests) is the server's own. Two devices' saves are joined, best of each.
 */
import { HEROES, HIDEOUT } from '../../../shared/scoundrel/config';
import { replay, setupOk, type Setup } from '../../../shared/scoundrel/rules';
import type { ScoundrelBackend } from './backend';

export interface KeptGo { setup: Setup; moves: string }
export interface ScoundrelSave {
  v: 1;
  coins: number;
  /** How many of each hideout thing. */
  home: number[];
  heroes: number[];
  hero: number;
  /** The go to carry on with. */
  go: KeptGo | null;
  /** A finished go the server hasn't counted yet. */
  owed: KeptGo | null;
  guided: boolean;
}

export const freshSave = (): ScoundrelSave => ({ v: 1, coins: 0, home: HIDEOUT.map(() => 0), heroes: [0], hero: 0, go: null, owed: null, guided: false });

const num = (v: unknown, high: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(high, Math.floor(v))) : 0);
/** A kept go, if today's rules can still play it. */
function readGo(raw: unknown): KeptGo | null {
  const g = raw as Partial<KeptGo> | null;
  if (!g || typeof g !== 'object' || !setupOk(g.setup) || typeof g.moves !== 'string') return null;
  return replay(g.setup, movesOf(g.moves)) ? { setup: g.setup, moves: g.moves } : null;
}
export const movesOf = (text: string) => (text ? text.split(' ') : []);

export function readSave(raw: unknown): ScoundrelSave {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const heroes = [...new Set([0, ...(Array.isArray(r.heroes) ? r.heroes.filter((h) => Number.isInteger(h) && h > 0 && h < HEROES.length) : [])])] as number[];
  const hero = num(r.hero, HEROES.length - 1);
  return {
    v: 1, coins: num(r.coins, 1e6), home: HIDEOUT.map((h, i) => num(Array.isArray(r.home) ? r.home[i] : 0, h.most)), heroes: heroes.sort((a, b) => a - b),
    hero: heroes.includes(hero) ? hero : 0, go: readGo(r.go), owed: readGo(r.owed), guided: r.guided === true,
  };
}

/** Two devices' saves as one: nothing won is ever lost. */
export const joinSaves = (mine: ScoundrelSave, kept: ScoundrelSave): ScoundrelSave => ({
  ...mine, coins: Math.max(mine.coins, kept.coins), home: mine.home.map((n, i) => Math.max(n, kept.home[i])),
  heroes: [...new Set([...mine.heroes, ...kept.heroes])].sort((a, b) => a - b), guided: mine.guided || kept.guided,
});

/** The longest wait before a half-finished go is saved (the server takes only so many requests a minute). */
const LATER_MS = 8000;

/** Keeps the save on the server, one save at a time. */
export class Keeper {
  private busy = false;
  private again = false;
  private timer: number | null = null;
  constructor(private backend: ScoundrelBackend, private version: number, public save: ScoundrelSave, private changed: (s: ScoundrelSave) => void) {}

  /** `later`: a move in a go, saved every few seconds and on the way out. */
  put(change: (s: ScoundrelSave) => ScoundrelSave, later = false) {
    this.save = change(this.save);
    if (!later) {
      this.changed(this.save);
      this.flush();
    } else this.timer ??= window.setTimeout(() => this.flush(), LATER_MS);
  }

  /** Saves now if anything is waiting to be saved. */
  leave() {
    if (this.timer !== null) this.flush();
  }

  private flush() {
    if (this.timer !== null) window.clearTimeout(this.timer);
    this.timer = null;
    void this.send();
  }

  private async send() {
    if (this.busy) { this.again = true; return; }
    this.busy = true;
    try {
      for (let tries = 0; tries < 4; tries++) {
        this.again = false;
        try {
          const r = await this.backend.save(this.version, this.save as unknown as Record<string, unknown>);
          this.version = r.version;
          if (!r.ok) {
            // Another device saved since: join its save with this one, then save again.
            const kept = await this.backend.load();
            this.version = kept.version;
            this.save = joinSaves(this.save, readSave(kept.stash));
            this.changed(this.save);
          } else if (!this.again) return;
          else tries = -1;
        } catch {
          await new Promise((ok) => window.setTimeout(ok, 1500 * (tries + 1)));
        }
      }
    } finally {
      this.busy = false;
    }
  }
}
