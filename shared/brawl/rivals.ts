/**
 * The 12 rival robots (docs/BRAWL-PLAN.md section 2): 3 leagues of 4, a champion at the end of each. Each rival has its own
 * stats (power, damage, speed), its computer-player style (cpu.ts reads these numbers) and its look (the screens draw the
 * stand-in robot from `look`).
 *
 * Rivals 1 to 3 are for 8-year-olds: slow to react, barely block, soft hits.
 *
 * Champion mode (docs/plans/brawl-champion/PLAN.md): once Mega Bolt is beaten each rival has a Champion rematch, the same robot
 * with a gold trim that hits 1.3× harder, thinks faster, blocks more and always has a Super (`championOf`).
 *
 * Exports (keep stable): CpuStyle, RivalLook, RivalDef, RIVALS, LEAGUES, rivalByN(n), rivalById(id), CHAMPION, championOf(def),
 * fightRival(n, champion).
 */

/** How the computer player fights (all chances are per decision, 0 to 1). */
export interface CpuStyle {
  /** Steps between decisions (a slower thinker reacts later). */
  react: number;
  /** Chance to block an attack it sees coming (or a Spark Ball). */
  block: number;
  /** Chance to punish a whiffed move in its recovery. */
  punish: number;
  /** Chance to hit a jumping robot (with a Rocket Uppercut if it has one). */
  antiAir: number;
  /** Mid range: chance to walk in (else it backs off). */
  approach: number;
  /** Chance to jump in. */
  jump: number;
  /** Far away: chance to throw a Spark Ball. */
  fireball: number;
  /** Close: the attack mix, weights for [punch, kick, low kick, special (Spin Kick / Uppercut if owned), block, step back]. */
  mix: readonly [number, number, number, number, number, number];
  /** Steps between close attacks: `gap` plus up to `gapRand` more. */
  gap: number;
  gapRand: number;
}

export interface RivalLook {
  /** Body colour, trim colour. */
  colour: string;
  trim: string;
  /** The body shape the screens draw. */
  shape: 'box' | 'round' | 'tall' | 'wide' | 'spiky';
  /** A size for the drawing (1 = the pupil's robot). */
  size: number;
}

export interface RivalDef {
  /** 1 to 12, and the same as text ("1".."12") for progress keys. */
  n: number;
  id: string;
  name: string;
  league: 1 | 2 | 3;
  champion: boolean;
  /** Their style in a pupil's words (the ladder card) and their versus-screen line. */
  style: string;
  line: string;
  hp: number;
  /** × damage dealt, × walk and jump speed. */
  damage: number;
  speed: number;
  specials: { uppercut: boolean; spin: boolean };
  /** Does a Super when its bar is full (no question), at most `superPerFight` times a fight. */
  usesSuper: boolean;
  superPerFight: number;
  cpu: CpuStyle;
  look: RivalLook;
}

export const LEAGUES: ReadonlyArray<{ n: 1 | 2 | 3; name: string }> = [
  { n: 1, name: 'Rookie Yard' },
  { n: 2, name: 'Neon City' },
  { n: 3, name: 'Sky Tower' },
];

const cpu = (c: Partial<CpuStyle>): CpuStyle => ({
  react: 14, block: 0.1, punish: 0.1, antiAir: 0.1, approach: 0.7, jump: 0.01, fireball: 0, mix: [3, 2, 1, 0, 1, 1], gap: 30, gapRand: 30, ...c,
});

const NONE = { uppercut: false, spin: false };

export const RIVALS: readonly RivalDef[] = [
  {
    n: 1, id: '1', name: 'Rusty', league: 1, champion: false, style: 'Slow, barely blocks', line: 'Creak... clank... ready when you are!',
    hp: 80, damage: 0.5, speed: 0.6, specials: NONE, usesSuper: false, superPerFight: 0,
    cpu: cpu({ react: 26, block: 0.03, punish: 0, antiAir: 0, approach: 0.55, jump: 0, mix: [3, 1, 0, 0, 1, 2], gap: 60, gapRand: 50 }),
    look: { colour: '#b5651d', trim: '#6b3a12', shape: 'box', size: 0.95 },
  },
  {
    n: 2, id: '2', name: 'Clank', league: 1, champion: false, style: 'Walks in and punches', line: 'Clank clank! Here I come!',
    hp: 90, damage: 0.6, speed: 0.75, specials: NONE, usesSuper: false, superPerFight: 0,
    cpu: cpu({ react: 22, block: 0.06, punish: 0.03, antiAir: 0.02, approach: 0.85, jump: 0, mix: [5, 1, 0, 0, 1, 1], gap: 40, gapRand: 40 }),
    look: { colour: '#7a8b99', trim: '#3d4852', shape: 'box', size: 1 },
  },
  {
    n: 3, id: '3', name: 'Sprocket', league: 1, champion: false, style: 'Jumps a lot', line: 'Boing! Boing! Catch me if you can!',
    hp: 90, damage: 0.65, speed: 0.85, specials: NONE, usesSuper: false, superPerFight: 0,
    cpu: cpu({ react: 20, block: 0.06, punish: 0.03, antiAir: 0.03, approach: 0.7, jump: 0.12, mix: [3, 2, 0, 0, 1, 1], gap: 40, gapRand: 40 }),
    look: { colour: '#4caf50', trim: '#1e5e22', shape: 'round', size: 0.9 },
  },
  {
    n: 4, id: '4', name: 'Boiler Bob', league: 1, champion: true, style: 'Big, slow, hits hard', line: 'I am the boss of this yard. Steam on!',
    hp: 130, damage: 0.8, speed: 0.6, specials: NONE, usesSuper: false, superPerFight: 0,
    cpu: cpu({ react: 18, block: 0.12, punish: 0.1, antiAir: 0.06, approach: 0.8, jump: 0, mix: [1, 4, 1, 0, 1, 1], gap: 34, gapRand: 30 }),
    look: { colour: '#c0392b', trim: '#5e1a12', shape: 'wide', size: 1.25 },
  },
  {
    n: 5, id: '5', name: 'Zappa', league: 2, champion: false, style: 'Throws Spark Balls from far away', line: 'Bzzzt! Keep your distance!',
    hp: 100, damage: 0.8, speed: 0.9, specials: NONE, usesSuper: false, superPerFight: 0,
    cpu: cpu({ react: 11, block: 0.35, punish: 0.25, antiAir: 0.2, approach: 0.35, jump: 0.01, fireball: 0.35, mix: [2, 1, 1, 0, 1, 3], gap: 30, gapRand: 30 }),
    look: { colour: '#f1c40f', trim: '#7d6608', shape: 'tall', size: 1 },
  },
  {
    n: 6, id: '6', name: 'Widget', league: 2, champion: false, style: 'Fast, low kicks', line: 'Zip zip! Watch your feet!',
    hp: 95, damage: 0.8, speed: 1.2, specials: NONE, usesSuper: false, superPerFight: 0,
    cpu: cpu({ react: 10, block: 0.35, punish: 0.3, antiAir: 0.2, approach: 0.85, jump: 0.01, mix: [1, 1, 5, 0, 1, 1], gap: 26, gapRand: 26 }),
    look: { colour: '#1abc9c', trim: '#0b5345', shape: 'round', size: 0.85 },
  },
  {
    n: 7, id: '7', name: 'Mag-Lev', league: 2, champion: false, style: 'Blocks well, punishes misses', line: 'Go on, swing. I am waiting.',
    hp: 105, damage: 0.85, speed: 0.95, specials: NONE, usesSuper: false, superPerFight: 0,
    cpu: cpu({ react: 9, block: 0.6, punish: 0.6, antiAir: 0.3, approach: 0.55, jump: 0, mix: [2, 2, 1, 0, 3, 2], gap: 30, gapRand: 30 }),
    look: { colour: '#5d6d7e', trim: '#1b2631', shape: 'box', size: 1.05 },
  },
  {
    n: 8, id: '8', name: 'Volt Queen', league: 2, champion: true, style: 'Mix of everything, uses Super', line: 'Bow to the Queen of Neon City!',
    hp: 120, damage: 0.9, speed: 1.05, specials: { uppercut: true, spin: false }, usesSuper: true, superPerFight: 1,
    cpu: cpu({ react: 8, block: 0.5, punish: 0.5, antiAir: 0.4, approach: 0.7, jump: 0.03, fireball: 0.15, mix: [3, 3, 2, 1, 1, 1], gap: 24, gapRand: 24 }),
    look: { colour: '#9b59b6', trim: '#4a235a', shape: 'spiky', size: 1.05 },
  },
  {
    n: 9, id: '9', name: 'Hydra-Bot', league: 3, champion: false, style: 'Spin kicks', line: 'Three heads, six feet, no mercy!',
    hp: 115, damage: 0.9, speed: 1, specials: { uppercut: false, spin: true }, usesSuper: false, superPerFight: 0,
    cpu: cpu({ react: 8, block: 0.5, punish: 0.5, antiAir: 0.3, approach: 0.75, jump: 0.01, mix: [2, 2, 1, 4, 1, 1], gap: 24, gapRand: 24 }),
    look: { colour: '#16a085', trim: '#0e4d40', shape: 'spiky', size: 1.1 },
  },
  {
    n: 10, id: '10', name: 'Turbo Toaster', league: 3, champion: false, style: 'Very fast, rushes in', line: 'Pop! You are toast!',
    hp: 110, damage: 0.9, speed: 1.35, specials: NONE, usesSuper: false, superPerFight: 0,
    cpu: cpu({ react: 6, block: 0.45, punish: 0.5, antiAir: 0.3, approach: 0.95, jump: 0.03, mix: [4, 3, 2, 0, 1, 0], gap: 18, gapRand: 20 }),
    look: { colour: '#e67e22', trim: '#784212', shape: 'box', size: 0.95 },
  },
  {
    n: 11, id: '11', name: 'Chrome Dome', league: 3, champion: false, style: 'Anti-airs everything, patient', line: 'Patience. Polish. Precision.',
    hp: 120, damage: 0.95, speed: 0.95, specials: { uppercut: true, spin: false }, usesSuper: false, superPerFight: 0,
    cpu: cpu({ react: 7, block: 0.65, punish: 0.6, antiAir: 0.85, approach: 0.5, jump: 0, fireball: 0.1, mix: [2, 2, 1, 1, 3, 2], gap: 28, gapRand: 24 }),
    look: { colour: '#bdc3c7', trim: '#566573', shape: 'round', size: 1.1 },
  },
  {
    n: 12, id: '12', name: 'Mega Bolt', league: 3, champion: true, style: 'Hardest; Supers twice a fight', line: 'I am Mega Bolt. The tower is mine!',
    hp: 140, damage: 1, speed: 1.1, specials: { uppercut: true, spin: true }, usesSuper: true, superPerFight: 2,
    cpu: cpu({ react: 5, block: 0.65, punish: 0.65, antiAir: 0.6, approach: 0.75, jump: 0.02, fireball: 0.15, mix: [3, 3, 2, 2, 1, 1], gap: 20, gapRand: 20 }),
    look: { colour: '#2c3e50', trim: '#f39c12', shape: 'wide', size: 1.3 },
  },
];

export const rivalByN = (n: number): RivalDef | undefined => RIVALS.find((r) => r.n === n);
export const rivalById = (id: string): RivalDef | undefined => RIVALS.find((r) => r.id === id);

/** Champion rematch tuning: × damage, × react steps (rounded, at least `minReact`), + block chance (at most `maxBlock`), gold trim. */
export const CHAMPION = { damage: 1.3, react: 0.75, minReact: 4, block: 0.15, maxBlock: 0.8, trim: '#f5c518' } as const;

/** A rival's Champion rematch: 1.3× damage, faster reactions, more blocking, and a Super (no question for the rival). */
export function championOf(def: RivalDef): RivalDef {
  const react = Math.max(CHAMPION.minReact, Math.round(def.cpu.react * CHAMPION.react));
  const block = Math.min(CHAMPION.maxBlock, Math.round((def.cpu.block + CHAMPION.block) * 100) / 100);
  return {
    ...def,
    damage: Math.round(def.damage * CHAMPION.damage * 100) / 100,
    usesSuper: true,
    superPerFight: Math.max(1, def.superPerFight),
    cpu: { ...def.cpu, react, block },
    look: { ...def.look, trim: CHAMPION.trim },
  };
}

const CHAMPIONS: readonly RivalDef[] = RIVALS.map(championOf);

/** The rival a fight is against: the normal one, or its Champion rematch. */
export const fightRival = (n: number, champion = false): RivalDef | undefined => (champion ? CHAMPIONS : RIVALS).find((r) => r.n === n);
