/**
 * One go at Magnet Mates on the screen: the level (stage.ts), the pupil's own robot (run.ts), the question gates, the hints,
 * bubbles and bolts, the touch buttons and the cards at the end. What the two robots share is decided by the rules
 * (shared/mates/duo.ts), on Cloudflare with a friend and in this page with the robot helper.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import rulesOf, { F, MAX_BUBBLES, type MatesView } from '../../../shared/mates/duo';
import { LEVELS, RUSH, RUSH_STAGES } from '../../../shared/mates/levels';
import type { DuoEnd, DuoRules } from '../../../shared/duo/types';
import type { DuoBackend } from '../../duo/backend';
import { DuoAgain, DuoCheers, DuoNotice, DuoWait } from '../../duo/DuoBits';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useDuoMatch } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak } from '../../speech';
import { createControls, type Controls, type Stick } from './controls';
import { Runner } from './run';
import { music, play } from './sound';
import { Stage } from './stage';
import { CALLS, VOICE_FOLDER } from './words';

const rules = rulesOf as DuoRules;

/** What a picture says that the page draws with React (the rest goes straight to the canvas). */
interface Board {
  lv: number; hub: number; hubs: number; hint: string; gate: boolean; answered: number; theirs: number; secs: number;
  bubbles: number; bolts: number; clock: number; left: number | null; float: boolean; end: boolean; out: boolean; mateHub: number;
}
const same = (a: Board | null, b: Board) => !!a && (Object.keys(b) as (keyof Board)[]).every((k) => a[k] === b[k]);
const spoken = new Set<string>();
export const mmss = (secs: number) => `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')}`;
export const levelName = (lv: number) => (lv === RUSH ? 'Mate Rush' : `Level ${lv}: ${LEVELS[lv - 1].name}`);

export interface Solo { lv: number; go: number }
export interface Finish { end: DuoEnd; lv: number; seat: 0 | 1 }

export function MatesMatch({ backend, friend, solo, hat, tip, next, onEnd, onCounted, onLeave, card }: {
  backend: DuoBackend;
  /** A friend's match number, or null with the robot helper. */
  friend: number | null;
  solo: Solo | null;
  hat: number;
  /** A first-time player gets the keys spelled out. */
  tip: boolean;
  /** The levels a friends' match can go on to after this one, best first (from my own save). */
  next: (lv: number) => { lv: number; label: string }[];
  onEnd: (f: Finish) => void;
  onCounted: () => void;
  onLeave: () => void;
  /** How it went and what it won. */
  card: (f: Finish, buttons: React.ReactNode) => React.ReactNode;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const where = useRef<HTMLDivElement>(null);
  const controls = useRef<Controls | null>(null);
  const runner = useRef<Runner | null>(null);
  const stage = useRef<Stage | null>(null);
  const seatRef = useRef<0 | 1>(0);
  const [board, setBoard] = useState<Board | null>(null);
  const [touch, setTouch] = useState(() => window.matchMedia?.('(pointer: coarse)').matches ?? false);
  const [stick, setStick] = useState<Stick | null>(null);
  const [asked, setAsked] = useState({ key: '', n: 0 });
  const [extra, setExtra] = useState(0);
  const [won, setWon] = useState(false);
  const [broken, setBroken] = useState(false);
  const { soundOn } = useSound();
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;

  const onView = useCallback((raw: unknown) => {
    const v = raw as MatesView;
    const run = runner.current;
    if (!run) return;
    const me = seatRef.current;
    run.view(v, me, performance.now());
    if (stage.current) stage.current.hats = [v.s[0][10], v.s[1][10]];
    const l = run.g?.l;
    if (!l) return;
    const mine = v.s[me];
    const b: Board = {
      lv: v.lv, hub: mine[6], hubs: l.hubs.length - 1, hint: l.stages[mine[6]]?.hint[me] ?? '', gate: !!v.q, answered: v.q?.ans[me] ?? 0, theirs: v.q?.ans[me ? 0 : 1] ?? 0,
      secs: Math.floor((v.q?.ms ?? 0) / 1000), bubbles: mine[7], bolts: v.k, clock: Math.floor(v.t / 1000), left: v.r === undefined ? null : Math.ceil(v.r / 1000),
      float: !!v.fl, end: !!v.end, out: (mine[4] & F.out) > 0, mateHub: v.s[me ? 0 : 1][6],
    };
    setBoard((old) => (same(old, b) ? old : b));
  }, []);
  const duo = useDuoMatch({ backend, rules, match: friend, solo: friend === null && solo ? { rival: 'Zap', me: 'You', setup: solo } : null, onView, onCounted });
  const duoRef = useRef(duo);
  duoRef.current = duo;
  const info = duo.info;
  const phase = info?.phase;
  if (info) seatRef.current = info.seat;
  const me = info?.seat ?? 0;
  const them = me ? 0 : 1;

  // The canvas, the robot and the loop, once for as long as the page is open.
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
    });
    runner.current = run;
    try {
      stage.current = new Stage({
        canvas: el, run, where: where.current, heard: (h) => soundRef.current && play(h), calm: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
      });
    } catch {
      setBroken(true);
    }
    let last = performance.now();
    let frame = 0;
    const loop = (at: number) => {
      frame = requestAnimationFrame(loop);
      const ms = Math.max(0, at - last);
      last = at;
      const mv = open() ? c.read() : { x: 0, z: 0, jump: false, hold: false, magnet: false };
      run.away = duoRef.current.state === 'back';
      run.frame(ms, performance.now(), mv);
      stage.current?.draw(Math.min(0.1, ms / 1000));
    };
    frame = requestAnimationFrame(loop);
    const w = window as unknown as { __mates?: unknown };
    if (new URLSearchParams(window.location.search).has('debug')) w.__mates = { run, stage: stage.current, controls: c, duo: () => duoRef.current };
    return () => {
      cancelAnimationFrame(frame);
      c.close();
      stage.current?.close();
      stage.current = null;
      runner.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (info && stage.current) stage.current.names = [info.seats[0].name, info.seats[1].name];
  }, [info]);

  // With the helper the go starts at once. A friends' match waits on its card.
  useEffect(() => {
    if (phase === 'wait' && friend === null) duoRef.current.ready({ hat });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, friend, solo?.go, solo?.lv]);

  // ---- questions
  const gateKey = `${info?.n}:${solo?.go ?? 0}:${board?.lv}:${board?.hub}`;
  const mine = asked.key === gateKey ? asked.n : 0;
  const gate = phase === 'play' && !!board?.gate;
  const asking = gate && Math.max(mine, board?.answered ?? 0) < 2;
  const chosen = extra > 0 && !gate && phase === 'play' && !board?.end;
  useEffect(() => {
    if (asking || chosen) controls.current?.drop();
  }, [asking, chosen]);
  // The next questions are fetched while play goes on.
  useEffect(() => {
    if (!asking) duoRef.current.warm();
  }, [asking, phase]);

  // ---- said aloud
  const say = useCallback((line: string) => soundRef.current && speak(line, VOICE_FOLDER), []);
  const hint = phase === 'play' && board && !board.gate && !board.end ? board.hint : '';
  useEffect(() => {
    if (!hint || spoken.has(hint)) return;
    spoken.add(hint);
    say(hint);
  }, [hint, say]);
  const [fresh, setFresh] = useState(true);
  useEffect(() => {
    setFresh(true);
    const t = setTimeout(() => setFresh(false), 9000);
    return () => clearTimeout(t);
  }, [hint]);
  useEffect(() => {
    if (!won) return;
    const t = setTimeout(() => setWon(false), 1800);
    return () => clearTimeout(t);
  }, [won]);

  const end = phase === 'over' ? duo.end : null;
  const lv = board?.lv ?? 1;
  const finish: Finish | null = end ? { end, lv, seat: me } : null;
  const ended = useRef('');
  useEffect(() => {
    if (!finish || ended.current === `${solo?.go ?? 0}:${finish.end.n}`) return;
    ended.current = `${solo?.go ?? 0}:${finish.end.n}`;
    setExtra(0);
    say(lv === RUSH ? CALLS.rush : lv % 6 === 0 ? CALLS.world : CALLS.won);
    onEnd(finish);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [end]);
  useEffect(() => {
    music(soundOn && (phase === 'play' || phase === 'over'), asking || chosen);
  }, [soundOn, asking, chosen, phase]);
  useEffect(() => () => music(false), []);

  // ---- the next level with a friend: the first seat says (or whoever is left)
  const chooser = friend !== null && !!info && (me === 0 || info.seats[0].gone || info.seats[0].computer);
  const [choice, setChoice] = useState(0);
  const ways = finish && friend !== null ? next(lv) : [];
  const way = ways[Math.min(choice, ways.length - 1)];
  useEffect(() => {
    if (finish && chooser && way) duoRef.current.pick({ lv: way.lv, hat, say: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!finish, chooser, way?.lv, hat]);
  useEffect(() => {
    if (phase === 'play') setChoice(0);
  }, [phase]);
  const theirs = info ? (info.seats[0].pick as { lv?: number; say?: boolean } | null) : null;

  const leave = () => {
    duo.leave();
    onLeave();
  };
  const press = (what: 'jump' | 'magnet') => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture?.(e.pointerId);
      controls.current?.press(what, true);
    },
    onPointerUp: () => controls.current?.press(what, false),
    onPointerCancel: () => controls.current?.press(what, false),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });
  const mate = info?.seats[them].name ?? 'your mate';
  const playing = phase === 'play' && !!board;

  return (
    <div className="mam-match">
      <canvas ref={canvas} className="mam-canvas" data-testid="mates-canvas" data-level={board?.lv ?? ''} data-hub={board?.hub ?? 0} />
      <div ref={where} hidden className={`mam-where mam-where--${them}`} aria-hidden="true">{mate}</div>
      {broken && <p className="mam-tip">This device can’t draw 3D games. Try another one.</p>}
      <button type="button" className="mam-btn mam-exit" onClick={leave}>Leave</button>
      {playing && (
        <header className="mam-hud">
          {board.left !== null
            ? <span className={board.left <= 20 ? 'mam-chip mam-chip--big mam-chip--low' : 'mam-chip mam-chip--big'} aria-label={`${board.left} seconds left`}>⏱ {mmss(board.left)}</span>
            : <span className="mam-chip" aria-label={`Golden bolts: ${[0, 1, 2].filter((i) => (board.bolts >> i) & 1).length} of 3`}>{[0, 1, 2].map((i) => <i key={i} className={(board.bolts >> i) & 1 ? 'mam-bolt mam-bolt--on' : 'mam-bolt'} />)}</span>}
          <button type="button" className={`mam-chip mam-chip--bubbles${won ? ' mam-chip--won' : ''}`} disabled={board.gate || board.end || chosen || board.bubbles >= MAX_BUBBLES}
            onClick={() => { if (runner.current?.safe()) setExtra((n) => n + 1); }} aria-label={`${board.bubbles} bubbles. Answer a question for two more`}>
            🫧 {board.bubbles} <b>{board.bubbles < MAX_BUBBLES ? '+' : ''}</b>
          </button>
          <span className="mam-chip">{board.lv === RUSH ? `Stage ${Math.min(board.hub + 1, RUSH_STAGES)}` : <>{mmss(board.clock)}<small> ⭐ {mmss(LEVELS[board.lv - 1].par)}</small></>}</span>
        </header>
      )}
      {playing && board.lv !== RUSH && (
        <div className="mam-way" aria-hidden="true">
          {Array.from({ length: board.hubs + 1 }, (_, i) => <i key={i} />)}
          <b className={`mam-way__me mam-seat--${me}`} style={{ left: `${(board.hub / board.hubs) * 100}%` }} />
          <b className={`mam-way__them mam-seat--${them}`} style={{ left: `${(board.mateHub / board.hubs) * 100}%` }} />
        </div>
      )}
      <DuoNotice duo={duo} />
      {hint && !chosen && (fresh || !touch
        ? <p className="mam-hint" role="status">{hint}</p>
        : <button type="button" className="mam-hint mam-hint--small" onClick={() => { setFresh(true); say(hint); }} aria-label="What do I do here?">?</button>)}
      {tip && playing && !touch && !board.gate && board.hub < 2 && (
        <p className="mam-tip"><kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> run <kbd>Space</kbd> jump {board.lv > 1 && <><kbd>E</kbd> magnet</>}</p>
      )}
      {playing && board.float && !board.gate && !board.end && !board.out && (
        <button type="button" className="mam-btn mam-btn--main mam-float" onClick={() => duo.input({ k: 'float' })}>🎈 Float me over</button>
      )}
      {touch && playing && !board.gate && !board.end && !chosen && (
        <>
          {stick
            ? <div className="mam-stick" style={{ left: stick.x, top: stick.y }} aria-hidden="true"><i style={{ transform: `translate(${stick.dx * 40}px, ${stick.dy * 40}px)` }} /></div>
            : <div className="mam-stick mam-stick--rest" aria-hidden="true"><i /></div>}
          <div className="mam-touch">
            <button type="button" className={`mam-touch__magnet mam-seat--${me}`} {...press('magnet')}>Magnet</button>
            <button type="button" className="mam-touch__jump" {...press('jump')}>Jump</button>
          </div>
        </>
      )}

      {asking && (
        <DuoQuestion
          key={`${gateKey}:${mine}`} duo={duo} game="mates" activity="gate" title={CALLS.gate}
          note={mine ? 'One more! Both right makes three bubbles.' : board?.left != null ? 'Right answers give you bubbles and more time!' : 'Right answers give you bubbles. They save you from a fall!'}
          reward={mine ? 'One more bubble!' : 'Two bubbles!'} secondsLeft={friend === null ? null : Math.max(0, 45 - (board?.secs ?? 0))}
          onDone={() => setAsked({ key: gateKey, n: mine + 1 })}
        />
      )}
      {gate && !asking && <p className="mam-tip" role="status">{CALLS.wait}</p>}
      {chosen && (
        <DuoQuestion
          key={`more:${extra}`} duo={duo} game="mates" activity="bubble" title="More bubbles?" note="A right answer gives you two bubbles." reward="Two bubbles!" secondsLeft={null}
          onDone={(r) => {
            setExtra(0);
            if (r?.correct) setWon(true);
          }}
        />
      )}

      {finish && card(finish, friend === null ? null : (
        <>
          {chooser
            ? ways.length > 1 && (
              <div className="mam-ways" role="radiogroup" aria-label="What next?">
                {ways.map((x, i) => <button key={x.lv} type="button" role="radio" aria-checked={x.lv === way?.lv} className={x.lv === way?.lv ? 'mam-pick mam-pick--on' : 'mam-pick'} onClick={() => setChoice(i)}>{x.label}</button>)}
              </div>
            )
            : theirs?.say && theirs.lv !== undefined && <p>Next: {levelName(theirs.lv)}</p>}
          <DuoAgain duo={duo} onLeave={leave} label="Play on!" />
        </>
      ))}
      {friend !== null && (
        <>
          <DuoCheers duo={duo} />
          <DuoWait duo={duo} pick={{ hat }} title={board ? levelName(board.lv) : 'Magnet Mates'} onLeave={leave}>
            <p>{me === 0 ? 'You are Zip, the orange robot.' : 'You are Zap, the blue robot.'} Help each other to the finish!</p>
          </DuoWait>
        </>
      )}
    </div>
  );
}
