import { Engine } from "@babylonjs/core/Engines/engine";

/** WebGL2 only (the original also had WebGPU): one renderer to look after, and it runs on every school device. */
export function createEngine(canvas: HTMLCanvasElement): Engine {
  return new Engine(canvas, true, { antialias: true, stencil: true, powerPreference: "high-performance" }, false);
}
