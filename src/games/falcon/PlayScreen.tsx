/**
 * The flight (docs/FALCON-PLAN.md sections 1 and 6): a full-window canvas, a fixed 60 Hz step loop, the shield, stars and
 * bombs in side panels (or across the top on a phone), the shared question pop-up at every supply crate, and Kea's guide.
 *
 * The rules step 60 times a second whatever the screen does (real time is added up and spent in 1/60 s steps). Every step's
 * input (makeMask: the plane's target point, the bomb button, whether a finger is down) is recorded, and the list goes to the
 * server on finish, which replays it with its own crate marks (shared/falcon/engine.ts replayFlight). Steps are skipped only
 * while nothing can happen: before the first touch, while paused, and while a crate's question is open; a skipped step is
 * never recorded, so the replay sees exactly the steps played here.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { ENDLESS, FIELD_H, PLANE_SPEED, SHIELD_BY_LEVEL, STEPS_PER_SECOND } from '../../../shared/falcon/config';
import {
  bombFlash, bombsLeft, encodeInputs, gunLevel, laserBeam, makeMask, newFlight, resolveCrate, shieldFraction, stepFlight,
  type FlightEvent, type FlightState,
} from '../../../shared/falcon/engine';
import { GEAR } from '../../../shared/falcon/gear';
import { courseFor, RUSH_BOSSES } from '../../../shared/falcon/modes';
import { buildCourse, WAVES, type Course } from '../../../shared/falcon/waves';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { FirstTimeTip } from '../../kit';
import { useSound } from '../../sound';
import { playSound, type GameSound } from '../sounds';
import { laserHum, sfx, type FalconSfx } from './sfx';
import { useMusic } from '../classlive/music';
import { preload } from './art';
import type { FalconBackend, FinishReply, StartReply } from './api';
import { Fx } from './effects';
import { KeaFace, KeaSays } from './Kea';
import { layoutFor, Scene, type Layout } from './renderer';
import { storyKey } from './hints';
import { clock, KEA, KEA_CHEER, KEA_HAZARD, KEA_MODE, KEA_ROBOT, KEA_STORY, PRIZE_LINE, PRIZE_SUB, SHORT } from './words';

const STEP_MS = 1000 / STEPS_PER_SECOND;
const MAX_STEPS_A_FRAME = 5;
/** How far above a finger the plane sits (field units), so a hand never covers it. */
export const FINGER_OFFSET = 1.6;

const shown = (q: PublicQuestion): ShownQuestion => ({ id: q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels, maxLength: q.maxLength, input: q.input, figure: q.figure });

/** "6 × 7 = 42" from the question's parts, putting the answer where the question mark was. */
export function factText(parts: readonly string[], answer: number): string {
  if (!Number.isFinite(answer)) return '';
  return parts.some((p) => p.includes('?')) ? parts.map((p) => p.replace('?', String(answer))).join(' ') : `${parts.join(' ')} = ${answer}`;
}

/** The pupil's hands: a finger or mouse button down (the field point it is on) and the keys held. */
export class Hands {
  down = false;
  /** Where the plane should fly, in field units (already lifted above a finger). */
  x = 0;
  y = 0;
  keys = new Set<string>();
  /** Steps the bomb bit stays on after a press (the rules fire on the step it turns on). */
  bombSteps = 0;
  pressBomb(): void {
    this.bombSteps = 3;
  }
  clear(): void {
    this.down = false;
    this.keys.clear();
    this.bombSteps = 0;
  }
  /** One step's input. With a key held, the target is one unit ahead of the plane, so it flies at full speed that way. */
  mask(plane: { x: number; y: number }): number {
    const bomb = this.bombSteps > 0;
    if (bomb) this.bombSteps--;
    if (this.down) return makeMask(this.x, this.y, bomb, true);
    const dx = (this.keys.has('right') ? 1 : 0) - (this.keys.has('left') ? 1 : 0);
    const dy = (this.keys.has('down') ? 1 : 0) - (this.keys.has('up') ? 1 : 0);
    if (dx || dy) {
      const len = Math.sqrt(dx * dx + dy * dy);
      return makeMask(plane.x + (dx / len) * 1.2, plane.y + (dy / len) * 1.2, bomb, true);
    }
    return makeMask(plane.x, plane.y, bomb, false);
  }
  get active(): boolean {
    return this.down || this.keys.size > 0;
  }
}

/** The key's direction word (arrows and W, A, S, D), or null. */
export function keyDirection(e: { key: string }): 'left' | 'right' | 'up' | 'down' | null {
  const k = e.key.toLowerCase();
  if (k === 'arrowleft' || k === 'a') return 'left';
  if (k === 'arrowright' || k === 'd') return 'right';
  if (k === 'arrowup' || k === 'w') return 'up';
  if (k === 'arrowdown' || k === 's') return 'down';
  return null;
}

type Pause = 'question' | 'menu' | 'end' | null;

/** What the flight keeps between frames (not React state: it changes 60 times a second). */
interface Game {
  state: FlightState;
  hands: Hands;
  masks: number[];
  crateRight: Array<boolean | undefined>;
  paused: Pause;
  started: boolean;
  time: number;
  shake: number;
  hurt: number;
  bank: number;
  lastX: number;
  limp: number | null;
  clear: number | null;
  reply: FinishReply | null | undefined;
  replied: boolean;
  finishing: boolean;
  cratesRight: number;
  introDone: boolean;
  seenCrate: boolean;
  lowShield: boolean;
  guideStep: 'hello' | 'fly' | 'done';
  flyTime: number;
  lastSound: Record<string, number>;
  /** When (g.time) Kea last showed a new-thing hint, so two never stack. */
  lastHint: number;
}

interface Hud {
  shield: number;
  maxShield: number;
  low: boolean;
  stars: number;
  bombs: number;
  gun: number;
  ready: boolean;
  boss: boolean;
  /** Modes: "Boss 3/10", or Endless Skies' time flown and the countdown to the next checkpoint. */
  mode: string;
  next: string;
}

/** The modes' HUD words for a state (empty for a wave). */
export function modeHud(course: Course, s: FlightState, maths: boolean): { mode: string; next: string } {
  if (course.mode === 'rush') return { mode: `Boss ${Math.min(RUSH_BOSSES.length, s.rushDown + (s.boss && !s.boss.beaten ? 1 : 0))}/${RUSH_BOSSES.length}`, next: '' };
  if (course.mode !== 'endless') return { mode: '', next: '' };
  const flown = Math.floor(s.step / STEPS_PER_SECOND);
  const every = ENDLESS.checkpoint / STEPS_PER_SECOND;
  const left = every - (flown % every);
  return { mode: clock(flown), next: maths && course.checkpointEvery > 0 && s.step < course.lengthSteps - ENDLESS.checkpoint ? `Checkpoint in ${clock(left)}` : '' };
}

export function PlayScreen({ backend, start, guide = false, talk = () => undefined, onGuideDone, seen, markSeen, onFinished, onLeave, autopilot, speed = 1 }: {
  backend: FalconBackend;
  /** Preview only: flies the plane by itself (the rules' bot) and how many times faster. */
  autopilot?: ((course: Course, s: FlightState) => { x: number; y: number; bomb: boolean }) | null;
  speed?: number;
  start: StartReply;
  /** The guided first go with Kea (wave 1). */
  guide?: boolean;
  /** Bella says a fixed line (voiceLines.ts). */
  talk?: (text: string) => void;
  onGuideDone?: (skipped: boolean) => void;
  /** First-time tips already seen ('crate', 'shield', 'bomb', 'boss'), and marking one seen. */
  seen?: (kind: string) => boolean;
  markSeen?: (kinds: string[]) => void;
  /** Null: the server couldn't check the flight. */
  onFinished: (reply: FinishReply | null) => void;
  onLeave: () => void;
}) {
  const course = useMemo(() => courseFor(start.wave, start.gentle, start.maths, start.seed) ?? buildCourse(WAVES[0], start.gentle), [start.wave, start.gentle, start.maths, start.seed]);
  const def = course.def;
  const mode = course.mode;
  const { soundOn } = useSound();
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const G = useRef<Game | null>(null);
  if (G.current === null) {
    G.current = {
      state: newFlight(course, start.loadout, { firstFlight: start.firstFlight, maths: start.maths }), hands: new Hands(), masks: [], crateRight: [],
      paused: null, started: false, time: 0, shake: 0, hurt: 0, bank: 0, lastX: 0, limp: null, clear: null, reply: undefined, replied: false,
      finishing: false, cratesRight: 0, introDone: false, seenCrate: false, lowShield: false, guideStep: guide ? 'hello' : 'done', flyTime: 0, lastSound: {}, lastHint: -99,
    };
  }
  const [hud, setHud] = useState<Hud>({ shield: start.loadout.shield, maxShield: SHIELD_BY_LEVEL[start.loadout.shield - 1] ?? 100, low: false, stars: 0, bombs: start.loadout.bombs, gun: start.loadout.guns, ready: true, boss: false, ...modeHud(course, G.current.state, start.maths) });
  const [layout, setLayout] = useState<Layout>(() => layoutFor(390, 844));
  const [question, setQuestion] = useState<{ q: PublicQuestion; index: number } | null>(null);
  const [menu, setMenu] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const [tip, setTip] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ text: string; sub?: string; key: number; kind: 'good' | 'boss' | 'plain' } | null>(null);
  const [saving, setSaving] = useState<'saving' | 'failed' | null>(null);
  const [savingWhy, setSavingWhy] = useState('');
  const [announce, setAnnounce] = useState('');
  const [guiding, setGuiding] = useState(guide);
  const [boss, setBoss] = useState(false);
  const guidingRef = useRef(guide);
  const talkRef = useRef(talk);
  talkRef.current = talk;
  const bubbleTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const tipTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const bannerTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const touchy = useMemo(() => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, []);
  const onFinishedRef = useRef(onFinished);
  onFinishedRef.current = onFinished;
  const sendRef = useRef<(() => Promise<void>) | null>(null);

  // The boss track plays while a boss is on screen (the hub's GameMusic plays the wave track the rest of the time).
  useMusic(boss ? 'game-falcon-boss' : null, soundOn);

  const say = (text: string, ms = 5000) => {
    talkRef.current(text);
    setBubble(text);
    setAnnounce(text);
    clearTimeout(bubbleTimer.current);
    if (ms) bubbleTimer.current = setTimeout(() => setBubble(null), ms);
  };
  // Tips shown this flight: the seen list from the parent updates a render later, so without this a tip checked every frame
  // (the bomb tip) came straight back after Got it / X (James, 17 Dec 2026).
  const tipsShown = useRef(new Set<string>());
  const showTip = (kind: string, text: string) => {
    if (tipsShown.current.has(kind) || seen?.(kind)) return;
    tipsShown.current.add(kind);
    markSeen?.([kind]);
    talkRef.current(text);
    setTip(text);
    clearTimeout(tipTimer.current);
    tipTimer.current = setTimeout(() => setTip(null), 6500);
  };
  const showBanner = (text: string, kind: 'good' | 'boss' | 'plain', sub?: string, ms = 1700) => {
    setBanner({ text, sub, kind, key: Date.now() });
    clearTimeout(bannerTimer.current);
    bannerTimer.current = setTimeout(() => setBanner(null), ms);
  };
  const skipGuide = () => {
    guidingRef.current = false;
    setGuiding(false);
    (G.current as Game).guideStep = 'done';
    say(KEA.skipped, 3500);
    onGuideDone?.(true);
  };

  // Keys: arrows or W, A, S, D to fly, B or Shift for a bomb, P or Esc to pause.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const g = G.current as Game;
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (g.paused === 'question') return;
      const k = e.key.toLowerCase();
      if (k === 'p' || k === 'escape') {
        e.preventDefault();
        if (g.paused === 'menu') {
          g.paused = null;
          setMenu(false);
        } else if (g.paused === null && g.clear === null && g.limp === null) {
          g.paused = 'menu';
          g.hands.clear();
          setMenu(true);
        }
        return;
      }
      if (g.paused) return;
      if (k === 'b' || k === 'shift') {
        e.preventDefault();
        g.hands.pressBomb();
        return;
      }
      const dir = keyDirection(e);
      if (!dir) return;
      if (t && /^(BUTTON|A)$/.test(t.tagName)) t.blur();
      e.preventDefault();
      g.hands.keys.add(dir);
    };
    const up = (e: KeyboardEvent) => {
      const dir = keyDirection(e);
      if (dir) (G.current as Game).hands.keys.delete(dir);
    };
    const clear = () => (G.current as Game).hands.clear();
    const hide = () => {
      const g = G.current as Game;
      if (document.hidden && g.paused === null && g.clear === null && g.limp === null) {
        g.paused = 'menu';
        g.hands.clear();
        setMenu(true);
      }
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', clear);
    document.addEventListener('visibilitychange', hide);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', clear);
      document.removeEventListener('visibilitychange', hide);
    };
  }, []);

  // The loop.
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const c2d = canvas?.getContext('2d');
    if (!canvas || !stage || !c2d) return;
    const g = G.current as Game;
    const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = new Scene(course);
    const fx = new Fx(reduced);
    preload(['hero/falcon', 'hero/falcon-bank', 'hero/wingmate', 'items/crate', 'items/star', 'guide/kea']);
    const resize = () => {
      const r = stage.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(r.width));
      const h = Math.max(1, Math.round(r.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      scene.resize(w, h, dpr);
      setLayout((o) => (o.w === w && o.h === h ? o : scene.layout));
    };
    resize();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
    ro?.observe(stage);
    g.lastX = g.state.x;
    g.hands.x = g.state.x;
    g.hands.y = g.state.y;

    if (guide) say(touchy ? KEA.hello : KEA.helloKeys, 0);
    else if (mode) say(mode === 'rush' ? KEA_MODE.rushStart : KEA_MODE.endlessStart, 5000);
    else {
      // The first wave of a Far Islands area: one short story line from Kea (once, until the wave is cleared).
      const sk = storyKey(def.n, def.sector);
      if (sk && !seen?.(sk) && KEA_STORY[def.sector]) {
        markSeen?.([sk]);
        say(KEA_STORY[def.sector], 7000);
      }
    }

    // Pointer: the stage's canvas turns a finger or mouse point into the plane's target.
    const rect = () => stage.getBoundingClientRect();
    const point = (e: PointerEvent) => {
      const r = rect();
      const p = scene.toField(e.clientX - r.left, e.clientY - r.top);
      g.hands.x = p.x;
      g.hands.y = p.y - (e.pointerType === 'mouse' ? 0 : FINGER_OFFSET);
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest('[data-ffplay]') || g.paused) return;
      stage.setPointerCapture?.(e.pointerId);
      point(e);
      g.hands.down = true;
      e.preventDefault();
    };
    const onMove = (e: PointerEvent) => {
      if (g.hands.down) point(e);
    };
    const onUp = () => {
      g.hands.down = false;
    };
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerup', onUp);
    stage.addEventListener('pointercancel', onUp);
    stage.addEventListener('lostpointercapture', onUp);

    const play = (s: GameSound, gap = 0.08) => {
      if (!soundRef.current) return;
      if (g.time - (g.lastSound[s] ?? -1) < gap) return;
      g.lastSound[s] = g.time;
      playSound(s);
    };
    // Falcon Flight's own made-in-code sounds (sfx.ts): the sound switch is checked here, the limiter is there.
    const snd = (name: FalconSfx, vol = 1, pitch = 1) => {
      if (soundRef.current) sfx(name, { vol, pitch });
    };
    const warned = new Set<number>();
    let prevCd = { gun: g.state.gunCd, special: g.state.specialCd, wing: g.state.wingCd, tail: g.state.tailCd };
    const shake = (amount: number) => {
      if (!reduced) g.shake = Math.max(g.shake, amount);
    };

    const onEvent = (ev: FlightEvent) => {
      const s = g.state;
      switch (ev.type) {
        case 'shot':
          fx.muzzle(ev.x, ev.y + 0.3);
          break;
        case 'hit':
          fx.hit(ev.x, ev.y);
          if (ev.kind === 'shielded') snd('shieldPing');
          break;
        case 'pop': {
          const big = ev.kind === 'carrier' || ev.kind === 'shooter' || ev.kind === 'tank' || ev.kind === 'boat' || ev.kind === 'turret';
          fx.pop(ev.x, ev.y, big);
          snd(ev.kind === 'carrier' ? 'blastHuge' : big ? 'popBig' : 'popSmall');
          if (ev.kind === 'carrier') shake(0.2);
          break;
        }
        case 'star':
          fx.stars(ev.x, ev.y, ev.amount ?? 1);
          if ((ev.amount ?? 0) >= 10) fx.text(ev.x, ev.y - 0.3, `+${ev.amount}`, '#ffe680', true);
          snd('star', (ev.amount ?? 1) >= 10 ? 1.3 : 1);
          break;
        case 'bomb':
          fx.ring(ev.x, ev.y, '#ffffff', 9);
          fx.streaks(ev.x, ev.y, '#fff3a0', 24, 12);
          shake(0.5);
          snd('bomb');
          showBanner(SHORT.bombed, 'plain', undefined, 900);
          break;
        case 'plane-hit':
          fx.shieldCrackle();
          g.hurt = 1;
          shake(ev.kind === 'ram' ? 0.35 : 0.2);
          snd('hurt');
          break;
        case 'boss-in':
          g.introDone = true;
          setBoss(true);
          showBanner(ev.name ?? 'Boss', 'boss', 'Boss!', 2600);
          talkRef.current(ev.name ?? '');
          if (!guidingRef.current) setTimeout(() => showTip('boss', KEA.boss), 2700);
          snd('bossSiren');
          break;
        case 'boss-part':
          fx.pop(ev.x, ev.y, true);
          shake(0.3);
          snd('blastHuge', 0.9);
          break;
        case 'boss-phase':
          fx.ring(ev.x, ev.y, '#ffd23a', 4);
          shake(0.3);
          snd('bossPhase');
          break;
        case 'boss-down':
          fx.firework(ev.x, ev.y, '#ffd23a');
          fx.firework(ev.x - 1.4, ev.y - 0.8, '#7be0ff');
          fx.firework(ev.x + 1.4, ev.y + 0.6, '#ff8fd0');
          shake(0.7);
          showBanner(SHORT.bossBeaten, 'boss', undefined, 2200);
          // A Far Islands boss gets Kea's cheer (the Swarm Queen's is the happy ending); the others the plain line.
          if (mode === 'rush') {
            if (s.rushDown < RUSH_BOSSES.length) setTimeout(() => say(KEA_MODE.rushNext, 3500), 1400);
          } else if (ev.kind && KEA_CHEER[ev.kind] && !guidingRef.current) setTimeout(() => say(KEA_CHEER[ev.kind as string], 6500), 1400);
          else talkRef.current(SHORT.bossBeaten);
          setBoss(false);
          snd('bossDown');
          break;
        case 'burst':
          fx.burst(ev.x, ev.y, '#ff8a3a', 12, 4);
          snd('popBig');
          break;
        case 'zap':
          // A lightning column strikes (it flashed for a second first).
          shake(0.25);
          snd('bossPhase', 0.8, 1.4);
          break;
        case 'alarm':
          // Seen by a searchlight: more drones are coming.
          fx.ring(ev.x, ev.y, '#ff5a46', 2);
          snd('warn');
          break;
        case 'heal':
          snd('heal');
          break;
        case 'surface':
          snd('warn', 0.7, 0.75);
          break;
        case 'crate': {
          if (ev.pending) {
            snd(ev.prize === 'gate' ? 'checkpoint' : 'crateOpen');
            break;
          }
          const prize = ev.prize ?? 'guns';
          if (prize === 'gate' && !ev.right) {
            // A checkpoint answered wrong: no bonus, nothing lost.
            showBanner(KEA_MODE.checkpointWrong, 'plain', undefined, 1500);
            talkRef.current(KEA_MODE.checkpointWrong);
            snd('crateWrong');
          } else if (ev.right) {
            g.cratesRight++;
            fx.streaks(ev.x, ev.y, '#ffd23a', 20, 8);
            fx.ring(ev.x, ev.y, '#ffd23a', 2.5);
            showBanner(PRIZE_LINE[prize], 'good', PRIZE_SUB[prize]);
            talkRef.current(PRIZE_LINE[prize]);
            setAnnounce(PRIZE_LINE[prize]);
            snd('crateOpen');
            setTimeout(() => snd('crateRight'), 140);
            if (prize === 'shield') setTimeout(() => snd('shieldUp'), 500);
          } else {
            showBanner(SHORT.crateStars, 'plain', undefined, 1500);
            snd('crateWrong');
          }
          break;
        }
        case 'flyoff':
          if (g.clear === null) {
            g.clear = 0;
            const line = mode === 'rush' ? KEA_MODE.rushDone : mode === 'endless' ? KEA_MODE.endlessDone : SHORT.clear;
            showBanner(line, 'good', undefined, 2400);
            talkRef.current(line);
            fx.confetti(9, ['#ffd23a', '#ff8f24', '#7be0ff', '#ff8fd0', '#9bf06a']);
            play('win');
          }
          break;
        case 'limp':
          if (g.limp === null) {
            g.limp = 0;
            showBanner(SHORT.limped, 'plain', undefined, 1800);
            talkRef.current(SHORT.limped);
            play('end');
          }
          break;
        default:
          break;
      }
      void s;
    };

    const resolve = (right: boolean) => {
      const evs = resolveCrate(course, g.state, right);
      for (const e of evs) onEvent(e);
    };
    resolveRef.current = (right: boolean) => {
      g.crateRight[g.state.pendingCrate?.index ?? 0] = right;
      resolve(right);
      g.hands.clear();
      g.hands.x = g.state.x;
      g.hands.y = g.state.y;
    };

    const finish = () => {
      if (g.finishing) return;
      g.finishing = true;
      g.paused = 'end';
      g.hands.clear();
      setSaving('saving');
      const send = () =>
        backend.finish(start.seed, encodeInputs(g.masks)).then(
          (r) => {
            g.reply = r;
            setSaving(null);
          },
          (e: unknown) => {
            setSavingWhy((e as { code?: string } | null)?.code === 'busy' ? 'The server is busy. Try again in a moment.' : 'Check the internet, then try again.');
            setSaving('failed');
          },
        );
      sendRef.current = send;
      void send();
      // The guided first go is marked done by the server when the flight finishes.
      guidingRef.current = false;
    };

    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let autoHold = { x: 0, y: 0, bomb: false };
    const frame = (now: number) => {
      const real = Math.min(0.1, (now - last) / 1000);
      last = now;
      g.time += real;
      const s = g.state;

      if (!g.paused && s.outcome === 'flying') {
        acc += real * 1000 * speed;
        let steps = 0;
        while (acc >= STEP_MS && steps < MAX_STEPS_A_FRAME * speed && !g.paused && s.outcome === 'flying') {
          acc -= STEP_MS;
          steps++;
          let mask: number;
          if (autopilot) {
            if (s.step % 4 === 0) autoHold = autopilot(course, s);
            mask = makeMask(autoHold.x, autoHold.y, autoHold.bomb && s.step % 4 === 0, true);
            g.started = true;
          } else {
            // Nothing happens before the first touch: those steps aren't played (or sent).
            if (!g.started && !g.hands.active) continue;
            g.started = true;
            mask = g.hands.mask(s);
          }
          g.masks.push(mask);
          const events = stepFlight(course, s, mask, { maths: start.maths, crateRight: g.crateRight });
          // Your guns: each time a gun's cooldown starts over, it just fired.
          if (s.gunCd > prevCd.gun) snd('gun', 1);
          if (s.specialCd > prevCd.special) {
            const sp = s.loadout.special;
            if (sp === 'rockets') snd('rocket');
            else if (sp === 'spread') snd('spread');
            else if (sp === 'homing') snd('homing');
          }
          if (s.tailCd > prevCd.tail) snd('tail', 0.9);
          if (s.wingCd > prevCd.wing) snd('wing', 0.5);
          prevCd = { gun: s.gunCd, special: s.specialCd, wing: s.wingCd, tail: s.tailCd };
          // A hazard's warning starts: one blip each.
          for (const h of s.hazards) {
            if (h.warn > 0 && !warned.has(h.id)) {
              warned.add(h.id);
              if (h.kind !== 'searchlight') snd('warn');
            }
          }
          for (const ev of events) onEvent(ev);
          if (s.pendingCrate) {
            const p = s.pendingCrate;
            const q = start.maths ? start.crates[p.index] : undefined;
            if (!q) {
              g.crateRight[p.index] = true;
              resolve(true);
            } else {
              g.paused = 'question';
              g.hands.clear();
              setQuestion({ q, index: p.index });
              const line = p.prize === 'gate' ? KEA_MODE.checkpoint : KEA.paused;
              if (guidingRef.current && g.guideStep !== 'done') say(line, 0);
              else talkRef.current(line);
              setAnnounce(line);
            }
            break;
          }
        }
        if (steps >= MAX_STEPS_A_FRAME * speed) acc = 0;
      } else acc = 0;

      if (s.outcome !== 'flying') finish();
      laserHum(soundRef.current && laserBeam(s) !== null && g.started && !g.paused);

      // Guide steps and first-time tips.
      if (guidingRef.current && g.guideStep === 'hello' && g.started) {
        g.guideStep = 'fly';
        setBubble(null);
      }
      if (g.started && !g.paused) g.flyTime += real;
      if (guidingRef.current && g.guideStep === 'fly' && g.flyTime > 2) {
        g.guideStep = 'done';
        say(KEA.guns, 5000);
      }
      const crateIn = s.foes.some((f) => f.kind === 'crate' && f.y > 0.3);
      if (crateIn && !g.seenCrate) {
        g.seenCrate = true;
        if (guidingRef.current) say(KEA.crate, 6000);
        else showTip('crate', KEA.crate);
      }
      if (!g.lowShield && s.outcome === 'flying' && shieldFraction(s) < 0.4) {
        g.lowShield = true;
        snd('lowShield');
        if (guidingRef.current) say(KEA.shield, 5000);
        else showTip('shield', KEA.shield);
      }
      if (g.flyTime > 6 && bombsLeft(s) > 0 && !guidingRef.current) showTip('bomb', KEA.bomb);
      // The first time each new robot or hazard shows up (Far Islands): Kea's hint, one at a time.
      if (!guidingRef.current && g.started && !g.paused && g.time - g.lastHint > 8) {
        let key: string | null = null;
        let text = '';
        const hintFor = (k: string, t: string | undefined) => {
          if (key === null && t && !seen?.(k)) {
            key = k;
            text = t;
          }
        };
        for (const f of s.foes) {
          if (f.hp <= 0) continue;
          if (f.wait > 0) hintFor('robot-below', KEA_ROBOT.below);
          else if (f.y > 0.2 && f.y < FIELD_H - 0.2) hintFor(`robot-${f.kind}`, KEA_ROBOT[f.kind]);
        }
        for (const h of s.hazards) hintFor(`hazard-${h.kind}`, KEA_HAZARD[h.kind]);
        if (key) {
          g.lastHint = g.time;
          showTip(key, text);
        }
      }

      // Effects clocks.
      g.shake = Math.max(0, g.shake - real);
      g.hurt = reduced ? 0 : Math.max(0, g.hurt - real * 2.4);
      const vx = (s.x - g.lastX) / Math.max(real, 0.001) / PLANE_SPEED;
      g.lastX = s.x;
      g.bank += (Math.max(-1, Math.min(1, vx)) - g.bank) * Math.min(1, real * 10);
      if (g.limp !== null) {
        g.limp += real;
        if (Math.floor(g.limp * 20) !== Math.floor((g.limp - real) * 20)) fx.puff(s.x, s.y + g.limp * 2.2, '#4a4455', 2);
      }
      if (g.clear !== null) g.clear += real;
      fx.update(real, { x: s.x, y: s.y }, g.time);
      // Engine puff behind the plane.
      if (s.outcome === 'flying' && !reduced && Math.floor(g.time * 20) !== Math.floor((g.time - real) * 20)) fx.trail(s.x, s.y + 0.62);

      if (g.finishing && g.reply !== undefined && !g.replied) {
        const wait = g.clear !== null ? 2.0 : g.limp !== null ? 1.8 : 0;
        if ((g.clear ?? g.limp ?? 0) >= wait) {
          g.replied = true;
          onFinishedRef.current(g.reply);
        }
      }

      const sh = g.shake * scene.T * 0.5;
      scene.draw(c2d, {
        state: s, time: g.time, shakeX: sh ? (Math.random() - 0.5) * sh : 0, shakeY: sh ? (Math.random() - 0.5) * sh : 0, fx, bank: g.bank,
        arrowCrate: (guidingRef.current || !seen?.('crate')) && !g.paused,
        bombWhite: reduced ? 0 : bombFlash(s) * 0.85, hurt: g.hurt, limp: g.limp,
      });

      const stars = s.starsGot;
      const shield = Math.max(0, Math.round(s.shield));
      const low = shieldFraction(s) < 0.4;
      const bombs = bombsLeft(s);
      const gun = gunLevel(s);
      const ready = !g.started;
      const onBoss = s.boss !== null && !s.boss.beaten;
      const m = modeHud(course, s, start.maths);
      setHud((o) => (o.stars === stars && o.shield === shield && o.low === low && o.bombs === bombs && o.gun === gun && o.ready === ready && o.boss === onBoss && o.maxShield === s.maxShield
        && o.mode === m.mode && o.next === m.next ? o : { shield, maxShield: s.maxShield, low, stars, bombs, gun, ready, boss: onBoss, ...m }));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      laserHum(false);
      cancelAnimationFrame(raf);
      ro?.disconnect();
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerup', onUp);
      stage.removeEventListener('pointercancel', onUp);
      stage.removeEventListener('lostpointercapture', onUp);
      clearTimeout(bubbleTimer.current);
      clearTimeout(tipTimer.current);
      clearTimeout(bannerTimer.current);
    };
    // The flight is made once for this start reply.
  }, []);
  const resolveRef = useRef<(right: boolean) => void>(() => undefined);

  const g = G.current as Game;
  const openMenu = () => {
    if (g.paused === 'question' || g.clear !== null || g.limp !== null || g.paused === 'end') return;
    g.paused = 'menu';
    g.hands.clear();
    setMenu(true);
  };
  const resume = () => {
    g.paused = null;
    setMenu(false);
  };
  const bomb = () => {
    if (!g.paused) g.hands.pressBomb();
  };

  const q = question?.q;
  const wide = layout.panels;
  const special = start.loadout.special ? GEAR.find((x) => x.id === start.loadout.special) : null;
  const shieldPct = Math.round((hud.shield / hud.maxShield) * 100);

  return (
    <div className="ff-play" ref={rootRef} data-boss={boss || undefined} data-layout={wide ? 'panels' : 'tight'} style={{ ['--ff-side' as string]: `${Math.max(0, layout.ox)}px` }}>
      <div className="ff-stage" ref={stageRef}>
        <canvas ref={canvasRef} className="ff-canvas" role="img" aria-label={`${def.name}. Drag to fly, or use the arrow keys.`} />
      </div>

      <div className="ff-hud ff-hud--left" data-ffplay>
        <div className={`ff-shield${hud.low ? ' ff-shield--low' : ''}`} role="meter" aria-label="Shield" aria-valuemin={0} aria-valuemax={hud.maxShield} aria-valuenow={hud.shield}>
          <span className="ff-shield__label">Shield</span>
          <span className="ff-shield__bar"><span className="ff-shield__fill" style={{ width: `${shieldPct}%` }} /></span>
          <span className="ff-shield__n">{hud.shield}</span>
        </div>
        <span className="ff-chip ff-chip--stars" aria-label={`${hud.stars} stars this flight`}><span className="ff-ico ff-ico--star" aria-hidden="true" />{hud.stars}</span>
        <span className="ff-chip ff-chip--weapon" aria-label={`Guns level ${hud.gun}${special ? `, ${special.name} level ${start.loadout.specialLevel}` : ''}`}>
          <span aria-hidden="true">🔫</span> {hud.gun}{special ? <> <span aria-hidden="true">+</span> {special.name.split(' ')[0]} {start.loadout.specialLevel}</> : null}
        </span>
        {start.gentle && <span className="ff-chip" title="Gentle mode" aria-label="Gentle mode">🪶</span>}
        {hud.mode && <span className="ff-chip ff-chip--mode" aria-label={mode === 'endless' ? `Flown ${hud.mode}` : hud.mode}>{mode === 'endless' ? '⏱️ ' : '👑 '}{hud.mode}</span>}
        {hud.next && <span className="ff-chip ff-chip--next">{hud.next}</span>}
      </div>
      <div className="ff-hud ff-hud--right" data-ffplay>
        {guiding && <button type="button" className="ff-btn ff-btn--small ff-btn--ghost" onClick={skipGuide}>Skip guide</button>}
        <button type="button" className="ff-btn ff-btn--small" onClick={openMenu} aria-label="Pause"><span aria-hidden="true">⏸</span> Pause</button>
        <button type="button" className="ff-bombbtn" onClick={bomb} disabled={hud.bombs === 0} aria-label={`Bomb, ${hud.bombs} left`} data-ffplay>
          <span aria-hidden="true">💣</span><span className="ff-bombbtn__n">{hud.bombs}</span><span className="ff-bombbtn__word">Bomb</span>
        </button>
      </div>

      {hud.ready && !guiding && !menu && !question && (
        <div className="ff-start" aria-hidden="true">
          <span className="ff-start__title">{def.name}</span>
          <span className="ff-start__sub">{touchy ? 'Touch and drag to take off' : 'Hold the mouse or press an arrow key to take off'}</span>
        </div>
      )}
      {banner && (
        <div key={banner.key} className={`ff-banner ff-banner--${banner.kind}`} role="status">
          <span className="ff-banner__text">{banner.text}</span>
          {banner.sub && <span className="ff-banner__sub">{banner.sub}</span>}
        </div>
      )}
      <div className="ff-talk">
        {bubble && <KeaSays text={bubble} onSkip={guiding ? skipGuide : undefined} />}
        {tip && !bubble && (
          <FirstTimeTip prefix="ff" who="Kea" face={<KeaFace size={44} />} say={tip} n={0} of={1} nextLabel="Next" lastLabel="Got it" closeLabel="Close the tip" onNext={() => setTip(null)} onClose={() => setTip(null)} />
        )}
      </div>

      {menu && (
        <div className="ff-confirm" role="dialog" aria-label="Paused" data-ffplay>
          <div className="ff-confirm__box">
            <p><strong>Paused</strong></p>
            <p>Take a breath. The flight waits for you.</p>
            <div className="ff-row">
              <button type="button" className="ff-btn ff-btn--play" onClick={resume} autoFocus>Keep flying</button>
              <button type="button" className="ff-btn ff-btn--ghost" onClick={onLeave}>Leave (not saved)</button>
            </div>
          </div>
        </div>
      )}
      {saving === 'failed' && (
        <div className="ff-confirm" role="alertdialog" aria-label="Couldn’t save" data-ffplay>
          <div className="ff-confirm__box">
            <p><strong>Your flight couldn’t be saved.</strong></p>
            <p>{savingWhy}</p>
            <div className="ff-row">
              <button type="button" className="ff-btn ff-btn--play" autoFocus onClick={() => { setSaving('saving'); void sendRef.current?.(); }}>Try again</button>
              <button type="button" className="ff-btn ff-btn--ghost" onClick={onLeave}>Map</button>
            </div>
          </div>
        </div>
      )}
      <p className="ff-sr" aria-live="polite">{announce}</p>

      {q && question && (
        <QuestionModal
          question={shown(q)}
          title={g.state.pendingCrate?.prize === 'gate' ? 'Checkpoint!' : 'Supply drop!'}
          note={g.state.pendingCrate?.prize === 'gate' ? 'The game is paused. A right answer tops up your shield and gives bonus stars. A wrong one just lets you fly on.' : 'The game is paused. A right answer opens the crate’s prize.'}
          spot="falcon"
          onSubmit={async (value, ms): Promise<MarkedAnswer> => {
            let r: { correct: boolean; answer: number };
            try {
              r = await backend.answer(start.seed, q.slot, value, ms);
            } catch {
              // Not marked: it counts as not right (the server's replay sees no mark either).
              r = { correct: false, answer: NaN };
            }
            g.crateRight[question.index] = r.correct;
            const prize = g.state.pendingCrate?.prize;
            return {
              correct: r.correct, fact: factText(q.parts, r.answer), boxBefore: 0, boxAfter: 0, answer: r.answer,
              ...(r.correct && prize ? { reward: PRIZE_LINE[prize] } : {}),
            };
          }}
          onDone={(res) => {
            resolveRef.current(res.correct);
            g.paused = null;
            setQuestion(null);
            setBubble(null);
          }}
        />
      )}
    </div>
  );
}
