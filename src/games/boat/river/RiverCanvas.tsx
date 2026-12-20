/**
 * The river on screen: the two canvases (the water shader underneath, the boat, lanterns and rain on top) and the typed
 * face of river.ts. The game screen (../BoatGame.tsx) owns everything around it and steers it through `RiverControl`.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { createRiver } from './river';
import type { Level } from './levels';
import type { Flag, Look, Wake } from './stash';

export type RiverState = 'title' | 'play' | 'sink' | 'down' | 'lock' | 'home' | 'over';

export interface RiverHud {
  state: RiverState;
  score: number;
  lanterns: number;
  /** Hits taken: three sinks the boat. */
  soak: number;
  /** How far along the voyage, 0 to 100 (-1 in a Storm run). */
  far: number;
}

export interface SailEnd {
  score: number;
  lanterns: number;
  seconds: number;
}

/** Into a voyage's harbour. */
export interface HomeEnd extends SailEnd {
  /** Lanterns caught on the water (not from lock gates) and how many there were. */
  caught: number;
  spawned: number;
  bumps: number;
}

export interface RiverControl {
  /** A voyage, or the endless Storm run with none. */
  start(level?: Level | null): void;
  bail(): void;
  endSail(): void;
  openLock(right: boolean): void;
  toTitle(): void;
  /** 'title', 'play', 'lock', 'sink', 'over' and so on. */
  state(): string;
}

interface River extends RiverControl {
  setSound(on: boolean): void;
  setPaused(paused: boolean): void;
  setLook(look: Look | null): void;
  setFlag(flag: Flag | null): void;
  setWake(wake: Wake | null): void;
  destroy(): void;
}

export interface RiverCanvasProps {
  look: Look | null;
  flag: Flag | null;
  wake: Wake | null;
  paused: boolean;
  sound: boolean;
  onHud(hud: RiverHud): void;
  /** Soaked through and sunk: bail out or end the sail. */
  onSunk(): void;
  /** Stopped at a lock gate. */
  onLock(): void;
  onOver(end: SailEnd): void;
  /** Reached a voyage's harbour. */
  onHome(end: HomeEnd): void;
}

export const RiverCanvas = forwardRef<RiverControl, RiverCanvasProps>(function RiverCanvas(p, ref) {
  const water = useRef<HTMLCanvasElement>(null);
  const top = useRef<HTMLCanvasElement>(null);
  const river = useRef<River | null>(null);
  const props = useRef(p);
  props.current = p;

  useEffect(() => {
    if (!water.current || !top.current) return;
    const r = createRiver(water.current, top.current, {
      onHud: (h: RiverHud) => props.current.onHud(h),
      onSunk: () => props.current.onSunk(),
      onLock: () => props.current.onLock(),
      onOver: (e: SailEnd) => props.current.onOver(e),
      onHome: (e: HomeEnd) => props.current.onHome(e),
    }) as River;
    river.current = r;
    r.setSound(props.current.sound);
    r.setLook(props.current.look);
    r.setFlag(props.current.flag);
    r.setWake(props.current.wake);
    r.setPaused(props.current.paused);
    return () => {
      r.destroy();
      river.current = null;
    };
  }, []);

  useEffect(() => river.current?.setSound(p.sound), [p.sound]);
  useEffect(() => river.current?.setLook(p.look), [p.look]);
  useEffect(() => river.current?.setFlag(p.flag), [p.flag]);
  useEffect(() => river.current?.setWake(p.wake), [p.wake]);
  useEffect(() => river.current?.setPaused(p.paused), [p.paused]);

  useImperativeHandle(ref, () => ({
    start: (level) => river.current?.start(level ?? null),
    bail: () => river.current?.bail(),
    endSail: () => river.current?.endSail(),
    openLock: (right) => river.current?.openLock(right),
    state: () => river.current?.state() ?? 'title',
    toTitle: () => river.current?.toTitle(),
  }), []);

  return (
    <>
      <canvas ref={water} className="pb-canvas" aria-hidden="true" />
      <canvas ref={top} className="pb-canvas pb-canvas--top" aria-label="The rainy street river. Drag, move the mouse or use the arrow keys to steer the boat." />
    </>
  );
});
