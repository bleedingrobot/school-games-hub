/**
 * Egg Attack (docs/EGG-PLAN.md): every tuning number, the dinosaurs, the T-rexes, the lands and the 24 nests. The creatures, their
 * numbers and the T-rex types come from Egg Attack by Aik Kuypers (MIT); the nests, lands, powers, hats and the Egg Watch are ours.
 *
 * Distances are in the original's pixels (a screen is 270 high), times in steps of 1/60 second unless a name says otherwise.
 */
export const STEP_MS = 1000 / 60;
/** The ground's y. y goes down, so up in the air is less. */
export const G = 216;
/** The nest is at x = 0; wild creatures stay outside this, so nobody can chase one home. */
export const WILD_FROM = 470;
/** The furthest behind the room's clock a pupil's own dodge is judged (slow wifi): what they see is what counts. */
export const LAG_STEPS = 27;

export type Size = 'tiny' | 'small' | 'small-medium' | 'medium' | 'medium-large' | 'large' | 'giant' | 'titan';
export interface Dino {
  name: string;
  size: Size;
  hp: number;
  speed: number;
  damage: number;
  reach: number;
  w: number;
  h: number;
  /** prey runs away, defend is peaceful until bitten, hazard can't be shooed; the others fight. */
  role: 'raider' | 'guard' | 'prey' | 'defend' | 'hazard' | 'ambush' | 'water_guard';
  special: string;
  air: boolean;
  water: boolean;
  /** Which food it drops when it runs away (0: a snack that only cheers the baby up). */
  tier: number;
}
const dinos = {
  compsognathus: { name: 'Compsognathus', size: 'tiny', hp: 16, speed: 2.05, damage: 3, reach: 12, w: 14, h: 11, role: 'raider', special: 'steal', air: false, water: false, tier: 0 },
  velociraptor: { name: 'Velociraptor', size: 'small', hp: 34, speed: 2.25, damage: 7, reach: 16, w: 22, h: 16, role: 'raider', special: 'pounce', air: false, water: false, tier: 1 },
  dilophosaurus: { name: 'Dilophosaurus', size: 'small', hp: 38, speed: 1.75, damage: 6, reach: 16, w: 24, h: 17, role: 'raider', special: 'spit', air: false, water: false, tier: 2 },
  baryonyx: { name: 'Baryonyx', size: 'medium', hp: 62, speed: 1.85, damage: 10, reach: 22, w: 32, h: 22, role: 'guard', special: 'aquatic_fast', air: false, water: false, tier: 2 },
  carnotaurus: { name: 'Carnotaurus', size: 'medium-large', hp: 84, speed: 2.55, damage: 13, reach: 24, w: 38, h: 27, role: 'raider', special: 'sprint', air: false, water: false, tier: 3 },
  allosaurus: { name: 'Allosaurus', size: 'large', hp: 96, speed: 1.85, damage: 15, reach: 26, w: 44, h: 30, role: 'raider', special: 'none', air: false, water: false, tier: 3 },
  tyrannosaurus: { name: 'Rival T-Rex', size: 'giant', hp: 155, speed: 1.55, damage: 22, reach: 30, w: 52, h: 36, role: 'raider', special: 'roar', air: false, water: false, tier: 4 },
  giganotosaurus: { name: 'Giganotosaurus', size: 'giant', hp: 165, speed: 1.9, damage: 18, reach: 32, w: 56, h: 38, role: 'raider', special: 'bleed', air: false, water: false, tier: 4 },
  spinosaurus: { name: 'Spinosaurus', size: 'giant', hp: 160, speed: 1.75, damage: 19, reach: 31, w: 56, h: 40, role: 'raider', special: 'aquatic_boss', air: false, water: false, tier: 4 },
  dryosaurus: { name: 'Dryosaurus', size: 'small', hp: 20, speed: 2.1, damage: 0, reach: 10, w: 20, h: 14, role: 'prey', special: 'bush_hide', air: false, water: false, tier: 1 },
  gallimimus: { name: 'Gallimimus', size: 'small-medium', hp: 28, speed: 2.75, damage: 0, reach: 12, w: 26, h: 20, role: 'prey', special: 'dash_flee', air: false, water: false, tier: 3 },
  pachycephalosaurus: { name: 'Pachycephalosaurus', size: 'small-medium', hp: 46, speed: 2.15, damage: 9, reach: 18, w: 26, h: 19, role: 'guard', special: 'ram_stun', air: false, water: false, tier: 3 },
  iguanodon: { name: 'Iguanodon', size: 'medium', hp: 58, speed: 1.75, damage: 9, reach: 20, w: 32, h: 22, role: 'defend', special: 'thumb_spike', air: false, water: false, tier: 1 },
  parasaurolophus: { name: 'Parasaurolophus', size: 'medium', hp: 50, speed: 2, damage: 4, reach: 18, w: 34, h: 24, role: 'prey', special: 'herd_call', air: false, water: false, tier: 1 },
  ankylosaurus: { name: 'Ankylosaurus', size: 'medium-large', hp: 95, speed: 1.15, damage: 15, reach: 24, w: 38, h: 22, role: 'defend', special: 'armor_club', air: false, water: false, tier: 2 },
  stegosaurus: { name: 'Stegosaurus', size: 'large', hp: 88, speed: 1.25, damage: 14, reach: 26, w: 44, h: 28, role: 'defend', special: 'tail_bleed', air: false, water: false, tier: 2 },
  triceratops: { name: 'Triceratops', size: 'large', hp: 105, speed: 1.85, damage: 16, reach: 26, w: 44, h: 28, role: 'guard', special: 'horn_charge', air: false, water: false, tier: 3 },
  diplodocus: { name: 'Diplodocus', size: 'titan', hp: 170, speed: 0.95, damage: 14, reach: 42, w: 72, h: 38, role: 'defend', special: 'tail_whip', air: false, water: false, tier: 2 },
  brachiosaurus: { name: 'Brachiosaurus', size: 'titan', hp: 9999, speed: 0.65, damage: 20, reach: 30, w: 64, h: 58, role: 'hazard', special: 'stomp', air: false, water: false, tier: 0 },
  microraptor: { name: 'Microraptor', size: 'tiny', hp: 18, speed: 2.35, damage: 5, reach: 14, w: 16, h: 12, role: 'ambush', special: 'canopy_drop', air: true, water: false, tier: 0 },
  pteranodon: { name: 'Pteranodon', size: 'medium', hp: 32, speed: 2.45, damage: 8, reach: 18, w: 32, h: 18, role: 'raider', special: 'swoop', air: true, water: false, tier: 2 },
  plesiosaurus: { name: 'Plesiosaurus', size: 'medium', hp: 68, speed: 2, damage: 12, reach: 26, w: 38, h: 22, role: 'water_guard', special: 'water_lunge', air: false, water: true, tier: 4 },
  quetzalcoatlus: { name: 'Quetzalcoatlus', size: 'giant', hp: 92, speed: 2.2, damage: 15, reach: 28, w: 54, h: 34, role: 'raider', special: 'snatch_food', air: true, water: false, tier: 4 },} satisfies Record<string, Dino>;
export type Kind = keyof typeof dinos;
export const DINOS: Record<Kind, Dino> = dinos;
export const KINDS = Object.keys(dinos) as Kind[];

/** Every attack is a wind-up (with a "!"), the strike, then a rest when the creature is wide open. By size unless a move says. */
export const WIND: Record<Size, number> = { tiny: 26, small: 28, 'small-medium': 30, medium: 32, 'medium-large': 36, large: 40, giant: 46, titan: 48 };
export const RECO: Record<Size, number> = { tiny: 30, small: 30, 'small-medium': 32, medium: 34, 'medium-large': 38, large: 42, giant: 48, titan: 48 };
/** These flinch: a bite during the wind-up stops their attack. */
export const LIGHT: Partial<Record<Size, boolean>> = { tiny: true, small: true, 'small-medium': true, medium: true };
export type Move = 'bite' | 'sweep' | 'stomp' | 'roar' | 'spit' | 'pounce' | 'charge' | 'dive' | 'lunge';
export const MOVES: Record<Move, { wind: number; strike: number; reco: number; cd: number }> = {
  bite: { wind: 0, strike: 8, reco: 0, cd: 16 },
  sweep: { wind: 46, strike: 8, reco: 60, cd: 20 },
  stomp: { wind: 34, strike: 8, reco: 40, cd: 120 },
  roar: { wind: 46, strike: 8, reco: 40, cd: 30 },
  spit: { wind: 32, strike: 8, reco: 30, cd: 60 },
  pounce: { wind: 28, strike: 60, reco: 40, cd: 40 },
  charge: { wind: 42, strike: 70, reco: 50, cd: 50 },
  dive: { wind: 38, strike: 45, reco: 50, cd: 60 },
  lunge: { wind: 42, strike: 8, reco: 60, cd: 40 },
};
/** Share of a bite a boss feels, except while it rests or is dizzy. */
export const BOSS_ARMOUR = 0.3;
/** How far a creature's bite reaches from its middle. */
export const hitRange = (d: Dino) => d.reach + Math.round(d.w * 0.3) + 8;

export type RexId = 'rex' | 'dash' | 'brick' | 'chomp' | 'mule' | 'hop' | 'reach' | 'mender' | 'frost' | 'goldie';
export interface Rex {
  id: RexId;
  name: string;
  about: string;
  hp: number;
  speed: number;
  bite: number;
  reach: number;
  /** Share of its speed with food in its mouth. */
  carry: number;
  jump: number;
  /** Heals anywhere, not only at the nest. */
  heals: boolean;
  /** Share of the usual rest after a knock-out. */
  back: number;
  /** How long its Mega Roar leaves creatures dizzy. */
  roar: number;
  col: string;
}
const rex = (id: RexId, name: string, about: string, col: string, more: Partial<Rex> = {}): Rex => ({ id, name, about, col, hp: 110, speed: 1, bite: 22, reach: 1, carry: 0.8, jump: 1, heals: false, back: 1, roar: 1, ...more });
/** Two to start with; the baby you raise in each land grows up and joins the family. */
export const REXES: readonly Rex[] = [
  rex('rex', 'Rex', 'Good at everything', '#948034'),
  rex('dash', 'Dash', 'The fastest runner', '#e07a28', { hp: 85, speed: 1.22, bite: 18 }),
  rex('brick', 'Brick', 'Tough as a rock', '#7a8e80', { hp: 170, speed: 0.88 }),
  rex('hop', 'Hop', 'Jumps sky high', '#9a62d8', { hp: 95, speed: 1.05, bite: 21, jump: 1.25 }),
  rex('mule', 'Mule', 'Carries food at full speed', '#e4d49c', { speed: 1.03, bite: 20, carry: 1.05 }),
  rex('reach', 'Reach', 'Chomps from far away', '#2a9c94', { hp: 95, bite: 19, reach: 1.6 }),
  rex('mender', 'Mender', 'Gets better anywhere', '#3a78b8', { hp: 105, bite: 20, heals: true, back: 0.5 }),
  rex('chomp', 'Chomp', 'The biggest chomp', '#c8463a', { hp: 100, speed: 0.98, bite: 30 }),
  rex('frost', 'Frost', 'A roar that lasts and lasts', '#9fdcff', { hp: 110, bite: 23, roar: 1.6 }),
  rex('goldie', 'Goldie', 'The champion of the valley', '#ffcf3a', { hp: 135, speed: 1.1, bite: 26, reach: 1.15, carry: 0.95, jump: 1.1 }),
];
export const STARTERS = 2;
export const rexOf = (id: unknown): Rex => REXES.find((r) => r.id === id) ?? REXES[0];

export const REX = {
  /** Steps a second it runs, how it jumps and falls. */
  run: 2.45, jump: 5.3, fall: 0.28,
  /** One chomp, and the wait before the next. */
  bite: 15, biteAt: 11, biteEvery: 22,
  /** Safe after being hurt, and how long a knock-out lasts. */
  safe: 40, down: 210,
  /** How near food has to be to pick it up, and how near the nest to feed it. */
  pick: 20, feed: 30,
};
/** The computer partner: it bites a little slower than a pupil can, and rests between trips for food. */
export const PARTNER = { biteEvery: 50, rest: 300 };
/** What the questions win: a bubble that soaks up hits, and a Mega Roar. */
export const BUBBLE_HITS = 3;
export const ROAR = { reach: 190, dizzy: 130, bossDizzy: 110, push: 3.4 };

export const BABY = { happy: 100, worst: 14, safe: 26, snack: 7, meal: 4, hurt: 1.5 };
/** Raiders that head straight for the baby and won't be drawn off by a T-rex. */
export const SLY = 0.65;
/** Raiders grow a little stronger, and hit harder, from nest to nest. */
export const threat = (nest: number) => (nest < 0 ? 1 : 1 + 0.55 * (1 - Math.exp(-nest / 7)) + nest * 0.006);
export const COUNT_MS = 2200;
/** After the questions, the longest wait for both to close their question. */
export const SET_MS = 7000;
export const DONE_MS = 4200;
export const LOST_MS = 2600;
export const BOSS_WARN = 170;
export const RAID_WARN = 110;

export type LandId = 'meadow' | 'jungle' | 'river' | 'swamp' | 'mushroom' | 'dunes' | 'crag' | 'canyon' | 'coast' | 'volcano';
export interface Land { name: string; sky: string; ground: string; grass: string; accent: string; wet?: { col: string; foam: string } }
export const LANDS: Record<LandId, Land> = {
  meadow: { name: 'Fern Meadow', sky: '#3b6ea5', ground: '#5c4328', grass: '#4ca638', accent: '#78cc4c' },
  jungle: { name: 'Deep Jungle', sky: '#183834', ground: '#3e3222', grass: '#2d7a3e', accent: '#52a849' },
  river: { name: 'River Delta', sky: '#3878a8', ground: '#5a4a32', grass: '#449e48', accent: '#5bc0be', wet: { col: '#2a7694', foam: '#74c8dc' } },
  swamp: { name: 'Misty Swamp', sky: '#24302c', ground: '#38462c', grass: '#4f6b38', accent: '#6d8c49', wet: { col: '#2d523a', foam: '#5a8a62' } },
  mushroom: { name: 'Mushroom Forest', sky: '#162044', ground: '#2a2845', grass: '#26688a', accent: '#4ce8e0' },
  dunes: { name: 'Scorched Dunes', sky: '#6b3b1e', ground: '#b8843e', grass: '#dca959', accent: '#8c5a2b' },
  crag: { name: 'Crag Field', sky: '#3a2622', ground: '#38343a', grass: '#594a42', accent: '#e06830' },
  canyon: { name: 'Bone Canyon', sky: '#3d1c2e', ground: '#6e3528', grass: '#9c4f35', accent: '#d8ccb8' },
  coast: { name: 'Sea Coast', sky: '#2c5d7c', ground: '#9c8a5e', grass: '#baa874', accent: '#3a9ec4', wet: { col: '#24688e', foam: '#7ed6ea' } },
  volcano: { name: 'Volcano Top', sky: '#301010', ground: '#3a2626', grass: '#7a3a26', accent: '#ff8a3a' },
};
/** Who lives in each land, besides the snack left lying there. */
const WILD: Record<LandId, readonly Kind[]> = {
  meadow: ['dryosaurus'], volcano: [],
  jungle: ['dryosaurus', 'iguanodon', 'dryosaurus'], river: ['parasaurolophus', 'dryosaurus', 'iguanodon'],
  swamp: ['diplodocus', 'baryonyx', 'dryosaurus'], mushroom: ['stegosaurus', 'ankylosaurus', 'dryosaurus'],
  dunes: ['gallimimus', 'triceratops', 'gallimimus'], crag: ['pachycephalosaurus', 'gallimimus', 'triceratops'],
  canyon: ['gallimimus', 'brachiosaurus', 'parasaurolophus'], coast: ['parasaurolophus', 'plesiosaurus', 'iguanodon'],
};
export const wildOf = (land: LandId) => WILD[land];

export type Bonus = 'quick' | 'fetch' | 'steady' | 'shoo';
export interface Nest {
  name: string;
  /** The land round the nest, and to its left and right. */
  land: LandId;
  left: LandId;
  right: LandId;
  /** How far the world goes each way. */
  half: number;
  /** An egg to guard for so many seconds, or a baby that needs so many meals. */
  guard?: number;
  meals?: number;
  /** How the baby looks before and after (0 the egg, 4 grown up). */
  baby: 0 | 1 | 2;
  /** Raids, one picked each time, and the seconds between them. */
  raids: readonly (readonly Kind[])[];
  gap: number;
  /** The boss: each leader and how many times its usual strength it has, and its helpers. */
  lead: readonly (readonly [Kind, number])[];
  pack: readonly Kind[];
  bonus: Bonus;
  /** For the bonus star: seconds of play, meals fetched, or creatures shooed yourself. */
  goal: number;
  /** One line before it starts. */
  says: string;
}
type Row = [name: string, need: number, raids: Kind[][], gap: number, lead: [Kind, number][], pack: Kind[], bonus: Bonus, goal: number, says: string];
const c = 'compsognathus', v = 'velociraptor', d = 'dilophosaurus', p = 'pteranodon', a = 'allosaurus', q = 'quetzalcoatlus', m = 'microraptor', t = 'carnotaurus';
/** Eight lands, three nests each: guard the egg, feed the hatchling, then feed the youngster and meet the big boss. */
const ROWS: readonly { land: LandId; left: LandId; right: LandId; half: number; nests: [Row, Row, Row] }[] = [
  { land: 'meadow', left: 'jungle', right: 'river', half: 1050, nests: [
    ['First Egg', 32, [[c], [c, c]], 8, [[v, 7]], [c], 'shoo', 3, 'Chomp the little ones before they reach the egg!'],
    ['Baby’s Breakfast', 4, [[c, c]], 22, [[d, 8]], [c, c], 'fetch', 2, 'The baby is hungry. Bring food from the jungle and the river.'],
    ['Raptor Pack', 5, [[c, c], [v]], 14, [[v, 17]], [v, c, c], 'quick', 90, 'Raptors pounce! Jump when you see the red mark.'],
  ] },
  { land: 'jungle', left: 'jungle', right: 'swamp', half: 1100, nests: [
    ['Leafy Nest', 40, [[c, c], [v], [c, c, c]], 9, [[p, 14]], [c, c], 'shoo', 5, 'This boss flies. Jump up and chomp it!'],
    ['Jungle Lunch', 5, [[v], [d], [c, c, c]], 14, [['baryonyx', 9]], [v], 'steady', 0, 'Some dinosaurs spit goo. Jump over it, or chomp it!'],
    ['Horned Runner', 5, [[v, c], [d, c]], 14, [[t, 8]], [d], 'quick', 92, 'It charges! Jump over it, then chomp while it is dizzy.'],
  ] },
  { land: 'river', left: 'river', right: 'coast', half: 1100, nests: [
    ['Reed Nest', 45, [[d], [v, c], [p]], 9, [[d, 11], [d, 11]], [], 'shoo', 4, 'Two bosses, one from each side. Take one each!'],
    ['Fish for Tea', 6, [[p], [v, c], [d, c]], 14, [['baryonyx', 13]], [c, c, c], 'fetch', 3, 'Splash! Water slows you down.'],
    ['The Big Sail', 6, [[v, v], [p], [d, c]], 14, [['spinosaurus', 6.5]], [c, c], 'quick', 140, 'Its tail sweeps both sides. Jump!'],
  ] },
  { land: 'swamp', left: 'swamp', right: 'mushroom', half: 1150, nests: [
    ['Foggy Egg', 50, [[d, d], [p], [v, c, c]], 10, [[q, 7]], [m], 'shoo', 5, 'Look up! It dives from the mist.'],
    ['Muddy Munch', 6, [[d, c], [v, v], [p]], 14, [[a, 9]], [c, c], 'steady', 0, 'Long-necks look slow. Watch out for their tails!'],
    ['King of the Swamp', 6, [[d, d], [v, v], [p, c]], 14, [['spinosaurus', 7.5]], [d], 'quick', 135, 'The sail-back is back, and it brought a friend.'],
  ] },
  { land: 'mushroom', left: 'mushroom', right: 'jungle', half: 1150, nests: [
    ['Glowing Egg', 50, [[v, v], [p, c], [d, d]], 9, [[v, 15], [v, 15]], [c, c], 'shoo', 7, 'Raptor twins! They pounce from both sides.'],
    ['Mushroom Soup', 6, [[p, p], [v, v], [d, d]], 14, [[t, 10]], [v], 'fetch', 3, 'Spiky ones only mind if you chomp them first.'],
    ['The Loudest Roar', 7, [[v, v, c], [p, p]], 14, [['tyrannosaurus', 6]], [], 'quick', 135, 'When it takes a deep breath, run or jump!'],
  ] },
  { land: 'dunes', left: 'dunes', right: 'canyon', half: 1200, nests: [
    ['Sandy Egg', 55, [[t], [v, v], [d, d]], 10, [[t, 7], [t, 7]], [], 'shoo', 4, 'Two chargers! Jump, and they skid.'],
    ['Desert Dinner', 7, [[t], [p, p], [v, v]], 14, [[a, 10]], [p], 'steady', 0, 'These ones run fast, but they get puffed.'],
    ['Giant of the Sands', 7, [[t, c], [v, v, c], [p, p]], 16, [['giganotosaurus', 6.5]], [v], 'quick', 175, 'So big! Chomp only when it stops for a rest.'],
  ] },
  { land: 'crag', left: 'crag', right: 'coast', half: 1200, nests: [
    ['Rocky Egg', 55, [[p, p], [t], [a]], 10, [[p, 14], [p, 14]], [d], 'shoo', 4, 'Wings on both sides!'],
    ['Stony Supper', 7, [[a], [p, p], [d, d, c]], 14, [['pachycephalosaurus', 18]], ['pachycephalosaurus'], 'fetch', 4, 'Bonk! Their heads are hard as rocks.'],
    ['Sail and Sky', 7, [[a, c], [t], [p, p]], 19, [['spinosaurus', 7]], [p], 'quick', 165, 'One from the sea and one from the sky.'],
  ] },
  { land: 'volcano', left: 'canyon', right: 'crag', half: 1200, nests: [
    ['Warmest Egg', 60, [[a], [t, c], [v, v, c]], 10, [[a, 7.5], [a, 7.5]], [], 'shoo', 6, 'The volcano keeps the egg warm. You keep it safe!'],
    ['Lava Lunch', 7, [[a, c], [t, c], [p, p]], 16, [['triceratops', 10]], [p], 'steady', 0, 'Three horns, one big charge.'],
    ['Kings of the Valley', 7, [[a, c], [t, c], [p, p]], 19, [['tyrannosaurus', 4.1], ['giganotosaurus', 4.1]], [], 'quick', 150, 'The two biggest bosses. You can do it, together!'],
  ] },
];
export const NESTS: readonly Nest[] = ROWS.flatMap(({ land, left, right, half, nests }) => nests.map(([name, need, raids, gap, lead, pack, bonus, goal, says], i): Nest => ({
  name, land, left, right, half, baby: i as 0 | 1 | 2, ...(i === 0 ? { guard: need } : { meals: need }), raids, gap, lead, pack, bonus, goal, says,
})));
export const LAND_OF_THREE = (nest: number) => Math.floor(nest / 3);
export const bonusWords = (n: Nest): string => ({
  quick: `Do it in ${Math.floor(n.goal / 60)}:${String(n.goal % 60).padStart(2, '0')} of play`,
  fetch: `Bring ${n.goal} meals yourself`,
  steady: 'Never get knocked out',
  shoo: `Shoo ${n.goal} dinosaurs yourself`,
})[n.bonus];
/** The baby stays at least this happy for the second star. */
export const HAPPY_STAR = 70;

/** After each loss at a nest it plays a little softer next time, up to this many steps. */
export const SOFTEST = 3;
/** Strength of creatures' health and hits at a softness. */
export const softness = (steps: number) => 1 - 0.13 * Math.max(0, Math.min(SOFTEST, Math.floor(steps) || 0));

/** The Egg Watch: waves that never stop. Who can be in a wave, what each counts, and from which wave it comes. */
export const WATCH = {
  opensAfter: 3, half: 700, breakEvery: 4, bossEvery: 5, rest: 100,
  points: (wave: number) => 2 + wave * 1.7,
  most: 9, stronger: 0.06,
  who: [[c, 1, 1], [v, 2.2, 1], [d, 2.4, 3], [p, 2.6, 4], [t, 4.5, 6], [a, 5, 8], [q, 6, 11], ['giganotosaurus', 9, 15]] as readonly (readonly [Kind, number, number])[],
  bosses: [v, t, a, 'spinosaurus', 'tyrannosaurus', 'giganotosaurus'] as readonly Kind[],
};

/** Hats, by stars. Looks only. */
export const HATS: readonly { id: string; name: string; stars: number }[] = [
  { id: 'none', name: 'No hat', stars: 0 },
  { id: 'cap', name: 'Red Cap', stars: 3 },
  { id: 'leaf', name: 'Leaf', stars: 8 },
  { id: 'bow', name: 'Big Bow', stars: 14 },
  { id: 'egg', name: 'Eggshell', stars: 20 },
  { id: 'party', name: 'Party Hat', stars: 27 },
  { id: 'flower', name: 'Flower', stars: 34 },
  { id: 'chef', name: 'Chef Hat', stars: 42 },
  { id: 'wizard', name: 'Wizard', stars: 51 },
  { id: 'viking', name: 'Horns', stars: 60 },
  { id: 'crown', name: 'Crown', stars: 72 },
];

/** The first nests are open; after them this many new ones open each day (Unlimited today lifts it). */
export const OPEN_AT_START = 4;
export const NEW_NESTS_A_DAY = 1;
