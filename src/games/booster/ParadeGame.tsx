/** The Long Parade (docs/BOOSTER-PLAN.md): one army, three hearts, and the next line always a little stronger. */
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Line } from '../../../shared/booster/battle';
import { LINE, PARADE, SNACKS } from '../../../shared/booster/config';
import { keepParade, meet, newParade, paradeLine, type Parade } from '../../../shared/booster/parade';
import { cardOf, levelOf } from '../../../shared/booster/table';
import type { DuoBackend } from '../../duo/backend';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useSound } from '../../sound';
import { CardFace, CardSays, PalFace } from './Card';
import { Fight } from './Fight';
import { LineEditor } from './Line';
import { music, playCue } from './sound';
import { useQuestions } from './useTable';
import { TopBar } from './Play';

const NONE = {};
export function ParadeGame({ duo, kept, best, onKeep, onOver, onLeave }: {
  duo: DuoBackend; kept: Parade | null; best: number; onKeep: (p: Parade) => void; onOver: (far: number, last: Parade) => void; onLeave: () => void;
}) {
  const { soundOn } = useSound();
  const [p, setP] = useState<Parade>(() => kept ?? newParade(Math.floor(Math.random() * 2 ** 31)));
  const [pick, setPick] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  /** Questions asked for this place in the parade: every second one has two. */
  const [asked, setAsked] = useState<{ at: number; n: number }>({ at: 0, n: 0 });
  const [fight, setFight] = useState<ReturnType<typeof meet> | null>(null);
  const [seen, setSeen] = useState(false);
  const [far, setFar] = useState<number | null>(null);
  /** The best before this parade: `best` moves up the moment one ends. */
  const [before, setBefore] = useState(best);
  const marked = useCallback(() => undefined, []);
  const ask = useQuestions(duo, undefined, marked);
  const { warm } = ask;
  useEffect(() => warm(), [warm]);
  useEffect(() => { music(soundOn, false); return () => music(false); }, [soundOn]);
  const put = (q: Parade) => { setP(q); onKeep(q); };
  const lines = useMemo<[Line, Line] | null>(() => (fight ? [p.line, fight.foe] : null), [fight, p.line]);
  const again = () => { const q = newParade(Math.floor(Math.random() * 2 ** 31)); setFar(null); setBefore(best); setFight(null); setAsked({ at: 0, n: 0 }); put(q); };

  const n = asked.at === p.at ? asked.n : 0;
  const quiz = !p.pack && p.at % PARADE.questionsEvery === 0 && n < 2;
  let body: React.ReactNode;
  if (far !== null) {
    body = (
      <section className="bst-panel bst-mid" role="dialog" aria-labelledby="bst-far">
        <span className="bst-panel__big" aria-hidden="true">🥁</span>
        <h2 id="bst-far">You passed {far} {far === 1 ? 'line' : 'lines'}!</h2>
        <p>{far > before ? <b>That’s your best ever!</b> : `Your best is ${before}.`}</p>
        <div className="bst-row"><button type="button" className="bst-btn" onClick={onLeave}>Menu</button><button type="button" className="bst-btn bst-btn--main" autoFocus onClick={again}>New parade</button></div>
      </section>
    );
  } else if (fight && lines) {
    const won = fight.fight.winner !== 1;
    const on = () => {
      if (fight.over) { setFar(p.at - 1); onOver(p.at - 1, p); } else put(fight.after);
      setFight(null);
      setPick(null);
    };
    body = (
      <div className="bst-battle">
        <Fight key={`${p.at}:${p.hearts}`} lines={lines} seed={fight.seed} flip={false} options={NONE} names={['You', `Line ${p.at}`]} quick onDone={() => { setSeen(true); if (soundOn) playCue(won ? 'win' : 'lose'); }} />
        {seen && (
          <div className="bst-over"><section className="bst-panel bst-panel--result" role="dialog" aria-labelledby="bst-pres">
            <h2 id="bst-pres">{fight.fight.winner === null ? 'A draw. On you go!' : won ? 'On you go!' : fight.over ? 'The parade stops here.' : 'Bumped! One heart gone.'}</h2>
            <button type="button" className="bst-btn bst-btn--main" autoFocus onClick={on}>{fight.over ? 'See how far you got' : 'Open a pack'}</button>
          </section></div>
        )}
      </div>
    );
  } else if (p.pack) {
    const d = pick === null ? undefined : p.pack[pick];
    const all = [...p.line, ...p.bench];
    body = (
      <div className="bst-draft">
        <p className="bst-ring">Keep one card{p.keeps > 1 && ` (${p.keeps} packs to open)`}</p>
        <div className="bst-pack" key={`${p.at}:${p.keeps}:${p.hearts}`} style={{ '--n': p.pack.length } as React.CSSProperties}>
          {p.pack.map((x, i) => {
            const pal = { c: cardOf(x), l: levelOf(x), b: 0, h: 0 };
            return <button key={x} type="button" className="bst-cardbtn" aria-pressed={pick === i} onClick={() => { if (soundOn) playCue('pick'); setPick(i); }} style={{ '--i': i } as React.CSSProperties}><CardFace pal={pal} joins={all.some((q) => q.c === pal.c && q.l + pal.l <= 3)} /></button>;
          })}
        </div>
        <div className="bst-choose">
          <p className="bst-says" role="status">{d === undefined ? 'Tap one to see its trick.' : <CardSays pal={{ c: cardOf(d), l: levelOf(d), b: 0, h: 0 }} />}</p>
          <div className="bst-row"><button type="button" className="bst-btn bst-btn--main" disabled={pick === null} onClick={() => { if (pick === null) return; if (soundOn) playCue('keep'); put(keepParade(p, pick)); setPick(null); }}>Keep it</button></div>
        </div>
        <div className="bst-mine"><div className="bst-mine__line">{p.line.map((x, i) => <PalFace key={i} pal={x} />)}{!p.line.length && <span className="bst-hint">Your line will stand here.</span>}</div></div>
      </div>
    );
  } else if (quiz) {
    body = (
      <DuoQuestion key={`${p.at}:${n}`} duo={ask} game="booster" activity="parade" title={`Snack question ${n + 1} of 2`} note={n && right ? 'A right answer wins 1 more snack.' : `A right answer wins ${SNACKS[1]} snacks.`} reward={n && right ? '+1 snack 🍪' : `+${SNACKS[1]} snacks 🍪`}
        onDone={(r) => {
          const had = n === 0 ? 0 : right;
          if (r?.correct) put({ ...p, snacks: p.snacks + SNACKS[had + 1] - SNACKS[had] });
          setRight(had + (r?.correct ? 1 : 0));
          setAsked({ at: p.at, n: r ? n + 1 : 2 });
        }} />
    );
  } else {
    body = (
      <div className="bst-ready">
        <h2>Line {p.at} is coming</h2>
        <div className="bst-mine__line bst-mine__line--foe" aria-label="The line you will meet">{paradeLine(p.at).map((x, i) => <PalFace key={i} pal={x} />)}</div>
        <LineEditor line={p.line} bench={p.bench} most={LINE} snacks={p.snacks} twist={NONE}
          onLine={(l) => { const all = [...p.line, ...p.bench]; if (soundOn) playCue('pick'); put({ ...p, line: l.map((i) => all[i]), bench: all.filter((_, i) => !l.includes(i)) }); }}
          onFeed={(i) => { if (soundOn) playCue('snack'); const feed = (x: Line, off: number) => x.map((q, k) => (k + off === i ? { ...q, b: q.b + 1, h: q.h + 1 } : q)); put({ ...p, snacks: p.snacks - 1, line: feed(p.line, 0), bench: feed(p.bench, p.line.length) }); }} />
        <button type="button" className="bst-btn bst-btn--main bst-btn--big" onClick={() => { setSeen(false); setFight(meet(p)); }}>Battle!</button>
      </div>
    );
  }
  return (
    <>
      <TopBar title="The Long Parade" view={null} seat={null} clock={null} onLeave={onLeave}><span className="bst-chip" aria-label={`${p.hearts} hearts left`}>{'❤️'.repeat(Math.max(0, p.hearts))}</span><span className="bst-chip" aria-label={`${p.snacks} snacks`}>🍪 {p.snacks}</span></TopBar>
      <main className="bst-stage">{body}</main>
    </>
  );
}
