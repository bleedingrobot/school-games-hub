/**
 * The run (docs/NEONJUMP-PLAN.md sections 1 and 6): a full-window canvas, a fixed-step loop, the clock and items along the
 * top, touch buttons, and the shared question pop-up at stations and the boss pad.
 *
 * The physics steps 60 times a second whatever the screen does (real time is added up and spent in 1/60 s steps). Every
 * step's input (LEFT | RIGHT | JUMP) is recorded, and the list goes to the server on finish, which replays it with its
 * own marks (engine.ts replayRun). Steps are skipped only while nothing can happen: before the first key, and while the
 * question pop-up is open; a skipped step is never recorded, so the replay sees exactly the steps played here.
 */
import { useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { BUMP_PENALTY_STEPS, DOOR_BITS, DOOR_BONUS_STEPS, JUMP, LEFT, RIGHT, STATION_BONUS_STEPS, STEPS_PER_SECOND, STOMP_BITS } from '../../../shared/neonjump/config';
import { encodeInputs, newRun, stepRun, type RunState, type StepContext, type StepEvent } from '../../../shared/neonjump/engine';
import { buildCourse, levelById, LEVELS, tileAt, type Course } from '../../../shared/neonjump/levels';
import type { Progress } from '../../../shared/neonjump/collection';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { FirstTimeTip } from '../../kit';
import { useSound } from '../../sound';
import { playSound, type GameSound } from '../sounds';
import { useMusic } from '../classlive/music';
import { preload } from './art';
import type { DoorSign, FinishReply, NeonJumpBackend, StartReply } from './backend';
import { Fx } from './effects';
import { TRAIL, abacusWorn, rainbow } from './look';
import { PixelFace, PixelSays } from './Pixel';
import { Scene } from './renderer';
import { BOSS_NAMES, PIXEL, SHORT } from './words';

const STEP_MS = 1000 / STEPS_PER_SECOND;
const MAX_STEPS_A_FRAME = 5;

/** The pupil's buttons, held, with the jump gate: after a question closes, a held jump must be let go and pressed again. */
export class Pad {
  held = 0;
  /** Set when a question closes: JUMP is ignored until the button is let go. */
  gate = false;
  mask(): number {
    let m = this.held;
    if (this.gate) {
      if (m & JUMP) m &= ~JUMP;
      else this.gate = false;
    }
    return m;
  }
}

/** One physics step with this input, recorded first (exactly what the server replays). */
export function advance(course: Course, state: RunState, mask: number, masks: number[], ctx: StepContext): StepEvent[] {
  masks.push(mask);
  return stepRun(course, state, mask, ctx);
}

const shown = (q: PublicQuestion): ShownQuestion => ({ id: q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels, maxLength: q.maxLength, input: q.input, figure: q.figure, literacy: q.literacy });

/** "6 × 7 = 42" from the question's parts, putting the answer where the question mark was. */
export function factText(parts: readonly string[], answer: number): string {
  if (!Number.isFinite(answer)) return '';
  return parts.some((p) => p.includes('?')) ? parts.map((p) => p.replace('?', String(answer))).join(' ') : `${parts.join(' ')} = ${answer}`;
}

/** A door group's sign: the sum, or in literacy the word with its gap ("br__t"). */
const doorSign = (d: DoorSign | undefined): string | null => d?.parts.join(' ') ?? null;
/** What its doors show: numbers, or in literacy the letters to pick. */
const doorShows = (d: DoorSign | undefined): readonly (number | string)[] => d?.names ?? d?.labels ?? [];

type Pause = 'question' | 'leave' | 'end' | null;

/** What the run screen keeps between frames (not React state: it changes 60 times a second). */
interface Game {
  state: RunState;
  pad: Pad;
  masks: number[];
  bossRight: boolean[];
  paused: Pause;
  stationsRight: number;
  doorsRight: number;
  doorRight: Array<boolean | null>;
  time: number;
  camX: number;
  shake: number;
  squash: number;
  beam: number;
  bossFlash: number;
  flash: { colour: string; alpha: number } | null;
  flashTimes: number[];
  pulse: number | null;
  slow: number;
  intro: number;
  introDone: boolean;
  clear: number | null;
  reply: FinishReply | null | undefined;
  replied: boolean;
  docked: number;
  trailClock: number;
  lastBit: number;
  seenDoor: boolean;
  seenDrone: boolean;
  guideStep: 'hello' | 'run' | 'gap' | 'past-gap' | 'portal' | 'done';
}

interface Hud {
  tenths: number;
  bits: number;
  chips: boolean[];
  gear: boolean;
  shield: boolean;
  docked: boolean;
  /** The door sign in view (its question). */
  sign: string | null;
  ready: boolean;
}

const sec = (steps: number) => steps / STEPS_PER_SECOND;

export function PlayScreen({ backend, start, progress, guide = false, firstTime = false, talk = () => undefined, onGuideDone, seen, markSeen, onFinished, onLeave, autoplay, speed = 1 }: {
  backend: NeonJumpBackend;
  /** Preview only: inputs to play instead of the keys (the bot's run), and how many times faster. */
  autoplay?: readonly number[] | null;
  speed?: number;
  start: StartReply;
  progress: Progress;
  /** The guided first go with Pixel (level 1). */
  guide?: boolean;
  /** The pupil's first go at this level: Pixel says its new thing. */
  firstTime?: boolean;
  /** Bella says a fixed line (voiceLines.ts). */
  talk?: (text: string) => void;
  onGuideDone?: (skipped: boolean) => void;
  /** First-time tips already seen ('door', 'drone', 'boss'), and marking one seen. */
  seen?: (kind: string) => boolean;
  markSeen?: (kinds: string[]) => void;
  /** Null: the server couldn't check the run. */
  onFinished: (reply: FinishReply | null, doorRight: Array<boolean | null>) => void;
  onLeave: () => void;
}) {
  const def = levelById(start.level) ?? LEVELS[0];
  const course = useMemo(() => buildCourse(def, start.gentle), [def, start.gentle]);
  const ctx: StepContext = useMemo(() => ({ maths: start.maths, bossRight: [], bossSlots: start.bossCount }), [start]);
  const { soundOn } = useSound();
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const G = useRef<Game | null>(null);
  if (G.current === null) {
    G.current = {
      state: newRun(course), pad: new Pad(), masks: [], bossRight: ctx.bossRight as boolean[], paused: null, stationsRight: 0, doorsRight: 0,
      doorRight: course.doors.map(() => null), time: 0, camX: 0, shake: 0, squash: 0, beam: 1, bossFlash: 0, flash: null, flashTimes: [],
      pulse: null, slow: 0, intro: 0, introDone: false, clear: null, reply: undefined, replied: false, docked: 0, trailClock: 0, lastBit: 0,
      seenDoor: false, seenDrone: false, guideStep: guide ? 'hello' : 'done',
    };
  }
  const [hud, setHud] = useState<Hud>({ tenths: 0, bits: 0, chips: [false, false, false], gear: false, shield: false, docked: false, sign: null, ready: true });
  const [question, setQuestion] = useState<{ q: PublicQuestion; boss: number | null } | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const [tip, setTip] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ text: string; sub?: string; key: number; kind: 'good' | 'boss' | 'plain' } | null>(null);
  const [saving, setSaving] = useState<'saving' | 'failed' | null>(null);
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

  // The boss track plays in a boss arena (the hub's GameMusic plays the level track the rest of the time).
  useMusic(boss ? 'game-neonjump-boss' : null, soundOn);

  const say = (text: string, ms = 5000) => {
    talkRef.current(text);
    setBubble(text);
    setAnnounce(text);
    clearTimeout(bubbleTimer.current);
    if (ms) bubbleTimer.current = setTimeout(() => setBubble(null), ms);
  };
  const showTip = (kind: string, text: string) => {
    if (seen?.(kind)) return;
    markSeen?.([kind]);
    talkRef.current(text);
    setTip(text);
    clearTimeout(tipTimer.current);
    tipTimer.current = setTimeout(() => setTip(null), 6000);
  };
  const showBanner = (text: string, kind: 'good' | 'boss' | 'plain', sub?: string, ms = 1600) => {
    setBanner({ text, sub, kind, key: Date.now() });
    clearTimeout(bannerTimer.current);
    bannerTimer.current = setTimeout(() => setBanner(null), ms);
  };
  const play = (s: GameSound) => {
    if (soundRef.current) playSound(s);
  };
  const skipGuide = () => {
    guidingRef.current = false;
    setGuiding(false);
    const g = G.current as Game;
    g.guideStep = 'done';
    say(PIXEL.skipped, 3500);
    onGuideDone?.(true);
  };

  // Keys: arrows or A/D to run, Space/W/Up to jump. Paused while the question pop-up has the keyboard.
  useEffect(() => {
    const bit = (e: KeyboardEvent): number => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') return LEFT;
      if (k === 'arrowright' || k === 'd') return RIGHT;
      if (k === ' ' || e.code === 'Space' || k === 'arrowup' || k === 'w') return JUMP;
      return 0;
    };
    const down = (e: KeyboardEvent) => {
      const g = G.current as Game;
      if (g.paused === 'question' || g.paused === 'leave') return;
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      const b = bit(e);
      if (!b) return;
      if (t && /^(BUTTON|A)$/.test(t.tagName)) (t as HTMLElement).blur();
      e.preventDefault();
      g.pad.held |= b;
    };
    const up = (e: KeyboardEvent) => {
      const b = bit(e);
      if (b) (G.current as Game).pad.held &= ~b;
    };
    const clear = () => {
      (G.current as Game).pad.held = 0;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', clear);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', clear);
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
    const upright = typeof matchMedia === 'function' ? matchMedia('(orientation: portrait) and (max-width: 760px)') : null;
    const scene = new Scene(course);
    const fx = new Fx(reduced);
    const look = { wearing: progress.wearing, time: 0, abacus: abacusWorn() };
    preload(['hero/bitbot', 'hero/bitbot-jump', 'items/bit', 'items/chip', 'items/gear', 'items/core', 'things/station', 'things/portal',
      ...(course.enemies.some((e) => e.kind === 'drone') ? ['enemies/drone'] : []), ...(course.enemies.some((e) => e.kind === 'crawler') ? ['enemies/crawler'] : []),
      ...(course.boss ? [course.boss.kind === 'glitch-king' ? 'enemies/glitch-king' : 'enemies/mega-core'] : [])]);
    let dpr = 1;
    const resize = () => {
      const r = stage.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(r.width));
      const h = Math.max(1, Math.round(r.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      scene.resize(w, h, dpr);
    };
    resize();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
    ro?.observe(stage);
    g.camX = Math.max(0, course.start.x - scene.cols * 0.3);

    // Where Pixel points: the jump spot before the first gap in the floor.
    let gapAt: number | null = null;
    if (guide) {
      for (let c = Math.floor(course.start.x) + 2; c < course.width; c++) {
        if (tileAt(course, c, 12) !== 35 && tileAt(course, c, 12) !== 60 && tileAt(course, c, 12) !== 62) {
          gapAt = c - 1;
          break;
        }
      }
      say(touchy ? PIXEL.helloTouch : PIXEL.hello, 0);
    } else if (firstTime && def.n > 1) say(def.newThing, 6000);

    // At most 3 flashes in any second, and none with reduced motion.
    const flash = (colour: string, alpha: number) => {
      if (reduced) return;
      g.flashTimes = g.flashTimes.filter((x) => g.time - x < 1);
      if (g.flashTimes.length >= 3) return;
      g.flashTimes.push(g.time);
      g.flash = { colour, alpha };
    };
    const shake = (amount: number) => {
      if (!reduced) g.shake = Math.max(g.shake, amount);
    };

    const onEvent = (ev: StepEvent) => {
      const s = g.state;
      switch (ev.type) {
        case 'bit':
          fx.burst(ev.x, ev.y, '#3ef0ff', 8, 3.5, 0.18);
          fx.text(ev.x, ev.y - 0.4, '+1', '#9ff8ff');
          if (g.time - g.lastBit > 0.06) play('blip');
          g.lastBit = g.time;
          break;
        case 'chip':
          fx.streaks(ev.x, ev.y, '#ff3fd8', 18, 9);
          fx.ring(ev.x, ev.y, '#ff3fd8', 2.5);
          fx.text(ev.x, ev.y - 0.6, `Data chip ${s.chips.filter(Boolean).length}/3!`, '#ff9bf0', true);
          flash('#ff3fd8', 0.22);
          play('chest');
          setAnnounce('Data chip found!');
          break;
        case 'gear':
          fx.streaks(ev.x, ev.y, '#ffd23e', 22, 10);
          fx.ring(ev.x, ev.y, '#ffd23e', 3);
          fx.text(ev.x, ev.y - 0.6, 'Golden gear!', '#ffe680', true);
          play('rare');
          setAnnounce('Golden gear found!');
          break;
        case 'core':
          fx.ring(ev.x, ev.y, '#9fe8ff', 2.5);
          fx.burst(ev.x, ev.y, '#9fe8ff', 12);
          fx.text(ev.x, ev.y - 0.6, 'Shield!', '#cff8ff', true);
          play('shield');
          break;
        case 'shield':
          fx.ring(ev.x, ev.y - 0.5, '#9fe8ff', 2);
          fx.text(ev.x, ev.y - 1.2, 'Saved by the shield!', '#cff8ff');
          play('shield');
          break;
        case 'stomp':
          fx.burst(ev.x, ev.y, '#ff4d6d', 14, 5);
          fx.pixels(ev.x, ev.y + 0.3, ['#ff4d6d', '#ffffff', '#3ef0ff'], 14, 5, 0.14);
          fx.text(ev.x, ev.y - 0.5, `+${STOMP_BITS}`, '#ffe14d');
          shake(0.18);
          play('capture');
          break;
        case 'bump':
          fx.pixels(ev.x, ev.y, ['#ff3fd8', '#3ef0ff', '#ffffff', '#c03aff'], 30, 6);
          fx.text(ev.x, ev.y - 1.2, `+${sec(BUMP_PENALTY_STEPS)} s`, '#ff9bb0');
          g.beam = 0;
          shake(0.22);
          play('knock');
          if (guidingRef.current && g.guideStep !== 'done') say(PIXEL.bump, 4000);
          else setAnnounce(`Bump. Plus ${sec(BUMP_PENALTY_STEPS)} seconds.`);
          break;
        case 'land':
          g.squash = 0.2;
          fx.dust(ev.x, ev.y);
          break;
        case 'jump':
          g.squash = -0.12;
          play('tap');
          break;
        case 'double':
          fx.lightTrail();
          fx.burst(ev.x, ev.y - 0.3, '#3ef0ff', 6, 2.5, 0.16);
          play('hop');
          break;
        case 'wall-jump':
          fx.dust(ev.x, ev.y - 0.5);
          play('hop');
          break;
        case 'spring':
          fx.burst(ev.x, ev.y, '#ffe14d', 10, 4);
          play('warp');
          break;
        case 'checkpoint':
          fx.ring(ev.x, ev.y - 0.6, '#62ff9a', 2);
          fx.text(ev.x, ev.y - 1.6, 'Checkpoint!', '#a8ffc8');
          play('item');
          break;
        case 'dock': {
          play('item');
          fx.ring(ev.x, ev.y - 0.6, '#3ef0ff', 2);
          const isBoss = ev.station === -2;
          const slot = ev.slot ?? -1;
          const q = isBoss ? start.boss[slot - start.bossBase] : start.stations[slot];
          if (q) {
            g.paused = 'question';
            g.pad.held = 0;
            g.docked = 0;
            setQuestion({ q, boss: isBoss ? slot - start.bossBase : null });
            if (guidingRef.current && g.guideStep !== 'done') say(PIXEL.station, 0);
          }
          break;
        }
        case 'undock':
          setBubble(null);
          break;
        case 'door': {
          fx.ring(ev.x, ev.y, '#ffffff', 2.2);
          fx.burst(ev.x, ev.y, '#3ef0ff', 10, 4);
          play('door');
          const group = ev.group ?? 0;
          if (!start.maths) break;
          backend.door(start.seed, group, ev.lane ?? 0).then(
            (r) => {
              g.doorRight[group] = r.correct;
              if (r.correct) {
                g.doorsRight++;
                showBanner(SHORT.shortcut, 'good', `−${sec(DOOR_BONUS_STEPS)} s  ·  +${DOOR_BITS} bits`);
                fx.streaks(g.state.x, g.state.y - 0.5, '#ffe14d', 20, 9);
                fx.text(g.state.x, g.state.y - 1.4, `+${DOOR_BITS}`, '#ffe14d', true);
                g.pulse = 0;
                flash('#3ef0ff', 0.18);
                play('portal');
                talkRef.current(SHORT.shortcut);
              }
            },
            () => showBanner('Door picked!', 'plain', undefined, 1100),
          );
          break;
        }
        case 'boss-down':
          fx.ring(ev.x, ev.y - 0.5, '#ffffff', 3);
          showBanner(ev.overload ? 'Overload!' : 'Shield down!', 'good', 'Jump on the glowing core!', 1800);
          talkRef.current(ev.overload ? SHORT.overload : SHORT.shieldDown);
          play('zap');
          break;
        case 'boss-hit':
          fx.pixels(ev.x, ev.y, ['#ff3fd8', '#3ef0ff', '#ffffff', '#ffa23e'], 30, 9, 0.28);
          fx.streaks(ev.x, ev.y, '#ffffff', 12, 10);
          g.bossFlash = 1;
          shake(0.5);
          play('boom');
          break;
        case 'boss-beaten':
          fx.firework(ev.x, ev.y, '#ff3fd8');
          fx.firework(ev.x - 1, ev.y - 1, '#3ef0ff');
          fx.firework(ev.x + 1, ev.y - 0.5, '#ffe14d');
          flash('#ffffff', 0.85);
          g.slow = 1.1;
          shake(0.7);
          play('ultra');
          showBanner(SHORT.bossBeaten, 'boss', SHORT.portalOpen, 2400);
          talkRef.current(SHORT.bossBeaten);
          setBoss(false);
          break;
        case 'finish':
          if (g.clear === null) {
            g.clear = 0;
            g.paused = 'end';
            play('win');
            setSaving('saving');
            const send = () =>
              backend.finish(start.seed, encodeInputs(g.masks)).then(
                (r) => {
                  g.reply = r;
                },
                () => setSaving('failed'),
              );
            sendRef.current = send;
            void send();
            // The finish itself marks the guided first go done on the server (a separate save here raced it).
            guidingRef.current = false;
          }
          break;
        default:
          break;
      }
    };

    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let auto = 0;
    const frame = (now: number) => {
      const real = Math.min(0.1, (now - last) / 1000);
      last = now;
      const dt = g.slow > 0 ? real * 0.3 : real;
      g.slow = Math.max(0, g.slow - real);
      g.time += real;
      look.time = g.time;
      const s = g.state;
      const sideways = !upright?.matches;

      if (!g.paused && sideways && s.mode !== 'done') {
        acc += dt * 1000 * speed;
        let steps = 0;
        while (acc >= STEP_MS && steps < MAX_STEPS_A_FRAME * speed && !g.paused && (s.mode as string) !== 'done') {
          acc -= STEP_MS;
          steps++;
          const mask = autoplay ? autoplay[auto++] ?? 0 : g.pad.mask();
          // Nothing happens before the first key: those steps aren't played (or sent).
          if (s.mode === 'ready' && mask === 0 && !autoplay) continue;
          for (const ev of advance(course, s, mask, g.masks, ctx)) onEvent(ev);
        }
        if (steps >= MAX_STEPS_A_FRAME * speed) acc = 0;
      } else acc = 0;

      // Guide steps.
      if (guidingRef.current) {
        if (g.guideStep === 'hello' && s.mode !== 'ready') {
          g.guideStep = 'run';
          setBubble(null);
        } else if (g.guideStep === 'run' && gapAt !== null && s.x > gapAt - 7) {
          g.guideStep = 'gap';
          say(PIXEL.gap, 0);
        } else if (g.guideStep === 'gap' && gapAt !== null && s.x > gapAt + 3 && s.ground) {
          g.guideStep = 'past-gap';
          setBubble(null);
        } else if (g.guideStep === 'past-gap' && s.x > course.portal.c - 12) {
          g.guideStep = 'portal';
          say(PIXEL.portal, 4000);
        }
      }

      // First-time tips: doors and drones as they come into view, the boss as its arena opens.
      const viewRight = g.camX + scene.cols;
      if (!g.seenDoor && course.doors.some((d) => d.signX < viewRight)) {
        g.seenDoor = true;
        if (start.maths) showTip('door', PIXEL.door);
      }
      if (!g.seenDrone && course.enemies.some((e) => e.kind === 'drone' && e.x0 < viewRight - 2)) {
        g.seenDrone = true;
        showTip('drone', PIXEL.drone);
      }
      if (course.boss && !g.introDone && s.x >= course.boss.arena) {
        g.introDone = true;
        g.intro = reduced ? 0 : 2.4;
        setBoss(true);
        showBanner(BOSS_NAMES[course.boss.kind], 'boss', `${course.boss.hits} hits to win`, 2600);
        talkRef.current(BOSS_NAMES[course.boss.kind]);
        if (start.maths) setTimeout(() => showTip('boss', PIXEL.boss), 2600);
      }

      // Camera: leads a little ahead; locks to the boss arena.
      const cols = scene.cols;
      let target = s.x - cols * (s.facing > 0 ? 0.34 : 0.55);
      const min = course.boss && g.introDone && s.x >= course.boss.arena ? course.boss.arena : 0;
      target = Math.max(min, Math.min(course.width - cols, target));
      g.camX += (target - g.camX) * Math.min(1, real * 6);
      if (Math.abs(target - g.camX) > cols) g.camX = target;
      g.camX = Math.max(0, Math.min(Math.max(0, course.width - cols), g.camX));

      // Effects clocks.
      g.shake = Math.max(0, g.shake - real);
      g.bossFlash = Math.max(0, g.bossFlash - real * 3);
      g.squash *= Math.pow(0.0005, real);
      g.beam = Math.min(1, g.beam + real * 2.2);
      g.intro = Math.max(0, g.intro - real);
      if (g.flash) {
        g.flash.alpha -= real * 2.5;
        if (g.flash.alpha <= 0) g.flash = null;
      }
      if (g.pulse !== null) {
        g.pulse += real * 1.4;
        if (g.pulse >= 1) g.pulse = null;
      }
      if (s.mode === 'docked') g.docked = Math.min(1, g.docked + real * 0.8);

      // Trail look: a few particles behind while moving.
      const trail = progress.wearing.trail;
      if (trail && s.mode === 'run' && Math.abs(s.vx) > 1) {
        g.trailClock += real;
        while (g.trailClock > 0.03) {
          g.trailClock -= 0.03;
          fx.trailBit(trail, s.x - s.facing * 0.35, s.y - 0.45, trail === 'trail-rainbow' ? rainbow(g.time) : TRAIL[trail] ?? '#3ef0ff');
        }
      }

      // The level-clear show: the portal swallows Bit Bot, neon fireworks, then the results.
      let botX = s.x;
      let botY = s.y;
      let scale = 1;
      let spin = 0;
      if (g.clear !== null) {
        g.clear += real;
        const k = Math.min(1, g.clear / 0.9);
        const px = course.portal.c + 0.5;
        const py = course.portal.r + 0.2;
        botX = s.x + (px - s.x) * k;
        botY = s.y + (py - s.y) * k;
        scale = 1 - k;
        spin = k * Math.PI * 3;
        if (!reduced && Math.floor(g.clear / 0.18) !== Math.floor((g.clear - real) / 0.18) && g.clear < 2) {
          const colours = ['#ff3fd8', '#3ef0ff', '#ffe14d', '#62ff9a'];
          fx.firework(px + (Math.random() - 0.5) * 8, 2 + Math.random() * 6, colours[Math.floor(Math.random() * colours.length)]);
        }
        if (g.reply !== undefined && g.clear > 1.6 && !g.replied) {
          g.replied = true;
          onFinishedRef.current(g.reply, g.doorRight);
        }
      }
      fx.update(dt, { x: s.x, y: s.y });

      const moving = s.ground && Math.abs(s.vx) > 1;
      const bob = reduced ? 0 : moving ? Math.sin(g.time * 22) * 0.04 : Math.sin(g.time * 3) * 0.015;
      const air = !s.ground && s.mode !== 'docked';
      const sq = g.squash;
      const sx = air ? 0.94 : 1 + sq;
      const sy = air ? 1.07 : 1 - sq + bob;
      const zoom = g.intro > 0 ? 1 + 0.25 * Math.min(1, g.intro / 2.4) : 1;
      const shakeAmt = g.shake * scene.T * 0.6;
      scene.draw(c2d, {
        state: s, time: g.time, camX: g.camX, zoom,
        shakeX: shakeAmt ? (Math.random() - 0.5) * shakeAmt : 0, shakeY: shakeAmt ? (Math.random() - 0.5) * shakeAmt : 0,
        bot: { pose: air ? 'jump' : 'run', sx, sy, alpha: 1, scale, spin, x: botX, y: botY, hidden: scale <= 0.02, beam: g.beam },
        look, labels: start.maths ? course.doors.map((d) => doorShows(start.doors.find((x) => x.group === d.i))) : null,
        signs: course.doors.map((d) => (start.maths ? doorSign(start.doors.find((x) => x.group === d.i)) : null)),
        doorRight: g.doorRight, charge: s.mode === 'docked' ? g.docked : null,
        arrow: guidingRef.current && (g.guideStep === 'gap' || g.guideStep === 'run') ? gapAt : null,
        bossFlash: g.bossFlash, fx, reduced, flash: g.flash, pulse: g.pulse,
      });

      // The clock the pupil sees: running time, bumps on, right answers off (doors once the server says).
      const steps = s.t + s.bumps * BUMP_PENALTY_STEPS - g.stationsRight * STATION_BONUS_STEPS - g.doorsRight * DOOR_BONUS_STEPS;
      const tenths = Math.max(0, Math.floor(steps / (STEPS_PER_SECOND / 10)));
      const near = start.maths ? course.doors.find((d) => s.doors[d.i] === null && s.x > d.signX - 4 && s.x < d.c + 1) : undefined;
      const sign = near ? doorSign(start.doors.find((x) => x.group === near.i)) : null;
      const shield = s.t < s.shieldUntil;
      const docked = s.mode === 'docked';
      const ready = s.mode === 'ready';
      setHud((o) => (o.tenths === tenths && o.bits === s.bits && o.gear === s.gear && o.shield === shield && o.docked === docked && o.sign === sign && o.ready === ready && o.chips.every((c, i) => c === s.chips[i])
        ? o : { tenths, bits: s.bits, chips: [...s.chips], gear: s.gear, shield, docked, sign, ready }));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      clearTimeout(bubbleTimer.current);
      clearTimeout(tipTimer.current);
      clearTimeout(bannerTimer.current);
    };
    // The run is made once for this start reply.
  }, []);

  const onFinishedRef = useRef(onFinished);
  onFinishedRef.current = onFinished;
  const sendRef = useRef<(() => Promise<void>) | null>(null);

  const g = G.current as Game;
  const askLeave = () => {
    if (g.paused === 'question' || g.clear !== null) return;
    g.paused = 'leave';
    g.pad.held = 0;
    setConfirm(true);
  };
  const stay = () => {
    g.paused = null;
    setConfirm(false);
  };
  const touch = (b: number) => ({
    onPointerDown: (e: ReactPointerEvent) => {
      e.preventDefault();
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
      g.pad.held |= b;
    },
    onPointerUp: () => {
      g.pad.held &= ~b;
    },
    onPointerCancel: () => {
      g.pad.held &= ~b;
    },
    onLostPointerCapture: () => {
      g.pad.held &= ~b;
    },
    onContextMenu: (e: ReactMouseEvent) => e.preventDefault(),
  });

  const secText = (hud.tenths / 10).toFixed(1);
  const q = question?.q;

  return (
    <div className="nj-play" data-boss={boss || undefined}>
      <div className="nj-stage" ref={stageRef}>
        <canvas ref={canvasRef} className="nj-canvas" role="img" aria-label={`${def.name}. Run with the arrow keys and jump with Space.`} />
      </div>

      <div className="nj-hud" data-nojump>
        <div className="nj-hud__left">
          <span className="nj-time" aria-label={`Time ${secText} seconds`}>
            {hud.docked && <span className="nj-time__stop" aria-hidden="true">⏸</span>}{secText}<small> s</small>
          </span>
          <span className="nj-count" aria-label={`${hud.bits} bits`}><span className="nj-ico nj-ico--bit" aria-hidden="true" />{hud.bits}</span>
          <span className="nj-slots" aria-label={`Data chips ${hud.chips.filter(Boolean).length} of 3`}>
            {hud.chips.map((c, i) => <span key={i} className={`nj-slot${c ? ' nj-slot--chip' : ''}`} aria-hidden="true" />)}
          </span>
          <span className={`nj-slot nj-slot--gearbox${hud.gear ? ' nj-slot--gear' : ''}`} aria-label={hud.gear ? 'Golden gear found' : 'Golden gear not found yet'} />
          {hud.shield && <span className="nj-chip nj-chip--shield">Shield</span>}
          {start.gentle && <span className="nj-chip" title="Gentle mode" aria-label="Gentle mode">🪶</span>}
        </div>
        <div className="nj-hud__right">
          {guiding && <button type="button" className="nj-btn nj-btn--small nj-btn--ghost" onClick={skipGuide}>Skip guide</button>}
          <button type="button" className="nj-btn nj-btn--small" onClick={askLeave}>Leave</button>
        </div>
      </div>

      {hud.sign && (
        <div className="nj-signbar" role="status">
          <span className="nj-signbar__label">Run into the answer</span>
          <span className="nj-signbar__sum">{hud.sign}</span>
        </div>
      )}
      {hud.ready && !guiding && !confirm && (
        <div className="nj-start" aria-hidden="true">
          <span className="nj-start__title">{def.name}</span>
          <span className="nj-start__sub">{touchy ? 'Hold ▶ to run' : 'Press → or Space to start'}</span>
        </div>
      )}
      {hud.docked && !q && (
        <div className="nj-undock" role="status">{PIXEL.undock}</div>
      )}
      {banner && (
        <div key={banner.key} className={`nj-banner nj-banner--${banner.kind}`} role="status">
          <span className="nj-banner__text">{banner.text}</span>
          {banner.sub && <span className="nj-banner__sub">{banner.sub}</span>}
        </div>
      )}
      <div className="nj-talk">
        {/* Skip guide is beside Leave; one is enough. */}
        {bubble && <PixelSays text={bubble} />}
        {tip && !bubble && (
          <FirstTimeTip prefix="nj" who="Pixel" face={<PixelFace size={44} />} say={tip} n={0} of={1} nextLabel="Next" lastLabel="Got it" closeLabel="Close the tip" onNext={() => setTip(null)} onClose={() => setTip(null)} />
        )}
      </div>

      <div className="nj-touch" data-nojump aria-hidden="true">
        <div className="nj-touch__move">
          <button type="button" tabIndex={-1} className="nj-tbtn" {...touch(LEFT)}>◀</button>
          <button type="button" tabIndex={-1} className="nj-tbtn" {...touch(RIGHT)}>▶</button>
        </div>
        <button type="button" tabIndex={-1} className="nj-tbtn nj-tbtn--jump" {...touch(JUMP)}>Jump</button>
      </div>

      <div className="nj-turn" role="alert">
        <span className="nj-turn__phone" aria-hidden="true" />
        <p>Turn me sideways!</p>
        <p className="nj-turn__sub">Neon Jump plays with your phone on its side.</p>
      </div>

      {confirm && (
        <div className="nj-confirm" role="alertdialog" aria-label="Leave this level?">
          <div className="nj-confirm__box">
            <p><strong>Leave this level?</strong></p>
            <p>This run won’t be saved.</p>
            <div className="nj-row">
              <button type="button" className="nj-btn nj-btn--play" onClick={stay} autoFocus>Keep going</button>
              <button type="button" className="nj-btn nj-btn--ghost" onClick={onLeave}>Leave</button>
            </div>
          </div>
        </div>
      )}
      {saving === 'failed' && (
        <div className="nj-confirm" role="alertdialog" aria-label="Couldn’t save">
          <div className="nj-confirm__box">
            <p><strong>Your run couldn’t be saved.</strong></p>
            <p>Check the internet, then try again.</p>
            <div className="nj-row">
              <button type="button" className="nj-btn nj-btn--play" autoFocus onClick={() => { setSaving('saving'); void sendRef.current?.(); }}>Try again</button>
              <button type="button" className="nj-btn nj-btn--ghost" onClick={onLeave}>Map</button>
            </div>
          </div>
        </div>
      )}
      <p className="nj-sr" aria-live="polite">{announce}</p>

      {q && question && (
        <QuestionModal
          question={shown(q)}
          title={question.boss !== null ? 'Boss pad!' : 'Charging station'}
          note={question.boss !== null ? 'Right answer: the shield drops. The clock is stopped.' : `Right answer: ${sec(STATION_BONUS_STEPS)} seconds off. The clock is stopped.`}
          spot="neonjump"
          onShowMe={() => backend.show(start.seed, q.slot)}
          onSubmit={async (value, ms): Promise<MarkedAnswer> => {
            let r: Awaited<ReturnType<typeof backend.answer>>;
            try {
              r = await backend.answer(start.seed, q.slot, value, ms);
            } catch {
              // Not marked: it counts as not right (the server's replay sees no mark either).
              r = { correct: false, answer: NaN };
            }
            if (question.boss !== null) g.bossRight[question.boss] = r.correct;
            return {
              correct: r.correct, fact: factText(q.parts, r.answer), boxBefore: 0, boxAfter: 0, answer: r.answer, end: r.end,
              ...(r.correct ? { reward: question.boss !== null ? 'The shield is dropping!' : `${sec(STATION_BONUS_STEPS)} seconds off!` } : {}),
            };
          }}
          onDone={(res) => {
            if (res.correct) {
              if (question.boss === null) {
                g.stationsRight++;
                talkRef.current(SHORT.charged);
              }
              g.pulse = 0;
              if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) g.flash = { colour: '#3ef0ff', alpha: 0.25 };
              play('heal');
            }
            g.docked = 1;
            g.pad.gate = true;
            g.paused = null;
            setQuestion(null);
            if (guidingRef.current) say(PIXEL.undock, 0);
          }}
        />
      )}
    </div>
  );
}
