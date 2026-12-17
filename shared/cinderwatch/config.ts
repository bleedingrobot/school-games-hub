/**
 * Cinderwatch (docs/CINDERWATCH-PLAN.md; id cinderwatch): every tuning number in one place. The 3D battle itself is the
 * original Cinderwatch (src/games/cinderwatch/engine/, MIT, by kevintngo); these are the hub's rules around it: which lands
 * are open, the maths, the checks on a finished battle, and points.
 */

export interface Land {
  /** 1 to 20, the order they open in. */
  n: number;
  /** The engine's biome key (src/games/cinderwatch/engine/src/29-biome.js, lands 6 to 20 in 29z-lands.js). */
  key: string;
  /** The engine's difficulty level (more monster health, more gold): rises gently so the last land stays winnable. */
  level: number;
  name: string;
  /** The boss on wave 5 (the engine's boss for that biome, by the land's own name for it). */
  boss: string;
  /** One line for the map card. */
  blurb: string;
}

export const LANDS: readonly Land[] = [
  { n: 1, key: 'ashen', level: 0, name: 'Ashen Pass', boss: 'the Bone Giant', blurb: 'A dark mountain pass. Skeletons, rats and bats.' },
  { n: 2, key: 'frost', level: 1, name: 'Frostfall', boss: 'the Frost Jotun', blurb: 'Snow and ice. Wolves and stone golems.' },
  { n: 3, key: 'fen', level: 2, name: 'Mirefen', boss: 'the Brood Queen', blurb: 'A glowing bog. Toads, wisps and spiders.' },
  { n: 4, key: 'ember', level: 3, name: 'Emberscar', boss: 'the Magma Colossus', blurb: 'A river of lava. Gargoyles and powder sappers.' },
  { n: 5, key: 'dunes', level: 4, name: 'Duskmesa', boss: 'the Buried King', blurb: 'Desert dunes at dusk. Mummies and scarabs.' },
  // More lands (James, 18 Dec 2026 NZ: "15 more levels"). Engine looks in src/games/cinderwatch/engine/src/29z-lands.js.
  { n: 6, key: 'moss', level: 4, name: 'Mossvale', boss: 'the Moss Giant', blurb: 'A green mossy forest. Slimes, toads and spiders.' },
  { n: 7, key: 'amber', level: 5, name: 'Amberwood', boss: 'the Pumpkin Ogre', blurb: 'An autumn wood. Wolves, ghouls and bats.' },
  { n: 8, key: 'crystal', level: 5, name: 'Crystal Peaks', boss: 'the Crystal Colossus', blurb: 'Purple snow and crystals. Golems and gargoyles.' },
  { n: 9, key: 'glow', level: 6, name: 'Glowshroom Glade', boss: 'the Glow Queen', blurb: 'Glowing mushrooms at night. Spiders and wisps.' },
  { n: 10, key: 'canyon', level: 6, name: 'Redrock Canyon', boss: 'the Rock Jotun', blurb: 'Red cliffs. Wolves, scarabs and sappers.' },
  { n: 11, key: 'glacier', level: 7, name: 'Icefang Glacier', boss: 'the Ice Spider Queen', blurb: 'A blizzard on the ice. Snow wolves and slimes.' },
  { n: 12, key: 'rift', level: 7, name: 'Obsidian Rift', boss: 'the Shadow Colossus', blurb: 'Purple lava and black glass. Gargoyles and wraiths.' },
  { n: 13, key: 'downs', level: 8, name: 'Bramble Downs', boss: 'the Bramble Ogre', blurb: 'Sunny green hills. Toads, wolves and ghouls.' },
  { n: 14, key: 'moor', level: 8, name: 'Ghostlight Moor', boss: 'the Phantom Giant', blurb: 'A misty moor. Wraiths and necromancers.' },
  { n: 15, key: 'savanna', level: 9, name: 'Golden Savanna', boss: 'the Sun King', blurb: 'Tall golden grass. Wolves and mummies.' },
  { n: 16, key: 'blossom', level: 9, name: 'Blossom Vale', boss: 'the Petal Queen', blurb: 'Pink blossom trees. Slimes, toads and spiders.' },
  { n: 17, key: 'storm', level: 10, name: 'Stormcrag', boss: 'the Storm Jotun', blurb: 'Thunder and rain on the crags. Gargoyles and golems.' },
  { n: 18, key: 'gloop', level: 10, name: 'Gloopmire', boss: 'the Gloop Ogre', blurb: 'A bubbling green bog. Lots of slimes.' },
  { n: 19, key: 'star', level: 11, name: 'Starfall Plain', boss: 'the Star Golem', blurb: 'Shooting stars at night. Wisps, wraiths and golems.' },
  { n: 20, key: 'crown', level: 12, name: 'Embercrown', boss: 'the Ember King', blurb: 'The last land: a volcano crown. Everything comes.' },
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
