/**
 * One run of one course: the picture, the clock, the controls and the pause / finish panels.
 *
 * The physics (shared/marble) moves in fixed 1/60-second steps whatever the screen is doing; this
 * file feeds it one input per step, writes the inputs down (so the run can be replayed exactly),
 * and asks the renderer to draw the latest state. Nothing is saved from here: it reports the finished
 * run through `onDone`.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useGameKeys } from '../../kit';
import { DT, MAX_GEM_BONUSES, RESCUE_GAP_STEPS } from '../../../shared/marble/config';
import type { Course } from '../../../shared/marble/course';
import { clockSteps, makeWorld, medalFor, newRun, stepRun, type ClockMode, type RunState } from '../../../shared/marble/engine';
import { BONUS, decodeInputs, inputPlayer, pushInput, REFUND } from '../../../shared/marble/inputs';
import type { LiteracyEnd } from '../../../shared/literacy/show';
import { plainSetup, type PublicQuestion, type RunSetup } from '../../../shared/marble/maths';
import { QuestionModal, type MarkedAnswer } from '../../maths/QuestionModal';
import { endOf, factOr, shown } from '../../maths/shownQuestion';
import { useSound } from '../../sound';
import { playSound } from '../sounds';
import { formatSteps } from './bests';
import { savedSteer, useTilt } from './tilt';
import { dragVector, KEYS_ARROWS, KEYS_LETTERS, KeyTracker, screenToCode } from './controls';
import { infoFor } from './courseInfo';
import { paletteFor } from './palette';
import { lowerQuality, startQuality, type Quality } from './quality';
import { isGoodGuess } from './guess';
import { gateSigns, gemSprites } from './signs';
import { questionOrder, questionToShow } from './questionOrder';
import type { MarbleView, OtherKind } from './renderer';

/** A recorded run to race against (from src/data/marble.ts). */
export interface GhostRun {
  name: string;
  steps: number;
  inputs: string;
  /** The shortcut doors that were open for that run (it only plays back with the same doors). */
  doors?: number[];
  /** The gems that were right for that run (they took time off, so playing it back needs them too). */
  gems?: number[];
}

export interface FinishedRun {
  courseId: string;
  mode: ClockMode;
  outcome: 'finished' | 'timeout';
  steps: number;
  falls: number;
  checkpoints: number;
  inputs: [number, number][];
  /** True if the run had maths questions (it counts on the with-maths board). */
  maths: boolean;
}

/** The server's mark for an answer (null if it could not be reached). */
export type Marker = (slot: number, answer: number, ms: number) => Promise<{ right: boolean; answer: number; end?: LiteracyEnd } | null>;

type Phase = 'loading' | 'ready' | 'playing' | 'reading' | 'question' | 'paused' | 'finished' | 'timeout' | 'broken';

/** The longest the game waits for a student to read a gate, in milliseconds. */
const READ_TIME_MS = 10_000;

/** The words on a question, as one line. */
const questionText = (q: PublicQuestion) => q.parts.map((p) => (p === '?' ? '…' : p)).join(' ');

const MEDAL = { gold: '🥇 Gold', silver: '🥈 Silver', bronze: '🥉 Bronze' } as const;
const DEAD_ZONE = 14;

// ---- cheers (visual only: nothing here touches the time or the score) ----
const CHEERS = ['Awesome!', 'Wicked!', 'Sweet as!', 'Choice!', 'Mean!', 'Ka pai!', 'Nice one!'];
const AIR_WORDS = ['WHOOSH!', 'BIG AIR!', 'WHEEE!'];
const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];
/** A jump this long in the air (seconds) gets a cheer. */
const BIG_AIR_SECONDS = 0.6;
/** Rolling this long (seconds) without a fall gets "On a roll!". */
const STREAK_SECONDS = 10;
type PopKind = 'check' | 'gem' | 'nice' | 'air' | 'roll' | 'oops' | 'finish';
/** Show a short pop near the top of the stage. It removes itself, never takes a tap, and at most three show at once. */
function showPop(host: HTMLElement | null, text: string, kind: PopKind) {
  if (!host) return;
  while (host.childElementCount >= 3) host.firstElementChild?.remove();
  const el = document.createElement('div');
  el.className = `marble-pop marble-pop--${kind}`;
  el.textContent = text;
  host.appendChild(el);
  window.setTimeout(() => el.remove(), 1200);
}

/** Medal glow colours and star count for the finish panel. Purely for show. */
const MEDAL_GLOW = { gold: '#facc15', silver: '#e2e8f0', bronze: '#fb923c' } as const;
const starsFor = (medal: keyof typeof MEDAL | null, falls: number) => (medal === 'gold' || falls === 0 ? 3 : medal === 'silver' || falls <= 1 ? 2 : 1);

/** A time that rolls up from 0 to the real one in about a second. */
function CountUp({ steps }: { steps: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      el.textContent = formatSteps(steps);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 1000);
      el.textContent = formatSteps(steps * (1 - (1 - k) ** 3));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [steps]);
  return <span ref={ref}>{formatSteps(steps)}</span>;
}

const CONFETTI_COLOURS = ['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#ec4899', '#f97316', '#a78bfa'];
/** CSS confetti falling over the finish panel: a few more bits for gold. Hidden when motion is reduced. */
function Confetti({ count }: { count: number }) {
  const bits = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 1.6,
        dur: 2.2 + Math.random() * 1.8,
        drift: (Math.random() - 0.5) * 120,
        spin: 360 + Math.random() * 540,
        colour: CONFETTI_COLOURS[i % CONFETTI_COLOURS.length],
        round: i % 4 === 0,
      })),
    [count],
  );
  return (
    <div className="marble-confetti" aria-hidden="true">
      {bits.map((b, i) => (
        <i
          key={i}
          className={b.round ? 'marble-confetti__bit marble-confetti__bit--round' : 'marble-confetti__bit'}
          style={{ left: `${b.left}%`, background: b.colour, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s`, '--drift': `${b.drift}px`, '--spin': `${b.spin}deg` } as React.CSSProperties}
        />
      ))}
    </div>
  );
}

const prefersReducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const isCoarse = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

export function RunScreen({
  course,
  mode,
  best,
  canTryHard,
  ghost,
  twoPlayer = false,
  hundred = false,
  setup: givenSetup,
  readTime = false,
  onAnswer,
  onDone,
  onAgain,
  onHard,
  onExit,
}: {
  course: Course;
  mode: ClockMode;
  /** The student's best time for this course and mode (clock steps), before this run. */
  best?: number;
  /** The "try hard mode" button is offered after a finish (the student has finished this course before). */
  canTryHard: boolean;
  /** A see-through marble that replays this recorded run. */
  ghost?: GhostRun | null;
  /** Two marbles on one keyboard: arrow keys and W A S D. Nothing is saved. */
  twoPlayer?: boolean;
  /** Wear the Hundred Marble (Century Club look; colours only). */
  hundred?: boolean;
  /** The open doors, gates and questions for this run (from the server). Without one: arrows, and no maths. */
  setup?: RunSetup;
  /** Pause when a gate's question comes into view, until the student presses Go. */
  readTime?: boolean;
  /** Marks a pit-stop answer on the server. */
  onAnswer?: Marker;
  onDone: (run: FinishedRun) => { isBest: boolean };
  onAgain: () => void;
  onHard: () => void;
  onExit: () => void;
}) {
  const { soundOn } = useSound();
  // A run with no setup from the server (offline) is a plain one: arrows at the gates, with the doors chosen here.
  const setup = useMemo(() => givenSetup ?? plainSetup(course), [givenSetup, course]);
  const answerRef = useRef(onAnswer);
  answerRef.current = onAnswer;
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const popsRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const time2Ref = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<Phase>('loading');
  const phaseRef = useRef<Phase>('loading');
  const [falls, setFalls] = useState(0);
  const [checkpoints, setCheckpoints] = useState(0);
  const [announce, setAnnounce] = useState('');
  const [banner, setBanner] = useState<{ kind: 'gate' | 'gems'; question: PublicQuestion } | null>(null);
  const [ask, setAsk] = useState<{ slot: number; question: PublicQuestion; kind: 'pit' | 'quick' | 'rescue'; off: string } | null>(null);
  // "Guess your time" (maths only, never saved): what the student typed, and how it turned out.
  const [guess, setGuess] = useState('');
  const guessRef = useRef('');
  guessRef.current = guess;
  const [guessResult, setGuessResult] = useState<{ guess: number; star: boolean } | null>(null);
  const [toast, setToast] = useState('');
  const resumeRef = useRef<() => void>(() => {});
  const closeAskRef = useRef<(right: boolean) => void>(() => {});
  const askKindRef = useRef<'pit' | 'quick' | 'rescue'>('pit');
  const askOffRef = useRef('');
  const [result, setResult] = useState<{ steps: number; medal: keyof typeof MEDAL | null; isBest: boolean; falls: number; ghost?: 'beat' | 'lost' | 'tie'; winner?: 1 | 2 | 0 } | null>(null);
  const [stickSide, setStickSide] = useState<'left' | 'right'>('right');
  const [showStick, setShowStick] = useState(isCoarse);
  const [coarse] = useState(isCoarse);
  const keys = useRef(new KeyTracker(twoPlayer ? KEYS_ARROWS : undefined));
  const keys2 = useRef(new KeyTracker(KEYS_LETTERS));
  const pointerPush = useRef<[number, number] | null>(null);
  const stickPush = useRef<[number, number] | null>(null);
  const tilt = useTilt();
  const tiltPush = tilt.push;
  const tiltOn = tilt.state === 'on';
  const tiltOnRef = useRef(false);
  tiltOnRef.current = tiltOn;
  const [tiltNote, setTiltNote] = useState('');
  useEffect(() => {
    if (tilt.state === 'no-sensor') setTiltNote("Tilt isn't available on this device, using the stick.");
    else if (tilt.state === 'denied') setTiltNote("Tilt needs your OK to work, so we're using the stick.");
  }, [tilt.state]);
  const { enable: enableTilt } = tilt;
  useEffect(() => {
    // iPads only allow tilt after a tap; other devices can pick up the saved choice straight away.
    const needsTap = typeof DeviceOrientationEvent !== 'undefined' && typeof (DeviceOrientationEvent as { requestPermission?: unknown }).requestPermission === 'function';
    if (isCoarse() && !twoPlayer && savedSteer() === 'tilt' && !needsTap) void enableTilt();
  }, [enableTilt, twoPlayer]);
  const dragStart = useRef<{ id: number; x: number; y: number } | null>(null);
  const restartRef = useRef<() => void>(() => {});

  const goto = useCallback((p: Phase) => {
    phaseRef.current = p;
    setPhase(p);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    let disposed = false;
    let raf = 0;
    let view: MarbleView | null = null;
    const world = makeWorld(course, { mode, openDoors: setup.doors, rightGems: setup.rightGems });
    let state: RunState = newRun(world);
    let prev: RunState = { ...state };
    // A ghost and a second player each have a world and a run of their own, stepped together with ours.
    const ghostRuns = ghost && !twoPlayer ? decodeInputs(ghost.inputs) : null;
    const ghostWorld = ghostRuns ? makeWorld(course, { mode, openDoors: ghost?.doors ?? [], rightGems: ghost?.gems ?? [] }) : null;
    let ghostState: RunState | null = ghostWorld ? newRun(ghostWorld) : null;
    let ghostPrev: RunState | null = ghostState ? { ...ghostState } : null;
    let ghostNext = ghostRuns ? inputPlayer(ghostRuns) : null;
    const world2 = twoPlayer ? makeWorld(course, { mode, openDoors: setup.doors, rightGems: setup.rightGems }) : null;
    let state2: RunState | null = world2 ? newRun(world2) : null;
    let prev2: RunState | null = state2 ? { ...state2 } : null;
    const kinds: OtherKind[] = [...(ghostWorld ? ['ghost' as const] : []), ...(world2 ? ['rival' as const] : [])];
    let runs: [number, number][] = [];
    let acc = 0;
    let last = performance.now();
    let slowFrames = 0;
    let frames = 0;
    let quality: Quality = startQuality(navigator.userAgent, window.devicePixelRatio || 1);
    let qualityChecks = 0;
    let skip = false;
    let lastFalls = 0;
    let lastChecks = 0;
    let lastPits = 0;
    let lastGems = 0;
    let rescuesAsked = 0;
    let lastRescueAt = -Infinity;
    let nearGate = -1;
    let nearTrail = -1;
    // One question at a time: only the question on screen shows its answers on the course (one player, maths on).
    const oneAtATime = setup.maths && !twoPlayer;
    let focusKey = '';
    const order = questionOrder(course);
    const passedTrails = new Set<number>();
    const read = new Set<number>();
    let readTimer = 0;
    let wasGrounded = true;
    let reported = false;
    const reduced = prefersReducedMotion();
    const pop = (text: string, kind: PopKind) => showPop(popsRef.current, text, kind);
    // Air time and the no-fall streak, in physics steps (visual cheers only).
    let airSteps = 0;
    let streakFrom = 0;

    restartRef.current = () => {
      state = newRun(world);
      prev = { ...state };
      if (ghostWorld && ghostRuns) {
        ghostState = newRun(ghostWorld);
        ghostPrev = { ...ghostState };
        ghostNext = inputPlayer(ghostRuns);
      }
      if (world2) {
        state2 = newRun(world2);
        prev2 = { ...state2 };
      }
      runs = [];
      acc = 0;
      lastFalls = 0;
      lastChecks = 0;
      lastPits = 0;
      lastGems = 0;
      airSteps = 0;
      streakFrom = 0;
      popsRef.current?.replaceChildren();
      rescuesAsked = 0;
      lastRescueAt = -Infinity;
      nearGate = -1;
      nearTrail = -1;
      focusKey = '';
      if (oneAtATime) view?.focus(null);
      passedTrails.clear();
      setGuessResult(null);
      read.clear();
      window.clearTimeout(readTimer);
      setBanner(null);
      setAsk(null);
      setToast('');
      wasGrounded = true;
      reported = false;
      setFalls(0);
      setCheckpoints(0);
      setResult(null);
      setAnnounce('');
      goto('ready');
    };

    const readInput2 = (): number => {
      const k = keys2.current;
      if (!k.any) return 0;
      const [x, y] = k.vector();
      return screenToCode(x, y);
    };

    const readInput = (): number => {
      const k = keys.current;
      if (k.any) {
        const [x, y] = k.vector();
        return screenToCode(x, y);
      }
      const push = (tiltOnRef.current ? tiltPush.current : null) ?? stickPush.current ?? pointerPush.current;
      return push ? screenToCode(push[0], push[1]) : 0;
    };

    const say = (text: string) => setAnnounce(text);
    const beep = (s: Parameters<typeof playSound>[0]) => {
      if (soundRef.current) playSound(s);
    };

    // Two players: the first marble over the line wins. Nothing is saved.
    const finishTwo = () => {
      if (reported || !state2) return;
      reported = true;
      const one = state.outcome === 'finished' ? state.finishSteps : Infinity;
      const two = state2.outcome === 'finished' ? state2.finishSteps : Infinity;
      const winner = one === two ? 0 : one < two ? 1 : 2;
      setResult({ steps: Math.min(one, two), medal: null, isBest: false, falls: state.falls, winner });
      beep('win');
      say(winner === 0 ? 'A tie!' : `Player ${winner} wins!`);
      goto('finished');
    };

    const finish = () => {
      if (reported) return;
      reported = true;
      popsRef.current?.replaceChildren();
      const finished = state.outcome === 'finished';
      const steps = finished ? state.finishSteps : state.steps + state.penalty;
      const { isBest } = onDone({
        courseId: course.def.id, mode, outcome: finished ? 'finished' : 'timeout', steps, falls: state.falls, checkpoints: state.checkpoints.length, inputs: runs, maths: setup.maths,
      });
      // Guess your time: within 10% of the real time is a star. Never saved.
      const wanted = Number(guessRef.current);
      if (finished && setup.maths && !twoPlayer && Number.isFinite(wanted) && wanted > 0) setGuessResult({ guess: wanted, star: isGoodGuess(wanted, steps / 60) });
      if (finished) {
        const ghostResult = ghost && ghostRuns ? (steps < ghost.steps ? 'beat' : steps > ghost.steps ? 'lost' : 'tie') : undefined;
        setResult({ steps, medal: mode === 'up' ? medalFor(course, steps, setup.maths) : null, isBest, falls: state.falls, ghost: ghostResult });
        beep('win');
        say(`Finished in ${formatSteps(steps)}.`);
        goto('finished');
      } else {
        setResult({ steps, medal: null, isBest: false, falls: state.falls });
        beep('end');
        say('Out of time. Try again!');
        goto('timeout');
      }
    };

    // A pit-stop question: the number pad over the course. A right answer takes a couple of seconds off (the BONUS input).
    // `off` is what a right answer takes off, in words ("2 seconds", "half a second").
    const openAsk = (q: PublicQuestion, kind: 'pit' | 'quick' | 'rescue', off = '') => {
      askKindRef.current = kind;
      askOffRef.current = off;
      setAsk({ slot: q.slot, question: q, kind, off });
      goto('question');
    };
    closeAskRef.current = (right: boolean) => {
      if (right) {
        const rescue = askKindRef.current === 'rescue';
        pushInput(runs, rescue ? REFUND : BONUS);
        prev = { ...state };
        stepRun(world, state, rescue ? REFUND : BONUS);
        const off = askOffRef.current.charAt(0).toUpperCase() + askOffRef.current.slice(1);
        pop(rescue ? 'Right! No time lost' : `${pick(CHEERS)} ${askOffRef.current ? `−${askOffRef.current.replace(' seconds', 's').replace(' second', 's')}` : ''}`.trim(), 'nice');
        setToast(rescue ? 'Right! No time lost for that fall' : `Right! ${off} off your time`);
        beep('item');
        say(rescue ? 'Right! The fall cost you no time.' : `Right! ${off} off your time.`);
        window.setTimeout(() => setToast(''), 2500);
      }
      setAsk(null);
      goto('playing');
    };
    resumeRef.current = () => {
      window.clearTimeout(readTimer);
      if (phaseRef.current === 'reading') goto('playing');
    };

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((t - last) / 1000, 0.1);
      last = t;
      if (!view) return;
      if (phaseRef.current === 'playing') {
        acc += dt;
        let n = 0;
        while (acc >= DT && n < 6 && state.outcome === 'running' && (!state2 || state2.outcome === 'running')) {
          prev = { ...state };
          const input = readInput();
          pushInput(runs, input);
          stepRun(world, state, input);
          if (ghostWorld && ghostState && ghostNext) {
            ghostPrev = { ...ghostState };
            if (ghostState.outcome === 'running') stepRun(ghostWorld, ghostState, ghostNext());
          }
          if (world2 && state2) {
            prev2 = { ...state2 };
            stepRun(world2, state2, readInput2());
          }
          acc -= DT;
          n++;
          // Cheers: how long in the air, and how long since the last fall.
          if (!state.grounded) airSteps++;
          else {
            if (airSteps * DT > BIG_AIR_SECONDS) pop(pick(AIR_WORDS), 'air');
            airSteps = 0;
          }
          if (state.falls > lastFalls) {
            airSteps = 0;
            streakFrom = state.steps;
            pop('Whoops! Back you go', 'oops');
          } else if (state.steps - streakFrom >= STREAK_SECONDS / DT) {
            streakFrom = state.steps;
            pop('On a roll! 🔥', 'roll');
          }
          if (state.falls > lastFalls) {
            lastFalls = state.falls;
            setFalls(lastFalls);
            beep('black-hole');
            say('You fell. Back on the track.');
            // A rescue question (if the teacher allows them): a right answer takes the fall's time back. Never more than one in twenty seconds of play.
            if (setup.rescue && !state2 && rescuesAsked < setup.rescues.length && state.steps - lastRescueAt >= RESCUE_GAP_STEPS) {
              lastRescueAt = state.steps;
              openAsk(setup.rescues[rescuesAsked++], 'rescue');
              break;
            }
          }
          if (state.checkpoints.length > lastChecks) {
            lastChecks = state.checkpoints.length;
            setCheckpoints(lastChecks);
            beep('item');
            say('Checkpoint!');
            pop('CHECKPOINT!', 'check');
          }
          if (wasGrounded && !state.grounded && state.vz > 1) beep('hop');
          wasGrounded = state.grounded;
          // A new pit stop: the clock and the marble stop while the question is answered (the physics simply isn't stepped).
          if (setup.maths && !state2 && state.pitStops.length > lastPits) {
            const group = state.pitStops[lastPits];
            lastPits = state.pitStops.length;
            const q = setup.pits[group];
            if (q) {
              openAsk(q, course.pitKind[group] === 'c' ? 'pit' : 'quick', secondsOff(course.pitValue[group]));
              break;
            }
          }
          if (state.gemsTaken.length > lastGems) {
            lastGems = state.gemsTaken.length;
            beep('item');
            pop('+1 💎', 'gem');
            if (lastGems <= MAX_GEM_BONUSES) {
              setToast('Gem! 1 second off');
              say('Right gem. One second off your time.');
            } else {
              setToast(`That's ${MAX_GEM_BONUSES} gems, the most that count`);
            }
            window.setTimeout(() => setToast(''), 2000);
          }
        }
        if (n === 6) acc = 0;
        // The next question along the track, if the marble is near it: a gate's question only once every stop before it is done
        // (questionOrder.ts), so the maths comes in the order the track meets it. A gate's question can wait to be read.
        if (setup.maths && !state2 && phaseRef.current === 'playing') {
          const next = questionToShow(course, order, state, passedTrails);
          const near = next?.kind === 'gate' ? next.index : -1;
          const trail = next?.kind === 'gems' ? next.index : -1;
          if (trail !== nearTrail) {
            nearTrail = trail;
            if (near < 0) setBanner(trail >= 0 && setup.gems[trail] ? { kind: 'gems', question: setup.gems[trail].question } : null);
          }
          if (near !== nearGate) {
            nearGate = near;
            const gateQuestion = near >= 0 ? (setup.gates[near]?.question ?? null) : null;
            setBanner(gateQuestion ? { kind: 'gate', question: gateQuestion } : trail >= 0 && setup.gems[trail] ? { kind: 'gems', question: setup.gems[trail].question } : null);
            if (near >= 0 && readTime && !read.has(near)) {
              read.add(near);
              goto('reading');
              window.clearTimeout(readTimer);
              // Literacy is never timed: it waits for Go!.
              if (!gateQuestion?.literacy) readTimer = window.setTimeout(() => phaseRef.current === 'reading' && goto('playing'), READ_TIME_MS);
            }
          }
          const key = near >= 0 ? `gate${near}` : trail >= 0 ? `gems${trail}` : '';
          if (key !== focusKey) {
            focusKey = key;
            view.focus(near >= 0 ? { kind: 'gate', index: near } : trail >= 0 ? { kind: 'gems', index: trail } : null);
          }
        }
        if (state2) {
          if (state.outcome !== 'running' || state2.outcome !== 'running') finishTwo();
        } else if (state.outcome !== 'running') finish();
        // Slow device? After a couple of seconds, draw lighter, and check again once more later (Best can drop to Simple). The physics doesn't change.
        frames++;
        if (quality !== 'simple' && qualityChecks < 2 && frames > 30) {
          // The picture first lowers its own resolution (view.atMinRenderScale); only if it is already as low as it goes and still slow do we drop a level.
          if (dt > 0.026 && view.atMinRenderScale()) slowFrames++;
          if (frames === 150) {
            if (slowFrames > 30) {
              quality = lowerQuality(quality);
              view.setQuality(quality);
            }
            qualityChecks++;
            frames = 0;
            slowFrames = 0;
          }
        }
      }
      if (timeRef.current) {
        const steps = clockSteps(world, state);
        timeRef.current.textContent = formatSteps(steps);
      }
      if (time2Ref.current && world2 && state2) time2Ref.current.textContent = formatSteps(clockSteps(world2, state2));
      if (quality === 'simple' && skip) {
        skip = false;
        return;
      }
      skip = quality === 'simple' && phaseRef.current === 'playing';
      const others = [
        ...(ghostState && ghostPrev ? [{ prev: ghostPrev, now: ghostState }] : []),
        ...(state2 && prev2 ? [{ prev: prev2, now: state2 }] : []),
      ];
      view.draw(prev, state, phaseRef.current === 'playing' ? Math.min(1, acc / DT) : 1, dt, others);
    };

    const fit = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      if (w > 0 && h > 0) view?.resize(w, h);
    };
    const observer = new ResizeObserver(fit);
    observer.observe(stage);

    import('./renderer')
      .then(({ createView }) => {
        if (disposed) return;
        view = createView(canvas, course, world, paletteFor(course.def.id), reduced, kinds, gateSigns(course, setup), gemSprites(course, setup), setup.maths, quality, hundred);
        if (oneAtATime) view.focus(null);
        fit();
        goto('ready');
        raf = requestAnimationFrame((t) => {
          last = t;
          frame(t);
        });
      })
      .catch(() => !disposed && goto('broken'));

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      // A question has its own keys.
      if (phaseRef.current === 'question') return;
      const mine = keys.current.press(e.code);
      const second = twoPlayer && keys2.current.press(e.code);
      if (mine || second) {
        e.preventDefault();
        // A movement key starts the run, but never closes a gate's question: only Go!, a tap or Enter does.
        if (phaseRef.current === 'ready') goto('playing');
        return;
      }
      if (e.code === 'Enter' && phaseRef.current === 'reading' && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        resumeRef.current();
        return;
      }
      if (e.code === 'KeyP' || e.code === 'Escape') {
        if (phaseRef.current === 'playing') goto('paused');
        else if (phaseRef.current === 'paused') goto('playing');
      } else if (e.code === 'KeyR' && ['playing', 'paused', 'ready'].includes(phaseRef.current)) restartRef.current();
      else if ((e.code === 'Space' || e.code === 'Enter') && phaseRef.current === 'ready' && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        goto('playing');
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.current.release(e.code);
      keys2.current.release(e.code);
    };
    const onBlur = () => {
      keys.current.clear();
      keys2.current.clear();
      if (phaseRef.current === 'playing') goto('paused');
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    const onVisibility = () => document.visibilityState === 'hidden' && phaseRef.current === 'playing' && goto('paused');
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibility);
      keys.current.clear();
      keys2.current.clear();
      window.clearTimeout(readTimer);
      view?.dispose();
    };
    // The run is made once per course and mode; the callbacks it uses don't need to restart it.
  }, [course, mode, ghost, twoPlayer, setup, readTime]);

  // ---- dragging with a mouse, trackpad or finger ----
  const onPointerDown = (e: React.PointerEvent) => {
    // Tapping a button, the stick or the guess box (it sits on the course) must not start the run.
    if ((e.target as HTMLElement).closest('button, input, label, .marble-stick')) return;
    if (e.pointerType === 'touch') setShowStick(true);
    dragStart.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    try {
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    } catch {
      // The pointer is already gone: nothing to hold on to.
    }
    if (phaseRef.current === 'ready') goto('playing');
    else if (phaseRef.current === 'reading') resumeRef.current();
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragStart.current;
    if (!d || d.id !== e.pointerId) return;
    pointerPush.current = dragVector(e.clientX - d.x, e.clientY - d.y, DEAD_ZONE);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (dragStart.current?.id === e.pointerId) {
      dragStart.current = null;
      pointerPush.current = null;
    }
  };

  const mark = async (answer: number, ms: number): Promise<MarkedAnswer> => {
    const slot = ask?.slot ?? -1;
    const marker = answerRef.current;
    const reply = marker ? await marker(slot, answer, ms) : null;
    if (!reply) throw new Error('We couldn’t check that one. Try again, or skip it.');
    const q = ask?.question;
    const label = q?.choices && q.choiceLabels ? q.choiceLabels[q.choices.indexOf(reply.answer)] : String(reply.answer);
    return { ...endOf(reply), correct: reply.right, fact: q ? factOr(q, reply.answer, `The answer was ${label}.`) : `The answer was ${label}.`, boxBefore: 0, boxAfter: 0, answer: reply.answer, ...(reply.right ? { reward: ask?.kind === 'rescue' ? 'No time lost!' : `${ask?.off ?? '2 seconds'} off!` } : {}) };
  };

  const info = infoFor(course.def.id);
  const hard = mode === 'down';
  const playing = phase === 'playing';
  // Keys press the Keep rolling / Roll again buttons; the run's own keys (arrows, Esc, Enter on Ready and Go) stay in charge otherwise.
  const runRef = useRef<HTMLDivElement>(null);
  useGameKeys(runRef, phase === 'paused' || phase === 'finished' || phase === 'timeout' || phase === 'broken');

  return (
    <div className="marble-run" ref={runRef}>
      <div className="marble-hud">
        <div className="marble-hud__title">
          <strong>{info?.name ?? course.def.name}</strong>
          {hard && <span className="marble-hud__flame"> 🔥 Hard mode</span>}
          {twoPlayer && <span> · 2 players</span>}
          {ghost && !twoPlayer && <span> · 👻 {ghost.name} ({formatSteps(ghost.steps)})</span>}
        </div>
        <div className="marble-hud__clock" aria-label={hard ? 'Time left' : 'Time'}>
          {twoPlayer && <span aria-hidden="true">🔵 </span>}
          <span ref={timeRef}>0:00.00</span>
          {twoPlayer && (
            <>
              <span aria-hidden="true"> · 🟠 </span>
              <span ref={time2Ref} aria-label="Player 2 time">0:00.00</span>
            </>
          )}
        </div>
        <div className="marble-hud__stats">
          {twoPlayer ? <span>🔵 arrow keys · 🟠 W A S D</span> : <span>Falls: {falls}</span>}
          <span>Checkpoints: {checkpoints}</span>
        </div>
      </div>

      <div
        className="marble-stage"
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div ref={popsRef} className="marble-pops" aria-hidden="true" />
        {phase === 'finished' && result && result.winner === undefined && <div className="marble-flash" aria-hidden="true" />}
        <canvas ref={canvasRef} className="marble-canvas" role="img" aria-label={`The ${info?.name ?? course.def.name} course, seen from above and to the side. Your marble is the blue and white ball.`} />

        {setup.maths && banner && phase !== 'ready' && phase !== 'question' && (
          <div className="marble-gate" role="status">
            <p className="marble-gate__question" aria-label={banner.question.spoken}>
              {banner.kind === 'gate' ? 'Gate' : 'Gems'}: <strong>{questionText(banner.question)}</strong>
            </p>
            <p className="marble-gate__hint">
              {banner.kind === 'gate'
                ? 'Roll into the tunnel with the answer. A wrong tunnel is a dead end.'
                : `Roll through the gem with the answer: 1 second off each (up to ${MAX_GEM_BONUSES}). Wrong gems do nothing.`}
            </p>
            {phase === 'reading' && banner.kind === 'gate' && (
              <button type="button" className="button button--play" onClick={() => resumeRef.current()}>
                Go!
              </button>
            )}
          </div>
        )}
        {toast && <p className="marble-toast" role="status">{toast}</p>}
        {phase === 'question' && ask && (
          <QuestionModal
            question={shown(ask.question)}
            title={ask.kind === 'rescue' ? 'Rescue' : ask.kind === 'quick' ? 'Quick question' : 'Pit stop'}
            note={ask.kind === 'rescue' ? 'You fell! The clock has stopped. A right answer gives back the time the fall cost.' : `The clock has stopped. A right answer takes ${ask.off} off your time.`}
            onSubmit={mark}
            onDone={(result) => closeAskRef.current(result.correct)}
            onClose={() => closeAskRef.current(false)}
            closeLabel={ask.kind === 'rescue' ? 'Skip (no time back)' : 'Skip (no time off)'}
          />
        )}

        {phase === 'loading' && <div className="marble-overlay" role="status">Setting up the course…</div>}
        {phase === 'broken' && (
          <div className="marble-overlay" role="alert">
            <p>This game needs 3D graphics, and this device couldn’t start them.</p>
            <button type="button" className="button button--light" data-key="enter" onClick={onExit}>Back to courses</button>
          </div>
        )}
        {phase === 'ready' && (
          <div className="marble-overlay marble-overlay--light">
            <p className="marble-overlay__big">{hard ? 'Hard mode: beat the clock!' : 'Ready?'}</p>
            <p>
              {twoPlayer
                ? 'Player 1 (blue) uses the arrow keys. Player 2 (orange) uses W A S D. First over the line wins!'
                : ghost
                  ? <>A see-through ghost of {ghost.name} will race you. <span className="kb-hint">Press an arrow key or W A S D, or drag</span><span className="touch-hint">Drag</span> to start rolling.</>
                  : <><span className="kb-hint">Press an arrow key or W A S D, or drag</span><span className="touch-hint">Drag</span> to start rolling.</>}
            </p>
            {setup.maths && !twoPlayer && (
              <label className="marble-guess">
                <span>Guess your time, in seconds (just for fun):</span>
                <input type="number" inputMode="numeric" min={1} max={999} value={guess} onChange={(e) => setGuess(e.target.value.slice(0, 3))} onKeyDown={(e) => e.stopPropagation()} />
              </label>
            )}
            <button type="button" className="button button--play" onClick={() => goto('playing')}>Roll!</button>
          </div>
        )}
        {phase === 'paused' && (
          <div className="marble-overlay">
            <p className="marble-overlay__big">Paused</p>
            <div className="marble-overlay__buttons">
              <button type="button" className="button button--play" data-key="enter" onClick={() => goto('playing')}>Keep rolling</button>
              <button type="button" className="button button--light" onClick={() => restartRef.current()}>Start again</button>
              <button type="button" className="button button--light" onClick={onExit}>Courses</button>
            </div>
          </div>
        )}
        {(phase === 'finished' || phase === 'timeout') && result && (
          <div className={`marble-overlay${phase === 'finished' ? ' marble-overlay--party' : ''}`} role="dialog" aria-label="Run finished">
            {phase === 'finished' && <Confetti count={result.medal === 'gold' ? 90 : result.medal ? 55 : 36} />}
            {phase === 'finished' && result.isBest && <Confetti count={30} />}
            <p className={`marble-overlay__big${phase === 'finished' && result.winner === undefined ? ' marble-overlay__big--rainbow' : ''}`}>
              {result.winner !== undefined ? (result.winner === 0 ? 'A tie!' : `Player ${result.winner} wins!`) : phase === 'finished' ? 'Finished!' : 'Out of time'}
            </p>
            {result.winner !== undefined && (
              <p>
                {result.winner === 0 ? '' : `${result.winner === 1 ? '🔵' : '🟠'} `}
                {formatSteps(result.steps)}. This game isn’t saved.
              </p>
            )}
            {phase === 'finished' && result.winner === undefined && (
              <>
                <p className="marble-stars" aria-label={`${starsFor(result.medal, result.falls)} of 3 stars`}>
                  {[0, 1, 2].map((i) => (
                    <span key={i} className={i < starsFor(result.medal, result.falls) ? 'marble-star marble-star--on' : 'marble-star'} style={{ animationDelay: `${0.5 + i * 0.35}s` }} aria-hidden="true">
                      ★
                    </span>
                  ))}
                </p>
                <p className="marble-overlay__time"><CountUp steps={result.steps} />{hard && ' 🔥'}</p>
                {result.medal && (
                  <p className="marble-overlay__medal marble-medal" style={{ '--glow': MEDAL_GLOW[result.medal] } as React.CSSProperties}>
                    <span className="marble-medal__stamp">{MEDAL[result.medal].split(' ')[0]}</span> {MEDAL[result.medal].split(' ')[1]}
                  </p>
                )}
                {result.ghost && ghost && (
                  <p className={result.ghost === 'beat' ? 'marble-overlay__best marble-ghostwin' : 'marble-overlay__best'}>
                    {result.ghost === 'beat' ? `👻 You beat ${ghost.name}’s ghost!` : result.ghost === 'tie' ? `👻 A tie with ${ghost.name}!` : `👻 ${ghost.name}’s ghost was ${formatSteps(result.steps - ghost.steps)} faster. Try again!`}
                  </p>
                )}
                {result.isBest && <p className="marble-overlay__best marble-pb">⭐ New personal best!</p>}
                {guessResult && (
                  <p className="marble-overlay__best">
                    {guessResult.star
                      ? `⭐ Good guess! You said ${guessResult.guess} seconds and it took ${(result.steps / 60).toFixed(1)}.`
                      : `You guessed ${guessResult.guess} seconds. It took ${(result.steps / 60).toFixed(1)}.`}
                  </p>
                )}
                {!result.isBest && best !== undefined && <p>Your best: {formatSteps(best)}</p>}
                <p>{result.falls === 0 ? 'No falls. Smooth!' : `You fell ${result.falls} time${result.falls === 1 ? '' : 's'}.`}</p>
              </>
            )}
            {phase === 'timeout' && <p>The clock ran out. Nothing is lost: have another go.</p>}
            <div className="marble-overlay__buttons">
              <button type="button" className="button button--play" data-key="enter" onClick={onAgain}>Roll again</button>
              {phase === 'finished' && !hard && canTryHard && !twoPlayer && (
                <button type="button" className="button button--light" onClick={onHard}>Try hard mode 🔥</button>
              )}
              <button type="button" className="button button--light" onClick={onExit}>Courses</button>
            </div>
          </div>
        )}

        {/* Only while rolling: on a phone it would sit over the Ready, question and finish buttons (dragging anywhere starts a run). */}
        {showStick && !tiltOn && (phase === 'playing' || phase === 'reading') && <ThumbStick side={stickSide} onPush={(v) => (stickPush.current = v)} />}
      </div>

      <div className="marble-bar">
        <button type="button" className="button button--light" disabled={!playing && phase !== 'paused'} onClick={() => goto(playing ? 'paused' : 'playing')}>
          {phase === 'paused' ? 'Resume' : 'Pause'}
        </button>
        <button type="button" className="button button--light" onClick={() => restartRef.current()} disabled={phase === 'loading'}>Start again</button>
        <button type="button" className="button button--light" onClick={onExit}>Courses</button>
        {showStick && !tiltOn && (
          <button type="button" className="button button--light" onClick={() => setStickSide(stickSide === 'right' ? 'left' : 'right')}>
            Stick on the {stickSide === 'right' ? 'left' : 'right'}
          </button>
        )}
        {coarse && !twoPlayer && (
          <>
            <button
              type="button"
              className="button button--light"
              aria-pressed={tiltOn}
              disabled={tilt.state === 'starting'}
              onClick={() => {
                if (tiltOn) {
                  tilt.disable();
                  setTiltNote('');
                } else {
                  setTiltNote('');
                  void tilt.enable();
                }
              }}
            >
              Steer: {tiltOn ? 'Tilt' : 'Stick'}
            </button>
            {tiltOn && (
              <button type="button" className="button button--light" onClick={tilt.recentre}>Level</button>
            )}
          </>
        )}
        {tiltNote && <p className="marble-bar__help" role="status">{tiltNote}</p>}
        <p className="marble-bar__help">
          {twoPlayer ? 'Blue: arrow keys. Orange: W A S D. P to pause, R to start again.' : 'Arrow keys or W A S D to roll. Or drag. P to pause, R to start again.'}
        </p>
      </div>

      <div className="sr-only" role="status" aria-live="polite">{announce}</div>
    </div>
  );
}

/** Time off in words: "2 seconds", "1 second", "half a second". */
export function secondsOff(steps: number): string {
  if (steps === 30) return 'half a second';
  const sec = steps / 60;
  return sec === 1 ? '1 second' : `${sec} seconds`;
}

/** A thumb stick for touch screens: drag the knob the way you want to roll. */
function ThumbStick({ side, onPush }: { side: 'left' | 'right'; onPush: (v: [number, number] | null) => void }) {
  const baseRef = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState<[number, number]>([0, 0]);
  const active = useRef<number | null>(null);
  const RADIUS = 48;

  const update = (e: React.PointerEvent) => {
    const base = baseRef.current;
    if (!base) return;
    const r = base.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len > RADIUS) {
      dx = (dx / len) * RADIUS;
      dy = (dy / len) * RADIUS;
    }
    setKnob([dx, dy]);
    onPush(dragVector(dx, dy, 12));
  };
  const end = (e: React.PointerEvent) => {
    if (active.current !== e.pointerId) return;
    active.current = null;
    setKnob([0, 0]);
    onPush(null);
  };

  return (
    <div
      className={`marble-stick marble-stick--${side}`}
      ref={baseRef}
      aria-hidden="true"
      onPointerDown={(e) => {
        active.current = e.pointerId;
        try {
          e.currentTarget.setPointerCapture?.(e.pointerId);
        } catch {
          // The pointer is already gone.
        }
        update(e);
      }}
      onPointerMove={(e) => active.current === e.pointerId && update(e)}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <div className="marble-stick__knob" style={{ transform: `translate(${knob[0]}px, ${knob[1]}px)` }} />
    </div>
  );
}
