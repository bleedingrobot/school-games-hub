/**
 * One battle on the screen (docs/RUMBLE-PLAN.md), with a friend or a rival: the board, my hand, the question while the other
 * side plays, and the end card. The rules (shared/rumble/duo.ts) decide everything; stage.ts acts it out.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CARDS, CREWS, K, KEYWORDS, keysOf, type CrewId } from '../../../shared/rumble/cards';
import { CELLS, COLS, LANDS, POWER_COST } from '../../../shared/rumble/config';
import rules, { aimsOf, movesOf, NEAR, spotsFor, targetsOf, unpack, type Pick, type RumbleView, type Setup, type Table, type Unit } from '../../../shared/rumble/duo';
import type { DuoRules } from '../../../shared/duo/types';
import { DuoCoach, useCoach } from '../../duo/DuoCoach';
import { DuoAgain, DuoCheers, DuoNotice, DuoWait } from '../../duo/DuoBits';
import { DuoQuestion } from '../../duo/DuoQuestion';
import type { DuoBackend } from '../../duo/backend';
import { useDuoMatch } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { CardFace, cardSaid, Face, landPicture, Picture, Words } from './Cards';
import { coach } from './coach';
import { hint, todo } from './hint';
import { VOICE_FOLDER } from './words';
import { music, playCue, type Cue } from './sound';
import { nameOf, Stage, type Scene } from './stage';

const duoRules = rules as DuoRules;
const TREAT: Record<string, { emoji: string; name: string }> = { s: { emoji: '💎', name: 'spark stone' }, b: { emoji: '🫐', name: 'berries' }, o: { emoji: '🫧', name: 'bubble pool' }, x: { emoji: '🪵', name: 'stump' } };
const squareName = (at: number) => `${'ABCDE'[Math.floor(at / COLS)]}${(at % COLS) + 1}`;

export interface MatchEnd { won: boolean; hearts: number; turns: number; bonk: number }
export interface Foe { name: string; card: number; boss?: boolean; hello?: string }

/** What is picked: a unit, a card (then, for some, where it lands), or the champion's power. */
type Picked = { unit: number } | { card: number; at?: number } | { power: true } | null;

export function Match({ backend, match, setup, foe, pick, onEnd, onLeave, end, tips, guided }: {
  backend: DuoBackend;
  match: number | null;
  /** What to play the computer at (null in a friend's match). */
  setup: Setup | null;
  foe: Foe | null;
  pick: Pick;
  /** Once for each battle, as it ends. */
  onEnd: (e: MatchEnd) => void;
  onLeave: () => void;
  /** The end card against the computer. `again` plays the same battle again. */
  end?: (e: MatchEnd, again: () => void, duo: ReturnType<typeof useDuoMatch>) => React.ReactNode;
  /** A new pupil: point at what to tap. */
  tips?: boolean;
  /** The first battle, with the coach. */
  guided?: boolean;
}) {
  const [view, setView] = useState<RumbleView | null>(null);
  const [scene, setScene] = useState<Scene | null>(null);
  const [picked, setPicked] = useState<Picked>(null);
  /** A unit or card being looked at (a foe, or something that can't be used now). */
  const [peek, setPeek] = useState<{ unit?: number; card?: number; power?: true } | null>(null);
  const [say, setSay] = useState('');
  const [ask, setAsk] = useState<number | null>(null);
  const [over, setOver] = useState<MatchEnd | null>(null);
  const [drag, setDrag] = useState<{ card: number; x: number; y: number } | null>(null);
  const [swapping, setSwapping] = useState(false);
  const board = useRef<HTMLDivElement>(null);
  const { soundOn, setSoundOn } = useSound();
  const sound = useRef(soundOn);
  sound.current = soundOn;
  const cue = useCallback((c: Cue) => { if (sound.current) playCue(c); }, []);

  const stage = useRef<Stage | null>(null);
  const waitingView = useRef<RumbleView | null>(null);
  useEffect(() => {
    const s = new Stage(setScene, cue, matchMedia('(prefers-reduced-motion: reduce)').matches);
    stage.current = s;
    if (waitingView.current) s.put(waitingView.current);
    return () => { s.close(); stage.current = null; };
  }, [cue]);

  const foeName = foe?.name ?? null;
  const solo = useMemo(() => (match !== null || !setup || !foeName ? null : { rival: foeName, me: 'You', setup }), [match, setup, foeName]);
  const turnSeen = useRef(0);
  const onView = useCallback((raw: unknown) => {
    const v = raw as RumbleView;
    waitingView.current = v;
    setView(v);
    if (v.turn !== turnSeen.current) {
      if (v.turn < turnSeen.current) setOver(null);
      turnSeen.current = v.turn;
      setPicked(null);
      setSwapping(false);
    }
    stage.current?.put(v);
  }, []);
  const duo = useDuoMatch({ backend, rules: duoRules, match, solo, onView });
  const { input, ready, warm } = duo;
  // Against the computer there is nobody to wait for.
  const waiting = match === null && duo.info?.phase === 'wait';
  useEffect(() => { if (waiting) ready(pick); }, [waiting, ready, pick]);
  useEffect(() => warm(), [warm, view?.turn]);

  const playing = duo.info?.phase === 'play' && !!view && !view.won;
  const them = duo.info?.seats[duo.info.seat === 0 ? 1 : 0];
  const theirName = foe?.name ?? them?.name ?? 'Your friend';

  // ---- The question while the other side plays: up from when the rules ask until its feedback has closed. ----
  const wanted = playing && view.me.ask ? view.turn : null;
  const answered = useRef(0);
  useEffect(() => {
    if (wanted === null || ask !== null || answered.current === wanted) return;
    const t = setTimeout(() => setAsk(wanted), 700);
    return () => clearTimeout(t);
  }, [wanted, ask]);

  const table: Table | null = useMemo(() => (view ? { units: view.units.map(unpack), board: view.board } : null), [view]);
  const mine = playing && view.mine && ask === null;
  // Moves are chosen on the newest picture; wait until the board has caught up with it.
  const can = mine && !scene?.busy;
  const can2do = useMemo(() => (can && table && view ? todo(table, view) : null), [can, table, view]);

  const pickedUnit = picked && 'unit' in picked ? table?.units.find((x) => x.u === picked.unit) : undefined;
  const pickedCard = picked && 'card' in picked ? view?.me.hand[picked.card] : undefined;
  const crew = view ? CREWS[view.me.crew] : CREWS[0];

  /** What a tap on each square would do now. */
  const marks = useMemo(() => {
    const move = new Set<number>();
    /** Foes that can be bonked: the square to go to first, or -1 from here. */
    const bonk = new Map<number, number>();
    const aim = new Set<number>();
    const land = new Set<number>();
    if (!can || !table || !view) return { move, bonk, aim, land };
    if (pickedUnit) {
      const to = movesOf(table, pickedUnit);
      to.forEach((n) => move.add(n));
      for (const y of targetsOf(table, pickedUnit)) bonk.set(y.at, -1);
      for (const n of to) for (const y of targetsOf(table, pickedUnit, n)) if (!bonk.has(y.at)) bonk.set(y.at, n);
    } else if (picked && 'power' in picked) {
      if (crew.power.aim) aimsOf(table, 0, crew.power.aim).forEach((x) => aim.add(x.at));
    } else if (picked && 'card' in picked && pickedCard !== undefined) {
      const c = CARDS[pickedCard];
      if (c.kind === 'critter' && picked.at === undefined) spotsFor(table, 0, pickedCard).forEach((n) => land.add(n));
      else if (c.aim) aimsOf(table, 0, c.aim, picked.at).forEach((x) => aim.add(x.at));
    }
    return { move, bonk, aim, land };
  }, [can, table, view, picked, pickedUnit, pickedCard, crew]);

  const send = (move: Record<string, unknown>) => { if (view) input({ t: view.turn, ...move }); setPicked(null); setPeek(null); };

  const playCard = (n: number, at: number, on = 0) => {
    const card = view?.me.hand[n];
    if (card === undefined || !table) return;
    const c = CARDS[card];
    if (c.kind === 'critter' && c.aim && !on) {
      const aims = aimsOf(table, 0, c.aim, at);
      // Somebody to pick: a second tap. Nobody there: it just arrives.
      if (aims.length > 1) { setPicked({ card: n, at }); setSay(`Now tap who ${c.name} should pick.`); return; }
      send({ c: [n, card, at, aims[0]?.u ?? 0] });
      return;
    }
    send({ c: [n, card, at, on] });
  };

  const tapSquare = (at: number) => {
    if (!table || !view) return;
    const x = table.units.find((o) => o.at === at);
    if (can) {
      if (marks.land.has(at) && picked && 'card' in picked) return playCard(picked.card, at);
      if (marks.aim.has(at) && x && picked) {
        if ('power' in picked) return send({ p: [x.u] });
        if ('card' in picked) return playCard(picked.card, picked.at ?? -1, x.u);
      }
      if (pickedUnit) {
        const from = marks.bonk.get(at);
        if (x && from !== undefined) return send(from < 0 ? { a: [pickedUnit.u, x.u] } : { m: [pickedUnit.u, from, x.u] });
        if (marks.move.has(at)) return send({ m: [pickedUnit.u, at] });
      }
    }
    if (!x) { if (picked) cue('no'); setPicked(null); setPeek(null); return; }
    cue('pick');
    if (can && x.s === 0 && !(pickedUnit?.u === x.u)) { setPicked({ unit: x.u }); setPeek(null); } else { setPicked(null); setPeek(pickedUnit?.u === x.u ? null : { unit: x.u }); }
    setSwapping(false);
  };

  const tapCard = (n: number) => {
    const card = view?.me.hand[n];
    if (card === undefined || !view) return;
    if (swapping) { setSwapping(false); cue('card'); send({ w: [n] }); return; }
    const c = CARDS[card];
    if (picked && 'card' in picked && picked.card === n) {
      // A trick with nobody to pick: the second tap plays it.
      if (can && c.kind === 'trick' && !c.aim && c.cost <= view.me.sparks) return playCard(n, -1);
      setPicked(null);
      return;
    }
    cue('pick');
    if (can && can2do?.cards.includes(n)) { setPicked({ card: n }); setPeek(null); } else { setPicked(null); setPeek({ card }); }
  };

  const powerReady = can && !!view && view.me.power <= 0 && view.me.sparks >= POWER_COST;
  const usePower = () => {
    if (!view) return;
    cue('pick');
    if (!powerReady) { setPicked(null); setPeek(peek?.power ? null : { power: true }); return; }
    // A power with nobody to pick: the second tap uses it, like a trick.
    if (picked && 'power' in picked && !crew.power.aim) return send({ p: [0] });
    setPeek(null);
    setPicked(picked && 'power' in picked ? null : { power: true });
  };
  const endTurn = useCallback(() => { if (view && can) { input({ t: view.turn, e: 1 }); setPicked(null); setPeek(null); } }, [view, can, input]);

  // ---- Dragging a card onto the board ----
  const grab = useRef<{ n: number; x: number; y: number; on: boolean } | null>(null);
  const cellUnder = (x: number, y: number) => {
    const b = board.current?.getBoundingClientRect();
    if (!b || x < b.left || x >= b.right || y < b.top || y >= b.bottom) return -1;
    return Math.floor(((y - b.top) / b.height) * 5) * COLS + Math.floor(((x - b.left) / b.width) * COLS);
  };
  const dragMove = (e: React.PointerEvent) => {
    const g = grab.current;
    if (!g || !view) return;
    if (!g.on && Math.hypot(e.clientX - g.x, e.clientY - g.y) > 12 && can2do?.cards.includes(g.n)) {
      g.on = true;
      setPicked({ card: g.n });
      setPeek(null);
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (g.on) setDrag({ card: view.me.hand[g.n], x: e.clientX, y: e.clientY });
  };
  const dropped = useRef(false);
  const dragEnd = (e: React.PointerEvent) => {
    const g = grab.current;
    grab.current = null;
    setDrag(null);
    if (!g?.on) return;
    // The click that follows a drag isn't a tap.
    dropped.current = true;
    setTimeout(() => { dropped.current = false; }, 50);
    const at = cellUnder(e.clientX, e.clientY);
    const card = view?.me.hand[g.n];
    if (at < 0 || card === undefined) return;
    if (CARDS[card].kind === 'trick' && !CARDS[card].aim) playCard(g.n, -1);
    else if (marks.land.has(at) || marks.aim.has(at)) tapSquare(at);
    else cue('no');
  };

  // ---- Keys: 1 to 6 cards, arrows and Enter squares (they are buttons), E ends the turn, Esc puts it back. ----
  const keys = useRef((_: KeyboardEvent) => {});
  keys.current = (e) => {
    if (!playing || ask !== null || e.ctrlKey || e.metaKey || e.altKey || [...document.querySelectorAll('[role="dialog"]')].some((d) => d.getClientRects().length)) return;
    const n = Number(e.key);
    if (n >= 1 && n <= 6) tapCard(n - 1);
    else if (e.key === 'e' || e.key === 'E') endTurn();
    else if (e.key === 'Escape') { setPicked(null); setPeek(null); setSwapping(false); } else if (e.key.startsWith('Arrow')) {
      const on = Number((document.activeElement as HTMLElement | null)?.dataset?.square ?? -1);
      const c = on % COLS;
      const to = on < 0 ? 2 * COLS : e.key === 'ArrowLeft' ? on - (c > 0 ? 1 : 0) : e.key === 'ArrowRight' ? on + (c < COLS - 1 ? 1 : 0) : e.key === 'ArrowUp' ? on - (on >= COLS ? COLS : 0) : on + (on < CELLS - COLS ? COLS : 0);
      board.current?.querySelector<HTMLElement>(`[data-square="${to}"]`)?.focus();
    } else return;
    e.preventDefault();
  };
  useEffect(() => {
    const down = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, []);

  // ---- The end ----
  const ended = useRef('');
  const told = useRef(onEnd);
  told.current = onEnd;
  const settled = !scene?.busy;
  useEffect(() => {
    if (!duo.end || !view?.won || !duo.info || !settled) return;
    const key = `${match}:${duo.end.n}`;
    if (ended.current === key) return;
    ended.current = key;
    const champion = view.units.map(unpack).find((x) => x.c === -1 && x.s === 0);
    const e: MatchEnd = { won: view.won === 'me', hearts: champion?.h ?? 0, turns: view.me.turns, bonk: duo.end.best?.[duo.info.seat].bonk ?? 0 };
    cue(e.won ? 'win' : 'lose');
    setAsk(null);
    setOver(e);
    told.current(e);
  }, [duo.end, view, duo.info, match, settled, cue]);
  const again = () => { setOver(null); ended.current = ''; answered.current = 0; duo.again(); };
  const leave = () => { duo.leave(); onLeave(); };

  // ---- Music ----
  const mood = !soundOn ? null : ask !== null ? 'quiet' : 'on';
  useEffect(() => {
    const set = () => music(mood !== null && !document.hidden, mood === 'quiet');
    set();
    document.addEventListener('visibilitychange', set);
    return () => document.removeEventListener('visibilitychange', set);
  }, [mood]);
  useEffect(() => () => music(false), []);

  // ---- Words ----
  const c = pickedCard !== undefined ? CARDS[pickedCard] : null;
  const status = !view ? '' : view.won ? '' : !view.mine ? (view.me.ask || ask !== null ? 'Your question is coming…' : `${theirName} is playing…`)
    : swapping ? 'Tap the card you want to swap.'
      : pickedUnit ? (marks.bonk.size ? 'Tap a red ring to bonk, or a blue square to move.' : marks.move.size ? 'Tap a blue square to move there.' : pickedUnit.ice ? 'Frozen! It misses this turn.' : table && NEAR[pickedUnit.at].some((n) => table.units.some((o) => o.at === n && o.s === 1 && o.k & K.guard)) && !pickedUnit.moved ? 'A Guard is holding it.' : pickedUnit.moved && pickedUnit.hit ? 'It has finished for this turn.' : 'Nobody it can reach to bonk.')
        : picked && 'power' in picked ? (crew.power.aim ? 'Tap who it is for.' : 'Tap it again to use it.')
          : c && picked && 'card' in picked ? (c.kind === 'trick' ? (c.aim ? 'Tap who it is for.' : 'Tap the card again to play it.') : picked.at !== undefined ? 'Now tap who to pick.' : 'Tap a green square.')
            : can2do ? hint(can2do, view) : '';
  const seenUnit = pickedUnit ?? (peek?.unit !== undefined ? table?.units.find((x) => x.u === peek.unit) : undefined);
  const seenCard = pickedCard ?? peek?.card;
  const ownerCrew = (x: Unit): CrewId => (view ? (x.s === 0 ? view.me.crew : view.them.crew) : 0);

  const land = LANDS[view?.land ?? 0];
  const picture = landPicture(land.id);
  const champions = [0, 1].map((s) => scene?.units.find((x) => x.c === -1 && x.s === s));
  const nothingLeft = !!can2do && !can2do.cards.length && !can2do.bonks.length && !can2do.moves.length;
  const point = tips && can2do && view && !picked && view.me.turns <= 2 ? (can2do.cards.length ? 'cards' : can2do.bonks.length ? 'units' : nothingLeft || !can2do.moves.length ? 'end' : null) : null;

  const { read, gotIt } = useCoach();
  const lesson = guided && can2do && table && view && !picked && !peek && !swapping ? coach(view, table, can2do, read) : null;
  const lit = (at: string) => (lesson?.at === at ? ' duo-coach-at' : '');

  const info = seenUnit ? (
    <div className="rmb-info__card">
      <span className="rmb-info__art"><Picture card={seenUnit.c === -1 && seenUnit.s === 1 ? foe?.card : seenUnit.c} crew={ownerCrew(seenUnit)} /></span>
      <div>
        <b>{nameOf(seenUnit, seenUnit.s === 0 ? `${crew.champion.name} (you)` : theirName)}</b>
        <span className="rmb-info__numbers">💥 {seenUnit.power} <span className="rmb-sr">power</span> ❤️ {seenUnit.h}/{seenUnit.m} <span className="rmb-sr">hearts</span></span>
        {seenUnit.c >= 0 ? <Words card={seenUnit.c} keys={seenUnit.k} full /> : <span className="rmb-words">{seenUnit.s === 0 ? 'Keep this one safe!' : 'Take all its hearts to win.'}</span>}
        {seenUnit.ice > 0 && <span className="rmb-words">❄️ Frozen: misses a turn.</span>}
      </div>
    </div>
  ) : seenCard !== undefined ? (
    <div className="rmb-info__card">
      <span className="rmb-info__art"><Picture card={seenCard} /></span>
      <div>
        <b>{CARDS[seenCard].name}</b>
        <span className="rmb-info__numbers">✨ {CARDS[seenCard].cost}{CARDS[seenCard].kind === 'critter' && <> 💥 {CARDS[seenCard].power} ❤️ {CARDS[seenCard].hearts}</>}</span>
        <Words card={seenCard} full />
        {can && view && CARDS[seenCard].cost > view.me.sparks && <span className="rmb-words"><i>It costs {CARDS[seenCard].cost} sparks. You have {view.me.sparks}.</i></span>}
      </div>
    </div>
  ) : (picked && 'power' in picked) || peek?.power ? (
    <div className="rmb-info__card">
      <span className="rmb-info__art"><span className="rmb-pic rmb-pic--emoji" aria-hidden="true">{crew.power.emoji}</span></span>
      <div>
        <b>{crew.power.name}</b>
        <span className="rmb-info__numbers">✨ {POWER_COST}</span>
        <span className="rmb-words">{crew.power.words}</span>
        {view && view.me.power > 0 && <span className="rmb-words"><i>Ready in {view.me.power} {view.me.power === 1 ? 'turn' : 'turns'}.</i></span>}
      </div>
    </div>
  ) : (
    <div className="rmb-info__land"><b>{land.name}</b><span>{land.about}</span></div>
  );

  const square = (at: number) => {
    const x = table?.units.find((o) => o.at === at);
    const treat = TREAT[(scene?.board ?? '')[at]];
    const mark = marks.land.has(at) ? 'land' : marks.aim.has(at) ? 'aim' : marks.bonk.has(at) ? 'bonk' : marks.move.has(at) ? 'move' : '';
    const label = `${squareName(at)}${x ? `, ${x.s === 0 ? 'your' : 'their'} ${nameOf(x, 'champion')}, ${x.power} power, ${x.h} hearts` : ''}${treat ? `, ${treat.name}` : ''}${mark ? `, ${{ land: 'play here', aim: 'pick', bonk: 'bonk', move: 'move here' }[mark]}` : ''}`;
    return (
      <button key={at} type="button" data-square={at} tabIndex={at === 14 ? 0 : -1} className={`rmb-square${at % 2 ? ' rmb-square--odd' : ''}${mark ? ` rmb-square--${mark}` : ''}${pickedUnit?.at === at ? ' rmb-square--on' : ''}`} aria-label={label} onClick={() => tapSquare(at)}>
        {treat && <span className={`rmb-treat rmb-treat--${(scene?.board ?? '')[at]}`} aria-hidden="true">{treat.emoji}</span>}
      </button>
    );
  };

  return (
    <div className="rmb-match" style={{ backgroundImage: picture ? `url("${picture}")` : undefined }} data-land={land.id}>
      <header className={`rmb-top${duo.friends ? ' rmb-top--friends' : ''}`}>
        <button type="button" className="rmb-chip" aria-label="Leave" onClick={leave}>← <span className="rmb-wide">Leave</span></button>
        <span className="rmb-top__side"><Face crew={view?.me.crew ?? pick.crew} size={34} /><b>You</b><span className="rmb-top__hearts" aria-label={`You have ${champions[0]?.h ?? 0} hearts`}>❤️ {Math.max(0, champions[0]?.h ?? 0)}</span></span>
        <span className="rmb-top__side rmb-top__side--them"><span className="rmb-top__hearts" aria-label={`${theirName} has ${champions[1]?.h ?? 0} hearts`}>❤️ {Math.max(0, champions[1]?.h ?? 0)}</span><b>{theirName}</b><Face card={foe?.card} crew={view?.them.crew ?? 0} size={34} boss={foe?.boss} />{view && <small className="rmb-top__hand" aria-label={`${view.them.hand} cards in hand`}>🂠{view.them.hand}</small>}</span>
        <button type="button" className="rmb-chip" aria-pressed={soundOn} aria-label="Sound" onClick={() => setSoundOn(!soundOn)}>{soundOn ? '🔊' : '🔇'}</button>
      </header>

      <div className="rmb-field">
        <div className="rmb-board" ref={board} role="group" aria-label={`The board. ${land.name}`}>
          {Array.from({ length: CELLS }, (_, at) => square(at))}
          <div className="rmb-units" aria-hidden="true">
            {[...(scene?.units ?? [])].sort((a, b) => a.u - b.u).map((x) => {
              const now = table?.units.find((o) => o.u === x.u);
              const awake = !!can2do && x.s === 0 && (can2do.bonks.includes(x.u) || can2do.moves.includes(x.u));
              const style = { left: `${((x.at % COLS) / COLS) * 100}%`, top: `${(Math.floor(x.at / COLS) / 5) * 100}%`, zIndex: Math.floor(x.at / COLS) + (x.lunge ? 10 : 1), '--lx': `${(x.lunge?.[0] ?? 0) * 45}%`, '--ly': `${(x.lunge?.[1] ?? 0) * 45}%`, '--crew': CREWS[ownerCrew(x)].colour } as React.CSSProperties;
              return (
                <div key={x.u} className={`rmb-unit rmb-unit--${x.s === 0 ? 'mine' : 'theirs'}${x.c === -1 ? ' rmb-unit--champion' : ''}${awake ? ' rmb-unit--awake' : ''}${x.lunge ? ' rmb-unit--lunge' : ''}${x.gone ? ` rmb-unit--${x.gone}` : ''}${x.fresh ? ' rmb-unit--fresh' : ''}${x.ice ? ' rmb-unit--ice' : ''}${now && mine && x.s === 0 && now.moved && now.hit ? ' rmb-unit--done' : ''}${point === 'units' && can2do?.bonks.includes(x.u) ? ' rmb-point' : ''}${x.s === 1 && x.c === -1 ? lit('champion') : ''}${x.s === 0 && x.c !== -1 ? lit('mine') : ''}${can2do?.bonks.includes(x.u) ? lit('bonks') : ''}`} style={style}>
                  <span className="rmb-unit__base" />
                  <span key={x.hurt ?? 0} className={`rmb-unit__body${x.hurt ? ' rmb-unit__body--hurt' : ''}`}><span className="rmb-unit__face"><Picture card={x.c === -1 && x.s === 1 ? foe?.card : x.c} crew={ownerCrew(x)} /></span></span>
                  {x.k & K.bubble ? <span className="rmb-unit__bubble" /> : null}
                  {x.ice > 0 && <span className="rmb-unit__frost">❄️</span>}
                  {x.k & ~K.bubble ? <span className="rmb-unit__keys">{keysOf(x.k & (K.guard | K.reach | K.fly | K.sweep)).map((k) => KEYWORDS[k].emoji).join('')}</span> : null}
                  <span className="rmb-unit__power">{x.power}</span>
                  <span className={`rmb-unit__hearts${x.h < x.m ? ' rmb-unit__hearts--less' : ''}`}>{Math.max(0, x.h)}</span>
                </div>
              );
            })}
            {scene?.floats.map((f) => <span key={f.key} className={`rmb-float rmb-float--${f.kind}`} style={{ left: `${((f.at % COLS + 0.5) / COLS) * 100}%`, top: `${((Math.floor(f.at / COLS) + 0.2) / 5) * 100}%` }}>{f.text}</span>)}
          </div>
          {scene?.banner && !view?.won && <div className={`rmb-banner rmb-banner--${scene.banner}`} role="status">{scene.banner === 'mine' ? 'Your turn!' : `${theirName}’s turn`}</div>}
          {scene?.card !== null && scene?.card !== undefined && <div className="rmb-shown"><CardFace card={scene.card} /></div>}
        </div>
      </div>

      <aside className="rmb-info">
        {lesson ? <DuoCoach lesson={lesson} folder={VOICE_FOLDER} onGotIt={gotIt} className="rmb-coach" /> : <><p className="rmb-status" role="status">{status}{view?.secs !== null && view?.secs !== undefined && playing && <span className={`rmb-clock${view.secs <= 10 ? ' rmb-clock--soon' : ''}`} aria-label={`${view.secs} seconds left`}> ⏱ {view.secs}</span>}</p>
        {info}</>}
      </aside>

      <footer className="rmb-hand">
        <div className="rmb-hand__side">
          <span className={`rmb-sparks${lit('sparks')}`} aria-label={`${view?.me.sparks ?? 0} sparks`}><i aria-hidden="true">✨</i><b>{view?.me.sparks ?? 0}</b>{!!view && view.me.bonus > 0 && <small>+{view.me.bonus} next</small>}</span>
          <button type="button" className={`rmb-power${picked && 'power' in picked ? ' rmb-power--on' : ''}${powerReady ? ' rmb-power--ready' : ''}${lit('power')}`} aria-label={`${crew.power.name}. ${crew.power.words} ${view && view.me.power > 0 ? `Ready in ${view.me.power}` : `Costs ${POWER_COST} spark`}`} onClick={usePower}>
            <span aria-hidden="true">{crew.power.emoji}</span><b>{crew.power.name}</b><small>{view && view.me.power > 0 ? `in ${view.me.power} ${view.me.power === 1 ? 'turn' : 'turns'}` : `✨${POWER_COST}`}</small>
          </button>
        </div>
        <div className={`rmb-cards${point === 'cards' ? ' rmb-point--cards' : ''}`} style={{ '--n': Math.max(4, view?.me.hand.length ?? 4) } as React.CSSProperties}>
          {view?.me.hand.map((card, n) => (
            <button
              key={`${n}:${card}`} type="button" aria-label={cardSaid(card)} aria-pressed={!!picked && 'card' in picked && picked.card === n}
              className={`rmb-cardbtn${can2do?.cards.includes(n) && !swapping && (lesson?.at !== 'cards' || CARDS[view.me.hand[n]].kind === 'critter') ? ' rmb-cardbtn--can' : ''}${swapping ? ' rmb-cardbtn--swap' : ''}`}
              onClick={() => { if (!dropped.current) tapCard(n); }}
              onPointerDown={(e) => { if (e.isPrimary) grab.current = { n, x: e.clientX, y: e.clientY, on: false }; }}
              onPointerMove={dragMove} onPointerUp={dragEnd} onPointerCancel={() => { grab.current = null; setDrag(null); }}
            >
              <CardFace card={card} small dim={mine && !can2do?.cards.includes(n) && !swapping && can} />
            </button>
          ))}
        </div>
        <div className="rmb-hand__side">
          <button type="button" className={`rmb-end${nothingLeft ? ' rmb-end--go' : ''}${point === 'end' || lesson?.at === 'end' ? ' rmb-point' : ''}`} disabled={!can} onClick={endTurn}>End turn</button>
          <button type="button" className={`rmb-swap${lit('swap')}`} aria-pressed={swapping} disabled={!can || !view || view.me.swapped || !view.me.hand.length} onClick={() => { setSwapping(!swapping); setPicked(null); setPeek(null); }}>🔄 Swap a card</button>
        </div>
      </footer>
      {drag && <div className="rmb-drag" style={{ left: drag.x, top: drag.y }} aria-hidden="true"><Picture card={drag.card} /></div>}
      <p className="rmb-sr" role="status">{say}</p>

      <DuoNotice duo={duo} />
      {ask !== null && !view?.won && (
        <DuoQuestion
          key={ask} duo={duo} game="rumble" activity="spark" title="Win an extra spark!"
          note={duo.friends ? `${theirName} is playing now` : `${theirName} is waiting for you`} reward="1 extra spark!"
          onDone={(r) => { if (!r) input({ skip: 1 }); answered.current = ask; setAsk(null); }}
        />
      )}
      {duo.friends && <DuoCheers duo={duo} />}
      {over && view?.won && (
        <div className="rmb-over">
          {duo.friends ? (
            <section className="rmb-panel" role="dialog" aria-labelledby="rmb-over">
              <h2 id="rmb-over">{over.won ? '🎉 You win!' : `${theirName} wins!`}</h2>
              <p>{over.won ? `With ${over.hearts} ${over.hearts === 1 ? 'heart' : 'hearts'} left, in ${over.turns} turns.` : 'Good battle! Have another go?'}</p>
              <DuoAgain duo={duo} onLeave={leave} />
            </section>
          ) : end?.(over, again, duo)}
        </div>
      )}
      {duo.friends && (
        <DuoWait duo={duo} pick={pick} title="Rumblewild" onLeave={leave}>
          <p>You are playing the <b>{CREWS[pick.crew].name}</b>.</p>
        </DuoWait>
      )}
    </div>
  );
}
