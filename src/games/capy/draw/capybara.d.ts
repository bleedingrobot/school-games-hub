import type { Colour, Hat, Kind } from '../../../../shared/capy/config';

export interface Pose {
  time?: number;
  facing?: number;
  aim?: number;
  move?: number;
  walkCycle?: number;
  swing?: { phase: 'windup' | 'active' | 'recover'; t: number; angle: number } | null;
  hit?: number;
  hitAngle?: number;
  flash?: number;
  defeat?: number;
  roll?: { t: number; angle: number } | null;
  water?: number;
  charge?: number;
  hat?: Hat;
  colour?: Colour;
  /** Oranges on its head. */
  oranges?: number;
}
export function drawFighter(ctx: CanvasRenderingContext2D, kind: Kind, pose: Pose, opts?: { shadow?: boolean }): void;
export function drawFighterShadow(ctx: CanvasRenderingContext2D, pose: Pose): void;
