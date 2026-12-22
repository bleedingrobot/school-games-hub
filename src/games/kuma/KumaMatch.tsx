/**
 * One go at Kuma & Tora on the screen: the level (stage.ts), the pupil's own animal (run.ts), the campfire questions, the
 * hints, charms and lanterns, the touch buttons and the cards at the end. What the two animals share is decided by the rules
 * (shared/kuma/duo.ts), on Cloudflare with a friend and in this page with the computer.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import rulesOf, { F, MAX_CHARMS, type KumaView } from '../../../shared/kuma/duo';
import { LEVELS, TREK, TREK_STAGES } from '../../../shared/kuma/levels';
import type { DuoEnd, DuoRules } from '../../../shared/duo/types';
import type { DuoBackend } from '../../duo/backend';
import { DuoAgain, DuoCheers, DuoNotice, DuoWait } from '../../duo/DuoBits';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useDuoMatch } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak } from '../../speech';
import { KUMA, TORA, type Who } from '../../../shared/kuma/types';
import { createControls, type Controls } from './controls';
import { portrait } from './animals';
import { Runner } from './run';
import { music, play } from './sound';
import { Stage } from './stage';
import { CALLS, VOICE_FOLDER } from './words';

const rules = rulesOf as DuoRules;

/** What a picture says that the page draws with React (the rest goes straight to the canvas). */
interface Board {
  lv: number; who: Who; flag: number; flags: number; hint: string; gate: boolean; answered: number; theirs: number; secs: number;
  charms: number; lamps: number; clock: number; left: number | null; float: boolean; end: boolean; out: boolean; mateFlag: number;
}
const same = (a: Board | null, b: Board) => !!a && (Object.keys(b) as (keyof Board)[]).every((k) => a[k] === b[k]);
export const NAMES = ['Kuma', 'Tora'] as const;
const spoken = new Set<string>();
export const mmss = (secs: number) => `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')}`;
export const levelName = (lv: number) => (lv === TREK ? 'Lantern Trek' : `Level ${lv}: ${LEVELS[lv - 1].name}`);

/** Which animal would I like to be? */
export function Animals({ who, hat, onWho }: { who: Who; hat: number; onWho: (w: Who) => void }) {
  return (
    <div className="km-animals" role="radiogroup" aria-label="Who would you like to be?">
      {([KUMA, TORA] as const).map((w) => (
        <button key={w} type="button" role="radio" aria-checked={who === w} className={who === w ? 'km-animal km-animal--on' : 'km-animal'} onClick={() => onWho(w)}>
          <img src={portrait(w, who === w ? hat : 0)} width={96} height={96} alt="" />
          <b>{NAMES[w]}</b>
          <span>{w === KUMA ? 'Big and strong' : 'Small and quick'}</span>
        </button>
      ))}
    </div>
  );
}

export interface Solo { lv: number; go: number }
export interface Finish { end: DuoEnd; lv: number; seat: 0 | 1 }

export function KumaMatch({ backend, friend, solo, hat, who, onWho, tip, next, onEnd, onCounted, onLeave, card }: {
  backend: DuoBackend;
  /** A friend's match number, or null with the computer. */
  friend: number | null;
  solo: Solo | null;
  hat: number;
  /** The animal I like to be. */
  who: Who;
  /** Changes it (on the card before a friends' match, and between levels). */
  onWho: (w: Who) => void;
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
  const [walking, setWalking] = useState(0);
  const [asked, setAsked] = useState({ key: '', n: 0 });
  const [extra, setExtra] = useState(0);
  const [won, setWon] = useState(false);
  const [broken, setBroken] = useState(false);
  const { soundOn } = useSound();
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;

  const onView = useCallback((raw: unknown) => {
    const v = raw as KumaView;
    const run = runner.current;
    if (!run) return;
    const me = seatRef.current;
    run.view(v, me, performance.now());
    if (stage.current) stage.current.hats = [v.s[0][8], v.s[1][8]];
    const l = run.g?.l;
    if (!l) return;
    const mine = v.s[me];
    const b: Board = {
      lv: v.lv, who: mine[9] as Who, flag: mine[5], flags: l.flags.length - 1, hint: l.stages[mine[5]]?.hint[mine[9]] ?? '', gate: !!v.q, answered: v.q?.ans[me] ?? 0, theirs: v.q?.ans[me ? 0 : 1] ?? 0,
      secs: Math.floor((v.q?.ms ?? 0) / 1000), charms: mine[6], lamps: v.k, clock: Math.floor(v.t / 1000), left: v.r === undefined ? null : Math.ceil(v.r / 1000),
      float: !!v.fl, end: !!v.end, out: (mine[3] & F.out) > 0, mateFlag: v.s[me ? 0 : 1][5],
    };
    setBoard((old) => (same(old, b) ? old : b));
  }, []);
  const duo = useDuoMatch({ backend, rules, match: friend, solo: friend === null && solo ? { rival: who === KUMA ? 'Tora' : 'Kuma', me: 'You', setup: solo } : null, onView, onCounted });
  const duoRef = useRef(duo);
  duoRef.current = duo;
  const info = duo.info;
  const phase = info?.phase;
  if (info) seatRef.current = info.seat;
  const me = info?.seat ?? 0;
  const them = me ? 0 : 1;

  // The canvas, the animal and the loop, once for as long as the page is open.
  useEffect(() => {
    const el = canvas.current as HTMLCanvasElement;
    // No card or question on the screen. The phone kit's "turn your phone" card is always there, only hidden, so look for one that shows.
    const open = () => ![...document.querySelectorAll('[role="dialog"]')].some((d) => d.getClientRects().length > 0);
    const c = createControls(el, { open, onTouch: () => setTouch(true) });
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
      const mv = open() ? c.read() : { x: 0, jump: false, power: false };
      run.away = duoRef.current.state === 'back';
      run.frame(ms, performance.now(), mv);
      stage.current?.draw(Math.min(0.1, ms / 1000));
    };
    frame = requestAnimationFrame(loop);
    const w = window as unknown as { __kuma?: unknown };
    if (new URLSearchParams(window.location.search).has('debug')) w.__kuma = { run, stage: stage.current, controls: c, duo: () => duoRef.current };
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
  }, [info]);

  // With the helper the go starts at once. A friends' match waits on its card.
  useEffect(() => {
    if (phase === 'wait' && friend === null) duoRef.current.ready({ hat, who });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, friend, solo?.go, solo?.lv]);

  // ---- questions
  const gateKey = `${info?.n}:${solo?.go ?? 0}:${board?.lv}:${board?.flag}`;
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
    say(lv === TREK ? CALLS.trek : lv % 6 === 0 ? CALLS.world : CALLS.won);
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
    if (finish && friend !== null && !chooser) duoRef.current.pick({ hat, who });
    if (finish && chooser && way) duoRef.current.pick({ lv: way.lv, hat, who, say: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!finish, chooser, way?.lv, hat, who]);
  useEffect(() => {
    if (phase === 'play') setChoice(0);
  }, [phase]);
  const theirs = info ? (info.seats[0].pick as { lv?: number; say?: boolean } | null) : null;

  const leave = () => {
    duo.leave();
    onLeave();
  };
  const press = (what: 'jump' | 'power') => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      controls.current?.press(what);
    },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });
  // The walking pad: left half, right half, and sliding between them.
  const walk = (e: React.PointerEvent<HTMLDivElement>, on: boolean) => {
    e.preventDefault();
    const box = e.currentTarget.getBoundingClientRect();
    const x = on ? Math.sign(e.clientX - box.left - box.width / 2) : 0;
    controls.current?.walk(x);
    setWalking(x);
  };
  const mate = info?.seats[them].name ?? 'your mate';
  const playing = phase === 'play' && !!board;

  return (
    <div className="km-match">
      <canvas ref={canvas} className="km-canvas" data-testid="kuma-canvas" data-level={board?.lv ?? ''} data-flag={board?.flag ?? 0} />
      <div ref={where} hidden className={`km-where km-where--${board?.who === TORA ? KUMA : TORA}`} aria-hidden="true">{mate}</div>
      {broken && <p className="km-tip">This device can’t draw the game. Try another one.</p>}
      <button type="button" className="km-btn km-exit" onClick={leave}>Leave</button>
      {playing && (
        <header className="km-hud">
          {board.left !== null
            ? <span className={board.left <= 20 ? 'km-chip km-chip--big km-chip--low' : 'km-chip km-chip--big'} aria-label={`${board.left} seconds left`}>⏱ {mmss(board.left)}</span>
            : <span className="km-chip" aria-label={`Lanterns lit: ${[0, 1, 2].filter((i) => (board.lamps >> i) & 1).length} of 3`}>{[0, 1, 2].map((i) => <i key={i} className={(board.lamps >> i) & 1 ? 'km-lamp km-lamp--on' : 'km-lamp'} />)}</span>}
          <button type="button" className={`km-chip km-chip--charms${won ? ' km-chip--won' : ''}`} disabled={board.gate || board.end || chosen || board.charms >= MAX_CHARMS}
            onClick={() => { if (runner.current?.safe()) setExtra((n) => n + 1); }} aria-label={`${board.charms} charms. Answer a question for two more`}>
            🍀 {board.charms} <b>{board.charms < MAX_CHARMS ? '+' : ''}</b>
          </button>
          <span className="km-chip">{board.lv === TREK ? `Stage ${Math.min(board.flag + 1, TREK_STAGES)}` : <>{mmss(board.clock)}<small> ⭐ {mmss(LEVELS[board.lv - 1].par)}</small></>}</span>
        </header>
      )}
      {playing && board.lv !== TREK && (
        <div className="km-way" aria-hidden="true">
          {Array.from({ length: board.flags + 1 }, (_, i) => <i key={i} />)}
          <b className={`km-way__me km-seat--${board.who}`} style={{ left: `${(board.flag / board.flags) * 100}%` }} />
          <b className={`km-way__them km-seat--${board.who === KUMA ? TORA : KUMA}`} style={{ left: `${(board.mateFlag / board.flags) * 100}%` }} />
        </div>
      )}
      <DuoNotice duo={duo} />
      {hint && !chosen && (fresh || !touch
        ? <p className="km-hint" role="status">{hint}</p>
        : <button type="button" className="km-hint km-hint--small" onClick={() => { setFresh(true); say(hint); }} aria-label="What do I do here?">?</button>)}
      {tip && playing && !touch && !board.gate && board.flag < 2 && (
        <p className="km-tip"><kbd>←</kbd><kbd>→</kbd> walk <kbd>Space</kbd> jump <kbd>E</kbd> {board.who === KUMA ? 'stomp (in the air)' : 'dash'}</p>
      )}
      {playing && board.float && !board.gate && !board.end && !board.out && (
        <button type="button" className="km-btn km-btn--main km-float" onClick={() => duo.input({ k: 'float' })}>🏮 Float me over</button>
      )}
      {touch && playing && !board.gate && !board.end && !chosen && (
        <>
          <div className="km-walk" role="group" aria-label="Walk" onContextMenu={(e) => e.preventDefault()}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); walk(e, true); }} onPointerMove={(e) => { if (walking) walk(e, true); }}
            onPointerUp={(e) => walk(e, false)} onPointerCancel={(e) => walk(e, false)}>
            <i className={walking < 0 ? 'km-walk--on' : undefined}>◀</i><i className={walking > 0 ? 'km-walk--on' : undefined}>▶</i>
          </div>
          <div className="km-touch">
            <button type="button" className={`km-touch__power km-seat--${board.who}`} {...press('power')}>{board.who === KUMA ? 'Stomp' : 'Dash'}</button>
            <button type="button" className="km-touch__jump" {...press('jump')}>Jump</button>
          </div>
        </>
      )}

      {asking && (
        <DuoQuestion
          key={`${gateKey}:${mine}`} duo={duo} game="kuma" activity="campfire" title={CALLS.fire}
          note={mine ? 'One more! Both right makes three charms.' : board?.left != null ? 'Right answers give you charms and more time!' : 'Right answers give you charms. A charm saves you when you fall!'}
          reward={mine ? 'One more charm!' : 'Two charms!'} secondsLeft={friend === null ? null : Math.max(0, 45 - (board?.secs ?? 0))}
          onDone={() => setAsked({ key: gateKey, n: mine + 1 })}
        />
      )}
      {gate && !asking && <p className="km-tip" role="status">{CALLS.wait}</p>}
      {chosen && (
        <DuoQuestion
          key={`more:${extra}`} duo={duo} game="kuma" activity="charm" title="More charms?" note="A right answer gives you two charms." reward="Two charms!" secondsLeft={null}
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
              <div className="km-ways" role="radiogroup" aria-label="What next?">
                {ways.map((x, i) => <button key={x.lv} type="button" role="radio" aria-checked={x.lv === way?.lv} className={x.lv === way?.lv ? 'km-pick km-pick--on' : 'km-pick'} onClick={() => setChoice(i)}>{x.label}</button>)}
              </div>
            )
            : theirs?.say && theirs.lv !== undefined && <p>Next: {levelName(theirs.lv)}</p>}
          <Animals who={who} hat={hat} onWho={onWho} />
          <DuoAgain duo={duo} onLeave={leave} label="Play on!" />
        </>
      ))}
      {friend !== null && (
        <>
          <DuoCheers duo={duo} />
          <DuoWait duo={duo} pick={{ hat, who }} title={board ? levelName(board.lv) : 'Kuma & Tora'} onLeave={leave}>
            <Animals who={who} hat={hat} onWho={onWho} />
            <p>{info && info.seats[them].pick && (info.seats[them].pick as { who?: number }).who === who ? (me === 0 ? `You both picked ${NAMES[who]}. You get to be ${NAMES[who]}!` : `You both picked ${NAMES[who]}. You will be ${NAMES[who === KUMA ? TORA : KUMA]} this time.`) : 'Help each other home!'}</p>
          </DuoWait>
        </>
      )}
    </div>
  );
}
