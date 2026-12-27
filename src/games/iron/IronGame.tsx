/**
 * Iron Thunder's screens (docs/IRON-PLAN.md): the garage on the landing painting (pick a car by its portrait, a race and
 * a track by its painting), the track's painted loading screen while its sky and the 3D code load, the race full window,
 * and the podium painting. The 3D view only exists during a race. Bella reads the race calls and Chief's tips
 * (voiceLines.ts) and each track has its own music, all behind the sound switch.
 *
 * The physics runs at a fixed 30 steps a second whatever the screen does; a page more than 3 steps behind drops the time
 * instead of racing to catch up, and the picture draws between the last two steps. Every step's input goes to the
 * recorder; at the finish the `iron` server function replays the race from the seed, the log and each crate's weapon.
 *
 * A weapon crate pauses the race (James, 3 Dec 2026 NZ): while its question is open no steps run, so every car waits
 * and the clock stops. The server marks the answer; if no mark comes back within 1.5 s the crate gives a plain roll
 * instead (at most 3 a race) and an answer that couldn't be sent at all is marked at the finish. The race carries on
 * when the question closes.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CARS, CLASSES, COUNTDOWN_STEPS, DT, ELIMINATIONS, STEPS_PER_SECOND, carById, type CarDef } from '../../../shared/iron/config';
import {
  CUPS, CUP_YOU, RACES_A_CUP, TIERS, cupById, cupsWonCount, hasCrown, nextStep, tierOpen, type CupRun, type CupsWon,
} from '../../../shared/iron/cups';
import { ANSWER_WAIT_MS, DONE_TODAY, MAX_QUEUED, type ArmReport, type IronSave, type QueuedAnswer } from '../../../shared/iron/game';
import { decodeInput, encodeLog, inputCode, makeRecorder, type InputLog } from '../../../shared/iron/inputs';
import { WEAPONS, type ArmKind } from '../../../shared/iron/items';
import { boostNow, step, type RaceEvent, type World } from '../../../shared/iron/physics';
import { clock, newRace, pickableTrack, placings, raceSeconds, RACE_TRACKS, TRACKS, type Race, type RaceMode, type RaceTrackId } from '../../../shared/iron/race';
import { inputsFor, replayRace } from '../../../shared/iron/replay';
import { botInput, makeBrain } from '../../../shared/iron/bot';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { seeded } from '../../../shared/seededRandom';
import { QuestionModal, type MarkedAnswer } from '../../maths/QuestionModal';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { useMusic } from '../classlive/music';
import { useTouchScreen } from '../../components/PhoneKit';
import { factText } from '../archery/factText';
import { endOf, factOr } from '../../maths/shownQuestion';
import { horn, ironSound, makeEngine, type Engine, type IronSound } from './audio';
import { emptyGarage, lookOf, lookOfWorn } from '../../../shared/iron/garage';
import { GarageShop } from './GarageShop';
import { IronError, type CupReply, type FinishReply, type IronBackend, type LiveFinishReply, type StartOptions } from './backend';
import { IRON_EDGE } from '../../../shared/iron/live';
import { AchievementPop } from '../../achievements/AchievementPop';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { boltsFound, SALVAGE_BOLTS, salvageLeft } from '../../../shared/iron/salvage';
import { ARENA_LIVES, arenaLeft, isArenaMode, TEAM_NAMES, type ArenaMode } from '../../../shared/iron/arena';
import { LiveLobby, type LiveRun } from './LiveLobby';
import { ChiefFace, ChiefTip, ChiefWelcome, guideNext, type GuideStep } from './Chief';
import { Controls } from './controls';
import { ghostLap, type GhostLap } from './ghost';
import { HubButtons } from './HubButtons';
import { loadLook, lookFor } from './looks';
import { useCenturyDays } from '../../century/unlocks';
import { ladderWorn, withLadder } from './ladderStripe';
import { carArt, cupArt, LANDING, PODIUM, weaponArt, wideSet, type Wide } from './paintings';
import type { Quality, RaceView, Snapshot } from './renderer';
import { CALLS, chiefLine, countCall, VOICE_FOLDER, welcomeLine } from './voiceLines';
import './iron.css';

const MAX_CATCH_UP = 3;
/** After you finish, the others get this long to cross the line before the podium. */
const PODIUM_WAIT = 10 * STEPS_PER_SECOND;
/** A crate's question left this long closes as a skip (spin out, oily tyres for 30 s), so a race isn't left paused for ever. */
const ASK_LIMIT_MS = 20_000;
const QUALITY_KEY = 'iron-quality';
const CAR_KEY = 'iron-car';
const MODE_KEY = 'iron-mode';
const TRACK_KEY = 'iron-track';
/** The loading painting shows at least this long, so it's seen and not just flashed. */
const LOADING_MS = 1400;
const trackName = (id: string) => TRACKS.find((t) => t.id === id)?.name ?? 'Scrapyard';
const readTrack = (): RaceTrackId => {
  try {
    const t = localStorage.getItem(TRACK_KEY);
    return pickableTrack(t) ? t : 'scrapyard';
  } catch {
    return 'scrapyard';
  }
};
/** A timed hazard that got you: its sound and shout. */
const HAZARD_HIT: Record<string, { sound: IronSound; text: string }> = {
  crusher: { sound: 'crash', text: 'CRUSHED!' },
  pour: { sound: 'splat', text: 'MOLTEN METAL!' },
  rock: { sound: 'crash', text: 'ROCKFALL!' },
  swing: { sound: 'clang', text: 'CONTAINER SMASH!' },
};

/** The modes on the menu (Chief's guided go has its own button). */
type MenuMode = Exclude<RaceMode, 'guide'>;
const MODES: readonly { id: MenuMode; name: string; icon: string; about: string }[] = [
  { id: 'cup', name: 'Grand Prix', icon: '🏆', about: '4 races · points 15-12-10-8…' },
  { id: 'quick', name: 'Quick Race', icon: '🏁', about: '3 laps · 8 cars · crates ask maths' },
  { id: 'trial', name: 'Time Trial', icon: '⏱️', about: 'Just you and your ghost · no crates' },
  { id: 'elim', name: 'Eliminator', icon: '💥', about: 'Last car out at 30 s, then faster' },
  { id: 'salvage', name: 'Salvage Hunt', icon: '🔩', about: `${SALVAGE_BOLTS} gold bolts · right answers add time` },
  { id: 'derby', name: 'Derby', icon: '🔥', about: '3 lives · last car running wins' },
  { id: 'ffa', name: 'Free-for-all', icon: '🎯', about: '3 minutes · a point for every hit' },
  { id: 'flag', name: 'Flag Raid', icon: '🚩', about: 'Red v Blue · grab their flag' },
];
/** What each arena game is about, under the track picker. */
const ARENA_INFO: Record<ArenaMode, string> = {
  derby: `🔥 ${ARENA_LIVES} lives each. Every hit that lands costs one. Lose them all and you're out. Last car running wins (or most lives after 3 minutes).`,
  ffa: '🎯 3 minutes. +1 for every hit you land on another car, −1 if your own weapon gets you. Most points wins.',
  flag: '🚩 You are Red. Drive through Blue’s base to grab their flag, then through yours to score. A hit on the carrier sends the flag home. Most flags in 3 minutes wins.',
};
const readMode = (): MenuMode => {
  try {
    const m = localStorage.getItem(MODE_KEY);
    return MODES.some((x) => x.id === m) ? (m as MenuMode) : 'cup';
  } catch {
    return 'cup';
  }
};
/** The cup and tier the Grand Prix screen picks first: the cup in progress, else the next one to win. */
function firstCupPick(won: CupsWon, run: CupRun | null): { cup: string; tier: number } {
  if (run) return { cup: run.cup, tier: run.tier };
  for (let tier = 0; tier < 3; tier++) for (const c of CUPS) if ((won[c.id] ?? 0) <= tier) return { cup: c.id, tier };
  return { cup: CUPS[0].id, tier: 2 };
}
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
  /** Seconds of oily tyres left from a skipped question (0: none). */
  oily: number;
  /** Eliminator: seconds to the next knock-out (null: not an Eliminator, or over), and cars still in. */
  elimIn: number | null;
  carsIn: number;
  /** An arena game: seconds left, your lives and points, the best other points, team scores, your team, flags. */
  /** Salvage Hunt: seconds left and bolts found. */
  salvage: { left: number; found: number } | null;
  arena: { left: number; lives: number; pts: number; lead: number; score: [number, number]; team: number; carrying: boolean; ourFlagGone: boolean } | null;
}

interface Result {
  mode: RaceMode;
  /** Flag Raid: did your team (Red) win? null = a draw. */
  teamWon?: boolean | null;
  /** Salvage Hunt: bolts found. */
  bolts?: number;
  order: { carId: string; you: boolean; time: number | null; out: boolean; name?: string; score?: string }[];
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
  /** A live race: what the server saved (place among the racers, coins), and whether you were only watching. */
  live?: { reply: LiveFinishReply | null; watched: boolean };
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
  const [screen, setScreen] = useState<'menu' | 'race' | 'results' | 'done' | 'live' | 'shop'>('menu');
  /** A live race on screen (Stage 6): its session and room line, from the waiting room. */
  const liveRef = useRef<LiveRun | null>(null);
  const [carId, setCarId] = useState(() => {
    try {
      return localStorage.getItem(CAR_KEY) ?? 'inferno';
    } catch {
      return 'inferno';
    }
  });
  const [quality, setQuality] = useState<Quality>(readQuality);
  const [trackId, setTrackId] = useState<RaceTrackId>(readTrack);
  const [race, setRace] = useState<Race>(() => newRace({ track: 'scrapyard', seed: 1, cars: [{ carId }] }));
  /** The race's 3D view is drawn (the loading painting is gone). */
  const [ready, setReady] = useState(false);
  const [save, setSave] = useState<IronSave | null>(null);
  const saveRef = useRef(save);
  const centuryDays = useCenturyDays();
  const daysRef = useRef(centuryDays);
  daysRef.current = centuryDays;
  saveRef.current = save;
  const [problem, setProblem] = useState<{ text: string; code: string | null } | null>(null);
  const [starting, setStarting] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [hud, setHud] = useState<Hud | null>(null);
  const [shout, setShout] = useState<{ text: string; key: number; kind?: string } | null>(null);
  const [ask, setAsk] = useState<Ask | null>(null);
  const [running, setRunning] = useState<'pretty' | 'smooth'>('pretty');
  const [loadFailed, setLoadFailed] = useState(false);
  const [mode, setMode] = useState<MenuMode>(readMode);
  const [cupPick, setCupPick] = useState<{ cup: string; tier: number } | null>(null);
  const [guideAt, setGuideAt] = useState<GuideStep>('launch');
  /** Chief's welcome closed for now (the guide is saved as done only when taken or skipped). */
  const [welcomeShut, setWelcomeShut] = useState(false);
  const guideRef = useRef<GuideStep>('launch');
  const ghostRef = useRef<GhostLap | null>(null);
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
  /** Bella says a line (only with the sound on). */
  const voice = useCallback((text: string) => {
    if (soundRef.current) speak(text, VOICE_FOLDER);
  }, []);
  useEffect(() => () => stopSpeaking(), []);
  // The menu's loop plays from the hub's game page; each track has its own loop in the race.
  useMusic(screen === 'race' && ready ? `game-iron-${race.setup.track}` : null, soundOn);
  /** Your best lap on this race's track before it started (steps), for the "New best lap!" call. */
  const bestRef = useRef(0);

  /** Sends a finished race; kept on the device until the server has it (or refuses it for good). */
  const sendFinish = useCallback((race: FinishSend) => {
    keepPending(race);
    setResult((r) => (r ? { ...r, error: '', saving: true } : r));
    backend.finish(race).then(
      (saved) => {
        keepPending(null);
        setResult((r) => (r ? { ...r, saved, saving: false } : r));
        setSave((s) => (s ? { ...s, left: saved.left, coins: saved.totalCoins } : s));
        // Cups won, the cup in progress, best laps and the guide: read back from the server.
        backend.load().then((s) => setSave(s), () => undefined);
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

  /** Lands crate `slot`'s weapon (once): from the answer, a plain roll, or for a skip no weapon and oily tyres. */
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
    if (screen !== 'race' || !canvas) {
      worldRef.current = null;
      return;
    }
    setReady(false);
    const shownAt = performance.now();
    let alive = true;
    let raf = 0;
    let view: RaceView | null = null;
    let engine: Engine | null = null;
    const w = race.world;
    const L = liveRef.current && liveRef.current.session.race === race ? liveRef.current : null;
    const you = L ? L.session.you : race.brains.findIndex((b) => b === null);
    const racing = screen === 'race';
    if (L) {
      L.listen(
        (m) => L.session.hear(m),
        (s) => {
          if (s === 'lost') say('Signal lost: reconnecting…', 'bad');
          if (s === 'open') say('Back online!');
        },
      );
    }
    let watched = false;
    worldRef.current = racing ? w : null;
    youRef.current = you;
    const recorder = makeRecorder();
    let prev: Snapshot | null = null;
    let finishedAt = -1;
    let lastHud = 0;
    let lastBeep = -1;
    let snap: typeof import('./renderer').snapshot | null = null;
    const pilot = autoDrive ? makeBrain(seeded(race.setup.seed + 99), 0.95) : null;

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
      // Literacy is never timed.
      if (!q.literacy) {
        askTimer.current = window.setTimeout(() => {
          if (askRef.current !== open) return;
          if (arm(slot, 'skip')) say('Too slow: oily tyres for 30 s!', 'bad');
          closeAsk();
        }, ASK_LIMIT_MS);
      }
    };

    // The track's sky painting and the 3D code load behind the track's loading painting.
    void Promise.all([import('./renderer'), loadLook(race.setup.track)])
      .then(([mod, look]) => {
        if (!alive) return;
        snap = mod.snapshot;
        // Garage looks: yours from your save (with a Century Club stripe if earned); in a live race the other racers' from
        // the room (computer cars race plain).
        const looks = w.cars.map((c, k) => {
          if (k === you) return withLadder(lookOf(saveRef.current?.garage, c.carId), ladderWorn(daysRef.current));
          const r = race.setup.cars[k]?.racer;
          return L && r !== undefined ? lookOfWorn(L.wear[r]) : undefined;
        });
        view = mod.createRaceView(canvas, w, qualityRef.current, { look, twist: race.setup.twist, looks });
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
        view.draw(w, prev, 1, 0, 0);
        const begin = () => {
          if (!alive) return;
          setReady(true);
          last = performance.now();
          raf = requestAnimationFrame(frame);
        };
        const frame = (now: number) => {
          if (!alive || !view || !prev || !snap) return;
          const seconds = Math.min(0.25, (now - last) / 1000);
          last = now;
          let input = controls.input();
          // A live race keeps to the room's clock (never waits for anyone): every step due since GO's countdown began.
          const liveDue = L ? Math.floor((now - L.goAt) / (DT * 1000)) : 0;
          // A crate's question is open: the race is paused (no steps, the clock stops) until it closes.
          if (racing && askRef.current) acc = 0;
          else if (racing) {
            acc = L ? Math.max(0, Math.min(30, liveDue - w.step)) * DT + 1e-9 : acc + seconds;
            let n = 0;
            while (acc >= DT && n < (L ? 30 : MAX_CATCH_UP)) {
              acc -= DT;
              n++;
              snap(w, prev);
              input = pilot ? botInput(w, you, pilot) : controls.input(w.step < COUNTDOWN_STEPS);
              const code = inputCode(input);
              const me = w.cars[you];
              // After the line your car just rolls home (nothing more is recorded).
              if (me.finished < 0) recorder.record(w.step, code);
              const inputs = L ? [] : inputsFor(race, race.brains.map(() => null));
              if (!L && me.finished < 0) inputs[you] = decodeInput(code);
              const cd = COUNTDOWN_STEPS - w.step;
              if (cd > 0 && cd % STEPS_PER_SECOND === 0 && cd !== lastBeep) {
                lastBeep = cd;
                play('beep');
                // Chief's launch tip is said instead of the count in his guided go.
                const call = countCall(cd / STEPS_PER_SECOND);
                if (call && !w.guide) voice(call);
              }
              const events = L ? L.session.stepOnce(code) : step(w, inputs);
              view.events(events, w);
              // Chief's guided go: the next step once your car has done this one.
              if (w.guide) {
                const next = guideNext(guideRef.current, events, you, w.step - COUNTDOWN_STEPS);
                if (next !== guideRef.current) {
                  guideRef.current = next;
                  setGuideAt(next);
                  play('arm');
                }
              }
              for (const e of events) {
                if (e.kind === 'go') {
                  play('go');
                  const honk = racing && soundRef.current ? lookOf(saveRef.current?.garage, w.cars[you]?.carId ?? '').horn : undefined;
                  if (honk) horn(honk);
                  if (!w.guide) voice(CALLS.go);
                }
                if (e.kind === 'out') {
                  play('crash');
                  if (e.car === you) {
                    say(`KNOCKED OUT! ${ordinal(e.power ?? 8)}`, 'bad');
                    voice(CALLS.out);
                    finishedAt = w.step;
                  } else say(`${carById(w.cars[e.car].carId).name} is OUT!`, 'arm');
                  continue;
                }
                if (w.arena && arenaShout(w, e, you, say, play)) continue;
                if (e.kind === 'bolt' && e.car === you) {
                  play('can');
                  say(`🔩 BOLT! ${e.power ?? 0} of ${SALVAGE_BOLTS}`, 'arm');
                  continue;
                }
                if (e.kind === 'time' && e.car === you) {
                  const add = e.power ?? 0;
                  play(add > 0 ? 'arm' : 'oops');
                  say(add > 0 ? `+${add} s on the clock!` : add < 0 ? `Skipped: ${add} s off the clock!` : 'No time this time', add > 0 ? 'arm' : 'bad');
                  continue;
                }
                if (e.kind === 'fire' && e.car !== you && Math.hypot(e.x - me.x, e.z - me.z) < 30) play('fire');
                if (e.kind === 'boom' && e.car !== you && Math.hypot(e.x - me.x, e.z - me.z) < 40) play('boom');
                // A drone or girder heading for you: warn.
                if (e.kind === 'girder-warn' && e.car === you) say('GIRDER INCOMING!', 'bad');
                if (e.car !== you) {
                  if (e.kind === 'bump' && Math.hypot(e.x - me.x, e.z - me.z) < 8) play('bump');
                  continue;
                }
                // A live race's crates give the pit crew's loads (the session lands them): no question.
                if (e.kind === 'ask' && !L) onAsk(e.power ?? 0);
                if (e.kind === 'hazard') {
                  const hit = HAZARD_HIT[w.track.hazards[e.power ?? 0]?.kind ?? ''];
                  if (hit) {
                    play(hit.sound);
                    say(hit.text, 'bad');
                  }
                  continue;
                }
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
                if (e.kind === 'lap' && (w.arena || w.salvage)) text = undefined;
                else if (e.kind === 'lap') {
                  text = e.power === w.laps - 1 ? 'FINAL LAP!' : `Lap ${(e.power ?? 0) + 1}`;
                  if (e.power === w.laps - 1) voice(CALLS.finalLap);
                  // Faster than your best lap on this track before the race (and than any lap since).
                  else if (me.bestLap > 0 && bestRef.current > 0 && me.bestLap < bestRef.current) {
                    bestRef.current = me.bestLap;
                    text = 'NEW BEST LAP!';
                    voice(CALLS.bestLap);
                  }
                }
                if (e.kind === 'land' && (e.power ?? 0) > 7) text = 'BIG AIR!';
                if (e.kind === 'bump' && (e.power ?? 0) > 6) text = 'SMASH!';
                if (text) say(text, e.kind === 'hit' || e.kind === 'girder' || e.kind === 'mud' ? 'bad' : undefined);
                if (e.kind === 'finish') finishedAt = w.step;
              }
              // Lost the signal for good in a live race: a computer car drives yours and you watch to the end.
              if (L?.session.spectator && !watched) {
                watched = true;
                say('Signal lost: a computer car drives for you. You’re watching.', 'bad');
              }
              if (watched && finishedAt < 0 && w.cars[you].finished >= 0) finishedAt = w.step;
              // A live arena game runs to the whistle for everyone (a Derby car out watches the rest).
              if (finishedAt >= 0 && (w.cars.every((c) => c.finished >= 0) || (!(L && w.arena) && w.step - finishedAt > PODIUM_WAIT))) {
                finish();
                return;
              }
              // A crate's question just opened: stop here (the race pauses).
              if (askRef.current) {
                acc = 0;
                break;
              }
            }
            if (n === MAX_CATCH_UP && !L) acc = 0;
            if (L) {
              acc = Math.max(0, Math.min(DT, (now - L.goAt) / 1000 - w.step * DT));
              L.session.flush(now);
            }
          }
          view.draw(w, prev, racing && !askRef.current ? acc / DT : 1, seconds, input.steer);
          const me = w.cars[Math.max(0, you)];
          // Time Trial: your best lap's ghost, from the line of every lap.
          const g = ghostRef.current;
          if (racing && g) {
            const i = w.step - me.lapStart;
            view.ghost(g.carId, me.finished < 0 && w.step >= COUNTDOWN_STEPS && i >= 0 && i < g.at.length ? g.at[i] : null);
          }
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
              slowed: me.slowLeft > 0 || me.oily > 0,
              oily: Math.ceil(me.oily / STEPS_PER_SECOND),
              elimIn: w.elim !== undefined && w.elim < ELIMINATIONS.length && !me.out
                ? Math.max(0, Math.ceil(ELIMINATIONS[w.elim] - raceSeconds(w.step)))
                : null,
              carsIn: w.cars.filter((c) => !c.out).length,
              salvage: w.salvage ? { left: salvageLeft(w.salvage, w.step), found: boltsFound(w.salvage) } : null,
              arena: w.arena ? {
                left: arenaLeft(w.arena, w.step), lives: w.arena.lives[you], pts: w.arena.pts[you],
                lead: Math.max(0, ...w.arena.pts.filter((_, k) => k !== you)), score: [w.arena.score[0], w.arena.score[1]],
                team: w.arena.team[you], carrying: w.arena.flag[1 - w.arena.team[you]] === you, ourFlagGone: w.arena.flag[w.arena.team[you]] >= 0,
              } : null,
            });
            setRunning(view.running);
          }
          raf = requestAnimationFrame(frame);
        };
        window.setTimeout(begin, Math.max(0, LOADING_MS - (performance.now() - shownAt)));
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
      if (L) {
        // A live race: the server replays your car alone from the session's record; nothing to check here.
        const names = L.names;
        const reportable = !L.session.spectator && w.cars[you].finished >= 0;
        setResult({
          mode: 'live',
          order: order.map((k) => {
            const r = race.setup.cars[k].racer;
            return { carId: w.cars[k].carId, you: k === you, out: w.cars[k].out, time: w.cars[k].finished >= 0 ? raceSeconds(w.cars[k].finished) : null, name: r === undefined ? undefined : names[r] || 'A racer', score: arenaScore(w, k) };
          }),
          place: order.indexOf(you) + 1, best: w.cars[you].bestLap / STEPS_PER_SECOND, checked: null, log, saved: null,
          error: reportable ? '' : 'You were watching: this race isn’t saved.', saving: reportable, live: { reply: null, watched: !reportable },
        });
        setScreen('results');
        // An arena game: the room's signed order comes just after the whistle; then the line can close.
        const ready = w.arena ? L.session.final(8000) : Promise.resolve();
        void ready.then(() => L.link.close());
        if (reportable) {
          ready.then(() => backend.liveFinish({ id: L.join.id, ...L.session.report() })).then(
            (reply) => {
              setResult((r) => (r ? { ...r, saving: false, live: { reply, watched: false } } : r));
              setSave((sv) => (sv ? { ...sv, coins: reply.totalCoins } : sv));
            },
            (e: unknown) => setResult((r) => (r ? { ...r, saving: false, error: e instanceof Error ? e.message : 'Your race couldn’t be saved.' } : r)),
          );
        }
        return;
      }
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
        mode: race.setup.mode ?? 'quick',
        order: order.map((k) => ({
          carId: w.cars[k].carId, you: k === you, out: w.cars[k].out, time: w.cars[k].finished >= 0 ? raceSeconds(w.cars[k].finished) : null,
          score: arenaScore(w, k),
        })),
        teamWon: w.arena?.mode === 'flag' ? (w.arena.score[0] === w.arena.score[1] ? null : w.arena.score[0] > w.arena.score[1]) : undefined,
        bolts: w.salvage ? boltsFound(w.salvage) : undefined,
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

  // Chief reads each tip of his guided go aloud as it appears.
  useEffect(() => {
    if (screen === 'race' && ready && race.setup.mode === 'guide') voice(chiefLine(guideAt, document.documentElement.classList.contains('is-touch')));
  }, [screen, ready, race, guideAt, voice]);

  useEffect(() => {
    viewRef.current?.setQuality(quality);
    try {
      localStorage.setItem(QUALITY_KEY, quality);
    } catch {
      /* private browsing: not saved */
    }
  }, [quality]);

  /** What the menu's big button races: the mode picked, and for the Grand Prix the cup and tier picked. */
  const won = save?.cups ?? {};
  const run = save?.run ?? null;
  const pick = cupPick ?? firstCupPick(won, run);
  const menuStart = (): StartOptions => (mode === 'cup' ? { mode, cup: pick.cup, tier: pick.tier } : { mode, track: trackId });

  const start = async (opts: StartOptions = menuStart()) => {
    if (starting) return;
    play('click');
    try {
      localStorage.setItem(CAR_KEY, carId);
      if (opts.mode && opts.mode !== 'guide') localStorage.setItem(MODE_KEY, opts.mode);
      if (opts.track) localStorage.setItem(TRACK_KEY, opts.track);
    } catch {
      /* not saved */
    }
    setStarting(true);
    setProblem(null);
    try {
      const go = await backend.start(carId, opts);
      book.current = { seed: go.seed, questions: go.questions, arms: [], queued: [], plain: 0 };
      ghostRef.current = go.ghost ? ghostLap(go.ghost) : null;
      guideRef.current = 'launch';
      setGuideAt('launch');
      setWelcomeShut(true);
      controls.clear();
      setHud(null);
      setShout(null);
      setResult(null);
      closeAsk();
      setSave((s) => (s ? { ...s, left: go.left } : s));
      bestRef.current = save?.laps?.[go.setup.track] ?? 0;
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
      // A question in words ("Which is bigger?") is followed by its answer; only a sum has the answer put in for its "?".
      const worded = q.parts.some((p) => /[a-z]\?\s*$/i.test(p));
      const shown = worded ? `${q.parts.join(' ')} ${q.choiceLabels?.[reply.answer] ?? reply.answer}` : factText(q, reply.answer);
      return {
        ...endOf(reply),
        correct: reply.right,
        fact: factOr(q, reply.answer, `${shown}. One Oil Slick this time.`),
        boxBefore: 0,
        boxAfter: 0,
        answer: reply.answer,
        ...(reply.right ? { reward: reply.kind === 'triple' ? `${q.literacy ? '' : 'Quick! '}TRIPLE weapon!` : 'Weapon unlocked!' } : {}),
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
  /** Skipped (or closed): no weapon, a spin and oily tyres for 30 s (or 10 s off the Salvage clock), so the next crate can open. */
  const skipCrate = () => {
    const open = askRef.current;
    if (open && arm(open.slot, 'skip')) say('Skipped: oily tyres for 30 s!', 'bad');
    closeAsk();
  };

  /** Chief's welcome: skipped for good (saved on the server). */
  const skipGuide = () => {
    play('click');
    setWelcomeShut(true);
    setSave((s) => (s ? { ...s, guide: true } : s));
    backend.guide().catch(() => undefined);
  };
  const showWelcome = screen === 'menu' && !!save && !save.guide && !welcomeShut;
  useEffect(() => {
    if (showWelcome) voice(welcomeLine());
  }, [showWelcome, voice]);
  // A cup won: Bella calls it (and the Iron Crown with the last Gold).
  const cupDone = result?.saved?.cup?.done && result.saved.cup.won ? result.saved.cup : null;
  useEffect(() => {
    if (!cupDone) return;
    voice(cupDone.tier === 2 && hasCrown({ ...(save?.cups ?? {}), [cupDone.cup]: 3 }) ? CALLS.crown : CALLS.cupWon);
    // Said once, when the cup's result arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cupDone, voice]);

  /** The podium's big button: the next race of the cup, or the same again. */
  const again = () => {
    const r = result;
    if (r?.mode === 'guide') return setScreen(save?.left === 0 ? 'done' : 'menu');
    if (r?.mode === 'live') return setScreen('live');
    const c = r?.saved?.cup;
    if (r?.mode === 'cup' && c && !c.done) return void start({ mode: 'cup', cup: c.cup, tier: c.tier });
    if (r?.mode === 'cup' && c?.done) {
      setCupPick(null);
      return setScreen(save?.left === 0 ? 'done' : 'menu');
    }
    if (save?.left === 0) return setScreen('done');
    void start(r ? { mode: r.mode, ...(r.mode === 'cup' ? { cup: race.setup.cup?.id, tier: race.setup.cup?.tier } : { track: race.setup.track }) } : menuStart());
  };

  const car = carById(carId);
  const look = lookFor(race.setup.track);
  const liveNow = liveRef.current && liveRef.current.session.race === race ? liveRef.current : null;
  const you = liveNow ? liveNow.session.you : race.brains.findIndex((b) => b === null);
  const raceMode: RaceMode = race.setup.mode ?? 'quick';

  return (
    <div className={`ir-window ir-window--${screen}${hud?.mud && screen === 'race' ? ' is-mud' : ''}`}>
      {screen === 'race' ? (
        <canvas ref={canvasRef} className="ir-canvas" aria-label="The race track" />
      ) : (
        <Painting wide={screen === 'results' ? PODIUM : LANDING} key={screen === 'results' ? 'podium' : 'landing'} />
      )}
      {screen === 'race' && !ready && (
        <div className="ir-loading" role="status">
          <img className="ir-loading__art" src={look.loading} alt="" />
          <div className="ir-loading__text">
            <b>{trackName(race.setup.track)}</b>
            <span>{look.about}</span>
            <i className="ir-loading__bar" aria-hidden="true"><i /></i>
          </div>
        </div>
      )}
      {loadFailed && <p className="ir-error">The 3D track couldn’t load on this device. Try another browser.</p>}

      <div className="ir-top">
        <HubButtons />
        {screen === 'race' && (
          <button type="button" className="ir-glass" onClick={() => { closeAsk(); liveRef.current?.link.close(); liveRef.current = null; setScreen('menu'); }}>
            ✕ Quit race
          </button>
        )}
      </div>

      {screen === 'menu' && !showWelcome && (
        <Garage
          carId={carId} setCarId={(id) => { play('click'); setCarId(id); }} car={car} onStart={() => void start()} quality={quality} setQuality={setQuality}
          running={running} trackId={trackId} setTrackId={(t) => { play('click'); setTrackId(t); }} trial={trial} extra={extra} save={save} starting={starting} problem={problem?.text ?? ''}
          mode={mode} setMode={(m) => { play('click'); setMode(m); }} pick={pick} setPick={(p) => { play('click'); setCupPick(p); }}
          onGuide={() => void start({ mode: 'guide' })}
          onLive={IRON_EDGE ? () => { play('click'); setScreen('live'); } : undefined}
          onShop={() => { play('click'); setScreen('shop'); }}
        />
      )}
      {screen === 'shop' && save && (
        <GarageShop
          backend={backend} carId={carId} coins={save.coins} garage={save.garage ?? emptyGarage()} soundOn={soundRef.current} play={play}
          onSaved={(r) => setSave((s) => (s ? { ...s, coins: r.coins, garage: r.garage } : s))}
          onBack={() => { play('click'); setScreen('menu'); }}
        />
      )}
      {screen === 'live' && (
        <LiveLobby
          backend={backend} carId={carId} trackId={trackId} trackName={trackName} play={play}
          onBack={() => { play('click'); setScreen('menu'); }}
          onGo={(run) => {
            liveRef.current = run;
            controls.clear();
            setHud(null);
            setShout(null);
            setResult(null);
            closeAsk();
            book.current = { seed: run.session.setup.seed, questions: [], arms: [], queued: [], plain: 0 };
            ghostRef.current = null;
            bestRef.current = save?.laps?.[run.session.setup.track] ?? 0;
            setRace(run.session.race);
            setScreen('race');
          }}
        />
      )}
      {showWelcome && <ChiefWelcome onGo={() => void start({ mode: 'guide' })} onSkip={skipGuide} busy={starting} />}

      {screen === 'done' && (
        <AllDone coins={save?.coins ?? 0} run={save?.run ?? null} starting={starting} onCup={(r) => void start({ mode: 'cup', cup: r.cup, tier: r.tier })} />
      )}

      {screen === 'race' && ready && hud && (
        <RaceHud hud={hud} shout={shout} race={race} you={you} controls={controls} mode={raceMode} ghost={ghostRef.current} />
      )}
      {screen === 'race' && ready && raceMode === 'guide' && hud && !ask && (
        <ChiefTip at={guideAt} touch={document.documentElement.classList.contains('is-touch')} />
      )}
      {screen === 'race' && <div className="ir-mud" aria-hidden="true" />}

      {screen === 'race' && ask && (
        <QuestionModal
          key={ask.slot}
          question={{ ...ask.question, id: ask.question.slot }}
          title="Weapon crate"
          // Literacy is never timed: any right answer counts as a quick one.
          note={`The race waits while you answer. Right: ${ask.question.literacy ? 'three weapons' : 'a weapon (quick: three!)'}. Wrong: one oil slick. Skip: you spin out with oily tyres for 30 s.`}
          onSubmit={markCrate}
          onDone={closeAsk}
          onClose={skipCrate}
          closeLabel="Skip (spin + oily tyres 30 s)"
          spot="iron-crate"
        />
      )}

      {screen === 'results' && result && (
        <Podium
          result={result} left={save?.left ?? null} grid={race.setup.cars.map((c) => c.carId)} you={you} starting={starting}
          onRetry={() => result.retry && sendFinish(result.retry)} onAgain={again} onGarage={() => setScreen(save?.left === 0 ? 'done' : 'menu')} trial={trial}
        />
      )}
    </div>
  );
}

/** A painting filling the window behind a menu, drifting slowly. */
function Painting({ wide }: { wide: Wide }) {
  return <img className="ir-bg" src={wide.big} srcSet={wideSet(wide)} sizes="100vw" alt="" />;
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
  trackId: RaceTrackId;
  setTrackId(t: RaceTrackId): void;
  trial: boolean;
  extra?: ReactNode;
  save: IronSave | null;
  starting: boolean;
  problem: string;
  mode: MenuMode;
  setMode(m: MenuMode): void;
  pick: { cup: string; tier: number };
  setPick(p: { cup: string; tier: number }): void;
  onGuide(): void;
  /** Live races with friends (missing: switched off). */
  onLive?: () => void;
  /** The Garage shop (looks for the car). */
  onShop(): void;
}) {
  const { car, save, mode, pick, trackId } = props;
  const best = save?.laps?.[trackId] ?? 0;
  const st = CLASSES[car.cls];
  const won = save?.cups ?? {};
  const run = save?.run ?? null;
  // A cup in progress is raced with the car it started with (its grid is kept).
  const carryOn = mode === 'cup' && !!run && run.cup === pick.cup && run.tier === pick.tier;
  const doneToday = save?.left === 0 && !carryOn;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Enter') {
        e.preventDefault();
        if (!doneToday) props.onStart();
      }
      const i = CARS.findIndex((c) => c.id === props.carId);
      if (e.code === 'ArrowRight') props.setCarId(CARS[(i + 1) % CARS.length].id);
      if (e.code === 'ArrowLeft') props.setCarId(CARS[(i - 1 + CARS.length) % CARS.length].id);
      if (e.code === 'KeyT' && props.mode !== 'cup') {
        const t = RACE_TRACKS.indexOf(props.trackId);
        props.setTrackId(RACE_TRACKS[(t + 1) % RACE_TRACKS.length]);
      }
      const m = MODES.findIndex((x) => x.id === props.mode);
      if (e.code === 'ArrowDown') {
        e.preventDefault();
        props.setMode(MODES[(m + 1) % MODES.length].id);
      }
      if (e.code === 'ArrowUp') {
        e.preventDefault();
        props.setMode(MODES[(m - 1 + MODES.length) % MODES.length].id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [props, doneToday]);
  return (
    <div className="ir-garage">
      <h1 className="ir-title">
        <span>IRON</span> <span>THUNDER</span>
      </h1>
      {save && (
        <p className="ir-wallet">
          <span>🪙 {save.coins}</span>
          {save.wins > 0 && <span>🏁 {save.wins}</span>}
          {hasCrown(won) && <span className="ir-wallet__crown">👑 Iron Crown</span>}
          <span className="ir-wallet__left">{save.left === null ? 'Unlimited races today' : racesWord(save.left)}</span>
        </p>
      )}
      <img key={car.id} className="ir-hero" src={carArt(car.id)} alt="" />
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
                <img className="ir-carbtn__art" src={carArt(c.id, true)} alt="" style={{ borderColor: c.paint }} />
                {c.name}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="ir-go">
        <div className="ir-modes" role="radiogroup" aria-label="Choose a race">
          {MODES.map((m) => (
            <button
              key={m.id} type="button" role="radio" aria-checked={m.id === mode} className={`ir-mode${m.id === mode ? ' is-on' : ''}`}
              onClick={() => props.setMode(m.id)}
            >
              <span className="ir-mode__icon" aria-hidden="true">{m.icon}</span>
              {m.name}
            </button>
          ))}
        </div>
        {mode === 'cup' && <CupRoad won={won} run={run} pick={pick} setPick={props.setPick} />}
        {mode !== 'cup' && (
          <div className="ir-tracks" role="radiogroup" aria-label="Choose a track">
            {RACE_TRACKS.map((t, i) => (
              <button
                key={t} type="button" role="radio" aria-checked={t === trackId} className={`ir-track${t === trackId ? ' is-on' : ''}`}
                onClick={() => props.setTrackId(t)} style={{ animationDelay: `${i * 0.06}s` }}
              >
                <img src={lookFor(t).picture} alt="" />
                <span>{trackName(t)}</span>
              </button>
            ))}
          </div>
        )}
        {mode !== 'cup' && <p className="ir-modeinfo">{lookFor(trackId).about}</p>}
        {mode === 'trial' && (
          <p className="ir-modeinfo">
            ⏱️ Best lap on {trackName(trackId)}: <b>{best ? clock(best / STEPS_PER_SECOND) : 'none yet'}</b>
            {best ? ' · race your ghost!' : ' · set one and your ghost races you next time'}
          </p>
        )}
        {isArenaMode(mode) && <p className="ir-modeinfo">{ARENA_INFO[mode]}</p>}
        {mode === 'salvage' && <p className="ir-modeinfo">🔩 Drive over all {SALVAGE_BOLTS} gold bolts before the clock runs out. Smash crates: a right answer adds 5 s (quick: 10 s).</p>}
        {mode === 'elim' && <p className="ir-modeinfo">💥 The last car is knocked out at 30 s, then every 20 s, then every 10 s. Be the last car running!</p>}
        {props.problem && <p className="ir-problem" role="alert">{props.problem}</p>}
        <button type="button" className="ir-bigbtn" onClick={props.onStart} disabled={props.starting || !save || doneToday}>
          {props.starting
            ? 'Starting…'
            : doneToday
              ? DONE_TODAY
              : mode === 'cup'
                ? `${carryOn ? 'Carry on' : 'Race'}: ${cupById(pick.cup)?.name ?? 'Cup'} · ${TIERS[pick.tier].name}`
                : `${MODES.find((m) => m.id === mode)?.name ?? 'Race'} · ${trackName(trackId)}`}
          <small>
            {mode === 'cup' && carryOn && run
              ? `Race ${run.race + 1} of ${RACES_A_CUP} · ${carById(run.grid[CUP_YOU] ?? props.carId).name}`
              : MODES.find((m) => m.id === mode)?.about}
          </small>
        </button>
        <p className="ir-keys kb-hint">
          <kbd>↑</kbd> <kbd>↓</kbd> race · <kbd>←</kbd> <kbd>→</kbd> car · <kbd>T</kbd> track · <kbd>Enter</kbd> go · in the race: <kbd>Shift</kbd> slide · <kbd>E</kbd> nitro · <kbd>Q</kbd> fire
        </p>
        <div className="ir-go__row">
        <button type="button" className="ir-glass ir-guidebtn" onClick={props.onGuide} disabled={props.starting || !save}>
          <ChiefFace size={28} /> Practise with Chief
        </button>
        <button type="button" className="ir-glass ir-garagebtn" onClick={props.onShop} disabled={props.starting || !save}>
          🛠️ Garage
        </button>
        {props.onLive && (
          <button type="button" className="ir-glass ir-livebtn" onClick={props.onLive} disabled={props.starting || !save}>
            🌐 Live race with friends
          </button>
        )}
        <div className="ir-quality" role="radiogroup" aria-label="Picture">
          {(['auto', 'smooth', 'pretty'] as const).map((q) => (
            <button key={q} type="button" role="radio" aria-checked={props.quality === q} className={`ir-chip${props.quality === q ? ' is-on' : ''}`} onClick={() => props.setQuality(q)}>
              {q === 'auto' ? `Auto (${props.running === 'smooth' ? 'Smooth' : 'Pretty'})` : q === 'smooth' ? 'Smooth' : 'Pretty'}
            </button>
          ))}
        </div>
        </div>
        {props.trial && props.extra}
      </div>
    </div>
  );
}

/**
 * The Grand Prix's cup road: each cup with its Bronze, Silver and Gold (won ones lit, the next one open, the rest
 * locked), the Iron Crown at the end, a bar of tiers won (out of 12) and the next step.
 */
function CupRoad({ won, run, pick, setPick }: { won: CupsWon; run: CupRun | null; pick: { cup: string; tier: number }; setPick(p: { cup: string; tier: number }): void }) {
  const count = cupsWonCount(won);
  const crown = hasCrown(won);
  return (
    <div className="ir-cuproad">
      <div className="ir-cuproad__cups">
        {CUPS.map((c, ci) => (
          <div key={c.id} className={`ir-cup${pick.cup === c.id ? ' is-picked' : ''}`} style={{ animationDelay: `${ci * 0.07}s` }}>
            <img className="ir-cup__art" src={cupArt(c.id, true)} alt="" />
            <span className="ir-cup__name">{c.name}</span>
            <span className="ir-cup__tiers">
              {TIERS.map((t, ti) => {
                const got = (won[c.id] ?? 0) > ti;
                const open = tierOpen(won, c.id, ti);
                const going = run?.cup === c.id && run.tier === ti;
                const on = pick.cup === c.id && pick.tier === ti;
                return (
                  <button
                    key={t.name} type="button" disabled={!open} aria-pressed={on}
                    className={`ir-medal${got ? ' is-won' : ''}${on ? ' is-on' : ''}${going ? ' is-going' : ''}`}
                    style={{ '--medal': t.colour } as React.CSSProperties}
                    title={`${c.name} on ${t.name}${got ? ': won' : open ? '' : ': win the one before first'}`}
                    aria-label={`${c.name} on ${t.name}${got ? ', won' : open ? '' : ', locked'}${going ? ', in progress' : ''}`}
                    onClick={() => setPick({ cup: c.id, tier: ti })}
                  >
                    {got ? '★' : open ? t.name[0] : '🔒'}
                    {going && <i className="ir-medal__dot" aria-hidden="true">{run.race}/{RACES_A_CUP}</i>}
                  </button>
                );
              })}
            </span>
          </div>
        ))}
        <div className={`ir-crown${crown ? ' is-won' : ''}`} title="Gold in all 4 cups: the Iron Crown">
          <img className="ir-crown__art" src={cupArt('crown', true)} alt="" />
          <small>Iron Crown</small>
        </div>
      </div>
      <div className="ir-cupbar" aria-label={`${count} of 12 cup medals won`}>
        <span className="ir-cupbar__fill" style={{ width: `${(count / 12) * 100}%` }} />
        <span className="ir-cupbar__text">{count} / 12 cup medals</span>
      </div>
      <p className="ir-modeinfo">
        {cupById(pick.cup)?.twistText} · {TIERS[pick.tier].name}: {TIERS[pick.tier].level} computer cars
        <br />
        <b>{nextStep(won, run)}</b>
      </p>
    </div>
  );
}

/** Today's 8 races are used up (a cup already started can still be finished). */
function AllDone({ coins, run, onCup, starting }: { coins: number; run: CupRun | null; onCup(r: CupRun): void; starting: boolean }) {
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
      {run && (
        <button type="button" className="ir-bigbtn" onClick={() => onCup(run)} disabled={starting}>
          {starting ? 'Starting…' : `Finish the ${cupById(run.cup)?.name ?? 'cup'}`}
          <small>Race {run.race + 1} of {RACES_A_CUP} · a cup you started can always be finished</small>
        </button>
      )}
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
        {hud.spinning ? <WeaponIcon id={WEAPONS[spinAt % WEAPONS.length].id} /> : wp ? <WeaponIcon id={wp.id} /> : '·'}
      </span>
      {wp && hud.count > 1 && <b className="ir-weapon__count">×{hud.count}</b>}
      <span className="ir-weapon__name">{hud.spinning ? 'Rolling…' : wp ? wp.name : 'Smash a ? crate'}</span>
      <span className="ir-weapon__key kb-hint"><kbd>Q</kbd> fire{wp?.id === 'oil' && <> · <kbd>↓</kbd>+<kbd>Q</kbd> armour</>}</span>
    </div>
  );
}

function WeaponIcon({ id }: { id: string }) {
  const src = weaponArt(id);
  return src ? <img src={src} alt="" /> : <>{WEAPONS.find((w) => w.id === id)?.icon}</>;
}

function RaceHud({ hud, shout, race, you, controls, mode, ghost }: {
  hud: Hud; shout: { text: string; key: number; kind?: string } | null; race: Race; you: number; controls: Controls; mode: RaceMode; ghost: GhostLap | null;
}) {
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
        {mode !== 'trial' && mode !== 'salvage' && (
          <div className="ir-hud__place">
            <b>{ordinal(hud.place)}</b>
            <span>/ {mode === 'elim' || mode === 'derby' ? hud.carsIn : hud.of}</span>
          </div>
        )}
        {mode !== 'trial' && mode !== 'salvage' && <WeaponSlot hud={hud} />}
        {hud.salvage ? (
          <div className={`ir-hud__lap ir-hud__arena${hud.salvage.left <= 10 ? ' is-close' : ''}`}>
            <span>{Math.floor(hud.salvage.left / 60)}:{hud.salvage.left % 60 < 10 ? '0' : ''}{hud.salvage.left % 60}</span>
            <b aria-label={`${hud.salvage.found} of ${SALVAGE_BOLTS} bolts`}>🔩 {hud.salvage.found}/{SALVAGE_BOLTS}</b>
            <small className="ir-hud__flag">Crates: answer right for more time</small>
          </div>
        ) : hud.arena ? (
          <ArenaPanel mode={mode} a={hud.arena} />
        ) : mode === 'elim' ? (
          <div className={`ir-hud__lap ir-hud__elim${hud.elimIn !== null && hud.elimIn <= 5 ? ' is-close' : ''}`}>
            {hud.elimIn === null ? 'Out!' : <>Next out <b>{hud.elimIn}s</b></>}
            <span>{clock(hud.time)}</span>
          </div>
        ) : (
          <div className="ir-hud__lap">
            Lap <b>{hud.lap}</b>/{hud.laps}
            <span>{clock(hud.time)}</span>
            {mode === 'trial' && <small className="ir-hud__ghost">{ghost ? `👻 ghost ${clock(ghost.steps / STEPS_PER_SECOND)}` : 'no ghost yet'}</small>}
          </div>
        )}
      </div>
      {mode === 'elim' && hud.place === hud.carsIn && hud.elimIn !== null && hud.elimIn <= 5 && (
        <div className="ir-danger" aria-live="assertive">LAST PLACE! Overtake or you’re OUT!</div>
      )}
      <MiniMap race={race} you={you} />
      <div className="ir-dash">
        <div className={`ir-speedo${hud.boost > 0.05 ? ' is-boost' : ''}${hud.slowed ? ' is-slowed' : ''}`}>
          <b>{hud.speed}</b>
          <span>km/h</span>
        </div>
        {hud.oily > 0 && <div className="ir-oily" role="status">🛢️ Oily tyres: {hud.oily} s</div>}
        <div className="ir-meters">
          <div className="ir-meter ir-meter--nitro" title="Nitro">
            <span>NITRO <kbd className="kb-hint">E</kbd></span>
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
          if (k === you || car.out) return;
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

/** An arena game's events: shouts and sounds. True if handled (nothing more to do for it). */
function arenaShout(w: World, e: RaceEvent, you: number, say: (t: string, tone?: 'bad' | 'arm') => void, play: (s: IronSound) => void): boolean {
  const A = w.arena!;
  const who = (k: number) => (k === you ? 'You' : carById(w.cars[k].carId).name);
  switch (e.kind) {
    case 'score':
      if (e.car === you) {
        play('arm');
        say(`HIT! +1 · ${e.power} point${e.power === 1 ? '' : 's'}`, 'arm');
      }
      return true;
    case 'life':
      if (e.car === you) {
        play('crash');
        say(e.power ? `Lost a life! ${'❤️'.repeat(e.power ?? 0)} left` : 'No lives left!', 'bad');
      }
      return true;
    case 'flag-take': {
      const ours = e.power === A.team[you];
      if (e.car === you) {
        play('arm');
        say('🚩 Got their flag! Get it home!', 'arm');
      } else if (ours) say(`🚩 ${who(e.car)} grabbed our flag! Hit them!`, 'bad');
      return true;
    }
    case 'flag-drop':
      if (e.car === you) say('Flag dropped! It’s gone home.', 'bad');
      else if (e.power !== A.team[you]) return true;
      else say('🚩 Our flag is home!', 'arm');
      return true;
    case 'flag-score': {
      const us = e.power === A.team[you];
      play(us ? 'finish' : 'oops');
      say(e.car === you ? '🚩 YOU SCORED!' : `🚩 ${TEAM_NAMES[e.power ?? 0].toUpperCase()} SCORES!`, us ? 'arm' : 'bad');
      return true;
    }
    case 'finish':
      if (e.car === you && w.step >= A.ends) say('TIME UP!', 'arm');
      return false;
    default:
      return false;
  }
}

/** A car's arena score for the results table. */
function arenaScore(w: World, k: number): string | undefined {
  const A = w.arena;
  if (!A) return undefined;
  if (A.mode === 'derby') return w.cars[k].out ? `out · ${A.pts[k]} hit${A.pts[k] === 1 ? '' : 's'}` : `${'❤️'.repeat(A.lives[k])} · ${A.pts[k]} hit${A.pts[k] === 1 ? '' : 's'}`;
  if (A.mode === 'ffa') return `${A.pts[k]} point${A.pts[k] === 1 ? '' : 's'}`;
  return `${A.team[k] === 0 ? '🔴' : '🔵'} ${A.caps[k]} flag${A.caps[k] === 1 ? '' : 's'}`;
}

/** The arena game's corner of the HUD: the clock and the score that matters. */
function ArenaPanel({ mode, a }: { mode: RaceMode; a: NonNullable<Hud['arena']> }) {
  const m = Math.floor(a.left / 60);
  const sec = a.left % 60;
  return (
    <div className={`ir-hud__lap ir-hud__arena${a.left <= 10 ? ' is-close' : ''}`}>
      <span>{m}:{sec < 10 ? '0' : ''}{sec}</span>
      {mode === 'derby' && <b aria-label={`${a.lives} lives`}>{a.lives > 0 ? '❤️'.repeat(a.lives) : 'OUT'}</b>}
      {mode === 'ffa' && <b>{a.pts} <small>pts · top {a.lead}</small></b>}
      {mode === 'flag' && (
        <b className="ir-hud__teams"><span className="is-red">{a.score[0]}</span>–<span className="is-blue">{a.score[1]}</span></b>
      )}
      {mode === 'flag' && !a.carrying && !a.ourFlagGone && <small className="ir-hud__flag">{a.team === 0 ? '🔴 You’re Red' : '🔵 You’re Blue'}</small>}
      {mode === 'flag' && a.carrying && <small className="ir-hud__flag">🚩 Take it home!</small>}
      {mode === 'flag' && !a.carrying && a.ourFlagGone && <small className="ir-hud__flag is-bad">Our flag is taken!</small>}
    </div>
  );
}

/** What the big headline says under the place, by mode. */
function podiumLine(result: Result): string {
  const { mode, place } = result;
  if (mode === 'live') {
    const r = result.live?.reply;
    if (!r) return result.live?.watched ? 'Race over!' : 'Race over! Saving…';
    return r.place === 1 ? `You beat your friends! 1st of ${r.racers} racers.` : `${ordinal(r.place)} of ${r.racers} racers. Rematch?`;
  }
  if (mode === 'guide') return 'Lesson done! Chief says you’re ready for the real thing.';
  if (mode === 'trial') return 'Time Trial finished!';
  if (mode === 'salvage') return (result.bolts ?? 0) >= SALVAGE_BOLTS ? 'EVERY BOLT FOUND! Master scrapper!' : `${result.bolts ?? 0} of ${SALVAGE_BOLTS} bolts. Answer crates right for more time!`;
  if (mode === 'elim') return place === 1 ? 'LAST CAR STANDING!' : `Knocked out in ${ordinal(place)}. Stay out of last place!`;
  if (mode === 'derby') return place === 1 ? 'LAST CAR RUNNING! Demolition champion!' : `${ordinal(place)} in the Derby. Dodge those missiles!`;
  if (mode === 'ffa') return place === 1 ? 'Top scorer! Nobody could touch you.' : `${ordinal(place)} on points. Land more hits!`;
  if (mode === 'flag') return result.teamWon ? `Red team wins! You were ${ordinal(place)}.` : result.teamWon === false ? 'Blue won this time. Grab more flags!' : 'A draw! Same flags each.';
  if (place === 1) return mode === 'cup' ? 'Race won! 15 points!' : 'Winner! The yard is yours.';
  return place <= 3 ? 'On the podium!' : 'Finished! Smash crates for weapons.';
}

/** A cup's standings after a race (the server's points), and the cup result once all 4 are raced. */
function CupTable({ cup, grid, you }: { cup: CupReply; grid: readonly string[]; you: number }) {
  const def = cupById(cup.cup);
  const tier = TIERS[cup.tier];
  return (
    <div className={`ir-cuptable${cup.done && cup.won ? ' is-won' : ''}`}>
      <p className="ir-cuptable__head">
        <span aria-hidden="true">{def?.icon}</span> {def?.name} · <b style={{ color: tier.colour }}>{tier.name}</b> ·{' '}
        {cup.done ? 'final standings' : `after race ${cup.race + 1} of ${RACES_A_CUP}`}
      </p>
      {cup.done && (
        <p className="ir-cuptable__result">
          {cup.won ? <>🏆 CUP WON! <b>+{cup.bonus}</b> 🪙{cup.tier < 2 ? ` · ${TIERS[cup.tier + 1].name} is open!` : ' · GOLD!'}</> : `You came ${ordinal(cup.place)} in the cup. Win it to open the next medal!`}
        </p>
      )}
      <ol className="ir-results ir-results--cup">
        {cup.table.slice(0, cup.done ? 8 : 5).map((k, i) => {
          const c = carById(grid[k] ?? 'inferno');
          return (
            <li key={k} className={k === you ? 'is-you' : ''} style={{ '--i': i + 1 } as React.CSSProperties}>
              <span className="ir-results__pos">{i + 1}</span>
              <span className="ir-results__swatch" style={{ background: c.paint }} />
              <span className="ir-results__name">{c.name} <small>{k === you ? 'You' : c.driver}</small></span>
              <span className="ir-results__time">{cup.points[k]} pts</span>
            </li>
          );
        })}
      </ol>
      {!cup.done && !cup.table.slice(0, 5).includes(you) && (
        <p className="ir-cuptable__you">You: {ordinal(cup.table.indexOf(you) + 1)} with {cup.points[you]} pts</p>
      )}
    </div>
  );
}

function Podium({ result, left, grid, you, starting, onAgain, onRetry, onGarage, trial }: {
  result: Result; left: number | null; grid: readonly string[]; you: number; starting: boolean; onAgain(): void; onRetry(): void; onGarage(): void; trial: boolean;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Enter') onAgain();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onAgain]);
  const { mode } = result;
  const s = result.saved;
  // Live: the big place is among the racers (as the coins are), not among all 8 cars.
  const headPlace = mode === 'live' && result.live?.reply?.place ? result.live.reply.place : result.place;
  const cup = s?.cup ?? null;
  const cupWon = !!cup?.done && cup.won;
  const party = cupWon || (mode === 'trial' ? s?.result === 'best' : result.place <= 3);
  const nextCupRace = mode === 'cup' && cup && !cup.done;
  const againText = mode === 'guide'
    ? 'To the garage'
    : mode === 'live'
      ? 'Another live race'
    : nextCupRace
      ? `Next race (${cup.race + 2} of ${RACES_A_CUP})`
      : mode === 'cup' && cup?.done
        ? 'Back to the cups'
        : left === 0
          ? 'Done for today'
          : mode === 'trial' ? 'Beat your ghost' : 'Race again';
  return (
    <div className={`ir-podium ir-podium--${mode}${cupWon ? ' is-cupwon' : ''}`}>
      {party && (
        <div className="ir-confetti" aria-hidden="true">
          {Array.from({ length: cupWon ? 70 : 40 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 10) * 0.12}s`, background: ['#ff4d4d', '#ffd43b', '#4dabf7', '#69db7c', '#e599f7'][i % 5] }} />)}
        </div>
      )}
      {cupWon && cup && (
        <div className="ir-trophy" aria-hidden="true" style={{ '--medal': TIERS[cup.tier].colour } as React.CSSProperties}>
          <img src={cupArt(cup.cup)} alt="" />
        </div>
      )}
      {mode === 'guide' ? (
        <div className="ir-chief ir-chief--big"><ChiefFace size={96} /></div>
      ) : mode === 'salvage' ? (
        <h2 className="ir-podium__place is-1">🔩 {result.bolts ?? 0}/{SALVAGE_BOLTS}</h2>
      ) : mode === 'trial' ? (
        <h2 className="ir-podium__place is-1">{result.best > 0 ? clock(result.best) : '—'}</h2>
      ) : (
        <h2 className={`ir-podium__place is-${Math.min(4, headPlace)}`}>{ordinal(headPlace)}!</h2>
      )}
      <p className="ir-podium__line">
        {podiumLine(result)}
        {mode !== 'trial' && mode !== 'salvage' && !isArenaMode(mode) && result.best > 0 && <> · Best lap {clock(result.best)}</>}
        {mode === 'trial' && ' best lap'}
      </p>
      {mode !== 'guide' && (
        <p className="ir-podium__coins" role="status">
          {result.saving
            ? 'Saving…'
            : mode === 'live'
              ? result.live?.reply
                ? result.live.reply.coins > 0 ? <><b>+{result.live.reply.coins}</b> 🪙 coins</> : result.live.reply.result === 'extra' ? 'No more coins from live races today: race for fun!' : 'Already saved.'
                : result.error
            : s
              ? s.coins > 0
                ? <><b>+{s.coins}</b> 🪙 coins{s.result === 'best' && (mode === 'trial' ? ' · NEW BEST LAP! Your ghost is saved.' : ' · New best time!')}</>
                : 'Already saved.'
              : result.error}
        </p>
      )}
      {mode !== 'guide' && (
        <>
          <AchievementPop games={['iron']} watch={s ?? result.live?.reply ?? null} off={trial} />
          <TrophyWonLine games={['iron']} watch={s ?? result.live?.reply ?? null} off={trial} />
        </>
      )}
      {cup ? (
        <CupTable cup={cup} grid={grid} you={you} />
      ) : mode !== 'trial' && mode !== 'guide' ? (
        <ol className="ir-results">
          {result.order.map((r, i) => {
            const c = carById(r.carId);
            return (
              <li key={r.carId + i} className={r.you ? 'is-you' : ''}>
                <span className="ir-results__pos">{i + 1}</span>
                <span className="ir-results__swatch" style={{ background: c.paint }} />
                <span className="ir-results__name">{r.name !== undefined && !r.you ? <>🌐 {r.name}</> : c.name} <small>{r.you ? 'You' : r.name !== undefined ? c.name : c.driver}</small></span>
                <span className="ir-results__time">{r.score ?? (r.out ? (i === 0 ? 'last one in' : 'out') : r.time === null ? 'still racing' : clock(r.time))}</span>
              </li>
            );
          })}
        </ol>
      ) : null}
      {trial && (
        <p className="ir-check">
          {result.checked === null ? '' : result.checked ? '✓ Replay check: your race replayed exactly from the seed, your keys and your crates.' : '✗ Replay check: the replay didn’t match.'}
          <small> {result.log.length} key changes · {encodeLog(result.log).length} characters sent</small>
        </p>
      )}
      <div className="ir-podium__btns">
        <button type="button" className="ir-bigbtn" onClick={onAgain} disabled={result.saving || starting}>
          {starting ? 'Starting…' : againText}
          {!nextCupRace && mode !== 'guide' && mode !== 'live' && left !== null && left > 0 && <small>{racesWord(left)}</small>}
          {nextCupRace && <small>a cup you started can always be finished</small>}
        </button>
        {result.retry && !result.saving && <button type="button" className="ir-glass" onClick={onRetry}>Try saving again</button>}
        {mode !== 'guide' && <button type="button" className="ir-glass" onClick={onGarage}>{nextCupRace ? 'Garage (the cup waits)' : 'Garage'}</button>}
      </div>
    </div>
  );
}
