/**
 * One fight on the screen: the 3D view, everyone's damage and lives, the touch buttons, and the two maths moments that can
 * come up in it (Super power and the Comeback). The fight stands still whenever a question or a card is up.
 */
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { SUPER_AFTER_SECONDS, type Activity } from '../../../shared/bashers/config';
import { TurnPhoneCard } from '../../components/PhoneKit';
import { useMusic } from '../classlive/music';
import { MusicButton } from '../GameMusic';
import { ARENAS } from './engine/arenas';
import { Bot } from './engine/bot';
import { Fight, ITEM_WORDS, STEP, seeded, type FightEvent, type FightSetup, type Result } from './engine/sim';
import { chime, hear } from './engine/sounds';
import { portrait } from './engine/portraits';
import { TEAM_COLOURS, View } from './engine/view';
import { Controls } from './controls';

interface Card { id: number; name: string; pic: string; colour: string; pct: number; lives: number; score: number; out: boolean; you: boolean; friend: boolean }
interface Hud { cards: Card[]; time: number; power: number; superFor: number }

export interface FightProps {
  setup: FightSetup;
  title: string;
  goal: string;
  /** Maths moments on (the adventure and one-player quick battles). */
  moments: boolean;
  /** The preview only: lets a test drive the fight (window.__bashers). */
  debug: boolean;
  first: boolean;
  paused: boolean;
  soundOn: boolean;
  onSound: (on: boolean) => void;
  ask: (activity: Activity) => Promise<boolean>;
  onDone: (r: Result) => void;
  onQuit: () => void;
}

/** Is this a touch screen (or has it just been touched)? A Chromebook with both shows the buttons after the first touch. */
function useTouch(): boolean {
  const [touch, setTouch] = useState(() => window.matchMedia('(pointer: coarse)').matches);
  useEffect(() => {
    const on = (e: PointerEvent) => { if (e.pointerType === 'touch') setTouch(true); };
    const off = (e: KeyboardEvent) => { if (/^(Arrow|Key[WASDFGHJKL]$)/.test(e.code)) setTouch(false); };
    window.addEventListener('pointerdown', on, true);
    window.addEventListener('keydown', off, true);
    return () => {
      window.removeEventListener('pointerdown', on, true);
      window.removeEventListener('keydown', off, true);
    };
  }, []);
  return touch;
}

const damageColour = (pct: number) => (pct < 40 ? '#ffffff' : pct < 80 ? '#ffe14d' : pct < 130 ? '#ff9a3c' : '#ff5a5a');

export function FightScreen({ setup, title, goal, moments, debug, first, paused, soundOn, onSound, ask, onDone, onQuit }: FightProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const fightRef = useRef<Fight | null>(null);
  const controls = useRef<Controls | null>(null);
  const [hud, setHud] = useState<Hud | null>(null);
  const [count, setCount] = useState(3);
  const [note, setNote] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [asking, setAsking] = useState(false);
  const [canSuper, setCanSuper] = useState(false);
  const [comeback, setComeback] = useState(false);
  const [broken, setBroken] = useState(false);
  const [coach, setCoach] = useState(first ? 0 : -1);
  const superUsed = useRef(false);
  const touch = useTouch();
  const people = setup.fighters.filter((f) => f.human !== undefined).length;
  const hold = paused || menu || asking || comeback || count > 0;
  const holding = useRef(hold);
  holding.current = hold;
  const handlers = useRef({ onDone });
  handlers.current = { onDone };
  const boss = setup.mode === 'boss';
  useMusic(boss ? 'game-bashers-boss' : null, true);

  const say = useCallback((text: string) => {
    setNote(text);
    window.setTimeout(() => setNote((n) => (n === text ? null : n)), 1600);
  }, []);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const fight = new Fight(setup);
    fight.comeback = moments;
    fightRef.current = fight;
    const pads = new Controls(people > 1 ? 2 : 1);
    controls.current = pads;
    const seed = setup.seed ?? 1;
    const bots = fight.fighters.map((f) => (f.human >= 0 ? null : new Bot(fight, f.id, f.skill, seeded(seed * 31 + f.id))));
    let view: View;
    try {
      view = new View(el, fight, window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch {
      setBroken(true);
      return () => pads.dispose();
    }
    let auto: Bot | null = null;
    let frame = 0;
    let was = performance.now();
    let left = 0;
    let hudAt = 0;
    let ended = 0;
    let done = false;
    /** Moves the fight on by whole steps, and shows and sounds what happened. */
    const advance = (steps: number) => {
      const events: FightEvent[] = [];
      for (; steps > 0; steps--) {
        fight.fighters.forEach((f, i) => {
          const bot = bots[i];
          f.input = bot ? bot.next(STEP) : f.human === 0 && auto ? auto.next(STEP) : pads.read(f.human as 0 | 1);
        });
        fight.step();
        if (fight.events.length) events.push(...fight.events.splice(0));
      }
      if (events.length) {
        view.show(events);
        hear(events, 0);
        for (const e of events) {
          if (e.type === 'item' && fight.fighters[e.who].human >= 0) say(ITEM_WORDS[e.kind]);
          if (e.type === 'ko' && e.by === 0) say('Knock-out!');
        }
      }
      if (fight.waiting) setComeback(true);
      if (moments && !superUsed.current && fight.t > SUPER_AFTER_SECONDS && !fight.result) setCanSuper(true);
    };
    if (debug) {
      (window as unknown as Record<string, unknown>).__bashers = {
        fight, view, autopilot: (skill: number) => { auto = new Bot(fight, 0, skill, seeded(7)); },
        /** Plays on for some seconds at once, up to the end or the comeback card. */
        run: (seconds: number) => { for (let i = 0; i < seconds * 60 && !fight.result && !fight.waiting; i++) advance(1); },
      };
    }
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - was) / 1000);
      was = now;
      if (!holding.current && !document.hidden) {
        left = Math.min(left + dt, 0.1);
        const steps = Math.floor(left / STEP);
        left -= steps * STEP;
        advance(steps);
      }
      view.draw(dt);
      if (now - hudAt > 90) {
        hudAt = now;
        const me = fight.fighters[0];
        setHud({
          time: Math.ceil(fight.timeLeft()), power: 1 - me.cooldown / me.hero.special.cooldown, superFor: me.superFor,
          cards: fight.fighters.map((f) => ({
            id: f.id, name: f.human === 0 ? (people > 1 ? 'Player 1' : 'You') : f.human === 1 ? 'Player 2' : f.name, pic: portrait(f.hero.id, f.colour), colour: TEAM_COLOURS[f.human === 1 ? 2 : f.team % 8],
            pct: Math.round(f.pct), lives: f.lives, score: fight.score(f), out: f.out, you: f.human >= 0, friend: f.team === me.team && f.human < 0,
          })),
        });
      }
      if (fight.result && !done) {
        if (!ended) {
          ended = now;
          setCanSuper(false);
          chime(fight.result.win ? 'win' : 'lose');
        } else if (now - ended > 2300) {
          done = true;
          handlers.current.onDone(fight.result);
        }
      }
    };
    frame = requestAnimationFrame(loop);
    const resize = () => view.resize();
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      pads.dispose();
      view.dispose();
      fightRef.current = null;
    };
    // The fight is made once: this screen is given a new key for each fight.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 3, 2, 1, bash!
  useEffect(() => {
    if (count <= 0 || paused) return;
    chime('tick');
    const t = window.setTimeout(() => {
      setCount(count - 1);
      if (count === 1) {
        chime('go');
        say('Bash!');
      }
    }, 750);
    return () => window.clearTimeout(t);
  }, [count, paused, say]);

  // A held key or button is let go when anything covers the fight.
  useEffect(() => { if (hold) controls.current?.clear(); }, [hold]);

  const goSuper = useCallback(async () => {
    if (superUsed.current || asking || holding.current) return;
    superUsed.current = true;
    setCanSuper(false);
    setAsking(true);
    const right = await ask('power');
    setAsking(false);
    if (right) fightRef.current?.superPower(0);
  }, [ask, asking]);

  const goBack = async (yes: boolean) => {
    if (!yes) {
      fightRef.current?.settleComeback(false);
      setComeback(false);
      return;
    }
    setAsking(true);
    const right = await ask('heal');
    fightRef.current?.settleComeback(right);
    setComeback(false);
    setAsking(false);
  };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (asking || comeback || paused) return;
      if (e.code === 'Escape' || e.code === 'KeyP') setMenu((m) => !m);
      else if (e.code === 'Digit1' && canSuper) void goSuper();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [asking, comeback, paused, canSuper, goSuper]);

  // The first fight's three tips, each moving on once it has been done.
  useEffect(() => {
    if (coach < 0 || hold) return;
    const t = window.setInterval(() => {
      const f = fightRef.current;
      if (!f) return;
      const me = f.fighters[0];
      if ((coach === 0 && Math.abs(me.vx) > 3) || (coach === 1 && me.ground < 0 && me.jumps > 0) || (coach === 2 && me.move) || (coach === 3 && me.special >= 0)) setCoach(coach >= 3 ? -1 : coach + 1);
    }, 250);
    return () => window.clearInterval(t);
  }, [coach, hold]);
  const COACH = touch
    ? ['Slide the stick to run.', 'Tap Jump. Tap again in the air to jump higher!', 'Get close and tap Bash. Hold it for a big smash!', 'Tap Power for your special move.']
    : ['Run with the arrow keys or A and D.', 'Jump with the up arrow, W or Space. Press again in the air!', 'Get close and press J or F to bash. Hold for a big smash!', 'Press K or G for your special move.'];

  // ---- the touch stick and buttons
  const stick = useRef<{ id: number; x: number; y: number } | null>(null);
  const [knob, setKnob] = useState<{ x: number; y: number; dx: number; dy: number } | null>(null);
  const stickOn = (e: ReactPointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    stick.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    setKnob({ x: e.clientX, y: e.clientY, dx: 0, dy: 0 });
  };
  const stickMove = (e: ReactPointerEvent) => {
    const s = stick.current;
    if (!s || s.id !== e.pointerId || !controls.current) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    const d = Math.max(1, Math.hypot(dx, dy) / 46);
    controls.current.touch.x = dx / d / 46;
    controls.current.touch.y = -dy / d / 46;
    setKnob({ x: s.x, y: s.y, dx: dx / d, dy: dy / d });
  };
  const stickOff = (e: ReactPointerEvent) => {
    if (stick.current?.id !== e.pointerId) return;
    stick.current = null;
    setKnob(null);
    if (controls.current) controls.current.touch.x = controls.current.touch.y = 0;
  };
  const button = (b: 'jump' | 'bash' | 'power' | 'shield', label: string, icon: string, extra?: React.CSSProperties) => (
    <button
      type="button" className={`skb-pad skb-pad--${b}`} aria-label={label} style={extra}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); if (controls.current) controls.current.touch[b] = true; }}
      onPointerUp={() => { if (controls.current) controls.current.touch[b] = false; }}
      onPointerCancel={() => { if (controls.current) controls.current.touch[b] = false; }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span aria-hidden="true">{icon}</span><small>{label}</small>
    </button>
  );

  if (broken) {
    return (
      <div className="skb-cover"><div className="skb-card"><h2>No 3D here</h2><p>This device couldn’t start the 3D picture. Close some other tabs and try again.</p>
        <button type="button" className="skb-hbtn skb-hbtn--main" onClick={onQuit}>Back</button></div></div>
    );
  }

  return (
    <div className="skb-fight">
      <canvas ref={canvas} className="skb-canvas" />
      <div className="skb-hud">
        <div className="skb-cards">
          {hud?.cards.map((c) => (
            <div key={c.id} className={`skb-who${c.you ? ' skb-who--you' : ''}${c.out ? ' skb-who--out' : ''}`} style={{ borderColor: c.colour }}>
              {c.pic && <img src={c.pic} alt="" />}
              <span className="skb-who__words">
                <small>{c.friend ? `${c.name} 🤝` : c.name}</small>
                <b style={{ color: damageColour(c.pct) }}>{c.out ? 'Out' : `${c.pct}%`}</b>
                <span className="skb-who__lives">{setup.mode === 'rush' ? `⭐ ${c.score}` : setup.mode === 'survive' && !c.you ? '∞' : '♥'.repeat(Math.max(0, c.lives))}</span>
              </span>
            </div>
          ))}
        </div>
        <div className="skb-clock">
          <b className={hud && hud.time <= 10 ? 'skb-clock--soon' : ''} aria-label="Seconds left">{hud ? `${Math.floor(hud.time / 60)}:${String(hud.time % 60).padStart(2, '0')}` : ''}</b>
          <button type="button" className="skb-hbtn skb-hbtn--round" onClick={() => setMenu(true)} aria-label="Pause"><span className="skb-pauseicon" aria-hidden="true" /></button>
        </div>
      </div>

      {canSuper && !hold && (
        <button type="button" className="skb-super" onClick={() => void goSuper()}>⚡ Super power!{!touch && <small> press 1</small>}</button>
      )}
      {hud && hud.superFor > 0 && <div className="skb-superbar" aria-hidden="true"><i style={{ width: `${(hud.superFor / 12) * 100}%` }} /></div>}
      {note && <div className="skb-note" role="status">{note}</div>}
      {coach >= 0 && !hold && <div className="skb-coach" role="status">{COACH[coach]}</div>}
      {count > 0 && !paused && (
        <div className="skb-count">
          <p className="skb-count__title">{title}</p>
          <p>{goal}</p>
          <b key={count}>{count}</b>
          <p className="skb-count__tip">{ARENAS[setup.arena].name}: {ARENAS[setup.arena].tip}</p>
        </div>
      )}

      {touch && (
        <>
          <div className="skb-stick" onPointerDown={stickOn} onPointerMove={stickMove} onPointerUp={stickOff} onPointerCancel={stickOff}>
            <span className="skb-stick__base" style={knob ? { left: knob.x, top: knob.y, bottom: 'auto' } : undefined}><i style={knob ? { transform: `translate(${knob.dx}px, ${knob.dy}px)` } : undefined} /></span>
          </div>
          <div className="skb-pads">
            {button('shield', 'Shield', '🛡️')}
            {button('power', 'Power', '✨', { '--full': `${Math.round(Math.min(1, hud?.power ?? 0) * 100)}%` } as React.CSSProperties)}
            {button('jump', 'Jump', '⏫')}
            {button('bash', 'Bash', '👊')}
          </div>
        </>
      )}
      {!touch && hud && (
        <div className="skb-powerbar" aria-hidden="true"><span>Power</span><i><b style={{ width: `${Math.min(1, hud.power) * 100}%` }} /></i></div>
      )}

      {comeback && !asking && (
        <div className="skb-cover skb-cover--soft">
          <div className="skb-card skb-card--mid" role="dialog" aria-modal="true" aria-labelledby="skb-comeback">
            <h2 id="skb-comeback">Knocked out!</h2>
            <p>Want one more life?</p>
            <button type="button" className="double-offer" onClick={() => void goBack(true)} autoFocus>💖 Comeback!</button>
            <button type="button" className="double-skip" onClick={() => void goBack(false)}>No thanks</button>
          </div>
        </div>
      )}
      {menu && (
        <div className="skb-cover skb-cover--soft">
          <div className="skb-card skb-card--mid" role="dialog" aria-modal="true" aria-labelledby="skb-pause">
            <h2 id="skb-pause">Paused</h2>
            <p>{goal}</p>
            <p className="skb-keys">{touch ? 'Stick: run. Down: drop through a platform. Up with Bash: hit upwards. Shield with the stick: roll.' : people > 1
              ? 'Player 1: W A S D, F bash, G power, H shield. Player 2: arrows, J bash, K power, L shield.'
              : 'Arrows or W A S D to move. J or F bash, K or G power, L or H shield. Hold up or down with bash for other hits.'}</p>
            <div className="skb-card__btns">
              <button type="button" className="skb-hbtn" onClick={onQuit}>Leave the fight</button>
              <button type="button" className="skb-hbtn" aria-pressed={soundOn} onClick={() => onSound(!soundOn)}>{soundOn ? '🔊 Sound on' : '🔇 Sound off'}</button>
              <MusicButton className="skb-hbtn" />
              <button type="button" className="skb-hbtn skb-hbtn--main" onClick={() => setMenu(false)} autoFocus>Carry on</button>
            </div>
          </div>
        </div>
      )}
      <TurnPhoneCard want="landscape" game="bashers" />
    </div>
  );
}
