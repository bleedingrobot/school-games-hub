/**
 * Counters for Star Trader's achievements and trophies (docs/plans/trader-frontier/PLAN.md, "Shared base"). They live in
 * the saved game as `Game.feats`; the database reads every key as the measure `trader_feat_<key>` and awards trophies from
 * `trader_feat_rules`. Only this file writes them, and they only ever go up.
 */
export type Feats = Record<string, number>;

/** The feats and what each counts. A key must be listed here before the game counts it. */
export const FEATS = {
  ships_owned: 'Ships owned at once (flown + Hangar)',
  ship_kinds: 'Different ship kinds ever owned',
  paints: 'Paint-shop looks bought',
  rank: 'Captain rank reached (1 Cadet ... 10 Admiral of the Stars)',
  crew_hired: 'Crew hired',
  crew_full: 'Most crew on board at once',
  pets: 'Ship pets found',
  wanted: 'Wanted pirates caught',
  minefields: 'Minefield pirates beaten (Minefield Mo and his kind)',
  phantoms: 'Phantom ships beaten',
  armadas: 'Pirate armadas beaten',
  patrols_escaped: 'Star navy patrols outrun',
  cutlass: 'Queen Cutlass beaten',
  kraken: 'Space Krakens tamed',
  wormholes: 'Trips through a wormhole',
  nebula_planets: 'Nebula planets found',
  cove_trades: 'Trades at the Pirate cove',
  wrecks_searched: 'Wreck rooms searched',
  mined: 'Asteroid drills that went deeper',
  relics: 'Alien relics found',
  cloaks: 'Times slipped past unseen with the Cloaking device',
  nova_runs: 'Trades that helped a planet whose star is going nova',
  sieges: 'Sieges broken',
  whales: 'Star whales built in the Forge',
  silly: 'Silly-pack Forge pieces built (most at once, of 5)',
  visitor_credits: 'Credits paid by Forge visitors',
  gifts_sent: 'Cargo gifts sent to classmates',
  gifts_opened: 'Cargo gifts opened',
  signal: 'Alien signal picked up (1)',
  decoded: 'Alien signal fragments decoded (of 5)',
  contact: 'Aliens arrived (1)',
  drones_zapped: 'Zorblet drones zapped',
  pods_saved: 'Cargo pods saved from Abductor saucers',
  probes_destroyed: 'Watcher probes destroyed',
  mimics_spotted: 'Mimics spotted',
  motherships: 'Hive motherships driven off',
  freed: 'Planets freed from the Hive (most at once)',
  grids: 'Defence grids built (most at once)',
  rift_planets: 'Rift planets visited (of 8)',
  glim: 'A Glim joined the crew (1)',
  convoys: 'Refugee convoys brought home',
  alien_goods_sold: 'Alien goods sold in the galaxy',
  crystals: 'Crystal walkers shattered',
  alien_tech: 'Alien tech built (of 3)',
  alien_ship: 'Captured alien ship rebuilt (1)',
  codex: 'Alien codex entries (of 8)',
  alien_forge: 'Alien Forge pack pieces built (of 5)',
  raids_beaten: 'Alien raids on your Forge system beaten',
  queen: 'The Hive Queen beaten (1)',
  peace: 'Chose Peace with the Hive (1)',
  victory: 'Chose Victory over the Hive (1)',
} as const;
export type FeatKey = keyof typeof FEATS;

const clean = (n: unknown): number => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);

/** Add to a counter. */
export function bump(g: { feats?: Feats }, key: FeatKey, by = 1): void {
  if (by <= 0) return;
  g.feats = { ...(g.feats ?? {}), [key]: clean(g.feats?.[key]) + Math.floor(by) };
}

/** Raise a counter to a value if it is higher (a best so far). */
export function setMax(g: { feats?: Feats }, key: FeatKey, value: number): void {
  if (clean(value) <= clean(g.feats?.[key])) return;
  g.feats = { ...(g.feats ?? {}), [key]: clean(value) };
}

export const featOf = (g: { feats?: Feats }, key: FeatKey): number => clean(g.feats?.[key]);
