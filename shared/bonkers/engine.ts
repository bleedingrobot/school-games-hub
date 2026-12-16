/**
 * Smash Quest's rules (docs/BONKERS-PLAN.md), as pure functions shared by the server, the preview and the simulator:
 * a pupil's progress, today's two quests, making an adventure, and replaying it from the server's marks. Nothing here
 * reads the clock or a random number of its own: the same inputs always give the same adventure and the same result.
 */
import {
  ADVENTURES_A_DAY, BIG_MONSTER_HITS, GENTLE_ADVENTURES, LEGEND_STARS, STICKERS_A_BONK, SURPRISES, BOSS_HITS, HEARTS, MAX_LEVEL, MAX_SAVED_ADVENTURES, MONSTER_HITS, POINTS, SPECIAL, STARS, STARS_TO_TRAINER,
  STICKERS_A_WIN, TRAINER_HEARTS, TOUGH, MONSTER_SWINGS, WRONG_HEARTS, TRAINER_HITS, AUTO_BONKS, AUTO_SHARE, BOOSTS, basePower, expectedGear, FIGHTS,
  QUESTIONS_AN_ADVENTURE,
} from './config';
import { ALL_BOSSES } from './season';
import { CLASSES, GEAR, LOOKS, SLOTS, TOP_TIER, ZONES, openZones, shopItem, trainerFor, zoneById, type HeroClass, type Look, type ShopKind, type Slot } from './content';

// ---------------------------------------------------------------- progress

export interface Hero {
  cls: HeroClass;
  look: Look;
}

export interface Stats {
  adventures: number;
  fightsWon: number;
  fightsBonked: number;
  quests: number;
  trainers: number;
  rights: number;
  /** C2: Mystery Door sneak peeks taken (missing on older saves). */
  peeks?: number;
}

export interface Progress {
  hero: Hero | null;
  level: number;
  /** Stars into this level (the bar fills to STARS_TO_TRAINER[level], then the trainer appears). */
  stars: number;
  /** The tier worn in each slot (0: the starting piece). */
  gear: Record<Slot, number>;
  /** Chests opened so far (the next chest's piece follows from this). */
  chests: number;
  stickers: number;
  /** Adventures waiting on `creditDay` (an NZ date), before that day's are added. */
  credits: number;
  creditDay: string | null;
  stats: Stats;
  /** The sticker shop (B.2): what's bought, and the hat and pet worn. Missing on saves from before the shop. */
  owned?: string[];
  hat?: string | null;
  pet?: string | null;
  /** The Monster Book (B.2): times each monster has been smashed, by id. Missing on saves from before the book. */
  book?: Record<string, number>;
  /** The last day (NZ) this pupil had the class boss fight (B.3): one a Friday. */
  bossDay?: string;
  /** C5: the victory dance worn (a 'dance' shop item), and C6: Legend ranks earned past level 10. */
  dance?: string | null;
  legend?: number;
  /** C5: zones whose every Monster Book page is filled (for the Zone Explorer achievement and trophy). */
  zonesDone?: number;
  /** C3: golden monsters smashed, by id (kept apart from `book` so the Monster Book count stays one a kind). */
  goldBook?: Record<string, number>;
  /** Century Chest Double Turns Day: the NZ day the extra adventure was started, and its seed (it earns no hub points). */
  doubleDay?: string;
  doubleSeed?: string;
}

export const emptyProgress = (): Progress => ({
  hero: null,
  level: 1,
  stars: 0,
  gear: { weapon: 0, shoes: 0, cape: 0, shield: 0 },
  chests: 0,
  stickers: 0,
  credits: 0,
  creditDay: null,
  stats: { adventures: 0, fightsWon: 0, fightsBonked: 0, quests: 0, trainers: 0, rights: 0 },
});

export const isHeroClass = (v: unknown): v is HeroClass => typeof v === 'string' && (CLASSES as readonly string[]).includes(v);
export const isLook = (v: unknown): v is Look => typeof v === 'string' && (LOOKS as readonly string[]).includes(v);

/** Power on every right hit: the level's own plus the gear worn. */
export function heroPower(p: Pick<Progress, 'level' | 'gear'>): number {
  const gear = SLOTS.reduce((sum, slot) => sum + (GEAR.find((g) => g.slot === slot && g.tier === p.gear[slot])?.power ?? 0), 0);
  return basePower(p.level) + gear;
}

export const starsToTrainer = (level: number) => (level >= MAX_LEVEL ? 0 : STARS_TO_TRAINER[level]);
export const trainerReady = (p: Pick<Progress, 'level' | 'stars'>) => p.level < MAX_LEVEL && p.stars >= starsToTrainer(p.level);

/** What the next chest holds: the slots in turn, each one tier better than the last time round. Null: everything is gold. */
export function chestPiece(chests: number): { slot: Slot; tier: number } | null {
  const tier = Math.floor(chests / SLOTS.length) + 1;
  if (tier > TOP_TIER) return null;
  return { slot: SLOTS[chests % SLOTS.length], tier };
}

// ---------------------------------------------------------------- days and adventures waiting

const DAY_MS = 86_400_000;
const dayNumber = (day: string) => Math.round(Date.parse(`${day}T00:00:00Z`) / DAY_MS);
/** Monday to Friday. */
const isSchoolDay = (n: number) => {
  const w = new Date(n * DAY_MS).getUTCDay();
  return w >= 1 && w <= 5;
};

/** School days (Mon to Fri) after `from` up to and including `to`. */
export function schoolDaysBetween(from: string, to: string): number {
  let count = 0;
  for (let n = dayNumber(from) + 1, end = dayNumber(to); n <= end && count <= MAX_SAVED_ADVENTURES; n++) if (isSchoolDay(n)) count++;
  return count;
}

/**
 * Adventures waiting today: one for each school day since they were last counted (today too, if it's a school day),
 * never more than MAX_SAVED_ADVENTURES. A first visit gets one, whatever the day.
 */
export function adventuresWaiting(p: Pick<Progress, 'credits' | 'creditDay'>, today: string): number {
  if (!p.creditDay) return ADVENTURES_A_DAY;
  return Math.min(MAX_SAVED_ADVENTURES, p.credits + ADVENTURES_A_DAY * schoolDaysBetween(p.creditDay, today));
}

// ---------------------------------------------------------------- quests

export type QuestKind = 'wins' | 'big' | 'hunt' | 'boss';

export interface Quest {
  /** `zone:kind:fights:monster`, e.g. "laundry:hunt:5:0". */
  id: string;
  zone: string;
  kind: QuestKind;
  fights: number;
  /** The monster to hunt (index into the zone's three), for a hunt. */
  monster: number;
}

/** A small, fast, seeded random number maker (mulberry32). */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A whole number from any text (FNV-1a), for seeding from a pupil and a day. */
export function hashText(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export const questId = (q: Omit<Quest, 'id'>) => `${q.zone}:${q.kind}:${q.fights}:${q.monster}`;

export function parseQuest(id: unknown): Quest | null {
  if (typeof id !== 'string' || id.length > 40) return null;
  const [zone, kind, f, mon] = id.split(':');
  const fights = Number(f);
  const monster = Number(mon);
  if (!zoneById(zone) || !['wins', 'big', 'hunt', 'boss'].includes(kind)) return null;
  // The class's Friday (or mega) boss: one long fight; `monster` is the boss (seasonBoss).
  if (kind === 'boss') return fights === 1 && Number.isInteger(monster) && monster >= 0 && monster < ALL_BOSSES.length ? { id, zone, kind, fights, monster } : null;
  if (!Number.isInteger(fights) || fights < FIGHTS.min || fights > FIGHTS.max || !Number.isInteger(monster) || monster < 0 || monster > 2) return null;
  return { id, zone, kind: kind as QuestKind, fights, monster };
}

/**
 * Today's two quests at the inn for this pupil: two different zones they have opened (the newest one is always offered
 * when there are two or more), each with a kind of quest. The same pupil, day and level always get the same two.
 */
export function questOptions(player: string, today: string, level: number, adventuresToday = 0): [Quest, Quest] {
  const r = seeded(hashText(`${player}|${today}|${adventuresToday}`));
  const zones = openZones(level);
  const newest = zones[zones.length - 1];
  const others = zones.slice(0, -1);
  const first = newest;
  const picked = others.length ? others[Math.floor(r() * others.length)] : newest;
  // C2 Granny's Mystery Door: on Wednesdays the second quest is a sneak peek into the next zone not opened yet (sized
  // to the hero's level, like every fight).
  const peek = isMysteryDay(today) ? ZONES.find((z) => z.opens > level) : undefined;
  const second = peek ?? picked;
  const kinds: QuestKind[] = ['wins', 'big', 'hunt'];
  const make = (zone: string, avoid?: QuestKind): Quest => {
    let kind = kinds[Math.floor(r() * kinds.length)];
    if (kind === avoid) kind = kinds[(kinds.indexOf(kind) + 1) % kinds.length];
    const fights = kind === 'big' ? 4 + Math.floor(r() * 2) : FIGHTS.min + Math.floor(r() * (FIGHTS.max - FIGHTS.min + 1));
    const monster = Math.floor(r() * 3);
    const q = { zone, kind, fights, monster };
    return { ...q, id: questId(q) };
  };
  const a = make(first.id);
  const b = make(second.id, second.id === first.id ? a.kind : undefined);
  return [a, b];
}

/** Wednesday (NZ day): Granny's Mystery Door is on the quest board. */
export const isMysteryDay = (today: string) => new Date(`${today}T00:00:00Z`).getUTCDay() === MYSTERY_WEEKDAY;
const MYSTERY_WEEKDAY = 3;

/** How many it takes to finish the quest. */
export const questTarget = (q: Quest) => (q.kind === 'wins' ? q.fights - 1 : q.kind === 'big' || q.kind === 'boss' ? 1 : 3);

/** The boss fight quest for a Friday: fought in the hero's newest zone. */
export function bossQuest(level: number, boss: number): Quest {
  const zones = openZones(level);
  const q = { zone: zones[zones.length - 1].id, kind: 'boss' as const, fights: 1, monster: boss };
  return { ...q, id: questId(q) };
}

// ---------------------------------------------------------------- an adventure

export interface Foe {
  /** The monster's id (or `trainer`). */
  id: string;
  name: string;
  hp: number;
  /** The zone's big monster. */
  big: boolean;
  /** C3 (docs/plans/bonkers-content/PLAN.md): a golden one (about 1 in 15): 5 stickers and a gold Monster Book page. */
  golden?: true;
  /** C3: a quirk that changes the fight, never the maths (content.ts QUIRKS). */
  quirk?: Quirk;
}

export const QUIRK_IDS = ['sleepy', 'showoff', 'armoured', 'thief'] as const;
export type Quirk = (typeof QUIRK_IDS)[number];
export const EVENT_IDS = ['duckling', 'picnic', 'chest'] as const;
export type WanderKind = (typeof EVENT_IDS)[number];
/** C3: something met on the way between two fights (after fight `after`, counted from 0). */
export interface Wander { after: number; kind: WanderKind }

/** Before each question: the hero's own bonks, then the question's surprise damage boost. */
export interface Moment {
  autos: number;
  boost: number;
  /** Rules 2: the boost this question needs to finish the monster (2 or 3), and the hearts it smashes back if left standing. */
  finish?: number;
  counter?: number;
}

export interface Adventure {
  quest: Quest;
  /** One for each question slot (made with the fights, so the server decides them). Missing on the first test adventures. */
  moments?: Moment[];
  /** The hero as they set out (the fights are sized for this). */
  start: { cls: HeroClass; level: number; power: number; stars: number };
  foes: Foe[];
  /** 2: tougher fights (config TOUGH, 29 Nov 2026). Missing: the older one-right-answer-wins rules, kept for adventures already under way. */
  rules?: 2;
  /**
   * One of the pupil's first GENTLE_ADVENTURES (C1, Dec 2026): every right answer finishes the monster and it can never
   * take the last heart, so a new pupil can't lose a fight.
   */
  gentle?: true;
  /** C3: one surprise between fights, on about half of adventures. */
  event?: Wander;
}

/** A monster's health at a level: this many ordinary right hits (`hits`), so better gear makes fights shorter. */
export const foeHp = (level: number, hits: number) => Math.round((basePower(level) + expectedGear(level)) * hits);

/** Makes an adventure: the quest's fights, monsters picked from the seed (a hunt brings its monster 3 times). */
export function makeAdventure(seed: number, quest: Quest, p: Pick<Progress, 'hero' | 'level' | 'gear' | 'stars'> & { stats?: Pick<Stats, 'adventures'> }): Adventure {
  const zone = zoneById(quest.zone);
  if (!zone || !p.hero) throw new Error('No such quest.');
  const r = seeded(seed);
  const gentle = (p.stats?.adventures ?? 0) < GENTLE_ADVENTURES ? { gentle: true as const } : {};
  if (quest.kind === 'boss') {
    const b = ALL_BOSSES[quest.monster];
    const foes: Foe[] = [{ id: `boss-${quest.monster}`, name: b.name, hp: foeHp(p.level, BOSS_HITS), big: true }];
    return { quest, start: { cls: p.hero.cls, level: p.level, power: heroPower(p), stars: p.stars }, foes, moments: makeMoments(r), rules: 2, ...gentle };
  }
  const picks: number[] = [];
  for (let i = 0; i < quest.fights; i++) picks.push(Math.floor(r() * 3));
  if (quest.kind === 'hunt') {
    // The hunted monster comes in fights 1, 3 and 5 (or the last), so the hunt can always be done.
    const spots = [0, 2, Math.min(4, quest.fights - 1)];
    for (const s of spots) picks[s] = quest.monster;
    for (let i = 0; i < picks.length; i++) if (!spots.includes(i) && picks[i] === quest.monster) picks[i] = (quest.monster + 1 + Math.floor(r() * 2)) % 3;
  }
  const foes: Foe[] = picks.map((v) => {
    const mon = zone.monsters[v];
    return { id: mon.id, name: mon.name, hp: foeHp(p.level, MONSTER_HITS[v]), big: false };
  });
  if (quest.kind === 'big') foes[foes.length - 1] = { id: zone.big.id, name: zone.big.name, hp: foeHp(p.level, BIG_MONSTER_HITS), big: true };
  const moments = makeMoments(r);
  // C3's surprises come from their own seed, so the fights above are the same as before for the same seed.
  const s = seeded(seed ^ SURPRISE_SEED);
  for (const f of foes) {
    if (f.big) continue;
    if (s() < SURPRISES.golden) f.golden = true;
    if (s() < SURPRISES.quirk) f.quirk = QUIRK_IDS[Math.floor(s() * QUIRK_IDS.length)];
  }
  const event = foes.length >= 2 && s() < SURPRISES.event ? { event: { after: Math.floor(s() * (foes.length - 1)), kind: EVENT_IDS[Math.floor(s() * EVENT_IDS.length)] } } : {};
  return { quest, start: { cls: p.hero.cls, level: p.level, power: heroPower(p), stars: p.stars }, foes, moments, rules: 2, ...gentle, ...event };
}

const SURPRISE_SEED = 0x5eed5;

/**
 * The question's moment as it plays for this foe: a gentle adventure, or a Show-off monster's first question (it's busy
 * dancing), set up so any right answer finishes it.
 */
export function momentFor(adv: Pick<Adventure, 'gentle' | 'moments'>, slot: number, foe: Pick<Foe, 'quirk'> | null, fightQuestions: number): Moment {
  const raw = adv.moments?.[slot] ?? { autos: 0, boost: 1 };
  if (adv.gentle || (foe?.quirk === 'showoff' && fightQuestions === 0)) return { ...raw, finish: raw.boost };
  return raw;
}

/** Before each question slot: the hero's own smashes and the surprise boost. */
function makeMoments(r: () => number): Moment[] {
  const total = BOOSTS.reduce((t, b) => t + b.weight, 0);
  return Array.from({ length: QUESTIONS_AN_ADVENTURE }, () => {
    const autos = AUTO_BONKS.min + Math.floor(r() * (AUTO_BONKS.max - AUTO_BONKS.min + 1));
    let roll = r() * total;
    const boost = BOOSTS.find((b) => (roll -= b.weight) < 0) ?? BOOSTS[0];
    const finish = TOUGH.finish[Math.floor(r() * TOUGH.finish.length)];
    const counter = TOUGH.counter[Math.floor(r() * TOUGH.counter.length)];
    return { autos, boost: boost.times, finish, counter };
  });
}

/** One answer as the server marked it, and whether the special move was used on it. */
export interface Mark {
  right: boolean;
  special: boolean;
}

export type Outcome = 'won' | 'bonked';

/** What one answer did, for the fight screen. */
export interface Blow {
  slot: number;
  right: boolean;
  special: boolean;
  /** The hero's own bonks before the question popped up. */
  auto: number;
  /** The question's surprise damage boost (×2, ×3 or ×10). */
  boost: number;
  /** Damage to the monster from the answer (0 when wrong). */
  hit: number;
  /** Hearts the monster knocked off while the hero smashed before the question (never the last one). */
  swung: number;
  /** The monster bonked you back after the answer, and how many hearts that cost. */
  ouch: boolean;
  hurt: number;
  foeHp: number;
  hearts: number;
  /** The fight ended on this answer. */
  ended: Outcome | null;
  /** C3: this right answer knocked an Armoured monster's armour off instead of finishing it. */
  cracked?: boolean;
}

export interface FightResult {
  foe: Foe;
  trainer: boolean;
  outcome: Outcome;
  questions: number;
  rights: number;
  /** C3: stickers this fight gave (or a Thief took: negative). */
  stickers?: number;
}

export type Phase = 'fight' | 'trainer' | 'done';

export interface Replay {
  phase: Phase;
  /** Index of the fight now (into `foes`; the trainer is the last fight when it's on). */
  fight: number;
  /** The foe now (null when done). */
  foe: Foe | null;
  foeHp: number;
  hearts: number;
  maxHearts: number;
  specialUsed: boolean;
  /** Questions where the monster can't bonk you (Wool Whirlwind). */
  calm: number;
  /** Questions asked in this fight so far, and whether an Armoured monster still has its armour on (C3). */
  fightQuestions: number;
  armour: boolean;
  results: FightResult[];
  blows: Blow[];
  /** The next question's slot. */
  slot: number;
  /** Stars earned so far, and stickers. */
  stars: number;
  stickers: number;
  questDone: boolean;
  /** The trainer was met (only when the bar was full after the fights). */
  trainerMet: boolean;
  trainerWon: boolean;
}

export function trainerFoe(level: number): Foe {
  const t = trainerFor(level);
  return { id: `trainer-${level + 1}`, name: t?.name ?? 'Trainer', hp: foeHp(level, TRAINER_HITS), big: true };
}

function questDone(adv: Adventure, results: FightResult[]): boolean {
  const fights = results.filter((r) => !r.trainer);
  const q = adv.quest;
  if (q.kind === 'wins') return fights.filter((r) => r.outcome === 'won').length >= questTarget(q);
  if (q.kind === 'big' || q.kind === 'boss') return fights.some((r) => r.foe.big && r.outcome === 'won');
  const zone = zoneById(q.zone);
  const hunted = zone?.monsters[q.monster].id;
  return fights.filter((r) => r.foe.id === hunted && r.outcome === 'won').length >= questTarget(q);
}

/** The monster's hits on the hero while they smash, before a question: never the last heart. Tied up (Wool Whirlwind): none. */
export function monsterSwings(hearts: number, moment: Moment, tiedUp: boolean, asleep = false): number {
  if (!moment.autos || tiedUp || asleep) return 0;
  return Math.max(0, Math.min(MONSTER_SWINGS, hearts - 1));
}

/**
 * The hero's own smashes before a question. One question a fight (James, 27 Nov 2026): they wear the monster down until
 * the question's boosted smash is enough to finish it, so a right answer always wins the fight. Never the last smash.
 * Adventures from before moments (no autos) keep the old rules.
 */
export function autoSmash(power: number, foeHp: number, moment: Moment): number {
  if (!moment.autos) return 0;
  const own = Math.max(1, Math.round(power * AUTO_SHARE)) * moment.autos;
  // Rules 2: set up for the boost this question needs (a smaller boost leaves the monster standing).
  const toFinish = foeHp - Math.round(power * (moment.finish ?? moment.boost));
  return Math.max(0, Math.min(Math.max(own, toFinish), foeHp - 1));
}

/** Hearts at the start of a fight (or a trainer fight) in this adventure. */
export const startHearts = (adv: Pick<Adventure, 'rules'>, trainer: boolean) =>
  adv.rules === 2 ? (trainer ? TOUGH.trainerHearts : TOUGH.hearts) : trainer ? TRAINER_HEARTS : HEARTS;

/** Plays the adventure through the server's marks, in order. The fight screen and the server both use it. */
export function replay(adv: Adventure, marks: readonly Mark[]): Replay {
  const { power, cls, level, stars: startStars } = adv.start;
  const tough = adv.rules === 2;
  const heartsFor = (trainer: boolean) => startHearts(adv, trainer);
  const fresh = (foe: Foe, trainer: boolean, extraHearts = 0) => ({
    foe, foeHp: foe.hp, hearts: heartsFor(trainer) + extraHearts, maxHearts: heartsFor(trainer) + extraHearts, specialUsed: false, calm: 0,
    questions: 0, rights: 0, armour: foe.quirk === 'armoured',
  });
  let phase: Phase = adv.foes.length ? 'fight' : 'done';
  let fight = 0;
  let cur = adv.foes.length ? fresh(adv.foes[0], false) : null;
  const results: FightResult[] = [];
  const blows: Blow[] = [];
  let stars = 0;
  let stickers = 0;
  let done = false;
  let trainerMet = false;
  let trainerWon = false;

  const afterFights = () => {
    done = questDone(adv, results);
    if (done) stars += STARS.quest;
    // No trainer after a boss fight: the boss is the day's big moment.
    const barFull = adv.quest.kind !== 'boss' && level < MAX_LEVEL && startStars + stars >= starsToTrainer(level);
    if (barFull) {
      trainerMet = true;
      phase = 'trainer';
      cur = fresh(trainerFoe(level), true);
    } else {
      phase = 'done';
      cur = null;
    }
  };

  for (let slot = 0; slot < marks.length && cur && phase !== 'done'; slot++) {
    const mark = marks[slot];
    // The monster's swing lands while the hero smashes, before the answer (and so before any special move).
    const swung = monsterSwings(cur.hearts, adv.moments?.[slot] ?? { autos: 0, boost: 1 }, cur.calm > 0, cur.foe.quirk === 'sleepy' && cur.questions === 0);
    cur.hearts -= swung;
    const useSpecial = mark.special && !cur.specialUsed;
    if (useSpecial) cur.specialUsed = true;
    let times = 1;
    let shield = cur.calm > 0;
    if (useSpecial) {
      if (cls === 'knight') times = SPECIAL.knight.times;
      if (cls === 'dazzler') { times = SPECIAL.dazzler.times; shield = true; }
      if (cls === 'granny') { cur.calm = SPECIAL.granny.calmQuestions; shield = true; }
      if (cls === 'ninja') times = SPECIAL.ninja.times;
    }
    // The hero's own smashes first (never the last one: a question always finishes a monster) while the monster swings
    // back (never the hero's last heart), then the question.
    const moment = momentFor(adv, slot, cur.foe, cur.questions);
    const autoHit = autoSmash(power, cur.foeHp, moment);
    cur.foeHp -= autoHit;
    const hit = mark.right ? Math.round(power * moment.boost * times) : 0;
    cur.foeHp = Math.max(0, cur.foeHp - hit);
    // An Armoured monster's first finishing blow only knocks its armour off: it's left wobbling on 1, too dazed to smash back.
    const cracked = cur.armour && mark.right && cur.foeHp === 0;
    if (cracked) { cur.foeHp = 1; cur.armour = false; shield = true; }
    // Rules 2: a monster left standing smashes back (more after a wrong answer), and that can take the last heart.
    // The older rules: only a wrong answer smashes back.
    const hurt = shield ? 0 : tough ? (cur.foeHp > 0 ? (moment.counter ?? 1) + (mark.right ? 0 : WRONG_HEARTS) : 0) : mark.right ? 0 : WRONG_HEARTS;
    const ouch = hurt > 0;
    cur.hearts = Math.max(adv.gentle ? 1 : 0, cur.hearts - hurt);
    if (cur.calm > 0) cur.calm -= 1;
    cur.questions += 1;
    if (mark.right) cur.rights += 1;
    if (useSpecial && cls === 'ninja' && mark.right) stickers += SPECIAL.ninja.stickers;
    const ended: Outcome | null = cur.foeHp <= 0 ? 'won' : cur.hearts <= 0 ? 'bonked' : null;
    blows.push({ slot, right: mark.right, special: useSpecial, auto: autoHit, boost: moment.boost, hit, swung, ouch, hurt, foeHp: cur.foeHp, hearts: cur.hearts, ended, ...(cracked ? { cracked: true } : {}) });
    if (!ended) continue;
    const trainer = (phase as Phase) === 'trainer';
    // C3: golden monsters and Thieves give extra stickers when smashed; a Thief that wins pinches one (never in a gentle adventure).
    const fightStickers = trainer ? 0 : ended === 'won'
      ? STICKERS_A_WIN + (cur.foe.golden ? SURPRISES.goldenStickers : 0) + (cur.foe.quirk === 'thief' ? SURPRISES.thiefStickers : 0)
      : STICKERS_A_BONK - (cur.foe.quirk === 'thief' && !adv.gentle ? Math.min(stickers + STICKERS_A_BONK, SURPRISES.thiefPinch) : 0);
    results.push({ foe: cur.foe, trainer, outcome: ended, questions: cur.questions, rights: cur.rights, ...(trainer ? {} : { stickers: fightStickers }) });
    if (trainer) {
      trainerWon = ended === 'won';
      phase = 'done';
      cur = null;
      break;
    }
    stars += ended === 'won' ? STARS.win : STARS.bonked;
    stickers += fightStickers;
    // C3: something met on the way to the next fight.
    let extraHearts = 0;
    if (adv.event?.after === fight) {
      if (adv.event.kind === 'duckling') stars += SURPRISES.ducklingStars;
      if (adv.event.kind === 'chest') stickers += SURPRISES.chestStickers;
      if (adv.event.kind === 'picnic') extraHearts = SURPRISES.picnicHearts;
    }
    fight += 1;
    if (fight < adv.foes.length) cur = fresh(adv.foes[fight], false, extraHearts);
    else afterFights();
  }
  // No marks yet, and no fights at all: nothing to play.
  if (!adv.foes.length && phase !== 'done') phase = 'done';

  return {
    phase,
    fight: (phase as Phase) === 'trainer' ? adv.foes.length : fight,
    foe: cur?.foe ?? null,
    foeHp: cur?.foeHp ?? 0,
    hearts: cur?.hearts ?? 0,
    maxHearts: cur?.maxHearts ?? heartsFor(false),
    specialUsed: cur?.specialUsed ?? false,
    calm: cur?.calm ?? 0,
    fightQuestions: cur?.questions ?? 0,
    armour: cur?.armour ?? false,
    results,
    blows,
    slot: marks.length,
    stars,
    stickers,
    questDone: done,
    trainerMet,
    trainerWon,
  };
}

// ---------------------------------------------------------------- what it all earns

export interface Rewards {
  progress: Progress;
  starsEarned: number;
  levelUp: number | null;
  /** The pieces the chests gave (one for the quest, one for a trainer beaten). */
  gear: string[];
  stickers: number;
  points: number;
}

/** The pupil's progress after a finished adventure (the replay must be done), and what it earned. */
export function rewardsFor(before: Progress, r: Replay): Rewards {
  const p: Progress = { ...before, gear: { ...before.gear }, stats: { ...before.stats } };
  const fights = r.results.filter((x) => !x.trainer);
  const won = fights.filter((x) => x.outcome === 'won').length;
  p.stats.adventures += 1;
  p.stats.fightsWon += won;
  p.stats.fightsBonked += fights.length - won;
  p.stats.rights += r.results.reduce((s, x) => s + x.rights, 0);
  if (r.questDone) p.stats.quests += 1;
  let levelUp: number | null = null;
  const need = starsToTrainer(p.level);
  if (r.trainerWon) {
    p.stars = Math.max(0, p.stars + r.stars - need);
    p.level = Math.min(MAX_LEVEL, p.level + 1);
    p.stars = Math.min(p.stars, Math.max(0, starsToTrainer(p.level) - 1));
    p.stats.trainers += 1;
    levelUp = p.level;
  } else if (p.level >= MAX_LEVEL) {
    // C6: past level 10 the bar keeps filling, a Legend rank every LEGEND_STARS.
    const total = p.stars + r.stars;
    p.legend = (p.legend ?? 0) + Math.floor(total / LEGEND_STARS);
    p.stars = total % LEGEND_STARS;
  } else {
    p.stars = Math.min(need, p.stars + r.stars);
  }
  // The Monster Book: every monster smashed this adventure gets a tick.
  const book = { ...(before.book ?? {}) };
  for (const f of fights) if (f.outcome === 'won' && !f.foe.id.startsWith('boss-')) book[f.foe.id] = (book[f.foe.id] ?? 0) + 1;
  p.book = book;
  p.zonesDone = ZONES.filter((z) => [...z.monsters, z.big].every((m) => (book[m.id] ?? 0) > 0)).length;
  // C2: an adventure in a zone not opened yet came through Granny's Mystery Door.
  const zoneOf = fights[0] && ZONES.find((z) => [...z.monsters, z.big].some((m) => m.id === fights[0].foe.id));
  if (zoneOf && zoneOf.opens > before.level) p.stats.peeks = (p.stats.peeks ?? 0) + 1;
  const golds = fights.filter((f) => f.outcome === 'won' && f.foe.golden);
  if (golds.length) {
    const goldBook = { ...(before.goldBook ?? {}) };
    for (const f of golds) goldBook[f.foe.id] = (goldBook[f.foe.id] ?? 0) + 1;
    p.goldBook = goldBook;
  }
  const gear: string[] = [];
  const chests = (r.questDone ? 1 : 0) + (r.trainerWon ? 1 : 0);
  let extraStickers = 0;
  for (let i = 0; i < chests; i++) {
    const piece = chestPiece(p.chests);
    p.chests += 1;
    if (!piece) {
      extraStickers += 5;
      continue;
    }
    p.gear[piece.slot] = Math.max(p.gear[piece.slot], piece.tier);
    gear.push(`${piece.slot}-${piece.tier}`);
  }
  const stickers = r.stickers + extraStickers;
  p.stickers += stickers;
  const points = won * POINTS.fightWon + (r.questDone ? POINTS.quest : 0) + (r.trainerWon ? POINTS.trainer : 0);
  return { progress: p, starsEarned: r.stars, levelUp, gear, stickers, points };
}

/** Buys a shop item and wears it straight away. Null when it can't be bought (unknown, already owned, too few stickers). */
export function buyItem(before: Progress, id: string): Progress | null {
  const item = shopItem(id);
  const owned = before.owned ?? [];
  if (!item || owned.includes(item.id) || before.stickers < item.price) return null;
  return { ...before, stickers: before.stickers - item.price, owned: [...owned, item.id], [item.kind]: item.id };
}

/** Wears an owned hat or pet, or takes it off (null). Null when it isn't owned. */
export function wearItem(before: Progress, kind: ShopKind, id: string | null): Progress | null {
  if (id !== null) {
    const item = shopItem(id);
    if (!item || item.kind !== kind || !(before.owned ?? []).includes(id)) return null;
  }
  return { ...before, [kind]: id };
}
