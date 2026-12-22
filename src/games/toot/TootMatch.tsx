/**
 * One go at Toot Together on the screen: the river (scene/GameScene.tsx), the pupil's keys and touch, the question stops, bubbles
 * and ducks, and the cards at the end. What the raft does is decided by the rules (shared/toot/duo.ts), on Cloudflare with a
 * friend and in this page with the computer.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { DuoEnd, DuoRules } from '../../../shared/duo/types';
import rulesOf, { MAX_SHIELDS, type TootView } from '../../../shared/toot/duo';
import { type Course, courseFor, LEVELS, metres, WILD } from '../../../shared/toot/levels';
import type { Ev } from '../../../shared/toot/raft';
import type { DuoBackend } from '../../duo/backend';
import { DuoAgain, DuoCheers, DuoNotice, DuoWait } from '../../duo/DuoBits';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useDuoMatch } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak } from '../../speech';
import { audio } from './audio';
import { type Controls, createControls, type Stick } from './controls';
import { happen, type Toast } from './events';
import { frame, River } from './frame';
import { GameScene } from './scene/GameScene';
import { CALLS, HIPPOS, TIPS, VOICE_FOLDER, WILD_TIP } from './words';

const rules = rulesOf as DuoRules;

/** What a picture says that the page draws with React (the rest goes straight to the river). */
interface Board {
  lv: number; way: number; gate: boolean; answered: number; theirs: number; secs: number; breaks: number;
  bubbles: number; ducks: number; clock: number; left: number | null; far: number; float: boolean; end: boolean; ready: number; asleep: boolean; pops: number;
}
const same = (a: Board | null, b: Board) => !!a && (Object.keys(b) as (keyof Board)[]).every((k) => a[k] === b[k]);
export const mmss = (secs: number) => `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')}`;
export const levelName = (lv: number) => (lv === WILD ? 'Wild River' : `Level ${lv}: ${LEVELS[lv - 1].name}`);
/** The keys are sent again this often while held, so the match knows the pupil is there. */
const AGAIN_MS = 500;

export interface Solo { lv: number; go: number }
export interface Finish { end: DuoEnd; lv: number; seat: 0 | 1 }

export function TootMatch({ backend, friend, solo, hat, tip, next, onEnd, onCounted, onLeave, card }: {
  backend: DuoBackend;
  /** A friend's match number, or null with the computer. */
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
  const pad = useRef<HTMLDivElement>(null);
  const controls = useRef<Controls | null>(null);
  const puff = useRef<(HTMLElement | null)[]>([]);
  const [river] = useState(() => new River());
  const seatRef = useRef<0 | 1>(0);
  const [course, setCourse] = useState<Course | null>(null);
  const courseRef = useRef<Course | null>(null);
  const [board, setBoard] = useState<Board | null>(null);
  const [touch, setTouch] = useState(() => window.matchMedia?.('(pointer: coarse)').matches ?? false);
  const [stick, setStick] = useState<Stick | null>(null);
  const [asked, setAsked] = useState({ key: '', n: 0 });
  const [extra, setExtra] = useState(0);
  const [toast, setToast] = useState<(Toast & { key: number }) | null>(null);
  const [broken] = useState(() => {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !gl;
  });
  const { soundOn } = useSound();
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;
  const breaks = useRef({ on: false, n: 0 });

  const onView = useCallback((raw: unknown) => {
    const v = raw as TootView;
    const me = seatRef.current;
    const c = courseFor(v.lv, v.sd);
    if (c !== courseRef.current) {
      courseRef.current = c;
      river.restart();
      setCourse(c);
    }
    frame.me = me;
    river.add(v, performance.now() / 1000);
    const at = breaks.current;
    if (!!v.q !== at.on) {
      at.on = !!v.q;
      if (at.on) at.n++;
    }
    const mine = v.h[me];
    for (const i of [0, 1] as const) {
      const el = puff.current[i];
      if (el) {
        el.style.width = `${v.h[i][3]}%`;
        el.classList.toggle('tog-puff--out', v.h[i][4] === 1);
      }
    }
    const b: Board = {
      lv: v.lv, way: Math.min(100, Math.round((metres(c, v.r[10] / 100) / metres(c, c.finishS)) * 100)), gate: !!v.q, answered: v.q?.ans[me] ?? 0, theirs: v.q?.ans[me ? 0 : 1] ?? 0,
      secs: Math.floor((v.q?.ms ?? 0) / 1000), breaks: at.n, bubbles: v.b, ducks: v.k, clock: Math.max(0, Math.floor(v.u / 1000)), left: v.w ? Math.ceil(v.w[0] / 1000) : null, far: v.w?.[1] ?? 0,
      float: !!v.fl, end: !!v.end, ready: Math.ceil((v.go ?? 0) / 550), asleep: mine[10] === 3, pops: v.r[11],
    };
    setBoard((old) => (same(old, b) ? old : b));
  }, [river]);
  const duo = useDuoMatch({ backend, rules, match: friend, solo: friend === null && solo ? { rival: HIPPOS[1], me: 'You', setup: solo } : null, onView, onCounted });
  const duoRef = useRef(duo);
  duoRef.current = duo;
  const info = duo.info;
  const phase = info?.phase;
  if (info) seatRef.current = info.seat;
  const me = info?.seat ?? 0;
  const them = me ? 0 : 1;

  const say = useCallback((line: string) => soundRef.current && speak(line, VOICE_FOLDER), []);
  const onNews = useCallback((e: Ev) => {
    const c = courseRef.current;
    const t = c && happen(e, c);
    if (!t) return;
    setToast({ ...t, key: e[0] });
    if (t.say) say(t.say);
  }, [say]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), toast.sub ? 2600 : 1500);
    return () => clearTimeout(t);
  }, [toast]);

  // The keys and thumbs, read 30 times a second and sent when they change.
  useEffect(() => {
    // No card or question on the screen. The phone kit's "turn your phone" card is always there, only hidden, so look for one that shows.
    const open = () => ![...document.querySelectorAll('[role="dialog"]')].some((d) => d.getClientRects().length > 0);
    const c = createControls(pad.current as HTMLDivElement, { open, onStick: (s) => setStick(s && { ...s }), onTouch: () => setTouch(true) });
    controls.current = c;
    frame.calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let sent = '';
    let at = 0;
    // gated: moves on the match's open socket (Cloudflare, not the database), only when the keys change or every half second while held.
    const timer = setInterval(() => {
      const now = performance.now();
      const m = open() ? c.read() : { go: null, toot: false, burst: false };
      const live = duoRef.current.state === 'live' && duoRef.current.info?.phase === 'play' && !river.still;
      frame.go = live ? m.go : null;
      frame.toot = live && m.toot;
      if (!live) {
        sent = '';
        return;
      }
      const move = { g: m.go === null ? null : Math.round(m.go * 100), f: m.toot ? 1 : 0, ...(m.burst ? { b: 1 } : {}) };
      const key = JSON.stringify(move);
      if (key === sent && ((m.go === null && !m.toot) || now - at < AGAIN_MS)) return;
      sent = m.burst ? '' : key;
      at = now;
      duoRef.current.input(move);
    }, 33);
    if (new URLSearchParams(window.location.search).has('debug')) Object.assign(window, { __toot: { frame, river, controls: c, duo: () => duoRef.current, course: () => courseRef.current } });
    return () => {
      clearInterval(timer);
      c.close();
      audio.set(false);
      frame.view = null;
      frame.go = null;
      frame.toot = false;
    };
  }, [river]);
  useEffect(() => {
    if (info) frame.names = [0, 1].map((i) => (i === info.seat ? 'You' : info.seats[i].name)) as [string, string];
  }, [info]);

  // With the computer the go starts at once. A friends' match waits on its card.
  useEffect(() => {
    if (phase === 'wait' && friend === null) duoRef.current.ready({ hat });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, friend, solo?.go, solo?.lv]);

  // ---- questions
  const gateKey = `${info?.n}:${solo?.go ?? 0}:${board?.lv}:${board?.breaks}`;
  const mine = asked.key === gateKey ? asked.n : 0;
  const gate = phase === 'play' && !!board?.gate;
  const asking = gate && Math.max(mine, board?.answered ?? 0) < 2;
  const chosen = extra > 0 && !gate && phase === 'play' && !board?.end;
  useEffect(() => {
    if (asking || chosen) controls.current?.drop();
  }, [asking, chosen]);
  // The computer minds my hippo while I answer for more bubbles.
  useEffect(() => {
    if (!chosen) return;
    duoRef.current.input({ k: 'ask', on: true });
    return () => duoRef.current.input({ k: 'ask', on: false });
  }, [chosen]);
  // The next questions are fetched while play goes on.
  useEffect(() => {
    if (!asking) duoRef.current.warm();
  }, [asking, phase]);

  // ---- the level's tip, at its start
  const hint = phase === 'play' && board && !board.gate && !board.end && board.breaks < 2 ? (board.lv === WILD ? WILD_TIP : TIPS[board.lv - 1]) : '';
  const [fresh, setFresh] = useState(true);
  useEffect(() => {
    if (!hint) return;
    setFresh(true);
    say(hint);
    const t = setTimeout(() => setFresh(false), 7000);
    return () => clearTimeout(t);
  }, [hint, say]);
  const asleep = phase === 'play' && !!board?.asleep && !chosen;
  useEffect(() => {
    if (asleep) say(CALLS.asleep);
  }, [asleep, say]);

  const end = phase === 'over' ? duo.end : null;
  const lv = board?.lv ?? 1;
  const finish: Finish | null = end ? { end, lv, seat: me } : null;
  const ended = useRef('');
  useEffect(() => {
    if (!finish || ended.current === `${solo?.go ?? 0}:${finish.end.n}`) return;
    ended.current = `${solo?.go ?? 0}:${finish.end.n}`;
    setExtra(0);
    say(lv === WILD ? CALLS.wild : lv % 3 === 0 ? CALLS.river : CALLS.won);
    onEnd(finish);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [end]);
  useEffect(() => {
    audio.set(soundOn && (phase === 'play' || phase === 'over'), asking || chosen);
  }, [soundOn, asking, chosen, phase]);
  useEffect(() => audio.setMusicIntensity((board?.way ?? 0) > 66 ? 1 : (board?.way ?? 0) > 33 ? 0.6 : 0.3), [board?.way]);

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
  const press = (what: 'toot' | 'burst') => ({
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

  const ducks = [0, 1, 2].filter((i) => ((board?.ducks ?? 0) >> i) & 1).length;
  const free = playing && !board.gate && !board.end && !chosen;

  return (
    <div className="tog-match" data-testid="toot-match" data-level={board?.lv ?? ''} data-way={board?.way ?? 0} data-pops={board?.pops ?? 0}>
      <div ref={pad} className="tog-pad">
        {course && !broken && <GameScene course={course} river={river} onNews={onNews} />}
      </div>
      {([0, 1] as const).map((seat) => <div key={seat} ref={(el) => void (frame.tagEls[seat] = el)} className={`tog-tag tog-seat--${seat}`} style={{ display: 'none' }} aria-hidden="true" />)}
      {broken && <p className="tog-tip">This device can’t draw 3D games. Try another one.</p>}
      <button type="button" className="tog-btn tog-exit" onClick={leave}>Leave</button>
      {playing && (
        <header className="tog-hud">
          {board.left !== null
            ? <span className={board.left <= 10 ? 'tog-chip tog-chip--big tog-chip--low' : 'tog-chip tog-chip--big'} aria-label={`${board.left} seconds left`}>⏱ {mmss(board.left)}</span>
            : <span className="tog-chip" aria-label={`Golden ducks: ${ducks} of 3`}>{[0, 1, 2].map((i) => <i key={i} className={i < ducks ? 'tog-duck tog-duck--on' : 'tog-duck'}>🦆</i>)}</span>}
          <button type="button" className="tog-chip tog-chip--bubbles" disabled={!free || board.bubbles >= MAX_SHIELDS} onClick={() => setExtra((n) => n + 1)} aria-label={`${board.bubbles} bubbles. Answer a question for one more`}>
            🫧 {board.bubbles} <b>{board.bubbles < MAX_SHIELDS ? '+' : ''}</b>
          </button>
          <span className="tog-chip">{board.lv === WILD ? `${board.far} m` : <>{mmss(board.clock)}<small> ⭐ {mmss(LEVELS[board.lv - 1].par)}</small></>}</span>
        </header>
      )}
      {playing && board.lv !== WILD && <div className="tog-way" aria-hidden="true"><i style={{ width: `${board.way}%` }} /><b style={{ left: `${board.way}%` }}>🛟</b><span>🏁</span></div>}
      <DuoNotice duo={duo} />
      {toast && !board?.gate && <p key={toast.key} className={toast.good ? 'tog-toast tog-toast--good' : 'tog-toast'} role="status"><b>{toast.text}</b>{toast.sub && <span>{toast.sub}</span>}</p>}
      {free && board.ready > 0 && <p className="tog-count" aria-hidden="true">{board.ready}</p>}
      {hint && fresh && !chosen && !toast && <p className="tog-hint" role="status">{hint}</p>}
      {asleep && <p className="tog-tip" role="status">{CALLS.asleep}</p>}
      {tip && free && !touch && !asleep && board.breaks < 2 && (
        <p className="tog-tip"><kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> point <kbd>Space</kbd> hold to toot</p>
      )}
      {playing && board.float && !board.gate && !board.end && !chosen && (
        <button type="button" className="tog-btn tog-btn--main tog-float" onClick={() => duo.input({ k: 'float' })}>🎈 {CALLS.float}</button>
      )}
      {playing && !board.gate && !board.end && (
        <div className={touch ? 'tog-puffs tog-puffs--touch' : 'tog-puffs'} aria-hidden="true">
          {[me, them].map((seat) => <span key={seat} className={`tog-puff tog-puff--${seat}${seat === me ? ' tog-puff--mine' : ''}`}><i ref={(el) => void (puff.current[seat] = el)} /><b>{seat === me ? 'Your puff' : mate}</b></span>)}
        </div>
      )}
      {touch && free && (
        <>
          {stick
            ? <div className="tog-stick" style={{ left: stick.x, top: stick.y }} aria-hidden="true"><i style={{ transform: `translate(${stick.dx * 40}px, ${stick.dy * 40}px)` }} /></div>
            : <div className="tog-stick tog-stick--rest" aria-hidden="true"><i /></div>}
          <div className="tog-touch">
            <button type="button" className="tog-touch__burst" {...press('burst')}>Burst</button>
            <button type="button" className={`tog-touch__toot tog-seat--${me}`} {...press('toot')}>Toot!</button>
          </div>
        </>
      )}

      {asking && (
        <DuoQuestion
          key={`${gateKey}:${mine}`} duo={duo} game="toot" activity="stop" title={CALLS.stop}
          note={mine ? 'One more! Another right answer is another bubble.' : board?.left != null ? 'Right answers give you bubbles and more time!' : 'Right answers give the raft bubbles. Each one saves you from a pop!'}
          reward="A bubble!" secondsLeft={friend === null ? null : Math.max(0, 45 - (board?.secs ?? 0))}
          onDone={() => setAsked({ key: gateKey, n: mine + 1 })}
        />
      )}
      {gate && !asking && <p className="tog-tip" role="status">{CALLS.wait}</p>}
      {chosen && (
        <DuoQuestion
          key={`more:${extra}`} duo={duo} game="toot" activity="bubble" title="More bubbles?" note="Your hippo is minded while you think." reward="A bubble!" secondsLeft={null}
          onDone={() => setExtra(0)}
        />
      )}

      {finish && card(finish, friend === null ? null : (
        <>
          {chooser
            ? ways.length > 1 && (
              <div className="tog-ways" role="radiogroup" aria-label="What next?">
                {ways.map((x, i) => <button key={x.lv} type="button" role="radio" aria-checked={x.lv === way?.lv} className={x.lv === way?.lv ? 'tog-pick tog-pick--on' : 'tog-pick'} onClick={() => setChoice(i)}>{x.label}</button>)}
              </div>
            )
            : theirs?.say && theirs.lv !== undefined && <p>Next: {levelName(theirs.lv)}</p>}
          <DuoAgain duo={duo} onLeave={leave} label="Play on!" />
        </>
      ))}
      {friend !== null && (
        <>
          <DuoCheers duo={duo} />
          <DuoWait duo={duo} pick={{ hat }} title={board ? levelName(board.lv) : 'Toot Together'} onLeave={leave}>
            <p>{me === 0 ? 'You are the blue hippo. You push the raft to the right.' : 'You are the orange hippo. You push the raft to the left.'} Point where you want to go and hold toot!</p>
          </DuoWait>
        </>
      )}
    </div>
  );
}
