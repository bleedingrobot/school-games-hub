/**
 * One battle on the screen (docs/SEABATTLE-PLAN.md), with a friend or a captain: the 3D seas (scene.ts), the buttons, the question
 * breaks and the end card. The rules (shared/seabattle/duo.ts) decide everything; this keeps only what I am aiming at.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BALLS, CAPTAINS, CREWS, PAINTS, POWERS, SEAS } from '../../../shared/seabattle/config';
import { randomFleet, seaBattle, type Boat, type SeaView, type Setup } from '../../../shared/seabattle/duo';
import type { DuoRules } from '../../../shared/duo/types';
import { DuoAgain, DuoCheers, DuoNotice, DuoWait } from '../../duo/DuoBits';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useBreakQuestions } from '../../duo/useBreakQuestions';
import type { DuoBackend } from '../../duo/backend';
import { useDuoMatch } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { Face } from './Face';
import type { Places } from './layout';
import { nearest, squareName, turnBoat } from './place';
import { SeaScene, type FleetLook } from './scene';
import { music, playCue, type Cue } from './sound';

const rules = seaBattle as DuoRules;
const QUESTIONS = 2;

export interface LookPick { paint: number; crew: number; ball: number }
export const fleetLook = (l: LookPick): FleetLook => ({
  paint: PAINTS[l.paint] ?? PAINTS[0], crew: (CREWS[l.crew] ?? CREWS[0]).emoji, ball: BALLS[l.ball] ?? BALLS[0],
});

export interface BattleEnd { won: 'me' | 'them' | 'draw'; volleys: number; sunk: number; left: number[]; streak: number }
export interface Rival { name: string; captain?: number; emoji?: string; look: FleetLook }

export function Battle({ backend, match, setup, rival, look, onEnd, onLeave, end, tips }: {
  backend: DuoBackend;
  match: number | null;
  /** What to play the computer at (null in a friend's match). */
  setup: Setup | null;
  /** The computer's captain; a friend's comes from the room. */
  rival: Rival | null;
  look: LookPick;
  /** Once for each battle, as it ends. */
  onEnd: (e: BattleEnd) => void;
  onLeave: () => void;
  /** The end card against the computer, once it is over. `again` plays the same battle again. */
  end?: (e: BattleEnd, again: () => void, ask: ReturnType<typeof useDuoMatch>) => React.ReactNode;
  /** A new pupil: say what to do in full. */
  tips?: boolean;
}) {
  const [view, setView] = useState<SeaView | null>(null);
  const [places, setPlaces] = useState<Places | null>(null);
  const [aims, setAims] = useState<number[]>([]);
  const [extra, setExtra] = useState(0);
  const [big, setBig] = useState(-1);
  /** What the next tap on their sea does. */
  const [tap, setTap] = useState<'aim' | 'big' | 'dolphin'>('aim');
  const [fired, setFired] = useState(false);
  const [boats, setBoats] = useState<Boat[] | null>(null);
  const [cursor, setCursor] = useState(-1);
  const [say, setSay] = useState('');
  const [no3d, setNo3d] = useState(false);
  const [over, setOver] = useState<BattleEnd | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const scene = useRef<SeaScene | null>(null);
  const newest = useRef<SeaView | null>(null);
  const { soundOn, setSoundOn } = useSound();
  const sound = useRef(soundOn);
  sound.current = soundOn;
  const cue = useCallback((c: Cue) => { if (sound.current) playCue(c); }, []);

  const solo = useMemo(() => (match !== null || !setup || !rival ? null : { rival: rival.name, me: 'You', setup }), [match, setup, rival]);
  const onView = useCallback((raw: unknown) => {
    const v = raw as SeaView;
    const old = newest.current;
    newest.current = v;
    setView(v);
    if (v.p === 'place' && (!old || old.p !== 'place')) {
      setBoats(v.me.b);
      setOver(null);
    }
    if (v.p === 'aim' && (old?.p !== 'aim' || old.v !== v.v)) {
      setAims([]);
      setExtra(0);
      setBig(-1);
      setTap('aim');
      setFired(v.me.ready);
    }
    scene.current?.setView(v);
  }, []);
  const duo = useDuoMatch({ backend, rules, match, solo, onView });
  const input = duo.input;
  // Against the computer there is nobody to wait for.
  const waiting = match === null && duo.info?.phase === 'wait';
  const ready = duo.ready;
  useEffect(() => { if (waiting) ready(look); }, [waiting, ready, look]);
  const them = duo.info?.seats[duo.info.seat === 0 ? 1 : 0];
  const theirName = rival?.name ?? them?.name ?? 'Your friend';
  const theirPick = JSON.stringify(them?.pick ?? null);
  const looks = useMemo(() => {
    const p = JSON.parse(theirPick) as LookPick | null;
    const mine = fleetLook(look);
    let theirs = rival?.look ?? fleetLook(p ?? { paint: 1, crew: 1, ball: 0 });
    // Two boats painted the same would be muddling.
    if (theirs.paint.hull === mine.paint.hull) theirs = { ...theirs, paint: PAINTS[mine.paint === PAINTS[1] ? 0 : 1] };
    return { me: mine, them: theirs };
  }, [look, rival, theirPick]);

  // ---- The 3D seas ----
  const events = useRef({ square: (_: number) => {}, drop: (_i: number, _r: number, _c: number) => {}, turn: (_i: number, _c: number) => {} });
  const firstLooks = useRef(looks);
  useEffect(() => {
    if (!canvas.current || !box.current) return;
    let s: SeaScene;
    try {
      s = new SeaScene(canvas.current, firstLooks.current, {
        onSquare: (c) => events.current.square(c), onDrop: (i, r, c) => events.current.drop(i, r, c), onTurn: (i, c) => events.current.turn(i, c),
        onEffect: (what) => cue(what), onPlaces: setPlaces,
      });
    } catch {
      setNo3d(true);
      return;
    }
    scene.current = s;
    if (new URLSearchParams(location.search).has('debug')) (window as unknown as { __sea: SeaScene }).__sea = s;
    const el = box.current;
    const size = () => s.resize(el.clientWidth, el.clientHeight);
    const watch = new ResizeObserver(size);
    watch.observe(el);
    size();
    if (newest.current) s.setView(newest.current);
    return () => {
      watch.disconnect();
      s.dispose();
      scene.current = null;
    };
  }, [cue]);
  useEffect(() => scene.current?.setLooks(looks), [looks]);

  const playing = duo.info?.phase === 'play';
  const placing = playing && view?.p === 'place' && !view.me.ready;
  const aiming = playing && view?.p === 'aim' && !fired && !view.me.ready;
  useEffect(() => scene.current?.allow(!!placing, !!aiming), [placing, aiming]);
  useEffect(() => { if (placing && boats) scene.current?.setMyBoats(boats); }, [placing, boats]);
  useEffect(() => scene.current?.setAims(view?.p === 'aim' ? aims : [], big, aiming ? cursor : -1), [aims, big, cursor, aiming, view?.p]);

  // ---- Hiding my boats ----
  const sendBoats = useCallback((b: Boat[], go: boolean) => input({ f: b.map((x) => [x.at, x.down]), ...(go ? { go: 1 } : {}) }), [input]);
  const moveBoats = (next: Boat[] | null) => {
    if (!next) {
      cue('no');
      setSay('It doesn’t fit there.');
      if (boats) scene.current?.setMyBoats(boats);
      return;
    }
    cue('place');
    setBoats(next);
    sendBoats(next, false);
  };
  events.current.drop = (i, r, c) => {
    if (!boats || !view) return;
    const next = nearest(boats, i, r, c, boats[i].down, view.size, view.me.m, 2);
    moveBoats(next);
  };
  events.current.turn = (i, c) => { if (boats && view) moveBoats(turnBoat(boats, i, c, view.size, view.me.m)); };

  // ---- Aiming ----
  const pearls = view ? view.me.pearls - extra * POWERS.ball.cost - (big >= 0 || tap === 'big' ? POWERS.big.cost : 0) : 0;
  const balls = (view?.balls ?? 0) + extra;
  const volley = view?.v ?? 0;
  const sendAims = useCallback((a: number[], x: number, b: number, go = false) => input({ v: volley, a, x, b, ...(go ? { go: 1 } : {}) }), [input, volley]);
  const aimAt = (cell: number) => {
    if (!view || !aiming) return;
    const what = view.them.m[cell];
    setCursor(-1);
    if (tap === 'dolphin') {
      setTap('aim');
      input({ v: volley, d: cell });
      return;
    }
    if (what !== '.' && what !== 'd' && what !== 'w') {
      cue('no');
      setSay(what === 'r' ? 'No boat can hide there.' : 'You’ve tried that square.');
      return;
    }
    cue('aim');
    let next: number[];
    let nextBig = big;
    if (aims.includes(cell) && tap !== 'big') {
      next = aims.filter((c) => c !== cell);
      if (cell === big) nextBig = -1;
    } else {
      const others = aims.filter((c) => c !== cell);
      next = [...(others.length >= balls ? others.slice(0, balls - 1) : others), cell];
      if (tap === 'big') nextBig = cell;
      if (!next.includes(nextBig)) nextBig = -1;
    }
    setAims(next);
    setBig(nextBig);
    setTap('aim');
    setSay(`${squareName(cell, view.size)}. ${next.length} of ${balls} aimed.`);
    sendAims(next, extra, nextBig);
  };
  events.current.square = aimAt;
  const fire = () => {
    if (!aiming || aims.length < 1) return;
    setFired(true);
    setTap('aim');
    sendAims(aims, extra, big, true);
  };
  // A throw lost on bad wifi is sent again until the room has it.
  useEffect(() => {
    if (!fired || !playing || view?.p !== 'aim' || view.me.ready) return;
    const t = setInterval(() => sendAims(aims, extra, big, true), 1500);
    return () => clearInterval(t);
  }, [fired, playing, view?.p, view?.me.ready, aims, extra, big, sendAims]);

  // ---- Keys: arrows, Enter to aim, space to throw ----
  const keys = useRef((_: KeyboardEvent) => {});
  keys.current = (e) => {
    if (!view || !aiming || (e.target instanceof HTMLElement && e.target.closest('button, input, [role="dialog"]') && e.key !== 'ArrowUp' && !e.key.startsWith('Arrow'))) return;
    const n = view.size;
    const at = cursor < 0 ? Math.floor((n * n) / 2) : cursor;
    const step = { ArrowLeft: at % n ? -1 : 0, ArrowRight: at % n < n - 1 ? 1 : 0, ArrowUp: at >= n ? -n : 0, ArrowDown: at < n * (n - 1) ? n : 0 }[e.key];
    if (step !== undefined) {
      const to = cursor < 0 ? at : at + step;
      setCursor(to);
      setSay(squareName(to, n));
    } else if (e.key === 'Enter' && cursor >= 0) {
      aimAt(cursor);
      setCursor(cursor);
    } else if (e.key === ' ') fire();
    else return;
    e.preventDefault();
  };
  useEffect(() => {
    const down = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, []);

  // ---- The question break ----
  const breakKey = `${duo.info?.n}:${view?.v}`;
  const { asking, n: mine, next: nextQuestion } = useBreakQuestions(playing && view?.p === 'break', breakKey, view?.q?.mine ?? 0, QUESTIONS);
  const warm = duo.warm;
  useEffect(() => { if (view?.p === 'place' || view?.p === 'fire') warm(); }, [view?.p, warm]);

  // ---- The end ----
  const ended = useRef('');
  const told = useRef(onEnd);
  told.current = onEnd;
  useEffect(() => {
    if (!duo.end || view?.p !== 'over' || !view.won || !duo.info) return;
    const key = `${match}:${duo.end.n}:${JSON.stringify(setup)}`;
    if (ended.current === key) return;
    ended.current = key;
    const e: BattleEnd = {
      won: view.won, volleys: view.v, sunk: view.them.b.length - view.them.left.length, streak: duo.end.best?.[duo.info.seat].streak ?? 0,
      left: view.me.b.filter((b) => Array.from({ length: b.len }, (_, i) => b.at + i * (b.down ? view.size : 1)).some((c) => view.me.m[c] !== 'x')).map((b) => b.len),
    };
    cue(e.won === 'them' ? 'lose' : 'win');
    setOver(e);
    told.current(e);
  }, [duo.end, view, duo.info, match, setup, cue]);

  const leave = () => {
    duo.leave();
    onLeave();
  };

  const status = !view || !playing ? '' : placing ? 'Hide your boats! Drag to move, tap to turn.'
    : view.p === 'place' ? `${theirName} is still hiding boats…`
      : view.p === 'aim' ? (fired || view.me.ready ? (duo.friends ? `${theirName} is still aiming…` : 'Ready…')
        : tap === 'dolphin' ? 'Where should the dolphin look? Tap the middle square.'
          : tap === 'big' ? 'Tap a square for your big splash.'
            : aims.length < balls ? (view.me.inked && !aims.length ? `Inked! One ball fewer. Tap ${balls} squares on ${theirName}’s sea.`
              : [...view.them.m].includes('d') && !aims.length ? 'The dolphin found a boat! Aim there.'
                : aims.length ? `Tap ${balls - aims.length} more.` : `Tap ${balls} squares on ${theirName}’s sea.`)
              : 'All aimed. Throw!')
        : view.p === 'fire' ? (places && places.me.w * places.me.h > places.them.w * places.them.h ? `Look out! ${theirName} is throwing.` : 'Your throw!')
          : view.p === 'break' && !asking ? `${theirName} is still answering…` : '';

  const power = (id: 'ball' | 'dolphin' | 'big' | 'bubble', emoji: string, name: string, about: string, on: boolean, can: boolean, use: () => void) => (
    <button type="button" className={`seab-power${on ? ' seab-power--on' : ''}`} disabled={!aiming || (!can && !on)} aria-pressed={on} title={about} aria-label={`${name}, ${POWERS[id].cost} ${POWERS[id].cost === 1 ? 'pearl' : 'pearls'}. ${about}`} onClick={use}>
      <span aria-hidden="true">{emoji}</span><b>{name}</b><i aria-hidden="true">{'●'.repeat(POWERS[id].cost)}</i>
    </button>
  );
  const at = (b: { x: number; y: number; w: number; h: number }): React.CSSProperties => ({ left: b.x, top: b.y, width: b.w, height: b.h });
  const fleet = (left: readonly number[], all: number, label: string) => (
    <span className="seab-fleet" role="img" aria-label={`${label}: ${left.length} of ${all} boats afloat`}>
      {[...left].sort((a, b) => b - a).map((n, i) => <i key={i} style={{ width: n * 7 + 3 }} />)}
      {Array.from({ length: all - left.length }, (_, i) => <i key={`x${i}`} className="seab-fleet__sunk" />)}
    </span>
  );
  const myLeft = view ? view.me.b.filter((b) => Array.from({ length: b.len }, (_, i) => b.at + i * (b.down ? view.size : 1)).some((c) => view.me.m[c] !== 'x')).map((b) => b.len) : [];
  const theirAll = view ? view.them.left.length + (view.p === 'over' ? view.them.b.length - view.them.left.length : view.them.b.length) : 0;
  // While a volley flies, the lists of boats wait for it to land.
  const flying = view?.p === 'fire';

  const mood = !soundOn ? null : asking ? 'quiet' : 'on';
  useEffect(() => {
    const set = () => music(mood !== null && !document.hidden, mood === 'quiet');
    set();
    document.addEventListener('visibilitychange', set);
    return () => document.removeEventListener('visibilitychange', set);
  }, [mood]);
  useEffect(() => () => music(false), []);

  return (
    <div className="seab-battle" ref={box}>
      <canvas ref={canvas} className="seab-canvas" aria-label={view ? `${SEAS[view.sea].name}. ${status}` : 'Sea Battle'} />
      {no3d && <p className="seab-no3d" role="alert">This device can’t draw the sea. Try another one, or close some tabs and open the game again.</p>}
      <header className={`seab-top${duo.friends ? ' seab-top--friends' : ''}`}>
        <button type="button" className="seab-chip" onClick={leave}>← Leave</button>
        <strong className="seab-top__title">{view ? SEAS[view.sea].name : 'Sea Battle'}{volley > 0 && <span> · throw {volley}</span>}</strong>
        {view?.s !== null && view?.s !== undefined && playing && <span className={`seab-chip seab-clock${view.s <= 5 ? ' seab-clock--soon' : ''}`} aria-label={`${view.s} seconds left`}>⏱ {view.s}</span>}
        <button type="button" className="seab-chip" aria-pressed={soundOn} aria-label="Sound" onClick={() => setSoundOn(!soundOn)}>{soundOn ? '🔊' : '🔇'}</button>
      </header>
      {view && places && view.p !== 'place' && places.them.w > 0 && (
        <div className="seab-tag" style={at(places.them)}><span><Face captain={rival?.captain} emoji={rival?.emoji ?? looks.them.crew} size={34} /><b>{theirName}</b>{!flying && fleet(view.them.left, theirAll, theirName)}{view.them.bubble && <em aria-label="has a bubble">🫧</em>}</span></div>
      )}
      {view && places && view.p !== 'place' && (
        <div className="seab-tag seab-tag--me" style={at(places.me)}><span><b>You</b>{!flying && fleet(myLeft, view.me.b.length, 'You')}{view.me.bubble && <em aria-label="you have a bubble">🫧</em>}</span></div>
      )}
      {places && view && playing && (
        <section className={`seab-panel${places.wide ? ' seab-panel--side' : ''}${view.p === 'place' ? ' seab-panel--place' : ''}`} style={at(places.panel)}>
          {view.p === 'place' && places.wide && (
            <div className="seab-meet">
              <Face captain={rival?.captain} emoji={rival?.emoji ?? looks.them.crew} size={96} />
              <b>{theirName}</b>
              {rival?.captain !== undefined && <p>“{CAPTAINS[rival.captain].hello}”</p>}
              <p>{SEAS[view.sea].about}</p>
            </div>
          )}
          <p className="seab-status" role="status">{status}</p>
          {placing && boats && (
            <>
              {tips && <p className="seab-tip">Spread your boats out, so one lucky hit doesn’t find two.</p>}
              <div className="seab-row">
                <button type="button" className="seab-btn" onClick={() => moveBoats(randomFleet(boats.map((b) => b.len), view.size, view.me.m, Math.random))}>🔀 Mix up</button>
                <button type="button" className="seab-btn seab-btn--main" onClick={() => { cue('aim'); sendBoats(boats, true); }}>Ready!</button>
              </div>
            </>
          )}
          {view.p === 'aim' && (
            <>
              <div className="seab-powers">
                <span className="seab-pearls" aria-label={`${pearls} pearls`}><span aria-hidden="true">⚪</span>{pearls}</span>
                {power('ball', '➕', 'Ball', 'Throw one more ball.', extra > 0, pearls >= POWERS.ball.cost && extra < POWERS.ball.most, () => { const x = pearls >= POWERS.ball.cost && extra < POWERS.ball.most ? extra + 1 : 0; const a = aims.slice(0, view.balls + x); const b = a.includes(big) ? big : -1; setExtra(x); setAims(a); setBig(b); sendAims(a, x, b); cue('aim'); })}
                {power('dolphin', '🐬', 'Dolphin', 'Looks at 9 squares for a boat.', tap === 'dolphin', pearls >= POWERS.dolphin.cost, () => setTap(tap === 'dolphin' ? 'aim' : 'dolphin'))}
                {power('big', '💦', 'Big splash', 'Soaks the squares beside it too.', tap === 'big' || big >= 0, pearls >= POWERS.big.cost, () => { if (big >= 0) { setBig(-1); setTap('aim'); sendAims(aims, extra, -1); } else setTap(tap === 'big' ? 'aim' : 'big'); })}
                {power('bubble', '🫧', 'Bubble', 'The next hit on you bounces off.', view.me.bubble, pearls >= POWERS.bubble.cost && !view.me.bubble, () => { if (!view.me.bubble) { cue('bubble'); input({ v: volley, u: 1 }); } })}
              </div>
              <button type="button" className={`seab-btn seab-btn--main seab-throw${aiming && aims.length >= balls ? ' seab-throw--go' : ''}`} disabled={!aiming || !aims.length} onClick={fire}>
                <span className="seab-balls" aria-hidden="true">{Array.from({ length: balls }, (_, i) => <i key={i} className={i < aims.length ? 'on' : undefined} />)}</span>Throw!
              </button>
            </>
          )}
        </section>
      )}
      <p className="seab-sr" role="status">{say}</p>
      <DuoNotice duo={duo} />
      {asking && (
        <DuoQuestion
          key={`${breakKey}:${mine}`} duo={duo} game="seabattle" activity="pearls" title="Win pearls!"
          note={`Question ${mine + 1} of ${QUESTIONS}`} reward={mine === 0 ? '2 pearls!' : 'Pearls!'}
          onDone={(r) => { if (!r) input({ skip: 1 }); nextQuestion(); }}
        />
      )}
      {duo.friends && <DuoCheers duo={duo} />}
      {over && view?.p === 'over' && (
        <div className="seab-over">
          {duo.friends ? (
            <section className="seab-card" role="dialog" aria-labelledby="seab-over">
              <h2 id="seab-over">{over.won === 'me' ? '🎉 You win!' : over.won === 'draw' ? '🤝 A draw!' : `${theirName} wins!`}</h2>
              <p>{over.won === 'draw' ? 'Both fleets sank in the same throw.' : `You sank ${over.sunk} ${over.sunk === 1 ? 'boat' : 'boats'} in ${over.volleys} throws.`}</p>
              <DuoAgain duo={duo} onLeave={leave} />
            </section>
          ) : end?.(over, duo.again, duo)}
        </div>
      )}
      {duo.friends && <DuoWait duo={duo} pick={look} title="Sea Battle" onLeave={leave} />}
    </div>
  );
}
