/**
 * Iron Thunder's screens (docs/IRON-PLAN.md; Stage 2: the engine): the garage (pick a car while the 3D scene circles it),
 * a Quick Race on Test Yard against 7 computer cars, and the podium. The 3D view stays mounted the whole time, full
 * window. Stage 3 adds the server (`iron` function), crates and maths; Stage 4 Grand Prix and Chief; Stage 5 the paintings.
 *
 * The physics runs at a fixed 30 steps a second whatever the screen does; a page more than 3 steps behind drops the time
 * instead of racing to catch up, and the picture draws between the last two steps. Every step's input goes to the
 * recorder; at the finish the race is replayed from the seed and the log (as the server will) and must agree.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CARS, CLASSES, COUNTDOWN_STEPS, DT, STEPS_PER_SECOND, carById, type CarDef } from '../../../shared/iron/config';
import { decodeInput, encodeLog, inputCode, makeRecorder, type InputLog } from '../../../shared/iron/inputs';
import { boostNow, step, type RaceEvent } from '../../../shared/iron/physics';
import { clock, newRace, placings, raceSeconds, trackById, type Race, type RaceSetup } from '../../../shared/iron/race';
import { inputsFor, replayRace } from '../../../shared/iron/replay';
import { botInput, makeBrain } from '../../../shared/iron/bot';
import { seeded } from '../../../shared/seededRandom';
import { useSound } from '../../sound';
import { useTouchScreen } from '../../components/PhoneKit';
import { ironSound, makeEngine, type Engine, type IronSound } from './audio';
import { Controls } from './controls';
import { HubButtons } from './HubButtons';
import type { Quality, RaceView, Snapshot } from './renderer';
import './iron.css';

const MAX_CATCH_UP = 3;
/** After you finish, the others get this long to cross the line before the podium. */
const PODIUM_WAIT = 10 * STEPS_PER_SECOND;
const QUALITY_KEY = 'iron-quality';
const CAR_KEY = 'iron-car';

const SOUNDS: Partial<Record<RaceEvent['kind'], IronSound>> = {
  'launch-big': 'launch', 'launch-small': 'launch', stall: 'stall', 'boost-blue': 'boost-blue', 'boost-orange': 'boost-orange',
  pad: 'pad', can: 'can', 'slip-boost': 'slip', bump: 'bump', scrape: 'scrape', crash: 'crash', land: 'land', tow: 'tow',
  lap: 'lap', finish: 'finish',
};
const SHOUTS: Partial<Record<RaceEvent['kind'], string>> = {
  'launch-big': 'PERFECT LAUNCH!', 'launch-small': 'Good launch!', stall: 'Stalled! Wait for green', 'boost-blue': 'Blue boost!',
  'boost-orange': 'ORANGE BOOST!', 'slip-ready': 'Slipstream charged: pull out!', 'slip-boost': 'Slingshot!', pad: 'Boost pad!',
  can: '+ Nitro', tow: 'Tow crane!', crash: 'CRUNCH!',
};

const ordinal = (n: number) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;

function readQuality(): Quality {
  try {
    const q = localStorage.getItem(QUALITY_KEY);
    return q === 'pretty' || q === 'smooth' ? q : 'auto';
  } catch {
    return 'auto';
  }
}

/** The grid for a Quick Race: you in the middle of the pack, 7 computer cars round you. */
function quickRace(carId: string, seed: number): RaceSetup {
  const others = CARS.filter((c) => c.id !== carId);
  // Seeded shuffle of the others; one of the 8 sits out.
  let s = seed;
  const rand = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const picked = others.map((c) => ({ c, r: rand() })).sort((a, b) => a.r - b.r).slice(0, 7).map((x) => x.c);
  const cars: RaceSetup['cars'][number][] = picked.map((c, i) => ({ carId: c.id, bot: 0.8 + ((i * 3) % 7) * 0.025 }));
  cars.splice(4, 0, { carId });
  return { track: 'testyard', laps: 3, seed, cars };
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
}

interface Result {
  order: { carId: string; you: boolean; time: number | null }[];
  place: number;
  best: number;
  /** The replay (as the server will run it) agreed with what you saw. */
  checked: boolean | null;
  log: InputLog;
}

/** `autoDrive` (the preview's ?auto=1): a computer driver steers your car, so the whole race and its replay check can be watched. */
export function IronGame({ trial = false, extra, autoDrive = false }: { trial?: boolean; extra?: ReactNode; autoDrive?: boolean }) {
  useTouchScreen();
  const { soundOn } = useSound();
  const [screen, setScreen] = useState<'menu' | 'race' | 'results'>('menu');
  const [carId, setCarId] = useState(() => {
    try {
      return localStorage.getItem(CAR_KEY) ?? 'inferno';
    } catch {
      return 'inferno';
    }
  });
  const [quality, setQuality] = useState<Quality>(readQuality);
  const [race, setRace] = useState<Race>(() => newRace({ track: 'testyard', seed: 1, cars: [{ carId }] }));
  const [result, setResult] = useState<Result | null>(null);
  const [hud, setHud] = useState<Hud | null>(null);
  const [shout, setShout] = useState<{ text: string; key: number } | null>(null);
  const [running, setRunning] = useState<'pretty' | 'smooth'>('pretty');
  const [loadFailed, setLoadFailed] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewRef = useRef<RaceView | null>(null);
  const controls = useMemo(() => new Controls(), []);
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;
  const qualityRef = useRef(quality);
  qualityRef.current = quality;

  const play = useCallback((s: IronSound) => {
    if (soundRef.current) ironSound(s);
  }, []);

  // In the garage, the scene circles the car you're looking at.
  useEffect(() => {
    if (screen === 'menu') setRace(newRace({ track: 'testyard', seed: 1, cars: [{ carId }] }));
  }, [carId, screen]);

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
      if (!racing) return;
      if (controls.press(e.code)) e.preventDefault();
    };
    const onKeyUp = (e: KeyboardEvent) => controls.release(e.code);
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKeyUp);
    const onResize = () => view?.resize();
    window.addEventListener('resize', onResize);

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
              input = pilot ? botInput(w, you, pilot) : controls.input(w.step < COUNTDOWN_STEPS);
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
                if (e.car !== you) {
                  if (e.kind === 'bump' && Math.hypot(e.x - me.x, e.z - me.z) < 8) play('bump');
                  continue;
                }
                const s = SOUNDS[e.kind];
                if (s && !(e.kind === 'scrape' && Math.random() < 0.5)) play(s);
                let text = SHOUTS[e.kind];
                if (e.kind === 'lap') text = e.power === w.laps - 1 ? 'FINAL LAP!' : `Lap ${(e.power ?? 0) + 1}`;
                if (e.kind === 'land' && (e.power ?? 0) > 7) text = 'BIG AIR!';
                if (e.kind === 'bump' && (e.power ?? 0) > 6) text = 'SMASH!';
                if (text) setShout({ text, key: performance.now() });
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
      const order = placings(w);
      const log = recorder.log.slice();
      // Check the race replays from the seed and your log alone, as the server will.
      let checked: boolean | null = null;
      try {
        const logs = race.setup.cars.map((_, k) => (k === you ? log : null));
        const again = replayRace(race.setup, logs);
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
      });
      setScreen('results');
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

  const start = () => {
    play('click');
    try {
      localStorage.setItem(CAR_KEY, carId);
    } catch {
      /* not saved */
    }
    controls.clear();
    setHud(null);
    setShout(null);
    setResult(null);
    setRace(newRace(quickRace(carId, (Date.now() & 0x7fffffff) || 1)));
    setScreen('race');
  };

  const car = carById(carId);
  const track = trackById('testyard');

  return (
    <div className={`ir-window ir-window--${screen}`}>
      <canvas ref={canvasRef} className="ir-canvas" aria-label="The race track" />
      {loadFailed && <p className="ir-error">The 3D track couldn’t load on this device. Try another browser.</p>}

      <div className="ir-top">
        <HubButtons />
        {screen === 'race' && (
          <button type="button" className="ir-glass" onClick={() => setScreen('menu')}>
            ✕ Quit race
          </button>
        )}
      </div>

      {screen === 'menu' && (
        <Garage carId={carId} setCarId={(id) => { play('click'); setCarId(id); }} car={car} onStart={start} quality={quality} setQuality={setQuality} running={running} trackName={track.name} trial={trial} extra={extra} />
      )}

      {screen === 'race' && hud && (
        <RaceHud hud={hud} shout={shout} race={race} you={race.brains.findIndex((b) => b === null)} controls={controls} />
      )}

      {screen === 'results' && result && (
        <Podium result={result} onAgain={start} onGarage={() => setScreen('menu')} trial={trial} />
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
}) {
  const { car } = props;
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
        <button type="button" className="ir-bigbtn" onClick={props.onStart}>
          Race {props.trackName} <small>3 laps · 8 cars</small>
        </button>
        <p className="ir-keys kb-hint">
          <kbd>←</kbd> <kbd>→</kbd> steer · <kbd>↑</kbd> go · <kbd>↓</kbd> brake · <kbd>Shift</kbd> powerslide · <kbd>B</kbd> nitro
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

function RaceHud({ hud, shout, race, you, controls }: { hud: Hud; shout: { text: string; key: number } | null; race: Race; you: number; controls: Controls }) {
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
        <div className="ir-hud__lap">
          Lap <b>{hud.lap}</b>/{hud.laps}
          <span>{clock(hud.time)}</span>
        </div>
      </div>
      <MiniMap race={race} you={you} />
      <div className="ir-dash">
        <div className={`ir-speedo${hud.boost > 0.05 ? ' is-boost' : ''}`}>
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
      {hud.countdown && <div key={hud.countdown} className={`ir-countdown${hud.countdown === 'GO!' ? ' is-go' : ''}`}>{hud.countdown}</div>}
      {shout && <div key={shout.key} className="ir-shout">{shout.text}</div>}
      <div className="ir-touch">
        <div className="ir-touch__left">
          {pad('left', '◀', 'ir-pad--steer')}
          {pad('right', '▶', 'ir-pad--steer')}
        </div>
        <div className="ir-touch__right">
          {pad('nitro', 'NITRO', 'ir-pad--nitro')}
          {pad('slide', 'SLIDE', 'ir-pad--slide')}
          {pad('brake', 'BRAKE', 'ir-pad--brake')}
        </div>
      </div>
    </>
  );
}

/** A little map of the track with every car on it. */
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

function Podium({ result, onAgain, onGarage, trial }: { result: Result; onAgain(): void; onGarage(): void; trial: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Enter') onAgain();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onAgain]);
  const podium = result.place <= 3;
  return (
    <div className="ir-podium">
      {podium && (
        <div className="ir-confetti" aria-hidden="true">
          {Array.from({ length: 40 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 10) * 0.12}s`, background: ['#ff4d4d', '#ffd43b', '#4dabf7', '#69db7c', '#e599f7'][i % 5] }} />)}
        </div>
      )}
      <h2 className={`ir-podium__place is-${Math.min(4, result.place)}`}>{ordinal(result.place)}!</h2>
      <p className="ir-podium__line">
        {result.place === 1 ? 'Winner! The yard is yours.' : podium ? 'On the podium!' : 'Finished! Slide more for flame boosts.'}
        {result.best > 0 && <> · Best lap {clock(result.best)}</>}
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
          {result.checked === null ? '' : result.checked ? '✓ Server check: your race replayed exactly from the seed and your keys.' : '✗ Server check: the replay didn’t match.'}
          <small> {result.log.length} key changes · {encodeLog(result.log).length} characters to send</small>
        </p>
      )}
      <div className="ir-podium__btns">
        <button type="button" className="ir-bigbtn" onClick={onAgain}>Race again</button>
        <button type="button" className="ir-glass" onClick={onGarage}>Change car</button>
      </div>
    </div>
  );
}
