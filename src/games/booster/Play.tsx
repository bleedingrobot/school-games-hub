/**
 * One game at a table on the screen (docs/BOOSTER-PLAN.md), at home or in class: the pack, getting the line ready with two
 * questions, and the battle. The rules (shared/booster/table.ts) decide everything; this keeps only what I am looking at.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { TEAMS } from '../../../shared/booster/cards';
import { crowns, GRAB_COST, LINE, PICKS, QUESTIONS, ROUNDS, SNACKS } from '../../../shared/booster/config';
import { battle, type Pal } from '../../../shared/booster/battle';
import { battleOptions, canGrab, cardOf, levelOf, pals, type TableView } from '../../../shared/booster/table';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useBreakQuestions } from '../../duo/useBreakQuestions';
import { useSound } from '../../sound';
import { CardFace, CardSays, PalFace, Wrapper } from './Card';
import { Fight } from './Fight';
import { Cheers, LineEditor } from './Line';
import { playCue } from './sound';
import type { TableState } from './useTable';

/** Seconds left, counted here between the room's pictures. */
export function useClock(view: TableView | null, at: number): number | null {
  const [, tick] = useState(0);
  const on = !!view?.left;
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => tick((n) => n + 1), 500);
    return () => clearInterval(t);
  }, [on]);
  return view?.left ? Math.max(0, Math.round((view.left - (performance.now() - at)) / 1000)) : null;
}
const typing = () => [...document.querySelectorAll('[role="dialog"]')].some((d) => d.getClientRects().length > 0);

export function TopBar({ title, view, seat, clock, onLeave, children }: { title: string; view: TableView | null; seat: number | null; clock: number | null; onLeave: () => void; children?: React.ReactNode }) {
  const { soundOn, setSoundOn } = useSound();
  return (
    <header className="bst-top">
      <button type="button" className="bst-chip" onClick={onLeave}>✕<span className="bst-wide"> Leave</span></button>
      <strong className="bst-top__title">{view ? <><span className="bst-wide">{title} · </span>Round {view.round} of {ROUNDS}</> : title}</strong>
      {clock !== null && <span className={`bst-chip bst-clock${clock <= 5 ? ' bst-clock--soon' : ''}`} role="timer">⏱ {clock}</span>}
      {view?.me && seat !== null && <><span className="bst-chip" aria-label={`${view.me.snacks} snacks`}>🍪 {view.me.snacks}</span>{/* Not while a battle is playing: the count already knows who won. */}{view.phase !== 'battle' && <span className="bst-chip" aria-label={`${view.all[seat]?.[0] ?? 0} crowns`}>👑 {view.all[seat]?.[0] ?? 0}</span>}</>}
      {children}
      <button type="button" className="bst-chip" aria-pressed={soundOn} aria-label="Sound" onClick={() => setSoundOn(!soundOn)}>{soundOn ? '🔊' : '🔇'}</button>
    </header>
  );
}

/** Everyone round the table in a row, the ones beside me lit up: who I pass to and whose pack I get. */
function Ring({ table, view }: { table: TableState; view: TableView }) {
  if (table.seat === null || view.phase !== 'draft') return null;
  const n = table.names.length;
  const to = (table.seat + (view.round % 2 ? 1 : n - 1)) % n;
  const from = (table.seat + (view.round % 2 ? n - 1 : 1)) % n;
  return <p className="bst-ring"><span>{table.names[from]}</span> <i aria-hidden="true">→</i> <b>you</b> <i aria-hidden="true">→</i> <span>{table.names[to]}</span></p>;
}

function Draft({ table, view, wrapper }: { table: TableState; view: TableView; wrapper: number }) {
  const { soundOn } = useSound();
  const me = view.me as NonNullable<TableView['me']>;
  const [chosen, setChosen] = useState<{ key: string; list: number[] }>({ key: '', list: [] });
  const [grab, setGrab] = useState(false);
  const packKey = `${view.round}:${me.kept}:${me.pack ? 1 : 0}`;
  const [sent, setSent] = useState('');
  // Only ever for this pack: the next one is smaller, and nothing in it is chosen yet.
  const picked = chosen.key === packKey ? chosen.list : [];
  const setPicked = (list: number[]) => setChosen({ key: packKey, list });
  useEffect(() => setGrab(false), [packKey]);
  // A move that got lost on bad wifi: let them tap again.
  useEffect(() => {
    if (sent !== packKey) return;
    const t = setTimeout(() => setSent(''), 4000);
    return () => clearTimeout(t);
  }, [sent, packKey]);
  const fresh = me.kept === 0 && me.pack;
  const [opened, setOpened] = useState(0);
  const wrapped = !!fresh && opened !== view.round;
  const pack = me.pack;
  const line = pals(me.line);
  const all = [...line, ...pals(me.bench)];
  const canTwo = !!pack && canGrab({ snacks: me.snacks, packs: [{ cards: pack, kept: me.packKept }] });
  const most = grab ? 2 : 1;
  const open = () => { if (soundOn) playCue('open'); setOpened(view.round); };
  const tap = (n: number) => {
    if (soundOn) playCue('pick');
    setPicked(picked.includes(n) ? picked.filter((x) => x !== n) : [...picked.slice(-(most - 1) || picked.length), n]);
  };
  const keep = () => {
    if (!pack || picked.length !== most || sent === packKey) return;
    const ups = picked.some((n) => all.some((p) => p.c === cardOf(pack[n]) && p.l + levelOf(pack[n]) <= 3));
    if (soundOn) playCue(ups ? 'level' : 'keep');
    setSent(packKey);
    table.send({ keep: grab ? picked : picked[0], at: me.kept });
  };
  const act = useRef({ tap, keep, open });
  act.current = { tap, keep, open };
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (!pack || typing() || e.repeat) return;
      const n = Number(e.key) - 1;
      if (wrapped) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act.current.open(); } } else if (n >= 0 && n < pack.length) act.current.tap(n);
      else if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) act.current.keep();
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, [pack, wrapped]);

  const shown = pack && picked.length ? { c: cardOf(pack[picked[picked.length - 1]]), l: levelOf(pack[picked[picked.length - 1]]), b: 0, h: 0 } : null;
  return (
    <div className="bst-draft">
      <Ring table={table} view={view} />
      {wrapped ? (
        <button type="button" className="bst-open" onClick={open} autoFocus><Wrapper n={wrapper} /><b>Open your pack!</b></button>
      ) : pack ? (
        <>
          <div className="bst-pack" key={packKey} style={{ '--n': pack.length } as React.CSSProperties}>
            {pack.map((d, n) => {
              const p: Pal = { c: cardOf(d), l: levelOf(d), b: 0, h: 0 };
              const joins = all.some((x) => x.c === p.c && x.l + p.l <= 3);
              return (
                <button key={`${d}`} type="button" className="bst-cardbtn" aria-pressed={picked.includes(n)} onClick={() => tap(n)} style={{ '--i': n } as React.CSSProperties}>
                  <CardFace pal={p} joins={joins} />
                </button>
              );
            })}
          </div>
          <div className="bst-choose">
            <p className="bst-says" role="status">{shown ? <CardSays pal={shown} /> : grab ? 'Tap the two you want.' : `Keep one card (${me.kept + 1} of ${PICKS}). Tap one to see its trick.`}</p>
            <div className="bst-row">
            {canTwo && <button type="button" className="bst-btn bst-btn--snack" aria-pressed={grab} onClick={() => { setGrab(!grab); setPicked(picked.slice(-1)); }}>{grab ? 'Just one' : `Grab two! 🍪${GRAB_COST}`}</button>}
            <button type="button" className="bst-btn bst-btn--main" disabled={picked.length !== most || sent === packKey} onClick={keep}>{grab ? 'Keep both' : 'Keep it'}</button>
          </div>
          </div>
        </>
      ) : (
        <div className="bst-wait"><Wrapper n={wrapper} /><p role="status">{me.kept >= PICKS ? 'Your team is picked! Waiting for the others…' : 'Your next pack is on its way…'}</p></div>
      )}
      <div className="bst-mine">
        <div className="bst-mine__line">{line.map((p, i) => <PalFace key={i} pal={p} />)}{!line.length && <span className="bst-hint">Your line will stand here.</span>}{me.bench.length > 0 && <span className="bst-hint">+{me.bench.length} on the bench</span>}</div>
        <Cheers line={line} />
      </div>
    </div>
  );
}

function Ready({ table, view, clock }: { table: TableState; view: TableView; clock: number | null }) {
  const { soundOn } = useSound();
  const me = view.me as NonNullable<TableView['me']>;
  const q = useBreakQuestions(!me.ready, `r${view.round}`, me.answered, QUESTIONS);
  if (q.asking) {
    return (
      <div className="bst-ask">
        <DuoQuestion
          key={`${view.round}:${q.n}`} duo={table.ask} game="booster" activity="snack" title={`Snack question ${q.n + 1} of ${QUESTIONS}`}
          note={me.right ? 'A right answer wins 1 more snack.' : `A right answer wins ${SNACKS[1]} snacks.`} reward={me.right ? '+1 snack 🍪' : `+${SNACKS[1]} snacks 🍪`}
          secondsLeft={clock} onDone={(r) => { if (r) q.next(); else { table.send({ skip: 1 }); q.next(QUESTIONS); } }}
        />
      </div>
    );
  }
  const foes = view.all.filter((a, i) => i !== table.seat && !a[2]).length;
  return (
    <div className="bst-ready">
      <h2>{me.ready ? 'You are ready!' : 'Get your line ready'}</h2>
      <LineEditor
        line={pals(me.line)} bench={pals(me.bench)} most={view.twist.line ?? LINE} snacks={me.snacks} twist={view.twist} busy={me.ready}
        onLine={(l) => { if (soundOn) playCue('pick'); table.send({ line: l }); }} onFeed={(n) => { if (soundOn) playCue('snack'); table.send({ feed: n }); }}
      />
      <button type="button" className="bst-btn bst-btn--main bst-btn--big" disabled={me.ready} onClick={() => table.send({ ready: 1 })}>{me.ready ? (foes ? `Waiting for ${foes} more…` : 'Here we go!') : 'Battle!'}</button>
    </div>
  );
}

export function Battle({ table, view, home, cheers }: { table: TableState; view: TableView; home: boolean; cheers?: React.ReactNode }) {
  const { soundOn } = useSound();
  const f = view.fight as NonNullable<TableView['fight']>;
  const key = `${view.round}:${f.seed}`;
  const [done, setDone] = useState('');
  // One picture object for the whole battle, however many times the room sends it again.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fight = useMemo(() => ({ ...f, options: battleOptions(view.twist) }), [key]);
  const winner = useMemo(() => battle(fight.lines[0], fight.lines[1], fight.seed, fight.options).winner, [fight]);
  const watching = table.seat === null;
  const won = winner === null ? null : (winner === 0) !== f.flip;
  const names: [string, string] = [table.names[f.a] ?? '', table.names[f.b] ?? ''];
  const finish = () => {
    setDone(key);
    if (!watching && soundOn) playCue(won === false ? 'lose' : 'win');
    if (!home && !watching) table.send({ seen: 1 });
  };
  const other = names[f.flip ? 0 : 1];
  return (
    <div className="bst-battle">
      <Fight key={key} lines={fight.lines} seed={fight.seed} flip={f.flip} options={fight.options} names={names} onDone={finish} quick={home} />
      {done === key && (
        <div className="bst-over">
          <section className="bst-panel bst-panel--result" role="dialog" aria-labelledby="bst-res">
            <span className="bst-panel__big" aria-hidden="true">{won === null ? '🤝' : won || watching ? '👑' : '💪'}</span>
            <h2 id="bst-res">{watching ? (winner === null ? 'A draw!' : `${names[winner]} wins!`) : won === null ? 'A draw!' : won ? 'You win!' : `${other} wins this one.`}</h2>
            {!watching && <p>{crowns(view.round, won) ? <b>+{crowns(view.round, won)} {crowns(view.round, won) === 1 ? 'crown' : 'crowns'} 👑</b> : view.round < ROUNDS ? `The next battle is worth ${view.round + 1} crowns.` : 'Good battling!'}</p>}
            {home ? <button type="button" className="bst-btn bst-btn--main" autoFocus onClick={() => table.send({ seen: 1 })}>{view.round < ROUNDS ? 'Next pack' : 'See how you did'}</button>
              : !watching && <p role="status">Waiting for the other battles…</p>}
            {cheers}
          </section>
        </div>
      )}
    </div>
  );
}

/** The table's crowns, best first. `few`: only the top ones (a class never sees who is last). */
export function Standings({ table, view, few }: { table: TableState; view: TableView; few?: number }) {
  const list = view.all.map((a, i) => ({ i, crowns: a[0], v: a[0] * 100 + a[1], name: table.names[i] ?? '' })).sort((a, b) => b.v - a.v);
  const place = (v: number) => 1 + list.filter((x) => x.v > v).length;
  return (
    <ol className="bst-stand">
      {list.slice(0, few ?? list.length).map((x) => (
        <li key={x.i} className={x.i === table.seat ? 'bst-stand__me' : undefined}><b>{['🥇', '🥈', '🥉'][place(x.v) - 1] ?? place(x.v)}</b><span>{x.name}{x.i === table.seat && x.name !== 'You' && ' (you)'}</span><strong>{x.crowns} 👑</strong></li>
      ))}
    </ol>
  );
}

export function Teams({ view }: { view: TableView }) {
  return <p className="bst-teams">In the packs: {view.teams.map((k) => <span key={k} style={{ background: TEAMS[k].colour }}>{TEAMS[k].emoji} {TEAMS[k].name}</span>)}</p>;
}

/** The draft, the line and the battle: whichever it is time for. */
export function Playing({ table, wrapper, home, cheers }: { table: TableState; wrapper: number; home: boolean; cheers?: React.ReactNode }) {
  const view = table.view as TableView;
  const clock = useClock(view, table.at);
  if ((view.phase === 'battle') && view.fight) return <Battle table={table} view={view} home={home} cheers={cheers} />;
  if (!view.me) return null;
  if (view.phase === 'draft') return <>{view.round === 1 && view.me.kept === 0 && <Teams view={view} />}<Draft table={table} view={view} wrapper={wrapper} /></>;
  if (view.phase === 'ready') return <Ready key={view.round} table={table} view={view} clock={clock} />;
  return null;
}
