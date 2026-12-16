/**
 * The end of the Alien Invasion (B.6, docs/plans/trader-frontier/PLAN.md): the Hive homeworld beyond The Far Gate,
 * shielded until all three pieces of alien tech are built; the Hive Queen's four-phase fight; then Peace or Victory.
 */

/** The Far Gate's index in RIFT_PLANETS, where the homeworld lies. */
export const HOMEWORLD_GATE = 7;

/** The Queen's four phases: right answers needed in each, and the hull a wrong answer costs. */
export const QUEEN_PHASES = [
  { name: 'Shield shell', emoji: '🛡️', hits: 5, hit: 4, say: 'A shell of purple light wraps the Queen. Crack it!' },
  { name: 'Drone swarm', emoji: '👾', hits: 6, hit: 5, say: 'The Queen calls her whole swarm. Zap every drone!' },
  { name: 'Tractor beam', emoji: '🧲', hits: 4, hit: 6, say: 'Her tractor beam is pulling your ship in. Fire the thrusters!' },
  { name: 'Final rage', emoji: '🔥', hits: 6, hit: 8, say: 'The Queen is furious and glowing red. One last push!' },
] as const;
/** After this many answers the Queen pulls back to rest (a gentle loss: nothing is lost, try again another day). */
export const QUEEN_TRIES = 40;
export const QUEEN_REWARD = 10000;

export type Ending = 'peace' | 'victory';
export const ENDINGS: Record<Ending, { name: string; emoji: string; what: string }> = {
  peace: { name: 'Peace', emoji: '🕊️', what: 'The Hive becomes a trading people. Alien shops open on every planet, and the Rift stays open.' },
  victory: { name: 'Victory', emoji: '🏆', what: 'The Rift closes for good and the galaxy holds a victory parade in your honour.' },
};

/** The captain title earned by beating the Queen. */
export const DEFENDER_TITLE = 'Galaxy Defender';

/** What a galaxy planet charges for an alien good once the Hive trades in peace (B.6). */
export const peacePrice = (buy: number): number => Math.round(buy * 1.5);
