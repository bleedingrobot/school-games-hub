/** The guided first duel, against Button (docs/LANDS-PLAN.md): what the coach says now, from what a pupil can see. */
import { CARDS, GUARD, isCreature } from '../../../shared/lands/config';
import { isLand, LAND, READY, type LandsView } from '../../../shared/lands/duo';
import type { Lesson } from '../../duo/DuoCoach';
import { canPlay, wrongLand } from './hint';
import { COACH } from './words';

/** The land to put down first: the one that pays for a creature in hand straight away. */
export function firstLand(v: LandsView): number | null {
  const cheap = v.me.hand.find(([, c]) => !isLand(c) && isCreature(CARDS[c]) && CARDS[c].cost === 1);
  const land = cheap && LAND + CARDS[cheap[1]].land;
  return land && v.me.hand.some(([, c]) => c === land) ? land : null;
}

export function coach(v: LandsView, read: ReadonlySet<string>): Lesson | null {
  if (!v.mine) return null;
  const tell = (id: keyof typeof COACH, at?: string): Lesson | null => (read.has(id) ? null : { id, say: COACH[id], read: true, at });
  const act = (id: keyof typeof COACH, at?: string): Lesson => ({ id, say: COACH[id], at });
  const awake = v.me.t.some((x) => x[5] & READY && x[2] > 0);
  const canLand = v.me.land && v.me.hand.some(([, c]) => isLand(c));
  const first = v.t === 1;
  return tell('win', 'them')
    ?? (first && canLand ? act('land', 'land') : null)
    ?? (v.me.l[0] + v.me.l[1] > 0 ? tell('magic', 'magic') : null)
    ?? (first && !v.me.t.length && v.me.hand.some(([, c]) => !isLand(c) && isCreature(CARDS[c]) && canPlay(v, c) === 0) ? act('card', 'card') : null)
    ?? (v.me.t.length ? tell('numbers', 'mine') : null)
    ?? (v.me.t.length && !awake && first ? tell('rest', 'mine') : null)
    ?? (v.me.k > 0 ? tell('sparks', 'sparks') : null)
    ?? (awake && v.them.t.some((x) => x[5] & GUARD) ? tell('guard', 'guard') : null)
    ?? (awake && v.t <= 5 ? act('attack', 'mine') : null)
    ?? (!canLand && v.me.hand.some(([, c]) => wrongLand(v, c)) ? tell('own') : null)
    ?? (first ? act('end', 'end') : null);
}
