/**
 * Alien tech (B.5, docs/plans/trader-frontier/PLAN.md): parts salvaged from beaten aliens, three matching parts build a
 * piece of alien tech; the Sonic cannon and crystal walkers; a captured alien ship; the alien codex. Pure rules.
 */
import { seededRandom } from '../maths/serverQuestions';

/** Parts dropped by beaten aliens, and what three of a kind build. */
export const ALIEN_PARTS = [
  { id: 'coil', name: 'Plasma coil', emoji: '🔴', builds: 'plasma' },
  { id: 'prism', name: 'Phase prism', emoji: '🔷', builds: 'phase' },
  { id: 'core', name: 'Warp core', emoji: '🟣', builds: 'warp' },
] as const;
export const PARTS_TO_BUILD = 3;

export type AlienTechId = (typeof ALIEN_PARTS)[number]['builds'];
export const ALIEN_TECH: Record<AlienTechId, { name: string; emoji: string; what: string }> = {
  plasma: { name: 'Plasma cannon', emoji: '☄️', what: 'Every right answer against aliens zaps one more drone, and a convoy\'s attackers go down faster.' },
  phase: { name: 'Phase shield', emoji: '🛡️', what: 'Aliens do half damage, and an Abductor needs one more pull to take your pod.' },
  warp: { name: 'Warp jump', emoji: '🌀', what: 'Rift hops use no jump and one less fuel.' },
};
export const TECH_ORDER: readonly AlienTechId[] = ['plasma', 'phase', 'warp'];

/** The Sonic cannon, sold at the Resistance base: cracks crystal walkers, an extra drone zapped per right answer. */
export const SONIC_PRICE = 2500;

/** A crystal walker: lasers bounce off; only the Sonic cannon cracks it. */
export const CRYSTAL_CRACKS = 5;
export const CRYSTAL_TRIES = 10;
export const CRYSTAL_BOUNTY = 600;
export const CRYSTAL_HIT = 5;

/** The captured alien ship: rebuilt at the Resistance base from one of each part and credits. */
export const CAPTURE_PRICE = 3000;
/** The alien ship's index in SHIPS. */
export const ALIEN_SHIP = 10;

/** Which part a beaten alien drops (the same for the same seed). Motherships and walkers drop two. */
export function partDrop(seed: string, count: number): number[] {
  const r = seededRandom(`trader-part:${seed}`);
  const got = ALIEN_PARTS.map(() => 0);
  for (let i = 0; i < count; i += 1) got[Math.floor(r() * ALIEN_PARTS.length)] += 1;
  return got;
}

/** The alien codex: every kind of alien, with a made-up fact and a real space fact. */
export const CODEX = [
  { id: 'drones', name: 'Zorblet drones', emoji: '👾', made: 'Zorblets hum the same note all day. Together it sounds like a giant fridge.', real: 'Real space is silent: sound needs air to travel, so nobody could hear a Zorblet hum out there.' },
  { id: 'abductor', name: 'Abductor saucer', emoji: '🛸', made: 'Abductors collect cargo pods like stickers, and argue about who has the shiniest.', real: 'A real "tractor beam" is not science fiction: lasers can push and hold tiny things like single cells.' },
  { id: 'probe', name: 'Watcher probe', emoji: '📡', made: 'Watchers have 400 eyes, but all of them blink at the same time.', real: 'Voyager 1, launched in 1977, is the furthest human-made probe, more than 24 billion km from Earth.' },
  { id: 'mothership', name: 'Hive mothership', emoji: '🪐', made: 'A mothership is so big it has its own weather inside: mostly purple drizzle.', real: 'The International Space Station is about the size of a rugby field and goes round Earth every 90 minutes.' },
  { id: 'mimic', name: 'Mimic', emoji: '🎭', made: 'Mimics copy everything, but they always get one tiny thing wrong.', real: 'Some real octopuses are mimics too: they can change colour and shape to look like other sea animals.' },
  { id: 'hive', name: 'Hive shield', emoji: '💠', made: 'Hive shield panels are grown, not built, like giant purple fingernails.', real: "Earth has its own shield: its magnetic field turns away most of the Sun's harmful particles." },
  { id: 'crystal', name: 'Crystal walker', emoji: '💎', made: 'Crystal walkers sing when they move, and crack when the note is too high.', real: 'Scientists think it may rain diamonds deep inside Neptune and Uranus.' },
  { id: 'glim', name: 'The Glim', emoji: '🫧', made: 'The Glim talk in colours. Bright pink means "hello"; grey means "you are standing on my foot".', real: 'Fireflies, jellyfish and some deep-sea fish really do make their own light (bioluminescence).' },
] as const;
export type CodexId = (typeof CODEX)[number]['id'];

/** Defend your Forge (B.5): a raid comes about one day in RAID_IN, with RAID_DRONES drones less the ones the system's tech zaps. */
export const RAID_IN = 4;
export const RAID_DRONES = 8;
export const RAID_BOUNTY = 400;
