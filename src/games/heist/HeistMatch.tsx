/**
 * One go at Carrot Heist on the screen: the garden (stage.ts), the pupil's own rabbit (run.ts), the questions, the clock and
 * hamper, the touch buttons and the cards at the end. What the two rabbits share is decided by the rules
 * (shared/heist/duo.ts), on Cloudflare with a friend and in this page with the computer's rabbit.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import rulesOf, { MOST_JUICE, SIP, SIP_MS, type HeistView } from '../../../shared/heist/duo';
import { LEVELS, PER_WORLD, RAID, WORLDS } from '../../../shared/heist/levels';
import type { DuoEnd, DuoRules } from '../../../shared/duo/types';
import type { DuoBackend } from '../../duo/backend';
import { DuoAgain, DuoCheers, DuoNotice, DuoWait } from '../../duo/DuoBits';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useDuoMatch } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak } from '../../speech';
import { createControls, type Controls, type Press, type Stick } from './controls';
import { Runner } from './run';
import { music, play, playShown } from './sound';
import { Stage } from './stage';
import { CALLS, VOICE_FOLDER } from './words';

const rules = rulesOf as DuoRules;
/** The computer's rabbit, when no friend is here. */
export const PARTNER = 'Thistle';

/** What a picture says that the page draws with React (the rest goes straight to the canvas). */
interface Board {
  lv: number; garden: number; bank: number; target: number; left: number; hampers: number; juice: number; stop: number; pause: number; answered: number; secs: number;
  full: boolean; giant: number; end: number;
}
const same = (a: Board | null, b: Board) => !!a && (Object.keys(b) as (keyof Board)[]).every((k) => a[k] === b[k]);
const spoken = new Set<string>();
export const mmss = (secs: number) => `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')}`;
export const levelName = (lv: number) => (lv === RAID ? 'Midnight Raid' : `${lv}. ${LEVELS[lv - 1].name}`);

export interface Solo { lv: number; /** Misses in a row here. */ e: number; go: number }
export interface Finish { end: DuoEnd; lv: number; seat: 0 | 1 }

export function HeistMatch({ backend, friend, solo, hat, tip, next, onEnd, onCounted, onLeave, card }: {
  backend: DuoBackend;
  /** A friend's match number, or null with the computer's rabbit. */
  friend: number | null;
  solo: Solo | null;
  hat: number;
  /** A first-time player gets the keys spelled out. */
  tip: boolean;
  /** The gardens a friends' match can go on to after this one, best first (from my own save). */
  next: (lv: number, won: boolean) => { lv: number; label: string }[];
  onEnd: (f: Finish) => void;
  onCounted: () => void;
  onLeave: () => void;
  /** How it went and what it won. */
  card: (f: Finish, buttons: React.ReactNode) => React.ReactNode;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const controls = useRef<Controls | null>(null);
  const runner = useRef<Runner | null>(null);
  const stage = useRef<Stage | null>(null);
  const seatRef = useRef<0 | 1>(0);
  const [board, setBoard] = useState<Board | null>(null);
  const [touch, setTouch] = useState(() => window.matchMedia?.('(pointer: coarse)').matches ?? false);
  const touchRef = useRef(touch);
  touchRef.current = touch;
  const [stick, setStick] = useState<Stick | null>(null);
  const [asked, setAsked] = useState({ key: '', n: 0 });
  const [extra, setExtra] = useState(0);
  const { soundOn } = useSound();
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;

  const onView = useCallback((raw: unknown) => {
    const v = raw as HeistView;
    const run = runner.current;
    if (!run) return;
    const me = seatRef.current;
    if (run.view(v, me, performance.now())) stage.current?.reset();
    const b: Board = {
      lv: v.lv, garden: v.gd, bank: v.k[0], target: v.k[1], left: Math.ceil(v.k[2] / 10), hampers: v.k[3], juice: v.s[me][6], stop: v.stop ?? 0, pause: v.q?.n ?? 0, answered: v.q?.ans[me] ?? 0,
      secs: Math.floor((v.q?.ms ?? 0) / 1000), full: v.r !== undefined, giant: v.g[0], end: v.end ?? 0,
    };
    setBoard((old) => (same(old, b) ? old : b));
  }, []);
  const duo = useDuoMatch({ backend, rules, match: friend, solo: friend === null && solo ? { rival: PARTNER, me: 'You', setup: solo } : null, onView, onCounted });
  const duoRef = useRef(duo);
  duoRef.current = duo;
  const info = duo.info;
  const phase = info?.phase;
  if (info) seatRef.current = info.seat;
  const me = info?.seat ?? 0;

  // The canvas, the rabbit and the loop, once for as long as the page is open.
  useEffect(() => {
    const el = canvas.current as HTMLCanvasElement;
    // No card or question on the screen. The phone kit's "turn your phone" card is always there, only hidden, so look for one that shows.
    const open = () => ![...document.querySelectorAll('[role="dialog"]')].some((d) => d.getClientRects().length > 0);
    const c = createControls(el, { open, onStick: (s) => setStick(s && { ...s }), onTouch: () => setTouch(true) });
    controls.current = c;
    const run = new Runner({
      friend: friend !== null, send: (m) => duoRef.current.input(m),
      happened: (h) => {
        stage.current?.did(h);
        if (soundRef.current) play(h);
      },
      shown: (e) => {
        stage.current?.event(e);
        if (soundRef.current) playShown(e[1]);
      },
    });
    runner.current = run;
    stage.current = new Stage({ canvas: el, run, touch: () => touchRef.current, calm: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false });
    let last = performance.now();
    let frame = 0;
    const loop = () => {
      frame = requestAnimationFrame(loop);
      const at = performance.now();
      const ms = Math.max(0, at - last);
      last = at;
      const mv = open() ? c.read() : { x: 0, jump: false, hold: false, down: false, zoom: false, toss: false };
      run.away = duoRef.current.state === 'back';
      run.frame(ms, at, mv);
      stage.current?.draw(Math.min(0.1, ms / 1000));
    };
    frame = requestAnimationFrame(loop);
    const w = window as unknown as { __heist?: unknown };
    if (new URLSearchParams(window.location.search).has('debug')) w.__heist = { run, stage: stage.current, controls: c, duo: () => duoRef.current };
    return () => {
      cancelAnimationFrame(frame);
      c.close();
      stage.current = null;
      runner.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (info && stage.current) stage.current.names = [info.seats[0].name, info.seats[1].name];
  }, [info]);

  // With the computer the go starts at once. A friends' match waits on its card.
  useEffect(() => {
    if (phase === 'wait' && friend === null) duoRef.current.ready({ hat });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, friend, solo?.go, solo?.lv]);

  // ---- questions
  const pauseKey = `${info?.n}:${solo?.go ?? 0}:${board?.lv}:${board?.pause}`;
  const mine = asked.key === pauseKey ? asked.n : 0;
  const pause = phase === 'play' && !!board?.pause;
  const asking = pause && Math.max(mine, board?.answered ?? 0) < 2;
  const chosen = extra > 0 && !pause && phase === 'play' && !board?.end;
  const raid = board?.lv === RAID;
  useEffect(() => {
    if (asking || chosen) controls.current?.drop();
  }, [asking, chosen]);
  // While my rabbit has a question by choice it hides under its basket.
  useEffect(() => {
    if (runner.current) runner.current.hiding = chosen;
  }, [chosen]);
  useEffect(() => {
    if (pause) setExtra(0);
  }, [pause]);
  // The next questions are fetched while play goes on.
  useEffect(() => {
    if (!asking) duoRef.current.warm();
  }, [asking, phase]);

  // ---- said aloud
  const say = useCallback((line: string) => soundRef.current && speak(line, VOICE_FOLDER), []);
  const hint = phase === 'play' && board && !raid && !board.pause && !board.end && board.bank < board.target / 2 ? LEVELS[board.lv - 1].tip : '';
  const [fresh, setFresh] = useState(true);
  useEffect(() => {
    if (!hint) return;
    setFresh(true);
    if (!spoken.has(hint)) {
      spoken.add(hint);
      say(hint);
    }
    const t = setTimeout(() => setFresh(false), 7000);
    return () => clearTimeout(t);
  }, [hint, say]);

  const end = phase === 'over' ? duo.end : null;
  const lv = board?.lv ?? 1;
  const finish: Finish | null = end ? { end, lv, seat: me } : null;
  const won = !!finish && (lv === RAID || (finish.end.add?.[me].levels ?? 0) > 0);
  const ended = useRef('');
  useEffect(() => {
    if (!finish || ended.current === `${solo?.go ?? 0}:${finish.end.n}`) return;
    ended.current = `${solo?.go ?? 0}:${finish.end.n}`;
    setExtra(0);
    say(lv === RAID ? CALLS.raidOver : !won ? CALLS.lost : lv % PER_WORLD === 0 ? CALLS.world : (finish.end.add?.[me].golds ?? 0) > 0 ? CALLS.gold : CALLS.won);
    onEnd(finish);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [end]);
  useEffect(() => {
    music(soundOn && (phase === 'play' || phase === 'over'), asking || chosen);
  }, [soundOn, asking, chosen, phase]);
  useEffect(() => () => music(false), []);

  // ---- the next garden with a friend: the first seat says (or whoever is left)
  const chooser = friend !== null && !!info && (me === 0 || info.seats[0].gone || info.seats[0].computer);
  const [choice, setChoice] = useState(0);
  const ways = finish && friend !== null ? next(lv, won) : [];
  const way = ways[Math.min(choice, ways.length - 1)];
  useEffect(() => {
    if (finish && chooser && way) duoRef.current.pick({ lv: way.lv, hat });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!finish, chooser, way?.lv, hat]);
  useEffect(() => {
    if (phase === 'play') setChoice(0);
  }, [phase]);
  const theirs = info ? (info.seats[0].pick as { lv?: number } | null) : null;

  const leave = () => {
    duo.leave();
    onLeave();
  };
  const press = (what: Press) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture?.(e.pointerId);
      controls.current?.press(what, true);
    },
    onPointerUp: () => controls.current?.press(what, false),
    onPointerCancel: () => controls.current?.press(what, false),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });
  const playing = phase === 'play' && !!board;
  const busy = !board || !!board.pause || !!board.end || chosen;
  const share = board ? Math.min(1, board.bank / board.target) : 0;

  return (
    <div className="hei-match">
      <canvas ref={canvas} className="hei-canvas" data-testid="heist-canvas" data-level={board?.lv ?? ''} data-garden={board?.garden ?? ''} />
      <button type="button" className="hei-btn hei-exit" onClick={leave}>Leave</button>
      {playing && (
        <header className="hei-hud">
          <span className={board.left <= 15 && !board.full ? 'hei-chip hei-chip--big hei-chip--low' : 'hei-chip hei-chip--big'} role="timer" aria-label={`${board.left} seconds left`}>{mmss(board.left)}</span>
          <span className={board.full ? 'hei-chip hei-hamper hei-hamper--full' : 'hei-chip hei-hamper'} aria-label={`${board.bank} of ${board.target} carrots home`}>
            <i style={{ width: `${share * 100}%` }} aria-hidden="true" />
            <b>🥕 {board.bank}/{board.target}</b>
          </span>
          {raid && <span className="hei-chip">Hamper {board.hampers + 1}</span>}
          <button type="button" className={board.juice === 0 ? 'hei-chip hei-juice hei-juice--none' : 'hei-chip hei-juice'} disabled={busy}
            onClick={() => { if (runner.current?.safe()) setExtra((n) => n + 1); }} aria-label={`${board.juice} zoom juice. Answer a question for more`}>
            {Array.from({ length: MOST_JUICE }, (_, i) => <i key={i} className={i < board.juice ? 'hei-drop hei-drop--on' : 'hei-drop'} />)}<b>+</b>
          </button>
        </header>
      )}
      <DuoNotice duo={duo} />
      {hint && !chosen && (fresh
        ? <p className="hei-hint" role="status">{hint}</p>
        : <button type="button" className="hei-hint hei-hint--small" onClick={() => { setFresh(true); say(hint); setTimeout(() => setFresh(false), 7000); }} aria-label="What do I do here?">?</button>)}
      {tip && playing && !touch && !busy && (
        <p className="hei-tip"><kbd>←</kbd><kbd>→</kbd> run <kbd>Space</kbd> jump <kbd>↓</kbd> drop <kbd>E</kbd> toss <kbd>Shift</kbd> zoom</p>
      )}
      {playing && board.full && !board.end && board.giant !== 3 && (
        <button type="button" className="hei-btn hei-btn--main hei-stop" disabled={board.stop === 1} onClick={() => duo.input({ stop: 1 })}>
          {board.stop === 1 ? 'Waiting for your mate…' : board.stop === 2 ? 'Your mate is done. You too?' : 'Finish now'}
        </button>
      )}
      {touch && playing && !busy && (
        <>
          {stick
            ? <div className="hei-stick" style={{ left: stick.x, top: stick.y }} aria-hidden="true"><i style={{ transform: `translate(${stick.dx * 36}px, ${stick.dy * 36}px)` }} /></div>
            : <div className="hei-stick hei-stick--rest" aria-hidden="true"><i /></div>}
          <div className="hei-touch">
            <button type="button" className="hei-touch__toss" {...press('toss')}>Toss</button>
            <button type="button" className="hei-touch__zoom" disabled={board.juice === 0} {...press('zoom')}>Zoom</button>
            <button type="button" className="hei-touch__jump" {...press('jump')}>Jump</button>
          </div>
        </>
      )}

      {asking && (
        <DuoQuestion
          key={`${pauseKey}:${mine}`} duo={duo} game="heist" activity="juice" title={board.pause === 1 ? CALLS.start : raid ? CALLS.raid : CALLS.half}
          note={mine ? 'One more! Both right makes three juices.' : raid && board.pause > 1 ? 'Right answers give you juice and more time!' : 'Right answers fill your zoom juice. Zoom past possums and splats!'}
          reward={mine ? 'One more juice!' : 'Two zoom juices!'} secondsLeft={friend === null ? null : Math.max(0, 45 - board.secs)}
          onDone={() => setAsked({ key: pauseKey, n: mine + 1 })}
        />
      )}
      {pause && !asking && <p className="hei-tip" role="status">{CALLS.wait}</p>}
      {chosen && (
        <DuoQuestion
          key={`more:${extra}`} duo={duo} game="heist" activity="juice" title="More zoom juice?" note={`Your rabbit is safe under its basket. A right answer gives ${SIP} juices and ${SIP_MS / 1000} more seconds!`} reward="Juice and more time!" secondsLeft={null}
          onDone={() => setExtra(0)}
        />
      )}

      {finish && card(finish, friend === null ? null : (
        <>
          {chooser
            ? ways.length > 1 && (
              <div className="hei-ways" role="radiogroup" aria-label="What next?">
                {ways.map((x, i) => <button key={x.lv} type="button" role="radio" aria-checked={x.lv === way?.lv} className={x.lv === way?.lv ? 'hei-pick hei-pick--on' : 'hei-pick'} onClick={() => setChoice(i)}>{x.label}</button>)}
              </div>
            )
            : theirs?.lv !== undefined && <p>Next: {levelName(theirs.lv)}</p>}
          <DuoAgain duo={duo} onLeave={leave} label="Play on!" />
        </>
      ))}
      {friend !== null && (
        <>
          <DuoCheers duo={duo} />
          <DuoWait duo={duo} pick={{ hat }} title={board ? levelName(board.lv) : 'Carrot Heist'} onLeave={leave}>
            <p>{me === 0 ? 'You are the cream rabbit with the orange scarf.' : 'You are the grey rabbit with the green scarf.'} Fill the hamper together{board && board.lv !== RAID ? ` at ${WORLDS[LEVELS[board.lv - 1].world]}` : ''}!</p>
          </DuoWait>
        </>
      )}
    </div>
  );
}
