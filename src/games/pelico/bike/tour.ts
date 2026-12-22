/** Each stage's second star. The times come from the practice riders: `node scripts/pelico-play.mjs --pars`. */
import type { World } from './phys';
import { STAGES } from './stages';

const PARS: Record<number, number> = { 0: 35, 4: 85, 12: 40, 16: 100, 20: 105, 24: 75, 28: 45, 32: 60, 36: 110, 40: 75, 44: 75, 48: 100, 52: 65 };

export type Goal = ['time' | 'flips' | 'safe' | 'high', number];
/** The six halfpipes ask for flips; the rest take turns. */
export const GOALS: Goal[] = STAGES.map((s) => {
  const last = STAGES[s.i + 1]?.world !== s.world, n = s.i % 4;
  if (last) return ['flips', 2 + (s.world > 2 ? 1 : 0)];
  if (n === 1) return ['flips', s.i < 6 ? 1 : 2];
  if (n === 2) return ['safe', 0];
  if (n === 3) return ['high', s.world < 2 ? 8 : 10];
  return ['time', PARS[s.i] ?? 60];
});

export function goalText([kind, n]: Goal): string {
  if (kind === 'time') return `Finish in ${n} seconds`;
  if (kind === 'flips') return n === 1 ? 'Do a flip in the air' : `Do ${n} flips in the air`;
  if (kind === 'safe') return 'No crashes and no splashes';
  return `Fly ${n} metres high`;
}

export function goalMet([kind, n]: Goal, w: Pick<World, 'time' | 'flips' | 'crashes' | 'lifts' | 'best'>): boolean {
  if (kind === 'time') return w.time <= n;
  if (kind === 'flips') return w.flips >= n;
  if (kind === 'safe') return w.crashes === 0 && w.lifts === 0;
  return w.best >= n;
}

/**
 * Fish Rush: ride as far as you can before the clock runs out. Every fish adds time (less and less of it), a crash or a
 * splash takes some away. Its own class with no page, so the practice riders can play it too.
 */
export class Rush {
  left = 25;
  far = 0;
  constructor(private w: World) { w.endless = true; }
  fish(): number { const s = Math.max(0.7, 2.6 - this.far / 550); this.left = Math.min(40, this.left + s); return s; }
  oops(): void { this.left -= 2; }
  /** One physics step's worth of time; true once the clock is out. */
  tick(seconds: number): boolean {
    this.far = Math.max(this.far, Math.round(this.w.x));
    this.left = Math.max(0, this.left - seconds);
    return this.left <= 0;
  }
}
