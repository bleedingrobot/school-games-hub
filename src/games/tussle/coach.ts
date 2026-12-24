/** The guided first match, against Dozy (docs/TUSSLE-PLAN.md): what the coach says now, from what a pupil can see. */
import { CARDS } from '../../../shared/tussle/config';
import type { TussleView } from '../../../shared/tussle/duo';
import type { Lesson } from '../../duo/DuoCoach';
import { COACH } from './words';

export function coach(v: TussleView, read: ReadonlySet<string>): Lesson | null {
  const tell = (id: keyof typeof COACH, at?: string): Lesson | null => (read.has(id) ? null : { id, say: COACH[id], read: true, at });
  const dear = v.me.hand.some((n) => CARDS[n].cost > v.me.c[3][CARDS[n].kind]);
  return tell('win', 'goal')
    ?? tell('stuff', 'purse')
    ?? (v.r === 1 && !v.me.quick.length ? { id: 'card', say: COACH.card } : null)
    ?? (v.r >= 2 ? tell('wall', 'wall') : null)
    ?? (v.r >= 2 && dear ? tell('dear') : null)
    ?? (v.r >= 3 ? tell('both') : null)
    ?? (v.me.stars > 0 ? tell('stars', 'stars') : null);
}
