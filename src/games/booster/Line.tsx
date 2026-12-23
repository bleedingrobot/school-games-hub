/** My line and bench (docs/BOOSTER-PLAN.md): tap one, then another, to swap them; feed a snack to the chosen one; and which team cheers are awake. */
import { useState } from 'react';
import { palHearts, type Line, type Pal } from '../../../shared/booster/battle';
import { CARDS, CHEER_AT, TEAMS } from '../../../shared/booster/cards';
import { arrange, type Seat } from '../../../shared/booster/table';
import type { Twist } from '../../../shared/booster/config';
import { CardSays, PalFace, teamStyle } from './Card';

export function Cheers({ line }: { line: Line }) {
  const counts = TEAMS.map((t, k) => ({ t, k, n: line.filter((p) => CARDS[p.c].team === k).length })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
  return (
    <ul className="bst-cheers" aria-label="Team cheers">
      {counts.map(({ t, k, n }) => {
        const level = n >= CHEER_AT[1] ? 2 : n >= CHEER_AT[0] ? 1 : 0;
        return (
          <li key={t.id} className={level ? 'on' : undefined} style={teamStyle(k)}>
            <span aria-hidden="true">{t.emoji}</span> <b>{n}/{level ? CHEER_AT[1] : CHEER_AT[0]}</b> <span>{level ? t.cheer[level - 1] : `${CHEER_AT[0] - n} more ${t.name.slice(0, -1)}`}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function LineEditor({ line, bench, most, snacks, twist, onLine, onFeed, busy }: {
  line: Line; bench: Line; most: number; snacks: number; twist: Twist; onLine: (order: number[]) => void; onFeed: (n: number) => void; busy?: boolean;
}) {
  const [at, setAt] = useState<number | null>(null);
  const all = [...line, ...bench];
  const chosen: Pal | undefined = at === null ? undefined : all[at];
  const tap = (n: number) => {
    if (at === null || !all[at]) return setAt(n);
    if (at === n) return setAt(null);
    if (at >= line.length && n >= line.length) return setAt(n);
    const order = all.map((_, i) => i);
    [order[at], order[n]] = [order[n], order[at]];
    onLine(order.slice(0, line.length));
    setAt(null);
  };
  const tidy = () => {
    // The computer players' own way of choosing a line, run on a copy; find where each one was.
    const s = { line: [...line], bench: [...bench] } as Seat;
    arrange({ rng: 1, twist } as Parameters<typeof arrange>[0], s, 1);
    onLine(s.line.map((p) => all.indexOf(p)));
    setAt(null);
  };
  const spot = (p: Pal, i: number) => (
    <button key={i} type="button" className="bst-slot" aria-pressed={at === i} disabled={busy} onClick={() => tap(i)} aria-label={`${CARDS[p.c].name}, ${i < line.length ? `place ${i + 1} in the line` : 'on the bench'}, ${palHearts(p)} hearts`}><PalFace pal={p} /></button>
  );
  return (
    <section className="bst-edit" aria-label="My line">
      <p className="bst-edit__says" role="status">
        {chosen ? <CardSays pal={chosen} /> : all.length ? 'Tap one to see its trick. Then tap another to swap them.' : ''}
      </p>
      <div className="bst-edit__line">
        <span className="bst-edit__tag">Front</span>
        {line.map(spot)}
        {Array.from({ length: Math.max(0, most - line.length) }, (_, i) => <span key={`e${i}`} className="bst-slot bst-slot--empty" aria-hidden="true" />)}
      </div>
      {bench.length > 0 && <div className="bst-edit__line bst-edit__line--bench"><span className="bst-edit__tag">Bench</span>{bench.map((p, i) => spot(p, i + line.length))}</div>}
      <Cheers line={line} />
      <div className="bst-row">
        {snacks > 0 && chosen ? <button type="button" className="bst-btn bst-btn--snack" disabled={busy} onClick={() => onFeed(at as number)}>🍪 Feed {CARDS[chosen.c].name}: +1 and +1</button>
          : snacks > 0 && <span className="bst-hint">🍪 {snacks} {snacks === 1 ? 'snack' : 'snacks'}: tap a creature to feed it</span>}
        <button type="button" className="bst-btn bst-btn--small" disabled={busy || line.length < 2} onClick={tidy}>✨ Sort my line</button>
      </div>
    </section>
  );
}
