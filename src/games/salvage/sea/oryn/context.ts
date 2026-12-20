import type { AudioEngineV2 } from "@babylonjs/core/AudioV2/abstractAudio/audioEngineV2";
import type { AbstractEngine } from "@babylonjs/core/Engines/abstractEngine";
import type { Scene } from "@babylonjs/core/scene";
import type { Assets } from "./assets";
import type { Input } from "./input";
import type { Look } from "./look";
import type { Tuning } from "./tuning";

export interface GameContext {
  engine: AbstractEngine;
  scene: Scene;
  canvas: HTMLCanvasElement;
  input: Input;
  look: Look;
  tuning: Tuning;
  assets: Assets;
  audio: AudioEngineV2;
  /** The layer for the HUD and screens, over the canvas. */
  ui: HTMLElement;
}

export interface Game {
  update(dt: number): void;
  dispose(): void;
}

export interface GameMeta {
  /** The page title. */
  title: string;
}
