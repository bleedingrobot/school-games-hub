/**
 * One go at Tied Together on the screen: the level (stage.ts), both players run a little ahead of the room (run.ts), the
 * questions, the hints, balloons and beads, the touch buttons and the cards at the end. What happens is decided by the rules
 * (shared/tied/duo.ts), on Cloudflare with a friend and in this page with the computer partner.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import rulesOf, { countBits, MAX_BALLOONS, roleOf, type Pick, type TiedView } from '../../../shared/tied/duo';
import { LEVELS, RUSH, RUSH_ROOMS, worldFor } from '../../../shared/tied/levels';
import { STEP_MS } from '../../../shared/tied/physics';
import { think } from '../../../shared/tied/pilot';
import { KEY, type Role } from '../../../shared/tied/types';
import type { DuoEnd, DuoRules } from '../../../shared/duo/types';
import type { DuoBackend } from '../../duo/backend';
import { DuoAgain, DuoCheers, DuoNotice, DuoWait } from '../../duo/DuoBits';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useDuoMatch } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak } from '../../speech';
import { createControls, type Controls } from './controls';
import { portrait } from './heroes';
import { Runner } from './run';
import { music, play } from './sound';
import { Stage } from './stage';
import { CALLS, VOICE_FOLDER } from './words';

const rules = rulesOf as DuoRules;

/** What a picture says that the page draws with React (the rest goes straight to the canvas). */
interface Board {
  lv: number; at: number; rooms: number; hint: string; gate: boolean; answered: number; secs: number; role: Role;
  balloons: number; beads: number; clock: number; left: number | null; lift: 'no' | 'may' | 'asked' | 'theirs'; end: boolean; out: boolean;
}
const same = (a: Board | null, b: Board) => !!a && (Object.keys(b) as (keyof Board)[]).every((k) => a[k] === b[k]);
const spoken = new Set<string>();
export const mmss = (secs: number) => `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')}`;
export const levelName = (lv: number) => (lv === RUSH ? 'Rope Rush' : `Level ${lv}: ${LEVELS[lv - 1].name}`);

export const WHO_NAME = ['Noodle', 'Bean'] as const;

/** `who`: the one I play. */
export interface Solo { lv: number; go: number; who: Role }
export interface Finish { end: DuoEnd; lv: number; seat: 0 | 1; role: Role; ms: number }

export function TiedMatch({ backend, friend, solo, rope, tip, next, onEnd, onCounted, onLeave, card }: {
  backend: DuoBackend;
  /** A friend's match number, or null with the computer partner. */
  friend: number | null;
  solo: Solo | null;
  rope: number;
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
  const controls = useRef<Controls | null>(null);
  const runner = useRef<Runner | null>(null);
  const stage = useRef<Stage | null>(null);
  const seatRef = useRef<0 | 1>(0);
  const ms = useRef(0);
  const [board, setBoard] = useState<Board | null>(null);
  const [touch, setTouch] = useState(() => window.matchMedia?.('(pointer: coarse)').matches ?? false);
  const [asked, setAsked] = useState({ key: '', n: 0 });
  const [extra, setExtra] = useState(0);
  const [going, setGoing] = useState(0);
  const [won, setWon] = useState(false);
  const [broken, setBroken] = useState(false);
  const { soundOn } = useSound();
  /** For browser tests: something else holds the buttons. */
  const autopilot = useRef<(() => number) | null>(null);
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;

  const onView = useCallback((raw: unknown) => {
    const v = raw as TiedView;
    const run = runner.current;
    if (!run) return;
    const me = seatRef.current;
    run.view(v, me, performance.now());
    const w = worldFor(v.lv, v.sd);
    const role = roleOf(v.w, me);
    // The level's clock, to the last whole second.
    const b: Board = {
      lv: v.lv, at: v.at, rooms: w.rooms.length - 1, hint: w.rooms[v.at]?.hint[role] ?? '', gate: !!v.q, answered: v.q?.ans[me] ?? 0, secs: Math.floor((v.q?.ms ?? 0) / 1000), role,
      balloons: v.bal, beads: v.b, clock: Math.floor((v.n * STEP_MS) / 1000), left: v.r === undefined ? null : Math.ceil(v.r / 1000),
      lift: !v.l ? 'no' : v.l[me] ? 'asked' : v.l[me ? 0 : 1] ? 'theirs' : 'may', end: !!v.end, out: v.p[role].length > 12,
    };
    ms.current = v.n * STEP_MS;
    setBoard((old) => (same(old, b) ? old : b));
  }, []);
  const duo = useDuoMatch({ backend, rules, match: friend, solo: friend === null && solo ? { rival: WHO_NAME[solo.who ? 0 : 1], me: 'You', setup: solo } : null, onView, onCounted });
  const duoRef = useRef(duo);
  duoRef.current = duo;
  const info = duo.info;
  const phase = info?.phase;
  if (info) seatRef.current = info.seat;
  const me = info?.seat ?? 0;
  const them = me ? 0 : 1;

  // The canvas, the players and the loop, once for as long as the page is open.
  useEffect(() => {
    const el = canvas.current as HTMLCanvasElement;
    // No card or question on the screen. The phone kit's "turn your phone" card is always there, only hidden, so look for one that shows.
    const open = () => ![...document.querySelectorAll('[role="dialog"]')].some((d) => d.getClientRects().length > 0);
    const c = createControls({ open, onTouch: () => setTouch(true) });
    controls.current = c;
    const run = new Runner({
      send: (m) => duoRef.current.input(m), lag: () => duoRef.current.lag(),
      happened: (h, role) => {
        stage.current?.did(h, role);
        if (soundRef.current) play(h);
      },
    });
    runner.current = run;
    try {
      stage.current = new Stage(el, run, window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
    } catch {
      setBroken(true);
    }
    let last = performance.now();
    let frame = 0;
    const loop = (at: number) => {
      frame = requestAnimationFrame(loop);
      const gone = Math.max(0, at - last);
      last = at;
      const bits = open() ? c.read() : 0;
      run.away = duoRef.current.state === 'back';
      run.frame(gone, performance.now(), autopilot.current ? autopilot.current() : bits);
      stage.current?.draw(Math.min(0.1, gone / 1000));
    };
    frame = requestAnimationFrame(loop);
    const w = window as unknown as { __tied?: unknown };
    if (new URLSearchParams(window.location.search).has('debug')) w.__tied = { run, stage: stage.current, controls: c, duo: () => duoRef.current, autopilot, think };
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

  // With the computer the go starts at once. A friends' match waits on its card.
  useEffect(() => {
    if (phase === 'wait' && friend === null) duoRef.current.ready({ lv: solo?.lv, who: solo?.who, rope, say: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, friend, solo?.go, solo?.lv]);

  // ---- questions
  const gateKey = `${info?.n}:${solo?.go ?? 0}:${board?.lv}:${board?.at}`;
  const mine = asked.key === gateKey ? asked.n : 0;
  const gate = phase === 'play' && !!board?.gate;
  const asking = gate && Math.max(mine, board?.answered ?? 0) < 2;
  const chosen = extra > 0 && !gate && phase === 'play' && !board?.end;
  useEffect(() => {
    if (!asking && !chosen) return;
    controls.current?.drop();
    setGoing(0);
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
  const finish: Finish | null = end ? { end, lv, seat: me, role: board?.role ?? 0, ms: ms.current } : null;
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
  // They swap who is who for the next go, unless the pupil says otherwise.
  const [who, setWho] = useState<Role | null>(null);
  const ways = finish && friend !== null ? next(lv) : [];
  const way = ways[Math.min(choice, ways.length - 1)];
  const nextRole: Role = who ?? (board?.role ? 0 : 1);
  useEffect(() => {
    if (finish && chooser && way) duoRef.current.pick({ lv: way.lv, who: nextRole, rope, say: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!finish, chooser, way?.lv, nextRole, rope]);
  useEffect(() => {
    if (phase !== 'play') return;
    setChoice(0);
    setWho(null);
  }, [phase]);
  // Before the first go, the one who was asked along can see what the other one chose.
  const setup = info ? (info.seats[0].pick as Partial<Pick> | null) : null;
  const theirs = setup;

  const leave = () => {
    duo.leave();
    onLeave();
  };
  const press = (what: number) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture?.(e.pointerId);
      controls.current?.press(what, true);
    },
    onPointerUp: () => controls.current?.press(what, false),
    onPointerCancel: () => controls.current?.press(what, false),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });
  const mate = info?.seats[them].name ?? 'your partner';
  const playing = phase === 'play' && !!board;
  /** The two arrows are one pad: a thumb slides between them. */
  const pad = {
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture?.(e.pointerId);
      steer(e);
    },
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => e.buttons > 0 && steer(e),
    onPointerUp: () => { controls.current?.press(KEY.left | KEY.right, false); setGoing(0); },
    onPointerCancel: () => { controls.current?.press(KEY.left | KEY.right, false); setGoing(0); },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  };
  const steer = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const right = e.clientX > box.left + box.width / 2;
    controls.current?.press(right ? KEY.left : KEY.right, false);
    controls.current?.press(right ? KEY.right : KEY.left, true);
    setGoing(right ? 1 : -1);
  };
  /** Who I will be in the first go. */
  const myRole = roleOf(setup?.who === 1 ? 1 : 0, me);

  return (
    <div className="tie-match">
      <canvas ref={canvas} className="tie-canvas" data-testid="tied-canvas" data-level={board?.lv ?? ''} data-at={board?.at ?? 0} data-role={board?.role ?? ''} />
      {broken && <p className="tie-tip">This device can’t draw this game. Try another one.</p>}
      <button type="button" className="tie-btn tie-exit" onClick={leave}>Leave</button>
      {playing && (
        <header className="tie-hud">
          {board.left !== null
            ? <span className={board.left <= 15 ? 'tie-chip tie-chip--big tie-chip--low' : 'tie-chip tie-chip--big'} aria-label={`${board.left} seconds left`}>⏱ {mmss(board.left)}</span>
            : <span className="tie-chip" aria-label={`Golden beads: ${countBits(board.beads)} of 3`}>{[0, 1, 2].map((i) => <i key={i} className={i < countBits(board.beads) ? 'tie-bead tie-bead--on' : 'tie-bead'} />)}</span>}
          <button type="button" className={`tie-chip tie-chip--balloons${won ? ' tie-chip--won' : ''}`} disabled={board.gate || board.end || chosen || board.balloons >= MAX_BALLOONS}
            onClick={() => { if (runner.current?.safe()) setExtra((n) => n + 1); }} aria-label={`${board.balloons} team balloons. Answer a question for one more`}>
            🎈 {board.balloons} <b>{board.balloons < MAX_BALLOONS ? '+' : ''}</b>
          </button>
          <button type="button" className="tie-chip" disabled={board.gate || board.end || board.out} onClick={() => duo.input({ k: 'flag' })} aria-label="Back to the last flag">🚩</button>
          <span className="tie-chip tie-chip--time">{board.lv === RUSH ? `Room ${Math.min(board.at + 1, RUSH_ROOMS)}` : <>{mmss(board.clock)}<small> ⭐ {mmss(LEVELS[board.lv - 1].par)}</small></>}</span>
        </header>
      )}
      {playing && board.lv !== RUSH && (
        <div className="tie-way" aria-hidden="true">
          {Array.from({ length: board.rooms + 1 }, (_, i) => <i key={i} className={i <= board.at ? 'tie-way__done' : undefined} />)}
          <b style={{ left: `${(board.at / board.rooms) * 100}%` }} />
        </div>
      )}
      <DuoNotice duo={duo} />
      {hint && !chosen && (fresh || !touch
        ? <p className="tie-hint" role="status">{hint}</p>
        : <button type="button" className="tie-hint tie-hint--small" onClick={() => { setFresh(true); say(hint); }} aria-label="What do I do here?">?</button>)}
      {tip && playing && !touch && !board.gate && board.at < 2 && (
        <p className="tie-tip"><kbd>←</kbd><kbd>→</kbd> walk <kbd>Space</kbd> jump <kbd>↓</kbd> grip</p>
      )}
      {playing && board.lift !== 'no' && !board.gate && !board.end && !board.out && (
        <button type="button" className="tie-btn tie-btn--main tie-lift" disabled={board.lift === 'asked'} onClick={() => duo.input({ k: 'lift' })}>
          {board.lift === 'asked' ? `Asking ${mate}…` : board.lift === 'theirs' ? `${mate} wants to fly over. OK!` : '🎈 Fly over this room'}
        </button>
      )}
      {touch && playing && !board.gate && !board.end && !chosen && (
        <>
          <div className="tie-pad" {...pad} role="group" aria-label="Walk">
            <span className={going < 0 ? 'tie-pad__on' : undefined} aria-hidden="true">◀</span>
            <span className={going > 0 ? 'tie-pad__on' : undefined} aria-hidden="true">▶</span>
          </div>
          <div className="tie-touch">
            <button type="button" className="tie-touch__grip" {...press(KEY.brace)}>Grip</button>
            <button type="button" className="tie-touch__jump" {...press(KEY.jump)}>Jump</button>
          </div>
        </>
      )}

      {asking && (
        <DuoQuestion
          key={`${gateKey}:${mine}`} duo={duo} game="tied" activity="gate" title={CALLS.gate}
          note={mine ? 'One more! Another right answer, another balloon.' : board?.left != null ? 'Right answers give your team balloons and more time!' : 'Right answers give your team balloons. They save you from a fall!'}
          reward={mine ? 'One more balloon!' : 'Two balloons!'} secondsLeft={friend === null ? null : Math.max(0, 45 - (board?.secs ?? 0))}
          onDone={() => setAsked({ key: gateKey, n: mine + 1 })}
        />
      )}
      {gate && !asking && <p className="tie-tip" role="status">{CALLS.wait}</p>}
      {chosen && (
        <DuoQuestion
          key={`more:${extra}`} duo={duo} game="tied" activity="balloon" title="One more balloon?" note="A right answer gives your team a balloon." reward="A balloon!" secondsLeft={null}
          onDone={(r) => {
            setExtra(0);
            if (r?.correct) setWon(true);
          }}
        />
      )}

      {finish && card(finish, friend === null ? null : (
        <>
          {chooser
            ? (
              <>
                {ways.length > 1 && (
                  <div className="tie-ways" role="radiogroup" aria-label="What next?">
                    {ways.map((x, i) => <button key={x.lv} type="button" role="radio" aria-checked={x.lv === way?.lv} className={x.lv === way?.lv ? 'tie-pick tie-pick--on' : 'tie-pick'} onClick={() => setChoice(i)}>{x.label}</button>)}
                  </div>
                )}
                <div className="tie-ways" role="radiogroup" aria-label="Who will you be?">
                  {([0, 1] as const).map((q) => <button key={q} type="button" role="radio" aria-checked={q === nextRole} className={q === nextRole ? 'tie-pick tie-pick--on' : 'tie-pick'} onClick={() => setWho(q)}><img src={portrait(q)} width={30} height={35} alt="" /> Be {WHO_NAME[q]}</button>)}
                </div>
              </>
            )
            : theirs?.say && theirs.lv !== undefined && <p>Next: {levelName(theirs.lv)}. You will be {WHO_NAME[theirs.who ? 0 : 1]}!</p>}
          <DuoAgain duo={duo} onLeave={leave} label="Play on!" />
        </>
      ))}
      {friend !== null && (
        <>
          <DuoCheers duo={duo} />
          <DuoWait duo={duo} pick={{ lv: setup?.lv, who: setup?.who, rope }} title={setup?.lv === undefined ? 'Tied Together' : levelName(setup.lv)} onLeave={leave}>
            <p>{myRole ? 'You are Bean: small and springy!' : 'You are Noodle: tall and strong!'} {me === 0 && 'Or swap:'}</p>
            {me === 0
              ? (
                <div className="tie-ways" role="radiogroup" aria-label="Who will you be?">
                  {([0, 1] as const).map((q) => <button key={q} type="button" role="radio" aria-checked={q === myRole} className={q === myRole ? 'tie-pick tie-pick--on' : 'tie-pick'} onClick={() => duo.pick({ lv: setup?.lv, who: q, rope })}><img src={portrait(q)} width={42} height={49} alt="" /> {WHO_NAME[q]}</button>)}
                </div>
              )
              : <img className="tie-who" src={portrait(myRole)} width={72} height={84} alt="" />}
            <p>{touch ? 'Use the arrows to walk, Jump to jump and Grip to hold on.' : 'Arrow keys to walk, Space to jump, down arrow to grip.'}</p>
          </DuoWait>
        </>
      )}
    </div>
  );
}
