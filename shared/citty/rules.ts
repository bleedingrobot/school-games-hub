/**
 * Citty's story rules (docs/CITTY-PLAN.md "How the maths gets in"), pure so the screens and tests share them. They come
 * from the original Citty (github.com/r4nt/citty, MIT, Manuel Klimek): Spell Power must reach a monster's Life, overkill
 * gives extra Starlight Sparks, bosses have HP with a turn limit and a mistake limit, and a boss's shield adapts to the
 * last spell school used. In the hub each cast is a question from the pupil's own maths focus, marked by the server; these
 * rules only decide what happens in the story, never anything that counts (points, achievements, quests).
 */

export type SchoolId = 'spark' | 'frost' | 'moon' | 'twin' | 'lantern' | 'storm';
export type TeacherId = 'owl' | 'tavern' | 'apothecary' | 'witch' | 'curiosity' | 'fishmonger' | 'caretaker';
export type ShardId = 'hamlet' | 'docks' | 'west';
export type LockId = 'north' | 'docks' | 'west';

export interface Spell {
  school: SchoolId;
  name: string;
  icon: string;
  colour: string;
  teacher: TeacherId;
  /** Spell Power at Collar level 1 and the Normal dial. */
  base: number;
  /** What the teacher says when teaching it (one short line). */
  teach: string;
}

/** The six spells, one per teacher (Hollow Jack coaches: practise any spell you know at his dummy). */
export const SPELLS: readonly Spell[] = [
  { school: 'spark', name: 'Spark of Ten', icon: '✨', colour: '#ffb347', teacher: 'owl', base: 3, teach: 'Hoo-hoo! Spark of Ten is a quick golden flash. Every young magician starts here.' },
  { school: 'frost', name: 'Shadow Fade', icon: '❄️', colour: '#60a5fa', teacher: 'apothecary', base: 4, teach: 'A pinch of frost dust and the shadows shiver away. That is Shadow Fade!' },
  { school: 'twin', name: 'Twin Gleam', icon: '👯', colour: '#f472b6', teacher: 'tavern', base: 4, teach: 'Twin Gleam! Two sparkles for the price of one. Warm milk not included.' },
  { school: 'moon', name: 'Moon Scale', icon: '🌙', colour: '#c084fc', teacher: 'witch', base: 5, teach: 'Moon Scale weighs a monster with moonlight, and moonlight always wins.' },
  { school: 'lantern', name: 'Lantern Bridge', icon: '🏮', colour: '#fbbf24', teacher: 'curiosity', base: 5, teach: 'Clack-clack! Lantern Bridge throws a beam of old lamplight. Very antique. Very bright.' },
  { school: 'storm', name: 'Storm Chorus', icon: '⚡', colour: '#38bdf8', teacher: 'fishmonger', base: 6, teach: 'Arrr! Storm Chorus calls the sea wind. Hold on to your whiskers!' },
];
export const spellOf = (school: SchoolId): Spell => SPELLS.find((s) => s.school === school) ?? SPELLS[0];
export const spellOfTeacher = (teacher: TeacherId): Spell | null => SPELLS.find((s) => s.teacher === teacher) ?? null;

/**
 * The original's −/+ dial. James, 19 Dec 2026 NZ: one question per cast was too much maths to be fun, so a Normal spell is
 * free and maths charges it up, and charging must be really worth it ("make it really worth charging up"):
 * Charged = 1 question, ×3 power and +2 Starlight Sparks; Overcharged = 2 in a row, ×5 power and +5 Sparks. A wrong answer
 * drops the spell back to Normal power (no bonus) instead of fizzling.
 */
export const DIAL = [
  { id: 'normal', name: 'Normal', questions: 0, times: 1, sparks: 0 },
  { id: 'charged', name: 'Charged', questions: 1, times: 3, sparks: 2 },
  { id: 'over', name: 'Overcharged', questions: 2, times: 5, sparks: 5 },
] as const;
export type DialId = (typeof DIAL)[number]['id'];
export const dialOf = (id: DialId) => DIAL.find((d) => d.id === id) ?? DIAL[0];

/** Collar level: 1 in Chapter 1, 2 in Chapter 2, 3 when Lumia is free. Spells and monsters grow with it. */
export const collarTimes = (collar: number): number => Math.max(1, Math.min(3, collar));

export interface Affinity {
  weakSchools: readonly SchoolId[];
  immuneSchools: readonly SchoolId[];
}

/** Spell Power of one cast. `null` affinity: a dummy or a lock. Immune: no effect at all. Weak: double. */
export function spellPower(school: SchoolId, dial: DialId, collar: number, affinity: Affinity | null = null): number {
  if (affinity?.immuneSchools.includes(school)) return 0;
  const weak = affinity?.weakSchools.includes(school) ? 2 : 1;
  return Math.round(spellOf(school).base * dialOf(dial).times * collarTimes(collar) * weak);
}

/** A roaming monster's Life: its base life from the town, grown with the collar. */
export const monsterLife = (baseLife: number, collar: number): number => Math.round(baseLife * collarTimes(collar) * 1.5);

/** Original rule: Power ≥ Life + 2 or ≥ 1.5 × Life is an overkill (bonus Sparks). */
export const isOverkill = (power: number, life: number): boolean => power >= life + 2 || power >= life * 1.5;

export interface BossRule {
  hp: number;
  turns: number;
  mistakes: number;
  sparks: number;
  /** The shield adapts: the school just used stops working and a new weakness (×2) shows. */
  adapts: boolean;
}

/** Shard guardians (Chapter 1), Bramble Shade (end of Chapter 1) and Lord Umbra (end of Chapter 2). */
export const BOSSES = {
  guardian: { hp: 12, turns: 3, mistakes: 2, sparks: 3, adapts: false },
  bramble: { hp: 30, turns: 5, mistakes: 2, sparks: 5, adapts: true },
  umbra: { hp: 64, turns: 5, mistakes: 2, sparks: 8, adapts: true },
} satisfies Record<string, BossRule>;
export type BossId = keyof typeof BOSSES;

/** Spells to know before Bramble Shade lets you in (the adaptive shield needs a choice). */
export const SPELLS_FOR_BOSS = 3;
/** Code-lock tumblers (one right answer each). */
export const TUMBLERS = 3;
/** Right answers in Lumia's study session. */
export const LUMIA_QUESTIONS = 2;
/** Chapter 2: shadow monsters to beat besides the 3 locks. */
export const CH2_MONSTERS = 3;

export const SPARKS = { monster: 1, overkill: 2, lock: 2, lumia: 2, learn: 1 };

export interface BossFight {
  boss: BossId;
  hp: number;
  turnsLeft: number;
  mistakesLeft: number;
  /** Schools the shield blocks now. */
  shielded: SchoolId[];
  /** The school that hits double now (adaptive bosses only). */
  weak: SchoolId | null;
}

export function startBoss(boss: BossId, collar: number, known: readonly SchoolId[], random: () => number = Math.random): BossFight {
  const r = BOSSES[boss];
  return {
    boss,
    hp: Math.round(r.hp * (boss === 'guardian' ? collarTimes(collar) : 1)),
    turnsLeft: r.turns,
    mistakesLeft: r.mistakes,
    shielded: [],
    weak: r.adapts ? pickWeak(known, [], null, random) : null,
  };
}

function pickWeak(known: readonly SchoolId[], shielded: readonly SchoolId[], last: SchoolId | null, random: () => number): SchoolId | null {
  const open = known.filter((s) => !shielded.includes(s) && s !== last);
  if (!open.length) return null;
  return open[Math.floor(random() * open.length) % open.length];
}

export type BossOutcome = 'won' | 'lost' | 'going';

/** One cast at a boss: `right` false is a mistake (no damage). Returns the new fight, the damage and the outcome. */
export function castAtBoss(
  f: BossFight,
  school: SchoolId,
  dial: DialId,
  collar: number,
  right: boolean,
  known: readonly SchoolId[],
  extra: Affinity | null = null,
  random: () => number = Math.random,
): { fight: BossFight; damage: number; outcome: BossOutcome } {
  const next: BossFight = { ...f, shielded: [...f.shielded], turnsLeft: f.turnsLeft - 1 };
  let damage = 0;
  if (!right) next.mistakesLeft -= 1;
  else if (!f.shielded.includes(school)) {
    const affinity: Affinity = {
      weakSchools: [...(extra?.weakSchools ?? []), ...(f.weak ? [f.weak] : [])],
      immuneSchools: extra?.immuneSchools ?? [],
    };
    damage = spellPower(school, dial, collar, affinity);
    next.hp = Math.max(0, f.hp - damage);
    if (BOSSES[f.boss].adapts && damage > 0) {
      // Original "Adapting Shields": the school that hit is blocked next, and a new weakness shows.
      next.shielded = [school];
      next.weak = pickWeak(known, next.shielded, null, random);
    }
  }
  const outcome: BossOutcome = next.hp <= 0 ? 'won' : next.mistakesLeft <= 0 || next.turnsLeft <= 0 ? 'lost' : 'going';
  return { fight: next, damage, outcome };
}

// ---------------------------------------------------------------- the story save

export type Phase =
  | 'prologue'
  | 'meet_ollie'
  | 'collect_shards'
  | 'coach_lumia'
  | 'boss_ready'
  | 'ch2_intro'
  | 'ch2_break_codes'
  | 'ch2_boss_ready'
  | 'done';

export interface Story {
  phase: Phase;
  collar: number;
  sparks: number;
  known: SchoolId[];
  shards: ShardId[];
  locks: LockId[];
  /** Chapter 2 shadow monsters beaten (up to CH2_MONSTERS). */
  ch2Monsters: number;
  lumiaDone: boolean;
  owned: string[];
  equipped: Record<string, string>;
  /** Roaming monsters beaten this play (they come back on the next load). */
  beaten: string[];
  /** Monsters beaten ever (for the story's own counter). */
  beatenEver: number;
  /** Adventures started on one NZ day (the daily limit; the server sends today's date and allowance). */
  day: { date: string; adventures: number };
}

export const newStory = (): Story => ({
  phase: 'prologue', collar: 0, sparks: 0, known: [], shards: [], locks: [], ch2Monsters: 0, lumiaDone: false,
  owned: [], equipped: {}, beaten: [], beatenEver: 0, day: { date: '', adventures: 0 },
});

const SCHOOL_IDS = SPELLS.map((s) => s.school);
const PHASES: readonly Phase[] = ['prologue', 'meet_ollie', 'collect_shards', 'coach_lumia', 'boss_ready', 'ch2_intro', 'ch2_break_codes', 'ch2_boss_ready', 'done'];

/** Reads a kept save safely: anything odd falls back to a fresh start for that part. Beaten monsters come back. */
export function readStory(raw: unknown): Story {
  const s = newStory();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return s;
  const r = raw as Record<string, unknown>;
  const ids = <T extends string>(v: unknown, ok: readonly T[]): T[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is T => ok.includes(x as T)))] : []);
  const num = (v: unknown, max: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0);
  if (PHASES.includes(r.phase as Phase)) s.phase = r.phase as Phase;
  s.collar = num(r.collar, 3);
  s.sparks = num(r.sparks, 99_999);
  s.known = ids(r.known, SCHOOL_IDS);
  s.shards = ids(r.shards, ['hamlet', 'docks', 'west'] as const);
  s.locks = ids(r.locks, ['north', 'docks', 'west'] as const);
  s.ch2Monsters = num(r.ch2Monsters, CH2_MONSTERS);
  s.lumiaDone = r.lumiaDone === true;
  s.owned = Array.isArray(r.owned) ? r.owned.filter((x): x is string => typeof x === 'string').slice(0, 200) : [];
  if (r.equipped && typeof r.equipped === 'object' && !Array.isArray(r.equipped)) {
    for (const [k, v] of Object.entries(r.equipped as Record<string, unknown>)) if (typeof v === 'string') s.equipped[k] = v;
  }
  s.beatenEver = num(r.beatenEver, 99_999);
  const d = r.day as Record<string, unknown> | null | undefined;
  if (d && typeof d === 'object' && typeof d.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.date)) s.day = { date: d.date, adventures: num(d.adventures, 999) };
  return s;
}

/** What the pupil should do next (the quest banner), from the original's objective lines. */
export function objective(s: Story): string {
  switch (s.phase) {
    case 'prologue': return 'Ch. 1 · Meet Lumia the Woodland Fairy in the clearing';
    case 'meet_ollie': return 'Ch. 1 · Learn your first spell from Ollie the Lantern Owl';
    case 'collect_shards':
      return s.known.length < SPELLS_FOR_BOSS
        ? `Ch. 1 · Recover the 3 Moon-Lantern Shards (${s.shards.length}/3) · learn spells from the shopkeepers (${s.known.length}/${SPELLS_FOR_BOSS})`
        : `Ch. 1 · Recover the 3 Moon-Lantern Shards (${s.shards.length}/3) · follow the compass`;
    case 'coach_lumia': return 'Ch. 1 · Find Lumia at the Citadel Fountain for her study session';
    case 'boss_ready': return 'Ch. 1 · Challenge Bramble Shade in the Old Graveyard!';
    case 'ch2_intro': return 'Ch. 2 · Lumia has been caught! Talk to Ollie';
    case 'ch2_break_codes': return `Ch. 2 · Rescue Lumia! Crack Code-Locks (${s.locks.length}/3) and beat shadow monsters (${s.ch2Monsters}/${CH2_MONSTERS})`;
    case 'ch2_boss_ready': return 'Ch. 2 · All codes cracked! Defeat Lord Umbra and rescue Lumia!';
    case 'done': return 'Lumia is free! Beat monsters for Sparks and dress up at Pip’s Boutique';
  }
}

/** Moves the phase on when its goal is met (after any change). */
export function advance(s: Story): Story {
  const n = { ...s };
  if (n.phase === 'collect_shards' && n.shards.length >= 3) n.phase = 'coach_lumia';
  if (n.phase === 'coach_lumia' && n.lumiaDone) n.phase = 'boss_ready';
  if (n.phase === 'ch2_break_codes' && n.locks.length >= 3 && n.ch2Monsters >= CH2_MONSTERS) n.phase = 'ch2_boss_ready';
  return n;
}

/** The chapter the town is in (the world's Chapter 2 cage, locks and Lord Umbra appear from 2). */
export const chapterOf = (s: Story): 1 | 2 => (['ch2_intro', 'ch2_break_codes', 'ch2_boss_ready', 'done'].includes(s.phase) ? 2 : 1);
