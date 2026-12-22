/**
 * One go at Kitchen Sync on the screen: the kitchen (draw/stage.ts), the pupil's own chef (run.ts), the order tickets, the
 * question breaks, zest and the cards at the end. Everything in the kitchen is decided by the rules (shared/kitchen/duo.ts), on
 * Cloudflare with a friend and in this page with the computer chef.
 */
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import rulesOf, { type KitchenView } from '../../../shared/kitchen/duo';
import { RECIPES, stepsOf, type RecipeId } from '../../../shared/kitchen/food';
import { kitchenOf, LEVELS, PER_WORLD, RUSH } from '../../../shared/kitchen/levels';
import { MAX_ZEST, type Why } from '../../../shared/kitchen/state';
import type { DuoEnd, DuoRules } from '../../../shared/duo/types';
import type { DuoBackend } from '../../duo/backend';
import { DuoAgain, DuoCheers, DuoNotice, DuoWait } from '../../duo/DuoBits';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useDuoMatch } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak } from '../../speech';
import { createControls, type Controls } from './controls';
import { foodPicture } from './draw/pictures';
import { Stage } from './draw/stage';
import { Runner } from './run';
import { music, play } from './sound';
import { CALLS, HINTS, NO, VOICE_FOLDER } from './words';

const rules = rulesOf as DuoRules;
export const PEPPER = 'Pepper';

type Ticket = KitchenView['o'][number];
/** What a picture says that the page draws with React (the rest goes straight to the canvas). */
interface Board {
  lv: number; gate: number; asking: boolean; answered: number; secs: number; zest: number; fast: boolean; left: number; points: number; meals: number; combo: number;
  orders: Ticket[]; why: Why | ''; end: boolean;
}
/** `?debug` (previews and tests): the kitchen on `window.__kitchen`, and the arrow always on. */
const DEBUG = new URLSearchParams(window.location.search).has('debug');
const spoken = new Set<string>();
export const mmss = (secs: number) => `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')}`;
export const levelName = (lv: number) => (lv === RUSH ? 'Dinner Rush' : `Kitchen ${lv}: ${LEVELS[lv - 1].name}`);
/** The meal as it looks when it is ready to serve. */
export const mealPicture = (r: RecipeId) => foodPicture(`@${[...RECIPES[r].needs].sort().join(',')}`);

export interface Solo { lv: number; go: number }
export interface Finish { end: DuoEnd; lv: number; seat: 0 | 1 }

const TicketCard = memo(function TicketCard({ r, left, all, vip }: { r: RecipeId; left: number; all: number; vip: boolean }) {
  const part = Math.max(0, Math.min(1, left / all));
  return (
    <li className={`ks-ticket${vip ? ' ks-ticket--gold' : ''}${left <= 15 ? ' ks-ticket--late' : ''}`} aria-label={`${RECIPES[r].name}, ${left} seconds left${vip ? ', worth double' : ''}`}>
      <img className="ks-ticket__meal" src={mealPicture(r)} alt="" />
      <span className="ks-ticket__name">{RECIPES[r].name}{vip && <b> ×2</b>}</span>
      <span className="ks-ticket__steps" aria-hidden="true">
        {stepsOf(r).map((s, i) => (
          <span key={i}>
            <img src={foodPicture(s.raw)} alt="" />
            {[...(s.chop ? ['chop'] : []), ...s.tools].map((t) => <img key={t} className="ks-ticket__do" src={foodPicture(t)} alt="" />)}
          </span>
        ))}
      </span>
      <span className="ks-ticket__bar" aria-hidden="true"><i style={{ width: `${part * 100}%`, background: part > 0.5 ? '#2f8f3f' : part > 0.25 ? '#d98200' : '#c4260a' }} /></span>
    </li>
  );
});

export function KitchenMatch({ backend, friend, solo, hat, tool, tip: first, next, onEnd, onCounted, onLeave, card }: {
  backend: DuoBackend;
  /** A friend's match number, or null with the computer chef. */
  friend: number | null;
  solo: Solo | null;
  hat: number;
  tool: number;
  /** A first-time player always sees what to do next. */
  tip: boolean;
  /** The kitchens a friends' match can go on to after this one, best first (from my own save). */
  next: (lv: number, stars: number) => { lv: number; label: string }[];
  onEnd: (f: Finish) => void;
  onCounted: () => void;
  onLeave: () => void;
  /** How it went and what it won. */
  card: (f: Finish, buttons: React.ReactNode) => React.ReactNode;
}) {
  const tip = first || DEBUG;
  const canvas = useRef<HTMLCanvasElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const controls = useRef<Controls | null>(null);
  const runner = useRef<Runner | null>(null);
  const stage = useRef<Stage | null>(null);
  const seatRef = useRef<0 | 1>(0);
  const heard = useRef({ lv: -1, n: 0, t: 0 });
  const [board, setBoard] = useState<Board | null>(null);
  const [no, setNo] = useState('');
  const [asked, setAsked] = useState({ key: '', n: 0 });
  const [extra, setExtra] = useState(0);
  const [won, setWon] = useState(false);
  const { soundOn } = useSound();
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;
  const say = useCallback((line: string) => soundRef.current && speak(line, VOICE_FOLDER), []);

  const refuse = useCallback((why: string, cell: number) => {
    stage.current?.pop(NO[why] ?? NO.match, cell, '#ffe14a');
    setNo(NO[why] ?? NO.match);
  }, []);
  /** Everything that has happened since the last picture: sounds and what pops up. */
  const news = useCallback((v: KitchenView, me: 0 | 1) => {
    const h = heard.current;
    // A new kitchen, or one joined part-way: what is already in the log is old news.
    if (h.lv !== v.lv || v.t < h.t) h.n = v.t > 20 ? Math.max(0, ...v.e.map((e) => e[0])) : 0;
    h.lv = v.lv;
    h.t = v.t;
    for (const [n, kind, cell, val, seat] of v.e) {
      if (n <= h.n) continue;
      h.n = n;
      const mine = seat === me;
      if (kind === 'no' && !mine) continue;
      if (soundRef.current) play(kind, !mine);
      const s = stage.current;
      if (kind === 'no') refuse(String(val), cell);
      else if (kind === 'serve') {
        s?.pop(`+${val}`, cell, '#ffe14a', true);
        s?.cheer(seat, cell);
      } else if (kind === 'burn') s?.pop('Burnt!', cell, '#ff9a7a');
      else if (kind === 'lost') s?.pop('An order got tired of waiting!', -1, '#ff9a7a');
      else if (kind === 'zest') s?.pop('Zest!', cell, '#c9f77a');
    }
  }, [refuse]);

  const onView = useCallback((raw: unknown) => {
    const v = raw as KitchenView;
    const run = runner.current;
    if (!run) return;
    const me = seatRef.current;
    run.heard(v, me);
    if (stage.current) stage.current.hats = [v.s[0][8], v.s[1][8]];
    news(v, me);
    const l = kitchenOf(v.lv);
    const b: Board = {
      lv: v.lv, gate: v.t === 0 ? 0 : v.lv === RUSH ? 1 + v.sv : 1, asking: !!v.q, answered: v.q?.ans[me] ?? 0, secs: Math.floor((v.q?.ms ?? 0) / 1000), zest: v.s[me][5], fast: v.s[me][6] > 0,
      left: v.r === undefined ? Math.max(0, Math.ceil(l.secs - v.t / 10)) : Math.ceil(v.r / 10), points: v.c, meals: v.sv, combo: v.cb, orders: v.o, why: v.h?.[1] ?? '', end: !!v.end,
    };
    setBoard((old) => (old && JSON.stringify(old) === JSON.stringify(b) ? old : b));
  }, [news]);
  const duo = useDuoMatch({ backend, rules, match: friend, solo: friend === null && solo ? { rival: PEPPER, me: 'You', setup: solo } : null, onView, onCounted });
  const duoRef = useRef(duo);
  duoRef.current = duo;
  const info = duo.info;
  const phase = info?.phase;
  if (info) seatRef.current = info.seat;
  const me = info?.seat ?? 0;

  // The canvas, the chef and the loop, once for as long as the page is open.
  useEffect(() => {
    const el = canvas.current as HTMLCanvasElement;
    // No card or question on the screen. The phone kit's "turn your phone" card is always there, only hidden, so look for one that shows.
    const open = () => ![...document.querySelectorAll('[role="dialog"]')].some((d) => d.getClientRects().length > 0);
    const run = new Runner({ send: (m) => duoRef.current.input(m), tell: (what) => refuse(what, -1) });
    runner.current = run;
    const s = new Stage(el, run, window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
    stage.current = s;
    const c = createControls({ open, use: () => run.use(), zest: () => run.zest(), onKeys: () => { s.keys = true; } });
    controls.current = c;
    const spot = (e: PointerEvent) => {
      const at = el.getBoundingClientRect();
      return [e.clientX - at.left, e.clientY - at.top] as const;
    };
    const down = (e: PointerEvent) => {
      e.preventDefault();
      const [x, y] = spot(e);
      const cell = s.cellAt(x, y);
      s.keys = false;
      if (cell < 0) return;
      s.tapped(x, y);
      run.tap(cell);
    };
    const move = (e: PointerEvent) => {
      s.hover = e.pointerType === 'mouse' ? s.cellAt(...spot(e)) : -1;
    };
    const out = () => { s.hover = -1; };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', out);
    const fit = () => {
      const all = el.getBoundingClientRect();
      const r = (room.current as HTMLDivElement).getBoundingClientRect();
      s.fit(all.width, all.height, { left: r.left - all.left, top: r.top - all.top, right: r.right - all.left, bottom: r.bottom - all.top });
    };
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    watch.observe(room.current as HTMLDivElement);
    fit();
    let last = performance.now();
    let frame = 0;
    const loop = (at: number) => {
      frame = requestAnimationFrame(loop);
      const ms = Math.max(0, at - last);
      last = at;
      const o = open();
      run.stopped = !o;
      run.away = duoRef.current.state === 'back';
      run.frame(ms, o ? c.read() : { x: 0, y: 0 });
      s.draw(Math.min(0.1, ms / 1000));
    };
    frame = requestAnimationFrame(loop);
    const w = window as unknown as { __kitchen?: unknown };
    if (DEBUG) w.__kitchen = { run, stage: s, duo: () => duoRef.current };
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      c.close();
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', out);
      stage.current = null;
      runner.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (info && stage.current) stage.current.names = [info.seats[0].name, info.seats[1].name];
  }, [info]);

  // With the computer chef the go starts at once. A friends' match waits on its card.
  useEffect(() => {
    if (phase === 'wait' && friend === null) duoRef.current.ready({ hat, tool, tip });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, friend, solo?.go, solo?.lv]);

  // ---- questions
  const gateKey = `${info?.n}:${solo?.go ?? 0}:${board?.lv}:${board?.gate}`;
  const mine = asked.key === gateKey ? asked.n : 0;
  const gate = phase === 'play' && !!board?.asking;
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
  const playing = phase === 'play' && !!board;
  const why = playing && !gate && !board.end && !chosen ? board.why : '';
  useEffect(() => {
    if (!why || !tip || spoken.has(why)) return;
    spoken.add(why);
    say(HINTS[why]);
  }, [why, tip, say]);
  useEffect(() => {
    if (!no) return;
    const t = setTimeout(() => setNo(''), 1800);
    return () => clearTimeout(t);
  }, [no]);
  useEffect(() => {
    if (!won) return;
    const t = setTimeout(() => setWon(false), 1800);
    return () => clearTimeout(t);
  }, [won]);
  const lv = board?.lv ?? 1;
  const left = board?.left ?? 99;
  useEffect(() => {
    if (!playing || gate) return;
    if (left === 30 && lv !== RUSH) say(CALLS.last);
    if (left <= 10 && left > 0 && soundRef.current) play('tick');
  }, [left, playing, gate, lv, say]);

  const end = phase === 'over' ? duo.end : null;
  const finish: Finish | null = end ? { end, lv, seat: me } : null;
  const stars = finish?.end.add?.[me].stars ?? 0;
  const ended = useRef('');
  useEffect(() => {
    if (!finish || ended.current === `${solo?.go ?? 0}:${finish.end.n}`) return;
    ended.current = `${solo?.go ?? 0}:${finish.end.n}`;
    setExtra(0);
    if (soundRef.current && (stars || lv === RUSH)) play('finish');
    say(lv === RUSH ? CALLS.rush : !stars ? CALLS.none : lv % PER_WORLD === 0 ? CALLS.world : CALLS.won);
    onEnd(finish);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [end]);
  useEffect(() => {
    music(soundOn && (phase === 'play' || phase === 'over'), asking || chosen);
  }, [soundOn, asking, chosen, phase]);
  useEffect(() => () => music(false), []);

  // ---- the next kitchen with a friend: the first seat says (or whoever is left)
  const chooser = friend !== null && !!info && (me === 0 || info.seats[0].gone || info.seats[0].computer);
  const [choice, setChoice] = useState(0);
  const ways = finish && friend !== null ? next(lv, stars) : [];
  const way = ways[Math.min(choice, ways.length - 1)];
  useEffect(() => {
    if (finish && chooser && way) duoRef.current.pick({ lv: way.lv, hat, tool, tip, say: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!finish, chooser, way?.lv, hat, tool]);
  useEffect(() => {
    if (phase === 'play') setChoice(0);
  }, [phase]);
  const theirs = info ? (info.seats[0].pick as { lv?: number; say?: boolean } | null) : null;

  const leave = () => {
    duo.leave();
    onLeave();
  };
  const marks = lv === RUSH ? null : LEVELS[lv - 1].stars;

  return (
    <div className="ks-match">
      <canvas ref={canvas} className="ks-canvas" data-testid="kitchen-canvas" data-level={board?.lv ?? ''} />
      <header className="ks-hud">
        <button type="button" className="ks-btn ks-exit" onClick={leave}>Leave</button>
        {playing && (
          <>
            <span className={board.left <= 30 ? 'ks-chip ks-chip--low' : 'ks-chip'} aria-label={`${board.left} seconds left`}><span aria-hidden="true">⏱</span> {mmss(board.left)}</span>
            {marks
              ? (
                <span className="ks-chip ks-score" aria-label={`${board.points} points. ${marks.filter((m) => board.points >= m).length} of 3 stars`}>
                  <b>{board.points}</b>
                  <span className="ks-score__bar" aria-hidden="true">
                    <i style={{ width: `${Math.min(100, (board.points / marks[2]) * 100)}%` }} />
                    {marks.map((m) => <em key={m} className={board.points >= m ? 'ks-on' : undefined} style={{ left: `${(m / marks[2]) * 100}%` }}>★</em>)}
                  </span>
                </span>
              )
              : <span className="ks-chip" aria-label={`${board.meals} meals served`}><span aria-hidden="true">🍽️</span> {board.meals}</span>}
            {board.combo > 1 && <span className="ks-chip ks-streak">Streak {board.combo}</span>}
            <p className={no ? 'ks-hint ks-hint--no' : 'ks-hint'} role="status">{no || (why ? HINTS[why] : '')}</p>
            <span className={`ks-zest${won ? ' ks-zest--won' : ''}`}>
              <button type="button" className="ks-zest__use" disabled={!board.zest || board.fast || gate || board.end} onClick={() => runner.current?.zest()} aria-label={`Use zest. You have ${board.zest}`}>
                <span aria-hidden="true">🍋</span> {board.fast ? 'Zoom!' : `Zest ${board.zest}`}
              </button>
              <button type="button" className="ks-zest__more" disabled={gate || board.end || chosen || board.zest >= MAX_ZEST} onClick={() => setExtra((n) => n + 1)} aria-label="Answer a question for two more zest">+</button>
            </span>
          </>
        )}
      </header>
      <ul className="ks-tickets" aria-label="Orders">
        {playing && board.orders.map((o) => <TicketCard key={o[0]} r={o[1]} left={o[2]} all={o[3]} vip={!!o[4]} />)}
      </ul>
      <div ref={room} className="ks-room" aria-hidden="true" />
      <div className={duo.state === 'back' ? undefined : 'ks-mate'}><DuoNotice duo={duo} /></div>
      {playing && board.end && !finish && <p className="ks-over" role="status">{lv === RUSH ? CALLS.rush : CALLS.over}</p>}

      {asking && (
        <DuoQuestion
          key={`${gateKey}:${mine}`} duo={duo} game="kitchen" activity="gate" title={CALLS.gate}
          note={mine ? 'One more! Both right makes three zest.' : lv === RUSH && board?.gate ? 'Right answers give you zest and more time!' : 'Right answers give you zest. Zest makes you zoom!'}
          reward={mine ? 'One more zest!' : 'Two zest!'} secondsLeft={friend === null ? null : Math.max(0, 45 - (board?.secs ?? 0))}
          onDone={() => setAsked({ key: gateKey, n: mine + 1 })}
        />
      )}
      {gate && !asking && <p className="ks-over ks-over--wait" role="status">{CALLS.wait}</p>}
      {chosen && (
        <DuoQuestion
          key={`more:${extra}`} duo={duo} game="kitchen" activity="zest" title="More zest?" note="A right answer gives you two zest. Your mate keeps cooking!" reward="Two zest!" secondsLeft={null}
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
              <div className="ks-ways" role="radiogroup" aria-label="What next?">
                {ways.map((x, i) => <button key={x.lv} type="button" role="radio" aria-checked={x.lv === way?.lv} className={x.lv === way?.lv ? 'ks-pick ks-pick--on' : 'ks-pick'} onClick={() => setChoice(i)}>{x.label}</button>)}
              </div>
            )
            : theirs?.say && theirs.lv !== undefined && <p>Next: {levelName(theirs.lv)}</p>}
          <DuoAgain duo={duo} onLeave={leave} label="Cook on!" />
        </>
      ))}
      {friend !== null && (
        <>
          <DuoCheers duo={duo} />
          <DuoWait duo={duo} pick={{ hat, tool, tip }} title={board ? levelName(board.lv) : 'Kitchen Sync'} onLeave={leave}>
            <p>{me === 0 ? 'You are Salty, the salt shaker.' : 'You are Pepper, the pepper shaker.'} {tip ? 'Tap the benches to use them, and follow the arrow!' : 'Cook and serve together!'}</p>
          </DuoWait>
        </>
      )}
    </div>
  );
}
