export const STAMPS = ['collector', 'express', 'untouched'] as const;
export type Stamp = typeof STAMPS[number];
export type Mastery = Record<Stamp, boolean>;
export const STAMP_LABELS: Record<Stamp, string> = { collector: 'All three gems', express: 'Quick delivery', untouched: 'Not a scratch' };
export const emptyMastery = (): Mastery => ({ collector: false, express: false, untouched: false });

/** Stamps can be won on different goes; losing a life rules out the quick and careful ones for that go. */
export function evaluateMastery(run: { gems: readonly boolean[]; timeMs: number; deaths: number; damageTaken: number }, parSeconds: number): Mastery {
  return {
    collector: run.gems.length === 3 && run.gems.every(Boolean),
    express: run.deaths === 0 && run.timeMs > 0 && run.timeMs <= parSeconds * 1000,
    untouched: run.deaths === 0 && run.damageTaken === 0,
  };
}
