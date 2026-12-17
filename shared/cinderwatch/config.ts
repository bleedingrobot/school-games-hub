/**
 * Cinderwatch (docs/CINDERWATCH-PLAN.md; id cinderwatch): every tuning number in one place. The 3D battle itself is the
 * original Cinderwatch (src/games/cinderwatch/engine/, MIT, by kevintngo); these are the hub's rules around it: which lands
 * are open, the maths, the checks on a finished battle, and points.
 */

export interface Land {
  /** 1 to 5, the order they open in. */
  n: number;
  /** The engine's biome key (src/games/cinderwatch/engine/src/29-biome.js). */
  key: 'ashen' | 'frost' | 'fen' | 'ember' | 'dunes';
  name: string;
  /** The boss on wave 5 (the engine's first boss of that biome). */
  boss: string;
  /** One line for the map card. */
  blurb: string;
}

export const LANDS: readonly Land[] = [
  { n: 1, key: 'ashen', name: 'Ashen Pass', boss: 'the Bone Giant', blurb: 'A dark mountain pass. Skeletons, rats and bats.' },
  { n: 2, key: 'frost', name: 'Frostfall', boss: 'the Frost Jotun', blurb: 'Snow and ice. Wolves and stone golems.' },
  { n: 3, key: 'fen', name: 'Mirefen', boss: 'the Brood Queen', blurb: 'A glowing bog. Toads, wisps and spiders.' },
  { n: 4, key: 'ember', name: 'Emberscar', boss: 'the Magma Colossus', blurb: 'A river of lava. Gargoyles and powder sappers.' },
  { n: 5, key: 'dunes', name: 'Duskmesa', boss: 'the Buried King', blurb: 'Desert dunes at dusk. Mummies and scarabs.' },
];

export const landByN = (n: unknown): Land | undefined => LANDS.find((l) => l.n === n);

/** Waves in a battle; the last one has the land's boss. */
export const WAVES_PER_BATTLE = 5;
/** The beacon's flames at the start of a battle (the engine's G.maxLives). */
export const MAX_FLAMES = 20;

/** Questions kept with a battle: one is used for each build or upgrade, right or wrong. Builds after the last are free. */
export const QUESTIONS_PER_BATTLE = 60;
/** A won battle needs at least this many right answers (no towers, no win). */
export const MIN_RIGHT_TO_WIN = 2;
/** A battle can't be finished faster than this many real seconds per wave survived (the fastest game speed is 2x). */
export const MIN_SECONDS_PER_WAVE = 8;
/** The most monsters a battle can claim to have beaten (the engine's busiest battles are well under this). */
export const MAX_SLAIN = 600;

/** Points, inside the hub's 40-a-day cap. */
export const POINTS = {
  /** For each wave survived (0 to 5). */
  wave: 1,
  /** For beating the boss (winning the battle). */
  win: 3,
  /** The first time a land is won. */
  firstWin: 5,
} as const;
/** Only the first battles finished each NZ day earn points. */
export const POINT_BATTLES_A_DAY = 8;
