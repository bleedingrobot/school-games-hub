/**
 * The class table (docs/BOOSTER-PLAN.md): the lobby where everyone gathers, the game itself, and how it went. A teacher can put
 * it on the big screen: who is here, the battle everyone wants to see, and the leaders.
 */
import { useEffect, useRef } from 'react';
import { ROUNDS } from '../../../shared/booster/config';
import { CHEERS } from '../../../shared/duo/types';
import { useSound } from '../../sound';
import type { TableBackend } from './backend';
import { Battle, Playing, Standings, Teams, TopBar, useClock } from './Play';
import { music, playCue } from './sound';
import { useClassTable } from './useTable';

export function ClassGame({ backend, room, title, watch, wrapper, onSeen, onLeave }: {
  backend: TableBackend; room: string; title: string; watch: boolean; wrapper: number; onSeen: (seen: readonly number[], gold: readonly number[]) => void; onLeave: () => void;
}) {
  const t = useClassTable(backend, room, watch, () => undefined);
  const { soundOn } = useSound();
  const { view, info } = t;
  const clock = useClock(view, t.at);
  const playing = info?.phase === 'play' && !!view;
  const { warm } = t;
  useEffect(() => { if (!watch) warm(); }, [warm, watch]);
  useEffect(() => { music(soundOn, view?.phase === 'ready'); return () => music(false); }, [soundOn, view?.phase]);
  const over = info?.phase === 'over' && view?.phase === 'over';
  const kept = useRef('');
  useEffect(() => {
    if (!over || !view?.me || !info || kept.current === `${info.game}`) return;
    kept.current = `${info.game}`;
    onSeen(view.me.seen, [...view.me.line, ...view.me.bench].filter((p) => p[1] >= 3).map((p) => p[0]));
    if (soundOn) playCue('win');
  }, [over, view, info, onSeen, soundOn]);
  const leave = () => { t.leave(); onLeave(); };

  const cheers = !watch && <span className="bst-cheerrow">{CHEERS.map((c, n) => <button key={c.words} type="button" className="bst-cheerbtn" onClick={() => t.sendCheer(n)} aria-label={c.words}>{c.emoji}</button>)}</span>;
  const pupils = info?.people.filter((p) => !p.watch) ?? [];
  let body: React.ReactNode;
  if (t.state === 'failed') body = <section className="bst-panel bst-mid"><h2>That’s the end of this table</h2><p role="status">{t.problem}</p><button type="button" className="bst-btn bst-btn--main" onClick={leave}>Back</button></section>;
  else if (!info) body = <section className="bst-panel bst-mid"><h2>{title}</h2><p role="status">Finding your class’s table…</p></section>;
  else if (playing && view && info.me.seat === null && !watch) body = <section className="bst-panel bst-mid"><h2>The table is full</h2><p>You are in the next game. Here is how this one is going.</p><Standings table={t} view={view} few={5} /></section>;
  else if (playing && view && watch) {
    body = (
      <div className="bst-big">
        <div className="bst-big__main">
          {view.phase === 'battle' && view.fight ? <Battle table={t} view={view} home={false} />
            : <section className="bst-panel bst-mid"><h2>{view.phase === 'draft' ? 'Keep one, pass the rest on!' : 'Snack questions, then get your line ready'}</h2><p className="bst-big__count">{view.all.filter((a, i) => a[2] && !t.house[i]).length} of {t.house.filter((h) => !h).length} ready</p>{view.round === 1 && <Teams view={view} />}</section>}
        </div>
        <aside className="bst-panel"><h2>Leaders</h2><Standings table={t} view={view} few={6} /></aside>
      </div>
    );
  } else if (playing) body = <Playing table={t} wrapper={wrapper} home={false} cheers={cheers} />;
  else {
    body = (
      <section className="bst-panel bst-panel--wide bst-mid">
        {over && view ? (
          <>
            <h2>{watch || !t.end ? 'What a draft!' : t.end.pupils > 1 && t.end.place === 1 ? 'You won the class draft!' : t.end.pupils > 3 && t.end.place <= 3 ? `${t.end.place === 2 ? 'Second' : 'Third'} in the class!` : `You won ${t.end.wins} of ${ROUNDS} battles!`}</h2>
            <Standings table={t} view={view} few={5} />
          </>
        ) : <h2>{title}</h2>}
        <p>{pupils.length === 1 ? 'One player here so far.' : `${pupils.length} players here.`} Computer players fill the empty seats.</p>
        <ul className="bst-people">{info.people.map((p, i) => <li key={`${p.name}${i}`}>{p.teacher ? '🧑‍🏫' : '🎴'} {p.name}{p.watch && ' (big screen)'}</li>)}</ul>
        {info.me.canStart ? <button type="button" className="bst-btn bst-btn--main bst-btn--big" onClick={t.go}>{over ? 'Play again' : 'Start the draft'}</button>
          : <p role="status">{info.people.some((p) => p.teacher) ? 'Your teacher will start it.' : pupils.length ? `${pupils[0].name} can start it.` : ''}</p>}
      </section>
    );
  }
  return (
    <>
      <TopBar title={title} view={playing ? view : null} seat={t.seat} clock={playing ? clock : null} onLeave={leave} />
      <main className="bst-stage">{body}</main>
      {t.state === 'back' && <p className="duo-notice" role="status">Finding the way back… the computer plays for you until then.</p>}
      {t.cheer && <p key={t.cheer.key} className="bst-cheerpop" role="status"><b>{t.cheer.name}</b> {CHEERS[t.cheer.n]?.emoji} {CHEERS[t.cheer.n]?.words}</p>}
    </>
  );
}
