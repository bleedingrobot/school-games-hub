// Adapted from neon-fist (https://github.com/developerrutu/neon-fist), MIT licence © 2026 Rutu (developerrutu). See NEON-FIST-LICENSE.txt.
/**
 * The fight (docs/BRAWL-PLAN.md sections 1 and 6): a full-window canvas, a fixed 60 Hz step loop, power bars, the Super bar,
 * the round timer and round dots over the picture, a touch pad (or the keys), the shared question pop-up at every Super, and
 * Sprocket Sue's guided first fight.
 *
 * The rules step 60 times a second whatever the screen is doing (real time is added up and spent in 1/60 s steps). Every step's
 * input mask is recorded and the list goes to the server on finish, which replays it with its own Super marks
 * (shared/brawl/engine.ts replayFight). Steps are skipped only while nothing can happen: before the "Fight!" tap on the Versus
 * card, while paused, and while a Super's question is open; a skipped step is never recorded, so the replay sees exactly the
 * steps played here. The power-down slow-motion only makes real time longer than the steps, which the server allows.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { FLOOR_Y, METER_MAX, ROUND_SECONDS, STEPS_PER_SECOND, WINS_NEEDED } from '../../../shared/brawl/config';
import { botMask } from '../../../shared/brawl/bot';
import { encodeInputs, newFight, resolveSuper, stepFight, type FightEvent, type FightState } from '../../../shared/brawl/engine';
import { rivalByN } from '../../../shared/brawl/rivals';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { FirstTimeTip } from '../../kit';
import { useSound } from '../../sound';
import type { BrawlBackend, FinishReply, StartReply } from './api';
import { POSE_NAMES, preload } from './art';
import { Fx } from './effects';
import { Hands, backBlock, keyBit } from './hands';
import { Pad } from './PadSwitch';
import { RobotCanvas } from './RobotCanvas';
import { Scene } from './renderer';
import { sfx, type BrawlSfx } from './sfx';
import { pupilLook, rivalLook } from './sprites';
import { SueFace, SueSays } from './Sue';
import { SHORT, SUE } from './words';

const STEP_MS = 1000 / STEPS_PER_SECOND;
const MAX_STEPS_A_FRAME = 5;

const shown = (q: PublicQuestion): ShownQuestion => ({ id: q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels, maxLength: q.maxLength, input: q.input, figure: q.figure });

/** "6 × 7 = 42" from the question's parts, putting the answer where the question mark was. */
export function factText(parts: readonly string[], answer: number): string {
  if (!Number.isFinite(answer)) return '';
  return parts.some((p) => p.includes('?')) ? parts.map((p) => p.replace('?', String(answer))).join(' ') : `${parts.join(' ')} = ${answer}`;
}

type Pause = 'versus' | 'question' | 'menu' | 'end' | null;

/** What the fight keeps between frames (not React state: it changes 60 times a second). */
interface Game {
  state: FightState;
  hands: Hands;
  masks: number[];
  paused: Pause;
  time: number;
  prevMask: number;
  shake: number;
  flash: number;
  zoomKick: number;
  reply: FinishReply | null | undefined;
  replied: boolean;
  finishing: boolean;
  endWait: number;
  bannerRound: number;
  guideStep: 'hello' | 'block' | 'meter' | 'done';
  seenBlockHint: boolean;
  lastSound: Record<string, number>;
  superRight: boolean[];
}

interface Hud {
  hp: [number, number];
  max: [number, number];
  meter: number;
  timer: number;
  round: number;
  wins: [number, number];
  combo: number;
}

type Banner = { text: string; sub?: string; key: number; kind: 'good' | 'big' | 'plain' | 'super' };

const touchDevice = (): boolean => typeof matchMedia === 'function' && (matchMedia('(pointer: coarse)').matches || matchMedia('(max-width: 760px)').matches);
const PAD_KEY = 'brawl-pad';

export function FightScreen({ backend, start, guide = false, talk = () => undefined, onGuideDone, seen, markSeen, onFinished, onLeave, autopilot = false, speed = 1 }: {
  backend: BrawlBackend;
  start: StartReply;
  /** The guided first fight with Sue (rival 1). */
  guide?: boolean;
  /** Bella says a fixed line (voiceLines.ts). */
  talk?: (text: string) => void;
  onGuideDone?: (skipped: boolean) => void;
  /** First-time tips already seen, and marking one seen. */
  seen?: (kind: string) => boolean;
  markSeen?: (kinds: string[]) => void;
  /** Null: the server couldn't check the fight. */
  onFinished: (reply: FinishReply | null) => void;
  onLeave: () => void;
  /** Preview only: the rules' bot plays by itself, and how many times faster. */
  autopilot?: boolean;
  speed?: number;
}) {
  const rival = rivalByN(Number(start.rival)) ?? rivalByN(1)!;
  const looks = useMemo(() => [pupilLook(start.loadout.paint, start.loadout.top), rivalLook(rival.n, start.champion === true)] as const, [start.loadout.paint, start.loadout.top, rival.n, start.champion]);
  const { soundOn } = useSound();
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const G = useRef<Game | null>(null);
  if (G.current === null) {
    G.current = {
      state: newFight(rival.n, start.loadout, { gentle: start.gentle, champion: start.champion === true, maths: start.maths, firstFight: start.firstFight, seed: start.seed }),
      hands: new Hands(), masks: [], paused: 'versus', time: 0, prevMask: 0, shake: 0, flash: 0, zoomKick: 0, reply: undefined, replied: false,
      finishing: false, endWait: 0, bannerRound: 0, guideStep: guide ? 'hello' : 'done', seenBlockHint: false, lastSound: {}, superRight: [],
    };
  }
  const g0 = G.current;
  const [hud, setHud] = useState<Hud>(() => ({ hp: [g0.state.fighters[0].hp, g0.state.fighters[1].hp], max: [g0.state.fighters[0].maxHp, g0.state.fighters[1].maxHp], meter: 0, timer: ROUND_SECONDS, round: 1, wins: [0, 0], combo: 0 }));
  const [question, setQuestion] = useState<{ q: PublicQuestion; index: number } | null>(null);
  const [versus, setVersus] = useState(true);
  const [menu, setMenu] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const [tip, setTip] = useState<string | null>(null);
  const [banner, setBanner] = useState<Banner | null>(null);
  const [saving, setSaving] = useState<'saving' | 'failed' | null>(null);
  const [savingWhy, setSavingWhy] = useState('');
  const [announce, setAnnounce] = useState('');
  const [guiding, setGuiding] = useState(guide);
  const [padOn, setPadOn] = useState(() => {
    try {
      const v = localStorage.getItem(PAD_KEY);
      return v === null ? touchDevice() : v === '1';
    } catch {
      return touchDevice();
    }
  });
  const [turnTip, setTurnTip] = useState(() => typeof matchMedia === 'function' && matchMedia('(max-aspect-ratio: 1/1) and (max-width: 760px)').matches);
  const guidingRef = useRef(guide);
  const talkRef = useRef(talk);
  talkRef.current = talk;
  const bubbleTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const tipTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const bannerTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const onFinishedRef = useRef(onFinished);
  onFinishedRef.current = onFinished;
  const sendRef = useRef<(() => Promise<void>) | null>(null);
  const resolveRef = useRef<(right: boolean) => void>(() => undefined);
  const beginRef = useRef<() => void>(() => undefined);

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
    tipTimer.current = setTimeout(() => setTip(null), 6500);
  };
  const showBanner = (text: string, kind: Banner['kind'], sub?: string, ms = 1500) => {
    setBanner({ text, sub, kind, key: Date.now() + Math.random(), });
    setAnnounce(text);
    clearTimeout(bannerTimer.current);
    bannerTimer.current = setTimeout(() => setBanner(null), ms);
  };
  const skipGuide = () => {
    guidingRef.current = false;
    setGuiding(false);
    (G.current as Game).guideStep = 'done';
    say(SUE.skipped, 3500);
    onGuideDone?.(true);
  };

  // Keys: the fight's keys (hands.ts), P or Esc to pause. Hidden page or lost focus: pause.
  useEffect(() => {
    const pause = () => {
      const g = G.current as Game;
      if (g.paused === null && !g.state.finished) {
        g.paused = 'menu';
        g.hands.clear();
        setMenu(true);
      }
    };
    const down = (e: KeyboardEvent) => {
      const g = G.current as Game;
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (g.paused === 'question') return;
      const k = e.key.toLowerCase();
      if (g.paused === 'versus' && (k === 'enter' || k === ' ')) {
        e.preventDefault();
        beginRef.current();
        return;
      }
      if (k === 'p' || k === 'escape') {
        e.preventDefault();
        if (g.paused === 'menu') {
          g.paused = null;
          setMenu(false);
        } else pause();
        return;
      }
      if (g.paused) return;
      const bit = keyBit(e);
      if (!bit) return;
      if (t && /^(BUTTON|A)$/.test(t.tagName)) t.blur();
      e.preventDefault();
      if (!e.repeat) g.hands.keyDown(k, bit);
    };
    const up = (e: KeyboardEvent) => (G.current as Game).hands.keyUp(e.key.toLowerCase());
    const clear = () => (G.current as Game).hands.clear();
    const hide = () => {
      if (document.hidden) pause();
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
    const scene = new Scene(rival.league);
    const fx = new Fx(reduced);
    preload([`arena/${['rookie-yard', 'neon-city', 'sky-tower'][rival.league - 1]}`, 'guide/sue', 'hero/robot', `rivals/${rival.n}`, ...['hero', String(rival.n)].flatMap((r) => POSE_NAMES.map((p) => `poses/${r}/${p}`))]);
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

    const snd = (name: BrawlSfx, vol = 1, pitch = 1) => {
      if (soundRef.current) sfx(name, { vol, pitch });
    };
    const shake = (amount: number) => {
      if (!reduced) g.shake = Math.max(g.shake, amount);
    };
    const flash = (amount: number) => {
      g.flash = Math.max(g.flash, reduced ? amount * 0.4 : amount);
    };
    const kick = (amount: number) => {
      if (!reduced) g.zoomKick = Math.max(g.zoomKick, amount);
    };

    const onEvent = (ev: FightEvent) => {
      const s = g.state;
      switch (ev.type) {
        case 'hit': {
          const heavy = ev.damage >= 11;
          fx.hit(ev.x, ev.y, heavy, false, s.fighters[ev.who === 0 ? 0 : 1].face);
          snd(ev.move === 'kick' || ev.move === 'lowKick' || ev.move === 'jumpKick' ? 'kick' : heavy ? 'heavy' : 'punch');
          shake(ev.knock ? 9 : heavy ? 6 : 3);
          if (ev.counter) {
            fx.ring(ev.x, ev.y, '#ffffff', 10);
            fx.text('COUNTER!', ev.x, ev.y - 90, '#7be0ff', 34);
            snd('heavy');
          }
          if (ev.knock) kick(0.06);
          if (ev.who === 0 && ev.combo >= 3) fx.text(`${ev.combo} HITS!`, ev.x, ev.y - 50, '#ffe680', 30 + Math.min(14, ev.combo * 2));
          break;
        }
        case 'block':
          fx.hit(ev.x, ev.y, false, true, 1);
          snd('block');
          break;
        case 'whiff':
          snd('whoosh', 0.6);
          break;
        case 'special':
          snd(ev.move === 'uppercut' ? 'uppercut' : ev.move === 'spinKick' ? 'spin' : 'spark');
          break;
        case 'projectile':
          snd('spark');
          break;
        case 'ko':
          fx.powerDown(ev.x, FLOOR_Y);
          snd('powerDown');
          shake(12);
          flash(0.6);
          kick(0.14);
          showBanner(SHORT.poweredDown, 'big', undefined, 2000);
          talkRef.current(SHORT.poweredDown);
          break;
        case 'round-start':
          showBanner(SHORT.fight, 'big', undefined, 900);
          talkRef.current(SHORT.fight);
          snd('fight');
          break;
        case 'round-end':
          if (ev.by === 'time') {
            showBanner(ev.who < 0 ? SHORT.draw : SHORT.timeUp, 'plain', undefined, 1600);
            snd('roundEnd');
          }
          break;
        case 'super-ask':
          snd('superReady');
          break;
        case 'super-go':
          snd('superGo');
          flash(0.55);
          kick(0.1);
          showBanner(SHORT.superGo, 'super', undefined, 1100);
          talkRef.current(SHORT.superGo);
          break;
        case 'super-hit':
          fx.hit(ev.x, ev.y, true, false, 1);
          fx.ring(ev.x, ev.y, '#ffe680', 14);
          fx.ring(ev.x, ev.y, '#ff9ad8', 6);
          snd('superHit');
          shake(14);
          flash(0.7);
          kick(0.12);
          break;
        case 'super-miss':
          snd('superMiss');
          showBanner(SHORT.superMiss, 'plain', undefined, 2200);
          break;
        case 'rival-super':
          snd('superGo');
          flash(0.4);
          showBanner(`${rival.name}’s Super!`, 'super', undefined, 1200);
          break;
        case 'match-end':
          showBanner(ev.who === 0 ? SHORT.youWin : SHORT.youLose, ev.who === 0 ? 'good' : 'plain', undefined, 2400);
          talkRef.current(ev.who === 0 ? SHORT.youWin : SHORT.youLose);
          if (ev.who === 0) {
            fx.confetti(7, ['#ffd23a', '#ff3fa4', '#7be0ff', '#9bf06a', '#ff8a1f']);
            snd('win');
          } else snd('lose');
          break;
        case 'jump':
          snd('jump', 0.7);
          break;
        case 'down':
          fx.dust(ev.x, FLOOR_Y, 8);
          snd('land', 1);
          snd('heavy', 0.6);
          shake(8);
          break;
        case 'land':
          fx.dust(ev.x, FLOOR_Y, 3);
          snd('land', 0.7);
          break;
        default:
          break;
      }
      void s;
    };

    resolveRef.current = (right: boolean) => {
      const idx = g.state.pendingSuper?.index ?? 0;
      g.superRight[idx] = right;
      const evs = resolveSuper(g.state, right);
      for (const e of evs) onEvent(e);
      g.hands.clear();
    };
    beginRef.current = () => {
      if (g.paused !== 'versus') return;
      g.paused = null;
      setVersus(false);
      if (guidingRef.current) say(canvas.dataset.touch === '1' ? SUE.helloPunch : SUE.helloKeys, 0);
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
      guidingRef.current = false;
    };

    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const frame = (now: number) => {
      const real = Math.min(0.1, (now - last) / 1000);
      last = now;
      g.time += real;
      const s = g.state;

      if (!g.paused && !s.finished) {
        // The power-down plays in slow motion: real time only gets longer than the steps.
        const slow = s.phase === 'ko' && s.phaseT < 70 ? 0.45 : 1;
        acc += real * 1000 * speed * slow;
        let steps = 0;
        while (acc >= STEP_MS && steps < MAX_STEPS_A_FRAME * speed && !g.paused && !s.finished) {
          acc -= STEP_MS;
          steps++;
          const mask = autopilot
            ? botMask(s, g.prevMask, 0)
            : backBlock(g.hands.mask(), s.fighters[0].face, s.fighters[1].move !== null || s.projectiles.some((p) => p.owner === 1));
          g.prevMask = mask;
          g.masks.push(mask);
          const events = stepFight(s, mask);
          for (const ev of events) onEvent(ev);
          if (s.pendingSuper) {
            const slot = s.pendingSuper.index;
            const q = start.maths ? start.supers[slot] : undefined;
            if (!q) {
              resolveRef.current(true);
              continue;
            }
            if (autopilot) {
              // The preview's watch mode doesn't know the answer: it counts as not right (the server's replay sees no mark).
              resolveRef.current(false);
              continue;
            }
            g.paused = 'question';
            g.hands.clear();
            setQuestion({ q, index: slot });
            talkRef.current(SUE.paused);
            if (guidingRef.current) say(SUE.paused, 0);
            setAnnounce(SUE.paused);
            break;
          }
        }
        if (steps >= MAX_STEPS_A_FRAME * speed) acc = 0;
      } else acc = 0;

      if (s.finished) finish();

      // Round banners and Sue's guided steps.
      if (s.phase === 'intro' && g.bannerRound !== s.round && g.paused !== 'versus') {
        g.bannerRound = s.round;
        const text = s.round >= 3 ? SHORT.roundFinal : s.round === 2 ? SHORT.round2 : SHORT.round1;
        showBanner(text, 'plain', SHORT.ready, 1500);
        talkRef.current(text);
        snd('ready');
      }
      if (guidingRef.current && !g.paused) {
        const [me, foe] = s.fighters;
        if (g.guideStep === 'hello' && (g.masks.length > 240 || s.hitsLanded > 0)) {
          g.guideStep = 'block';
          setBubble(null);
        }
        if (g.guideStep === 'block' && foe.move && !g.seenBlockHint && s.phase === 'fight') {
          g.seenBlockHint = true;
          say(SUE.block, 4500);
        }
        if (me.meter >= METER_MAX && g.guideStep !== 'meter' && g.guideStep !== 'done') {
          g.guideStep = 'meter';
          say(SUE.meter, 6000);
        }
      } else if (!guidingRef.current && !g.paused && s.phase === 'fight') {
        if (s.fighters[0].meter >= METER_MAX && s.maths) showTip('meter', SUE.meter);
        if (s.phaseT > 300) showTip('special', SUE.special);
      }

      // Effects clocks.
      g.shake = Math.max(0, g.shake - real * 40);
      g.flash = Math.max(0, g.flash - real * 2.6);
      g.zoomKick = Math.max(0, g.zoomKick - real * 0.25);
      if (!g.paused || g.paused === 'end') fx.update(Math.min(3, real * 60));
      // Spark Ball tails and the Super rush's streaks.
      if (!g.paused && !reduced) {
        for (const p of s.projectiles) fx.trail(p.x, p.y, p.owner === 0 ? '#ffb02a' : '#ff3fa4');
        for (const f of s.fighters) if (f.move === 'super' && f.moveFrame > 10) fx.streaks(f.x, f.y, f.face);
      }

      if (g.finishing && g.reply !== undefined && !g.replied) {
        g.endWait += real;
        if (g.endWait >= 2.6) {
          g.replied = true;
          onFinishedRef.current(g.reply);
        }
      }

      const sh = g.shake;
      scene.draw(c2d, {
        state: s, time: g.time, fx, flash: g.flash, zoomKick: g.zoomKick, looks, matchOver: s.finished,
        shakeX: sh ? (Math.random() - 0.5) * sh : 0, shakeY: sh ? (Math.random() - 0.5) * sh : 0,
      });

      const [me, foe] = s.fighters;
      const next: Hud = { hp: [Math.max(0, Math.round(me.hp)), Math.max(0, Math.round(foe.hp))], max: [me.maxHp, foe.maxHp], meter: Math.min(METER_MAX, Math.round(me.meter)), timer: s.timer, round: s.round, wins: [me.rounds, foe.rounds], combo: me.combo };
      setHud((o) => (o.hp[0] === next.hp[0] && o.hp[1] === next.hp[1] && o.max[0] === next.max[0] && o.meter === next.meter && o.timer === next.timer && o.round === next.round && o.wins[0] === next.wins[0] && o.wins[1] === next.wins[1] ? o : next));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    // The Versus card moves on by itself (or on a tap) after a few seconds; the preview's bot never waits.
    const auto = setTimeout(() => beginRef.current(), autopilot ? 400 : 3400);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(auto);
      ro?.disconnect();
      clearTimeout(bubbleTimer.current);
      clearTimeout(tipTimer.current);
      clearTimeout(bannerTimer.current);
    };
    // The fight is made once for this start reply.
  }, []);

  const g = G.current as Game;
  const openMenu = () => {
    if (g.paused !== null) return;
    g.paused = 'menu';
    g.hands.clear();
    setMenu(true);
  };
  const resume = () => {
    g.paused = null;
    setMenu(false);
  };
  const choosePad = (on: boolean) => {
    setPadOn(on);
    try {
      localStorage.setItem(PAD_KEY, on ? '1' : '0');
    } catch {
      // Not remembered; that's fine.
    }
  };

  const q = question?.q;
  const superReady = hud.meter >= METER_MAX;
  const pct = (hp: number, max: number) => Math.max(0, Math.min(100, Math.round((hp / max) * 100)));
  const dots = (won: number) => Array.from({ length: WINS_NEEDED }, (_, i) => <span key={i} className={i < won ? 'bb-dot bb-dot--on' : 'bb-dot'} />);
  const lowMe = pct(hud.hp[0], hud.max[0]) <= 25;

  return (
    <div className="bb-play" data-pad={padOn ? 'on' : 'off'} data-guiding={guiding || undefined} data-bbfight>
      <div className="bb-stage" ref={stageRef}>
        <canvas ref={canvasRef} className="bb-canvas" data-touch={touchDevice() ? '1' : '0'} role="img" aria-label={`Fight against ${rival.name}. Use the keys or the buttons.`} />

        <div className="bb-hud" data-bbplay>
          <div className="bb-side bb-side--me" aria-label={`Your robot, power ${hud.hp[0]} of ${hud.max[0]}`}>
            <span className="bb-name">You</span>
            <span className={`bb-power${lowMe ? ' bb-power--low' : ''}`} role="meter" aria-label="Your power" aria-valuemin={0} aria-valuemax={hud.max[0]} aria-valuenow={hud.hp[0]}>
              <span className="bb-power__fill" style={{ width: `${pct(hud.hp[0], hud.max[0])}%` }} />
            </span>
            <span className="bb-rounds" aria-label={`${hud.wins[0]} rounds won`}>{dots(hud.wins[0])}</span>
            <span className={`bb-super${superReady ? ' bb-super--full' : ''}`} role="meter" aria-label="Super bar" aria-valuemin={0} aria-valuemax={METER_MAX} aria-valuenow={hud.meter}>
              <span className="bb-super__fill" style={{ width: `${hud.meter}%` }} /><span className="bb-super__word">{superReady ? 'SUPER READY!' : 'SUPER'}</span>
            </span>
          </div>
          <div className="bb-clock" aria-label={`${hud.timer} seconds left, round ${hud.round}`}>
            <span className="bb-clock__n">{hud.timer}</span>
            <span className="bb-clock__round">Round {hud.round}</span>
          </div>
          <div className="bb-side bb-side--foe" aria-label={`${rival.name}, power ${hud.hp[1]} of ${hud.max[1]}`}>
            <span className="bb-name">{start.champion ? `👑 ${rival.name}` : rival.name}</span>
            <span className="bb-power bb-power--foe" role="meter" aria-label={`${rival.name}’s power`} aria-valuemin={0} aria-valuemax={hud.max[1]} aria-valuenow={hud.hp[1]}>
              <span className="bb-power__fill" style={{ width: `${pct(hud.hp[1], hud.max[1])}%` }} />
            </span>
            <span className="bb-rounds" aria-label={`${hud.wins[1]} rounds won`}>{dots(hud.wins[1])}</span>
          </div>
        </div>

        <div className="bb-corner" data-bbplay>
          {start.gentle && <span className="bb-chip" title="Gentle mode" aria-label="Gentle mode">🪶</span>}
          {guiding && !bubble && <button type="button" className="bb-btn bb-btn--small bb-btn--ghost" onClick={skipGuide}>Skip guide</button>}
          <button type="button" className="bb-btn bb-btn--small" onClick={openMenu} aria-label="Pause"><span aria-hidden="true">⏸</span> Pause</button>
        </div>

        {banner && (
          <div key={banner.key} className={`bb-banner bb-banner--${banner.kind}`} role="status">
            <span className="bb-banner__text">{banner.text}</span>
            {banner.sub && <span className="bb-banner__sub">{banner.sub}</span>}
          </div>
        )}
        <div className="bb-talk">
          {bubble && <SueSays text={bubble} onSkip={guiding ? skipGuide : undefined} />}
          {tip && !bubble && (
            <FirstTimeTip prefix="bb" who="Sue" face={<SueFace size={44} />} say={tip} n={0} of={1} nextLabel="Next" lastLabel="Got it" closeLabel="Close the tip" onNext={() => setTip(null)} onClose={() => setTip(null)} />
          )}
        </div>

        {versus && (
          <div className="bb-versus" role="dialog" aria-label={`${rival.name} versus you`} data-bbplay onPointerDown={() => beginRef.current()}>
            <div className="bb-versus__side bb-versus__side--me">
              <RobotCanvas look={looks[0]} width={170} height={220} label="Your robot" glow="rgba(123,224,255,0.45)" />
              <span className="bb-versus__name">You</span>
            </div>
            <div className="bb-versus__mid">
              <span className="bb-versus__vs">VS</span>
              <span className="bb-versus__line">“{rival.line}”</span>
              <button type="button" className="bb-btn bb-btn--play bb-btn--big" autoFocus data-key="enter" onClick={() => beginRef.current()}>Fight!</button>
            </div>
            <div className="bb-versus__side bb-versus__side--foe">
              <RobotCanvas look={looks[1]} width={170} height={220} face={-1} label={rival.name} glow="rgba(255,63,164,0.45)" />
              <span className="bb-versus__name">{start.champion ? `👑 Champion ${rival.name}` : rival.name}</span>
            </div>
          </div>
        )}
      </div>

      <Pad hands={g.hands} on={padOn} superReady={superReady} turnTip={turnTip ? SUE.turn : null} onCloseTurn={() => setTurnTip(false)} />

      {menu && (
        <div className="bb-confirm" role="dialog" aria-label="Paused" data-bbplay>
          <div className="bb-confirm__box">
            <p><strong>Paused</strong></p>
            <p>Take a breath. The fight waits for you.</p>
            <label className="bb-check">
              <input type="checkbox" checked={padOn} onChange={(e) => choosePad(e.target.checked)} />
              <span>Show the touch buttons</span>
            </label>
            <div className="bb-row">
              <button type="button" className="bb-btn bb-btn--play" onClick={resume} autoFocus>Keep fighting</button>
              <button type="button" className="bb-btn bb-btn--ghost" onClick={onLeave}>Leave (not saved)</button>
            </div>
          </div>
        </div>
      )}
      {saving === 'failed' && (
        <div className="bb-confirm" role="alertdialog" aria-label="Couldn’t save" data-bbplay>
          <div className="bb-confirm__box">
            <p><strong>Your fight couldn’t be saved.</strong></p>
            <p>{savingWhy}</p>
            <div className="bb-row">
              <button type="button" className="bb-btn bb-btn--play" autoFocus onClick={() => { setSaving('saving'); void sendRef.current?.(); }}>Try again</button>
              <button type="button" className="bb-btn bb-btn--ghost" onClick={onLeave}>Ladder</button>
            </div>
          </div>
        </div>
      )}
      <p className="bb-sr" aria-live="polite">{announce}</p>

      {q && question && (
        <QuestionModal
          question={shown(q)}
          title="Super charge!"
          note="The fight is paused. A right answer fires your Super. A wrong one shows the answer, and the bar drops to half."
          spot="brawl"
          onSubmit={async (value, ms): Promise<MarkedAnswer> => {
            let r: { correct: boolean; answer: number };
            try {
              r = await backend.answer(start.seed, q.slot, value, ms);
            } catch {
              // Not marked: it counts as not right (the server's replay sees no mark either).
              r = { correct: false, answer: NaN };
            }
            return { correct: r.correct, fact: factText(q.parts, r.answer), boxBefore: 0, boxAfter: 0, answer: r.answer, ...(r.correct ? { reward: 'Super!' } : {}) };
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

