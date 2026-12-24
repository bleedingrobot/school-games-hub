/** The next-step line (docs/LANDS-PLAN.md): one thing to do now, and what to light up. A pure function of what a pupil can see. */
import { CARDS, FLIES, GUARD, isCreature, LANDS, MOST_CREATURES } from '../../../shared/lands/config';
import { aimOf, attackTargets, isLand, payFor, READY, THEM, type LandsView } from '../../../shared/lands/duo';

const purse = (v: LandsView) => ({ kinds: v.me.kinds, lands: v.me.l, used: v.me.u, sparks: v.me.k });
/** What a hand card would cost in sparks if it can be played now, or null if it can't. */
export function canPlay(v: LandsView, card: number): number | null {
  if (!v.mine) return null;
  if (isLand(card)) return v.me.land ? 0 : null;
  const k = CARDS[card];
  const pay = payFor(purse(v), k);
  if (!pay || (isCreature(k) && v.me.t.length >= MOST_CREATURES)) return null;
  const aim = aimOf(k);
  if (!isCreature(k) && ((aim === 'mine' && !v.me.t.length) || (aim === 'foe' && !v.them.t.length))) return null;
  return pay.sparks;
}
/** Enough magic for this card, but not enough of it from the card's own land. */
export function wrongLand(v: LandsView, card: number): boolean {
  if (isLand(card)) return false;
  const p = purse(v);
  return !payFor(p, CARDS[card]) && p.lands[0] + p.lands[1] - p.used[0] - p.used[1] + p.sparks >= CARDS[card].cost;
}
/** Why a card can't be played now, in a pupil's words. */
export function whyNot(v: LandsView, card: number): string {
  if (!v.mine) return 'Wait for your turn.';
  if (isLand(card)) return 'One land each turn. Save this for your next one.';
  const k = CARDS[card];
  if (wrongLand(v, card)) return `It needs ${k.own} ${LANDS[k.land].emoji} from ${LANDS[k.land].name}.`;
  if (!payFor(purse(v), k)) return 'You need more magic for this one.';
  if (isCreature(k) && v.me.t.length >= MOST_CREATURES) return 'Your side is full. Six creatures is the most.';
  return aimOf(k) === 'mine' ? 'You need a creature to use this on.' : 'They have no creatures to use this on.';
}
export const targetsOf = (v: LandsView, attacker: number): number[] => {
  const flags = v.me.t.find((x) => x[0] === attacker)?.[5] ?? 0;
  return attackTargets(v.them.t.map((x) => ({ u: x[0], keys: x[5] })), flags);
};
/** Whether a card wants something picked, and what may be picked (creature numbers, -1 me, -2 them). */
export function aimsOf(v: LandsView, card: number): number[] | null {
  if (isLand(card)) return null;
  const aim = aimOf(CARDS[card]);
  const mine = v.me.t.map((x) => x[0]);
  const foes = v.them.t.map((x) => x[0]);
  const list = aim === 'mine' ? mine : aim === 'foe' ? foes : aim === 'any' ? [THEM, ...foes] : [];
  return aim && list.length ? list : null;
}

export interface Hint { say: string; light: 'land' | 'card' | 'attack' | 'end' | null }
export function hint(v: LandsView, them: string): Hint {
  if (!v.mine) return { say: v.p === 'turn' || v.p === 'rest' ? `${them} is taking a turn…` : '', light: null };
  if (v.me.land && v.me.hand.some(([, c]) => isLand(c))) return { say: 'Tap a land card to put it down.', light: 'land' };
  if (v.me.t.some((x) => x[5] & READY && x[2] > 0)) {
    const stuck = v.them.t.some((x) => x[5] & GUARD);
    const flyer = v.me.t.some((x) => x[5] & READY && x[5] & FLIES);
    if (v.me.hand.some(([, c]) => !isLand(c) && isCreature(CARDS[c]) && canPlay(v, c) === 0)) return { say: 'Tap a glowing card to play it.', light: 'card' };
    return { say: stuck && !flyer ? 'Tap a glowing creature, then attack their guard.' : 'Tap a glowing creature, then who to attack.', light: 'attack' };
  }
  const costs = v.me.hand.filter(([, c]) => !isLand(c)).map(([, c]) => canPlay(v, c)).filter((n) => n !== null);
  if (costs.includes(0)) return { say: 'Tap a glowing card to play it.', light: 'card' };
  if (costs.length) return { say: 'Yellow cards use up sparks. Play one, or end your turn.', light: 'end' };
  return { say: 'All done? End your turn.', light: 'end' };
}
