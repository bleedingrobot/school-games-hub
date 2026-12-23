/**
 * A sensible player for Dungeon Scoundrel: the hint on the screen ("Show me"), the simulator (scripts/scoundrel-sim.mjs) and the
 * test that every floor can be cleared. It tries every order for the cards it can see and never looks at what is still to come.
 */
import { CHARMS, EVENTS, FLOORS, SPECIALS } from './config';
import { apply, copy, legal, preview, type Card, type State } from './rules';

/** What a card is worth to have. */
const worth = (c: Card, s: State) =>
  c.kind === 'weapon' ? Math.max(0.5, (c.v - (s.weapon?.v ?? 0) * 0.4) * 0.7) : c.kind === 'potion' ? Math.min(c.v * 0.5, 4) : c.kind === 'special' ? 3 : 0;

function value(s: State): number {
  if (s.phase === 'down') return -40 + s.monsters;
  if (s.phase === 'lost') return -100;
  if (s.phase === 'won') return 200 + s.hearts;
  let v = s.hearts * 1.5 - (s.hearts <= 5 ? 6 - s.hearts : 0) + s.gold * 0.15 + s.charms.length * 5 + s.streak * 0.8;
  if (s.weapon) v += s.weapon.v * Math.min(s.weapon.uses, 4) * 0.4;
  v += (s.smoke ? 3 : 0) + (s.swing ? 2.5 : 0) + s.sauce * 0.8;
  for (const c of s.pocket) v += worth(c, s) * 0.9;
  for (const c of s.room) {
    if (c.kind === 'boss') v -= c.v * 1.2;
    else if (c.kind === 'monster') v -= 2 + Math.max(0, preview(s, c).hurt) * 0.9;
    else v += worth(c, s) * 0.8;
  }
  return v;
}

/** The best order for the cards on the table: its first move and how good it leaves things. */
function look(s: State, deep: number): { move: string; value: number } {
  const start = s.cleared;
  let best = { move: '', value: -Infinity };
  const seen = new Map<string, number>();
  const key = (x: State) => `${x.room.map((c) => `${c.n}.${c.v}`).join()}|${x.pocket.map((c) => c.n).join()}|${x.weapon?.v}.${x.weapon?.uses}|${x.hearts}|${x.streak}|${x.smoke}${x.swing}${x.sneak}${x.sauce}${x.dance}${x.rage}`;
  const go = (x: State, first: string, left: number) => {
    if (x.phase !== 'room' || x.cleared > start) {
      const v = value(x);
      if (v > best.value) best = { move: first, value: v };
      return;
    }
    const k = key(x);
    if ((seen.get(k) ?? -1) >= left) return;
    seen.set(k, left);
    if (!left) return;
    for (const m of legal(x)) {
      if (m === 'r' || m === 'w0' || m === 'w1') continue;
      if (m === 'n') {
        // What comes next can't be seen: judge the room as it stands.
        const v = value(x) + 1 - (x.room.some((c) => c.kind === 'boss') ? 6 + x.thumps * 2 : 0);
        if (v > best.value) best = { move: first || 'n', value: v };
        continue;
      }
      const y = copy(x);
      apply(y, m);
      go(y, first || m, left - 1);
    }
  };
  go(s, '', deep);
  return best;
}

const rate = (id: number) => CHARMS[id].rare * 3 + (CHARMS[id].does.attack ?? 0) * 3 + (CHARMS[id].does.hearts ?? 0) * 0.5 + (CHARMS[id].does.uses ? 3 : 0) + (CHARMS[id].does.missFirst ? 3 : 0) + (CHARMS[id].does.gold ? -2 : 0);
const most = (list: readonly number[], score: (n: number, i: number) => number) => list.reduce((b, n, i) => (score(n, i) > score(list[b], b) ? i : b), 0);

/** The move this player would make. `maths`: how often its answers are right (null: never asks). */
export function suggest(s: State, maths: () => boolean = () => true, deep = 6): string {
  switch (s.phase) {
    case 'lucky': case 'chest': case 'down': return maths() ? 'm1' : 'm0';
    case 'charm': return `k${most(s.offer, rate)}`;
    case 'doors': {
      const low = s.hearts / s.most;
      return `d${s.doors.map((d) => (d === 'camp' ? 8 - low * 7 : d === 'chest' ? 5 : d === 'shop' ? s.gold / 5 : d === 'mystery' ? 3 : low > 0.7 && s.weapon ? 4 : 0)).reduce((b, v, i, l) => (v > l[b] ? i : b), 0)}`;
    }
    case 'camp': return s.hearts / s.most > 0.75 && s.weapon ? 'f1' : 'f0';
    case 'shop': {
      const can = legal(s);
      if (can.includes('s3')) return 's3';
      if (can.includes('s0') && s.most - s.hearts >= 7) return 's0';
      if (can.includes('s1') && (!s.weapon || s.offer[0] > s.weapon.v + 1 || s.weapon.uses < 2)) return 's1';
      return can.includes('s2') ? 's2' : 'x';
    }
    case 'mystery': {
      const can = legal(s);
      const good = (m: string) => {
        const c = EVENTS[s.event].choices[Number(m[1])];
        const o = c.then;
        return (o.charm !== undefined ? 6 : 0) + (o.gold ?? 0) * 0.3 * (c.odds ?? 1) + Math.min(o.hearts ?? 0, s.most - s.hearts) * (s.hearts <= 8 ? 3 : 1) + (o.most ?? 0) + (o.sharpen ?? 0) * 1.5 - (c.need ?? 0) * 0.2;
      };
      return can.reduce((b, m) => (good(m) > good(b) ? m : b), can[0]);
    }
    default: break;
  }
  const can = legal(s);
  if (can.includes('w1') && s.weapon && s.weapon.uses === 1 && s.weapon.v >= 5) return maths() ? 'w1' : 'w0';
  const plan = look(s, deep);
  // Run from a room that would hurt a lot, if the next can't be worse.
  if (can.includes('r') && s.room.filter((c) => c.kind === 'monster').length >= 3) {
    const cost = value(s) - plan.value;
    if (plan.value < 0 || cost > 7) return 'r';
  }
  return plan.move || can.find((m) => m !== 'r' && m !== 'h0') || 'g';
}

/** A beginner: picks up weapons, bops from the weakest monster up, and doesn't think ahead. */
export function beginner(s: State, random: () => number, maths: () => boolean): string {
  if (s.phase !== 'room') return s.phase === 'lucky' || s.phase === 'chest' || s.phase === 'down' ? (maths() ? 'm1' : 'm0') : legal(s)[Math.floor(random() * legal(s).length)];
  const can = legal(s);
  if (can.includes('r') && s.hearts < 9 && s.room.filter((c) => c.kind === 'monster').length > 2 && random() < 0.6) return 'r';
  const at = (f: (c: Card) => boolean) => s.room.findIndex(f);
  if (!s.weapon) { const i = at((c) => c.kind === 'weapon'); if (i >= 0) return `c${i}`; const p = s.pocket.findIndex((c) => c.kind === 'weapon'); if (p >= 0) return `p${p}`; }
  const boss = at((c) => c.kind === 'boss');
  if (boss >= 0 && s.weapon) return `c${boss}`;
  const special = at((c) => c.kind === 'special' && SPECIALS[c.v].id !== 'broom');
  if (special >= 0) return `c${special}`;
  if (s.hearts <= s.most - 5) { const i = at((c) => c.kind === 'potion'); if (i >= 0 && !s.drunk) return `c${i}`; }
  if (can.includes('n')) return 'n';
  const monsters = s.room.map((c, i) => ({ c, i })).filter((x) => x.c.kind === 'monster').sort((a, b) => a.c.v - b.c.v);
  if (monsters.length) return `c${monsters[0].i}`;
  return can.find((m) => m[0] === 'c') ?? can[0];
}

export const FLOOR_COUNT = FLOORS.length;
