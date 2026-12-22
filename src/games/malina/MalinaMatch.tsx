/**
 * One battle of Malina on the screen: the garden (stage.ts), the pupil's own hero (run.ts), the question stops, the tower
 * cards, the Berry Burst and the cards at the end. What happens is decided by the rules (shared/malina/duo.ts), on Cloudflare
 * with a friend and in this page with the computer.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { BURST, FOES, GOLDS, HEARTS, NIGHT_WAVES, TOOLS, TOP_LEVEL, TOWERS, TOWER_KINDS, upCost, type TowerKind } from '../../../shared/malina/config';
import rulesOf, { H, type MalinaView, type TowerSent } from '../../../shared/malina/duo';
import { levelName, NIGHT, PER_LAND, waveCount } from '../../../shared/malina/levels';
import type { DuoEnd, DuoRules } from '../../../shared/duo/types';
import type { DuoBackend } from '../../duo/backend';
import { DuoAgain, DuoCheers, DuoNotice, DuoWait } from '../../duo/DuoBits';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useDuoMatch } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak } from '../../speech';
import { createControls, type Controls, type Stick } from './controls';
import { towerPicture } from './portrait';
import { Runner, type News } from './run';
import { music, play } from './sound';
import { Stage } from './stage';
import { CALLS, MEET, VOICE_FOLDER } from './words';

const rules = rulesOf as DuoRules;
const SELL_WORD = 'Sell';

/** What a picture says that the page draws with React (the rest goes straight to the canvas). */
interface Board {
  lv: number; wave: number; rest: number; bush: number; gold: number; berries: number; hearts: number; power: number; tool: number;
  why: number; answered: number; secs: number; end: number; dizzy: boolean; ready: boolean; mateReady: boolean; mateDizzy: boolean; towers: number;
}
/** The place for a tower that is near: what stands there. */
interface Near { pad: number; k: TowerKind | null; l: number; broken: boolean }
const same = <T extends object>(a: T | null, b: T | null) => a === b || (!!a && !!b && (Object.keys(b) as (keyof T)[]).every((k) => a[k] === b[k]));
const spoken = new Set<string>();

export interface Solo { lv: number; ease: number; go: number }
export interface Finish { end: DuoEnd; lv: number; seat: 0 | 1; won: boolean }
export interface Way { lv: number; ease: number; label: string }

export function MalinaMatch({ backend, friend, solo, tool, tip, next, onEnd, onCounted, onLeave, card }: {
  backend: DuoBackend;
  /** A friend's match number, or null with the computer. */
  friend: number | null;
  solo: Solo | null;
  tool: number;
  /** A first-time player gets the keys spelled out. */
  tip: boolean;
  /** The battles a friends' match can go on to after this one, best first (from my own save). */
  next: (lv: number, won: boolean) => Way[];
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
  const [near, setNear] = useState<Near | null>(null);
  const [touch, setTouch] = useState(() => window.matchMedia?.('(pointer: coarse)').matches ?? false);
  const [stick, setStick] = useState<Stick | null>(null);
  const [asked, setAsked] = useState({ key: '', n: 0 });
  const [extra, setExtra] = useState(0);
  const [won, setWon] = useState(false);
  const [broken, setBroken] = useState(false);
  const [call, setCall] = useState<{ text: string; n: number } | null>(null);
  const [selling, setSelling] = useState(false);
  const { soundOn } = useSound();
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;

  const say = useCallback((line: string) => soundRef.current && speak(line, VOICE_FOLDER), []);
  /** A line over the garden for a few seconds. `once`: only the first time this visit. */
  const tell = useCallback((text: string, once = false) => {
    if (once && spoken.has(text)) return;
    spoken.add(text);
    setCall((c) => ({ text, n: (c?.n ?? 0) + 1 }));
    say(text);
  }, [say]);
  useEffect(() => {
    if (!call) return;
    const t = setTimeout(() => setCall(null), Math.max(2600, call.text.length * 75));
    return () => clearTimeout(t);
  }, [call]);

  const news = useCallback((n: News) => {
    stage.current?.did(n);
    const run = runner.current;
    const me = seatRef.current;
    const heard = (h: Parameters<typeof play>[0]) => soundRef.current && play(h);
    switch (n.what) {
      case 'shot': return void heard(n.tower.k);
      case 'gone': return void (n.sent && heard('pop'));
      case 'new': {
        if (FOES[n.kind].boss) {
          heard('boss');
          return tell(CALLS.boss);
        }
        if (n.kind === 'gold') return tell(CALLS.gold, true);
        const line = MEET[n.kind];
        return line && (run?.v?.lv ?? 0) <= FOES[n.kind].from + 1 ? tell(line, true) : undefined;
      }
      case 'swat': return void (n.seat === me && heard('swat'));
      case 'bumped': return void (n.seat === me && heard('bumped'));
      case 'dizzy':
        heard('dizzy');
        return n.seat === me ? undefined : tell(CALLS.dizzy);
      case 'broken':
        heard('broken');
        return tell(CALLS.broken);
      case 'team':
        heard('team');
        return tell(CALLS.team);
      case 'bite':
        heard('bite');
        return (run?.v?.b ?? 100) < 60 ? tell(CALLS.flood, true) : undefined;
      case 'rest': case 'fresh': case 'saved': return undefined;
      default: return void heard(n.what);
    }
  }, [tell]);

  const onView = useCallback((raw: unknown) => {
    const v = raw as MalinaView;
    const run = runner.current;
    if (!run) return;
    const me = seatRef.current;
    run.view(v, me, performance.now());
    const [mine, theirs] = [v.h[me], v.h[me ? 0 : 1]];
    const b: Board = {
      lv: v.lv, wave: v.w, rest: Math.ceil(v.r / 1000), bush: v.b, gold: v.k, berries: mine[5], hearts: mine[6], power: mine[7], tool: mine[9], why: v.q?.why ?? -1, answered: v.q?.ans[me] ?? 0,
      secs: Math.floor((v.q?.ms ?? 0) / 1000), end: v.end ?? 0, dizzy: !!(mine[3] & H.dizzy), ready: !!(mine[3] & H.ready), mateReady: !!(theirs[3] & (H.ready | H.bot)), mateDizzy: !!(theirs[3] & H.dizzy), towers: v.o.length / 6,
    };
    setBoard((old) => (same(old, b) ? old : b));
  }, []);
  const duo = useDuoMatch({ backend, rules, match: friend, solo: friend === null && solo ? { rival: 'Brock', me: 'You', setup: solo } : null, onView, onCounted });
  const duoRef = useRef(duo);
  duoRef.current = duo;
  const info = duo.info;
  const phase = info?.phase;
  if (info) seatRef.current = info.seat;
  const me = info?.seat ?? 0;
  const them = me ? 0 : 1;

  // What keys and buttons do, always with the newest board.
  const act = useRef({ burst: () => undefined as void, card: (_: number) => undefined as void });

  // The canvas, the hero and the loop, once for as long as the page is open.
  useEffect(() => {
    const el = canvas.current as HTMLCanvasElement;
    // No card or question on the screen. The phone kit's "turn your phone" card is always there, only hidden, so look for one that shows.
    const open = () => ![...document.querySelectorAll('[role="dialog"]')].some((d) => d.getClientRects().length > 0);
    const run = new Runner({ friend: friend !== null, send: (m) => duoRef.current.input(m), news });
    runner.current = run;
    const c = createControls(el, {
      open, onStick: (s) => setStick(s && { ...s }), onTouch: () => setTouch(true), onBurst: () => act.current.burst(), onCard: (n) => act.current.card(n),
      onTap: (x, y) => {
        const at = stage.current?.tapped(x, y);
        if (at) run.walkTo(...at);
      },
    });
    controls.current = c;
    try {
      stage.current = new Stage({ canvas: el, run, where: where.current, calm: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false });
    } catch {
      setBroken(true);
    }
    let last = performance.now();
    let frame = 0;
    let shut = false;
    let looked = 0;
    const loop = (at: number) => {
      frame = requestAnimationFrame(loop);
      const ms = Math.max(0, at - last);
      last = at;
      // Looking through the page for cards is slow, so not every picture.
      if (at - looked > 90) {
        looked = at;
        shut = !open();
      }
      const mv = shut ? { x: 0, z: 0, swat: false } : c.read();
      if (shut) run.goal = null;
      run.away = duoRef.current.state === 'back';
      const now = performance.now();
      run.frame(ms, now, mv.x, mv.z);
      if (mv.swat) run.swat(now);
      const pad = shut ? -1 : run.pad();
      const tw: TowerSent | null = pad >= 0 ? run.tower(pad) : null;
      const n: Near | null = pad >= 0 ? { pad, k: tw?.k ?? null, l: tw?.l ?? 0, broken: tw?.broken ?? false } : null;
      setNear((old) => (same(old, n) ? old : n));
      stage.current?.draw(Math.min(0.1, ms / 1000), pad);
    };
    frame = requestAnimationFrame(loop);
    const w = window as unknown as { __malina?: unknown };
    if (new URLSearchParams(window.location.search).has('debug')) w.__malina = { run, stage: stage.current, controls: c, duo: () => duoRef.current, act };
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

  // With the computer the battle starts at once. A friends' match waits on its card.
  useEffect(() => {
    if (phase === 'wait' && friend === null) duoRef.current.ready({ tool });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, friend, solo?.go, solo?.lv]);

  // ---- questions
  const stopKey = `${info?.n}:${solo?.go ?? 0}:${board?.lv}:${board?.wave}:${board?.why}`;
  const mine = asked.key === stopKey ? asked.n : 0;
  const stop = phase === 'play' && !!board && board.why >= 0;
  const asking = stop && Math.max(mine, board.answered) < 2;
  const chosen = extra > 0 && !stop && phase === 'play' && !board?.end;
  useEffect(() => {
    if (asking || chosen) controls.current?.drop();
  }, [asking, chosen]);
  // My friend's screen shows that I am thinking.
  useEffect(() => {
    if (!chosen) return;
    duoRef.current.input({ q: 1 });
    return () => duoRef.current.input({ q: 0 });
  }, [chosen]);
  useEffect(() => {
    if (stop) setExtra(0);
  }, [stop]);
  // The next questions are fetched while play goes on.
  useEffect(() => {
    if (!asking) duoRef.current.warm();
  }, [asking, phase]);
  useEffect(() => {
    if (!won) return;
    const t = setTimeout(() => setWon(false), 1800);
    return () => clearTimeout(t);
  }, [won]);

  const playing = phase === 'play' && !!board;
  const free = playing && !stop && !board.end && !chosen && !board.dizzy;
  const kinds = runner.current?.g?.towers ?? [];
  const up = near?.k && near.l < TOP_LEVEL ? upCost(near.k, near.l + 1) : 0;
  useEffect(() => {
    setSelling(false);
    if (stage.current) stage.current.peek = null;
  }, [near?.pad, near?.k, near?.l]);
  // On slow wifi the tower takes a moment to show: a second press must not buy twice.
  const bought = useRef({ what: '', at: 0 });
  const buy = (move: unknown) => {
    const what = `${near?.pad}:${near?.k}:${near?.l}`;
    if (bought.current.what === what && performance.now() - bought.current.at < 1200) return;
    bought.current = { what, at: performance.now() };
    runner.current?.here();
    duo.input(move);
  };
  const buildIt = (k: TowerKind) => {
    if (free && near && !near.k && board.berries >= TOWERS[k].cost) buy({ b: [near.pad, TOWER_KINDS.indexOf(k)] });
  };
  const better = () => {
    if (free && near?.k && up && !near.broken && board.berries >= up) buy({ u: near.pad });
  };
  const sell = () => {
    if (!free || !near?.k) return;
    // Pressed twice, so a slip doesn't cost a tower.
    if (selling) buy({ s: near.pad });
    setSelling(!selling);
  };
  const burst = () => {
    if (!free) return;
    if (board.power > 0) duo.input({ e: 1 });
    else setExtra((n) => n + 1);
  };
  act.current = {
    burst,
    card: (n) => {
      if (!near) return;
      if (!near.k) return kinds[n] && buildIt(kinds[n]);
      return n === 0 ? better() : n === 1 ? sell() : undefined;
    },
  };
  const peek = (k: TowerKind, l: number) => () => {
    if (stage.current && near) stage.current.peek = { pad: near.pad, k, l };
  };
  const unpeek = () => {
    if (stage.current) stage.current.peek = null;
  };

  // The first battle: what to do, until a tower stands.
  const lost = playing && !board.towers && !stop && board.lv === 1 && !near;
  useEffect(() => {
    if (lost && tip) tell(CALLS.build, true);
  }, [lost, tip, tell]);

  const end = phase === 'over' ? duo.end : null;
  const lv = board?.lv ?? 1;
  const finish: Finish | null = end ? { end, lv, seat: me, won: lv === NIGHT || !!end.add?.[me].won } : null;
  const ended = useRef('');
  useEffect(() => {
    if (!finish || ended.current === `${solo?.go ?? 0}:${finish.end.n}`) return;
    ended.current = `${solo?.go ?? 0}:${finish.end.n}`;
    setExtra(0);
    setCall(null);
    say(lv === NIGHT ? CALLS.night : !finish.won ? CALLS.lost : lv % PER_LAND === 0 ? CALLS.land : CALLS.won);
    onEnd(finish);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [end]);
  useEffect(() => {
    music(soundOn && (phase === 'play' || phase === 'over'), asking || chosen);
  }, [soundOn, asking, chosen, phase]);
  useEffect(() => () => music(false), []);

  // ---- the next battle with a friend: the first seat says (or whoever is left)
  const chooser = friend !== null && !!info && (me === 0 || info.seats[0].gone || info.seats[0].computer);
  const [choice, setChoice] = useState(0);
  const ways = finish && friend !== null ? next(lv, finish.won) : [];
  const way = ways[Math.min(choice, ways.length - 1)];
  useEffect(() => {
    if (finish && chooser && way) duoRef.current.pick({ lv: way.lv, ease: way.ease, tool });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!finish, chooser, way?.lv, tool]);
  useEffect(() => {
    if (phase === 'play') setChoice(0);
  }, [phase]);
  const theirs = info ? (info.seats[0].pick as { lv?: number } | null) : null;

  const leave = () => {
    duo.leave();
    onLeave();
  };
  const mate = info?.seats[them].name ?? 'your partner';
  const waves = board ? waveCount(board.lv) : 0;

  return (
    <div className="mal-match">
      <canvas ref={canvas} className="mal-canvas" data-testid="malina-canvas" data-level={board?.lv ?? ''} data-wave={board?.wave ?? 0} />
      <div ref={where} hidden className={`mal-where mal-where--${them}`} aria-hidden="true">{mate}</div>
      {broken && <p className="mal-tip">This device can’t draw 3D games. Try another one.</p>}
      <button type="button" className="mal-btn mal-exit" onClick={leave}>Leave</button>
      {playing && (
        <header className="mal-hud">
          <span className="mal-chip" aria-label={`Wave ${board.wave}${board.lv === NIGHT ? '' : ` of ${waves}`}`}>Wave {board.wave}{board.lv === NIGHT ? '' : `/${waves}`}</span>
          <span className={board.bush < 40 ? 'mal-bush mal-bush--low' : 'mal-bush'} role="meter" aria-label="Raspberry bush" aria-valuenow={board.bush} aria-valuemin={0} aria-valuemax={100}>
            <i style={{ width: `${board.bush}%` }} /><b>Bush {board.bush}</b>
          </span>
          {board.lv === NIGHT
            ? <span className="mal-chip" aria-label={`${board.gold} golden berries`}><i className="mal-gold mal-gold--on" /> {board.gold}</span>
            : <span className="mal-chip" aria-label={`Golden berries: ${board.gold} of ${GOLDS}`}>{Array.from({ length: GOLDS }, (_, i) => <i key={i} className={i < board.gold ? 'mal-gold mal-gold--on' : 'mal-gold'} />)}</span>}
        </header>
      )}
      {playing && (
        <div className="mal-mine">
          <span className="mal-chip mal-chip--berries" aria-label={`${board.berries} berries to spend`}><i className="mal-berry" /> {board.berries}</span>
          <span className="mal-chip" aria-label={`${board.hearts} of ${HEARTS} hearts`}>{Array.from({ length: HEARTS }, (_, i) => <i key={i} className={i < board.hearts ? 'mal-heart mal-heart--on' : 'mal-heart'}>♥</i>)}</span>
          <button type="button" className={`mal-chip mal-chip--burst${won ? ' mal-chip--won' : ''}`} disabled={!free || board.power >= BURST.keep} onClick={() => setExtra((n) => n + 1)} aria-label={`${board.power} Berry Bursts ready. Answer a question for one more`}>
            💥 {board.power} {board.power < BURST.keep && <b>+</b>}
          </button>
        </div>
      )}
      <DuoNotice duo={duo} />
      {playing && !stop && board.rest > 0 && !board.end && (
        <button type="button" className="mal-btn mal-btn--main mal-ready" disabled={board.ready || !free} onClick={() => { duo.input({ g: 1 }); if (soundOn) play('ready'); }}>
          {board.ready ? `Waiting for ${mate}` : board.mateReady && friend !== null ? `${mate} is ready!` : 'Start the wave'} <small>{board.rest}</small>
        </button>
      )}
      {call && !asking && !chosen && !finish && <p key={call.n} className="mal-call" role="status">{call.text}</p>}
      {playing && board.dizzy && !stop && <p className="mal-tip" role="status">You are dizzy! {mate} can help you up.</p>}
      {tip && free && !touch && !near && !call && board.wave < 3 && (
        <p className="mal-tip"><kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> run <kbd>Space</kbd> swat <kbd>E</kbd> Berry Burst</p>
      )}
      {free && near && (
        <div className={touch ? 'mal-build mal-build--touch' : 'mal-build'} role="group" aria-label={near.k ? TOWERS[near.k].name : 'Build a tower'}>
          {!near.k && kinds.map((k, i) => (
            <button key={k} type="button" className="mal-tower" disabled={board.berries < TOWERS[k].cost} onClick={() => buildIt(k)} onPointerEnter={peek(k, 1)} onPointerLeave={unpeek} onFocus={peek(k, 1)} onBlur={unpeek} title={TOWERS[k].what}
              aria-label={`${TOWERS[k].name}, ${TOWERS[k].cost} berries. ${TOWERS[k].what}`}>
              {!touch && <kbd>{i + 1}</kbd>}
              <img src={towerPicture(k)} alt="" width={64} height={64} />
              <span>{TOWERS[k].name}</span>
              <em><i className="mal-berry" />{TOWERS[k].cost}</em>
            </button>
          ))}
          {near.k && near.broken && <p className="mal-build__say">Stay here to mend it!</p>}
          {near.k && !near.broken && (up > 0 ? (
            <button type="button" className="mal-tower mal-tower--wide" disabled={board.berries < up} onClick={better} onPointerEnter={peek(near.k, near.l + 1)} onPointerLeave={unpeek}>
              {!touch && <kbd>1</kbd>}
              <img src={towerPicture(near.k, near.l + 1)} alt="" width={64} height={64} />
              <span>Make it better</span>
              <em><i className="mal-berry" />{up}</em>
            </button>
          ) : <p className="mal-build__say">{TOWERS[near.k].name}: the best it can be!</p>)}
          {near.k && !near.broken && (
            <button type="button" className={selling ? 'mal-tower mal-tower--sell mal-tower--sure' : 'mal-tower mal-tower--sell'} onClick={sell}>
              {!touch && <kbd>2</kbd>}
              <span>{selling ? 'Sure?' : SELL_WORD}</span>
            </button>
          )}
        </div>
      )}
      {touch && playing && !stop && !board.end && !chosen && (
        <>
          {stick
            ? <div className="mal-stick" style={{ left: stick.x, top: stick.y }} aria-hidden="true"><i style={{ transform: `translate(${stick.dx * 40}px, ${stick.dy * 40}px)` }} /></div>
            : <div className="mal-stick mal-stick--rest" aria-hidden="true"><i /></div>}
          <div className="mal-touch">
            <button type="button" className={board.power ? 'mal-touch__burst mal-touch__burst--on' : 'mal-touch__burst'} onClick={burst}>{board.power ? 'Burst!' : 'Charge'}</button>
            <button
              type="button" className={`mal-touch__swat mal-seat--${me}`} onContextMenu={(e) => e.preventDefault()} onPointerUp={() => controls.current?.press(false)} onPointerCancel={() => controls.current?.press(false)}
              onPointerDown={(e) => {
                e.preventDefault();
                e.currentTarget.setPointerCapture?.(e.pointerId);
                controls.current?.press(true);
              }}
            >Swat</button>
          </div>
        </>
      )}

      {asking && (
        <DuoQuestion
          key={`${stopKey}:${mine}`} duo={duo} game="malina" activity={board.why === 2 ? 'save' : 'garden'} title={board.why === 2 ? CALLS.save : CALLS.stop}
          note={board.why === 2 ? 'One right answer from either of you brings the bush back!' : mine ? 'One more! Both right makes 75 berries.' : 'Right answers give you berries for towers.'}
          reward={board.why === 2 ? 'The bush is growing back!' : mine ? 'More berries!' : '50 berries!'} secondsLeft={friend === null ? null : Math.max(0, 45 - board.secs)}
          onDone={() => setAsked({ key: stopKey, n: mine + 1 })}
        />
      )}
      {stop && !asking && <p className="mal-tip" role="status">{CALLS.wait}</p>}
      {chosen && (
        <DuoQuestion
          key={`more:${extra}`} duo={duo} game="malina" activity="burst" title="Berry Burst" note={friend === null ? 'A right answer charges a burst. Brock guards the bush.' : `A right answer charges a burst. ${mate} guards the bush.`} reward="A Berry Burst!" secondsLeft={null}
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
              <div className="mal-ways" role="radiogroup" aria-label="What next?">
                {ways.map((x, i) => <button key={x.lv} type="button" role="radio" aria-checked={x.lv === way?.lv} className={x.lv === way?.lv ? 'mal-pick mal-pick--on' : 'mal-pick'} onClick={() => setChoice(i)}>{x.label}</button>)}
              </div>
            )
            : theirs?.lv !== undefined && <p>Next: {levelName(theirs.lv)}</p>}
          <DuoAgain duo={duo} onLeave={leave} label="Play on!" />
        </>
      ))}
      {friend !== null && (
        <>
          <DuoCheers duo={duo} />
          <DuoWait duo={duo} pick={{ tool }} title={board ? levelName(board.lv) : 'Malina'} onLeave={leave}>
            <p>{me === 0 ? 'You are Prickle the hedgehog.' : 'You are Brock the badger.'} Guard the raspberry bush together! You have the {TOOLS[tool].name}.</p>
          </DuoWait>
        </>
      )}
    </div>
  );
}
export const nightLine = (waves: number) => (waves >= NIGHT_WAVES ? 'All forty waves!' : `${waves} ${waves === 1 ? 'wave' : 'waves'}`);
