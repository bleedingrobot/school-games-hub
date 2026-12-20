/**
 * Starts the sea of Deep Salvage on a canvas (the original's main.ts, by Brombach Technologies, MIT): engine (WebGPU,
 * else WebGL2), scene, input, look, sound on the hub's shared player, the game, and the render loop. `stop()` takes it
 * all away again when the pupil leaves the game.
 */
import "./oryn/page.css";
import { Scene } from "@babylonjs/core/scene";
import type { AbstractEngine } from "@babylonjs/core/Engines/abstractEngine";
import { createGame } from "./game/game";
import type { SeaHooks } from "./game/hooks";
import { assets } from "./oryn/assets";
import { createAudio } from "./oryn/audio";
import { createEngine } from "./oryn/engine";
import { Input } from "./oryn/input";
import { life, listen } from "./oryn/life";
import { Look } from "./oryn/look";
import { onSettings } from "./oryn/settings";
import { tuning } from "./oryn/tuning";

const MAX_STEP = 0.1;

export interface Sea {
  stop(): void;
  setVolume(v: number): void;
}

// One sea at a time: a second start (React's strict mode runs effects twice) waits until the first has finished starting.
let queue: Promise<unknown> = Promise.resolve();

/** Starts the sea in `box` (a fresh canvas each time) with `ui` over it. `cancelled` says the pupil left while it loaded. */
export function startSea(box: HTMLElement, ui: HTMLElement, hooks: SeaHooks, cancelled: () => boolean): Promise<Sea> {
  const run = queue.then(() => begin(box, ui, hooks, cancelled));
  queue = run.catch(() => undefined);
  return run;
}

async function begin(box: HTMLElement, ui: HTMLElement, hooks: SeaHooks, cancelled: () => boolean): Promise<Sea> {
  const own = life.renew();
  const canvasIn = document.createElement("canvas");
  canvasIn.className = "sv-sea__canvas";
  canvasIn.tabIndex = 0;
  canvasIn.setAttribute("aria-label", "Deep Salvage: steer the submarine");
  box.prepend(canvasIn);
  let engine: AbstractEngine | null = null;
  let canvasNow: HTMLCanvasElement = canvasIn;
  let stopped = false;
  const offs: (() => void)[] = [];
  const sea: Sea = {
    stop() {
      if (stopped) return;
      stopped = true;
      for (const off of offs) off();
      own.abort();
      engine?.stopRenderLoop();
      engine?.dispose();
      ui.replaceChildren();
      canvasNow.remove();
    },
    setVolume() {},
  };
  try {
    const started = await createEngine(canvasIn);
    engine = started.engine;
    const { canvas } = started;
    canvasNow = canvas;
    if (cancelled()) return (sea.stop(), sea);
    const scene = new Scene(engine);
    const input = new Input(canvas, ui);
    const look = new Look(scene);
    const sound = await createAudio();
    sea.setVolume = sound.setVolume;
    sound.setVolume(hooks.soundOn ? 1 : 0);
    offs.push(() => sound.audio.volume = 0);
    const off = onSettings(({ quality }) => look.setQuality(quality));
    offs.push(() => void off());
    const game = await createGame({ engine, scene, canvas, input, look, tuning, assets, audio: sound.audio, ui }, hooks);
    offs.push(() => game.dispose());
    if (cancelled()) return (sea.stop(), sea);
    await scene.whenReadyAsync();
    if (cancelled()) return (sea.stop(), sea);
    const running = engine;
    running.runRenderLoop(() => {
      const dt = Math.min(running.getDeltaTime() / 1000, MAX_STEP);
      input.update(dt);
      game.update(dt);
      scene.render();
    });
    listen(window, "resize", () => running.resize());
    input.touch.setEnabled(true);
    return sea;
  } catch (error) {
    sea.stop();
    throw error;
  }
}
