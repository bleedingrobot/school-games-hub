/**
 * Tiny Town's town: Little City's engine (vendor/littlecity, MIT, by Derek Yao and contributors) started inside the hub.
 * A cut-down copy of Little City's own src/app/main.ts: the same view, life, interface, mischief, music and frame loop, but
 *  - no share links, scenarios, Global Village, My towns, file opening or analytics;
 *  - the town comes from the school's server and goes back to it (`onChange` with the town's code), never localStorage;
 *  - every edit is first asked of `guard` (Tiny Town's bricks: shared/tinytown/bricks.ts);
 *  - everything it starts is stopped again by `dispose()` (the hub is one page; leaving the game must leave nothing running).
 * Loaded only when Tiny Town opens (a lazy import), so the rest of the hub never downloads the engine.
 */
import type { Edit, EditResult, World } from '../../../../vendor/littlecity/src/core/world';
import { hash } from '../../../../vendor/littlecity/src/core/rand';
import type { LifeRuntime } from '../../../../vendor/littlecity/src/life/api';
import { createLife } from '../../../../vendor/littlecity/src/life/runtime';
import { mischiefGap, mischiefOf } from '../../../../vendor/littlecity/src/life/mischief/director';
import { createSignals, type TownSignals } from '../../../../vendor/littlecity/src/life/signals';
import { createTownView, type CameraPose } from '../../../../vendor/littlecity/src/render/index';
import { columnTops, fitTops } from '../../../../vendor/littlecity/src/render/camera';
import { createGovernor, deviceLevel, startLevel } from '../../../../vendor/littlecity/src/render/quality';
import type { ShapePlan } from '../../../../vendor/littlecity/src/resolve/plan';
import { findIsland, runSearch, type IslandKind } from '../../../../vendor/littlecity/src/terrain/kinds';
import { generateTerrain, initialWorld, NEW_ISLAND_GEN, terrainOf, type TerrainGen } from '../../../../vendor/littlecity/src/terrain/terrain';
import { dressDue } from '../../../../vendor/littlecity/src/ui/growth';
import { createInterface, type Interface } from '../../../../vendor/littlecity/src/ui/interface';
import { decodeTown, encodeTown, isTall } from '../../../../vendor/littlecity/src/world/save';
import { setLifeLow } from '../../../../vendor/littlecity/src/life/quality';
import { createGame, type GameStart } from '../../../../vendor/littlecity/src/app/game';
import { createMusic } from '../../../../vendor/littlecity/src/app/music';
import { createPace } from '../../../../vendor/littlecity/src/app/pace';
import { sceneNote, type SceneNote } from '../../../../vendor/littlecity/src/app/scene-note';
import { createStatsStrip } from '../../../../vendor/littlecity/src/ui/stats/strip';
import { createStatsWatch } from '../../../../vendor/littlecity/src/ui/stats/watch';
import { setFestivalStyle, festivalStyleFor } from '../../../../vendor/littlecity/src/style/festival-style';
import { isPhone } from '../../../../vendor/littlecity/src/ui/dom';
import '../../../../vendor/littlecity/src/ui/ui.css';

export interface CityOptions {
  /** Where the canvas and Little City's buttons go (a full-window box). */
  host: HTMLElement;
  /** The pupil's saved town (Little City's town code), or null for a fresh island. */
  code: string | null;
  /** The kind of island a fresh one is (shared/tinytown/maps.ts); null or left out for any. */
  kind?: IslandKind | null;
  /** Asked before every edit with the world it would make (bricks). */
  guard(next: World, now: World): EditResult;
  /** The town changed: its code and the world (to count bricks), a moment after the last change. */
  onChange(code: string, world: World): void;
  /** The town is drawn and ready to play. */
  onReady?(): void;
}

export interface City {
  /** The town on screen now. */
  readonly world: World;
  /** Saves now (leaving): calls onChange at once if a change is waiting. */
  flush(): void;
  /** Throws this map's town away for a fresh island of the same kind, and saves it at once (every brick comes back). */
  startOver(): void;
  /** Turns the view an eighth of the way round: the island goes clockwise (1) or anticlockwise (-1). */
  turn(way: 1 | -1): void;
  /** Turns Little City's own sound and music up or down with the hub's sound switch. */
  dispose(): void;
}

const newSeed = (): number => hash(Date.now() | 0, 'island', Math.floor(Math.random() * 0x7fffffff)) | 0;
function freshIsland(seed: number, gen: TerrainGen = NEW_ISLAND_GEN): GameStart {
  const terrain = generateTerrain(seed, gen);
  return { terrain, world: initialWorld(seed, terrain, gen) };
}
const townOf = (world: World): GameStart => ({ world, terrain: terrainOf(world) });

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** How long after the last change the town is sent to be saved. */
const SAVE_AFTER_MS = 2500;

export function startCity(opts: CityOptions): City {
  setFestivalStyle(festivalStyleFor('en'));
  const read = opts.code ? decodeTown(opts.code) : null;
  const freshSeed = (): number => (opts.kind ? runSearch(findIsland(opts.kind, newSeed())).seed : newSeed());
  let start: GameStart = read?.ok ? townOf(read.world) : freshIsland(freshSeed(), NEW_ISLAND_GEN);
  let disposed = false;

  const canvas = document.createElement('canvas');
  canvas.className = 'tt-canvas';
  canvas.setAttribute('aria-label', 'Your Tiny Town, drawn in ink and pencil');
  opts.host.append(canvas);

  const view = createTownView(canvas, { ink: 'auto' });
  let signals: TownSignals = createSignals(start.world.seed);
  let life: LifeRuntime = createLife(view.stage, signals);
  let ui: Interface | null = null;
  let note: SceneNote | null = null;
  const statsWatch = createStatsWatch({ shape: () => game.shape });
  let statsStrip: ReturnType<typeof createStatsStrip> | null = null;
  const STATS_KEY = 'little-city.stats';
  let statsOn = (storage()?.getItem(STATS_KEY) ?? (isPhone() ? 'off' : 'on')) === 'on';

  // Saving: a moment after the last change, the code goes to the hub (which sends it to the server).
  let saveTimer: ReturnType<typeof setTimeout> | null = null;
  let savedCode = opts.code ?? '';
  const save = (): void => {
    if (saveTimer !== null) clearTimeout(saveTimer);
    saveTimer = null;
    if (disposed && !game) return;
    let code = '';
    try {
      code = encodeTown(game.world);
    } catch {
      return;
    }
    if (code === savedCode) return;
    savedCode = code;
    opts.onChange(code, game.world);
  };
  const schedule = (): void => {
    if (saveTimer !== null) clearTimeout(saveTimer);
    saveTimer = setTimeout(save, SAVE_AFTER_MS);
  };

  let busyFrames = 0;
  let lastDressed = -Infinity;
  let dressCost = 0;
  let fromMischief = false;
  let ghostQueued = false;
  let readyDue = true;
  const BUSY_FRAMES = 3;
  let townWork = 0;
  let spreadWork = 0;
  const pace = createPace();
  const withGuard = (s: GameStart): GameStart => ({ ...s, guard: (next: World) => opts.guard(next, game ? game.world : s.world) });

  // eslint-disable-next-line prefer-const
  let game = createGame(withGuard(start), {
    show(shape: ShapePlan, landed: Edit | null, more?: readonly Edit[]) {
      const t = performance.now();
      busyFrames = BUSY_FRAMES;
      pace.shown();
      view.setTown(shape, null, { spread: fromMischief || (landed !== null ? 'waiting' : false) });
      life.sync({ shape, dressing: null });
      for (const e of landed ? [landed, ...(more ?? [])] : []) {
        if (e.type === 'placeBlock') signals.emit('blockLanded', e.cell);
        if (e.type === 'eraseBlock') signals.emit('blockRemoved', e.cell);
      }
      townWork += performance.now() - t;
    },
    changed() {
      ui?.sync();
      schedule();
    },
  });

  const music = createMusic();
  const mischief = mischiefOf(view.stage);
  let mischiefCost = 0;
  const spreading = (run: () => void): void => {
    fromMischief = true;
    const t = performance.now();
    try {
      run();
    } finally {
      fromMischief = false;
      mischiefCost = mischiefCost * 0.7 + (performance.now() - t) * 0.3;
      mischief.editGap = mischiefGap(mischiefCost);
    }
  };
  mischief.connect({
    begin: () => game.begin(),
    apply: (edits) => spreading(() => game.editAll(edits)),
    end: () => game.end(),
    abort: () => void game.abort(),
    edit: (edits) => spreading(() => game.editAll(edits)),
    amend: (edits) => spreading(() => game.amend(edits)),
  });

  function open(next: GameStart): void {
    const holding = signals.holding;
    mischief.detach();
    const { seasonHolding, weatherHolding } = signals;
    life.dispose();
    lastDressed = -Infinity;
    pace.reset();
    signals = createSignals(next.world.seed);
    signals.hold(holding);
    if (seasonHolding !== 'run') signals.holdSeason(seasonHolding);
    if (weatherHolding !== 'auto') signals.holdWeather(weatherHolding);
    life = createLife(view.stage, signals);
    start = next;
    game.restart(withGuard(next));
  }

  const size = () => ({ w: opts.host.clientWidth || window.innerWidth, h: opts.host.clientHeight || window.innerHeight });
  function resize(): void {
    const { w, h } = size();
    view.resize(w, h);
  }
  window.addEventListener('resize', resize);
  resize();
  const opening = view.getCamera();
  function homeCamera(): CameraPose {
    const c = opening;
    const { w, h } = size();
    const home = w < h ? { ...c, zoom: Math.max(0.7, c.zoom * Math.min(1, (w / h) * 1.05)) } : c;
    return isTall(game.world) ? fitTops(home, columnTops(game.world.blocks.keys()), w, h) : home;
  }
  view.setCamera(homeCamera());

  const render = (): void => view.render(signals);

  ui = createInterface({
    view,
    game,
    parent: opts.host,
    stats: {
      get on() {
        return statsOn;
      },
      set(on) {
        statsOn = on;
        statsStrip?.hide(!on);
        try {
          storage()?.setItem(STATS_KEY, on ? 'on' : 'off');
        } catch {
          // not remembered
        }
      },
    },
    time: {
      get holding() {
        return signals.holding;
      },
      hold: (mode) => signals.hold(mode),
      get phase() {
        return signals.time.phase;
      },
      glide: (mode) => signals.glideTime(mode),
      scrub: (phase) => signals.scrubTime(phase),
    },
    seasons: {
      get seasonHolding() {
        return signals.seasonHolding;
      },
      holdSeason: (mode) => signals.holdSeason(mode),
      get year() {
        return signals.season.year;
      },
      glideSeason: (mode) => signals.glideSeason(mode),
      scrubYear: (year) => signals.scrubYear(year),
      get weatherHolding() {
        return signals.weatherHolding;
      },
      holdWeather: (mode) => signals.holdWeather(mode),
    },
    renderNow: render,
    homeCamera,
    newIsland(seed) {
      open(seed === undefined ? freshIsland(newSeed()) : freshIsland(seed, NEW_ISLAND_GEN));
      schedule();
    },
    openTown(world) {
      open(townOf(world));
      schedule();
    },
  });

  const onHidden = (): void => {
    if (document.visibilityState === 'hidden') save();
  };
  document.addEventListener('visibilitychange', onHidden);
  window.addEventListener('pagehide', save);

  // How sharp: as Little City's main.ts (src/render/quality.ts), remembered per screen.
  const levelCount = view.quality?.().levels.length ?? 1;
  const QUALITY_KEY = 'lc:quality.2';
  const qualities = view.quality?.().levels ?? [];
  const qualityScreen = `${levelCount}@${window.devicePixelRatio}`;
  const remembered = (): number => {
    const [screen, level] = (storage()?.getItem(QUALITY_KEY) ?? '').split(':');
    return screen === qualityScreen ? Number(level) | 0 : 0;
  };
  const gpu = view.gpu?.() ?? '';
  const governed = levelCount > 1;
  const firstLevel = governed
    ? Math.max(startLevel(qualities, size().w, size().h), deviceLevel(qualities, { gpu, memory: (navigator as { deviceMemory?: number }).deviceMemory }), remembered())
    : 0;
  if (firstLevel > 0) view.setQuality?.(firstLevel);
  setLifeLow(qualities[firstLevel]?.rough === true);
  const governor = governed ? createGovernor(levelCount, firstLevel, (i) => qualities[i]?.rough === true) : null;
  let lastPose = '';

  let last = performance.now();
  let raf = 0;
  function frame(now: number): void {
    if (disposed) return;
    const real = Math.min(0.1, Math.max(0, (now - last) / 1000));
    if (governor) {
      const c = view.getCamera();
      const pose = `${c.yaw}|${c.pitch}|${c.zoom}|${c.target.join(',')}`;
      const moving = pose !== lastPose || (ui?.fly.active ?? false);
      lastPose = pose;
      const next = governor.frame(now - last - spreadWork, moving, busyFrames > 0, townWork);
      if (next !== null) {
        view.setQuality?.(next);
        setLifeLow(qualities[next]?.rough === true);
        try {
          storage()?.setItem(QUALITY_KEY, `${qualityScreen}:${next}`);
        } catch {
          // finds its level again next time
        }
      }
    }
    townWork = 0;
    if (busyFrames > 0) busyFrames--;
    const dt = signals.advance((now - last) / 1000);
    last = now;
    const dressFrom = performance.now();
    const ready = pace.due(dressFrom) && dressDue(now, lastDressed, (ui?.growth.active ?? false) || mischief.busy, dressCost) ? game.poll() : null;
    if (ready) {
      lastDressed = now;
      busyFrames = BUSY_FRAMES;
      view.setDressing(ready.dressing);
      life.sync(ready);
      view.drawSeen?.();
      ui?.dressed(ready.dressing, ready.shape);
      const t = performance.now();
      pace.done(t, t - dressFrom);
      dressCost = t - dressFrom;
      townWork += t - dressFrom;
      if (!ghostQueued) {
        ghostQueued = true;
        setTimeout(() => !disposed && view.prepareGhost?.(), 1500);
      }
    }
    ui?.fly.frame(real);
    const eye = view.getEyeCamera();
    const cam = view.getCamera();
    mischief.camera = eye ? { yaw: eye.yaw, pitch: -eye.pitch } : { yaw: cam.yaw, pitch: cam.pitch };
    mischief.holdEdits = ready !== null;
    life.update(dt);
    mischief.flush();
    mischief.holdEdits = false;
    ui?.beforeRender();
    render();
    spreadWork = view.spreadMs?.() ?? 0;
    if (ready && readyDue && view.started?.() !== false) {
      readyDue = false;
      opts.onReady?.();
    }
    ui?.frame();
    if (ui) (note ??= sceneNote(ui)).update(view.stage);
    if (ui && statsOn) {
      const v = statsWatch.update(performance.now());
      if (v) (statsStrip ??= createStatsStrip(ui.el)).show(v);
    }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  return {
    get world() {
      return game.world;
    },
    flush: save,
    startOver() {
      if (disposed) return;
      open(freshIsland(freshSeed(), NEW_ISLAND_GEN));
      save();
    },
    turn(way) {
      ui?.turnView(way * 45);
    },
    dispose() {
      if (disposed) return;
      save();
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pagehide', save);
      document.removeEventListener('visibilitychange', onHidden);
      ui?.growth.stop();
      mischief.detach();
      ui?.dispose();
      ui = null;
      life.dispose();
      music.dispose();
      view.dispose();
      canvas.remove();
    },
  };
}
