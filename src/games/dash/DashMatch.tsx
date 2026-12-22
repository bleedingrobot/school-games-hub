/**
 * One match of Delivery Dash on the screen: the city (city3d/stage.tsx), the fuel stop's two questions, the score, the touch buttons
 * and what happened at the end. Who won is decided by the shared rules (shared/dash/duo.ts), on Cloudflare for a friend's match
 * and in this page against a rival; the car itself is driven here.
 */
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import rulesOf, { type DashView } from '../../../shared/dash/duo';
import { KINDS, PAINTS, RIVALS, placeOf, type Kind, type Look, type PlaceId } from '../../../shared/dash/config';
import type { DuoEnd, DuoRules } from '../../../shared/duo/types';
import type { DuoBackend } from '../../duo/backend';
import { DuoAgain, DuoCheers, DuoNotice, DuoWait } from '../../duo/DuoBits';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useDuoMatch } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak } from '../../speech';
import { drivingTelemetry, ownPose } from './city3d/driving-state';
import { clearLive, feed, live } from './city3d/live';
import type { OwnCarHandle } from './city3d/own-car';
import { race } from './city3d/race-state';
import { createControls, type Controls, type Thumb } from './controls';
import { Hud } from './Hud';
import { play, startEngine } from './sound';
import { CALLS, VOICE_FOLDER } from './words';

// The 3D city is loaded only when a match starts.
const DashStage = lazy(() => import('./city3d/stage').then((m) => ({ default: m.DashStage })));
const rules = rulesOf as DuoRules;

/** What a view says that the page draws with React (the rest goes straight to the drawing loop). */
interface Board {
  p: DashView['p'];
  l: number;
  k: Kind;
  place: PlaceId;
  w: [number, number];
  answered: number;
  secs: number;
  cells: [number, number];
  goals: [number, number];
  points: [number, number];
  result: { w: 0 | 1 | null } | null;
}

export interface RivalMatch {
  rival: number;
  ease: number;
}
/** What the page noticed for a pupil's own save: both questions right at a fuel stop. */
export interface MatchNotes {
  full: boolean;
}

export function DashMatch({ backend, friend, rival, look, picker, tip, onRivalEnd, onFriendEnd, onCounted, onLeave, children }: {
  backend: DuoBackend;
  /** A friend's match number, or null for a rival. */
  friend: number | null;
  rival: RivalMatch | null;
  look: Look;
  /** Choosing a car, on the waiting card of a friend's match. */
  picker?: React.ReactNode;
  /** A first-time player gets the keys spelled out during the race. */
  tip: boolean;
  onRivalEnd: (end: DuoEnd, notes: MatchNotes) => void;
  onFriendEnd: (end: DuoEnd, seat: 0 | 1) => void;
  onCounted: () => void;
  onLeave: () => void;
  /** What a rival's match gave, shown at the end. */
  children?: (end: DuoEnd, again: () => void) => React.ReactNode;
}) {
  const road = useRef<HTMLDivElement>(null);
  const car = useRef<OwnCarHandle | null>(null);
  const controls = useRef<Controls | null>(null);
  const seatRef = useRef<0 | 1>(0);
  const driving = useRef(false);
  const full = useRef(false);
  const [board, setBoard] = useState<Board | null>(null);
  const [ready, setReady] = useState(false);
  const [touch, setTouch] = useState(() => window.matchMedia?.('(pointer: coarse)').matches ?? false);
  const [thumb, setThumb] = useState<Thumb | null>(null);
  const [asked, setAsked] = useState({ key: '', n: 0 });
  const { soundOn } = useSound();
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;

  const onView = useCallback((raw: unknown) => {
    const v = raw as DashView;
    const me = seatRef.current;
    feed(v, me);
    if (v.c[me] === 3) full.current = true;
    const next: Board = {
      p: v.p, l: v.l, k: v.k, place: v.i, w: v.w, answered: v.q?.a[me] ?? 0, secs: v.q?.s ?? 0, cells: v.c, goals: v.g,
      points: v.p === 'rest' ? v.s : [0, 0], result: v.r ?? null,
    };
    setBoard((b) => (b && JSON.stringify(b) === JSON.stringify(next) ? b : next));
  }, []);
  const solo = rival ? { rival: RIVALS[rival.rival].name, me: 'You', setup: rival } : null;
  const duo = useDuoMatch({ backend, rules, match: friend, solo: friend === null ? solo : null, onView, onCounted });
  const duoRef = useRef(duo);
  duoRef.current = duo;
  const info = duo.info;
  const phase = info?.phase;
  if (info) seatRef.current = info.seat;
  const me = info?.seat ?? 0;
  const them = me ? 0 : 1;

  useEffect(() => {
    clearLive();
    live.send = (m) => duoRef.current.input(m);
    live.sound = (s) => soundRef.current && play(s);
    race.auto = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    const c = createControls(road.current as HTMLElement, { car: () => car.current, on: () => driving.current, onThumb: setThumb, onTouch: () => setTouch(true) });
    controls.current = c;
    // For scripts/dash-play.ts and the browser checks.
    if (new URLSearchParams(window.location.search).has('debug')) (window as unknown as { __dash?: unknown }).__dash = { live, race, ownPose, telemetry: drivingTelemetry, car: () => car.current, duo: () => duoRef.current };
    const quiet = startEngine(() => driving.current && soundRef.current);
    return () => {
      c.close();
      quiet();
      clearLive();
    };
  }, []);

  // A rival is ready at once. A friend's match waits on its card.
  useEffect(() => {
    if (phase === 'wait' && friend === null) duoRef.current.ready(look);
    if (phase === 'play') full.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, friend]);

  // The match waits on the start line for a device still building its city: said again each leg, and after a wifi drop.
  const lined = `${info?.n}:${board?.l}:${board?.p}:${duo.state}`;
  useEffect(() => {
    if (ready && phase === 'play') duoRef.current.input('set');
  }, [ready, phase, lined]);

  // ---- the fuel stop
  const breakKey = `${info?.n}:${board?.l}`;
  const mine = asked.key === breakKey ? asked.n : 0;
  const snack = phase === 'play' && board?.p === 'snack';
  const asking = snack && Math.max(mine, board.answered) < 2;
  driving.current = phase === 'play' && !!board && board.p !== 'snack';
  const onRoad = driving.current;
  useEffect(() => {
    if (!onRoad) controls.current?.drop();
  }, [onRoad]);
  // The next questions are fetched while the race is still on.
  useEffect(() => {
    if (board?.p === 'go' || phase === 'wait') duoRef.current.warm();
  }, [board?.p, phase]);

  // ---- said aloud
  const say = useCallback((line: string) => soundRef.current && speak(line, VOICE_FOLDER), []);
  useEffect(() => {
    if (board?.p === 'load') say(CALLS[board.k]);
    if (board?.p === 'rest' && board.result && phase !== 'over') say(board.result.w === null ? CALLS.legDraw : board.result.w === me ? CALLS.legWon : CALLS.legLost);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [`${breakKey}:${board?.p}`]);
  const end = phase === 'over' ? duo.end : null;
  const ended = useRef('');
  useEffect(() => {
    if (!end || ended.current === `${end.m}:${end.n}`) return;
    ended.current = `${end.m}:${end.n}`;
    if (soundRef.current) play(end.winner === me ? 'win' : 'lose');
    say(end.winner === null ? CALLS.draw : end.winner === me ? CALLS.won : CALLS.lost);
    if (friend === null) onRivalEnd(end, { full: full.current });
    else onFriendEnd(end, me);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [end]);

  const need = rival && RIVALS[rival.rival].legs.length === 1 ? 1 : 2;
  const names = info ? [info.seats[me], info.seats[them]].map((s, i) => (i ? s.name : 'You')) : ['You', ''];
  const wins = board ? [board.w[me], board.w[them]] : [0, 0];
  const looks = [me, them].map((i) => rules.readPick(info?.seats[i].pick ?? null, i as 0 | 1, rival ?? {})) as [Look, Look];
  const leave = () => {
    duo.leave();
    onLeave();
  };
  const onCar = useCallback((c: OwnCarHandle | null) => void (car.current = c), []);
  const onReady = useCallback(() => setReady(true), []);
  const racing = phase === 'play' && !!board && board.p !== 'snack';

  return (
    <div className="dd-match">
      <div ref={road} className="dd-road3d" data-testid="dash-road" data-part={board?.p ?? ''} data-leg={board?.l ?? 0} data-ready={ready}>
        <Suspense fallback={null}>
          <DashStage
            looks={looks} rival={names[1]} goal={racing ? Math.max(board.goals[me], live.goal) : 0} theirs={board?.goals[them] ?? 0}
            leg={racing ? `${breakKey}` : ''} onCar={onCar} onReady={onReady}
          />
        </Suspense>
      </div>
      {!ready && <p className="dd-building" role="status">Building the city…</p>}
      {info && phase !== 'wait' && (
        <header className="dd-score">
          {[0, 1].map((i) => (
            <div key={i} className={`dd-score__side${i ? ' dd-score__side--them' : ''}`}>
              <strong>{names[i]}</strong>
              <span aria-label={`${wins[i]} of ${need} races won`}>{Array.from({ length: need }, (_, k) => <i key={k} className={k < wins[i] ? 'dd-pip dd-pip--on' : 'dd-pip'} />)}</span>
            </div>
          ))}
        </header>
      )}
      <button type="button" className="dd-btn dd-exit" onClick={leave}>Leave</button>
      <DuoNotice duo={duo} />
      {racing && <Hud kind={board.k} colours={[PAINTS[looks[0].paint], PAINTS[looks[1].paint]]} rival={names[1]} />}

      {racing && (board.p === 'load' || (tip && board.p === 'go')) && (
        <p className={touch ? 'dd-tip dd-tip--touch' : 'dd-tip'}>
          {board.p === 'load' ? KINDS[board.k].about : board.k === 'stunts'
            ? touch ? 'Drive up a ramp, then tap Hop to flip!' : <>Drive up a ramp, then press <kbd>E</kbd> to flip!</>
            : touch ? 'Slide your left thumb to steer. Follow the arrows!' : <>Drive with <kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd>. <kbd>Shift</kbd> is turbo. Follow the arrows!</>}
        </p>
      )}
      {touch && racing && (
        <>
          <div className={thumb ? 'dd-wheel' : 'dd-wheel dd-wheel--rest'} style={thumb ? { left: thumb.x, top: thumb.y } : undefined} aria-hidden="true"><i style={{ transform: `translateX(${(thumb?.dx ?? 0) * 46}px)` }} /></div>
          <div className="dd-touch">
            {([['drift', 'Drift'], ['hop', 'Hop'], ['turbo', 'Turbo']] as const).map(([what, name]) => (
              <button
                key={what} type="button" className={`dd-touch__${what}`}
                onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); race.auto = true; controls.current?.press(what, true); }}
                onPointerUp={() => controls.current?.press(what, false)} onPointerCancel={() => controls.current?.press(what, false)}
              >{name}</button>
            ))}
          </div>
        </>
      )}

      {asking && (
        <DuoQuestion
          key={`${breakKey}:${mine}`} duo={duo} game="dash" activity="fuel" title={CALLS.snack}
          note={mine ? 'One more! Both right makes three turbo cells.' : `Next: ${KINDS[board.k].name}. A right answer fills turbo cells!`}
          reward={mine ? 'One more turbo cell!' : 'Two turbo cells!'} secondsLeft={friend === null ? null : Math.max(0, 45 - board.secs)}
          onDone={(r) => {
            if (!r) duo.input('pass');
            setAsked({ key: breakKey, n: mine + 1 });
          }}
        />
      )}
      {snack && !asking && <p className="dd-tip" role="status">{CALLS.wait}</p>}
      {phase === 'play' && board?.p === 'rest' && board.result && (
        <p className="dd-leg" role="status">
          <strong>{board.result.w === null ? CALLS.legDraw : board.result.w === me ? CALLS.legWon : `${names[1]} wins the race`}</strong>
          <span>{board.k === 'stunts' ? `${board.points[me].toLocaleString()} points to ${board.points[them].toLocaleString()}` : `${KINDS[board.k].emoji} ${KINDS[board.k].name}`}</span>
        </p>
      )}

      {end && (friend === null ? children?.(end, duo.again) : (
        <div className="dd-cover dd-cover--soft">
          <div className="dd-card dd-end" role="dialog" aria-modal="true" aria-labelledby="dd-end-title">
            <h2 id="dd-end-title">{end.winner === null ? CALLS.draw : end.winner === me ? 'You won the match!' : `${names[1]} won the match!`}</h2>
            <p className="dd-end__score">{end.add?.[me].legs ?? 0} – {end.add?.[them].legs ?? 0}</p>
            <p>Parcels: {end.add?.[me].parcels ?? 0}. Tricks: {end.add?.[me].tricks ?? 0}.{end.best?.[me].show ? ` Best Stunt Show: ${end.best[me].show.toLocaleString()}.` : ''}</p>
            <DuoAgain duo={duo} onLeave={leave} />
          </div>
        </div>
      ))}
      {friend !== null && (
        <>
          <DuoCheers duo={duo} />
          <DuoWait duo={duo} pick={look} title={board ? `Delivery Dash at ${placeOf(board.place).name}` : 'Delivery Dash'} onLeave={leave}>{picker}</DuoWait>
        </>
      )}
    </div>
  );
}
