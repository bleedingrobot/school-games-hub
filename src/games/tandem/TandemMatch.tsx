/**
 * One drive on the screen: the road and the car (stage.ts), the pupil's half of the driving (drive.ts, controls.ts), the pit
 * stops, turbos, swaps and hints, and the cards at the end. The car itself is run by the rules (shared/tandem/duo.ts), on
 * Cloudflare with a friend and in this page with the computer.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { DuoEnd, DuoRules } from '../../../shared/duo/types';
import { COURSES, LONG } from '../../../shared/tandem/courses';
import rulesOf, { MAX_TURBOS, type Job, type TandemView } from '../../../shared/tandem/duo';
import type { DuoBackend } from '../../duo/backend';
import { DuoAgain, DuoCheers, DuoNotice, DuoWait } from '../../duo/DuoBits';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useDuoMatch } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak } from '../../speech';
import { createControls, type Controls, type Press } from './controls';
import { Driver } from './drive';
import { engine, engineOff, music, play } from './sound';
import { Stage } from './stage';
import { CALLS, HINTS, JOBS, VOICE_FOLDER } from './words';

const rules = rulesOf as DuoRules;

/** What a picture says that the page draws with React (the rest goes straight to the canvas). */
interface Board {
  lv: number; go: string; part: number; hint: string; gate: boolean; answered: number; secs: number; wheels: number; turbos: number; clock: number; left: number | null;
  metres: number; way: number; job: Job; swaps: number; iWant: boolean; theyWant: boolean; tow: boolean; out: boolean; end: boolean; steer: number; feet: number; back: boolean;
}
const same = (a: Board | null, b: Board) => !!a && (Object.keys(b) as (keyof Board)[]).every((k) => a[k] === b[k]);
const spoken = new Set<string>();
export const mmss = (secs: number) => `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')}`;
export const km = (metres: number) => `${(metres / 1000).toFixed(1)} km`;
export const courseName = (lv: number) => (lv === LONG ? 'The Long Road' : `Track ${lv}: ${COURSES[lv - 1].name}`);
const other = (j: Job): Job => (j ? 0 : 1);

export interface Solo { lv: number; go: number }
export interface Finish { end: DuoEnd; lv: number; seat: 0 | 1 }

/** A steering wheel or two pedals. */
export function JobIcon({ job, steer = 0, feet = 0, size = 34 }: { job: Job; steer?: number; feet?: number; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      {job === 0 ? (
        <g style={{ transform: `rotate(${steer * 55}deg)`, transformOrigin: '20px 20px', transition: 'transform .12s' }}>
          <circle cx="20" cy="20" r="15" fill="none" stroke="#1f2a44" strokeWidth="6" />
          <path d="M6 20 h28 M20 20 v14" stroke="#1f2a44" strokeWidth="5" />
          <circle cx="20" cy="20" r="5" fill="#ffd23f" />
        </g>
      ) : (
        <>
          <rect x="3" y="14" width="15" height="20" rx="4" fill={feet & 2 ? '#ff4a35' : '#8a94ab'} stroke="#1f2a44" strokeWidth="3" />
          <rect x="24" y="5" width="12" height="30" rx="4" fill={feet & 1 ? '#2fc24f' : '#8a94ab'} stroke="#1f2a44" strokeWidth="3" />
        </>
      )}
    </svg>
  );
}

export function TandemMatch({ backend, friend, solo, car, job, tip, next, onEnd, onCounted, onLeave, onJob, card }: {
  backend: DuoBackend;
  /** A friend's match number, or null with the computer. */
  friend: number | null;
  solo: Solo | null;
  car: number;
  job: Job;
  /** A first-time player gets the keys spelled out. */
  tip: boolean;
  /** The tracks a friends' match can go on to after this one, best first (from my own save). */
  next: (lv: number) => { lv: number; label: string }[];
  onEnd: (f: Finish) => void;
  onCounted: () => void;
  onLeave: () => void;
  onJob: (job: Job) => void;
  /** How it went and what it won. */
  card: (f: Finish, buttons: React.ReactNode) => React.ReactNode;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const controls = useRef<Controls | null>(null);
  const driver = useRef<Driver | null>(null);
  const stage = useRef<Stage | null>(null);
  const seatRef = useRef<0 | 1>(0);
  const jobRef = useRef<Job>(0);
  const [board, setBoard] = useState<Board | null>(null);
  const [touch, setTouch] = useState(() => window.matchMedia?.('(pointer: coarse)').matches ?? false);
  const [asked, setAsked] = useState({ key: '', n: 0 });
  const [extra, setExtra] = useState(0);
  const [thinking, setThinking] = useState(false);
  const [won, setWon] = useState(false);
  const [broken, setBroken] = useState(false);
  const { soundOn } = useSound();
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;

  const onView = useCallback((raw: unknown) => {
    const v = raw as TandemView;
    const run = driver.current;
    if (!run) return;
    const me = seatRef.current;
    const them = me ? 0 : 1;
    run.view(v, me, performance.now());
    if (!run.c) return;
    const mine: Job = v.w === me ? 0 : 1;
    jobRef.current = mine;
    const metres = v.c[13] * 2;
    const kind = run.c.parts[v.p]?.[0];
    const b: Board = {
      lv: v.lv, go: run.key, part: v.p, hint: kind ? HINTS[kind][mine] : '', gate: !!v.q, answered: v.q?.ans[me] ?? 0, secs: Math.floor((v.q?.ms ?? 0) / 1000), wheels: v.k, turbos: v.tb,
      clock: Math.floor(v.t / 1000), left: v.r === undefined ? null : Math.ceil(v.r / 1000), metres: Math.floor(metres / 100) * 100, way: Math.min(100, Math.round((metres / run.c.length) * 100)),
      job: mine, swaps: v.sw, iWant: !!v.ws[me], theyWant: !!v.ws[them], tow: !!v.tow, out: !!v.out, end: !!v.end, steer: Math.sign(Math.round(v.u[them][0] / 60)), feet: v.u[them][1],
      back: !v.out && !v.q && Math.cos(v.c[6] / 1000 - run.c.road[v.c[13]].h) < -0.35,
    };
    setBoard((old) => (same(old, b) ? old : b));
  }, []);
  const duo = useDuoMatch({ backend, rules, match: friend, solo: friend === null && solo ? { rival: 'Dot', me: 'You', setup: solo } : null, onView, onCounted });
  const duoRef = useRef(duo);
  duoRef.current = duo;
  const info = duo.info;
  const phase = info?.phase;
  if (info) seatRef.current = info.seat;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const me = info?.seat ?? 0;
  const them = me ? 0 : 1;

  // The canvas, the driver and the loop, once for as long as the page is open.
  useEffect(() => {
    const el = canvas.current as HTMLCanvasElement;
    // No card or question on the screen. The phone kit's "turn your phone" card is always there, only hidden, so look for one that shows.
    const open = () => ![...document.querySelectorAll('[role="dialog"]')].some((d) => d.getClientRects().length > 0);
    const c = createControls({ open, tap: (what) => (what === 'horn' && jobRef.current === 1 ? undefined : duoRef.current.input({ k: what })) });
    controls.current = c;
    const run = new Driver({ send: (m) => duoRef.current.input(m), did: (what, hard) => stage.current?.did(what, hard) });
    driver.current = run;
    try {
      stage.current = new Stage({
        canvas: el, run, heard: (h, hard) => soundRef.current && play(h, hard), calm: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
      });
    } catch {
      setBroken(true);
    }
    const finger = (e: PointerEvent) => e.pointerType !== 'mouse' && setTouch(true);
    el.addEventListener('pointerdown', finger);
    let last = performance.now();
    let frame = 0;
    const loop = (at: number) => {
      frame = requestAnimationFrame(loop);
      const ms = Math.max(0, at - last);
      last = at;
      run.away = duoRef.current.state === 'back';
      run.frame(ms, performance.now(), open() ? c.read() : { steer: 0, gas: 0, brake: 0, drift: 0 });
      stage.current?.draw(Math.min(0.1, ms / 1000), performance.now());
      engine(soundRef.current && phaseRef.current === 'play' && !run.still ? Math.hypot(run.car.vx, run.car.vz) : null, run.now.gas);
    };
    frame = requestAnimationFrame(loop);
    const w = window as unknown as { __tandem?: unknown };
    if (new URLSearchParams(window.location.search).has('debug')) w.__tandem = { run, stage: stage.current, controls: c, duo: () => duoRef.current };
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('pointerdown', finger);
      c.close();
      stage.current?.close();
      stage.current = null;
      driver.current = null;
      engineOff();
    };
  }, []);

  // With the computer the drive starts at once. A friends' match waits on its card.
  useEffect(() => {
    if (phase === 'wait' && friend === null) duoRef.current.ready({ car, job });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, friend, solo?.go, solo?.lv]);

  // ---- questions
  const gate = phase === 'play' && !!board?.gate;
  const gateKey = `${info?.n}:${solo?.go ?? 0}:${board?.go}:${board?.part}`;
  const mine = asked.key === gateKey ? asked.n : 0;
  const asking = gate && Math.max(mine, board?.answered ?? 0) < 2;
  // A turbo question of my own choosing. The computer has my half meanwhile. A pit stop or the end closes it.
  const chosen = thinking && !gate && phase === 'play' && !board?.end;
  const think = (on: boolean) => {
    setThinking(on);
    driver.current?.think(on);
    if (on) setExtra((n) => n + 1);
  };
  useEffect(() => {
    if (!thinking || chosen) return;
    setThinking(false);
    driver.current?.think(false);
  }, [thinking, chosen]);
  useEffect(() => {
    if (asking || chosen) controls.current?.drop();
  }, [asking, chosen]);
  // The next questions are fetched while play goes on.
  useEffect(() => {
    if (!asking) duoRef.current.warm();
  }, [asking, phase]);

  // ---- said aloud: the job first, then what this bit of road needs
  const say = useCallback((line: string) => soundRef.current && speak(line, VOICE_FOLDER), []);
  const driving = phase === 'play' && !!board && !board.gate && !board.end;
  const myJob = board?.job ?? 0;
  const jobKey = driving ? `${board.go}:${board.swaps}` : '';
  const [banner, setBanner] = useState(false);
  const sure = useRef('');
  useEffect(() => {
    if (!jobKey || sure.current === jobKey) return;
    sure.current = jobKey;
    controls.current?.drop();
    say(JOBS[jobRef.current].say);
    setBanner(true);
    const t = setTimeout(() => setBanner(false), 2200);
    return () => clearTimeout(t);
  }, [jobKey, say]);
  const hint = driving ? board.hint : '';
  const [fresh, setFresh] = useState(true);
  useEffect(() => {
    if (!hint) return;
    setFresh(true);
    const hide = setTimeout(() => setFresh(false), 5500);
    const talk = setTimeout(() => {
      if (spoken.has(hint)) return;
      spoken.add(hint);
      say(hint);
    }, 1900);
    return () => {
      clearTimeout(hide);
      clearTimeout(talk);
    };
  }, [hint, board?.part, say]);
  // Facing the wrong way for a while (a quick spin doesn't count).
  const [lost, setLost] = useState(false);
  const backwards = driving && !!board?.back;
  useEffect(() => {
    if (!backwards) return setLost(false);
    const t = setTimeout(() => {
      setLost(true);
      say(CALLS.back);
    }, 1400);
    return () => clearTimeout(t);
  }, [backwards, say]);
  const tow = driving && !!board?.tow;
  useEffect(() => {
    if (tow) say(CALLS.tow);
  }, [tow, say]);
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
    say(lv === LONG ? CALLS.road : lv % 6 === 0 ? CALLS.world : CALLS.won);
    onEnd(finish);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [end]);
  useEffect(() => {
    music(soundOn && (phase === 'play' || phase === 'over'), asking || chosen);
  }, [soundOn, asking, chosen, phase]);
  useEffect(() => () => music(false), []);

  // ---- the next track with a friend: the first seat says (or whoever is left)
  const chooser = friend !== null && !!info && (me === 0 || info.seats[0].gone || info.seats[0].computer);
  const [choice, setChoice] = useState(0);
  const ways = finish && friend !== null ? next(lv) : [];
  const way = ways[Math.min(choice, ways.length - 1)];
  useEffect(() => {
    if (finish && friend !== null) duoRef.current.pick(chooser && way ? { lv: way.lv, car, job, say: true } : { car, job });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!finish, chooser, way?.lv, car, job]);
  useEffect(() => {
    if (phase === 'play') setChoice(0);
  }, [phase]);
  const theirs = info ? (info.seats[0].pick as { lv?: number; say?: boolean } | null) : null;

  const leave = () => {
    duo.leave();
    onLeave();
  };
  const hold = (what: Press) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture?.(e.pointerId);
      controls.current?.press(what, true);
    },
    onPointerUp: () => controls.current?.press(what, false),
    onPointerCancel: () => controls.current?.press(what, false),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });
  const tap = (k: string) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      duo.input({ k });
    },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });
  const mate = info?.seats[them].name ?? 'Your partner';
  const playing = phase === 'play' && !!board;
  const got = board ? [0, 1, 2].filter((i) => (board.wheels >> i) & 1).length : 0;
  const jobs = (
    <div className="tnd-jobs" role="radiogroup" aria-label="Your job">
      {JOBS.map((j, i) => (
        <button key={j.name} type="button" role="radio" aria-checked={job === i} className={job === i ? 'tnd-pick tnd-pick--on' : 'tnd-pick'} onClick={() => onJob(i as Job)}><JobIcon job={i as Job} /> {j.name}</button>
      ))}
    </div>
  );

  return (
    <div className="tnd-match">
      <canvas ref={canvas} className="tnd-canvas" data-testid="tandem-canvas" data-course={board?.lv ?? ''} data-part={board?.part ?? 0} data-job={board?.job ?? ''} />
      {broken && <p className="tnd-tip">This device can’t draw 3D games. Try another one.</p>}
      <div className="tnd-left">
        <button type="button" className="tnd-btn tnd-exit" onClick={leave}>Leave</button>
        {playing && !board.end && (
          <div className="tnd-mate">
            <JobIcon job={other(myJob)} steer={board.steer} feet={board.feet} />
            <span>{mate}</span>
          </div>
        )}
        {driving && !chosen && (
          <button type="button" className={board.theyWant ? 'tnd-btn tnd-swap tnd-swap--ask' : board.iWant ? 'tnd-btn tnd-swap tnd-swap--on' : 'tnd-btn tnd-swap'} onClick={() => duo.input({ k: 'swap' })}>
            ⇄ {board.theyWant ? `${mate} wants to swap!` : board.iWant ? 'Asked…' : 'Swap'}
          </button>
        )}
      </div>
      {playing && (
        <header className="tnd-hud">
          {board.left !== null
            ? <span className={board.left <= 10 ? 'tnd-chip tnd-chip--big tnd-chip--low' : 'tnd-chip tnd-chip--big'} aria-label={`${board.left} seconds left`}>⏱ {mmss(board.left)}</span>
            : <span className="tnd-chip" aria-label={`Golden wheels: ${got} of 3`}>{[0, 1, 2].map((i) => <i key={i} className={(board.wheels >> i) & 1 ? 'tnd-gold tnd-gold--on' : 'tnd-gold'} />)}</span>}
          <button type="button" className={`tnd-chip tnd-chip--turbo${won ? ' tnd-chip--won' : ''}`} disabled={board.gate || board.end || chosen || board.turbos >= MAX_TURBOS}
            onClick={() => think(true)} aria-label={`${board.turbos} turbos. Answer a question for one more`}>
            🚀 {board.turbos} <b>{board.turbos < MAX_TURBOS ? '+' : ''}</b>
          </button>
          <span className="tnd-chip">{board.lv === LONG ? km(board.metres) : <>{mmss(board.clock)}<small> ⭐ {mmss(COURSES[board.lv - 1].par)}</small></>}</span>
        </header>
      )}
      {playing && board.lv !== LONG && <div className="tnd-way" aria-hidden="true"><b style={{ left: `${board.way}%` }}>🚗</b><i>🏁</i></div>}
      <DuoNotice duo={duo} />
      {banner && driving && <p className={`tnd-banner tnd-banner--${myJob}`} role="status"><JobIcon job={myJob} size={64} /> {JOBS[myJob].short}</p>}
      {lost && !chosen
        ? <p className="tnd-hint tnd-hint--back" role="status">↩ {CALLS.back}</p>
        : hint && !banner && !chosen && fresh && <p className="tnd-hint" role="status">{hint}</p>}
      {tip && driving && !touch && !lost && board.part < 2 && (
        <p className="tnd-tip">{myJob === 0 ? <><kbd>←</kbd><kbd>→</kbd> steer <kbd>H</kbd> horn</> : <><kbd>↑</kbd> gas <kbd>↓</kbd> brake <kbd>Space</kbd> drift</>} <kbd>E</kbd> turbo</p>
      )}
      {driving && !chosen && !board.out && (board.tow || touch || lost) && (
        <div className="tnd-help">
          {board.tow && <button type="button" className="tnd-btn tnd-btn--main" onClick={() => duo.input({ k: 'tow' })}>🚚 Tow us on</button>}
          {(touch || lost) && <button type="button" className="tnd-btn" onClick={() => duo.input({ k: 'back' })} aria-label="Back to the last flag">↩ Flag{!touch && ' (R)'}</button>}
        </div>
      )}
      {touch && driving && !chosen && (myJob === 0 ? (
        <>
          <div className="tnd-touch tnd-touch--l"><button type="button" className="tnd-pad tnd-pad--steer" {...hold('left')} aria-label="Steer left">◀</button></div>
          <div className="tnd-touch tnd-touch--r">
            <span><button type="button" className="tnd-pad tnd-pad--horn" {...tap('horn')}>Horn</button><button type="button" className="tnd-pad tnd-pad--turbo" disabled={!board.turbos} {...tap('turbo')}>Turbo</button></span>
            <button type="button" className="tnd-pad tnd-pad--steer" {...hold('right')} aria-label="Steer right">▶</button>
          </div>
        </>
      ) : (
        <>
          <div className="tnd-touch tnd-touch--l"><button type="button" className="tnd-pad tnd-pad--brake" {...hold('brake')}>Brake</button><button type="button" className="tnd-pad tnd-pad--drift" {...hold('drift')}>Drift</button></div>
          <div className="tnd-touch tnd-touch--r">
            <button type="button" className="tnd-pad tnd-pad--turbo" disabled={!board.turbos} {...tap('turbo')}>Turbo</button>
            <button type="button" className="tnd-pad tnd-pad--gas" {...hold('gas')}>Gas</button>
          </div>
        </>
      ))}

      {asking && (
        <DuoQuestion
          key={`${gateKey}:${mine}`} duo={duo} game="tandem" activity="pit" title={CALLS.pit}
          note={board?.left != null && board.part > 0 ? 'Right answers give your car turbos and more time!' : 'Right answers give your car turbos!'}
          reward="Turbo power!" secondsLeft={friend === null ? null : Math.max(0, 45 - (board?.secs ?? 0))}
          onDone={() => setAsked({ key: gateKey, n: mine + 1 })}
        />
      )}
      {gate && !asking && <p className="tnd-tip" role="status">{CALLS.wait}</p>}
      {chosen && (
        <DuoQuestion
          key={`more:${extra}`} duo={duo} game="tandem" activity="turbo" title="One more turbo?" note="The computer drives your half while you think." reward="One more turbo!" secondsLeft={null}
          onDone={(r) => {
            think(false);
            if (!r?.correct) return;
            setWon(true);
            say(CALLS.turbo);
          }}
        />
      )}

      {finish && card(finish, friend === null ? null : (
        <>
          {jobs}
          {chooser
            ? ways.length > 1 && (
              <div className="tnd-ways" role="radiogroup" aria-label="What next?">
                {ways.map((x, i) => <button key={x.lv} type="button" role="radio" aria-checked={x.lv === way?.lv} className={x.lv === way?.lv ? 'tnd-pick tnd-pick--on' : 'tnd-pick'} onClick={() => setChoice(i)}>{x.label}</button>)}
              </div>
            )
            : theirs?.say && theirs.lv !== undefined && <p>Next: {courseName(theirs.lv)}</p>}
          <DuoAgain duo={duo} onLeave={leave} label="Drive on!" />
        </>
      ))}
      {friend !== null && (
        <>
          <DuoCheers duo={duo} />
          <DuoWait duo={duo} pick={{ car, job }} title={board ? courseName(board.lv) : 'Tandem Drift'} onLeave={leave}>
            <p>One car, two drivers! Which job do you want first?</p>
            {jobs}
          </DuoWait>
        </>
      )}
    </div>
  );
}
