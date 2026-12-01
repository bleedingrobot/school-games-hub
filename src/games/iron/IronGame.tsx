/**
 * Iron Thunder's screens (docs/IRON-PLAN.md; Stage 3: crates, weapons and the server): the garage (pick a car while the
 * 3D scene circles it), a Quick Race on Test Yard against 7 computer cars, and the podium. The 3D view stays mounted the
 * whole time, full window. Stage 4 adds Grand Prix and Chief; Stage 5 the paintings.
 *
 * The physics runs at a fixed 30 steps a second whatever the screen does; a page more than 3 steps behind drops the time
 * instead of racing to catch up, and the picture draws between the last two steps. Every step's input goes to the
 * recorder; at the finish the `iron` server function replays the race from the seed, the log and each crate's weapon.
 *
 * A weapon crate never stops the race: the question opens, the computer driver steers your car (recorded like any
 * input) and the game's keys pause, while the weapon roulette spins. The server marks the answer; if no mark comes back
 * within 1.5 s the crate gives a plain roll instead (at most 3 a race) and an answer that couldn't be sent at all is
 * marked at the finish.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CARS, CLASSES, COUNTDOWN_STEPS, DT, STEPS_PER_SECOND, carById, type CarDef } from '../../../shared/iron/config';
import { ANSWER_WAIT_MS, DONE_TODAY, MAX_QUEUED, type ArmReport, type IronSave, type QueuedAnswer } from '../../../shared/iron/game';
import { decodeInput, encodeLog, inputCode, makeRecorder, type InputLog } from '../../../shared/iron/inputs';
import { WEAPONS, type ArmKind } from '../../../shared/iron/items';
import { boostNow, step, type RaceEvent, type World } from '../../../shared/iron/physics';
import { clock, newRace, placings, raceSeconds, trackById, type Race } from '../../../shared/iron/race';
import { inputsFor, replayRace } from '../../../shared/iron/replay';
import { botInput, makeBrain } from '../../../shared/iron/bot';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { seeded } from '../../../shared/seededRandom';
import { QuestionModal, type MarkedAnswer } from '../../maths/QuestionModal';
import { useSound } from '../../sound';
import { useTouchScreen } from '../../components/PhoneKit';
import { factText } from '../archery/factText';
import { ironSound, makeEngine, type Engine, type IronSound } from './audio';
import { IronError, type FinishReply, type IronBackend } from './backend';
import { Controls } from './controls';
import { HubButtons } from './HubButtons';
import type { Quality, RaceView, Snapshot } from './renderer';
import './iron.css';

const MAX_CATCH_UP = 3;
/** After you finish, the others get this long to cross the line before the podium. */
const PODIUM_WAIT = 10 * STEPS_PER_SECOND;
/** A crate's question left this long closes as a skip (one oil slick), so the computer can't drive a whole race for you. */
const ASK_LIMIT_MS = 20_000;
const QUALITY_KEY = 'iron-quality';
const CAR_KEY = 'iron-car';
/** A finished race not saved yet (no signal): kept on this device and sent again (docs/IRON-PLAN.md, section 9). */
const PENDING_KEY = 'iron-pending';
type FinishSend = Parameters<IronBackend['finish']>[0];

const keepPending = (race: FinishSend | null) => {
  try {
    if (race) localStorage.setItem(PENDING_KEY, JSON.stringify(race));
    else localStorage.removeItem(PENDING_KEY);
  } catch {
    /* private browsing: not kept */
  }
};
const readPending = (): FinishSend | null => {
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    return raw ? (JSON.parse(raw) as FinishSend) : null;
  } catch {
    return null;
  }
};
/** Worth sending again later: no signal, or the server was busy. */
const canRetry = (e: unknown) => !(e instanceof IronError) || e.code === 'busy';

const SOUNDS: Partial<Record<RaceEvent['kind'], IronSound>> = {
  'launch-big': 'launch', 'launch-small': 'launch', stall: 'stall', 'boost-blue': 'boost-blue', 'boost-orange': 'boost-orange',
  pad: 'pad', can: 'can', 'slip-boost': 'slip', bump: 'bump', scrape: 'scrape', crash: 'crash', land: 'land', tow: 'tow',
  lap: 'lap', finish: 'finish', crate: 'crate', hit: 'boom', slowed: 'splat', 'armour-pop': 'clang', girder: 'clang',
  'girder-warn': 'zap', mud: 'splat', scramble: 'zap', hook: 'fire',
};
const SHOUTS: Partial<Record<RaceEvent['kind'], string>> = {
  'launch-big': 'PERFECT LAUNCH!', 'launch-small': 'Good launch!', stall: 'Stalled! Wait for green', 'boost-blue': 'Blue boost!',
  'boost-orange': 'ORANGE BOOST!', 'slip-ready': 'Slipstream charged: pull out!', 'slip-boost': 'Slingshot!', pad: 'Boost pad!',
  can: '+ Nitro', tow: 'Tow crane!', crash: 'CRUNCH!', hit: 'KABOOM!', armour: 'Oil armour on!', 'armour-pop': 'Armour saved you!',
  'girder-warn': 'GIRDER INCOMING!', girder: 'CLANG!', mud: 'Mud on the windscreen!', hook: 'Hooked on!',
};

const ordinal = (n: number) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;
const racesWord = (n: number) => `${n} race${n === 1 ? '' : 's'} left today`;

function readQuality(): Quality {
  try {
    const q = localStorage.getItem(QUALITY_KEY);
    return q === 'pretty' || q === 'smooth' ? q : 'auto';
  } catch {
    return 'auto';
  }
}

interface Hud {
  place: number;
  of: number;
  lap: number;
  laps: number;
  time: number;
  speed: number;
  nitro: number;
  /** 0 none, 1 charging, 2 blue ready, 3 orange ready. */
  slide: number;
  slip: number;
  countdown: string;
  boost: number;
  /** The weapon held (−1 none), how many, and whether the roulette is spinning. */
  item: number;
  count: number;
  spinning: boolean;
  mud: boolean;
  scrambled: boolean;
  slowed: boolean;
}

interface Result {
  order: { carId: string; you: boolean; time: number | null }[];
  place: number;
  best: number;
  /** The replay here (as the server runs it) agreed with what you saw. */
  checked: boolean | null;
  log: InputLog;
  /** What the server saved, or why it couldn't. */
  saved: FinishReply | null;
  error: string;
  saving: boolean;
  /** Not saved for want of a signal: this can be sent again. */
  retry?: FinishSend | null;
}

/** One crate's question on screen: its slot and when it opened. */
interface Ask {
  slot: number;
  question: PublicQuestion;
}

/** What a race on screen keeps outside React: the server's questions and each crate's weapon as reported at the finish. */
interface RaceBook {
  seed: number;
  questions: PublicQuestion[];
  arms: ArmReport[];
  queued: QueuedAnswer[];
  plain: number;
}

/** `autoDrive` (the preview's ?auto=1): a computer driver steers your car, so the whole race and its replay check can be watched. */
export function IronGame({ backend, trial = false, extra, autoDrive = false }: { backend: IronBackend; trial?: boolean; extra?: ReactNode; autoDrive?: boolean }) {
  useTouchScreen();
  const { soundOn } = useSound();
  const [screen, setScreen] = useState<'menu' | 'race' | 'results' | 'done'>('menu');
  const [carId, setCarId] = useState(() => {
    try {
      return localStorage.getItem(CAR_KEY) ?? 'inferno';
    } catch {
      return 'inferno';
    }
  });
  const [quality, setQuality] = useState<Quality>(readQuality);
  const [race, setRace] = useState<Race>(() => newRace({ track: 'testyard', seed: 1, cars: [{ carId }] }));
  const [save, setSave] = useState<IronSave | null>(null);
  const [problem, setProblem] = useState<{ text: string; code: string | null } | null>(null);
  const [starting, setStarting] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [hud, setHud] = useState<Hud | null>(null);
  const [shout, setShout] = useState<{ text: string; key: number; kind?: string } | null>(null);
  const [ask, setAsk] = useState<Ask | null>(null);
  const [running, setRunning] = useState<'pretty' | 'smooth'>('pretty');
  const [loadFailed, setLoadFailed] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewRef = useRef<RaceView | null>(null);
  const controls = useMemo(() => new Controls(), []);
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;
  const qualityRef = useRef(quality);
  qualityRef.current = quality;
  const book = useRef<RaceBook>({ seed: 0, questions: [], arms: [], queued: [], plain: 0 });
  const askRef = useRef<Ask | null>(null);
  const askTimer = useRef(0);
  const worldRef = useRef<World | null>(null);
  const youRef = useRef(-1);

  const play = useCallback((s: IronSound) => {
    if (soundRef.current) ironSound(s);
  }, []);
  const say = useCallback((text: string, kind?: string) => setShout({ text, key: performance.now(), kind }), []);

  /** Sends a finished race; kept on the device until the server has it (or refuses it for good). */
  const sendFinish = useCallback((race: FinishSend) => {
    keepPending(race);
    setResult((r) => (r ? { ...r, error: '', saving: true } : r));
    backend.finish(race).then(
      (saved) => {
        keepPending(null);
        setResult((r) => (r ? { ...r, saved, saving: false } : r));
        setSave((s) => (s ? { ...s, left: saved.left, coins: saved.totalCoins } : s));
      },
      (e: unknown) => {
        const retry = canRetry(e);
        if (!retry) keepPending(null);
        const text = retry ? 'No signal: your race is kept on this device and saved when you’re back online.' : e instanceof Error ? e.message : 'Your race couldn’t be saved.';
        setResult((r) => (r ? { ...r, error: text, retry: retry ? race : null, saving: false } : r));
        if (e instanceof IronError && e.code === 'done-today') setSave((s) => (s ? { ...s, left: 0 } : s));
      },
    );
  }, [backend]);

  // The pupil's garage: coins and races left today (after sending a race kept from last time, if there is one).
  useEffect(() => {
    let live = true;
    const pending = readPending();
    const kept = pending
      ? backend.finish(pending).then(() => keepPending(null), (e: unknown) => {
          if (!canRetry(e)) keepPending(null);
        })
      : Promise.resolve();
    kept.then(() => backend.load()).then(
      (s) => {
        if (!live) return;
        setSave(s);
        if (s.left === 0) setScreen('done');
      },
      (e: unknown) => live && setProblem({ text: e instanceof Error ? e.message : 'Something went wrong.', code: e instanceof IronError ? e.code : null }),
    );
    return () => {
      live = false;
    };
  }, [backend]);

  // In the garage, the scene circles the car you're looking at.
  useEffect(() => {
    if (screen === 'menu' || screen === 'done') setRace(newRace({ track: 'testyard', seed: 1, cars: [{ carId }] }));
  }, [carId, screen]);

  /** Lands crate `slot`'s weapon (once): from the answer, a plain roll, or one oil slick for a skip. */
  const arm = useCallback((slot: number, kind: ArmKind) => {
    const w = worldRef.current;
    const you = youRef.current;
    const b = book.current;
    if (!w || you < 0 || b.arms.length !== slot) return false;
    (w.arms[you] ??= []).push({ step: w.step, kind });
    b.arms.push([slot, w.step, kind === 'plain' ? 1 : 0]);
    // Plain rolls past the race's questions don't count towards the 3.
    if (kind === 'plain' && slot < b.questions.length) b.plain++;
    return true;
  }, []);

  const closeAsk = useCallback(() => {
    window.clearTimeout(askTimer.current);
    askRef.current = null;
    setAsk(null);
    controls.clear();
  }, [controls]);

  // The 3D view, and the loop that runs the race.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let alive = true;
    let raf = 0;
    let view: RaceView | null = null;
    let engine: Engine | null = null;
    const w = race.world;
    const you = race.brains.findIndex((b) => b === null);
    const racing = screen === 'race';
    worldRef.current = racing ? w : null;
    youRef.current = you;
    const recorder = makeRecorder();
    let prev: Snapshot | null = null;
    let finishedAt = -1;
    let lastHud = 0;
    let lastBeep = -1;
    let snap: typeof import('./renderer').snapshot | null = null;
    const pilot = autoDrive ? makeBrain(seeded(race.setup.seed + 99), 0.95) : null;
    // Drives your car while a crate's question is open (on the racing line, no slides, nitro or weapons).
    const helper = makeBrain(seeded(race.setup.seed + 7), 0.9);

    // On a touch screen the car accelerates by itself (from GO).
    controls.autoGas = racing && document.documentElement.classList.contains('is-touch');
    const onKey = (e: KeyboardEvent) => {
      if (!racing || askRef.current) return;
      if (controls.press(e.code)) e.preventDefault();
    };
    const onKeyUp = (e: KeyboardEvent) => controls.release(e.code);
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKeyUp);
    const onResize = () => view?.resize();
    window.addEventListener('resize', onResize);

    /** A crate opened a question for you (or a plain roll past the race's questions). */
    const onAsk = (slot: number) => {
      const q = book.current.questions[slot];
      if (!q) {
        arm(slot, 'plain');
        return;
      }
      controls.clear();
      const open = { slot, question: q };
      askRef.current = open;
      setAsk(open);
      window.clearTimeout(askTimer.current);
      askTimer.current = window.setTimeout(() => {
        if (askRef.current !== open) return;
        if (arm(slot, 'wrong')) say('Too slow: one oil slick', 'bad');
        closeAsk();
      }, ASK_LIMIT_MS);
    };

    void import('./renderer')
      .then((mod) => {
        if (!alive) return;
        snap = mod.snapshot;
        view = mod.createRaceView(canvas, w, qualityRef.current);
        viewRef.current = view;
        view.follow(Math.max(0, you), !racing);
        prev = mod.snapshot(w);
        let last = performance.now();
        let acc = 0;
        if (racing && soundRef.current) {
          const cls = w.cars[you].cls;
          engine = makeEngine(cls === 'heavy', cls === 'muscle');
        }
        let lastSpin = -1;
        const frame = (now: number) => {
          if (!alive || !view || !prev || !snap) return;
          const seconds = Math.min(0.25, (now - last) / 1000);
          last = now;
          let input = controls.input();
          if (racing) {
            acc += seconds;
            let n = 0;
            while (acc >= DT && n < MAX_CATCH_UP) {
              acc -= DT;
              n++;
              snap(w, prev);
              if (askRef.current) input = { ...botInput(w, you, helper), slide: false, nitro: false, fire: false };
              else input = pilot ? botInput(w, you, pilot) : controls.input(w.step < COUNTDOWN_STEPS);
              const code = inputCode(input);
              const me = w.cars[you];
              // After the line your car just rolls home (nothing more is recorded).
              if (me.finished < 0) recorder.record(w.step, code);
              const inputs = inputsFor(race, race.brains.map(() => null));
              if (me.finished < 0) inputs[you] = decodeInput(code);
              const cd = COUNTDOWN_STEPS - w.step;
              if (cd > 0 && cd % STEPS_PER_SECOND === 0 && cd !== lastBeep) {
                lastBeep = cd;
                play('beep');
              }
              const events = step(w, inputs);
              view.events(events, w);
              for (const e of events) {
                if (e.kind === 'go') play('go');
                if (e.kind === 'fire' && e.car !== you && Math.hypot(e.x - me.x, e.z - me.z) < 30) play('fire');
                if (e.kind === 'boom' && e.car !== you && Math.hypot(e.x - me.x, e.z - me.z) < 40) play('boom');
                // A drone or girder heading for you: warn.
                if (e.kind === 'girder-warn' && e.car === you) say('GIRDER INCOMING!', 'bad');
                if (e.car !== you) {
                  if (e.kind === 'bump' && Math.hypot(e.x - me.x, e.z - me.z) < 8) play('bump');
                  continue;
                }
                if (e.kind === 'ask') onAsk(e.power ?? 0);
                if (e.kind === 'arm') {
                  const wp = WEAPONS[e.power ?? 0];
                  play(e.n === 3 ? 'arm' : wp.id === 'oil' && e.n === 1 ? 'tick' : 'arm');
                  say(`${wp.icon} ${wp.name}${(e.n ?? 1) > 1 ? ` ×${e.n}` : ''}!`, 'arm');
                }
                if (e.kind === 'fire') play(e.power === 8 || e.power === 5 ? 'zap' : 'fire');
                if (e.kind === 'slowed') say(e.power === 0 ? 'Oil slick!' : e.power === 8 ? 'EMP! Slowed down' : e.power === 7 ? 'Drone hit!' : 'Squashed!', 'bad');
                const s = SOUNDS[e.kind];
                if (s && !(e.kind === 'scrape' && Math.random() < 0.5)) play(s);
                let text = SHOUTS[e.kind];
                if (e.kind === 'lap') text = e.power === w.laps - 1 ? 'FINAL LAP!' : `Lap ${(e.power ?? 0) + 1}`;
                if (e.kind === 'land' && (e.power ?? 0) > 7) text = 'BIG AIR!';
                if (e.kind === 'bump' && (e.power ?? 0) > 6) text = 'SMASH!';
                if (text) say(text, e.kind === 'hit' || e.kind === 'girder' || e.kind === 'mud' ? 'bad' : undefined);
                if (e.kind === 'finish') finishedAt = w.step;
              }
              if (finishedAt >= 0 && (w.cars.every((c) => c.finished >= 0) || w.step - finishedAt > PODIUM_WAIT)) {
                finish();
                return;
              }
            }
            if (n === MAX_CATCH_UP) acc = 0;
          }
          view.draw(w, prev, racing ? acc / DT : 1, seconds, input.steer);
          const me = w.cars[Math.max(0, you)];
          engine?.update(me.speed, w.step < COUNTDOWN_STEPS ? 0 : input.throttle, boostNow(me));
          // The roulette ticks while it spins.
          if (racing && me.waiting >= 0 && now - lastSpin > 90) {
            lastSpin = now;
            play('tick');
          }
          if (racing && now - lastHud > 80) {
            lastHud = now;
            const order = placings(w);
            const cd = COUNTDOWN_STEPS - w.step;
            setHud({
              place: order.indexOf(you) + 1,
              of: w.cars.length,
              lap: Math.min(w.laps, me.lap + 1),
              laps: w.laps,
              time: me.finished >= 0 ? raceSeconds(me.finished) : raceSeconds(w.step),
              speed: Math.round(Math.abs(me.speed) * 3.6),
              nitro: me.nitro,
              slide: me.slide === 0 ? 0 : me.slideSteps >= 90 ? 3 : me.slideSteps >= 30 ? 2 : 1,
              slip: me.slipCharge,
              countdown: cd > 0 ? String(Math.ceil(cd / STEPS_PER_SECOND)) : cd > -STEPS_PER_SECOND ? 'GO!' : '',
              boost: Math.min(1, boostNow(me) / 10),
              item: me.item,
              count: me.itemCount,
              spinning: me.waiting >= 0,
              mud: me.mud > 0,
              scrambled: w.scramble > w.step,
              slowed: me.slowLeft > 0,
            });
            setRunning(view.running);
          }
          raf = requestAnimationFrame(frame);
        };
        raf = requestAnimationFrame(frame);
      })
      .catch(() => setLoadFailed(true));

    function finish() {
      alive = false;
      engine?.stop();
      window.clearTimeout(askTimer.current);
      askRef.current = null;
      setAsk(null);
      const order = placings(w);
      const log = recorder.log.slice();
      const b = book.current;
      // Check the race replays from the seed, your keys and the crates' weapons alone, as the server will.
      let checked: boolean | null = null;
      try {
        const logs = race.setup.cars.map((_, k) => (k === you ? log : null));
        const arms = race.setup.cars.map((_, k) => (k === you ? w.arms[you] ?? [] : []));
        const again = replayRace({ ...race.setup, arms }, logs);
        checked = again.cars[you].finished === w.cars[you].finished;
      } catch {
        checked = false;
      }
      setResult({
        order: order.map((k) => ({ carId: w.cars[k].carId, you: k === you, time: w.cars[k].finished >= 0 ? raceSeconds(w.cars[k].finished) : null })),
        place: order.indexOf(you) + 1,
        best: w.cars[you].bestLap / STEPS_PER_SECOND,
        checked,
        log,
        saved: null,
        error: '',
        saving: true,
      });
      setScreen('results');
      sendFinish({ seed: b.seed, inputs: encodeLog(log), arms: b.arms.slice(), queued: b.queued.slice() });
    }

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      engine?.stop();
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      controls.clear();
      view?.dispose();
      if (viewRef.current === view) viewRef.current = null;
    };
    // The loop belongs to one race on one screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [race, screen]);

  useEffect(() => {
    viewRef.current?.setQuality(quality);
    try {
      localStorage.setItem(QUALITY_KEY, quality);
    } catch {
      /* private browsing: not saved */
    }
  }, [quality]);

  const start = async () => {
    if (starting) return;
    play('click');
    try {
      localStorage.setItem(CAR_KEY, carId);
    } catch {
      /* not saved */
    }
    setStarting(true);
    setProblem(null);
    try {
      const go = await backend.start(carId);
      book.current = { seed: go.seed, questions: go.questions, arms: [], queued: [], plain: 0 };
      controls.clear();
      setHud(null);
      setShout(null);
      setResult(null);
      closeAsk();
      setSave((s) => (s ? { ...s, left: go.left } : s));
      setRace(newRace(go.setup));
      setScreen('race');
    } catch (e) {
      if (e instanceof IronError && e.code === 'done-today') {
        setSave((s) => (s ? { ...s, left: 0 } : s));
        setScreen('done');
      } else setProblem({ text: e instanceof Error ? e.message : 'The race couldn’t start.', code: e instanceof IronError ? e.code : null });
    } finally {
      setStarting(false);
    }
  };

  /** Marks a crate's answer on the server. No mark within 1.5 s: a plain roll now (the mark still shows when it comes). */
  const markCrate = async (value: number, ms: number): Promise<MarkedAnswer> => {
    const open = askRef.current;
    if (!open) throw new Error('That crate has gone.');
    const b = book.current;
    const slot = open.slot;
    const canPlain = () => b.plain < MAX_QUEUED;
    const timer = window.setTimeout(() => {
      if (canPlain() && arm(slot, 'plain')) say('Weak signal: plain weapon', 'arm');
    }, ANSWER_WAIT_MS);
    try {
      const reply = await backend.answer({ seed: b.seed, slot, answer: value, ms });
      window.clearTimeout(timer);
      arm(slot, reply.kind);
      if (reply.kind === 'wrong') play('oops');
      const q = open.question;
      const shown = factText(q, reply.answer);
      return {
        correct: reply.right,
        fact: `${shown}. One Oil Slick this time.`,
        boxBefore: 0,
        boxAfter: 0,
        answer: reply.answer,
        ...(reply.right ? { reward: reply.kind === 'triple' ? 'Quick! TRIPLE weapon!' : 'Weapon unlocked!' } : {}),
      };
    } catch (e) {
      window.clearTimeout(timer);
      if (e instanceof IronError && e.code === 'answered') throw e;
      // No signal at all: a plain roll now and the answer marked at the finish (at most 3 a race).
      if (canPlain() && arm(slot, 'plain')) {
        if (b.queued.length < MAX_QUEUED) b.queued.push([slot, value, ms]);
        say('No signal: your answer is marked at the finish', 'arm');
        closeAsk();
        return new Promise<MarkedAnswer>(() => undefined);
      }
      throw e;
    }
  };
  /** Skipped (or closed): one oil slick, as for a wrong answer, so the next crate can open. */
  const skipCrate = () => {
    const open = askRef.current;
    if (open) arm(open.slot, 'wrong');
    closeAsk();
  };

  const car = carById(carId);
  const track = trackById('testyard');
  const you = race.brains.findIndex((b) => b === null);

  return (
    <div className={`ir-window ir-window--${screen}${hud?.mud && screen === 'race' ? ' is-mud' : ''}`}>
      <canvas ref={canvasRef} className="ir-canvas" aria-label="The race track" />
      {loadFailed && <p className="ir-error">The 3D track couldn’t load on this device. Try another browser.</p>}

      <div className="ir-top">
        <HubButtons />
        {screen === 'race' && (
          <button type="button" className="ir-glass" onClick={() => { closeAsk(); setScreen('menu'); }}>
            ✕ Quit race
          </button>
        )}
      </div>

      {screen === 'menu' && (
        <Garage
          carId={carId} setCarId={(id) => { play('click'); setCarId(id); }} car={car} onStart={() => void start()} quality={quality} setQuality={setQuality}
          running={running} trackName={track.name} trial={trial} extra={extra} save={save} starting={starting} problem={problem?.text ?? ''}
        />
      )}

      {screen === 'done' && <AllDone coins={save?.coins ?? 0} />}

      {screen === 'race' && hud && (
        <RaceHud hud={hud} shout={shout} race={race} you={you} controls={controls} />
      )}
      {screen === 'race' && <div className="ir-mud" aria-hidden="true" />}

      {screen === 'race' && ask && (
        <QuestionModal
          key={ask.slot}
          question={{ ...ask.question, id: ask.question.slot }}
          title="Weapon crate"
          note="Your car drives itself for up to 20 s. Right: a weapon (quick: three!). Wrong: one oil slick."
          onSubmit={markCrate}
          onDone={closeAsk}
          onClose={skipCrate}
          closeLabel="Skip (oil slick)"
          spot="iron-crate"
        />
      )}

      {screen === 'results' && result && (
        <Podium result={result} left={save?.left ?? null} onRetry={() => result.retry && sendFinish(result.retry)} onAgain={() => (save?.left === 0 ? setScreen('done') : void start())} onGarage={() => setScreen(save?.left === 0 ? 'done' : 'menu')} trial={trial} />
      )}
    </div>
  );
}

function StatBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="ir-stat">
      <span>{label}</span>
      <span className="ir-stat__bar"><span style={{ width: `${Math.round(value * 100)}%` }} /></span>
    </div>
  );
}

function Garage(props: {
  carId: string;
  setCarId(id: string): void;
  car: CarDef;
  onStart(): void;
  quality: Quality;
  setQuality(q: Quality): void;
  running: 'pretty' | 'smooth';
  trackName: string;
  trial: boolean;
  extra?: ReactNode;
  save: IronSave | null;
  starting: boolean;
  problem: string;
}) {
  const { car, save } = props;
  const st = CLASSES[car.cls];
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Enter') props.onStart();
      const i = CARS.findIndex((c) => c.id === props.carId);
      if (e.code === 'ArrowRight') props.setCarId(CARS[(i + 1) % CARS.length].id);
      if (e.code === 'ArrowLeft') props.setCarId(CARS[(i - 1 + CARS.length) % CARS.length].id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [props]);
  return (
    <div className="ir-garage">
      <h1 className="ir-title">
        <span>IRON</span> <span>THUNDER</span>
      </h1>
      {save && (
        <p className="ir-wallet">
          <span>🪙 {save.coins}</span>
          {save.wins > 0 && <span>🏆 {save.wins}</span>}
          <span className="ir-wallet__left">{save.left === null ? 'Unlimited races today' : racesWord(save.left)}</span>
        </p>
      )}
      <div className="ir-carinfo">
        <p className="ir-carinfo__class" style={{ background: car.paint, color: car.paint === '#1a1b1e' ? '#fff' : undefined }}>{st.name}</p>
        <h2>{car.name}</h2>
        <p className="ir-carinfo__driver">Driver: {car.driver}</p>
        <StatBar label="Top speed" value={(st.speed - 0.85) / 0.25} />
        <StatBar label="Pull" value={(st.engine - 0.7) / 0.35} />
        <StatBar label="Weight" value={st.mass} />
        <StatBar label="Grip" value={1.4 - st.turn} />
      </div>
      <div className="ir-cars" role="radiogroup" aria-label="Choose your car">
        {(['sprint', 'muscle', 'heavy'] as const).map((cls) => (
          <div key={cls} className="ir-cars__class">
            <span className="ir-cars__label">{CLASSES[cls].name}</span>
            {CARS.filter((c) => c.cls === cls).map((c) => (
              <button
                key={c.id} type="button" role="radio" aria-checked={c.id === props.carId}
                className={`ir-carbtn${c.id === props.carId ? ' is-on' : ''}`} onClick={() => props.setCarId(c.id)}
              >
                <span className="ir-carbtn__swatch" style={{ background: `linear-gradient(135deg, ${c.paint} 60%, ${c.trim} 60%)` }} />
                {c.name}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="ir-go">
        {props.problem && <p className="ir-problem" role="alert">{props.problem}</p>}
        <button type="button" className="ir-bigbtn" onClick={props.onStart} disabled={props.starting || !save}>
          {props.starting ? 'Starting…' : `Race ${props.trackName}`} <small>3 laps · 8 cars · crates ask maths</small>
        </button>
        <p className="ir-keys kb-hint">
          <kbd>←</kbd> <kbd>→</kbd> steer · <kbd>↑</kbd> go · <kbd>↓</kbd> brake · <kbd>Shift</kbd> powerslide · <kbd>B</kbd> nitro · <kbd>Space</kbd> fire
        </p>
        <div className="ir-quality" role="radiogroup" aria-label="Picture">
          {(['auto', 'smooth', 'pretty'] as const).map((q) => (
            <button key={q} type="button" role="radio" aria-checked={props.quality === q} className={`ir-chip${props.quality === q ? ' is-on' : ''}`} onClick={() => props.setQuality(q)}>
              {q === 'auto' ? `Auto (${props.running === 'smooth' ? 'Smooth' : 'Pretty'})` : q === 'smooth' ? 'Smooth' : 'Pretty'}
            </button>
          ))}
        </div>
        {props.trial && props.extra}
      </div>
    </div>
  );
}

/** Today's 8 races are used up. */
function AllDone({ coins }: { coins: number }) {
  return (
    <div className="ir-done">
      <h1 className="ir-title">
        <span>IRON</span> <span>THUNDER</span>
      </h1>
      <div className="ir-done__card">
        <p className="ir-done__flag" aria-hidden="true">🏁</p>
        <h2>{DONE_TODAY}</h2>
        <p>The pit crew is fixing the cars for tomorrow. 🪙 {coins} coins in the bank.</p>
      </div>
    </div>
  );
}

/** The weapon slot: the roulette while it spins, then the weapon and how many. */
function WeaponSlot({ hud }: { hud: Hud }) {
  const [spinAt, setSpinAt] = useState(0);
  useEffect(() => {
    if (!hud.spinning) return;
    const t = window.setInterval(() => setSpinAt((n) => n + 1), 80);
    return () => window.clearInterval(t);
  }, [hud.spinning]);
  const wp = hud.item >= 0 ? WEAPONS[hud.item] : null;
  return (
    <div className={`ir-weapon${hud.spinning ? ' is-spinning' : ''}${wp ? ' is-armed' : ''}`} aria-live="polite">
      <span className="ir-weapon__icon" key={hud.spinning ? spinAt : (wp?.id ?? 'none')}>
        {hud.spinning ? WEAPONS[spinAt % WEAPONS.length].icon : wp ? wp.icon : '·'}
      </span>
      {wp && hud.count > 1 && <b className="ir-weapon__count">×{hud.count}</b>}
      <span className="ir-weapon__name">{hud.spinning ? 'Rolling…' : wp ? wp.name : 'Smash a ? crate'}</span>
      {wp && <span className="ir-weapon__key kb-hint"><kbd>Space</kbd>{wp.id === 'oil' && <> · <kbd>↓</kbd>+<kbd>Space</kbd> armour</>}</span>}
    </div>
  );
}

function RaceHud({ hud, shout, race, you, controls }: { hud: Hud; shout: { text: string; key: number; kind?: string } | null; race: Race; you: number; controls: Controls }) {
  const touch = (k: keyof Controls['touch'], on: boolean) => (e: React.PointerEvent) => {
    e.preventDefault();
    controls.autoGas = true;
    controls.touch[k] = on;
  };
  const pad = (k: keyof Controls['touch'], label: ReactNode, cls: string) => (
    <button
      type="button" className={`ir-pad ${cls}`} aria-label={typeof label === 'string' ? label : k}
      onPointerDown={touch(k, true)} onPointerUp={touch(k, false)} onPointerCancel={touch(k, false)} onPointerLeave={touch(k, false)}
      onContextMenu={(e) => e.preventDefault()}
    >
      {label}
    </button>
  );
  return (
    <>
      <div className="ir-hud">
        <div className="ir-hud__place">
          <b>{ordinal(hud.place)}</b>
          <span>/ {hud.of}</span>
        </div>
        <WeaponSlot hud={hud} />
        <div className="ir-hud__lap">
          Lap <b>{hud.lap}</b>/{hud.laps}
          <span>{clock(hud.time)}</span>
        </div>
      </div>
      <MiniMap race={race} you={you} />
      <div className="ir-dash">
        <div className={`ir-speedo${hud.boost > 0.05 ? ' is-boost' : ''}${hud.slowed ? ' is-slowed' : ''}`}>
          <b>{hud.speed}</b>
          <span>km/h</span>
        </div>
        <div className="ir-meters">
          <div className="ir-meter ir-meter--nitro" title="Nitro">
            <span>NITRO</span>
            <span className="ir-meter__bar"><span style={{ width: `${(hud.nitro / 20) * 100}%` }} /></span>
          </div>
          <div className={`ir-meter ir-meter--slide is-${hud.slide}`} title="Powerslide">
            <span>SLIDE</span>
            <span className="ir-meter__dots"><i /><i /><i /></span>
          </div>
          <div className="ir-meter ir-meter--slip" title="Slipstream">
            <span>DRAFT</span>
            <span className="ir-meter__bar"><span style={{ width: `${(hud.slip / 75) * 100}%` }} /></span>
          </div>
        </div>
      </div>
      {hud.scrambled && <div className="ir-scrambled" aria-hidden="true">SCRAMBLED</div>}
      {hud.countdown && <div key={hud.countdown} className={`ir-countdown${hud.countdown === 'GO!' ? ' is-go' : ''}`}>{hud.countdown}</div>}
      {shout && <div key={shout.key} className={`ir-shout${shout.kind ? ` is-${shout.kind}` : ''}`}>{shout.text}</div>}
      <div className="ir-touch">
        <div className="ir-touch__left">
          {pad('left', '◀', 'ir-pad--steer')}
          {pad('right', '▶', 'ir-pad--steer')}
        </div>
        <div className="ir-touch__right">
          {pad('fire', 'FIRE', `ir-pad--fire${hud.item >= 0 ? ' is-armed' : ''}`)}
          {pad('nitro', 'NITRO', 'ir-pad--nitro')}
          {pad('slide', 'SLIDE', 'ir-pad--slide')}
          {pad('brake', 'BRAKE', 'ir-pad--brake')}
        </div>
      </div>
    </>
  );
}

/** A little map of the track with every car (and every crate) on it. */
function MiniMap({ race, you }: { race: Race; you: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const T = race.world.track;
  const box = useMemo(() => {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (let i = 0; i < T.n; i++) {
      x0 = Math.min(x0, T.x[i]);
      x1 = Math.max(x1, T.x[i]);
      z0 = Math.min(z0, T.z[i]);
      z1 = Math.max(z1, T.z[i]);
    }
    return { x0, z0, s: 104 / Math.max(x1 - x0, z1 - z0), w: x1 - x0, h: z1 - z0 };
  }, [T]);
  useEffect(() => {
    let raf = 0;
    const draw = () => {
      const c = ref.current?.getContext('2d');
      if (c) {
        const px = (x: number) => 8 + (x - box.x0) * box.s;
        const pz = (z: number) => 8 + (z - box.z0) * box.s;
        c.clearRect(0, 0, 120, 120);
        c.lineJoin = 'round';
        c.strokeStyle = 'rgba(20,10,10,0.75)';
        c.lineWidth = 7;
        c.beginPath();
        for (let i = 0; i <= T.n; i += 2) c.lineTo(px(T.x[i % T.n]), pz(T.z[i % T.n]));
        c.closePath();
        c.stroke();
        c.strokeStyle = '#f1e3d3';
        c.lineWidth = 3;
        c.stroke();
        c.fillStyle = '#ffb020';
        T.crates.forEach((b, n) => {
          if (race.world.crates[n] <= race.world.step) c.fillRect(px(b.x) - 1.5, pz(b.z) - 1.5, 3, 3);
        });
        race.world.cars.forEach((car, k) => {
          if (k === you) return;
          c.fillStyle = carById(car.carId).paint;
          c.beginPath();
          c.arc(px(car.x), pz(car.z), 3.5, 0, Math.PI * 2);
          c.fill();
          c.strokeStyle = '#000';
          c.lineWidth = 1;
          c.stroke();
        });
        const me = race.world.cars[you];
        c.fillStyle = '#ffd43b';
        c.strokeStyle = '#000';
        c.lineWidth = 2;
        c.beginPath();
        c.arc(px(me.x), pz(me.z), 5.5, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [race, you, T, box]);
  return <canvas ref={ref} className="ir-minimap" width={120} height={120} aria-hidden="true" />;
}

function Podium({ result, left, onAgain, onRetry, onGarage, trial }: { result: Result; left: number | null; onAgain(): void; onRetry(): void; onGarage(): void; trial: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Enter') onAgain();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onAgain]);
  const podium = result.place <= 3;
  const s = result.saved;
  return (
    <div className="ir-podium">
      {podium && (
        <div className="ir-confetti" aria-hidden="true">
          {Array.from({ length: 40 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 10) * 0.12}s`, background: ['#ff4d4d', '#ffd43b', '#4dabf7', '#69db7c', '#e599f7'][i % 5] }} />)}
        </div>
      )}
      <h2 className={`ir-podium__place is-${Math.min(4, result.place)}`}>{ordinal(result.place)}!</h2>
      <p className="ir-podium__line">
        {result.place === 1 ? 'Winner! The yard is yours.' : podium ? 'On the podium!' : 'Finished! Smash crates for weapons.'}
        {result.best > 0 && <> · Best lap {clock(result.best)}</>}
      </p>
      <p className="ir-podium__coins" role="status">
        {result.saving ? 'Saving…' : s ? (s.coins > 0 ? <><b>+{s.coins}</b> 🪙 coins{s.result === 'best' && ' · New best time!'}</> : 'Already saved.') : result.error}
      </p>
      <ol className="ir-results">
        {result.order.map((r, i) => {
          const c = carById(r.carId);
          return (
            <li key={r.carId + i} className={r.you ? 'is-you' : ''}>
              <span className="ir-results__pos">{i + 1}</span>
              <span className="ir-results__swatch" style={{ background: c.paint }} />
              <span className="ir-results__name">{c.name} <small>{r.you ? 'You' : c.driver}</small></span>
              <span className="ir-results__time">{r.time === null ? 'still racing' : clock(r.time)}</span>
            </li>
          );
        })}
      </ol>
      {trial && (
        <p className="ir-check">
          {result.checked === null ? '' : result.checked ? '✓ Replay check: your race replayed exactly from the seed, your keys and your crates.' : '✗ Replay check: the replay didn’t match.'}
          <small> {result.log.length} key changes · {encodeLog(result.log).length} characters sent</small>
        </p>
      )}
      <div className="ir-podium__btns">
        <button type="button" className="ir-bigbtn" onClick={onAgain} disabled={result.saving}>
          {left === 0 ? 'Done for today' : 'Race again'}
          {left !== null && left > 0 && <small>{racesWord(left)}</small>}
        </button>
        {result.retry && !result.saving && <button type="button" className="ir-glass" onClick={onRetry}>Try saving again</button>}
        <button type="button" className="ir-glass" onClick={onGarage}>Change car</button>
      </div>
    </div>
  );
}
