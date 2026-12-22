/**
 * One match of Maze Duel (docs/MAZEDUEL-PLAN.md): the maze, the controls and the question break, for a friend's match or one
 * against the computer. The rules run in the shared match room (src/duo/useDuoMatch.ts); this draws them.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { BREAK } from '../../../shared/duo/break';
import type { DuoRules, Seat } from '../../../shared/duo/types';
import { ITEMS, WORLDS, type ItemKind, type Setup } from '../../../shared/mazeduel/config';
import rules, { digAt, doorNear, type Happening, type MazeView } from '../../../shared/mazeduel/duo';
import type { Dir } from '../../../shared/mazeduel/maze';
import type { DuoBackend } from '../../duo/backend';
import { DuoAgain, DuoCheers, DuoNotice, DuoWait } from '../../duo/DuoBits';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useBreakQuestions } from '../../duo/useBreakQuestions';
import { useDuoMatch } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { Board, MINE, THEIRS, groundOf } from './board';
import { Critter } from './Critter';
import { OwnRunner } from './predict';
import { cue, type Cue } from './sound';
import { SAY_GATE, SAY_LOSE, SAY_WIN, worldHello } from './words';

export interface Against {
  name: string;
  look: string;
  setup: Partial<Setup>;
}

const KEYS: Record<string, Dir> = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3, W: 0, D: 1, S: 2, A: 3 };
const ARROWS: [Dir, string, string][] = [[0, 'Up', 'M12 5 L20 17 H4 Z'], [3, 'Left', 'M5 12 L17 4 V20 Z'], [1, 'Right', 'M19 12 L7 4 V20 Z'], [2, 'Down', 'M12 19 L4 7 H20 Z']];
const POPS: Partial<Record<Happening, string>> = {
  key: 'Key!', gate: 'To the gate!', gem: 'Diamond!', stuck: 'Sticky!', saved: 'Pop! Safe!', dizzy: 'Dizzy!', door: 'Shut!', zoom: 'Zoom!', dig: 'Dig!', shield: 'Bubble!', owl: 'Hoot!', jam: 'Splat!', no: 'Not here',
};
const RULES = rules as DuoRules;

/** The parts of a view the words and buttons need, so React redraws only when one changes. */
interface Hud {
  ph: MazeView['ph'];
  n: number;
  won: string;
  secs: number;
  keys: [number, number];
  gems: string;
  bag: string;
  answered: [number, number];
  right: number;
  lever: number;
  mazes: number;
}
const count = (k: number) => (k & 1) + ((k >> 1) & 1) + ((k >> 2) & 1);

/** A real question box or card is open over the game (a hidden one, like the phone card, doesn't count). */
const covered = () => [...document.querySelectorAll('[role="dialog"]')].some((d) => d.getClientRects().length > 0);

export function MazeMatch({ backend, friend, against, look, world, help = 0, say, onDone, onCounted, onLeave, children }: {
  backend: DuoBackend;
  friend: number | null;
  against: Against | null;
  look: string;
  world: number;
  /** Seconds of standing still before dots show a way (0: never). */
  help?: number;
  say: (line: string) => void;
  /** A match is over: its last view. */
  onDone: (view: MazeView, me: Seat) => void;
  onCounted: () => void;
  onLeave: () => void;
  /** The end card against the computer; `again` starts another match. */
  children: (view: MazeView, me: Seat, again: () => void) => ReactNode;
}) {
  const [hud, setHud] = useState<Hud | null>(null);
  const [final, setFinal] = useState<MazeView | null>(null);
  const { soundOn, setSoundOn } = useSound();
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef<{ v: MazeView; at: number } | null>(null);
  const heard = useRef(0);
  const board = useRef<Board | null>(null);
  const info = useRef<{ me: Seat; looks: [string, string] }>({ me: 0, looks: [look, 'panda'] });
  const live = useRef({ soundOn, say, onDone });
  live.current = { soundOn, say, onDone };
  const sender = useRef<(m: unknown) => void>(() => undefined);
  const lag = useRef<() => number>(() => 0);
  const own = useRef<OwnRunner | null>(null);
  own.current ??= new OwnRunner((d, at) => sender.current(at === undefined ? { d } : { d, at }), () => lag.current());

  const onView = useCallback((raw: unknown) => {
    const v = raw as MazeView;
    const now = performance.now();
    const before = view.current?.v;
    const { me } = info.current;
    const run = own.current as OwnRunner;
    if (!before || before.seed !== v.seed || (v.ph !== 'run' && before.ph !== v.ph) || v.n !== before.n) {
      run.begin(v.r[me].a);
    }
    run.check(v.r[me], v.ph, now);
    view.current = { v, at: now };
    const play = (c: Cue, loud = 0.16) => live.current.soundOn && cue(c, loud);
    const size = WORLDS[v.world].size;
    if (!before || v.said.every((e) => e.k < heard.current)) heard.current = v.said.at(-1)?.k ?? 0;
    for (const e of v.said) {
      if (e.k <= heard.current) continue;
      heard.current = e.k;
      const mine = e.s === me;
      const hidden = !mine && WORLDS[v.world].dark;
      const words = e.w === 'item' && mine ? `${ITEMS[v.bag[v.bag.length - 1]]?.name ?? 'Got it'}!` : POPS[e.w];
      if (words && (mine || (e.w !== 'no' && e.w !== 'key' && !hidden))) board.current?.pop(e.at, size, words, mine ? '#0b63d6' : '#c24e00');
      if (mine || e.w === 'door') play(e.w);
      else if (e.w === 'stuck' || e.w === 'gate') play(e.w, 0.08);
      if (mine && e.w === 'gate') live.current.say(SAY_GATE);
    }
    if (before && before.ph !== v.ph) {
      if (v.ph === 'look') live.current.say(worldHello(v.world));
      if (v.ph === 'run') play('go');
      if (v.ph === 'done') play(v.mazes.at(-1)?.winner === me ? 'win' : 'lose');
      if (v.ph === 'end') {
        setFinal(v);
        live.current.say(v.won[me] >= v.won[me === 0 ? 1 : 0] ? SAY_WIN : SAY_LOSE);
        live.current.onDone(v, me);
      } else setFinal(null);
    }
    if (v.ph === 'look' && before && before.left > 1000 && Math.ceil(before.left / 1000) !== Math.ceil(v.left / 1000)) play('count', 0.08);
    const next: Hud = {
      ph: v.ph, n: v.n, won: v.won.join('-'), secs: Math.ceil(v.left / 1000), keys: [count(v.r[0].k), count(v.r[1].k)], gems: v.gems.join(), bag: v.bag.join(),
      answered: v.quiz ? [...v.quiz.answered] : [0, 0], right: v.quiz?.right ?? 0,
      lever: v.ph === 'run' ? doorNear(groundOf(v).maze, v.r[me].a) : -1, mazes: v.mazes.length,
    };
    setHud((h) => (h && JSON.stringify(h) === JSON.stringify(next) ? h : next));
  }, []);

  const duo = useDuoMatch({ backend, rules: RULES, match: friend, solo: against ? { rival: against.name, me: 'You', setup: against.setup } : null, onView, onCounted });
  sender.current = duo.input;
  lag.current = duo.lag;
  const me: Seat = duo.info?.seat ?? 0;
  const them: Seat = me === 0 ? 1 : 0;
  const picks = duo.info?.seats.map((s) => s.pick);
  const theirLook = against?.look ?? (typeof picks?.[them] === 'string' ? (picks[them] as string) : 'panda');
  info.current = { me, looks: me === 0 ? [look, theirLook] : [theirLook, look] };
  const name = duo.info?.seats[them].name ?? against?.name ?? 'Friend';
  const playing = duo.info?.phase === 'play';

  // The picture.
  useEffect(() => {
    if (!canvas.current) return;
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const b = new Board(canvas.current, calm);
    b.helpAfter = help;
    board.current = b;
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const s = view.current;
      if (!s) return;
      const run = own.current as OwnRunner;
      const g = groundOf(s.v);
      if (s.v.ph === 'run') run.frame(g, dt * 1000, now, g.maze.keys[info.current.me]);
      b.draw({ view: s.v, at: s.at, me: info.current.me, looks: info.current.looks, own: run }, now, dt);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [help]);

  const turn = useCallback((d: Dir) => {
    const s = view.current;
    if (!s || s.v.ph !== 'run' || covered()) return;
    own.current?.press(groundOf(s.v), d, performance.now());
  }, []);
  const use = useCallback((kind: ItemKind | undefined) => {
    const s = view.current;
    if (!kind || !s || s.v.ph !== 'run') return;
    // Dig where the pupil's own picture has them.
    if (kind === 'dig' && own.current && !digAt(groundOf(s.v), own.current.r)) {
      board.current?.pop(own.current.r.at, WORLDS[s.v.world].size, 'No wall to dig here', '#0b63d6');
      return;
    }
    sender.current({ use: kind });
  }, []);
  const pull = useCallback(() => sender.current({ pull: 1 }), []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || covered()) return;
      const bag = view.current?.v.bag ?? [];
      if (e.key in KEYS) turn(KEYS[e.key]);
      else if (e.key === ' ') use(bag[0]);
      else if (['1', '2', '3'].includes(e.key)) use(bag[Number(e.key) - 1]);
      else if (e.key === 'e' || e.key === 'E') pull();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, [turn, use, pull]);

  // Swipes: each new way the finger goes is a turn, without lifting it.
  const finger = useRef<{ id: number; x: number; y: number } | null>(null);
  const swipe = {
    onPointerDown: (e: React.PointerEvent) => {
      finger.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
      e.currentTarget.setPointerCapture?.(e.pointerId);
    },
    onPointerMove: (e: React.PointerEvent) => {
      const f = finger.current;
      if (!f || f.id !== e.pointerId) return;
      const [dx, dy] = [e.clientX - f.x, e.clientY - f.y];
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return;
      turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0);
      [f.x, f.y] = [e.clientX, e.clientY];
    },
    onPointerUp: () => (finger.current = null),
    onPointerCancel: () => (finger.current = null),
  };

  // The next questions are fetched while this maze is run.
  const { warm } = duo;
  const phase = hud?.ph;
  useEffect(() => {
    if (phase === 'run' || !phase) warm();
  }, [phase, warm]);

  const bagKey = `${duo.info?.n}:${hud?.n}`;
  const { asking, n: answered, next: nextQuestion } = useBreakQuestions(playing && phase === 'quiz', bagKey, hud?.answered[me] ?? 0, BREAK.each);
  const w = WORLDS[world];
  const bag = (hud?.bag ? hud.bag.split(',') : []) as ItemKind[];
  const last = view.current?.v.mazes.at(-1);
  const won = hud ? hud.won.split('-').map(Number) : [0, 0];
  const need = view.current?.v.need ?? 2;
  const again = () => {
    setFinal(null);
    duo.again();
  };
  const leave = () => {
    duo.leave();
    onLeave();
  };
  const gems = hud?.gems.split(',')[me] === 'true';

  const who = (seat: Seat) => {
    const mine = seat === me;
    return (
      <div className={`mzd-who ${mine ? 'mzd-who--me' : 'mzd-who--them'}`}>
        <Critter look={mine ? look : theirLook} size={52} ring={mine ? MINE : THEIRS} />
        <div>
          <strong>{mine ? 'You' : name}</strong>
          <span className="mzd-keys" role="img" aria-label={`${hud?.keys[seat] ?? 0} of 3 keys`}>{[0, 1, 2].map((i) => <i key={i} className={i < (hud?.keys[seat] ?? 0) ? 'mzd-on' : ''}>🗝️</i>)}{mine && <i className={gems ? 'mzd-on' : ''}>💎</i>}</span>
          {need > 1 && <span className="mzd-pips" role="img" aria-label={`${won[seat]} mazes won`}>{Array.from({ length: need }, (_, i) => <i key={i} className={i < won[seat] ? 'mzd-on' : ''} />)}</span>}
        </div>
      </div>
    );
  };

  return (
    <div className={`mzd-match mzd-world--${w.id}`}>
      <div className="mzd-side mzd-side--me">
        <div className="mzd-tools">
          <button type="button" className="mzd-btn mzd-btn--small" onClick={leave}>Leave</button>
          <button type="button" className="mzd-btn mzd-btn--small" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)} aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}>{soundOn ? '🔊' : '🔇'}</button>
        </div>
        {who(me)}
      </div>
      <div className="mzd-side mzd-side--them">
        <p className="mzd-clock" aria-label="Time left">{phase === 'run' ? `${hud?.secs ?? ''}` : need > 1 ? `Maze ${hud?.n ?? 1}` : w.emoji}</p>
        {who(them)}
      </div>
      <canvas ref={canvas} className="mzd-board" {...swipe} data-testid="board" data-phase={phase} aria-label={`The maze: ${w.name}`} role="img" />
      <div className="mzd-pad" role="group" aria-label="Run">
        {ARROWS.map(([d, label, path]) => (
          <button key={d} type="button" className={`mzd-arrow mzd-arrow--${label.toLowerCase()}`} aria-label={label} onPointerDown={(e) => { e.preventDefault(); turn(d); }}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={path} fill="currentColor" /></svg>
          </button>
        ))}
      </div>
      <div className="mzd-bag" role="group" aria-label="Your bag">
        {[0, 1, 2].map((i) => {
          const kind = bag[i];
          return (
            <button key={i} type="button" className={kind ? 'mzd-item' : 'mzd-item mzd-item--none'} disabled={!kind || phase !== 'run'} onPointerDown={(e) => { e.preventDefault(); use(kind); }} aria-label={kind ? `${ITEMS[kind].name}: ${ITEMS[kind].does}` : 'Empty'}>
              <span aria-hidden="true">{kind ? ITEMS[kind].emoji : ''}</span><b>{kind ? ITEMS[kind].name : ''}</b>
            </button>
          );
        })}
        {w.doors > 0 && (
          <button type="button" className="mzd-item mzd-item--lever" disabled={(hud?.lever ?? -1) < 0} onPointerDown={(e) => { e.preventDefault(); pull(); }} aria-label="Pull the lever to shut its door">
            <span aria-hidden="true">🕹️</span><b>Lever</b>
          </button>
        )}
      </div>

      <DuoNotice duo={duo} />
      {playing && phase === 'look' && <p className="mzd-banner" role="status"><b>{hud?.secs}</b> Plan your way!</p>}
      {playing && phase === 'done' && last && (
        <div className="mzd-banner mzd-banner--big" role="status">
          <b>{last.winner === me ? 'You won this maze!' : last.winner === null ? 'A tie!' : `${name} won this maze`}</b>
          {last.winner !== null && <span>{(last.ms / 1000).toFixed(1)} seconds</span>}
        </div>
      )}
      {asking && (
        <DuoQuestion
          key={`${bagKey}:${answered}`} duo={duo} game="mazeduel" activity="bag"
          title={`Fill your bag! ${answered + 1} of ${BREAK.each}`} note={answered === 0 ? 'Right answers give you things to use in the maze.' : 'Get this one too for more!'} reward="Into your bag!"
          onDone={() => nextQuestion()}
        />
      )}
      {playing && phase === 'quiz' && !asking && <p className="mzd-banner" role="status">{against ? 'Packing your bag…' : `${name} is on their last question…`}</p>}
      <DuoCheers duo={duo} />
      <DuoWait duo={duo} pick={look} title={`Maze Duel: ${w.name}`} onLeave={leave}>
        <p><span aria-hidden="true">{w.emoji}</span> {w.about}</p>
        <div className="mzd-meet"><Critter look={look} size={96} ring={MINE} /><b>v</b><Critter look={theirLook} size={96} ring={THEIRS} /></div>
      </DuoWait>
      {friend !== null && final && duo.info?.phase === 'over' && (
        <div className="mzd-cover">
          <section className="mzd-card" role="dialog" aria-modal="true" aria-labelledby="mzd-end">
            <h2 id="mzd-end" data-testid="result">{final.won[me] > final.won[them] ? 'You win the match!' : final.won[me] === final.won[them] ? 'It’s a draw!' : `${name} wins this one!`}</h2>
            <p className="mzd-score">{final.won[me]} – {final.won[them]}</p>
            <p>{final.tally[me].jams > 0 ? `Your jam got ${name} ${final.tally[me].jams === 1 ? 'once' : `${final.tally[me].jams} times`}!` : final.tally[me].gems > 0 ? 'You found a diamond on the way!' : 'A new maze is ready for a rematch.'}</p>
            <DuoAgain duo={duo} onLeave={leave} label="Rematch!" />
          </section>
        </div>
      )}
      {against && final && duo.info?.phase === 'over' && children(final, me, again)}
      {against && duo.info?.phase === 'wait' && <Start go={() => duo.ready(look)} />}
    </div>
  );
}

/** Against the computer there is nobody to wait for. */
function Start({ go }: { go: () => void }) {
  const first = useRef(go);
  useEffect(() => first.current(), []);
  return null;
}
