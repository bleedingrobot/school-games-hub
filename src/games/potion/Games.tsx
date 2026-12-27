/**
 * Game bubbles (James's Yes votes, 6 Dec 2026 NZ; docs/plans/potion-games/PLAN.md): popping one opens a little game over
 * the room (the game pauses like a menu). Each game ends with a score; the server pays GAME_BUBBLES[kind].prize[score]
 * seconds of full speed in coins (Rival witch: her secret ingredient). The Dragon egg has no game: it sits in the nest.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { GAME_BUBBLES, RIVAL_SECONDS, RIVAL_TIMES, type GameBubble } from '../../../shared/potion/config';
import { coinWords, gamePrize, type Shop } from '../../../shared/potion/engine';
import { gameArt } from './art';
import { NumberPad } from '../../maths/NumberPad';
import { useQuestionKeys } from '../../maths/questionKeys';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';

/**
 * The pupil's own maths ladder question for the games that ask one (Swelling bubble, Double or nothing, Rival witch:
 * James, 20 Dec 2026 NZ "can they please use the ladder"). Marked by the server like any shop question, so it counts on
 * the ladder and pays its usual right-answer coins; `done` moves the shop on to the next question.
 */
export interface GameLadder {
  question: ShownQuestion;
  /** Tells the server the question is showing now (its answer time starts here). */
  open(): void;
  submit(answer: number, ms: number): Promise<MarkedAnswer>;
  done(): void;
}

/** A ladder question inside a game; `onMarked` says if it was right once its feedback has shown. */
function LadderAsk({ ladder, title, note, onMarked }: { ladder: GameLadder; title: string; note?: string; onMarked(correct: boolean): void }) {
  useEffect(() => ladder.open(), [ladder.question.id]); // eslint-disable-line react-hooks/exhaustive-deps -- once per question
  return (
    <div className="pg-ladder">
      <QuestionModal key={ladder.question.id} inline question={ladder.question} title={title} note={note} helpMe={false} scribble={false}
        onSubmit={(a, ms) => ladder.submit(a, ms)} onDone={(r) => { ladder.done(); onMarked(r.correct); }} />
    </div>
  );
}

type Kind = GameBubble['id'];
const rnd = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1));

/**
 * A number shown in a box, with our own number pad under it (typed digits, Backspace and Enter work too). There is no text
 * box, so a phone's keyboard never opens over the game (James, 24 Dec 2026).
 */
function NumberAsk({ label, onAnswer }: { label: string; onAnswer(n: number): void }) {
  const [v, setV] = useState('');
  const box = useRef<HTMLDivElement>(null);
  const digit = (d: string) => setV((x) => (x === '0' ? d : x + d).slice(0, 3));
  const back = () => setV((x) => x.slice(0, -1));
  const go = () => {
    if (v === '') return;
    setV('');
    onAnswer(Number(v));
  };
  useQuestionKeys(box, (e) => {
    if (/^[0-9]$/.test(e.key)) digit(e.key);
    else if (e.key === 'Backspace') back();
    else if (e.key === 'Enter' && v !== '') go();
    else return false;
    return true;
  });
  return (
    <div className="pg-ask" ref={box}>
      <p className="pg-ask__q">{label} <output className="pg-ask__in" aria-label={`Answer: ${label}`}>{v || '?'}</output></p>
      <NumberPad onDigit={digit} onBack={back} onEnter={go} canEnter={v !== ''} />
    </div>
  );
}

interface GameProps { shop: Shop; ladder: GameLadder; finish(score: number, line: string): void }

/** Guess jar: beads shown for 4 seconds, then guess how many. */
function Jar({ finish }: GameProps) {
  const n = useMemo(() => rnd(25, 140), []);
  const dots = useMemo(() => Array.from({ length: n }, () => ({ x: rnd(6, 94), y: rnd(18, 94), c: rnd(0, 4) })), [n]);
  const [hidden, setHidden] = useState(false);
  useEffect(() => { const t = window.setTimeout(() => setHidden(true), 4000); return () => window.clearTimeout(t); }, []);
  return (
    <>
      <p className="pg-note">{hidden ? 'The lid is on! How many beads were in the jar?' : 'Quick, look! How many beads are in the jar?'}</p>
      <div className={`pg-jar${hidden ? ' pg-jar--shut' : ''}`} aria-hidden="true">
        {!hidden && dots.map((d, i) => <i key={i} className={`pg-bead pg-bead--${d.c}`} style={{ left: `${d.x}%`, top: `${d.y}%` }} />)}
        {hidden && <span className="pg-jar__lid">🫙</span>}
      </div>
      {hidden && <NumberAsk label="How many beads?" onAnswer={(g) => {
        const off = Math.abs(g - n) / n;
        finish(off <= 0.1 ? 2 : off <= 0.25 ? 1 : 0, `There were ${n} beads. You guessed ${g}${off <= 0.1 ? ': super close!' : off <= 0.25 ? ': close!' : '.'}`);
      }} />}
    </>
  );
}

/** Hidden number: 1 to 100, with higher and lower clues. Fewer guesses pay more. */
function Hilo({ finish }: GameProps) {
  const secret = useMemo(() => rnd(1, 100), []);
  const [tries, setTries] = useState<{ g: number; hint: string }[]>([]);
  return (
    <>
      <p className="pg-note">I'm thinking of a number from 1 to 100. Fewer guesses win more coins!</p>
      <ul className="pg-tries">{tries.map((t, i) => <li key={i}><b>{t.g}</b> {t.hint}</li>)}</ul>
      <NumberAsk label={`Guess ${tries.length + 1}`} onAnswer={(g) => {
        const n = tries.length + 1;
        if (g === secret) return finish(n, `Yes, it was ${secret}! You found it in ${n} guess${n === 1 ? '' : 'es'}.`);
        if (n >= 12) return finish(20, `It was ${secret}. Better luck next time!`);
        setTries((t) => [...t, { g, hint: g < secret ? '⬆️ higher' : '⬇️ lower' }]);
      }} />
    </>
  );
}

/** Perfect pour: hold the button to fill the flask to the fraction. */
function Pour({ finish }: GameProps) {
  const [parts, take] = useMemo(() => { const d = [2, 3, 4, 5, 6, 8, 10][rnd(0, 6)]; return [d, rnd(1, d - 1)]; }, []);
  const [level, setLevel] = useState(0);
  const pouring = useRef<number | null>(null);
  const done = useRef(false);
  const start = () => {
    if (done.current || pouring.current !== null) return;
    const t0 = performance.now(), l0 = level;
    const step = () => { setLevel(Math.min(1, l0 + (performance.now() - t0) / 4500)); pouring.current = requestAnimationFrame(step); };
    pouring.current = requestAnimationFrame(step);
  };
  const stop = () => { if (pouring.current !== null) cancelAnimationFrame(pouring.current); pouring.current = null; };
  useEffect(() => stop, []);
  const check = () => {
    stop();
    done.current = true;
    const off = Math.abs(level - take / parts);
    finish(off <= 0.03 ? 2 : off <= 0.08 ? 1 : 0, `You poured ${Math.round(level * 100)}% and ${take}/${parts} is ${Math.round((take / parts) * 100)}%${off <= 0.03 ? ': perfect!' : off <= 0.08 ? ': good pour!' : '.'}`);
  };
  return (
    <>
      <p className="pg-note">Fill the flask to <b className="pg-frac">{take}/{parts}</b> full. Hold the button to pour, let go to stop.</p>
      <div className="pg-flask" aria-label={`Flask ${Math.round(level * 100)}% full`}>
        <div className="pg-flask__fill" style={{ height: `${level * 100}%` }} />
        {Array.from({ length: parts - 1 }, (_, i) => <i key={i} className="pg-flask__line" style={{ bottom: `${((i + 1) / parts) * 100}%` }} />)}
      </div>
      <div className="pg-row">
        <button type="button" className="ps-btn ps-btn--buy pg-hold" onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
          onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); start(); } }} onKeyUp={stop} onContextMenu={(e) => e.preventDefault()}>🧪 Hold to pour</button>
        <button type="button" className="ps-btn" onClick={check} disabled={level === 0}>Done</button>
      </div>
    </>
  );
}

const MAP_N = 6;
/** Treasure map: follow the steps from the house and dig once. */
function MapGame({ finish }: GameProps) {
  const plan = useMemo(() => {
    for (;;) {
      let x = rnd(0, MAP_N - 1), y = rnd(0, MAP_N - 1);
      const sx = x, sy = y;
      const steps: string[] = [];
      for (let i = 0; i < 3; i++) {
        // Turn each step (across, then up or down, then across ...), so no step undoes or repeats the one before.
        const d = (i + (sx % 2)) % 2 === 0 ? rnd(0, 1) : rnd(2, 3), k = rnd(1, 3);
        const [dx, dy, w] = [[k, 0, 'right'], [-k, 0, 'left'], [0, -k, 'up'], [0, k, 'down']][d] as [number, number, string];
        if (x + dx < 0 || x + dx >= MAP_N || y + dy < 0 || y + dy >= MAP_N) { i--; continue; }
        x += dx; y += dy;
        steps.push(`${k} ${w}`);
      }
      if (x !== sx || y !== sy) return { sx, sy, x, y, steps };
    }
  }, []);
  const [dug, setDug] = useState<number | null>(null);
  return (
    <>
      <p className="pg-note">Start at the 🏠. Go <b>{plan.steps.join(', then ')}</b>. Tap that square to dig!</p>
      <div className="pg-grid" style={{ gridTemplateColumns: `repeat(${MAP_N}, 1fr)` }}>
        {Array.from({ length: MAP_N * MAP_N }, (_, i) => {
          const cx = i % MAP_N, cy = Math.floor(i / MAP_N);
          const home = cx === plan.sx && cy === plan.sy, gold = cx === plan.x && cy === plan.y;
          return (
            <button key={i} type="button" className={`pg-cell pg-cell--map${dug === i ? ' pg-cell--dug' : ''}`} disabled={dug !== null || home} aria-label={home ? 'The house' : `Dig ${cx + 1} across, ${cy + 1} down`}
              onClick={() => { setDug(i); window.setTimeout(() => finish(gold ? 1 : 0, gold ? 'You dug up the treasure! 💰' : 'Nothing there. The treasure was where the ❌ was!'), 1400); }}>
              {home ? '🏠' : dug === i ? (gold ? '💰' : '🕳️') : dug !== null && gold ? '❌' : ''}
            </button>
          );
        })}
      </div>
    </>
  );
}

/** Swelling bubble: it grows; pop it before it bursts, then answer a ladder question to win it. */
function Swell({ ladder, finish }: GameProps) {
  const burstAt = useMemo(() => 4 + Math.random() * 6.5, []);
  const [size, setSize] = useState(0);
  const [popped, setPopped] = useState<number | null>(null);
  useEffect(() => {
    if (popped !== null) return;
    const t0 = performance.now();
    const id = window.setInterval(() => {
      const s = (performance.now() - t0) / 1100;
      if (s >= burstAt) { window.clearInterval(id); finish(0, 'POP! It got too big and burst.'); }
      else setSize(s);
    }, 50);
    return () => window.clearInterval(id);
  }, [popped, burstAt]); // eslint-disable-line react-hooks/exhaustive-deps -- finish is stable for one game
  const s = Math.max(1, Math.min(10, Math.floor(size)));
  return (
    <>
      <p className="pg-note">{popped === null ? 'The bubble is swelling! The bigger it gets, the bigger the prize, but it could burst any moment.' : `Size ${popped}! Get this right to win it.`}</p>
      {popped === null ? (
        <button type="button" className="pg-swell" style={{ ['--s' as string]: String(0.35 + size * 0.09) }} disabled={size < 1} onClick={() => setPopped(s)} aria-label={`Pop the bubble at size ${s}`}>
          <span>{size < 1 ? '' : s}</span>
        </button>
      ) : <LadderAsk ladder={ladder} title={`Size ${popped} bubble`} onMarked={(ok) => finish(ok ? popped : 0, ok ? `Right! A size ${popped} bubble.` : 'Not quite this time.')} />}
    </>
  );
}

/** Double or nothing: answer right, then keep the prize or double it with another question (up to 3 times). */
function Double({ shop, ladder, finish }: GameProps) {
  const [won, setWon] = useState(0);
  const [asking, setAsking] = useState(true);
  const prize = (n: number) => coinWords(gamePrize(shop, 'double', n));
  return (
    <>
      {asking ? (
        <>
          <p className="pg-note">{won === 0 ? `Get this right for ${prize(1)} coins.` : `For ${prize(won + 1)} coins! Wrong and you get nothing.`}</p>
          <LadderAsk ladder={ladder} title={won === 0 ? 'Double or nothing' : `Double ${won}!`} onMarked={(ok) => {
            if (!ok) return finish(0, 'Oh no! Nothing this time.');
            if (won + 1 >= 4) return finish(4, 'Three doubles! The biggest prize!');
            setWon(won + 1);
            setAsking(false);
          }} />
        </>
      ) : (
        <>
          <p className="pg-note">Right! Keep <b>{prize(won)}</b> coins, or double to <b>{prize(won + 1)}</b> with another question?</p>
          <div className="pg-row">
            <button type="button" className="double-skip" onClick={() => finish(won, `You kept ${prize(won)} coins. Smart!`)}>Keep</button>
            <button type="button" className="double-offer" onClick={() => setAsking(true)}>🎲 Double!</button>
          </div>
        </>
      )}
    </>
  );
}

const RIVAL_N = 5;
const RIVAL_TIME = 90; // ladder questions show their answer after each one, so more time than the old quick sums (45 s)
/** Literacy is never timed: Grizzle gets ahead with each miss instead, and this many and she wins. */
const RIVAL_MISSES = 3;
/** Rival witch: get RIVAL_N ladder questions right before Madam Grizzle's brew is done. */
function Rival({ ladder, finish }: GameProps) {
  const [right, setRight] = useState(0);
  const [left, setLeft] = useState(RIVAL_TIME);
  const over = useRef(false);
  const untimed = !!ladder.question.literacy;
  const [misses, setMisses] = useState(0);
  useEffect(() => {
    if (untimed) return;
    const t0 = performance.now();
    const id = window.setInterval(() => {
      const l = RIVAL_TIME - (performance.now() - t0) / 1000;
      if (l <= 0 && !over.current) { over.current = true; window.clearInterval(id); finish(0, 'Madam Grizzle finished first. Cackle cackle!'); }
      else setLeft(Math.max(0, l));
    }, 100);
    return () => window.clearInterval(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- one clock per game
  return (
    <>
      {gameArt('grizzle') && <img className="pg-grizzle" src={gameArt('grizzle')} alt="Madam Grizzle" />}
      <p className="pg-note">🧹 Madam Grizzle bets she can brew faster than you! Get {RIVAL_N} right before her potion is done to win her secret ingredient.{untimed && ` No clock: ${RIVAL_MISSES} misses and she wins.`}</p>
      <div className="pg-race">
        <span>You {'🧪'.repeat(right)}{'⚪'.repeat(RIVAL_N - right)}</span>
        <span>Grizzle <i className="pg-race__bar"><i style={{ width: `${(untimed ? misses / RIVAL_MISSES : 1 - left / RIVAL_TIME) * 100}%` }} /></i></span>
      </div>
      <LadderAsk ladder={ladder} title={`Question ${right + 1} of ${RIVAL_N}`} onMarked={(ok) => {
        if (over.current) return;
        if (!ok) {
          if (untimed && misses + 1 >= RIVAL_MISSES) { over.current = true; finish(0, 'Madam Grizzle finished first. Cackle cackle!'); }
          else setMisses(misses + 1);
          return;
        }
        if (right + 1 >= RIVAL_N) { over.current = true; return finish(1, untimed ? 'You beat her!' : `You beat her with ${Math.ceil(left)} s to spare!`); }
        setRight(right + 1);
      }} />
    </>
  );
}

const MIR_W = 3, MIR_H = 5;
/** Magic mirror: copy the pattern across the mirror line. */
function Mirror({ finish }: GameProps) {
  const left = useMemo(() => {
    for (;;) { const p = Array.from({ length: MIR_W * MIR_H }, () => Math.random() < 0.4); if (p.filter(Boolean).length >= 4) return p; }
  }, []);
  const [right, setRight] = useState<boolean[]>(() => Array(MIR_W * MIR_H).fill(false));
  /** The right-hand cell (rx, y) mirrors the left-hand cell (MIR_W - 1 - rx, y). */
  const want = (i: number) => left[Math.floor(i / MIR_W) * MIR_W + (MIR_W - 1 - (i % MIR_W))];
  return (
    <>
      <p className="pg-note">Tap squares on the right so it is a mirror picture of the left.</p>
      <div className="pg-mirror">
        <div className="pg-grid" style={{ gridTemplateColumns: `repeat(${MIR_W}, 1fr)` }}>{left.map((on, i) => <i key={i} className={`pg-cell${on ? ' pg-cell--on' : ''}`} />)}</div>
        <div className="pg-mirror__line" aria-hidden="true" />
        <div className="pg-grid" style={{ gridTemplateColumns: `repeat(${MIR_W}, 1fr)` }}>
          {right.map((on, i) => <button key={i} type="button" className={`pg-cell${on ? ' pg-cell--on' : ''}`} aria-pressed={on} aria-label={`Square ${(i % MIR_W) + 1} across, ${Math.floor(i / MIR_W) + 1} down`} onClick={() => setRight((r) => r.map((x, j) => (j === i ? !x : x)))} />)}
        </div>
      </div>
      <div className="pg-row">
        <button type="button" className="ps-btn ps-btn--buy" onClick={() => {
          const ok = right.every((on, i) => on === want(i));
          finish(ok ? 1 : 0, ok ? 'A perfect reflection! ✨' : 'Not quite a mirror picture. Look at the squares next to the line.');
        }}>Check</button>
      </div>
    </>
  );
}

const GAMES: Record<Exclude<Kind, 'egg'>, (p: GameProps) => React.ReactElement> = { jar: Jar, hilo: Hilo, pour: Pour, map: MapGame, swell: Swell, double: Double, rival: Rival, mirror: Mirror };

/** A game bubble's game, over the room. `onDone(score)` sends the score; the window then shows what it won. */
export function GameBox({ kind, shop, ladder, onDone }: { kind: Kind; shop: Shop; ladder: GameLadder; onDone(score: number): void }) {
  const g = GAME_BUBBLES.find((x) => x.id === kind)!;
  const [end, setEnd] = useState<{ score: number; line: string } | null>(null);
  const Game = kind === 'egg' ? null : GAMES[kind];
  const coins = end ? gamePrize(shop, kind, end.score) : 0;
  return (
    <div className="ps-confirmbox" role="dialog" aria-modal="true" aria-labelledby="pg-h">
      <section className="ps-decorate pg-box" data-game={kind}>
        <header className="ps-decorate__top">
          <h2 id="pg-h" className="ps-h2">{gameArt(kind) ? <img className="pg-icon" src={gameArt(kind)} alt="" /> : g.emoji} {g.name}</h2>
        </header>
        {!end && Game && <Game shop={shop} ladder={ladder} finish={(score, line) => setEnd((e) => e ?? { score, line })} />}
        {end && (
          <>
            <p className="pg-end">{end.line}</p>
            <p className="pg-note">{coins > 0 ? <>You win <b>+{coinWords(coins)}</b> coins{kind === 'rival' ? ` (your best maker ${RIVAL_TIMES} times as fast for ${RIVAL_SECONDS / 60} minutes)` : ''}!</> : 'No coins this time.'}</p>
            <div className="pg-row"><button type="button" className="ps-btn ps-btn--buy" autoFocus onClick={() => onDone(end.score)}>{coins > 0 ? 'Collect' : 'Back to the shop'}</button></div>
          </>
        )}
      </section>
    </div>
  );
}
