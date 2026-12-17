/**
 * A floor (docs/DEEPGLOW-PLAN.md sections 1 and 6): the cave fills the whole window on a canvas, the camera follows the hero,
 * and the HUD floats on top (hearts, gems, the two skill buttons with cooldown rings, the potion, pause, the boss's bar). Tap
 * or click to walk, fight and open; keys 1 and 2 skills, Q potion, P or Esc pause, arrows or W, A, S, D one tile.
 *
 * The rules step 30 times a second whatever the screen does (real time is added up and spent in 1/30 s steps). Each command
 * (a tap's tile, a skill, the potion) is recorded with the step it was given on, and the list goes to the server on finish,
 * which replays it with its own marks (shared/deepglow/engine.ts replayRun). No step is played before the first command, while
 * paused, or while a chest, door or boss question is open (the rules wait in `s.pending`), so a slow thinker is never hurt.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { POTION, QUIT, SKILL_1, SKILL_2, STEPS_PER_SECOND, CRITTERS, HOP, TRAIL } from '../../../shared/deepglow/config';
import {
  bossBar, critterGone, encodeInputs, isWalkable, makeTap, newRun, resolveQuestion, skillReady, stepRun, BOSS_TARGET,
  type RunEvent, type RunState,
} from '../../../shared/deepglow/engine';
import { buildCourse, floorById, FLOORS, type Course } from '../../../shared/deepglow/floors';
import { HEROES, type SkillKind } from '../../../shared/deepglow/heroes';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { FirstTimeTip } from '../../kit';
import { useSound } from '../../sound';
import { playSound } from '../sounds';
import type { DeepglowBackend, FinishReply, StartReply } from './api';
import { preload } from './art';
import { Fx } from './effects';
import { type RarityName } from './items';
import { PipFace, PipSays } from './Pip';
import { ItemIcon, rarityLabel } from './Portraits';
import { Scene, type View, type ViewActor, type ViewRing } from './renderer';
import { sfx, type DeepglowSfx } from './sfx';
import { critterColour } from './sprites';
import { COMBAT, PIP, SHORT, SKILL_WORDS } from './words';

const STEP_MS = 1000 / STEPS_PER_SECOND;
const MAX_STEPS_A_FRAME = 4;
const S = (seconds: number) => Math.round(seconds * STEPS_PER_SECOND);

const shown = (q: PublicQuestion): ShownQuestion => ({ id: q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels, maxLength: q.maxLength, input: q.input, figure: q.figure });

/** "6 × 7 = 42" from the question's parts, putting the answer where the question mark was. */
export function factText(parts: readonly string[], answer: number): string {
  if (!Number.isFinite(answer)) return '';
  return parts.some((p) => p.includes('?')) ? parts.map((p) => p.replace('?', String(answer))).join(' ') : `${parts.join(' ')} = ${answer}`;
}

/** The key's screen direction (arrows and W, A, S, D), or null. */
export function keyDirection(e: { key: string }): 'left' | 'right' | 'up' | 'down' | null {
  const k = e.key.toLowerCase();
  if (k === 'arrowleft' || k === 'a') return 'left';
  if (k === 'arrowright' || k === 'd') return 'right';
  if (k === 'arrowup' || k === 'w') return 'up';
  if (k === 'arrowdown' || k === 's') return 'down';
  return null;
}

/**
 * One step in a screen direction from (tx, ty): up the screen is north-west and north-east together (tx − 1, ty − 1), and so on.
 * If that tile is blocked, the two tiles beside it are tried. Null: nowhere to go.
 */
export function stepTile(dir: 'left' | 'right' | 'up' | 'down', tx: number, ty: number, ok: (tx: number, ty: number) => boolean): { tx: number; ty: number } | null {
  const d = { up: [-1, -1], down: [1, 1], left: [-1, 1], right: [1, -1] }[dir];
  const tries: Array<[number, number]> = [[d[0], d[1]], [d[0], 0], [0, d[1]]];
  for (const [dx, dy] of tries) if (ok(tx + dx, ty + dy)) return { tx: tx + dx, ty: ty + dy };
  return null;
}

/** The commands a floor sends: each with the step it was given on, at most one a step, rising (engine.ts encodeInputs). */
export class Commands {
  list: Array<[number, number]> = [];
  private queue: number[] = [];
  /** Adds a command for the next step. A newer tap replaces a tap still waiting. */
  push(cmd: number): void {
    if (cmd < SKILL_1) this.queue = this.queue.filter((c) => c >= SKILL_1);
    if (this.queue.length < 4) this.queue.push(cmd);
  }
  /** The command for this step (0: none), recorded with the step. */
  take(step: number): number {
    const cmd = this.queue.shift() ?? 0;
    if (cmd) this.list.push([step, cmd]);
    return cmd;
  }
  get waiting(): boolean {
    return this.queue.length > 0;
  }
  clear(): void {
    this.queue = [];
  }
}

type Pause = 'question' | 'menu' | 'leave' | 'end' | null;
type GuideStep = 'hello' | 'fight' | 'chest' | 'stairs' | 'done';

interface Game {
  state: RunState;
  cmds: Commands;
  paused: Pause;
  started: boolean;
  time: number;
  shake: number;
  hurt: number;
  flash: number;
  heroAttack: number;
  lastAttackAt: number;
  /** Where the hero's last swing went (tiles), and where the last hit on the hero came from (looks only). */
  aim: { x: number; y: number } | null;
  hurtFrom: { x: number; y: number } | null;
  /** Seconds the rules wait after a hit lands (hit-stop: the hit feels solid). Only real time waits; steps stay the same. */
  hitStop: number;
  /** Which way the hero is drawn facing on screen (the rules' facing is east/west on the map, not left/right on screen). */
  face: number;
  /** This step's hits came from a skill (bigger numbers, a bigger sound). */
  bigStep: boolean;
  /** This step's hits (a skill's effect points at what it hit). */
  stepHits: RunEvent[];
  lastBolts: number;
  prev: { x: number; y: number; critters: Array<{ x: number; y: number }>; bx: number; by: number };
  moving: number;
  tapMark: View['tapMark'];
  drops: Array<{ x: number; y: number; name: string; rarity: RarityName; age: number }>;
  end: number | null;
  finishing: boolean;
  reply: FinishReply | null | undefined;
  replied: boolean;
  guideStep: GuideStep;
  lowHealth: boolean;
  lastHint: number;
  keyDir: 'left' | 'right' | 'up' | 'down' | null;
  keyAt: number;
  finger: { down: boolean; tx: number; ty: number; at: number };
}

interface Hud {
  hp: number;
  maxHp: number;
  gems: number;
  potions: number;
  ready: [number, number];
  /** Whole seconds until each skill is ready (0: ready). */
  left: [number, number];
  boss: ReturnType<typeof bossBar>;
  low: boolean;
  waiting: boolean;
}

/** Each hero's hit: the spark colour and the sound (a sword clink, a frost crack, a shield thump). */
const HIT_STYLE: Record<string, { spark: string; sound: DeepglowSfx }> = {
  knight: { spark: '#dff0ff', sound: 'hitSword' },
  mage: { spark: '#9fe8ff', sound: 'hitIce' },
  guardian: { spark: '#ffc46a', sound: 'hitThud' },
};
/** Each skill's colour (its effects and its name over the hero). */
const SKILL_COLOUR: Record<SkillKind, string> = { spin: '#9fd0ff', dash: '#ffe07a', nova: '#9fe8ff', blink: '#d4b8ff', bash: '#ffb44a', heal: '#7dffa8' };

const RING_COLOUR: Record<string, string> = {
  spore: '#c77bff', bonk: '#ff7a4a', slam: '#ff5a3a', bite: '#ff6a8a', burrow: '#6ab0ff', shards: '#8fd8ff', rocks: '#ffa040', summon: '#9fffb0',
};

export function PlayScreen({ backend, start, guide = false, talk = () => undefined, onGuideDone, seen, markSeen, onFinished, onLeave }: {
  backend: DeepglowBackend;
  start: StartReply;
  /** The guided first go with Pip (floor 1). */
  guide?: boolean;
  /** Bella says a fixed line (voiceLines.ts). */
  talk?: (text: string) => void;
  onGuideDone?: (skipped: boolean) => void;
  /** First-time tips already seen, and marking one seen. */
  seen?: (kind: string) => boolean;
  markSeen?: (kinds: string[]) => void;
  /** Null: the server couldn't check the run. */
  onFinished: (reply: FinishReply | null) => void;
  /** Leaves to the map without saving (only before the first step, or when saving failed). */
  onLeave: () => void;
}) {
  const def = floorById(String(start.floor)) ?? FLOORS[0];
  const course: Course = useMemo(() => buildCourse(def, start.gentle), [def, start.gentle]);
  const { soundOn } = useSound();
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const G = useRef<Game | null>(null);
  if (G.current === null) {
    const state = newRun(course, start.loadout, { seed: start.seed, firstRun: start.firstRun, maths: start.maths });
    G.current = {
      state, cmds: new Commands(), paused: null, started: false, time: 0, shake: 0, hurt: 0, flash: 0, heroAttack: 0, lastAttackAt: 0, lastBolts: 0, aim: null, hurtFrom: null, hitStop: 0, bigStep: false, stepHits: [], face: 1,
      prev: { x: state.x, y: state.y, critters: state.critters.map((k) => ({ x: k.x, y: k.y })), bx: state.boss?.x ?? 0, by: state.boss?.y ?? 0 },
      moving: 0, tapMark: null, drops: [], end: null, finishing: false, reply: undefined, replied: false, guideStep: guide ? 'hello' : 'done',
      lowHealth: false, lastHint: -99, keyDir: null, keyAt: 0, finger: { down: false, tx: -1, ty: -1, at: 0 },
    };
  }
  const g = G.current;
  const heroDef = HEROES[g.state.hero];
  const [hud, setHud] = useState<Hud>({ hp: g.state.hp, maxHp: g.state.maxHp, gems: 0, potions: g.state.potions, ready: [1, 1], left: [0, 0], boss: null, low: false, waiting: true });
  const [question, setQuestion] = useState<{ q: PublicQuestion; kind: 'chest' | 'door' | 'boss'; tries: number } | null>(null);
  const [menu, setMenu] = useState<'menu' | 'leave' | null>(null);
  const [bubble, setBubble] = useState<string | null>(null);
  const [tip, setTip] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ text: string; sub?: string; key: number; kind: 'good' | 'boss' | 'plain' | 'loot'; rarity?: RarityName } | null>(null);
  const [loot, setLoot] = useState<{ name: string; rarity: RarityName; slot: string; tier: number; key: number } | null>(null);
  const [saving, setSaving] = useState<'saving' | 'failed' | null>(null);
  const [savingWhy, setSavingWhy] = useState('');
  const [announce, setAnnounce] = useState('');
  const [guiding, setGuiding] = useState(guide);
  const guidingRef = useRef(guide);
  const talkRef = useRef(talk);
  talkRef.current = talk;
  const timers = useRef<Record<string, ReturnType<typeof setTimeout> | undefined>>({});
  const later = (name: string, ms: number, fn: () => void) => {
    clearTimeout(timers.current[name]);
    timers.current[name] = setTimeout(fn, ms);
  };
  const touchy = useMemo(() => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, []);
  const onFinishedRef = useRef(onFinished);
  onFinishedRef.current = onFinished;
  const sendRef = useRef<(() => Promise<void>) | null>(null);
  const resolveRef = useRef<(right: boolean) => void>(() => undefined);
  const finishRef = useRef<() => void>(() => undefined);
  /** A skill button or key: used, or a "not ready" nudge (set by the loop, which has the effects and sounds). */
  const skillRef = useRef<(k: 0 | 1) => void>(() => undefined);
  const skillBtns = useRef<Array<HTMLButtonElement | null>>([null, null]);
  const healthRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<{ ready: [number, number] }>({ ready: [1, 1] });
  /** Restarts a one-shot CSS animation class on an element (a button pulse or shake, the health bar shake). */
  const replay = (el: Element | null | undefined, cls: string) => {
    if (!el) return;
    el.classList.remove(cls);
    void (el as HTMLElement).offsetWidth;
    el.classList.add(cls);
  };

  const say = (text: string, ms = 5000) => {
    talkRef.current(text);
    setBubble(text);
    setAnnounce(text);
    if (ms) later('bubble', ms, () => setBubble(null));
    else clearTimeout(timers.current.bubble);
  };
  // Tips shown this floor (the parent's seen list updates a render later).
  const tipsShown = useRef(new Set<string>());
  const showTip = (kind: string, text: string) => {
    if (tipsShown.current.has(kind) || seen?.(kind) || guidingRef.current) return;
    tipsShown.current.add(kind);
    markSeen?.([kind]);
    talkRef.current(text);
    setTip(text);
    later('tip', 7000, () => setTip(null));
  };
  const showBanner = (text: string, kind: 'good' | 'boss' | 'plain' | 'loot', sub?: string, ms = 1700, rarity?: RarityName) => {
    setBanner({ text, sub, kind, key: Date.now(), rarity });
    later('banner', ms, () => setBanner(null));
  };
  const skipGuide = () => {
    guidingRef.current = false;
    setGuiding(false);
    g.guideStep = 'done';
    say(PIP.skipped, 3500);
    onGuideDone?.(true);
  };

  // Keys: 1 and 2 skills, Q potion, P or Esc pause, arrows or W, A, S, D one tile.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (g.paused === 'question' || g.paused === 'end') return;
      const k = e.key.toLowerCase();
      if (k === 'p' || k === 'escape') {
        e.preventDefault();
        if (g.paused === 'menu' || g.paused === 'leave') {
          g.paused = null;
          setMenu(null);
        } else if (g.paused === null && g.end === null) {
          g.paused = 'menu';
          setMenu('menu');
        }
        return;
      }
      if (g.paused) return;
      if (k === '1' || k === '2') {
        e.preventDefault();
        if (!e.repeat) skillRef.current(k === '1' ? 0 : 1);
        return;
      }
      if (k === 'q') {
        e.preventDefault();
        g.cmds.push(POTION);
        return;
      }
      const dir = keyDirection(e);
      if (!dir) return;
      if (t && /^(BUTTON|A)$/.test(t.tagName)) t.blur();
      e.preventDefault();
      g.keyDir = dir;
      if (!e.repeat) g.keyAt = 0;
    };
    const up = (e: KeyboardEvent) => {
      const dir = keyDirection(e);
      if (dir && g.keyDir === dir) g.keyDir = null;
    };
    const blur = () => {
      g.keyDir = null;
      g.finger.down = false;
    };
    const hide = () => {
      if (document.hidden && g.paused === null && g.end === null) {
        g.paused = 'menu';
        g.keyDir = null;
        setMenu('menu');
      }
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    document.addEventListener('visibilitychange', hide);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
      document.removeEventListener('visibilitychange', hide);
    };
    // The run is made once for this start reply.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The loop.
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const c2d = canvas?.getContext('2d');
    if (!canvas || !stage || !c2d) return;
    const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = new Scene(course.map);
    const fx = new Fx(reduced);
    const cave = ['mossglow', 'crystal', 'ember'][def.cave - 1];
    preload([`back/play-${cave}`, `heroes/${g.state.hero}`, `tiles/${cave}-floor`, `tiles/${cave}-wall`, 'props/chest', 'props/chest-open', 'props/door', 'props/stairs', ...def.critters.map((c) => `critters/${c.kind}`), ...(def.boss ? [`bosses/${def.boss}`] : [])]);
    const resize = () => {
      const r = stage.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(r.width));
      const h = Math.max(1, Math.round(r.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      scene.resize(w, h, dpr);
    };
    resize();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
    ro?.observe(stage);
    scene.follow(g.state.x, g.state.y, 0, true);

    if (guide) say(touchy ? PIP.hello : PIP.helloKeys, 0);
    else showBanner(def.name, 'plain', def.news, 2600);

    const snd = (name: DeepglowSfx, vol = 1, pitch = 1) => {
      if (soundRef.current) sfx(name, { vol, pitch });
    };
    const shake = (amount: number) => {
      if (!reduced) g.shake = Math.max(g.shake, amount);
    };
    const world = (x: number, y: number) => {
      const p = scene.toScreen(x, y);
      return { x: (p.x - scene.w / 2) / scene.z + scene.camX, y: (p.y - scene.h / 2) / scene.z + scene.camY };
    };

    // Taps: what's under the finger becomes a tap command on its tile.
    const viewNow = (): View => buildView(course, g, 1, scene);
    const tapAt = (px: number, py: number) => {
      const hit = scene.hit(viewNow(), px, py);
      if (hit.tx < 0 || hit.ty < 0 || hit.tx >= course.map.w || hit.ty >= course.map.h) return;
      g.cmds.push(makeTap(hit.tx, hit.ty));
      g.tapMark = { tx: hit.tx, ty: hit.ty, age: 0 };
      g.finger.tx = hit.tx;
      g.finger.ty = hit.ty;
      g.finger.at = g.time;
      return hit;
    };
    const rel = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest('[data-dgplay]') || g.paused) return;
      stage.setPointerCapture?.(e.pointerId);
      const p = rel(e);
      const hit = tapAt(p.x, p.y);
      g.finger.down = hit?.kind === 'tile';
      e.preventDefault();
    };
    const onMove = (e: PointerEvent) => {
      // Holding a finger down and sliding it keeps walking toward it (a new tap at most 5 times a second).
      if (!g.finger.down || g.paused || g.time - g.finger.at < 0.2) return;
      const p = rel(e);
      const t = scene.toTile(p.x, p.y);
      if (t.tx === g.finger.tx && t.ty === g.finger.ty) return;
      tapAt(p.x, p.y);
    };
    const onUp = () => {
      g.finger.down = false;
    };
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerup', onUp);
    stage.addEventListener('pointercancel', onUp);
    stage.addEventListener('lostpointercapture', onUp);

    const onEvent = (ev: RunEvent) => {
      const s = g.state;
      const w = world(ev.x, ev.y);
      switch (ev.kind) {
        case 'hit': {
          if (ev.text === 'up') {
            fx.text(w.x, w.y - 40, 'Up again!', '#fff3c0');
            snd('hit', 0.6, 0.7);
            break;
          }
          if (ev.text === 'weak spot') {
            fx.damage(w.x, w.y - 80, ev.amount ?? 0, 'pop');
            fx.firework(w.x, w.y - 50, '#ffd23a');
            shake(0.4);
            if (!reduced) g.flash = 0.6;
            snd('bash');
            break;
          }
          // Every other hit is the hero's (a swing, a bolt or a skill): a burst, a number, the hero's own hit sound, a tiny stop.
          const boss = ev.id === BOSS_TARGET;
          const big = g.bigStep;
          const style = HIT_STYLE[s.hero] ?? HIT_STYLE.knight;
          const hy = w.y - (boss ? 60 : 24);
          fx.hit(w.x, hy, style.spark);
          fx.star(w.x, hy, big ? style.spark : '#ffffff', big ? 30 : boss ? 22 : 16);
          if (big) fx.burst(w.x, hy, style.spark, 12, 160, 3);
          if (s.hero === 'mage') fx.burst(w.x, hy, '#bff4ff', 6, 90, 2.4);
          if ((ev.amount ?? 0) > 0) fx.damage(w.x, w.y - (boss ? 100 : 58), ev.amount ?? 0, big ? 'big' : 'hit');
          snd(big ? 'hitBig' : style.sound, boss ? 1.1 : 0.9, boss ? 0.8 : 1);
          g.hitStop = Math.max(g.hitStop, big ? 0.08 : s.hero === 'mage' ? 0.025 : 0.05);
          if (s.hero === 'guardian') fx.ring(w.x, w.y, style.spark, 36, true);
          if (s.hero === 'guardian' || big) shake(big ? 0.12 : 0.05);
          break;
        }
        case 'pop': {
          const kind = ev.text ?? 'slime';
          fx.pop(w.x, w.y, critterColour(kind), kind === 'crab' || kind === 'bones');
          snd(kind === 'crab' || kind === 'bones' ? 'popBig' : 'popSmall');
          if (g.guideStep === 'fight') {
            g.guideStep = 'chest';
            say('Pop! The gems fly to you.', 3500);
          }
          break;
        }
        case 'gem':
          fx.gemBurst(w.x, w.y, ev.amount ?? 1);
          if ((ev.amount ?? 0) >= 5) fx.text(w.x, w.y - 56, `+${ev.amount}`, '#8affe0');
          break;
        case 'hurt':
          g.hurt = 1;
          g.hurtFrom = { x: ev.x, y: ev.y };
          if (!reduced) replay(healthRef.current, 'dg-health--hit');
          fx.damage(world(s.x, s.y).x, world(s.x, s.y).y - 70, Math.max(1, Math.round(ev.amount ?? 0)), 'hurt');
          shake(ev.text === 'slam' || ev.text === 'bonk' || ev.text === 'rocks' ? 0.35 : 0.15);
          snd('hurt');
          break;
        case 'potion':
          if (ev.text === 'found') {
            fx.text(w.x, w.y - 50, SHORT.potionFound, '#ff9ab8', true);
            snd('potion', 0.7, 1.3);
          } else {
            if ((ev.amount ?? 0) > 0) fx.damage(w.x, w.y - 70, Math.round(ev.amount ?? 0), 'heal');
            fx.burst(w.x, w.y - 30, '#7dffa8', 14, 100, 3);
            snd(ev.text === 'heal' ? 'heal' : 'potion');
            if (ev.text === 'drink') talkRef.current(SHORT.potion);
          }
          break;
        case 'skill': {
          if (ev.id === BOSS_TARGET) {
            fx.ring(w.x, w.y, '#9fffb0', 80, true);
            snd('bossPhase', 0.8, 1.3);
            break;
          }
          skillFx(ev);
          break;
        }
        case 'question':
          openQuestion();
          break;
        case 'chest':
          if (ev.text === 'locked') {
            say('Beat the boss first, then this chest opens!', 3500);
          } else {
            fx.burst(w.x, w.y - 20, '#ffd23a', 16, 120, 3);
            snd('chestOpen');
          }
          break;
        case 'loot': {
          const item = s.loot[s.loot.length - 1];
          if (!item) break;
          const rarity = item.rarity as RarityName;
          g.drops.push({ x: ev.x, y: ev.y, name: item.name, rarity, age: 0 });
          fx.firework(w.x, w.y - 30, rarity === 'epic' ? '#c77bff' : rarity === 'rare' ? '#ffd23a' : rarity === 'magic' ? '#5ab0ff' : '#ffffff');
          setLoot({ name: item.name, rarity, slot: item.slot, tier: item.tier, key: Date.now() });
          later('loot', 3800, () => setLoot(null));
          setAnnounce(`You found ${item.name}, ${rarityLabel(rarity)}.`);
          snd('chestRight');
          break;
        }
        case 'door':
          fx.burst(w.x, w.y - 30, '#b8a0ff', 20, 140, 3);
          fx.ring(w.x, w.y, '#b8a0ff', 60, true);
          showBanner(ev.text === 'crack' ? SHORT.doorCrack : SHORT.doorOpen, 'good', undefined, 1600);
          talkRef.current(ev.text === 'crack' ? SHORT.doorCrack : SHORT.doorOpen);
          snd('doorOpen');
          break;
        case 'boss-in':
          showBanner(ev.text ?? 'Boss', 'boss', 'Boss!', 2800);
          talkRef.current(ev.text ?? '');
          later('bosstip', 2900, () => (guidingRef.current ? undefined : showTip('boss', PIP.boss)));
          shake(0.3);
          snd('bossRoar');
          break;
        case 'boss-phase':
          fx.ring(w.x, w.y, '#ffd23a', 90, false);
          if (ev.text === 'right') showBanner(SHORT.bossHit, 'good', undefined, 1600);
          else showBanner(SHORT.bossMiss, 'plain', undefined, 1400);
          talkRef.current(ev.text === 'right' ? SHORT.bossHit : SHORT.bossMiss);
          snd('bossPhase');
          break;
        case 'boss-down':
          fx.firework(w.x, w.y - 50, '#ffd23a');
          fx.firework(w.x - 60, w.y - 80, '#7be0ff');
          fx.firework(w.x + 60, w.y - 30, '#ff8fd0');
          shake(0.6);
          showBanner(SHORT.bossBeaten, 'boss', SHORT.stairsOpen, 2400);
          talkRef.current(SHORT.bossBeaten);
          snd('bossDown');
          break;
        case 'room':
          fx.ring(w.x, w.y, '#bffff0', 70, true);
          snd('room', 0.8);
          break;
        case 'clear':
          if (g.end === null) {
            g.end = 0;
            showBanner(SHORT.clear, 'good', undefined, 2400);
            talkRef.current(SHORT.clear);
            fx.confetti(w.x, w.y, ['#ffd23a', '#4af0c8', '#7be0ff', '#ff8fd0', '#9bf06a']);
            snd('stairs');
            if (soundRef.current) playSound('win');
          }
          break;
        case 'faint':
          if (g.end === null) {
            g.end = 0;
            showBanner(SHORT.fainted, 'plain', undefined, 2000);
            talkRef.current(SHORT.fainted);
            fx.burst(w.x, w.y - 20, '#4af0c8', 30, 90, 4);
            snd('faint');
          }
          break;
        case 'shot':
          snd('pebble', 0.6);
          break;
        case 'step':
          if (Math.floor(g.time * 6) % 2 === 0) fx.dust(w.x, w.y);
          break;
        default:
          break;
      }
    };

    /** A skill went off: its name over the hero, its own big effect and sound, and the button pulses. */
    const skillFx = (ev: RunEvent) => {
      const s = g.state;
      const kind = (ev.text ?? 'spin') as SkillKind;
      const words = SKILL_WORDS[kind];
      const colour = SKILL_COLOUR[kind] ?? '#ffe07a';
      const k = ev.id === 1 ? 1 : 0;
      const h = world(s.x, s.y);
      const reach = heroDef.skills[k].reach;
      fx.callout(h.x, h.y - 112, `${words?.name ?? kind}!`, colour);
      setAnnounce(words?.name ?? kind);
      replay(skillBtns.current[k], 'dg-skill--used');
      // What the skill hit first (the rules may already have dropped a popped target).
      const first = g.stepHits[0];
      const foe = first ? (first.id !== undefined ? spotOf(first.id) : null) ?? { x: first.x, y: first.y } : null;
      const foeStanding = first?.id !== undefined && (first.id === BOSS_TARGET ? !!s.boss?.alive : !critterGone(s.critters[first.id]));
      if (kind === 'spin') {
        fx.slash(h.x, h.y - 18, 0, colour, 'spin', reach * 45);
        fx.slash(h.x, h.y - 18, Math.PI, '#ffffff', 'spin', reach * 34);
        fx.swirl(h.x, h.y, colour, reach * 45);
        shake(0.12);
      } else if (kind === 'dash') {
        const from = world(g.prev.x, g.prev.y);
        fx.streak(from.x, from.y - 24, h.x, h.y - 24, colour);
        fx.puff(from.x, from.y - 6, 'rgba(255,255,255,0.7)', 4);
        if (foe) fx.slash(h.x, h.y - 24, angleTo(s.x, s.y, foe.x, foe.y), colour, 'arc', 42);
        g.aim = foe;
        g.heroAttack = 1;
        shake(0.18);
      } else if (kind === 'nova') {
        fx.slash(h.x, h.y - 4, 0, colour, 'spin', reach * 45);
        fx.ring(h.x, h.y, colour, reach * 45, true);
        fx.ring(h.x, h.y, '#ffffff', reach * 34, true);
        fx.burst(h.x, h.y - 20, colour, 28, 260, 3.5);
        fx.burst(h.x, h.y - 20, '#ffffff', 10, 160, 2.5);
        g.heroAttack = 1;
        g.aim = null;
        if (!reduced) g.flash = Math.max(g.flash, 0.25);
        shake(0.12);
      } else if (kind === 'blink') {
        const from = world(g.prev.x, g.prev.y);
        fx.puff(from.x, from.y - 14, colour, 6);
        fx.burst(from.x, from.y - 24, colour, 14, 120, 3);
        fx.streak(from.x, from.y - 24, h.x, h.y - 24, colour);
        fx.burst(h.x, h.y - 24, '#ffffff', 12, 140, 2.6);
        fx.ring(h.x, h.y, colour, 40, true);
      } else if (kind === 'bash') {
        if (foe) {
          const f = world(foe.x, foe.y);
          fx.slash(h.x, h.y - 20, angleTo(s.x, s.y, foe.x, foe.y), colour, 'thrust', 46);
          fx.ring(f.x, f.y, colour, 50, true);
          if (foeStanding && first?.id !== BOSS_TARGET) fx.text(f.x, f.y - 76, COMBAT.stunned, '#ffe46a', true);
        }
        g.aim = foe;
        g.heroAttack = 1;
        shake(0.22);
      } else if (kind === 'heal') {
        fx.ring(h.x, h.y, colour, 60, true);
        fx.ring(h.x, h.y - 40, colour, 50, false);
        fx.burst(h.x, h.y - 40, colour, 18, 90, 3.5);
        for (let i = 0; i < 3; i++) fx.puff(h.x + (i - 1) * 14, h.y - 30, 'rgba(125, 255, 168, 0.8)', 2);
      }
      if (kind === 'nova' && g.stepHits.length > 0) fx.text(h.x, h.y - 84, COMBAT.slowed, '#bff4ff', false, 'frozen');
      snd(kind as DeepglowSfx);
    };

    /** A skill that can't go yet (still cooling down, or nothing close enough): the button shakes, a soft sound, a word. */
    const nope = (k: 0 | 1, why: string) => {
      replay(skillBtns.current[k], 'dg-skill--nope');
      snd('notReady', 0.8);
      const h = world(g.state.x, g.state.y);
      fx.text(h.x, h.y - 84, why, '#e8eefc', false, 'nope');
    };
    skillRef.current = (k: 0 | 1) => {
      const s = g.state;
      if (g.paused || s.outcome !== 'playing' || g.end !== null) return;
      if (s.step < s.cooldowns[k]) {
        nope(k, COMBAT.notReady);
        return;
      }
      // Glow Heal with full hearts would only waste it.
      if (heroDef.skills[k].kind === 'heal' && s.hp >= s.maxHp) {
        nope(k, COMBAT.full);
        return;
      }
      g.cmds.push(k === 0 ? SKILL_1 : SKILL_2);
    };

    /** Where a critter (by id) or the boss is now, in tiles (null: gone). */
    const spotOf = (id: number): { x: number; y: number } | null => {
      const s = g.state;
      if (id === BOSS_TARGET) return s.boss ? { x: s.boss.x, y: s.boss.y } : null;
      const k = s.critters[id];
      return k ? { x: k.x, y: k.y } : null;
    };
    /** The screen angle from one tile spot to another. */
    const angleTo = (ax: number, ay: number, bx: number, by: number) => {
      const a = world(ax, ay);
      const b = world(bx, by);
      return Math.atan2(b.y - a.y, b.x - a.x);
    };

    /** The hero swung (or cast): a lunge toward the target, the weapon's arc in the air, and the swing sound. */
    let swingSide = false;
    const swingFx = (target: number | null) => {
      const s = g.state;
      const aim = target !== null ? spotOf(target) : null;
      g.heroAttack = 1;
      g.aim = aim;
      const h = world(s.x, s.y);
      if (s.hero === 'mage') {
        // The staff flares and the bolt leaves it.
        const tip = { x: h.x + s.facing * 14, y: h.y - 52 };
        fx.burst(tip.x, tip.y, '#bff4ff', 8, 90, 2.6);
        fx.star(tip.x, tip.y, '#bff4ff', 14);
        snd('bolt', 0.9);
        return;
      }
      const ang = aim ? angleTo(s.x, s.y, aim.x, aim.y) : g.face > 0 ? 0.4 : Math.PI - 0.4;
      // The swing sits between the hero and the target, so it reads as the hit going in.
      const a = aim ? world(aim.x, aim.y) : h;
      const cx = h.x + (a.x - h.x) * 0.35;
      const cy = h.y + (a.y - h.y) * 0.35;
      if (s.hero === 'guardian') {
        fx.slash(cx, cy - 28, ang, '#ffc46a', 'thrust', 58);
        snd('swingHeavy', 0.9);
      } else {
        swingSide = !swingSide;
        fx.slash(cx, cy - 32, ang, '#a8d4ff', 'arc', 50, swingSide);
        snd('swing', 0.9);
      }
    };

    /** The question for the rules' pending slot (maths off never gets here: the rules answer it). */
    const openQuestion = () => {
      const p = g.state.pending;
      if (!p) return;
      const q = start.questions[p.slot];
      if (!q) {
        // No question was sent for this slot: count it as not answered (the server's replay does the same).
        for (const e of resolveQuestion(course, g.state, false)) onEvent(e);
        if (g.state.pending) openQuestion();
        return;
      }
      g.paused = 'question';
      g.keyDir = null;
      g.finger.down = false;
      g.cmds.clear();
      setQuestion({ q, kind: p.kind, tries: p.kind === 'door' ? g.state.doorTries[p.index] : 0 });
      if (guidingRef.current) say(PIP.paused, 0);
      else talkRef.current(PIP.paused);
      setAnnounce(PIP.paused);
    };

    resolveRef.current = (right: boolean) => {
      for (const e of resolveQuestion(course, g.state, right)) onEvent(e);
      if (g.state.pending) openQuestion();
      else {
        g.paused = null;
        setQuestion(null);
        if (guidingRef.current) setBubble(null);
      }
    };

    const finish = () => {
      if (g.finishing) return;
      g.finishing = true;
      g.paused = 'end';
      g.keyDir = null;
      setSaving('saving');
      const send = () =>
        backend.finish(start.seed, encodeInputs(g.cmds.list)).then(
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
      if (guidingRef.current) {
        guidingRef.current = false;
        onGuideDone?.(false);
      }
    };
    finishRef.current = () => {
      // Leave: the rules end the run (gems and treasure kept), then it is saved like any other.
      const s = g.state;
      if (s.outcome !== 'playing' || s.pending) return;
      g.cmds.clear();
      g.cmds.push(QUIT);
      const cmd = g.cmds.take(s.step);
      for (const e of stepRun(course, s, cmd)) onEvent(e);
      g.end = 99;
      finish();
    };

    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const frame = (now: number) => {
      const real = Math.min(0.1, (now - last) / 1000);
      last = now;
      g.time += real;
      const s = g.state;

      // An arrow key held: one tile at a time, the next as the hero gets there.
      if (g.keyDir && !g.paused && s.outcome === 'playing' && g.time - g.keyAt > 0.22 && (s.path.length <= 1 || g.keyAt === 0)) {
        const t = stepTile(g.keyDir, Math.round(s.x), Math.round(s.y), (tx, ty) => isWalkable(course, s, tx, ty));
        if (t) {
          g.cmds.push(makeTap(t.tx, t.ty));
          g.tapMark = { ...t, age: 0 };
        }
        g.keyAt = g.time;
      }
      if (!g.started && g.cmds.waiting) g.started = true;

      let alpha = 1;
      if (!g.paused && g.started && s.outcome === 'playing') {
        // Hit-stop: real time waits a moment after a hit lands (the step count, and so the replay, is the same).
        if (g.hitStop > 0) g.hitStop = Math.max(0, g.hitStop - real);
        else acc += real * 1000;
        let steps = 0;
        while (acc >= STEP_MS && steps < MAX_STEPS_A_FRAME && !g.paused && s.outcome === 'playing' && !s.pending) {
          acc -= STEP_MS;
          steps++;
          g.prev = { x: s.x, y: s.y, critters: s.critters.map((k) => ({ x: k.x, y: k.y })), bx: s.boss?.x ?? 0, by: s.boss?.y ?? 0 };
          const cmd = g.cmds.take(s.step);
          const targetBefore = s.target;
          const skillK = cmd === SKILL_1 ? 0 : cmd === SKILL_2 ? 1 : -1;
          const coolBefore = skillK >= 0 && s.step < s.cooldowns[skillK as 0 | 1];
          const events = stepRun(course, s, cmd);
          g.bigStep = events.some((e) => e.kind === 'skill' && e.id !== BOSS_TARGET && e.text !== 'heal');
          g.stepHits = events.filter((e) => e.kind === 'hit' && !e.text);
          if (s.attackAt !== g.lastAttackAt) {
            // A swing or a cast this step (the rules don't send an event for it; the next swing's step changed).
            g.lastAttackAt = s.attackAt;
            swingFx(s.target ?? targetBefore);
          }
          for (const ev of events) onEvent(ev);
          // A skill pressed with nothing for it to do (no critter close for Dash, Bash or Blink): say so, softly.
          if (skillK >= 0 && !events.some((e) => e.kind === 'skill' && e.id === skillK)) nope(skillK as 0 | 1, coolBefore ? COMBAT.notReady : COMBAT.noneNear[heroDef.skills[skillK as 0 | 1].kind] ?? COMBAT.notReady);
          if (s.pending && g.paused !== 'question') openQuestion();
        }
        if (steps >= MAX_STEPS_A_FRAME) acc = 0;
        alpha = Math.max(0, Math.min(1, acc / STEP_MS));
      } else acc = 0;
      if (s.outcome !== 'playing' && !g.finishing) finish();

      // Guide steps and first-time tips.
      updateGuide(scene);

      // Effects clocks.
      g.shake = Math.max(0, g.shake - real);
      g.hurt = reduced ? Math.max(0, g.hurt - real * 6) : Math.max(0, g.hurt - real * 2.2);
      g.flash = Math.max(0, g.flash - real * 2.5);
      g.heroAttack = Math.max(0, g.heroAttack - real * 4);
      if (g.tapMark) g.tapMark.age += real;
      for (const d of g.drops) d.age += real;
      g.drops = g.drops.filter((d) => d.age < 2.6);
      if (g.end !== null) g.end += real;

      const v = buildView(course, g, alpha, scene);
      scene.follow(v.hero.x, v.hero.y, real);
      const hw = world(v.hero.x, v.hero.y);
      fx.update(real, hw);
      if (fx.landed > 0) {
        fx.landed = 0;
        snd('gem');
      }

      if (g.finishing && g.reply !== undefined && !g.replied) {
        const wait = s.quit ? 0 : 2.0;
        if ((g.end ?? 0) >= wait) {
          g.replied = true;
          onFinishedRef.current(g.reply);
        }
      }

      const sh = g.shake * 26 * scene.z;
      scene.draw(c2d, v, { time: g.time, shakeX: sh ? (Math.random() - 0.5) * sh : 0, shakeY: sh ? (Math.random() - 0.5) * sh : 0, fx, hurt: g.hurt, flash: g.flash, reduced });

      const hp = Math.max(0, Math.round(s.hp));
      const low = s.hp < s.maxHp * 0.35 && s.outcome === 'playing';
      const ready: [number, number] = [skillReady(s, 0), skillReady(s, 1)];
      const left: [number, number] = [0, 1].map((k) => Math.max(0, Math.ceil((s.cooldowns[k] - s.step) / STEPS_PER_SECOND))) as [number, number];
      for (const k of [0, 1] as const) {
        // A skill ready again: its button gives a little glow and a soft ping.
        if (ready[k] >= 1 && hudRef.current.ready[k] < 1 && s.outcome === 'playing') {
          replay(skillBtns.current[k], 'dg-skill--ready');
          snd('skillReady', 0.6);
        }
      }
      const bb = bossBar(s);
      const waiting = !g.started;
      setHud((o) => (o.hp === hp && o.maxHp === s.maxHp && o.gems === s.gems && o.potions === s.potions && o.ready[0] === ready[0] && o.ready[1] === ready[1] && o.left[0] === left[0] && o.left[1] === left[1]
        && o.low === low && o.waiting === waiting && o.boss?.hp === bb?.hp && o.boss?.alive === bb?.alive && !!o.boss === !!bb
        ? o : { hp, maxHp: s.maxHp, gems: s.gems, potions: s.potions, ready, left, boss: bb, low, waiting }));
      hudRef.current = { ready };
      raf = requestAnimationFrame(frame);
    };

    /** Pip's guided first go, then the first-time tips (one at a time, a few seconds apart). */
    const updateGuide = (sc: Scene) => {
      const s = g.state;
      if (s.outcome !== 'playing' || g.paused) return;
      const seenTile = (tx: number, ty: number) => sc.seenAt(tx, ty);
      const chestSeen = course.chests.findIndex((c, i) => !s.chestsOpen[i] && seenTile(c.tx, c.ty));
      const doorSeen = course.doors.findIndex((d, i) => !s.doorsOpen[i] && seenTile(d.tx, d.ty));
      const stairsSeen = s.stairsShown && seenTile(course.stairs.tx, course.stairs.ty);
      if (guidingRef.current) {
        if (g.guideStep === 'hello' && g.started) {
          g.guideStep = 'fight';
          say(PIP.fight, 0);
        }
        if (g.guideStep === 'chest' && chestSeen >= 0 && bubbleFor !== 'chest') {
          bubbleFor = 'chest';
          say(PIP.chest, 0);
        }
        if ((g.guideStep === 'chest' || g.guideStep === 'fight') && s.chestsOpen.some(Boolean)) g.guideStep = 'stairs';
        if (g.guideStep === 'stairs' && stairsSeen && bubbleFor !== 'stairs') {
          bubbleFor = 'stairs';
          say(PIP.stairs, 6000);
        }
        if (!g.lowHealth && s.hp < s.maxHp * 0.4) {
          g.lowHealth = true;
          say(s.potions > 0 ? PIP.health : PIP.healthNoPotion, 5000);
        }
        return;
      }
      if (!g.started || g.time - g.lastHint < 8) return;
      const hint = (kind: string, text: string) => {
        if (tipsShown.current.has(kind) || seen?.(kind)) return false;
        g.lastHint = g.time;
        showTip(kind, text);
        return true;
      };
      if (!g.lowHealth && s.hp < s.maxHp * 0.35) {
        g.lowHealth = true;
        snd('lowHealth');
        if (hint(s.potions > 0 ? 'potion' : 'health', s.potions > 0 ? PIP.health : PIP.healthNoPotion)) return;
      }
      if (chestSeen >= 0 && hint('chest', PIP.chest)) return;
      if (doorSeen >= 0 && hint('door', PIP.door)) return;
      if (g.time > 14 && hint('skills', PIP.skills)) return;
      if (stairsSeen) hint('stairs', PIP.stairs);
    };
    let bubbleFor = '';

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerup', onUp);
      stage.removeEventListener('pointercancel', onUp);
      stage.removeEventListener('lostpointercapture', onUp);
      for (const t of Object.values(timers.current)) clearTimeout(t);
    };
    // The run is made once for this start reply.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openMenu = () => {
    if (g.paused === 'question' || g.paused === 'end' || g.end !== null) return;
    g.paused = 'menu';
    g.keyDir = null;
    setMenu('menu');
  };
  const resume = () => {
    g.paused = null;
    setMenu(null);
  };
  const press = (cmd: number) => {
    if (!g.paused && g.state.outcome === 'playing') g.cmds.push(cmd);
  };

  const q = question?.q;
  const hpPct = hud.maxHp > 0 ? Math.round((hud.hp / hud.maxHp) * 100) : 0;
  const skills = heroDef.skills;
  const bb = hud.boss;
  const qTitle = question?.kind === 'door' ? 'Rune door!' : question?.kind === 'boss' ? 'Weak spot!' : 'Treasure chest!';
  const qNote = question?.kind === 'door'
    ? `The game is paused. A right answer opens the door.${question.tries > 0 ? ` Try ${question.tries + 1}.` : ''}`
    : question?.kind === 'boss' ? 'The game is paused. A right answer is a huge hit!' : 'The game is paused. A right answer opens the treasure.';

  return (
    <div className="dg-play" data-boss={bb ? true : undefined}>
      <div className="dg-stage" ref={stageRef}>
        <canvas ref={canvasRef} className="dg-canvas" role="img" aria-label={`${def.name}. Tap the ground to walk, tap a critter to fight it, or use the arrow keys.`} />
      </div>

      <div className="dg-hud dg-hud--top" data-dgplay>
        <div className="dg-hud__left">
          <div ref={healthRef} className={`dg-health${hud.low ? ' dg-health--low' : ''}`} role="meter" aria-label="Health" aria-valuemin={0} aria-valuemax={hud.maxHp} aria-valuenow={hud.hp}>
            <span aria-hidden="true">❤️</span>
            <span className="dg-health__bar"><span className="dg-health__fill" style={{ width: `${hpPct}%` }} /></span>
            <span className="dg-health__n">{hud.hp}</span>
          </div>
          <span className="dg-chip" aria-label={`${hud.gems} gems this floor`}><span className="dg-ico dg-ico--gem" aria-hidden="true" />{hud.gems}</span>
          <span className="dg-chip dg-chip--floor">{def.base !== undefined ? `Deeper ${def.base}` : def.n}. {def.name.replace(/^Boss: /, '').replace(/^Deeper: /, '')}</span>
          {start.gentle && <span className="dg-chip" title="Gentle mode" aria-label="Gentle mode">🪶</span>}
        </div>
        <div className="dg-hud__right">
          {guiding && <button type="button" className="dg-btn dg-btn--small dg-btn--ghost" onClick={skipGuide}>Skip guide</button>}
          <button type="button" className="dg-btn dg-btn--small" onClick={openMenu} aria-label="Pause"><span aria-hidden="true">⏸</span> Pause</button>
        </div>
      </div>

      {bb && bb.alive && (
        <div className="dg-boss" role="meter" aria-label={bb.name} aria-valuemin={0} aria-valuemax={bb.maxHp} aria-valuenow={Math.round(bb.hp)}>
          <div className="dg-boss__name">{bb.name}</div>
          <div className="dg-boss__bar">
            <span className="dg-boss__fill" style={{ width: `${Math.max(0, Math.min(100, (bb.hp / bb.maxHp) * 100))}%` }} />
            {bb.lines.map((l) => <span key={l} className="dg-boss__line" style={{ left: `${l * 100}%` }} />)}
          </div>
        </div>
      )}

      <div className="dg-hud dg-hud--actions" data-dgplay>
        <button type="button" className="dg-skill dg-skill--potion" onClick={() => press(POTION)} disabled={hud.potions === 0} aria-label={`Potion, ${hud.potions} left. Key Q`}>
          <span className="dg-skill__key" aria-hidden="true">Q</span>
          <span className="dg-skill__icon" aria-hidden="true">🧪</span>
          <span className="dg-skill__n" aria-hidden="true">{hud.potions}</span>
        </button>
        {skills.map((sk, i) => {
          const r = hud.ready[i];
          const w = SKILL_WORDS[sk.kind];
          return (
            <button
              key={sk.id} ref={(el) => { skillBtns.current[i] = el; }} type="button" className="dg-skill" onClick={() => skillRef.current(i === 0 ? 0 : 1)}
              data-cool={r < 1 || undefined} onAnimationEnd={(e) => e.currentTarget.classList.remove('dg-skill--used', 'dg-skill--nope', 'dg-skill--ready')}
              style={{ ['--dg-ready' as string]: String(r) }} aria-label={`${w.name}${r < 1 ? `, ready in ${hud.left[i]} seconds` : ''}. Key ${i + 1}`}
            >
              <span className="dg-skill__ring" aria-hidden="true" />
              <span className="dg-skill__key" aria-hidden="true">{i + 1}</span>
              <span className="dg-skill__icon" aria-hidden="true">{w.icon}</span>
              <span className="dg-skill__word" aria-hidden="true">{w.short}</span>
              {r < 1 && hud.left[i] > 0 && <span className="dg-skill__count" aria-hidden="true">{hud.left[i]}</span>}
            </button>
          );
        })}
      </div>

      {hud.waiting && !guiding && !menu && !question && (
        <div className="dg-start" aria-hidden="true">
          <span className="dg-start__sub">{touchy ? 'Tap the ground to start walking' : 'Click the ground or press an arrow key to start'}</span>
        </div>
      )}
      {banner && (
        <div key={banner.key} className={`dg-banner dg-banner--${banner.kind}`} role="status">
          <span className="dg-banner__text">{banner.text}</span>
          {banner.sub && <span className="dg-banner__sub">{banner.sub}</span>}
        </div>
      )}
      {loot && (
        <div key={loot.key} className="dg-lootpop" data-rarity={loot.rarity} aria-hidden="true">
          <ItemIcon slot={loot.slot} tier={loot.tier} rarity={loot.rarity} size={52} />
          <div>
            <p>Treasure!</p>
            <p className="dg-lootpop__name">{loot.name}</p>
            <p className="dg-dim">{rarityLabel(loot.rarity)}</p>
          </div>
        </div>
      )}
      <div className="dg-talk">
        {bubble && <PipSays text={bubble} />}
        {tip && !bubble && (
          <FirstTimeTip prefix="dg" who="Pip" face={<PipFace size={44} />} say={tip} n={0} of={1} nextLabel="Next" lastLabel="Got it" closeLabel="Close the tip" onNext={() => setTip(null)} onClose={() => setTip(null)} />
        )}
      </div>

      {menu === 'menu' && (
        <div className="dg-confirm" role="dialog" aria-label="Paused" data-dgplay>
          <div className="dg-confirm__box">
            <p><strong>Paused</strong></p>
            <p>Take a breath. The cave waits for you.</p>
            <div className="dg-row">
              <button type="button" className="dg-btn dg-btn--play" onClick={resume} autoFocus>Keep exploring</button>
              <button type="button" className="dg-btn dg-btn--ghost" onClick={() => (g.started ? (g.paused = 'leave', setMenu('leave')) : onLeave())}>Leave the floor</button>
            </div>
          </div>
        </div>
      )}
      {menu === 'leave' && (
        <div className="dg-confirm" role="alertdialog" aria-label="Leave the floor?" data-dgplay>
          <div className="dg-confirm__box">
            <p><strong>Leave the floor?</strong></p>
            <p>You keep the gems and treasure you found, but the floor isn’t cleared.</p>
            <div className="dg-row">
              <button type="button" className="dg-btn dg-btn--play" onClick={resume} autoFocus>Keep exploring</button>
              <button type="button" className="dg-btn dg-btn--ghost" onClick={() => { setMenu(null); finishRef.current(); }}>Leave</button>
            </div>
          </div>
        </div>
      )}
      {saving === 'failed' && (
        <div className="dg-confirm" role="alertdialog" aria-label="Couldn’t save" data-dgplay>
          <div className="dg-confirm__box">
            <p><strong>Your run couldn’t be saved.</strong></p>
            <p>{savingWhy}</p>
            <div className="dg-row">
              <button type="button" className="dg-btn dg-btn--play" autoFocus onClick={() => { setSaving('saving'); void sendRef.current?.(); }}>Try again</button>
              <button type="button" className="dg-btn dg-btn--ghost" onClick={onLeave}>Map</button>
            </div>
          </div>
        </div>
      )}
      <p className="dg-sr" aria-live="polite">{announce}</p>

      {q && question && (
        <QuestionModal
          key={q.slot}
          question={shown(q)}
          title={qTitle}
          note={qNote}
          spot="deepglow"
          onSubmit={async (value, ms): Promise<MarkedAnswer> => {
            let r: { correct: boolean; answer: number };
            try {
              r = await backend.answer(start.seed, q.slot, value, ms);
            } catch {
              // Not marked: it counts as not right (the server's replay sees no mark either).
              r = { correct: false, answer: NaN };
            }
            const reward = question.kind === 'chest' ? 'Treasure!' : question.kind === 'door' ? SHORT.doorOpen : SHORT.bossHit;
            return { correct: r.correct, fact: factText(q.parts, r.answer), boxBefore: 0, boxAfter: 0, answer: r.answer, ...(r.correct ? { reward } : {}) };
          }}
          onDone={(res) => {
            if (!res.correct && question.kind === 'chest') {
              showBanner(SHORT.chestGems, 'plain', undefined, 1500);
              if (soundRef.current) sfx('chestWrong');
            }
            resolveRef.current(res.correct);
            setBubble(null);
          }}
        />
      )}
    </div>
  );
}

/** What the renderer draws this frame, from the run (positions eased between steps by `alpha`). */
function buildView(course: Course, g: Game, alpha: number, scene: Scene): View {
  const s = g.state;
  const lerp = (a: number, b: number) => a + (b - a) * alpha;
  const near = (ax: number, ay: number, bx: number, by: number) => Math.abs(ax - bx) + Math.abs(ay - by) < 1.5;
  const hx = near(g.prev.x, g.prev.y, s.x, s.y) ? lerp(g.prev.x, s.x) : s.x;
  const hy = near(g.prev.x, g.prev.y, s.x, s.y) ? lerp(g.prev.y, s.y) : s.y;
  const moving = s.path.length > 0;
  // Left or right on screen is (x − y) on the map: face the target, else the way the hero walks, else as before.
  const screenX = (x: number, y: number) => x - y;
  const tgt = s.target === null ? null : s.target === BOSS_TARGET ? s.boss : s.critters[s.target];
  const faceTo = tgt ? screenX(tgt.x, tgt.y) - screenX(s.x, s.y) : moving ? screenX(s.path[0].x, s.path[0].y) - screenX(s.x, s.y) : 0;
  if (Math.abs(faceTo) > 0.05) g.face = faceTo > 0 ? 1 : -1;
  const faceHero = (x: number, y: number, awake: boolean, fallback: number) => {
    if (!awake) return fallback;
    const d = screenX(s.x, s.y) - screenX(x, y);
    return Math.abs(d) > 0.05 ? (d > 0 ? 1 : -1) : fallback;
  };
  const hurtK = (at: number) => Math.max(0, 1 - (s.step - at) / 6);
  const critters: ViewActor[] = [];
  const rings: ViewRing[] = [];
  for (let i = 0; i < s.critters.length; i++) {
    const k = s.critters[i];
    if (!k.alive) continue;
    const p = g.prev.critters[i];
    const x = p && near(p.x, p.y, k.x, k.y) ? lerp(p.x, k.x) : k.x;
    const y = p && near(p.x, p.y, k.x, k.y) ? lerp(p.y, k.y) : k.y;
    const def = CRITTERS[k.kind];
    const windup = k.windupAt > s.step ? Math.max(0, 1 - (k.windupAt - s.step) / Math.max(1, S(def.windup))) : 0;
    if (k.act === 1) rings.push({ x: k.ax, y: k.ay, r: HOP.r, k: Math.max(0, Math.min(1, 1 - (k.actAt - s.step) / Math.max(1, S(HOP.windup)))), colour: '#ff9a6a' });
    critters.push({
      id: k.id, kind: k.kind, x, y, alive: true, awake: k.awake, hurt: hurtK(k.hurtAt), facing: faceHero(k.x, k.y, k.awake && !critterGone(k), k.facing), moving: k.awake && !!p && (p.x !== k.x || p.y !== k.y),
      stunned: k.stunUntil > s.step, slowed: k.slowUntil > s.step, windup, down: critterGone(k),
    });
  }
  let boss: View['boss'] = null;
  const b = s.boss;
  if (b && b.alive) {
    const x = near(g.prev.bx, g.prev.by, b.x, b.y) ? lerp(g.prev.bx, b.x) : b.x;
    const y = near(g.prev.bx, g.prev.by, b.x, b.y) ? lerp(g.prev.by, b.y) : b.y;
    boss = {
      id: -1, kind: b.kind, x, y, alive: true, awake: b.awake, hurt: hurtK(b.hurtAt), facing: faceHero(b.x, b.y, b.awake, b.facing), moving: b.awake && (g.prev.bx !== b.x || g.prev.by !== b.y),
      stunned: b.stunUntil > s.step, slowed: false, windup: 0, phase: b.phase, under: b.hidden,
    };
    for (const t of b.tele) {
      rings.push({ x: t.x, y: t.y, r: t.r, k: Math.max(0, Math.min(1, (s.step - t.from) / Math.max(1, t.at - t.from))), colour: RING_COLOUR[t.kind] ?? '#ff6a3a' });
    }
  }
  let target: View['target'] = null;
  if (s.target !== null) {
    if (s.target === BOSS_TARGET && boss) target = { x: boss.x, y: boss.y };
    else {
      const t = critters.find((c) => c.id === s.target);
      if (t) target = { x: t.x, y: t.y };
    }
  }
  // The guide's pointing hand: a floor tile, then the nearest critter, a chest, the stairs.
  let point: View['point'] = null;
  if (g.guideStep !== 'done' && !g.paused) {
    if (g.guideStep === 'hello') {
      const t = [[2, 0], [0, 2], [2, 2], [-2, 0], [0, -2], [1, 1]].map(([dx, dy]) => ({ tx: Math.round(s.x) + dx, ty: Math.round(s.y) + dy })).find((t) => isWalkable(course, s, t.tx, t.ty));
      point = t ?? null;
    } else if (g.guideStep === 'fight') {
      let best = Infinity;
      for (const c of critters) {
        const d = Math.abs(c.x - s.x) + Math.abs(c.y - s.y);
        if (d < best && scene.seenAt(Math.round(c.x), Math.round(c.y))) {
          best = d;
          point = { tx: c.x, ty: c.y };
        }
      }
    } else if (g.guideStep === 'chest') {
      const i = course.chests.findIndex((c, k) => !s.chestsOpen[k] && scene.seenAt(c.tx, c.ty));
      if (i >= 0) point = { tx: course.chests[i].tx, ty: course.chests[i].ty };
    } else if (g.guideStep === 'stairs' && s.stairsShown && scene.seenAt(course.stairs.tx, course.stairs.ty)) point = course.stairs;
  }
  return {
    map: course.map, cave: course.def.cave, stairs: course.stairs, stairsShown: s.stairsShown,
    chests: course.chests, chestsOpen: s.chestsOpen, doors: course.doors, doorsOpen: s.doorsOpen, doorTries: s.doorTries, revealed: s.revealed,
    hero: {
      id: s.hero, x: hx, y: hy, facing: g.face, moving, attack: g.heroAttack, hurt: Math.min(1, g.hurt * 1.5), alpha: s.outcome === 'fainted' ? Math.max(0.2, 1 - (g.end ?? 0)) : 1,
      aim: g.aim, hurtFrom: g.hurtFrom,
    },
    critters, boss,
    shots: s.shots.map((sh) => ({ x: sh.x, y: sh.y, kind: sh.kind })),
    bolts: s.bolts.map((bo) => {
      // Which way the bolt is flying (toward its target), for its frosty tail.
      const t = bo.target === BOSS_TARGET ? s.boss : s.critters[bo.target];
      if (!t) return { x: bo.x, y: bo.y };
      const dx = t.x - bo.x;
      const dy = t.y - bo.y;
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      return { x: bo.x, y: bo.y, tx: dx / d, ty: dy / d };
    }),
    fires: s.trails.map((t) => ({ x: t.x, y: t.y, r: TRAIL.r, k: Math.max(0, Math.min(1, 1 - (t.until - s.step) / S(TRAIL.life))) })),
    rings, target, tapMark: g.tapMark, drops: g.drops, lanternR: s.lanternR, point,
  };
}
