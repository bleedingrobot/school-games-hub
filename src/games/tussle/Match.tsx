/**
 * One match on the screen (docs/TUSSLE-PLAN.md), with a friend or a rival: the two castles, my hand, the powers, the question
 * breaks and the end card. The rules (shared/tussle/duo.ts) decide everything; this keeps only which card I am looking at.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CARDS, cardWords, LANDS, MOST_QUICK, POWERS, RIVALS, ROUNDS_A_BREAK, STUFF, type Kind } from '../../../shared/tussle/config';
import { anyBump, BUILD_MS, tussle, TURN_MS, type CastleView, type Setup, type Shown, type TussleView } from '../../../shared/tussle/duo';
import type { DuoRules } from '../../../shared/duo/types';
import { DuoCoach, useCoach } from '../../duo/DuoCoach';
import { DuoAgain, DuoCheers, DuoNotice, DuoWait } from '../../duo/DuoBits';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useBreakQuestions } from '../../duo/useBreakQuestions';
import type { DuoBackend } from '../../duo/backend';
import { useDuoMatch } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { CardFace, cardLabel, Sign } from './Card';
import { coach } from './coach';
import { VOICE_FOLDER } from './words';
import { Castle } from './Castle';
import { landPicture } from './pictures';
import type { TowerLook } from './save';
import { music, playCue, type Cue } from './sound';

const rules = tussle as DuoRules;
const QUESTIONS = 2;
/** How long a bumping card takes to reach the other castle. */
const FLY_MS = 750;

export interface MatchEnd { won: 'me' | 'them' | 'draw'; rounds: number; tower: number; wall: number; theirTower: number; bump: number }
export interface Foe { name: string; rival?: number; emoji: string; look: TowerLook }

/** What the stage shows now: the two castles, and which part of a round is on (turn the cards, build, bump, landed). */
interface Stage { me: CastleView; them: CastleView; step: 'still' | 'turn' | 'build' | 'fly' | 'land' }
interface Pop { id: number; side: 'me' | 'them'; words: string; good: boolean; row: number }

const EMPTY: CastleView = [0, 0, [0, 0, 0], [0, 0, 0]];
const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Match({ backend, match, setup, foe, look, onEnd, onLeave, end, tips }: {
  backend: DuoBackend;
  match: number | null;
  /** What to play the computer at (null in a friend's match). */
  setup: Setup | null;
  /** The computer's rival; a friend's name and tower come from the room. */
  foe: Foe | null;
  look: TowerLook;
  /** Once for each match, as it ends. */
  onEnd: (e: MatchEnd) => void;
  onLeave: () => void;
  /** The end card against the computer, once it is over. `again` plays the same match again. */
  end?: (e: MatchEnd, again: () => void, ask: ReturnType<typeof useDuoMatch>) => React.ReactNode;
  /** A new pupil: say what to do in full. */
  tips?: boolean;
}) {
  const [view, setView] = useState<TussleView | null>(null);
  const [stage, setStage] = useState<Stage>({ me: EMPTY, them: EMPTY, step: 'still' });
  const [slot, setSlot] = useState(-1);
  const [double, setDouble] = useState(false);
  /** A star power being read about; its button in the panel uses it. */
  const [about, setAbout] = useState<keyof typeof POWERS | null>(null);
  /** Sent, and waiting for the room to say it has it. */
  const [sent, setSent] = useState<{ v: number; slot: number; swap: boolean; double: boolean } | null>(null);
  const [pops, setPops] = useState<Pop[]>([]);
  const [over, setOver] = useState<MatchEnd | null>(null);
  const [size, setSize] = useState({ w: 800, h: 300 });
  const stageBox = useRef<HTMLDivElement>(null);
  const newest = useRef<TussleView | null>(null);
  const timers = useRef<number[]>([]);
  const popId = useRef(0);
  const { soundOn, setSoundOn } = useSound();
  const sound = useRef(soundOn);
  sound.current = soundOn;
  const cue = useCallback((c: Cue) => { if (sound.current) playCue(c); }, []);

  const solo = useMemo(() => (match !== null || !setup || !foe ? null : { rival: foe.name, me: 'You', setup }), [match, setup, foe]);

  const pop = useCallback((side: 'me' | 'them', from: CastleView, to: CastleView) => {
    const rows: Omit<Pop, 'id'>[] = [];
    const say = (n: number, what: string) => { if (n) rows.push({ side, words: `${n > 0 ? '+' : '−'}${Math.abs(n)} ${what}`, good: n > 0, row: rows.length }); };
    say(to[0] - from[0], 'tower');
    say(to[1] - from[1], 'wall');
    STUFF.forEach((s, k) => say(to[2][k] - from[2][k], `${s.emoji} every round`));
    const add = rows.map((r) => ({ ...r, id: ++popId.current }));
    if (!add.length) return;
    setPops((p) => [...p, ...add]);
    timers.current.push(window.setTimeout(() => setPops((p) => p.filter((x) => !add.some((a) => a.id === x.id))), 1500));
  }, []);

  /** Cards that bump run or fly from one castle to the other. */
  const fly = useCallback((x: Shown, from: 'me' | 'them') => {
    const box = stageBox.current;
    const a = box?.querySelector<HTMLElement>(`.tus-castle--${from}`)?.getBoundingClientRect();
    const b = box?.querySelector<HTMLElement>(`.tus-castle--${from === 'me' ? 'them' : 'me'} .tus-tower`)?.getBoundingClientRect();
    if (!box || !a || !b || calm()) return;
    const o = box.getBoundingClientRect();
    const cards = [...x.quick, ...(x.card >= 0 && !x.swap ? [x.card, ...(x.double ? [x.card] : [])] : [])].filter((n) => CARDS[n].fx.bump || CARDS[n].fx.zap || CARDS[n].fx.crack || CARDS[n].fx.take);
    cards.forEach((n, i) => {
      const c = CARDS[n];
      const el = document.createElement('span');
      el.className = 'tus-flyer';
      el.textContent = c.emoji;
      box.appendChild(el);
      const x0 = a.left + a.width / 2 - o.left;
      const x1 = b.left + b.width / 2 - o.left;
      const ground = o.height - 58;
      const up = c.fx.zap ? Math.min(o.height * 0.75, 220) : 26;
      const flip = from === 'me' ? -1 : 1;
      const frames = Array.from({ length: 9 }, (_, k) => {
        const t = k / 8;
        const y = ground - (c.fx.zap ? Math.sin(t * Math.PI) * up : Math.abs(Math.sin(t * Math.PI * 3)) * up);
        return { transform: `translate(${x0 + (x1 - x0) * t}px, ${y}px) translate(-50%, -50%) scale(${flip}, 1) rotate(${c.fx.zap ? t * 360 : Math.sin(t * 20) * 10}deg)` };
      });
      const run = el.animate(frames, { duration: FLY_MS, delay: i * 90, fill: 'both', easing: 'ease-in' });
      run.onfinish = () => el.remove();
      run.oncancel = () => el.remove();
    });
  }, []);

  const onView = useCallback((raw: unknown) => {
    const v = raw as TussleView;
    const old = newest.current;
    newest.current = v;
    setView(v);
    const fresh = v.p === 'pick' && (old?.p !== 'pick' || old.r !== v.r);
    if (fresh) {
      setSlot(v.me.pick?.slot ?? -1);
      setDouble(v.me.double);
      setSent(null);
      setAbout(null);
    }
    if (v.show && (old?.p !== 'show' || old.r !== v.r) && v.p === 'show') {
      const { mine, theirs, mid, wind } = v.show;
      const before = old?.p === 'pick' && old.r === v.r ? { me: old.me.c, them: old.them.c } : { me: mid.mine, them: mid.theirs };
      timers.current.forEach(clearTimeout);
      setPops([]);
      const later = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms));
      timers.current = [];
      setStage({ ...before, step: 'turn' });
      cue('turn');
      later(TURN_MS, () => {
        setStage({ me: mid.mine, them: mid.theirs, step: 'build' });
        pop('me', before.me, mid.mine);
        pop('them', before.them, mid.theirs);
        if (mid.mine[0] + mid.mine[1] > before.me[0] + before.me[1] || mid.theirs[0] + mid.theirs[1] > before.them[0] + before.them[1]) cue('build');
      });
      if (anyBump(mine, theirs, wind)) {
        later(TURN_MS + BUILD_MS, () => {
          setStage((s) => ({ ...s, step: 'fly' }));
          cue('launch');
          fly(mine, 'me');
          fly(theirs, 'them');
        });
        later(TURN_MS + BUILD_MS + FLY_MS, () => {
          setStage({ me: v.me.c, them: v.them.c, step: 'land' });
          pop('me', mid.mine, v.me.c);
          pop('them', mid.theirs, v.them.c);
          const off = mid.mine[0] + mid.mine[1] + mid.theirs[0] + mid.theirs[1] - v.me.c[0] - v.me.c[1] - v.them.c[0] - v.them.c[1];
          if (off > 0) cue('bump');
          if ((mine.bubble || theirs.bubble) && off === 0) cue('boing');
          if (wind) cue('wind');
        });
      }
    } else if (v.p !== 'show') setStage({ me: v.me.c, them: v.them.c, step: v.p === 'over' ? 'land' : 'still' });
    if (v.p === 'break' && v.r === 0) setOver(null);
  }, [cue, fly, pop]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const duo = useDuoMatch({ backend, rules, match, solo, onView });
  const input = duo.input;
  // Against the computer there is nobody to wait for.
  const waiting = match === null && duo.info?.phase === 'wait';
  const ready = duo.ready;
  useEffect(() => { if (waiting) ready(look); }, [waiting, ready, look]);
  const them = duo.info?.seats[duo.info.seat === 0 ? 1 : 0];
  const theirName = foe?.name ?? them?.name ?? 'Your friend';
  const theirPick = JSON.stringify(them?.pick ?? null);
  const theirLook = useMemo(() => {
    const t = foe?.look ?? (JSON.parse(theirPick) as TowerLook | null) ?? { bricks: 1, roof: 1, flag: 1 };
    // Two towers of the same bricks would be muddling.
    return t.bricks === look.bricks ? { ...t, bricks: look.bricks === 0 ? 1 : 0 } : t;
  }, [foe, theirPick, look]);

  useLayoutEffect(() => {
    const el = stageBox.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    measure();
    return () => watch.disconnect();
  }, []);

  const playing = duo.info?.phase === 'play';
  const picking = playing && view?.p === 'pick' && !view.me.ready && sent?.v !== view.r;
  const hand = view?.me.hand ?? [];
  const stuff = view?.me.c[3] ?? [0, 0, 0];
  const pays = (n: number) => stuff[CARDS[n].kind] >= CARDS[n].cost;
  const chosen = slot >= 0 && hand[slot] !== undefined ? hand[slot] : null;
  const canPlay = chosen !== null && pays(chosen);
  const quick = chosen !== null && !!CARDS[chosen].quick;
  const quickLeft = MOST_QUICK - (view?.me.quick.length ?? 0);
  const stars = (view?.me.stars ?? 0) - (double ? POWERS.double.cost : 0);
  const round = view?.r ?? 0;

  const send = useCallback((at: number, swap: boolean, d: boolean, go: boolean) => input({ v: round, c: at, w: swap ? 1 : 0, d: d ? 1 : 0, ...(go ? { go: 1 } : {}) }), [input, round]);
  const choose = (i: number) => {
    if (!picking || hand[i] === undefined) return;
    const to = i === slot ? -1 : i;
    cue('pick');
    setAbout(null);
    setSlot(to);
    // Kept by the room too, so running out of time still plays it. Quick cards are only ever played by hand.
    if (to >= 0 && pays(hand[to]) && !CARDS[hand[to]].quick) send(to, false, double, false);
    else send(-1, false, false, false);
  };
  const go = (swap: boolean) => {
    if (!picking || chosen === null || (!swap && !canPlay)) return;
    if (!swap && quick) {
      if (quickLeft < 1) return;
      cue('play');
      input({ v: round, q: slot, n: chosen });
      setSlot(-1);
      return;
    }
    cue(swap ? 'pick' : 'play');
    setSent({ v: round, slot, swap, double: double && !swap });
    send(slot, swap, double && !swap, true);
  };
  // A choice lost on bad wifi is sent again until the room has it.
  useEffect(() => {
    if (!sent || !playing || view?.p !== 'pick' || view.me.ready || sent.v !== view.r) return;
    // gated: one small message on the match's open connection, no server call, and it stops once the room has the choice.
    const t = setInterval(() => send(sent.slot, sent.swap, sent.double, true), 1500);
    return () => clearInterval(t);
  }, [sent, playing, view?.p, view?.me.ready, view?.r, send]);

  // ---- Keys: 1 to 5 choose, Enter plays ----
  const keys = useRef((_: KeyboardEvent) => {});
  keys.current = (e) => {
    if (!picking || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[1-5]$/.test(e.key)) choose(Number(e.key) - 1);
    else if (e.key === 'Enter' && chosen !== null && !(e.target instanceof HTMLElement && e.target.closest('button:not(.tus-card)'))) go(!canPlay);
    else return;
    e.preventDefault();
  };
  useEffect(() => {
    const down = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, []);

  // ---- The question break ----
  const breakKey = `${duo.info?.n}:${round}`;
  const { asking, n: mine, next: nextQuestion } = useBreakQuestions(playing && view?.p === 'break', breakKey, view?.q?.mine ?? 0, QUESTIONS);
  const warm = duo.warm;
  useEffect(() => { if (view?.p === 'show') warm(); }, [view?.p, warm]);

  // ---- The end ----
  const ended = useRef('');
  const told = useRef(onEnd);
  told.current = onEnd;
  useEffect(() => {
    if (!duo.end || view?.p !== 'over' || !view.won || !duo.info) return;
    const key = `${match}:${duo.end.n}:${JSON.stringify(setup)}`;
    if (ended.current === key) return;
    ended.current = key;
    const e: MatchEnd = { won: view.won, rounds: view.r, tower: view.me.c[0], wall: view.me.c[1], theirTower: view.them.c[0], bump: duo.end.best?.[duo.info.seat].bump ?? 0 };
    cue(e.won === 'them' ? 'lose' : 'win');
    setOver(e);
    told.current(e);
  }, [duo.end, view, duo.info, match, setup, cue]);

  const leave = () => {
    duo.leave();
    onLeave();
  };

  const mood = !soundOn ? null : asking ? 'quiet' : 'on';
  useEffect(() => {
    const set = () => music(mood !== null && !document.hidden, mood === 'quiet');
    set();
    document.addEventListener('visibilitychange', set);
    return () => document.removeEventListener('visibilitychange', set);
  }, [mood]);
  useEffect(() => () => music(false), []);

  const land = LANDS[view?.land ?? 0];
  const landArt = landPicture(land.id);
  const chosenOut = view?.me.ready || (sent && sent.v === round);
  const any = hand.some((n) => pays(n));
  const status = !view || !playing ? '' : view.p === 'pick'
    ? (chosenOut ? (duo.friends ? `${theirName} is still choosing…` : 'Here we go…')
      : chosen !== null ? cardWords(CARDS[chosen])
        : view.me.quick.length ? 'Quick card played! Now pick your main card.'
          : !any ? 'You can’t pay for any of these. Tap one to swap it.'
            : tips && round === 1 ? 'Tap a bright card. Those are the ones you can pay for.' : 'Pick a card.')
    : view.p === 'break' && !asking ? `${theirName} is still answering…`
      : view.p === 'show' && view.show
        ? (stage.step === 'turn' ? 'Cards over!' : stage.step === 'build' ? 'Building first…' : view.show.wind && stage.step === 'land' ? 'Whoosh! The wind blows the walls.' : 'Look out below!') : '';

  // ---- Sizes: the goal line sits just under the top of the stage ----
  const narrow = size.w < 520;
  const width = Math.round(Math.max(38, Math.min(size.w * (narrow ? 0.15 : 0.1), size.h * 0.26, 96)));
  const goal = view?.goal ?? land.goal;
  const unit = Math.max(1.5, (size.h - 44 - width * 1.24 - 8) / goal);
  const showing = playing && view?.p === 'show' && view.show && stage.step === 'turn' ? view.show : null;
  const bubbled = { me: !!(view?.p === 'pick' ? view.me.bubble : view?.p === 'show' && view.show?.mine.bubble), them: view?.p === 'show' && !!view.show?.theirs.bubble && stage.step !== 'turn' };
  const shrunk = (a: CastleView, side: 'me' | 'them') => stage.step === 'land' && !!view?.show && a[0] + a[1] < (side === 'me' ? view.show.mid.mine : view.show.mid.theirs)[0] + (side === 'me' ? view.show.mid.mine : view.show.mid.theirs)[1];

  /** What each star power is, does and needs. A tap says what it does; the button beside the words uses it. */
  const powers: Record<keyof typeof POWERS, { emoji: string; name: string; does: string; on?: boolean; use: () => void }> = {
    double: { emoji: '✌️', name: 'Double', does: 'Your main card counts twice.', on: double, use: () => { const d = !double; setDouble(d); cue(d ? 'double' : 'pick'); if (slot >= 0 && canPlay && !quick) send(slot, false, d, false); } },
    bubble: { emoji: '🫧', name: 'Bubble', does: 'Nothing can knock blocks off you this round.', on: !!view?.me.bubble, use: () => { cue('bubble'); input({ v: round, u: 'bubble' }); } },
    parcel: { emoji: '🎁', name: 'Parcel', does: `You get ${POWERS.parcel.each} more bricks, stardust and acorns now.`, use: () => { cue('parcel'); input({ v: round, u: 'parcel' }); } },
    hand: { emoji: '🃏', name: 'New hand', does: 'Swaps all five of your cards.', use: () => { cue('turn'); setSlot(-1); input({ v: round, u: 'hand' }); } },
  };
  const starsWord = (n: number) => `${n} ${n === 1 ? 'star' : 'stars'}`;
  const power = (id: keyof typeof POWERS) => {
    const p = powers[id];
    return (
      <button type="button" className={`tus-power${p.on ? ' tus-power--on' : ''}${about === id ? ' tus-power--about' : ''}${stars < POWERS[id].cost && !p.on ? ' tus-power--dear' : ''}`} disabled={!picking} aria-pressed={!!p.on} aria-label={`${p.name}, ${starsWord(POWERS[id].cost)}. ${p.does}`}
        onClick={() => { if (id === 'double' && double) { p.use(); setAbout(null); } else { cue('pick'); setAbout(about === id ? null : id); } }}>
        <span aria-hidden="true">{p.emoji}</span><b>{p.name}</b><i aria-hidden="true">{'★'.repeat(POWERS[id].cost)}</i>
      </button>
    );
  };
  const { read, gotIt } = useCoach();
  const guided = setup?.kind === 'rival' && !!setup.guided;
  const lesson = guided && view && picking && chosen === null && !about ? coach(view, read) : null;
  const lit = (at: string) => (lesson?.at === at ? ' duo-coach-at' : '');
  const purse = (c: CastleView, whose: string, big?: boolean) => (
    <span className={`tus-purse${big ? ` tus-purse--big${lit('purse')}` : ''}`} role="img" aria-label={`${whose}: ${STUFF.map((s, k) => `${c[3][k]} ${s.many}, ${c[2][k]} more each round`).join('; ')}`}>
      {STUFF.map((s, k) => <span key={s.id} className={`tus-pot tus-pot--${k as Kind}`}><span aria-hidden="true">{s.emoji}</span><b>{c[3][k]}</b><small>+{c[2][k]}</small>{big && <em>{s.name}</em>}</span>)}
    </span>
  );
  const tag = (side: 'me' | 'them', c: CastleView, name: string) => (
    <div className={`tus-tag tus-tag--${side}${side === 'me' ? lit('wall') : ''}`}>
      <b>{name}</b>
      <span role="img" aria-label={`${name}: tower ${c[0]} of ${goal}, wall ${c[1]}`}><Sign is="tower" size={18} /> <strong>{c[0]}</strong><small>/{goal}</small> <Sign is="wall" size={18} /> <strong>{c[1]}</strong></span>
      {side === 'them' && purse(c, name)}
      {side === 'them' && view?.p === 'pick' && view.them.ready && <em>ready ✓</em>}
    </div>
  );

  return (
    <div className="tus-match">
      <header className={`tus-top${duo.friends ? ' tus-top--friends' : ''}`}>
        <button type="button" className="tus-chip" onClick={leave}>← Leave</button>
        <strong className="tus-top__title">{land.name}{round > 0 && <span> · round {round}</span>}</strong>
        {view?.s !== null && view?.s !== undefined && playing && <span className={`tus-chip tus-clock${view.s <= 5 ? ' tus-clock--soon' : ''}`} aria-label={`${view.s} seconds left`}>⏱ {view.s}</span>}
        <button type="button" className="tus-chip" aria-pressed={soundOn} aria-label="Sound" onClick={() => setSoundOn(!soundOn)}>{soundOn ? '🔊' : '🔇'}</button>
      </header>
      <div className={`tus-stage tus-stage--${land.id}`} ref={stageBox} style={landArt ? { backgroundImage: `url("${landArt}")` } : undefined}>
        {!landArt && <span className="tus-hills" aria-hidden="true" />}
        <span className="tus-ground" aria-hidden="true" />
        {view && <span className={`tus-goal${lit('goal')}`} style={{ bottom: 44 + goal * unit }}><b>🏁 {goal} wins</b></span>}
        {view && (
          <>
            <Castle side="me" tower={stage.me[0]} wall={stage.me[1]} unit={unit} look={look} bubble={bubbled.me} hit={shrunk(stage.me, 'me')} width={width} who="🙂" />
            <Castle side="them" tower={stage.them[0]} wall={stage.them[1]} unit={unit} look={theirLook} bubble={bubbled.them} hit={shrunk(stage.them, 'them')} width={width} who={foe?.emoji ?? '😀'} />
            {tag('me', stage.me, 'You')}
            {tag('them', stage.them, theirName)}
          </>
        )}
        {pops.map((p) => <span key={p.id} className={`tus-pop tus-pop--${p.side}${p.good ? '' : ' tus-pop--off'}`} style={{ '--row': p.row } as React.CSSProperties}>{p.words}</span>)}
        {showing && (
          <div className="tus-turned">
            {([['me', showing.mine, 'You'], ['them', showing.theirs, theirName]] as const).map(([side, x, name]) => (
              <figure key={side} className={`tus-turned__side tus-turned__side--${side}`}>
                <figcaption>{name}{x.swap ? ' swapped a card' : ''}</figcaption>
                <span className="tus-turned__cards">
                  {x.quick.map((n, i) => <CardFace key={`q${i}`} n={n} className="tus-face--small" />)}
                  {x.swap || x.card < 0 ? <span className="tus-back" aria-hidden="true">🔄</span> : <CardFace n={x.card} twice={x.double} />}
                </span>
              </figure>
            ))}
          </div>
        )}
      </div>
      <section className="tus-panel">
        <div className="tus-tray">
          {purse(view?.p === 'show' ? stage.me : (view?.me.c ?? EMPTY), 'You have', true)}
          {/* In the guided match the powers wait until there are stars to spend. */}
          <div className={`tus-powers${lit('stars')}`} hidden={guided && round < ROUNDS_A_BREAK + 1 && !stars}>
            <span className="tus-purse-stars" aria-label={`${stars} stars`}><span aria-hidden="true">⭐</span>{stars}</span>
            {power('double')}{power('bubble')}{power('parcel')}{power('hand')}
          </div>
        </div>
        <div className="tus-hand" role="group" aria-label="Your cards">
          {hand.map((n, i) => (
            <button
              key={`${i}:${n}`} type="button" className={`tus-card${i === slot && view?.p === 'pick' ? ' tus-card--on' : ''}${pays(n) ? '' : ' tus-card--dear'}${view?.p === 'pick' && chosenOut && sent?.slot === i ? ' tus-card--sent' : ''}`}
              disabled={!picking} aria-pressed={i === slot} aria-label={`${cardLabel(n)}${pays(n) ? '' : ' You can’t pay for it yet.'}`} onClick={() => choose(i)}
            >
              <CardFace n={n} twice={double && i === slot && pays(n) && !CARDS[n].quick} />
            </button>
          ))}
        </div>
        <div className="tus-act">
          {lesson ? <DuoCoach lesson={lesson} folder={VOICE_FOLDER} onGotIt={gotIt} /> : about && picking ? (
            <>
              <p className="tus-status" role="status"><b>{powers[about].name}: </b>{powers[about].does} {powers[about].on ? 'It’s on!' : stars < POWERS[about].cost ? `You need ${starsWord(POWERS[about].cost)}. Right answers win stars.` : ''}</p>
              <span className="tus-act__btns">
                <button type="button" className="tus-btn" onClick={() => setAbout(null)}>Back</button>
                {!powers[about].on && <button type="button" className="tus-btn tus-btn--main" disabled={stars < POWERS[about].cost} onClick={() => { powers[about].use(); setAbout(null); }}>Use {starsWord(POWERS[about].cost)}</button>}
              </span>
            </>
          ) : <p className="tus-status" role="status">{chosen !== null && picking && <b>{CARDS[chosen].name}: </b>}{status}</p>}
          {picking && !about && chosen !== null && (
            <span className="tus-act__btns">
              {canPlay && <button type="button" className="tus-btn" onClick={() => go(true)}>🔄 Swap</button>}
              {canPlay
                ? <button type="button" className="tus-btn tus-btn--main" disabled={quick && quickLeft < 1} onClick={() => go(false)}>{quick ? '⚡ Quick play!' : 'Play!'}</button>
                : <button type="button" className="tus-btn tus-btn--main" onClick={() => go(true)}>🔄 Swap it</button>}
            </span>
          )}
        </div>
      </section>
      <DuoNotice duo={duo} />
      {asking && (
        <DuoQuestion
          key={`${breakKey}:${mine}`} duo={duo} game="tussle" activity="stars" title="Win stars!"
          note={`Question ${mine + 1} of ${QUESTIONS}`} reward={mine === 0 ? '2 stars!' : 'Stars!'}
          onDone={(r) => { if (!r) input({ skip: 1 }); nextQuestion(); }}
        />
      )}
      {duo.friends && <DuoCheers duo={duo} />}
      {over && view?.p === 'over' && (
        <div className="tus-over">
          {duo.friends ? (
            <section className="tus-panelcard" role="dialog" aria-labelledby="tus-over">
              <h2 id="tus-over">{over.won === 'me' ? '🎉 You win!' : over.won === 'draw' ? '🤝 A draw!' : `${theirName} wins!`}</h2>
              <p>{endWords(over, theirName, goal)}</p>
              <DuoAgain duo={duo} onLeave={leave} />
            </section>
          ) : end?.(over, duo.again, duo)}
        </div>
      )}
      {duo.friends && <DuoWait duo={duo} pick={look} title="Tower Tussle" onLeave={leave} />}
    </div>
  );
}

/** How a match ended, in a sentence. */
export function endWords(e: MatchEnd, name: string, goal: number): string {
  if (e.won === 'draw') return 'Exactly the same height. So close!';
  if (e.theirTower === 0) return `You knocked ${name}’s tower flat in ${e.rounds} rounds!`;
  if (e.tower === 0) return `${name} knocked your tower flat. Watch that wall!`;
  if (e.won === 'me') return e.tower >= goal ? `Your tower reached the finish line in ${e.rounds} rounds!` : 'The sun went down and your tower was taller.';
  return e.theirTower >= goal ? `${name} got to the finish line first.` : `The sun went down and ${name}’s tower was taller.`;
}
export const rivalGoal = (rival: number) => LANDS[RIVALS[rival].land].goal;
