/** A Tour table at home (docs/BOOSTER-PLAN.md): the same game against computer players, with no clocks, kept at the start of each round. */
import { useEffect, useRef, useState } from 'react';
import { HELP, HOUSE_NAMES, TOUR } from '../../../shared/booster/config';
import { places, type Opening, type Table } from '../../../shared/booster/table';
import type { DuoBackend } from '../../duo/backend';
import { useSound } from '../../sound';
import { Playing, Standings, Teams, TopBar } from './Play';
import { starCount, starsFor } from './save';
import { music, playCue } from './sound';
import { useHomeTable } from './useTable';

export function openingFor(stop: number, misses: number): Opening {
  const s = TOUR[stop];
  const seed = Math.floor(Math.random() * 2 ** 31);
  const names = [...HOUSE_NAMES].sort(() => Math.random() - 0.5);
  const skill = Math.max(0, s.skill - misses * HELP);
  // The host is the best player there.
  return { seed, clocks: false, twist: s.twist, seats: [{ name: 'You', bot: null }, ...Array.from({ length: s.seats - 1 }, (_, i) => ({ name: i ? names[i] : s.host, bot: i ? Math.max(0, skill - 0.05) : Math.min(1, skill + (misses ? 0 : 0.1)) }))] };
}

export interface Ended { place: number; seen: number[]; gold: number[] }
export function HomeGame({ duo, stop, misses, kept, wrapper, onRound, onEnd, onLeave, after }: {
  duo: DuoBackend; stop: number; misses: number; kept: Table | null; wrapper: number; onRound: (t: Table) => void; onEnd: (e: Ended) => void; onLeave: () => void;
  /** Under the result: what was won, and where to next. */
  after: React.ReactNode;
}) {
  const [opening] = useState(() => openingFor(stop, misses));
  const ended = useRef(false);
  const { soundOn } = useSound();
  const t = useHomeTable(duo, opening, kept, (x) => {
    if (x.phase !== 'over') return onRound(x);
    if (ended.current) return;
    ended.current = true;
    const me = x.seats[0];
    const place = places(x)[0];
    if (soundOn) playCue(starsFor(place, x.seats.length) ? 'win' : 'lose');
    onEnd({ place, seen: me.seen, gold: [...me.line, ...me.bench].filter((p) => p.l >= 3).map((p) => p.c) });
  });
  const { warm } = t;
  useEffect(() => warm(), [warm]);
  const view = t.view;
  useEffect(() => { music(soundOn, view?.phase === 'ready'); return () => music(false); }, [soundOn, view?.phase]);
  const [met, setMet] = useState(!!kept);
  if (!view) return null;
  const s = TOUR[stop];
  const place = view.phase === 'over' ? 1 + view.all.filter((a) => a[0] * 100 + a[1] > view.all[0][0] * 100 + view.all[0][1]).length : 0;
  const got = place ? starsFor(place, view.all.length) : 0;
  return (
    <>
      <TopBar title={s.name} view={view.phase === 'over' ? null : view} seat={0} clock={null} onLeave={onLeave} />
      <main className="bst-stage">
        {!met ? (
          <section className="bst-panel bst-mid" role="dialog" aria-labelledby="bst-hello">
            <span className="bst-panel__big" aria-hidden="true">{s.emoji}</span>
            <h2 id="bst-hello">{s.host}</h2>
            <p>“{s.hello}”</p>
            <p className="bst-rule">{s.rule}</p>
            <Teams view={view} />
            <p>{s.seats} players. Finish in the top half to clear the table.</p>
            <button type="button" className="bst-btn bst-btn--main bst-btn--big" autoFocus onClick={() => setMet(true)}>Sit down</button>
          </section>
        ) : view.phase === 'over' ? (
          <section className="bst-panel bst-panel--wide bst-mid" role="dialog" aria-labelledby="bst-end">
            <h2 id="bst-end">{place === 1 ? 'You won the table!' : got ? `You came ${['', '', 'second', 'third', 'fourth'][place]}!` : place <= view.all.length / 2 + 1 ? 'So close!' : 'Good drafting!'}</h2>
            <span className="bst-stars bst-stars--big" role="img" aria-label={`${starCount(got)} of 3 stars`}>{[1, 2, 4].map((b) => <i key={b} className={got & b ? 'on' : undefined}>★</i>)}</span>
            <Standings table={t} view={view} />
            {after}
          </section>
        ) : <Playing table={t} wrapper={wrapper} home />}
      </main>
    </>
  );
}
