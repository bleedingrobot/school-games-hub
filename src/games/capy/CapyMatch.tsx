/**
 * One match of Capy Duel on the screen: the fight (stage.ts), the snack break's two questions, the score, the touch buttons and
 * what happened at the end. Everything that counts is decided by the shared rules (shared/capy/duo.ts), on Cloudflare for a
 * friend's match and in this page against a rival.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import rulesOf, { type CapyView } from '../../../shared/capy/duo';
import { RIVALS, WINS, islandOf, type IslandId, type Look } from '../../../shared/capy/config';
import type { DuoEnd, DuoRules } from '../../../shared/duo/types';
import type { DuoBackend } from '../../duo/backend';
import { DuoAgain, DuoCheers, DuoNotice, DuoWait } from '../../duo/DuoBits';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useDuoMatch } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak } from '../../speech';
import { createControls, type Controls } from './controls';
import { music, play } from './sound';
import { Stage } from './stage';
import { CALLS, VOICE_FOLDER } from './words';

const rules = rulesOf as DuoRules;

/** What a view says that the page draws with React (the rest goes straight to the canvas). */
interface Board {
  p: CapyView['p'];
  b: number;
  w: [number, number];
  answered: number;
  theirs: number;
  secs: number;
  oranges: [number, number];
  result: CapyView['r'] | null;
}
const same = (a: Board | null, b: Board) => !!a && JSON.stringify(a) === JSON.stringify(b);

export interface RivalMatch {
  rival: number;
  ease: number;
}

export function CapyMatch({ backend, friend, rival, look, picker, tip, onRivalEnd, onCounted, onLeave, children }: {
  backend: DuoBackend;
  /** A friend's match number, or null for a rival. */
  friend: number | null;
  rival: RivalMatch | null;
  look: Look;
  /** Choosing what to fight with, on the waiting card of a friend's match. */
  picker?: React.ReactNode;
  /** A first-time player gets the keys spelled out during the fight. */
  tip: boolean;
  onRivalEnd: (end: DuoEnd) => void;
  onCounted: () => void;
  onLeave: () => void;
  /** What a rival's match gave, shown at the end. */
  children?: (end: DuoEnd, again: () => void) => React.ReactNode;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const controls = useRef<Controls | null>(null);
  const seatRef = useRef<0 | 1>(0);
  const [board, setBoard] = useState<Board | null>(null);
  const [touch, setTouch] = useState(() => window.matchMedia?.('(pointer: coarse)').matches ?? false);
  const [stick, setStick] = useState<{ x: number; y: number; dx: number; dy: number } | null>(null);
  const [asked, setAsked] = useState({ key: '', n: 0 });
  const { soundOn } = useSound();
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;
  const waiting = useRef<CapyView | null>(null);
  const [island, setIsland] = useState<IslandId>('meadow');

  const onView = useCallback((raw: unknown) => {
    const v = raw as CapyView;
    waiting.current = v;
    stage.current?.show(v);
    const me = seatRef.current;
    const next: Board = {
      p: v.p, b: v.b, w: v.w, answered: v.q?.a[me] ?? 0, theirs: v.q?.a[me ? 0 : 1] ?? 0, secs: v.q?.s ?? 0, oranges: v.o, result: v.r ?? null,
    };
    setBoard((b) => (same(b, next) ? b : next));
    setIsland(v.i);
  }, []);
  const solo = rival ? { rival: RIVALS[rival.rival].name, me: 'You', setup: rival } : null;
  const duo = useDuoMatch({ backend, rules, match: friend, solo: friend === null ? solo : null, onView, onCounted });
  const duoRef = useRef(duo);
  duoRef.current = duo;
  const info = duo.info;
  const phase = info?.phase;
  if (info) seatRef.current = info.seat;

  useEffect(() => {
    const el = canvas.current as HTMLCanvasElement;
    // No card or question on the screen. The phone kit's "turn your phone" card is always there, only hidden, so look for one that shows.
    const open = () => ![...document.querySelectorAll('[role="dialog"]')].some((d) => d.getClientRects().length > 0);
    const c = createControls(el, { open, onStick: (s) => setStick(s && { ...s }), onTouch: () => setTouch(true) });
    controls.current = c;
    stage.current = new Stage({
      canvas: el, controls: c, send: (m) => duoRef.current.input(m), sound: (s) => soundRef.current && play(s),
      calm: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
    });
    (window as unknown as { __capy?: unknown }).__capy = new URLSearchParams(window.location.search).has('debug') ? { stage: stage.current, duo: () => duoRef.current } : undefined;
    return () => {
      c.close();
      stage.current?.close();
      stage.current = null;
    };
  }, []);

  // A rival is ready at once. A friend's match waits on its card.
  useEffect(() => {
    if (phase === 'wait' && friend === null) duoRef.current.ready(look);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, friend]);

  // Who is in the match, for the canvas.
  const picks = info ? JSON.stringify([info.seats[0].pick, info.seats[1].pick, info.n]) : '';
  useEffect(() => {
    if (!info || !picks) return;
    const looks = [0, 1].map((i) => rules.readPick(info.seats[i].pick, i as 0 | 1, rival ?? {})) as [Look, Look];
    stage.current?.reset();
    stage.current?.players(info.seat, looks, [info.seats[0].name, info.seats[1].name], rival ? RIVALS[rival.rival].island : island);
    if (waiting.current) stage.current?.show(waiting.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [picks, island]);

  // ---- the snack break
  const breakKey = `${info?.n}:${board?.b}`;
  const mine = asked.key === breakKey ? asked.n : 0;
  const snack = phase === 'play' && board?.p === 'snack';
  const asking = snack && Math.max(mine, board.answered) < 2;
  useEffect(() => {
    if (asking) controls.current?.drop();
  }, [asking]);
  // The next questions are fetched while the round is still on.
  useEffect(() => {
    if (board?.p === 'fight' || phase === 'wait') duoRef.current.warm();
  }, [board?.p, phase]);

  // ---- said aloud
  const say = useCallback((line: string) => soundRef.current && speak(line, VOICE_FOLDER), []);
  const me = info?.seat ?? 0;
  const roundOver = board?.p === 'rest' ? `${breakKey}` : '';
  useEffect(() => {
    if (!roundOver || !board?.result || phase === 'over') return;
    const w = board.result.winner;
    say(w === null ? CALLS.roundDraw : w === me ? CALLS.roundWon : CALLS.roundLost);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundOver]);
  const end = phase === 'over' ? duo.end : null;
  const ended = useRef('');
  useEffect(() => {
    if (!end || ended.current === `${end.m}:${end.n}`) return;
    ended.current = `${end.m}:${end.n}`;
    if (soundRef.current) play(end.winner === me ? 'win' : 'lose');
    say(end.winner === null ? CALLS.draw : end.winner === me ? CALLS.won : CALLS.lost);
    if (friend === null) onRivalEnd(end);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [end]);
  useEffect(() => {
    music(soundOn && (!!end || phase === 'play'), asking);
  }, [soundOn, asking, phase, end]);
  useEffect(() => () => music(false), []);

  const need = friend === null ? WINS.solo : WINS.friend;
  const names = info ? [info.seats[me], info.seats[me ? 0 : 1]].map((s, i) => (i ? s.name : 'You')) : ['You', ''];
  const wins = board ? [board.w[me], board.w[me ? 0 : 1]] : [0, 0];
  const leave = () => {
    duo.leave();
    onLeave();
  };

  return (
    <div className="cap-match">
      <canvas ref={canvas} className="cap-canvas" data-testid="capy-canvas" data-round={board?.b ?? 0} data-part={board?.p ?? ''} />
      {info && phase !== 'wait' && (
        <header className="cap-score">
          {[0, 1].map((i) => (
            <div key={i} className={`cap-score__side${i ? ' cap-score__side--them' : ''}`}>
              <strong>{names[i]}</strong>
              <span aria-label={`${wins[i]} of ${need} rounds won`}>{Array.from({ length: need }, (_, k) => <i key={k} className={k < wins[i] ? 'cap-pip cap-pip--on' : 'cap-pip'} />)}</span>
            </div>
          ))}
        </header>
      )}
      <button type="button" className="cap-btn cap-exit" onClick={leave}>Leave</button>
      <DuoNotice duo={duo} />

      {tip && board?.b === 1 && board.p === 'fight' && phase === 'play' && (
        <p className={touch ? 'cap-tip cap-tip--touch' : 'cap-tip'}>{touch ? 'Slide your left thumb to get close, then tap Whack!' : <>Get close with <kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd>, then press <kbd>Space</kbd> to whack!</>}</p>
      )}
      {touch && phase === 'play' && (board?.p === 'fight' || board?.p === 'rest') && (
        <>
          {stick
            ? <div className="cap-stick" style={{ left: stick.x, top: stick.y }} aria-hidden="true"><i style={{ transform: `translate(${stick.dx * 40}px, ${stick.dy * 40}px)` }} /></div>
            : <div className="cap-stick cap-stick--rest" aria-hidden="true"><i /></div>}
          <div className="cap-touch">
            {(['roll', 'whack'] as const).map((what) => (
              <button
                key={what} type="button" className={`cap-touch__${what}`}
                onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); controls.current?.press(what, true); }}
                onPointerUp={() => controls.current?.press(what, false)} onPointerCancel={() => controls.current?.press(what, false)}
              >
                {what === 'whack' ? 'Whack!' : 'Roll'}
              </button>
            ))}
          </div>
        </>
      )}

      {asking && (
        <DuoQuestion
          key={`${breakKey}:${mine}`} duo={duo} game="capy" activity="snack" title={CALLS.snack}
          note={mine ? 'One more! Both right makes three oranges.' : 'A right answer puts oranges on your head. They soak up whacks!'}
          reward={mine ? 'One more orange!' : 'Two oranges!'} secondsLeft={friend === null ? null : Math.max(0, 45 - board.secs)}
          onDone={(r) => {
            if (!r) duo.input('pass');
            setAsked({ key: breakKey, n: mine + 1 });
          }}
        />
      )}
      {snack && !asking && <p className="cap-tip" role="status">{CALLS.wait}</p>}
      {phase === 'play' && board?.p === 'fight' && board.oranges[me] > 0 && <span className="cap-hidden" role="status">{board.oranges[me]} oranges on your head</span>}
      {phase === 'play' && board?.p === 'rest' && board.result && (
        <p className="cap-round" role="status">
          <strong>{board.result.winner === null ? 'A draw!' : board.result.winner === me ? 'You win the round!' : `${names[1]} wins the round`}</strong>
          <span>{board.result.how === 'splash' ? 'Splash! Into the water.' : board.result.how === 'time' ? 'Time’s up. Most puff left wins.' : board.result.how === 'both' ? 'Both at once!' : 'All out of puff.'}</span>
        </p>
      )}

      {end && (friend === null ? children?.(end, duo.again) : (
        <div className="cap-cover cap-cover--soft">
          <div className="cap-card cap-end" role="dialog" aria-modal="true" aria-labelledby="cap-end-title">
            <h2 id="cap-end-title">{end.winner === null ? CALLS.draw : end.winner === me ? 'You won the match!' : `${names[1]} won the match!`}</h2>
            <p className="cap-end__score">{end.add?.[me].rounds ?? 0} – {end.add?.[me ? 0 : 1].rounds ?? 0}</p>
            <p>{(end.add?.[me].splash ?? 0) > 0 ? `Splashes: ${end.add?.[me].splash}. ` : ''}{(end.add?.[me].power ?? 0) > 0 ? `Power whacks: ${end.add?.[me].power}.` : ''}</p>
            <DuoAgain duo={duo} onLeave={leave} />
          </div>
        </div>
      ))}
      {friend !== null && (
        <>
          <DuoCheers duo={duo} />
          <DuoWait duo={duo} pick={look} title={board ? `Capy Duel on ${islandOf(island).name}` : 'Capy Duel'} onLeave={leave}>{picker}</DuoWait>
        </>
      )}
    </div>
  );
}
