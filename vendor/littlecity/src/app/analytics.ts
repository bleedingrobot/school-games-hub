// @ts-nocheck: vendored Little City code (MIT, see vendor/littlecity/LICENSE); checked by its own project, not the hub.
// School Games Hub: Little City's analytics, switched off. Pupils' play is never sent to an outside service (the original
// sent events to PostHog). Every function keeps its name and does nothing, so the rest of the game is unchanged.
import type { ShapePlan } from '../resolve/plan';

type Props = Record<string, unknown>;
export function track(_event: string, _props?: Props): void {}
export function tally(_name: string, _n = 1): void {}
export function watchGrowth(_isGrowing: () => boolean): void {}
export function slowDevice(): void {}
export function chip(gpu: string): string {
  return gpu;
}
export function frameDrawn(_gap: number, _quality: number): void {}
export function builtByHand(_item: string): void {}
export function refused(_reason: string, _item: string): void {}
export function startAnalytics(_opts: { scenario: boolean; gpu?: string }): void {}
export function scrub<T>(r: T): T {
  return r;
}
export function townShown(_shape: ShapePlan, _edited: boolean): void {}
