/**
 * Reel Bay's extras (docs/plans/reel-expansion/PLAN.md): weather, tides, seasons, special looks (variants), baits and lures,
 * legends and their clues, notes in bottles, collection sets, Aunty Moana's daily request, crab races, the sea serpent,
 * tank decorations and boat looks. Everything here is worked out from a day, a clock or a seed, so the server decides and the
 * browser only shows it. Integers and + - * / only where a result counts (same numbers on Safari and in Deno).
 *
 * Exports (keep stable): Weather, WEATHERS, weatherFor(day, time), Tide, TideNow, tideAt(ms), Season, seasonOn(day), Variant,
 * VARIANTS, rollVariant(rng, id, ctx), monsterGrams(id, rng), BAITS, BAIT_IDS, baitLikes(bait, id), LEGENDS, LEGEND_CLUES,
 * Note, NOTES, MAP_PIECES, pickNote(seed, slot, owned, mapPieces), CatchSet, SETS, setDone(set, log, shinies), MoanaAsk,
 * moanaAsk(day, open), moanaMatches(ask, id, spot, time, grams), CRAB_SPEED, raceOrder(seed, crab, boosted), RACE_COINS,
 * RACES_A_DAY, serpentSeen(seed, spot), TANK_SIZE, MOANA_REWARD, CHEST_REWARD, SET_PEARLS.
 */
import type { SpotId, Time } from './config';
import { FISH, FISH_IDS, isFishy, isPoolCatch, kindOf, type BaitId, type CatchKind, type FishId } from './fish';
import { hashSeed, makeRng } from './rng';

// ---------------------------------------------------------------- weather

export type Weather = 'sun' | 'cloud' | 'rain' | 'wind' | 'fog';
export const WEATHERS: Record<Weather, { name: string; what: string }> = {
  sun: { name: 'Sunny', what: 'A calm, sunny day.' },
  cloud: { name: 'Cloudy', what: 'Grey and still.' },
  rain: { name: 'Rainy', what: 'Rain brings eels and river fish out.' },
  wind: { name: 'Windy', what: 'The wind blows rubbish and junk into the bay.' },
  fog: { name: 'Foggy', what: 'Spooky fog. Who knows what is out there?' },
};

/** The same weather for everyone on an NZ day; fog only in the morning or at night. */
export function weatherFor(day: string, time: Time): Weather {
  const r = makeRng(hashSeed(`weather:${day}`))();
  const w: Weather = r < 0.35 ? 'sun' : r < 0.6 ? 'cloud' : r < 0.75 ? 'rain' : r < 0.9 ? 'wind' : 'fog';
  return w === 'fog' && (time === 'day' || time === 'evening') ? 'cloud' : w;
}

/** How weather changes a catch's chance. */
export function weatherLikes(weather: Weather, id: FishId): number {
  const f = FISH[id];
  if (weather === 'rain' && ((f.habitat.river ?? 0) > 0 || id === 'conger' || id === 'moray')) return 1.5;
  if (weather === 'wind' && (kindOf(id) === 'junk' || kindOf(id) === 'trash')) return 1.6;
  if (weather === 'fog' && id === 'ghosteel') return 3;
  if (weather === 'fog' && id === 'mermaid') return 2;
  return 1;
}

// ---------------------------------------------------------------- tides

export type Tide = 'low' | 'rising' | 'high' | 'falling';
export interface TideNow {
  tide: Tide;
  /** 0 low water, 1 high water. */
  level: number;
  /** ms since 1970 of the next low and high water. */
  nextLow: number;
  nextHigh: number;
}
/** Half a lunar day: 12 h 25 min 12 s. */
const TIDE_MS = 44_712_000;
/** A low water (a made-up bay, so any start will do; 18 Dec 2026, 3 pm NZ). */
const TIDE_ANCHOR = Date.UTC(2026, 11, 18, 2, 0, 0);

export function tideAt(ms: number): TideNow {
  const into = (((ms - TIDE_ANCHOR) % TIDE_MS) + TIDE_MS) % TIDE_MS;
  const p = into / TIDE_MS;
  const level = p < 0.5 ? p * 2 : 2 - p * 2;
  const tide: Tide = level < 0.25 ? 'low' : level > 0.75 ? 'high' : p < 0.5 ? 'rising' : 'falling';
  const nextLow = ms + (TIDE_MS - into);
  const nextHigh = ms + (p < 0.5 ? TIDE_MS / 2 - into : TIDE_MS * 1.5 - into);
  return { tide, level, nextLow, nextHigh };
}

// ---------------------------------------------------------------- seasons

export type Season = 'christmas' | 'matariki' | 'spooky';
/** December: Santa hats. Matariki (about 15 June to 20 July): glowing fish at night. Late October: the pumpkin crab. */
export function seasonOn(day: string): Season | null {
  const m = Number(day.slice(5, 7));
  const d = Number(day.slice(8, 10));
  if (m === 12) return 'christmas';
  if ((m === 6 && d >= 15) || (m === 7 && d <= 20)) return 'matariki';
  if (m === 10 && d >= 20) return 'spooky';
  return null;
}

// ---------------------------------------------------------------- variants

export type Variant =
  | 'shiny' | 'albino' | 'blue' | 'black' | 'golden' | 'monster' | 'santa' | 'glow'
  | 'shell-plain' | 'shell-spotty' | 'shell-teacup' | 'shell-golden';
export const VARIANTS: Record<Variant, { name: string; rare: boolean }> = {
  shiny: { name: 'Shiny', rare: true },
  albino: { name: 'Albino', rare: true },
  blue: { name: 'Blue', rare: true },
  black: { name: 'Black', rare: true },
  golden: { name: 'Golden', rare: true },
  monster: { name: 'Monster', rare: true },
  santa: { name: 'Santa hat', rare: false },
  glow: { name: 'Glowing', rare: false },
  'shell-plain': { name: 'in a plain shell', rare: false },
  'shell-spotty': { name: 'in a spotty shell', rare: false },
  'shell-teacup': { name: 'in a teacup', rare: false },
  'shell-golden': { name: 'in a golden shell', rare: true },
};
export const VARIANT_IDS = Object.keys(VARIANTS) as Variant[];

/** The colour morphs: one fish each. */
const COLOURS: Partial<Record<FishId, Variant>> = { snapper: 'blue', kahawai: 'black', flounder: 'golden' };

export interface VariantContext {
  season: Season | null;
  time: Time;
  /** The class's Clean Bay meter is full today: rare looks twice as likely. */
  boost: boolean;
}

/** A catch's special look (or none). Uses the same number of rng calls every time (4). */
export function rollVariant(rng: () => number, id: FishId, ctx: VariantContext): Variant | undefined {
  const a = rng();
  const b = rng();
  const c = rng();
  const d = rng();
  const k = ctx.boost ? 2 : 1;
  if (id === 'hermit') return a < 0.6 ? 'shell-plain' : a < 0.85 ? 'shell-spotty' : a < 0.95 ? 'shell-teacup' : 'shell-golden';
  const living = isFishy(id) || isPoolCatch(id);
  if (!living || kindOf(id) === 'legend') return undefined;
  if (a < 0.01 * k) return 'shiny';
  if (b < (1 / 150) * k) return 'albino';
  const colour = COLOURS[id];
  if (colour && c < (1 / 40) * k) return colour;
  if (isFishy(id) && FISH[id].kg[1] >= 1 && d < (1 / 60) * k) return 'monster';
  if (ctx.season === 'christmas' && d > 0.75) return 'santa';
  if (ctx.season === 'matariki' && (ctx.time === 'night' || ctx.time === 'evening') && d > 0.75) return 'glow';
  return undefined;
}

/** A monster is 1.5 to 2 times the top weight. */
export function monsterGrams(id: FishId, rng: () => number): number {
  return Math.round(FISH[id].kg[1] * 1000 * (1.5 + 0.5 * rng()));
}

// ---------------------------------------------------------------- baits and lures

export const BAITS: Record<BaitId, { name: string; what: string; likes: Partial<Record<FishId, number>>; kinds?: Partial<Record<CatchKind, number>> }> = {
  plain: { name: 'Pipi bait', what: 'Good for most fish.', likes: {} },
  squid: { name: 'Squid strips', what: 'Big fish love it: snapper, hāpuku, ling and eels.', likes: { snapper: 1.5, hapuku: 1.6, bluenose: 1.5, ling: 1.6, gemfish: 1.4, conger: 1.5, moray: 1.5, schoolshark: 1.4 } },
  pilchard: { name: 'Pilchards', what: 'Sharks, kingfish and kahawai can smell them a long way off.', likes: { rig: 2, schoolshark: 2, mako: 2, elephantfish: 1.6, kingfish: 1.5, kahawai: 1.3 } },
  spinner: { name: 'Shiny spinner', what: 'Fast fish chase it: kahawai, trevally, mackerel, kingfish and tuna.', likes: { kahawai: 2, trevally: 2, mackerel: 2, piper: 1.6, kingfish: 1.6, albacore: 1.6 } },
  glow: { name: 'Glow lure', what: 'Shines in the dark for night fish and squid.', likes: { conger: 1.5, squid: 2, seaperch: 1.6, frostfish: 1.8, ribbonfish: 1.8, roughy: 1.6, longfin: 1.4 } },
  bread: { name: 'Bread', what: 'Small fish love bread, and you snag less junk.', likes: { mullet: 2, parore: 2, piper: 2, sprat: 1.6, yellowbelly: 1.6, spotty: 1.4 }, kinds: { junk: 0.5, trash: 0.5 } },
};
export const BAIT_IDS = Object.keys(BAITS) as BaitId[];

/** How a bait changes a catch's chance. A legend bites only on its own bait. */
export function baitLikes(bait: BaitId, id: FishId): number {
  const legendBait = FISH[id].bait;
  if (legendBait) return bait === legendBait ? 1 : 0;
  const b = BAITS[bait];
  return (b.likes[id] ?? 1) * (b.kinds?.[kindOf(id)] ?? 1);
}

// ---------------------------------------------------------------- legends

export const LEGENDS: FishId[] = ['goldie', 'ghosteel', 'moonfish', 'kingkahawai', 'bertha'];
/** The clue noticeboard on the wharf. */
export const LEGEND_CLUES: Record<string, string> = {
  goldie: 'Old Goldie swims in the Harbour at sunrise and sunset. She can smell pilchards from a mile away.',
  ghosteel: 'The Ghost Eel comes up the River Mouth at night, and it follows a glow lure. Foggy nights are best.',
  moonfish: 'The Moonfish rises in the Deep at night. They say it only takes squid strips.',
  kingkahawai: 'King Kahawai chases shiny spinners at the River Mouth in the morning and evening.',
  bertha: 'Big Bertha hides in the Shipwreck. Drop squid strips down to her any time, and hold on tight!',
};

// ---------------------------------------------------------------- notes in bottles

export interface Note {
  id: string;
  kind: 'joke' | 'riddle' | 'fact' | 'map' | 'tidemap';
  text: string;
  /** A riddle's answer (shown after a tap). */
  answer?: string;
}
export const NOTES: Note[] = [
  { id: 'tidemap', kind: 'tidemap', text: 'A tide map! It shows secret rock pools round the point. The Rock Pools are open.' },
  { id: 'map1', kind: 'map', text: 'Map piece 1 of 4: a dotted line starts at the wharf.' },
  { id: 'map2', kind: 'map', text: 'Map piece 2 of 4: the line goes past the big rock shaped like a whale.' },
  { id: 'map3', kind: 'map', text: 'Map piece 3 of 4: "Ten steps from the old pōhutukawa..."' },
  { id: 'map4', kind: 'map', text: 'Map piece 4 of 4: X marks the spot! Go fishing to find the treasure.' },
  { id: 'j1', kind: 'joke', text: 'What do you call a fish with no eyes?', answer: 'A fsh!' },
  { id: 'j2', kind: 'joke', text: 'Why are fish so smart?', answer: 'Because they live in schools.' },
  { id: 'j3', kind: 'joke', text: 'What did the sea say to the beach?', answer: 'Nothing, it just waved.' },
  { id: 'j4', kind: 'joke', text: 'Why did the crab never share?', answer: 'Because it was shellfish.' },
  { id: 'j5', kind: 'joke', text: 'What do sea monsters eat for lunch?', answer: 'Fish and ships.' },
  { id: 'j6', kind: 'joke', text: 'Which fish only swims at night?', answer: 'A starfish.' },
  { id: 'j7', kind: 'joke', text: 'How does an octopus go into battle?', answer: 'Well armed.' },
  { id: 'r1', kind: 'riddle', text: 'I have 8 arms and 3 hearts. What am I?', answer: 'An octopus.' },
  { id: 'r2', kind: 'riddle', text: 'I carry my house on my back, and I move when I grow. What am I?', answer: 'A hermit crab.' },
  { id: 'r3', kind: 'riddle', text: 'I come in twice a day and go out twice a day. What am I?', answer: 'The tide.' },
  { id: 'r4', kind: 'riddle', text: 'I have a mouth but never eat, a bed but never sleep. What am I?', answer: 'A river.' },
  { id: 'r5', kind: 'riddle', text: 'If 6 crabs each have 10 legs, how many legs is that?', answer: '60 legs.' },
  { id: 'r6', kind: 'riddle', text: 'A starfish has 5 arms. How many arms do 7 starfish have?', answer: '35 arms.' },
  { id: 'f1', kind: 'fact', text: 'The ocean covers about 71 out of every 100 parts of the Earth.' },
  { id: 'f2', kind: 'fact', text: 'Aotearoa has over 15,000 km of coastline.' },
  { id: 'f3', kind: 'fact', text: 'Some fish make sounds: they grunt, click and croak.' },
  { id: 'f4', kind: 'fact', text: 'Most of the oxygen we breathe comes from tiny plants in the sea.' },
  { id: 'f5', kind: 'fact', text: 'The deepest part of the ocean is about 11 km down.' },
  { id: 'f6', kind: 'fact', text: 'Hector’s dolphins live only in Aotearoa, and they are one of the smallest dolphins.' },
];
export const MAP_PIECES = ['map1', 'map2', 'map3', 'map4'];

/** What is in a bottle caught on this cast. Map pieces in order (about 1 bottle in 3) until the chest is found; then notes not yet read. */
export function pickNote(seed: string, slot: number, owned: readonly string[], mapPieces: number): string {
  const rng = makeRng(hashSeed(`${seed}:note:${slot}`));
  const r = rng();
  if (mapPieces < 4 && r < 0.35) return MAP_PIECES[mapPieces];
  const pool = NOTES.filter((n) => n.kind !== 'map' && n.kind !== 'tidemap');
  const fresh = pool.filter((n) => !owned.includes(n.id));
  const from = fresh.length > 0 ? fresh : pool;
  return from[Math.floor(rng() * from.length)].id;
}

// ---------------------------------------------------------------- collection sets

export interface CatchSet {
  id: string;
  name: string;
  ids: FishId[];
  /** For the Shinies set: shiny catches needed instead of kinds. */
  shinies?: number;
  coins: number;
}
/** Each set finished gives its coins and SET_PEARLS pearls. */
export const SET_PEARLS = 1;
export const SETS: CatchSet[] = [
  { id: 'wharf', name: 'Wharf set', ids: ['sprat', 'spotty', 'mullet', 'parore', 'mackerel', 'piper', 'squid', 'kahawai'], coins: 100 },
  { id: 'reef', name: 'Reef set', ids: ['moki', 'wrasse', 'butterfish', 'bluecod', 'maomao', 'leatherjacket', 'porae', 'goatfish'], coins: 150 },
  { id: 'river', name: 'River set', ids: ['yellowbelly', 'longfin', 'elephantfish', 'stingray', 'piper'], coins: 150 },
  { id: 'deep', name: 'Deep sea set', ids: ['hapuku', 'bluenose', 'albacore', 'ling', 'gemfish', 'ribbonfish', 'sunfish', 'frostfish', 'roughy'], coins: 300 },
  { id: 'pool', name: 'Rock pool set', ids: FISH_IDS.filter((id) => isPoolCatch(id) && !FISH[id].season), coins: 200 },
  { id: 'sharks', name: 'Sharks and rays set', ids: ['rig', 'schoolshark', 'elephantfish', 'stingray', 'eagleray', 'mako'], coins: 250 },
  { id: 'junk', name: 'Junk set', ids: FISH_IDS.filter((id) => kindOf(id) === 'junk'), coins: 100 },
  { id: 'shinies', name: 'Shinies set', ids: [], shinies: 5, coins: 300 },
];

export function setDone(set: CatchSet, log: Partial<Record<FishId, unknown>>, shinies: number): boolean {
  if (set.shinies) return shinies >= set.shinies;
  return set.ids.every((id) => log[id] !== undefined);
}

// ---------------------------------------------------------------- Aunty Moana's daily request

export interface MoanaAsk {
  id: string;
  text: string;
  n: number;
  kind?: CatchKind;
  fish?: FishId;
  spot?: SpotId;
  time?: Time;
  /** Grams or more. */
  grams?: number;
  /** What must be open: a spot or night. */
  needs?: SpotId | 'night';
}
export const MOANA_REWARD = { coins: 50, pearls: 1 };
export const MOANA_ASKS: MoanaAsk[] = [
  { id: 'fish5', text: 'Catch 5 fish for my fish and chips shop.', n: 5, kind: 'fish' },
  { id: 'snapper', text: 'I need a snapper for my nephew’s birthday.', n: 1, fish: 'snapper' },
  { id: 'kahawai', text: 'Bring me 2 kahawai for the smoker.', n: 2, fish: 'kahawai' },
  { id: 'trash2', text: 'Help me clean the bay: pick up 2 bits of rubbish.', n: 2, kind: 'trash' },
  { id: 'rocks3', text: 'Catch 3 things at the Rocks.', n: 3, spot: 'rocks' },
  { id: 'beach3', text: 'Catch 3 things at the Beach.', n: 3, spot: 'beach' },
  { id: 'big', text: 'Land a fish of 2 kg or more.', n: 1, kind: 'fish', grams: 2000 },
  { id: 'junk', text: 'My grandson lost a toy. Fish up any bit of junk!', n: 1, kind: 'junk' },
  { id: 'crabs', text: 'Find me 2 crabs in the Rock Pools.', n: 2, kind: 'crab', needs: 'pools' },
  { id: 'critters', text: 'Show me 3 rock pool critters.', n: 3, kind: 'critter', needs: 'pools' },
  { id: 'river', text: 'Catch 2 things at the River Mouth.', n: 2, spot: 'river', needs: 'river' },
  { id: 'harbour', text: 'Catch 3 fish in the Harbour.', n: 3, spot: 'harbour', needs: 'harbour' },
  { id: 'deep', text: 'Bring me a fish from the Deep.', n: 1, spot: 'deep', needs: 'deep' },
  { id: 'night', text: 'Catch 2 fish at night.', n: 2, kind: 'fish', time: 'night', needs: 'night' },
];

/** Today's request: the same pick for everyone on a day, from the ones this pupil can do. */
export function moanaAsk(day: string, open: (need: SpotId | 'night') => boolean): MoanaAsk {
  const can = MOANA_ASKS.filter((a) => !a.needs || open(a.needs));
  return can[hashSeed(`moana:${day}`) % can.length];
}

export function moanaMatches(ask: MoanaAsk, id: FishId, spot: SpotId, time: Time, grams: number): boolean {
  if (ask.fish && ask.fish !== id) return false;
  if (ask.kind && kindOf(id) !== ask.kind && !(ask.kind === 'fish' && kindOf(id) === 'legend')) return false;
  if (ask.spot && ask.spot !== spot) return false;
  if (ask.time && ask.time !== time) return false;
  if (ask.grams && grams < ask.grams) return false;
  return true;
}

// ---------------------------------------------------------------- crab races

/** How fast each crab runs (1 slow to 5 quick). */
export const CRAB_SPEED: Partial<Record<FishId, number>> = {
  hermit: 1, paddlecrab: 5, purplecrab: 4, hairycrab: 2, halfcrab: 3, spidercrab: 2, mudcrab: 3, redcrab: 4, pumpkincrab: 3,
};
/** Coins for 1st to 4th; only the day's first RACES_A_DAY races pay. */
export const RACE_COINS = [30, 15, 8, 4];
export const RACES_A_DAY = 3;
export const RACE_RIVALS = ['Pinchy', 'Sideways Sam', 'Captain Claws'];

/** Where your crab finishes (0 = first) and the race's lanes in finishing order ('you' or a rival's name). */
export function raceOrder(seed: string, crab: FishId, boosted: boolean): { place: number; order: string[]; times: number[] } {
  const rng = makeRng(hashSeed(`race:${seed}`));
  const runners = [
    { who: 'you', t: 10 - (CRAB_SPEED[crab] ?? 2) * 0.6 - (boosted ? 1.6 : 0) + rng() * 3 },
    ...RACE_RIVALS.map((who) => ({ who, t: 10 - (2 + rng() * 2.5) * 0.6 + rng() * 3 })),
  ];
  runners.sort((x, y) => x.t - y.t);
  return { place: runners.findIndex((r) => r.who === 'you'), order: runners.map((r) => r.who), times: runners.map((r) => Math.round(r.t * 100) / 100) };
}

// ---------------------------------------------------------------- sea serpent, tank, looks, rewards

/** The friendly sea serpent pops up on about 1 trip in 12 in the Harbour, the Deep or at the Shipwreck. */
export function serpentSeen(seed: string, spot: SpotId): boolean {
  if (spot !== 'harbour' && spot !== 'deep' && spot !== 'wreck') return false;
  return hashSeed(`serpent:${seed}`) % 12 === 0;
}

/** How many catches the home aquarium shows. */
export const TANK_SIZE = 6;
export const CHEST_REWARD = { coins: 250, pearls: 2 };
