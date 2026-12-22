/**
 * One go at Egg Attack on the screen: the picture and the pupil's own T-rex (stage.ts), the question breaks, the baby's
 * happiness, the boss, the touch buttons and the card at the end. Everything the two share is decided by the rules
 * (shared/egg/duo.ts), on Cloudflare with a friend and in this page with the computer partner.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import rulesOf, { type EggPick, type EggView, type Phase } from '../../../shared/egg/duo';
import { DINOS, NESTS, bonusWords, rexOf } from '../../../shared/egg/config';
import { BREAK } from '../../../shared/duo/break';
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
import { CALLS, HINTS, VOICE_FOLDER } from './words';

const rules = rulesOf as DuoRules;
const LONG = Math.round(BREAK.longestMs / 1000);

/** What a view says that the page draws with React (the rest goes straight to the canvas). */
interface Board {
  p: Phase; n: number; nest: number; happy: number; got: number; need: number; z: number; boss: number; raid: number; raiders: boolean; wave: number;
  bubble: number; roars: number; carry: boolean; down: boolean; answered: number; theirsDone: boolean; secs: number;
}
const same = (a: Board | null, b: Board) => !!a && (Object.keys(b) as (keyof Board)[]).every((k) => a[k] === b[k]);
const readBoard = (v: EggView, me: 0 | 1): Board => {
  const guard = v.k >= 0 && !!NESTS[v.k].guard;
  return {
    p: v.p, n: v.n, nest: v.k, happy: v.h, got: guard ? Math.ceil((v.g[1] - v.g[0]) / 60) : v.g[0], need: guard ? v.g[1] / 60 : v.g[1], z: v.z, boss: v.b?.[0] ?? -2, raid: v.a, raiders: v.d.some((d) => (d[4] & 512) > 0),
    wave: v.v, bubble: v.r[me][6], roars: v.r[me][7], carry: v.r[me][5] >= 0, down: (v.r[me][3] & 2) > 0, answered: v.q?.[0] ?? 0, theirsDone: !!v.q?.[1], secs: Math.floor((v.q?.[2] ?? 0) / 1000),
  };
};
export const mmss = (secs: number) => `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')}`;
export const nestName = (nest: number) => (nest < 0 ? 'The Egg Watch' : `Nest ${nest + 1}: ${NESTS[nest].name}`);
const bossName = (nest: number) => (nest < 0 ? '' : [...new Set(NESTS[nest].lead.map(([k]) => DINOS[k].name))].join(' and '));
const spoken = new Set<string>();

export interface Solo { nest: number; soft: number; go: number }
export interface Finish { end: DuoEnd; nest: number; seat: 0 | 1 }

export function EggMatch({ backend, friend, solo, mine, tip, picker, next, onEnd, onCounted, onLeave, card }: {
  backend: DuoBackend;
  /** A friend's match number, or null with the computer partner. */
  friend: number | null;
  solo: Solo | null;
  /** My T-rex and hat. */
  mine: Pick<EggPick, 'rex' | 'hat'>;
  /** A newer player is told what to do next as they play. */
  tip: boolean;
  /** Choosing a T-rex, on the waiting card of a friend's match. */
  picker: React.ReactNode;
  /** The nests a friends' match can go on to after this one, best first (from my own save). */
  next: (nest: number, won: boolean) => { nest: number; soft: number; label: string }[];
  onEnd: (f: Finish) => void;
  onCounted: () => void;
  onLeave: () => void;
  /** How it went and what it won. */
  card: (f: Finish, buttons: React.ReactNode) => React.ReactNode;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const controls = useRef<Controls | null>(null);
  const latest = useRef<EggView | null>(null);
  const seatRef = useRef<0 | 1>(0);
  const [board, setBoard] = useState<Board | null>(null);
  const [touch, setTouch] = useState(() => window.matchMedia?.('(pointer: coarse)').matches ?? false);
  const [way, setWay] = useState(0);
  /** How many of this break's questions are over, feedback and all. */
  const [asked, setAsked] = useState({ key: '', n: 0 });
  const { soundOn } = useSound();
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;

  const onView = useCallback((raw: unknown) => {
    const v = raw as EggView;
    latest.current = v;
    stage.current?.show(v);
    const b = readBoard(v, seatRef.current);
    setBoard((old) => (same(old, b) ? old : b));
  }, []);
  const partner = rexOf(mine.rex === 'rex' ? 'dash' : 'rex').name;
  const duo = useDuoMatch({ backend, rules, match: friend, solo: friend === null && solo ? { rival: partner, me: 'You', setup: solo } : null, onView, onCounted });
  const duoRef = useRef(duo);
  duoRef.current = duo;
  const info = duo.info;
  const phase = info?.phase;
  if (info) seatRef.current = info.seat;
  const me = info?.seat ?? 0;
  const other = me ? 0 : 1;

  useEffect(() => {
    const el = canvas.current as HTMLCanvasElement;
    // Nothing on top of the picture (a hidden card on the page doesn't count).
    const open = () => ![...document.querySelectorAll('[role="dialog"]')].some((d) => d.getClientRects().length > 0);
    const c = createControls(el, { open, chomp: () => stage.current?.chomp(), roar: () => stage.current?.roar(), touch: () => setTouch(true) });
    controls.current = c;
    stage.current = new Stage({
      canvas: el, controls: c, open, send: (m) => duoRef.current.input(m), sound: (s) => soundRef.current && play(s),
      calm: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
    });
    if (new URLSearchParams(window.location.search).has('debug')) (window as unknown as { __egg?: unknown }).__egg = { stage: stage.current, controls: c, view: () => latest.current, duo: () => duoRef.current };
    return () => {
      c.close();
      stage.current?.close();
      stage.current = null;
    };
  }, []);
  useEffect(() => {
    if (stage.current) stage.current.away = duo.state === 'back';
  }, [duo.state]);
  useEffect(() => {
    if (stage.current) stage.current.touch = touch;
  }, [touch]);

  // With the computer it starts at once. A friends' match waits on its card.
  useEffect(() => {
    if (phase === 'wait' && friend === null) duoRef.current.ready(mine);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, friend, solo?.go, solo?.nest]);

  // Who is in the match, for the canvas.
  const nest = board?.nest ?? solo?.nest ?? 0;
  const who = info ? JSON.stringify([info.seats[0].pick, info.seats[1].pick, info.seats[0].name, info.seats[1].name, info.n, info.seat, nest, solo?.go]) : '';
  useEffect(() => {
    const s = stage.current;
    if (!info || !s) return;
    const picks = ([0, 1] as const).map((i) => rules.readPick(info.seats[i].pick, i, {})) as [EggPick, EggPick];
    if (friend === null) picks[1] = { ...picks[1], rex: mine.rex === 'rex' ? 'dash' : 'rex', hat: 'none' };
    s.names = [info.seats[0].name, info.seats[1].name];
    s.players(info.seat, picks, nest);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [who]);
  useEffect(() => {
    stage.current?.reset();
    if (latest.current) stage.current?.show(latest.current);
  }, [info?.n, solo?.go, me]);

  // ---- the questions
  const pausing = phase === 'play' && (board?.p === 'break' || board?.p === 'set');
  const key = pausing ? `${info?.n}:${solo?.go ?? 0}:${board?.n}` : '';
  // Back in the middle of a break (a reload): questions already answered aren't asked again.
  const over = asked.key === key ? asked.n : board?.answered ?? 0;
  useEffect(() => {
    if (key) setAsked((a) => (a.key === key ? a : { key, n: latest.current?.q?.[0] ?? 0 }));
  }, [key]);
  // Time can run out on a question, but one that has been answered stays until its feedback is closed.
  const [marked, setMarked] = useState('');
  useEffect(() => {
    if (key && board && board.answered > over) setMarked(`${key}:${over}`);
  }, [key, board, over]);
  const asking = pausing && over < BREAK.each && (board?.p === 'break' || marked === `${key}:${over}`);
  useEffect(() => {
    if (asking) controls.current?.drop();
    else if (key) duoRef.current.input('go');
  }, [asking, key, board?.p]);
  // The next questions are fetched while play goes on.
  useEffect(() => {
    if (board?.p === 'play' || phase === 'wait') duoRef.current.warm();
  }, [board?.p, phase]);

  // ---- said aloud
  const say = useCallback((line: string) => soundRef.current && speak(line, VOICE_FOLDER), []);
  const counting = phase === 'play' && board?.p === 'count' ? `${info?.n}:${solo?.go ?? 0}:${board.n}` : '';
  useEffect(() => {
    if (counting && board && board.n === 1 && board.nest >= 0) say(NESTS[board.nest].says);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [counting]);
  const playing = phase === 'play' && !!board;
  const live = playing && board.p === 'play';
  const boss = !!board && board.boss > -2 && board.nest >= 0;
  const hint = !live || !tip || board.down || (boss && board.boss === -1) ? '' : boss ? HINTS.boss : board.raiders || board.raid ? HINTS.raid : board.carry ? HINTS.carry : board.nest >= 0 && !NESTS[board.nest].guard ? HINTS.fetch : HINTS.guard;
  useEffect(() => {
    if (!hint || spoken.has(hint)) return;
    spoken.add(hint);
    say(hint);
  }, [hint, say]);

  // ---- the end
  const end = phase === 'over' ? duo.end : null;
  const finish: Finish | null = end ? { end, nest, seat: me } : null;
  const won = (end?.add?.[me].won ?? 0) > 0;
  const ended = useRef('');
  useEffect(() => {
    if (!finish || ended.current === `${solo?.go ?? 0}:${finish.end.n}`) return;
    ended.current = `${solo?.go ?? 0}:${finish.end.n}`;
    say(nest < 0 ? CALLS.watch : !won ? CALLS.lost : nest % 3 === 2 ? CALLS.land : CALLS.won);
    onEnd(finish);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [end]);
  useEffect(() => {
    music(soundOn && (phase === 'play' || phase === 'over'), asking);
  }, [soundOn, asking, phase]);
  useEffect(() => () => music(false), []);

  // ---- the next nest with a friend: the first seat says (or whoever is left)
  const chooser = friend !== null && !!info && (me === 0 || info.seats[0].gone || info.seats[0].computer);
  const [choice, setChoice] = useState(0);
  const ways = finish && friend !== null ? next(nest, won) : [];
  const chosen = ways[Math.min(choice, ways.length - 1)];
  useEffect(() => {
    if (!finish || friend === null) return;
    duoRef.current.pick(chooser && chosen ? { ...mine, nest: chosen.nest, soft: chosen.soft, say: true } : { ...mine });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!finish, chooser, chosen?.nest, mine.rex, mine.hat]);
  useEffect(() => {
    if (phase === 'play') setChoice(0);
  }, [phase]);
  const theirs = info ? (info.seats[0].pick as { nest?: number; say?: boolean } | null) : null;

  const leave = () => {
    duo.leave();
    onLeave();
  };
  const steer = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const r = e.currentTarget.getBoundingClientRect();
    const to = e.clientX < r.left + r.width / 2 ? -1 : 1;
    controls.current?.pad(to);
    setWay(to);
  };
  const stop = () => {
    controls.current?.pad(0);
    setWay(0);
  };
  const mate = info?.seats[other].name ?? 'your mate';
  const guard = !!board && board.nest >= 0 && !!NESTS[board.nest].guard;

  return (
    <div className="egg-match">
      <canvas ref={canvas} className="egg-canvas" data-testid="egg-canvas" data-nest={nest} data-part={board?.p ?? ''} />
      <button type="button" className="egg-btn egg-exit" onClick={leave}>Leave</button>
      {playing && (
        <header className="egg-hud">
          <div className="egg-happy" role="meter" aria-label="How happy the baby is" aria-valuemin={0} aria-valuemax={100} aria-valuenow={board.happy}>
            <span aria-hidden="true">{board.happy >= 70 ? '😊' : board.happy >= 35 ? '😟' : '😭'}</span>
            <i><b className={board.happy < 35 ? 'egg-low' : undefined} style={{ width: `${board.happy}%` }} /></i>
          </div>
          {board.nest < 0 ? <span className="egg-chip">Waves: {board.wave}</span>
            : boss ? null
              : guard ? <span className="egg-chip" role="timer">🥚 {board.got}s</span>
                : <span className="egg-chip" role="img" aria-label={`${board.got} of ${board.need} meals`}>{Array.from({ length: board.need }, (_, i) => <i key={i} className={i < board.got ? 'egg-pip egg-pip--on' : 'egg-pip'} />)}</span>}
          {boss && board.boss >= 0 && (
            <div className="egg-boss" role="meter" aria-label={`${bossName(board.nest)} still here`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={board.boss}>
              <span>{bossName(board.nest)}</span><i><b style={{ width: `${board.boss}%` }} /></i>
            </div>
          )}
        </header>
      )}
      {playing && !touch && board.roars > 0 && board.p !== 'done' && (
        <button type="button" className="egg-roar egg-roar--desk" onClick={() => stage.current?.roar()}>Mega Roar <kbd>R</kbd>{board.roars > 1 && ` ×${board.roars}`}</button>
      )}
      <DuoNotice duo={duo} />
      {live && !!board.raid && !boss && <p className={`egg-coming egg-coming--${board.raid < 0 ? 'left' : 'right'}`} role="status">{board.raid < 0 ? '◀ Here they come!' : 'Here they come! ▶'}</p>}
      {live && boss && board.boss === -1 && <p className="egg-big" role="status"><strong>{CALLS.askBoss}</strong><span>{bossName(board.nest)}</span></p>}
      {live && board.down && <p className="egg-big" role="status"><strong>So dizzy!</strong><span>Back at the nest in a moment…</span></p>}
      {counting && board && <p className="egg-big" role="status"><strong>{board.nest < 0 ? (board.wave ? 'Here come more!' : 'Watch that egg!') : board.z ? 'Boss time!' : 'Ready?'}</strong>{board.nest >= 0 && !board.z && <span>{NESTS[board.nest].says}</span>}</p>}
      {playing && board.p === 'done' && <p className="egg-big" role="status"><strong>{board.nest < 0 ? `${board.wave} waves!` : board.z === 2 ? 'Hooray!' : 'The baby needs a cuddle'}</strong></p>}
      {hint && <p className="egg-tip">{hint}{!touch && board && board.nest < 1 && <small><kbd>←</kbd><kbd>→</kbd> run <kbd>Space</kbd> jump <kbd>E</kbd> chomp</small>}</p>}

      {touch && playing && (live || board.p === 'count') && (
        <>
          <div className="egg-pad" role="group" aria-label="Run left or right" onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); steer(e); }} onPointerMove={(e) => { if (way) steer(e); }} onPointerUp={stop} onPointerCancel={stop} onContextMenu={(e) => e.preventDefault()}>
            <i className={way < 0 ? 'egg-pad--on' : undefined}>◀</i><i className={way > 0 ? 'egg-pad--on' : undefined}>▶</i>
          </div>
          <div className="egg-touch">
            {board.roars > 0 && <button type="button" className="egg-roar" onPointerDown={(e) => { e.preventDefault(); stage.current?.roar(); }}>Mega Roar</button>}
            <button type="button" className="egg-touch__chomp" onPointerDown={(e) => { e.preventDefault(); stage.current?.chomp(); }}>{board.carry ? 'Drop' : 'Chomp'}</button>
            <button type="button" className="egg-touch__jump" onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); controls.current?.hold(true); }}
              onPointerUp={() => controls.current?.hold(false)} onPointerCancel={() => controls.current?.hold(false)} onContextMenu={(e) => e.preventDefault()}>Jump</button>
          </div>
        </>
      )}

      {asking && (
        <DuoQuestion
          key={`${key}:${over}`} duo={duo} game="egg" activity={board?.z ? 'boss' : board?.nest === -1 ? 'watch' : 'nest'}
          title={board?.z ? CALLS.askBoss : board && board.nest < 0 && board.n > 1 ? CALLS.askWave : CALLS.ask}
          note={over ? 'One more! Both right wins a Mega Roar.' : 'Get it right for a bubble that keeps you safe!'}
          reward={over ? 'The baby loves it!' : 'Bubble!'} secondsLeft={friend === null || board?.p !== 'break' ? null : Math.max(0, LONG - board.secs)}
          onDone={(r) => {
            if (!r) duo.input('skip');
            setAsked({ key, n: over + 1 });
          }}
        />
      )}
      {pausing && !asking && <p className="egg-tip" role="status">{friend !== null && board?.p === 'break' && !board.theirsDone ? `${mate} is still thinking…` : CALLS.wait}</p>}

      {finish && card(finish, friend === null ? null : (
        <>
          {chooser
            ? ways.length > 1 && (
              <div className="egg-ways" role="radiogroup" aria-label="What next?">
                {ways.map((x, i) => <button key={x.nest} type="button" role="radio" aria-checked={x.nest === chosen?.nest} className={x.nest === chosen?.nest ? 'egg-pick egg-pick--on' : 'egg-pick'} onClick={() => setChoice(i)}>{x.label}</button>)}
              </div>
            )
            : theirs?.say && theirs.nest !== undefined && <p>Next: {nestName(theirs.nest)}</p>}
          <DuoAgain duo={duo} onLeave={leave} label="Play on!" />
        </>
      ))}
      {friend !== null && (
        <>
          <DuoCheers duo={duo} />
          <DuoWait duo={duo} pick={mine} title={board ? nestName(board.nest) : 'Egg Attack'} onLeave={leave}>
            <p>Look after the egg together! Chomp to shoo dinosaurs away, and jump when you see a mark.</p>
            {picker}
          </DuoWait>
        </>
      )}
    </div>
  );
}
export const starWords = (nest: number, happy: number): [string, string, string] => ['Save the nest', `Keep the baby at least ${happy} happy`, bonusWords(NESTS[nest])];
