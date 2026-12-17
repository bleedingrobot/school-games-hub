// Boost Ball's way into KICKOFF's engine (this folder, MIT: LICENSE-KICKOFF.md). KICKOFF was a whole page (its
// src/main.ts); here the game runs inside the hub's React page (../BoostBall.tsx), which owns the canvas, starts and
// pauses matches for the maths questions, and closes it all again when the pupil leaves.

import * as THREE from 'three';
import { Game } from './game/game';
import type { MatchEvent } from './game/match';
import type { Subsystem } from './game/systems';
import * as K from './sim/consts';
import { SIM_TO_M } from './render/scene';
import { life } from './life';

export interface EngineEvents {
  /** A goal: `mine` when the pupil's team (blue) scored. */
  goal?(mine: boolean, score: [number, number]): void;
  /** Every kickoff of a match (the first and after each goal): the page asks the kickoff question. */
  kickoff?(n: number): void;
  /** Full time. winner: 0 the pupil's team, 1 the other, -1 a draw. */
  ended?(score: [number, number], winner: 0 | 1 | -1): void;
  /** The pupil's car drove through a maths pad. */
  pad?(index: number): void;
}

export interface MatchSetup {
  size: 1 | 2 | 3;
  skill: number;
  seconds: number;
  overtime: number;
  /** Seconds of match clock gone when each maths pad appears. */
  padTimes: readonly number[];
}

export interface Looks {
  car: string;
  paint: string;
  /** Boost flame colours: "#hot,#cool", "rainbow", or "team". */
  boost: string;
}

export interface Engine {
  ready: Promise<void>;
  game: Game;
  freeplay(): void;
  match(setup: MatchSetup): void;
  pause(on: boolean): void;
  /** The pupil's boost tank (0..100). */
  setBoost(amount: number): void;
  /** Boost never runs out for this long. */
  turbo(seconds: number): void;
  setLooks(looks: Looks): void;
  setVolume(on: boolean): void;
  touch: Game['input']['touch'];
  dispose(): void;
}

const PAD_RADIUS = 380 * K.CM; // sim units: how close the car's centre must come
const PAD_LIFE = 22; // seconds a pad stays before fading

/** A glowing maths pad on the pupil's half: a ring and a soft column of light. */
function padMesh(): THREE.Group {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(PAD_RADIUS * SIM_TO_M * 0.8, 0.35, 12, 48),
    new THREE.MeshBasicMaterial({ color: '#ffd23a', toneMapped: false }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.4;
  g.add(ring);
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(PAD_RADIUS * SIM_TO_M * 0.75, PAD_RADIUS * SIM_TO_M * 0.8, 9, 32, 1, true),
    new THREE.MeshBasicMaterial({ color: '#fff3a0', transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
  );
  beam.position.y = 4.5;
  g.add(beam);
  return g;
}

/** Boost Ball's own add-on: forwards match events to the page and runs the maths pads and Turbo. */
class BoostBallHooks implements Subsystem {
  events: EngineEvents = {};
  setup: MatchSetup | null = null;
  kickoffs = 0;
  turboLeft = 0;
  pads: { mesh: THREE.Group; x: number; y: number; age: number; index: number }[] = [];
  nextPad = 0;
  scene: THREE.Scene | null = null;
  init(game: Game): void {
    this.scene = game.bundle.scene;
  }
  onReset(): void {
    this.kickoffs = 0;
    this.turboLeft = 0;
    this.nextPad = 0;
    this.clearPads();
  }
  clearPads(): void {
    for (const p of this.pads) this.scene?.remove(p.mesh);
    this.pads = [];
  }
  onMatchEvent(e: MatchEvent, game: Game): void {
    if (game.match.mode !== 'match') return;
    if (e.type === 'kickoffReset') {
      this.clearPads();
      this.events.kickoff?.(this.kickoffs++);
    } else if (e.type === 'goal') {
      this.events.goal?.(e.team === game.player.team, [game.match.score[0], game.match.score[1]]);
    } else if (e.type === 'ended') {
      this.clearPads();
      const w = e.winner === -1 ? -1 : e.winner === game.player.team ? 0 : 1;
      this.events.ended?.([game.match.score[0], game.match.score[1]], w);
    }
  }
  frame(game: Game, dt: number): void {
    const car = game.player;
    if (this.turboLeft > 0 && !game.paused) {
      this.turboLeft -= dt;
      car.unlimitedBoost = this.turboLeft > 0;
      if (this.turboLeft <= 0) car.unlimitedBoost = false;
    }
    const s = this.setup;
    const m = game.match;
    if (!s || m.mode !== 'match' || game.paused) return;
    // a new pad once its time comes, while the ball is in play
    const gone = m.overtime ? s.seconds : s.seconds - m.clock;
    if (this.nextPad < s.padTimes.length && gone >= s.padTimes[this.nextPad] && m.phase === 'playing') {
      const side = car.team === 0 ? -1 : 1; // the pupil's own half
      const x = ((this.nextPad % 2 === 0 ? -1 : 1) * K.ARENA.halfX) * 0.45;
      const y = side * K.ARENA.halfY * 0.4;
      const mesh = padMesh();
      mesh.position.set(x * SIM_TO_M, 0, y * SIM_TO_M);
      this.scene?.add(mesh);
      this.pads.push({ mesh, x, y, age: 0, index: this.nextPad });
      this.nextPad++;
    }
    for (const p of [...this.pads]) {
      p.age += dt;
      p.mesh.rotation.y += dt * 1.4;
      const pulse = 1 + Math.sin(p.age * 5) * 0.06;
      p.mesh.scale.set(pulse, 1, pulse);
      const dx = car.body.pos.x - p.x, dy = car.body.pos.y - p.y;
      const touched = m.phase === 'playing' && car.body.pos.z < 300 * K.CM && dx * dx + dy * dy < PAD_RADIUS * PAD_RADIUS;
      if (touched || p.age > PAD_LIFE) {
        this.scene?.remove(p.mesh);
        this.pads.splice(this.pads.indexOf(p), 1);
        if (touched) this.events.pad?.(p.index);
      }
    }
  }
}

export function mountEngine(canvas: HTMLCanvasElement, hud: HTMLElement, events: EngineEvents, looks: Looks): Engine {
  const game = new Game(canvas, hud);
  const hooks = new BoostBallHooks();
  hooks.events = events;
  game.addSystem(hooks);
  game.playerCar = looks.car;
  let paint = looks.paint;
  let stopped = false;
  let raf = 0;

  const parts: Promise<unknown>[] = [];
  const load = (f: () => Promise<void>, name: string): void => {
    parts.push(f().catch((e) => console.warn(`boostball: ${name} failed to load`, e)));
  };
  let boostLook = looks.boost;
  let fx: typeof import('./render/effects') | null = null;
  load(async () => {
    const m = await import('./render/effects');
    await m.prepareEffects();
    fx = m;
    m.setPlayerBoost(boostLook);
    if (!stopped) game.addSystem(new m.Effects());
  }, 'effects');
  load(async () => { const m = await import('./audio/audio'); if (!stopped) game.addSystem(new m.AudioSystem()); }, 'sound');
  load(async () => { const m = await import('./ui/hudSystem'); if (!stopped) game.addSystem(new m.HudSystem()); }, 'hud');
  load(async () => { const m = await import('./game/bot'); game.botFn = m.botControls; }, 'bots');
  load(async () => { const m = await import('./render/crowd'); if (!stopped) game.addSystem(new m.CrowdLife()); }, 'crowd');
  load(async () => { const m = await import('./render/screens'); if (!stopped) game.addSystem(new m.StadiumScreens()); }, 'screens');
  load(async () => { const m = await import('./render/autoquality'); if (!stopped) game.addSystem(new m.AutoQuality()); }, 'quality');
  load(async () => { const m = await import('./render/ball'); await m.dressBall(game.bundle.ball, game.bundle.renderer); }, 'ball');
  load(async () => {
    const m = await import('./render/cars');
    const lib = new m.CarLibrary();
    // every body the Garage sells, so a change of car needs no new download
    await lib.load(['box-hatch', 'cartoon-sports', 'cartoon-suv', 'offroad']);
    game.carChoices = lib.loaded;
    const dress = (mat: THREE.Material): void => {
      game.bundle.sunMask.apply(mat);
      const env = game.bundle.arenaEnv;
      const sm = mat as THREE.MeshStandardMaterial;
      if (env && sm.isMeshStandardMaterial) {
        sm.envMap = env;
        sm.envMapIntensity *= 0.8;
      }
    };
    game.carFactory = (car) => {
      const all = lib.loaded;
      if (!all.length) throw new Error('no bodies');
      const mine = car === game.player;
      const slug = mine && all.includes(game.playerCar) ? game.playerCar : all[0];
      const colour = mine ? paint : m.TEAM_PAINT[car.team];
      const v = lib.make(car, slug, colour, dress, !mine);
      if (!v) throw new Error('body incomplete: ' + slug);
      return v;
    };
    if (!stopped) game.rebuildVisuals();
  }, 'cars');
  parts.push(game.bundle.ready.catch(() => undefined));

  // Nothing is drawn until every part is in and its shaders are built (KICKOFF's loading cover: render/warm.ts).
  game.drawHeld = true;
  const ready = (async () => {
    await Promise.all(parts);
    if (stopped) return;
    try {
      const warm = await import('./render/warm');
      await warm.warmUp(game, { capture: game.bundle.quality !== 'low' });
    } catch (e) {
      console.warn('boostball: warm-up', e);
    }
    game.drawHeld = false;
  })();

  const loop = (t: number): void => {
    if (stopped) return;
    game.frame(t);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame((t) => {
    game.lastTime = t;
    raf = requestAnimationFrame(loop);
  });

  return {
    ready,
    game,
    touch: game.input.touch,
    freeplay() {
      hooks.setup = null;
      game.paused = false;
      game.start({ mode: 'freeplay', teamSize: 1, botSkill: 0.2, unlimitedBoost: false });
    },
    match(setup) {
      hooks.setup = setup;
      game.paused = false;
      game.match.length = setup.seconds;
      game.start({ mode: 'match', teamSize: setup.size, botSkill: setup.skill, unlimitedBoost: false });
      // start() made a new Match: set its length again and begin it afresh with that length
      game.match.length = setup.seconds;
      game.match.overtimeMax = setup.overtime;
      game.match.clock = setup.seconds;
    },
    pause(on) {
      game.paused = on;
      game.menuOpen = on;
    },
    setBoost(amount) {
      game.player.boost = Math.max(0, Math.min(K.BOOST_MAX, amount));
    },
    turbo(seconds) {
      hooks.turboLeft = seconds;
      game.player.unlimitedBoost = true;
      game.player.boost = K.BOOST_MAX;
    },
    setLooks(next) {
      game.playerCar = next.car;
      paint = next.paint;
      boostLook = next.boost;
      fx?.setPlayerBoost(boostLook);
      game.rebuildVisuals();
    },
    setVolume(on) {
      game.settings.audio.master = on ? 0.8 : 0;
    },
    dispose() {
      stopped = true;
      cancelAnimationFrame(raf);
      life.end();
      for (const s of game.systems) (s as { dispose?: () => void }).dispose?.();
      const r = game.bundle.renderer;
      r.dispose();
      r.forceContextLoss();
    },
  };
}
