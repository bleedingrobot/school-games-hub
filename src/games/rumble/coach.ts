/** The guided first battle, against Squeak (docs/RUMBLE-PLAN.md): what the coach says now, from what a pupil can see. */
import { CARDS } from '../../../shared/rumble/cards';
import { POWER_COST } from '../../../shared/rumble/config';
import type { RumbleView, Table } from '../../../shared/rumble/duo';
import type { Lesson } from '../../duo/DuoCoach';
import type { Todo } from './hint';
import { COACH } from './words';

export function coach(v: RumbleView, t: Table, can: Todo, read: ReadonlySet<string>): Lesson | null {
  const tell = (id: keyof typeof COACH, at?: string): Lesson | null => (read.has(id) ? null : { id, say: COACH[id], read: true, at });
  const act = (id: keyof typeof COACH, at?: string): Lesson => ({ id, say: COACH[id], at });
  const critters = t.units.filter((x) => x.s === 0 && x.c !== -1);
  const awake = critters.some((x) => can.moves.includes(x.u));
  const turn = v.me.turns;
  return tell('win', 'champion')
    ?? tell('sparks', 'sparks')
    ?? (turn === 1 && !critters.length && can.cards.some((i) => CARDS[v.me.hand[i]].kind === 'critter') ? act('card', 'cards') : null)
    ?? (critters.length ? tell('numbers', 'mine') : null)
    ?? (turn === 1 && critters.length && !awake ? tell('sleep', 'mine') : null)
    ?? (turn <= 5 && can.bonks.length ? act('bonk', 'bonks') : null)
    ?? (turn === 2 && awake ? act('move', 'mine') : null)
    ?? (turn >= 2 ? tell('stone') : null)
    ?? (turn >= 2 && v.me.power <= 0 && v.me.sparks >= POWER_COST ? tell('power', 'power') : null)
    ?? (turn >= 2 && !can.cards.length && !v.me.swapped && v.me.hand.length ? tell('swap', 'swap') : null)
    ?? (turn === 1 ? act('end', 'end') : null);
}
