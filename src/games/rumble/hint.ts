/** The one line that always says what to do next (docs/RUMBLE-PLAN.md): a sentence, one action, never which card is best. */
import { CARDS } from '../../../shared/rumble/cards';
import { movesOf, spotsFor, targetsOf, type Table } from '../../../shared/rumble/duo';
import type { RumbleView } from '../../../shared/rumble/duo';

export interface Todo { cards: number[]; bonks: number[]; moves: number[] }

/** Everything I could still do this turn: hand places, and units. */
export function todo(t: Table, v: RumbleView): Todo {
  const mine = t.units.filter((x) => x.s === 0);
  return {
    cards: v.me.hand.flatMap((card, n) => {
      const c = CARDS[card];
      return c.cost <= v.me.sparks && (c.kind === 'trick' ? !c.aim || t.units.some((x) => (c.aim === 'pal' || c.aim === 'palCritter' ? x.s === 0 : x.s === 1) && (c.aim === 'foe' || c.aim === 'pal' || x.c !== -1)) : spotsFor(t, 0, card).length > 0) ? [n] : [];
    }),
    bonks: mine.filter((x) => targetsOf(t, x).length).map((x) => x.u),
    moves: mine.filter((x) => movesOf(t, x).length).map((x) => x.u),
  };
}

export function hint(d: Todo, v: RumbleView): string {
  if (d.cards.length) return `You have ${v.me.sparks} ${v.me.sparks === 1 ? 'spark' : 'sparks'}. Tap a card to play it.`;
  if (d.bonks.length) return 'Tap a critter that can bonk, then a foe with a red ring.';
  if (d.moves.length) return 'Tap a critter to move it, or end your turn.';
  return 'All done! End your turn.';
}
