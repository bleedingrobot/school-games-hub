/**
 * A trip (docs/REEL-PLAN.md section 4): a full-window canvas of the spot, one cast after another. Each cast goes
 * ready (hold anywhere or Space) → charging a power ring → casting (let go) → waiting (the float bobs) → a bite (the float dives and
 * the game stops for one maths question in the shared pop-up) → the fight (hold to reel, keep the tension in the green band) → the catch card.
 * After the last cast the trip goes to the server, which replays every fight.
 *
 * The fight steps 30 times a second whatever the screen does (real time is added up and spent in 1/30 s steps, shared/reel/fight.ts).
 * Every step's "reeling" is recorded and each fight's list goes to the server as encodeInputs() on finish. Steps are skipped only
 * while nothing can happen: before the first press of a fight, while paused and while a question is open; a skipped step is
 * never recorded, so the replay sees exactly the steps played here.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { botReel } from '../../../shared/reel/bot';
import { DT, FIRST_TRIP, STEPS_PER_SECOND, isPoolSpot } from '../../../shared/reel/config';
import { type Variant } from '../../../shared/reel/extras';
import { noFight } from '../../../shared/reel/server';
import type { FishId } from '../../../shared/reel/fish';
import { FISH, fishCoins, fishLengthCm, sizeMedal, type Medal } from '../../../shared/reel/fish';
import { LEGEND_MOVES, encodeInputs, newFight, stepFight, type FightState } from '../../../shared/reel/fight';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { FirstTimeTip } from '../../kit';
import { useSound } from '../../sound';
import type { PublicProgress, ReelBackend, FinishReply, StartReply } from './api';
import { useAmbience, useSpotMusic } from './ambience';
import { preload, spotArt } from './art';
import { Fx } from './effects';
import { FishPic } from './FishPic';
import { GusFace, GusSays } from './Gus';
import { FishScene, initialView, type FishView } from './renderer';
import { PoolTrip } from './PoolTrip';
import { variantBadge } from './ResultsScreen';
import { playSlice, preloadSounds, setLoop, stopLoops } from './sounds';
import { GUS, SHORT, spotName } from './words';

/** "6 × 7 = 42" from the question's parts, putting the answer where the question mark was. */
export function factText(parts: readonly string[], answer: number): string {
  if (!Number.isFinite(answer)) return '';
  return parts.some((p) => p.includes('?')) ? parts.map((p) => p.replace('?', String(answer))).join(' ') : `${parts.join(' ')} = ${answer}`;
}

const shown = (q: PublicQuestion): ShownQuestion => ({ id: q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels, maxLength: q.maxLength, input: q.input, figure: q.figure });

const STEP_MS = 1000 / STEPS_PER_SECOND;
const MAX_STEPS_A_FRAME = 6;
/** The cast's power ring fills and empties in this many seconds. */
const CHARGE_SECONDS = 1.3;
const CAST_SECONDS = 0.8;
/** The float's view of the width of the tension scale: 1 (snaps) sits at 87% of the bar. */
export const TENSION_SCALE = 1.15;

type Phase = FishView['phase'];
type Pause = 'menu' | 'question' | 'card' | 'end' | null;
type Outcome = 'caught' | 'snapped' | 'escaped' | 'missed';

interface Game {
  slot: number;
  phase: Phase;
  paused: Pause;
  view: FishView;
  hold: boolean;
  btn: boolean;
  key: boolean;
  t: number;
  phaseT: number;
  waitFor: number;
  nextNibble: number;
  fight: FightState | null;
  reels: boolean[];
  started: boolean;
  acc: number;
  fights: string[];
  outcomes: Array<Outcome | undefined>;
  bin: Array<{ fish: FishId; grams: number }>;
  seen: Set<string>;
  best: Record<string, number>;
  finishing: boolean;
  reply: FinishReply | null | undefined;
  replied: boolean;
  wasReeling: boolean;
  slackT: number;
  guideStep: 'hello' | 'cast' | 'wait' | 'fight' | 'done';
  lastLoop: number;
  surgeSaid: boolean;
  doneT: number;
  castPower: number;
}

interface CatchCard {
  fish: FishId;
  grams: number;
  coins: number;
  isNew: boolean;
  isRecord: boolean;
  medal: Medal;
  v?: Variant;
}

interface Hud {
  phase: Phase;
  prompt: string;
  band: [number, number];
  casts: Array<Outcome | undefined>;
  caught: number;
  coins: number;
}

const touchDevice = (): boolean => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const reducedMotion = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function LineTrip({ backend, start, log, guide = false, talk = () => undefined, onGuideDone, seen, markSeen, onFinished, onLeave, autopilot = false }: {
  backend: ReelBackend;
  start: StartReply;
  /** The fish log before this trip (to say which catches are new and which are records). */
  log: PublicProgress['log'];
  /** The guided first trip with Gus. */
  guide?: boolean;
  /** Bella says a fixed line (voiceLines.ts). */
  talk?: (text: string) => void;
  onGuideDone?: (skipped: boolean) => void;
  /** First-time tips already seen, and marking one seen. */
  seen?: (kind: string) => boolean;
  markSeen?: (kinds: string[]) => void;
  /** Null: the server couldn't check the trip. */
  onFinished: (reply: FinishReply | null) => void;
  onLeave: () => void;
  /** Preview only: the rules' bot casts and reels by itself (questions still wait for an answer). */
  autopilot?: boolean;
}) {
  const { soundOn } = useSound();
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const needleRef = useRef<HTMLSpanElement>(null);
  const staminaRef = useRef<HTMLSpanElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const metresRef = useRef<HTMLSpanElement>(null);
  const warnRef = useRef<HTMLDivElement>(null);
  const meterRef = useRef<HTMLDivElement>(null);
  const casts = start.bites.length;
  const G = useRef<Game | null>(null);
  if (G.current === null) {
    G.current = {
      slot: 0, phase: 'ready', paused: null, view: initialView(), hold: false, btn: false, key: false, t: 0, phaseT: 0, waitFor: 3, nextNibble: 1,
      fight: null, reels: [], started: false, acc: 0, fights: Array.from({ length: casts }, () => ''), outcomes: Array.from({ length: casts }, () => undefined),
      bin: [], seen: new Set(Object.keys(log)), best: Object.fromEntries(Object.entries(log).map(([k, v]) => [k, v?.bestG ?? 0])),
      finishing: false, reply: undefined, replied: false, wasReeling: false, slackT: 0, guideStep: guide ? 'hello' : 'done', lastLoop: 0, surgeSaid: false,
      doneT: 0, castPower: 0,
    };
  }
  const touchy = useMemo(touchDevice, []);
  const [hud, setHud] = useState<Hud>({
    phase: 'ready', prompt: touchy ? 'Hold anywhere, let go to cast' : 'Hold the mouse or space bar, let go to cast', band: [0.3, 0.85], casts: Array.from({ length: casts }, () => undefined), caught: 0, coins: 0,
  });
  const [question, setQuestion] = useState<{ q: PublicQuestion; slot: number } | null>(null);
  const [card, setCard] = useState<CatchCard | null>(null);
  const [menu, setMenu] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const [tip, setTip] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ text: string; sub?: string; key: number; kind: 'good' | 'bad' | 'plain' } | null>(null);
  const [saving, setSaving] = useState<'saving' | 'failed' | null>(null);
  const [savingWhy, setSavingWhy] = useState('');
  const [announce, setAnnounce] = useState('');
  const [guiding, setGuiding] = useState(guide);
  const guidingRef = useRef(guide);
  const talkRef = useRef(talk);
  talkRef.current = talk;
  const onFinishedRef = useRef(onFinished);
  onFinishedRef.current = onFinished;
  const sendRef = useRef<(() => Promise<void>) | null>(null);
  const bubbleTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const tipTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const bannerTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const goRef = useRef<{ hook: () => void; stolen: () => void; next: () => void }>({ hook: () => undefined, stolen: () => undefined, next: () => undefined });

  const say = (text: string, ms = 5000) => {
    talkRef.current(text);
    setBubble(text);
    setAnnounce(text);
    clearTimeout(bubbleTimer.current);
    if (ms) bubbleTimer.current = setTimeout(() => setBubble(null), ms);
  };
  const tipsShown = useRef(new Set<string>());
  const showTip = (kind: string, text: string) => {
    if (tipsShown.current.has(kind) || seen?.(kind)) return;
    tipsShown.current.add(kind);
    markSeen?.([kind]);
    talkRef.current(text);
    setTip(text);
    clearTimeout(tipTimer.current);
    tipTimer.current = setTimeout(() => setTip(null), 7000);
  };
  const showBanner = (text: string, kind: 'good' | 'bad' | 'plain', sub?: string, ms = 1500) => {
    setBanner({ text, sub, kind, key: Date.now(), });
    clearTimeout(bannerTimer.current);
    bannerTimer.current = setTimeout(() => setBanner(null), ms);
  };
  const skipGuide = () => {
    guidingRef.current = false;
    setGuiding(false);
    (G.current as Game).guideStep = 'done';
    setBubble(null);
    say(GUS.skipped, 3500);
    onGuideDone?.(true);
  };

  // Keys: Space casts and reels, P or Esc pauses.
  useEffect(() => {
    const typing = (t: EventTarget | null) => t instanceof HTMLElement && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
    const down = (e: KeyboardEvent) => {
      const g = G.current as Game;
      if (typing(e.target) || g.paused === 'question') return;
      const k = e.key.toLowerCase();
      if (k === 'p' || (k === 'escape' && !g.paused)) {
        e.preventDefault();
        if (g.paused === null && !g.finishing) {
          g.paused = 'menu';
          g.hold = g.key = g.btn = false;
          setMenu(true);
        }
        return;
      }
      if (k === 'escape' && g.paused === 'menu') {
        e.preventDefault();
        g.paused = null;
        setMenu(false);
        return;
      }
      if (e.key === ' ' || e.code === 'Space') {
        if (g.paused) return;
        e.preventDefault();
        (e.target as HTMLElement | null)?.blur?.();
        g.key = true;
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.code === 'Space') (G.current as Game).key = false;
    };
    const clear = () => {
      const g = G.current as Game;
      g.hold = g.key = g.btn = false;
    };
    const hide = () => {
      const g = G.current as Game;
      if (document.hidden) {
        clear();
        if (g.paused === null && !g.finishing) {
          g.paused = 'menu';
          setMenu(true);
        }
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
    const reduced = reducedMotion();
    const scene = new FishScene(start.spot, start.time);
    scene.weather = start.weather ?? 'sun';
    const fx = new Fx(reduced);
    preload([spotArt(start.spot), 'gus']);
    preloadSounds();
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

    const snd = (name: Parameters<typeof playSlice>[0], vol = 0.8, rate = 1) => {
      if (soundRef.current) playSlice(name, { vol, rate });
    };
    let serpentSeen = false;
    const bite = () => start.bites[g.slot];
    const setPhase = (p: Phase) => {
      g.phase = p;
      g.phaseT = 0;
      g.view.phase = p;
      setHud((h) => ({ ...h, phase: p }));
    };
    const prompt = (text: string) => setHud((h) => (h.prompt === text ? h : { ...h, prompt: text }));
    const floatXY = () => scene.floatAt(g.view.dist);

    // Pointer: holding anywhere casts and reels.
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement | null)?.closest('[data-rbui]') || g.paused) return;
      g.hold = true;
      e.preventDefault();
    };
    const onUp = () => {
      g.hold = false;
    };
    stage.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    // ----- what happens at each change
    const startCast = () => {
      setPhase('charging');
      g.view.power = 0;
      snd('bail-click', 0.6);
      prompt('Let go to cast!');
      if (g.guideStep === 'cast') say('Now let go!', 2500);
    };
    const release = () => {
      g.castPower = g.view.power;
      setPhase('casting');
      g.view.cast = 0;
      snd('rod-swish', 0.8, 0.9 + g.castPower * 0.3);
      setTimeout(() => snd('line-out', 0.5), 140);
      prompt('');
    };
    const landed = () => {
      const f = scene.floatAt(15);
      fx.splash(f.x, f.y, 0.7);
      snd('plop', 0.8);
      g.view.dist = 15;
      g.waitFor = Math.min(7, Math.max(1.8, bite().waitSteps * DT));
      g.nextNibble = 0.9 + Math.random() * 0.7;
      setPhase('wait');
      prompt('Watch the float…');
      if (guidingRef.current && g.guideStep !== 'done') {
        g.guideStep = 'wait';
        say(GUS.wait, 0);
      }
      if (start.time === 'night') showTip('night', GUS.night);
      if (start.serpent && !serpentSeen && g.slot === Math.min(1, casts - 1)) {
        serpentSeen = true;
        scene.showSerpent = true;
        showBanner('Look! The friendly sea serpent!', 'plain', undefined, 2800);
        setAnnounce('Look! The friendly sea serpent!');
      }
    };
    const bites = () => {
      const f = floatXY();
      fx.splash(f.x, f.y, 1);
      snd('splash', 0.9);
      g.view.nibble = 0;
      setPhase('bite');
      prompt('');
      showBanner(SHORT.bite, 'good', undefined, 900);
      setAnnounce(SHORT.bite);
    };
    const askOrHook = () => {
      const q = start.maths ? start.questions[g.slot] : undefined;
      if (!q) {
        goRef.current.hook();
        return;
      }
      g.paused = 'question';
      g.hold = g.key = g.btn = false;
      setQuestion({ q, slot: g.slot });
      if (guidingRef.current && g.guideStep !== 'done') say(GUS.bite, 0);
      else talkRef.current(GUS.bite);
    };
    const hook = () => {
      const b = bite();
      if (noFight(b.fish)) {
        // Marina the mermaid: a right answer is the catch. No fight.
        g.fights[g.slot] = '';
        g.outcomes[g.slot] = 'caught';
        g.bin.push({ fish: b.fish, grams: b.grams });
        g.view.fish = { id: b.fish, grams: b.grams, v: b.v };
        const f = floatXY();
        fx.splash(f.x, f.y, 1.2);
        snd('big-splash', 0.7);
        g.view.dist = 0.6;
        g.view.lift = 0;
        setHud((h) => ({ ...h, casts: [...g.outcomes], caught: g.bin.length, coins: g.bin.reduce((n, x) => n + fishCoins(x.fish, x.grams), 0) }));
        setPhase('landed');
        prompt('');
        showBanner('Marina the mermaid swims up and gives you a pearl!', 'good', undefined, 3200);
        setAnnounce('Marina the mermaid swims up and gives you a pearl!');
        return;
      }
      g.fight = newFight(b, start.stats, { gentle: start.gentle, safe: start.firstTrip });
      g.reels = [];
      g.started = false;
      g.acc = 0;
      g.slackT = 0;
      g.hold = g.key = g.btn = false;
      g.view.fish = { id: b.fish, grams: b.grams, v: b.v };
      g.view.dist = g.fight.distance;
      g.view.tension = g.fight.tension;
      g.view.stamina = 1;
      g.view.surge = 0;
      g.view.snapped = 0;
      g.view.jump = 0;
      setHud((h) => ({ ...h, band: g.fight?.band ?? h.band }));
      setPhase('fight');
      prompt(touchy ? 'Hold to reel!' : 'Hold the mouse or space bar to reel!');
      showBanner(SHORT.fishOn, 'good', undefined, 1100);
      talkRef.current(SHORT.fishOn);
      if (guidingRef.current && g.guideStep !== 'done') {
        g.guideStep = 'fight';
        say(touchy ? GUS.fight : GUS.fightKeys, 0);
      }
    };
    const stolen = () => {
      g.outcomes[g.slot] = 'missed';
      g.fights[g.slot] = '';
      const f = floatXY();
      fx.splash(f.x, f.y, 0.6);
      snd('fish-splash', 0.7);
      g.view.fish = null;
      setHud((h) => ({ ...h, casts: [...g.outcomes] }));
      setPhase('lost');
      showBanner(SHORT.stolen, 'bad', undefined, 1500);
      if (guidingRef.current) say(GUS.missed, 4000);
    };
    const next = () => {
      g.slot++;
      g.view.fish = null;
      g.view.snapped = 0;
      g.view.lift = 0;
      g.view.dist = 15;
      if (g.slot >= casts) {
        finish();
        return;
      }
      g.hold = g.key = g.btn = false;
      setPhase('ready');
      prompt(touchy ? 'Hold anywhere, let go to cast' : 'Hold the mouse or space bar, let go to cast');
      if (guidingRef.current && g.guideStep !== 'done') {
        g.guideStep = 'cast';
        say(touchy ? GUS.cast : GUS.castKeys, 0);
      }
    };
    goRef.current = { hook, stolen, next };

    const endFight = (state: FightState['state']) => {
      const b = bite();
      g.fights[g.slot] = encodeInputs(g.reels);
      g.hold = g.key = g.btn = false;
      setLoop('reel-wind', 0);
      setLoop('reel-drag', 0);
      setLoop('line-strain', 0);
      if (state === 'caught') {
        g.outcomes[g.slot] = 'caught';
        g.bin.push({ fish: b.fish, grams: b.grams });
        const f = floatXY();
        fx.splash(f.x, f.y, 1.2);
        snd('big-splash', 0.7);
        g.view.dist = 0.6;
        g.view.lift = 0;
        setHud((h) => ({ ...h, casts: [...g.outcomes], caught: g.bin.length, coins: g.bin.reduce((n, x) => n + fishCoins(x.fish, x.grams), 0) }));
        setPhase('landed');
        prompt('');
      } else {
        g.outcomes[g.slot] = state === 'snapped' ? 'snapped' : 'escaped';
        const f = floatXY();
        if (state === 'snapped') {
          g.view.snapped = 0.01;
          snd('line-snap', 0.9);
          showBanner('The line snapped!', 'bad', 'Ease off sooner next time', 1800);
          if (guidingRef.current) say(GUS.snapped, 4000);
          else showTip('snap', GUS.snapped);
        } else {
          fx.splash(f.x, f.y, 1);
          snd('fish-splash', 0.9);
          showBanner('It got away!', 'bad', 'The line was too slack', 1800);
          if (guidingRef.current) say(GUS.escaped, 4000);
          else showTip('escape', GUS.escaped);
        }
        setHud((h) => ({ ...h, casts: [...g.outcomes] }));
        setPhase('lost');
        prompt('');
      }
    };

    const showCard = () => {
      const b = bite();
      const isNew = !g.seen.has(b.fish);
      const isRecord = !isNew && b.grams > (g.best[b.fish] ?? 0);
      g.seen.add(b.fish);
      g.best[b.fish] = Math.max(g.best[b.fish] ?? 0, b.grams);
      g.paused = 'card';
      setCard({ fish: b.fish, grams: b.grams, coins: fishCoins(b.fish, b.grams), isNew, isRecord, medal: sizeMedal(b.fish, b.grams), v: b.v });
      if (soundRef.current) playSlice('kalimba', { vol: 0.35, which: isNew ? 1 : isRecord ? 2 : 0 });
      talkRef.current(GUS.caught);
      if (guidingRef.current && g.guideStep !== 'done') {
        g.guideStep = casts > 1 ? 'cast' : 'done';
      }
    };

    const finish = () => {
      if (g.finishing) return;
      g.finishing = true;
      g.paused = 'end';
      g.hold = g.key = g.btn = false;
      setSaving('saving');
      showBanner(SHORT.tripDone, 'plain', undefined, 1600);
      if (soundRef.current) playSlice('kalimba', { vol: 0.35, which: 3 });
      const send = () =>
        backend.finish(start.seed, g.fights).then(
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
    };
    // The card's Continue button comes back here.
    cardDone.current = () => {
      g.paused = null;
      setCard(null);
      setBubble(null);
      next();
    };

    // ----- the frame
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const real = Math.min(0.1, (now - last) / 1000);
      last = now;
      const v = g.view;
      const paused = g.paused !== null;
      const press = g.hold || g.key;
      if (!paused) {
        g.t += real;
        g.phaseT += real;
        const auto = autopilot && g.guideStep === 'done';
        switch (g.phase) {
          case 'ready':
            if (press || (auto && g.phaseT > 0.6)) startCast();
            break;
          case 'charging': {
            const p = (g.phaseT / CHARGE_SECONDS) % 2;
            v.power = p < 1 ? p : 2 - p;
            if ((!press && !auto) || (auto && g.phaseT > 0.9)) release();
            break;
          }
          case 'casting':
            v.cast = g.phaseT / CAST_SECONDS;
            if (v.cast >= 1) {
              v.cast = 1;
              landed();
            }
            break;
          case 'wait':
            v.nibble = Math.max(0, v.nibble - real * 2.5);
            if (g.phaseT >= g.nextNibble && g.phaseT < g.waitFor - 0.9) {
              v.nibble = 1;
              g.nextNibble = g.phaseT + 0.8 + Math.random() * 1.3;
              const f = floatXY();
              fx.ripple(f.x, f.y + f.s * 0.1, 22);
              snd('plop', 0.28, 1.3);
            }
            if (g.phaseT >= g.waitFor) bites();
            break;
          case 'bite':
            if (g.phaseT > 0.85) askOrHook();
            break;
          case 'fight':
            fightFrame(real, press, auto);
            break;
          case 'landed':
            v.lift = Math.min(1, g.phaseT / 1.3);
            if (g.phaseT < real * 1.5) snd('fish-flop', 0.8);
            if (g.phaseT > 1.3 && g.paused === null) showCard();
            break;
          case 'lost':
            if (v.snapped > 0) v.snapped = Math.min(1, v.snapped + real * 1.2);
            if (g.phaseT > 1.9) next();
            break;
          default:
            break;
        }
      }
      v.time = g.t;
      v.reeling = g.phase === 'fight' && g.started && (press || g.btn || (autopilot && g.guideStep === 'done'));
      fx.update(real);
      scene.draw(c2d, v, fx);

      // The tension bar, the line and the fish's tiredness, straight on the page (not React state: 60 a second).
      const f = g.fight;
      if (g.phase === 'fight' && f) {
        if (needleRef.current) needleRef.current.style.left = `${Math.min(100, (Math.max(0, f.tension) / TENSION_SCALE) * 100)}%`;
        if (staminaRef.current) staminaRef.current.style.width = `${Math.round((1 - f.stamina) * 100)}%`;
        if (lineRef.current) lineRef.current.style.width = `${Math.round((1 - Math.min(1, f.distance / 15)) * 100)}%`;
        if (metresRef.current) metresRef.current.textContent = `${Math.max(0, Math.round(f.distance))} m to go`;
        warnRef.current?.classList.toggle('rb-warn--on', f.surge > 0.45 && g.started);
        meterRef.current?.classList.toggle('rb-meter--hot', f.tension > 0.85);
      }
      // Sound loops follow the fight.
      if (now - g.lastLoop > 90) {
        g.lastLoop = now;
        const on = soundRef.current && !g.paused;
        if (g.phase === 'fight' && f && on && g.started) {
          setLoop('reel-wind', v.reeling ? 0.4 : 0, 0.8 + (f.reelSpeed ?? 1) * 0.25);
          setLoop('reel-drag', !v.reeling && f.surge > 0.25 ? Math.min(0.5, f.surge * 0.6) : 0);
          setLoop('line-strain', f.tension > 0.85 ? Math.min(0.7, (f.tension - 0.8) * 3.5) : 0);
        } else {
          setLoop('reel-wind', 0);
          setLoop('reel-drag', 0);
          setLoop('line-strain', 0);
        }
      }

      if (g.finishing && g.reply !== undefined && !g.replied) {
        g.doneT += real;
        if (g.doneT > 1.4) {
          g.replied = true;
          onFinishedRef.current(g.reply);
        }
      }
      raf = requestAnimationFrame(frame);
    };

    /** The fight's fixed steps for this frame. */
    const fightFrame = (real: number, press: boolean, auto: boolean) => {
      const f = g.fight;
      if (!f) return;
      const v = g.view;
      if (!g.started && (press || g.btn || auto)) {
        g.started = true;
        prompt(touchy ? 'Hold to reel. Let go to ease off.' : 'Hold to reel. Let go to ease off.');
        if (g.guideStep === 'fight') setBubble(null);
      }
      if (g.started) {
        g.acc += real * 1000;
        let steps = 0;
        while (g.acc >= STEP_MS && steps < MAX_STEPS_A_FRAME && f.state === 'fighting') {
          g.acc -= STEP_MS;
          steps++;
          const reeling = auto ? botReel(f) : g.hold || g.key || g.btn;
          g.reels.push(reeling);
          stepFight(f, reeling);
          for (const ev of f.events) {
            const p = scene.fishSpot(v);
            if (ev === 'surge') {
              snd('fish-splash', 0.55, 0.9);
              fx.splash(p.x, p.y, 0.6);
              if (!g.surgeSaid) {
                g.surgeSaid = true;
                if (guidingRef.current) say(GUS.surge, 4500);
                else showTip('surge', GUS.surge);
              }
            } else if (ev === 'special') {
              const move = LEGEND_MOVES[bite().fish];
              if (move) showBanner(move, 'good', undefined, 1500);
            } else if (ev === 'jump') {
              v.jump = 0.001;
              fx.splash(p.x, p.y, 1.1);
              snd('big-splash', 0.55, 1.1);
            }
          }
        }
        if (steps >= MAX_STEPS_A_FRAME) g.acc = 0;
        v.tension = f.tension;
        v.dist = f.distance;
        v.surge = f.surge;
        v.stamina = f.stamina;
        if (v.jump > 0) v.jump = v.jump + real * 1.6 >= 1 ? 0 : v.jump + real * 1.6;
        // Going slack: a gentle nudge (once).
        g.slackT = f.tension < 0.14 ? g.slackT + real : 0;
        if (g.slackT > 1.6) {
          g.slackT = -9;
          if (guidingRef.current) say(GUS.slack, 3500);
          else showTip('slack', GUS.slack);
        }
        if (f.state !== 'fighting') endFight(f.state);
      }
    };

    // First words and the opening state.
    if (guide) say(`${GUS.hello}`, 6000);
    if (guide) {
      setTimeout(() => {
        if (guidingRef.current && g.guideStep === 'hello') {
          g.guideStep = 'cast';
          say(touchy ? GUS.cast : GUS.castKeys, 0);
        }
      }, 4200);
    } else if (start.time === 'night') {
      showTip('night', GUS.night);
    }
    raf = requestAnimationFrame(frame);
    return () => {
      stopLoops();
      cancelAnimationFrame(raf);
      ro?.disconnect();
      stage.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      clearTimeout(bubbleTimer.current);
      clearTimeout(tipTimer.current);
      clearTimeout(bannerTimer.current);
    };
    // The trip is made once for this start reply.
  }, []);
  const cardDone = useRef<() => void>(() => undefined);

  const g = G.current as Game;
  // The sound switch is off or the tab hides: the loops go quiet at once.
  useEffect(() => {
    if (!soundOn) stopLoops();
  }, [soundOn]);

  const openMenu = () => {
    if (g.paused || g.finishing) return;
    g.paused = 'menu';
    g.hold = g.key = g.btn = false;
    setMenu(true);
  };
  const resume = () => {
    g.paused = null;
    setMenu(false);
  };

  useAmbience(start.spot, start.time, start.weather ?? 'sun', question !== null || card !== null || menu);

  const q = question?.q;
  const fighting = hud.phase === 'fight';
  const [lo, hi] = hud.band;
  const note = `${spotName(start.spot)}${start.firstTrip ? ` · ${FIRST_TRIP.casts} casts` : ''}`;

  return (
    <div className="rb-play" data-phase={hud.phase} data-spot={start.spot}>
      <div className="rb-stage" ref={stageRef}>
        <canvas ref={canvasRef} className="rb-canvas" role="img" aria-label={`${note}. Hold to cast and to reel.`} />
      </div>

      <div className="rb-hud rb-hud--left" data-rbui>
        <span className="rb-chip rb-chip--casts" role="img" aria-label={`Cast ${Math.min(casts, g.slot + 1)} of ${casts}`}>
          {hud.casts.map((o, i) => (
            <span key={i} className={`rb-bait${o ? ` rb-bait--${o}` : ''}${i === g.slot && !o ? ' rb-bait--now' : ''}`} aria-hidden="true">{o === 'caught' ? '🐟' : o === 'snapped' ? '✂️' : o === 'escaped' ? '💨' : o === 'missed' ? '🪝' : '•'}</span>
          ))}
        </span>
        <span className="rb-chip rb-chip--coins" aria-label={`${hud.caught} fish in the chilly bin worth ${hud.coins} coins`}><span className="rb-ico rb-ico--coin" aria-hidden="true" />{hud.coins}</span>
        {start.gentle && <span className="rb-chip" title="Gentle mode" aria-label="Gentle mode">🪶</span>}
      </div>
      <div className="rb-hud rb-hud--right" data-rbui>
        {guiding && !bubble && <button type="button" className="rb-btn rb-btn--small rb-btn--ghost" onClick={skipGuide}>Skip guide</button>}
        <button type="button" className="rb-btn rb-btn--small" onClick={openMenu} aria-label="Pause"><span aria-hidden="true">⏸</span> Pause</button>
      </div>

      {fighting && (
        <div className="rb-fighthud" data-rbui>
          <div className="rb-meter" ref={meterRef} role="img" aria-label="Line tension: keep the needle in the green zone">
            <span className="rb-meter__slack">Slack</span>
            <span className="rb-meter__snap">Snap!</span>
            <span className="rb-meter__band" style={{ left: `${(lo / TENSION_SCALE) * 100}%`, width: `${((hi - lo) / TENSION_SCALE) * 100}%` }} />
            <span className="rb-meter__danger" style={{ left: `${(1 / TENSION_SCALE) * 100}%` }} />
            <span className="rb-meter__needle" ref={needleRef} />
          </div>
          <div className="rb-gauges">
            <span className="rb-gauge"><span className="rb-gauge__label">Line in</span><span className="rb-gauge__bar"><span className="rb-gauge__fill rb-gauge__fill--line" ref={lineRef} /></span><span className="rb-gauge__n" ref={metresRef}>15 m to go</span></span>
            <span className="rb-gauge"><span className="rb-gauge__label">Fish tired</span><span className="rb-gauge__bar"><span className="rb-gauge__fill rb-gauge__fill--tired" ref={staminaRef} /></span></span>
          </div>
          <div className="rb-warn" ref={warnRef} role="status"><span aria-hidden="true">⚠️</span> {SHORT.easeOff}</div>
        </div>
      )}

      {fighting && (
        <button
          type="button" className="rb-reelbtn" data-rbui aria-label="Reel. Hold to wind the line in."
          onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); g.btn = true; e.preventDefault(); }}
          onPointerUp={() => { g.btn = false; }} onPointerCancel={() => { g.btn = false; }} onLostPointerCapture={() => { g.btn = false; }}
          onKeyDown={(e) => { if (e.key === 'Enter') { g.btn = true; } }} onKeyUp={(e) => { if (e.key === 'Enter') g.btn = false; }}
        >
          <span aria-hidden="true">🎣</span> REEL
        </button>
      )}

      {hud.prompt && !menu && !question && !card && (
        <div className="rb-prompt" aria-hidden="true">
          <span className="rb-prompt__sub">{spotName(start.spot)}</span>
          <span className="rb-prompt__text">{hud.prompt}</span>
        </div>
      )}
      {banner && (
        <div key={banner.key} className={`rb-banner rb-banner--${banner.kind}`} role="status">
          <span className="rb-banner__text">{banner.text}</span>
          {banner.sub && <span className="rb-banner__sub">{banner.sub}</span>}
        </div>
      )}
      <div className="rb-talk" data-rbui>
        {bubble && <GusSays text={bubble} onSkip={guiding ? skipGuide : undefined} />}
        {tip && !bubble && (
          <FirstTimeTip prefix="rb" who="Gus" face={<GusFace size={44} />} say={tip} n={0} of={1} nextLabel="Next" lastLabel="Got it" closeLabel="Close the tip" onNext={() => setTip(null)} onClose={() => setTip(null)} />
        )}
      </div>

      {card && (
        <div className="rb-cardwrap" role="dialog" aria-modal="true" aria-labelledby="rb-card-h" data-rbui>
          <div className="rb-card">
            <p className="rb-card__tag">{card.isNew ? <span className="rb-pill rb-pill--new">{SHORT.newFish}</span> : card.isRecord ? <span className="rb-pill rb-pill--record">{SHORT.newRecord}</span> : <span className="rb-pill">{SHORT.caught}</span>}</p>
            {card.v && <p className="rb-card__tag"><span className="rb-pill rb-pill--new">{variantBadge(card.v)}</span></p>}
            <FishPic id={card.fish} width={220} height={130} label={FISH[card.fish].name} />
            <h2 id="rb-card-h" className="rb-card__name" tabIndex={-1}>{FISH[card.fish].name}</h2>
            {FISH[card.fish].reo && <p className="rb-card__reo">{FISH[card.fish].reo}</p>}
            {card.fish === 'gumboot' ? <p className="rb-card__reo">{SHORT.gumboot}</p> : (
              <p className="rb-card__stats">{fishLengthCm(card.fish, card.grams)} cm · {(card.grams / 1000).toFixed(card.grams < 1000 ? 2 : 1)} kg</p>
            )}
            <p className="rb-card__coins"><span className="rb-ico rb-ico--coin" aria-hidden="true" /> {card.coins === 0 ? 'No coins for this one' : `${card.coins} ${card.coins === 1 ? 'coin' : 'coins'}`}{card.fish !== 'gumboot' && <span className={`rb-medal rb-medal--${card.medal}`}>{card.medal} size</span>}</p>
            <button type="button" className="rb-btn rb-btn--play rb-btn--big" data-key="enter" autoFocus onClick={() => cardDone.current()}>{g.slot + 1 >= casts ? 'To the fish stand' : 'Next cast'}</button>
          </div>
        </div>
      )}

      {menu && (
        <div className="rb-confirm" role="dialog" aria-label="Paused" data-rbui>
          <div className="rb-confirm__box">
            <p><strong>Paused</strong></p>
            <p>Take a breath. The fish waits for you.</p>
            <div className="rb-row">
              <button type="button" className="rb-btn rb-btn--play" onClick={resume} autoFocus>Keep fishing</button>
              <button type="button" className="rb-btn rb-btn--ghost" onClick={onLeave}>Leave (not saved)</button>
            </div>
          </div>
        </div>
      )}
      {saving === 'failed' && (
        <div className="rb-confirm" role="alertdialog" aria-label="Couldn’t save" data-rbui>
          <div className="rb-confirm__box">
            <p><strong>Your trip couldn’t be saved.</strong></p>
            <p>{savingWhy}</p>
            <div className="rb-row">
              <button type="button" className="rb-btn rb-btn--play" autoFocus onClick={() => { setSaving('saving'); void sendRef.current?.(); }}>Try again</button>
              <button type="button" className="rb-btn rb-btn--ghost" onClick={onLeave}>Dock</button>
            </div>
          </div>
        </div>
      )}
      <p className="rb-sr" aria-live="polite">{announce}</p>

      {q && question && (
        <QuestionModal
          question={shown(q)}
          title="Strike!"
          note="A fish has bitten! The game is paused. A right answer hooks the fish. A wrong answer and it steals the bait."
          spot="reel"
          onSubmit={async (value, ms): Promise<MarkedAnswer> => {
            let r: { correct: boolean; answer: number };
            try {
              r = await backend.answer(start.seed, q.slot, value, ms);
            } catch {
              // Not marked: it counts as not right (the server's replay sees no mark either).
              r = { correct: false, answer: NaN };
            }
            return { correct: r.correct, fact: factText(q.parts, r.answer), boxBefore: 0, boxAfter: 0, answer: r.answer, ...(r.correct ? { reward: SHORT.fishOn } : {}) };
          }}
          onDone={(res) => {
            g.paused = null;
            setQuestion(null);
            setBubble(null);
            if (res.correct) goRef.current.hook();
            else goRef.current.stolen();
          }}
        />
      )}
    </div>
  );
}

type TripProps = Parameters<typeof LineTrip>[0];

/** A trip: the Rock Pools are lifted rock by rock (PoolTrip.tsx); every other spot is the canvas and the fight. */
export function FishingScreen(props: TripProps) {
  useSpotMusic(props.start.spot);
  if (isPoolSpot(props.start.spot)) return <PoolTrip backend={props.backend} start={props.start} talk={props.talk} onFinished={props.onFinished} onLeave={props.onLeave} />;
  return <LineTrip {...props} />;
}
