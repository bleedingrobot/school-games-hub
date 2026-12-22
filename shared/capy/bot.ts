/**
 * The computer's capybara: a rival on Hot Spring Road, or standing in for a friend whose wifi dropped. `skill` 0 to 1 sets how
 * often it thinks again, how it lines up, how well it rolls away and minds the edge. It plays by pressing the same buttons.
 */
import { FIGHT, KINDS } from './config';
import { grassNow, type Fight, type Input } from './sim';

export interface Bot {
  skill: number;
  /** Steps until it thinks again, and what it is doing till then. */
  wait: number;
  mx: number;
  my: number;
  /** Steps until it whacks (-1: not going to), and steps it hangs back for. */
  whack: number;
  back: number;
  /** The foe's whack it has already thought about. */
  seen: number;
  roll: number;
}
export const newBot = (skill: number): Bot => ({ skill, wait: 20, mx: 0, my: 0, whack: -1, back: 0, seen: 0, roll: -1 });

export function playBot(b: Bot, s: Fight, me: 0 | 1, random: () => number): Input {
  const f = s.f[me];
  const foe = s.f[me ? 0 : 1];
  const input: Input = { mx: b.mx, my: b.my, hold: false, whack: false, roll: false };
  if (s.countdown > 0 || !f.up || !foe.up || s.result) return { ...input, mx: 0, my: 0 };
  const { skill } = b;
  const k = KINDS[f.kind];
  const dx = foe.x - f.x;
  const dy = foe.y - f.y;
  const d = Math.hypot(dx, dy) || 1;
  const grass = grassNow(s.island, s.at);

  // A whack is coming: roll away from it (or past it, near the edge), if it notices.
  if (foe.swing === 1 && b.seen !== foe.swings) {
    b.seen = foe.swings;
    if (d < KINDS[foe.kind].reach + 40 && !f.rollRest && random() < 0.05 + skill * 0.5) b.roll = Math.round((1 - skill) * 9 + 1);
  }
  if (b.roll > 0 && --b.roll === 0) {
    const side = random() < 0.5 ? 1 : -1;
    const out = (Math.hypot(f.x, f.y) > grass * 0.55) === random() < 0.4 + skill * 0.6;
    // Near the edge: past the foe towards the middle. Otherwise sideways and back.
    const a = out ? Math.atan2(-f.y, -f.x) : Math.atan2(dy, dx) + side * 1.9;
    b.roll = -1;
    b.back = 0;
    return { ...input, mx: Math.cos(a), my: Math.sin(a), roll: true };
  }

  if (b.whack >= 0 && b.whack-- === 0) input.whack = true;
  if (b.back > 0) b.back--;
  if (--b.wait > 0) return input;
  b.wait = Math.round(26 - skill * 20 + random() * 8);

  const near = k.reach + FIGHT.radius - 10;
  let gx = dx / d;
  let gy = dy / d;
  const edge = Math.hypot(f.x, f.y) / grass;
  if (s.orange && random() < 0.35 + skill * 0.5 && Math.hypot(s.orange.x - f.x, s.orange.y - f.y) < 170) {
    const o = Math.hypot(s.orange.x - f.x, s.orange.y - f.y) || 1;
    gx = (s.orange.x - f.x) / o;
    gy = (s.orange.y - f.y) / o;
  } else if (b.back > 0) {
    gx = -gx;
    gy = -gy;
  } else if (d < near * 0.75) {
    // Close enough: circle round to the middle, so its whacks push the foe out.
    const c = Math.hypot(f.x, f.y) || 1;
    const side = gx * -f.y + gy * f.x > 0 ? 1 : -1;
    const mind = skill * Math.min(1, edge * 1.4);
    [gx, gy] = [-gy * side * 0.6 - (f.x / c) * mind, gx * side * 0.6 - (f.y / c) * mind];
  }
  if (edge > 0.8 && random() < 0.3 + skill * 0.7) {
    gx -= f.x / grass;
    gy -= f.y / grass;
  }
  // Beginners wander about.
  const daft = (1 - skill) * 1.1 * (random() - 0.5) * 2;
  const g = Math.hypot(gx, gy);
  const a = Math.atan2(gy, gx) + daft;
  const lazy = random() < (1 - skill) * 0.3;
  b.mx = g < 0.1 || lazy ? 0 : Math.round(Math.cos(a) * 100) / 100;
  b.my = g < 0.1 || lazy ? 0 : Math.round(Math.sin(a) * 100) / 100;

  if (b.whack < 0 && f.swing < 0 && d < near + skill * 6 && random() < 0.35 + skill * 0.6) {
    b.whack = Math.round((1 - skill) * 14 * random());
    // After a whack, a clever one steps out of reach until it can whack again.
    if (random() < 0.15 + skill * 0.35) b.back = Math.round(k.cooldown * 0.7);
  }
  if (d > 200 && !f.rollRest && random() < 0.02 + skill * 0.05 && edge < 0.6) {
    input.roll = true;
    input.mx = gx;
    input.my = gy;
  }
  return input;
}

