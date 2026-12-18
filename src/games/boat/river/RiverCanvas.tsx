/**
 * The river on screen: the two canvases (the water shader underneath, the boat, lanterns and rain on top) and the typed
 * face of river.ts. The game screen (../BoatGame.tsx) owns everything around it and steers it through `RiverControl`.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { createRiver } from './river';
import type { Look } from './stash';

export type RiverState = 'title' | 'play' | 'sink' | 'down' | 'lock' | 'over';

export interface RiverHud {
  state: RiverState;
  score: number;
  lanterns: number;
  /** Hits taken: three sinks the boat. */
  soak: number;
}

export interface SailEnd {
  score: number;
  lanterns: number;
  seconds: number;
}

export interface RiverControl {
  start(): void;
  bail(): void;
  endSail(): void;
  openLock(right: boolean): void;
  toTitle(): void;
}

interface River extends RiverControl {
  setSound(on: boolean): void;
  setPaused(paused: boolean): void;
  setLook(look: Look | null): void;
  destroy(): void;
}

export interface RiverCanvasProps {
  look: Look | null;
  paused: boolean;
  sound: boolean;
  onHud(hud: RiverHud): void;
  /** Soaked through and sunk: bail out or end the sail. */
  onSunk(): void;
  /** Stopped at a lock gate. */
  onLock(): void;
  onOver(end: SailEnd): void;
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
    }) as River;
    river.current = r;
    r.setSound(props.current.sound);
    r.setLook(props.current.look);
    r.setPaused(props.current.paused);
    return () => {
      r.destroy();
      river.current = null;
    };
  }, []);

  useEffect(() => river.current?.setSound(p.sound), [p.sound]);
  useEffect(() => river.current?.setLook(p.look), [p.look]);
  useEffect(() => river.current?.setPaused(p.paused), [p.paused]);

  useImperativeHandle(ref, () => ({
    start: () => river.current?.start(),
    bail: () => river.current?.bail(),
    endSail: () => river.current?.endSail(),
    openLock: (right) => river.current?.openLock(right),
    toTitle: () => river.current?.toTitle(),
  }), []);

  return (
    <>
      <canvas ref={water} className="pb-canvas" aria-hidden="true" />
      <canvas ref={top} className="pb-canvas pb-canvas--top" aria-label="The rainy street river. Drag, move the mouse or use the arrow keys to steer the boat." />
    </>
  );
});
