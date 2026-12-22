/**
 * Dodgeball Duel (docs/DODGE-PLAN.md): every tuning number, the animals, the courts and the League. From Dodgeball Duel by
 * Multiplayer Agent (MIT); the League, the animals, the courts and the powers are ours.
 */

/** Distances are in court units, times in ms, speeds in units a second. x runs along the court (the line is x = 0). */
export const COURT = { halfL: 550, halfW: 310 };
export const PLAYER_R = 18;
export const BALL_R = 11;
/** How far past a body a loose ball can be scooped up. */
export const REACH = 12;
export const RUN = 300;
export const ACCEL = 2400;
export const THROW = 760;
/** A thrown ball flies this long before it is just a rolling ball. */
export const LIVE_MS = 1250;
/** One press of Catch holds the hands out this long, and how often it can be pressed. */
export const CATCH_MS = 420;
export const CATCH_EVERY = 900;
/** Share of your speed with your hands out. */
export const CATCH_SLOW = 0.45;
/** A ball held this long is dropped, so nobody can hold on to all of them. */
export const HOLD_MS = 6000;
/** Out: this long before the pupil becomes the next team-mate. */
export const SWAP_MS = 900;
/** Safe for a moment after a shield pops or coming back from the bench. */
export const SAFE_MS = 700;
/** The furthest behind the room's clock a pupil's own dodge is judged (slow wifi): what they see is what counts. */
export const LAG_MS = 450;

export const TEAM = 4;
export const ROUNDS_TO_WIN = 2;
export const COUNT_MS = 2600;
export const ROUND_MS = 60_000;
/** Level when the clock runs out: this much longer, and the next one out settles it. */
export const EXTRA_MS = 20_000;
export const POINT_MS = 3000;
/** After the questions, the longest wait for both to close their question. */
export const SET_MS = 7000;

export type CourtId = 'gym' | 'beach' | 'park' | 'ice' | 'space';
export interface CourtKind {
  id: CourtId;
  name: string;
  about: string;
  balls: number;
  /** How fast a rolling ball slows. */
  drag: number;
  accel: number;
  /** Thrown balls bounce off this many walls and are still in play. */
  bounces: number;
  /** Boxes to hide behind: middle x, y and half their size. */
  boxes: readonly (readonly [number, number, number])[];
}
export const COURTS: readonly CourtKind[] = [
  { id: 'gym', name: 'School Gym', about: 'A plain wooden floor and five balls.', balls: 5, drag: 1.8, accel: ACCEL, bounces: 0, boxes: [] },
  { id: 'beach', name: 'Sunny Beach', about: 'Seven balls, so look out!', balls: 7, drag: 3.2, accel: ACCEL, bounces: 0, boxes: [] },
  { id: 'park', name: 'Crate Park', about: 'Hide behind the crates.', balls: 5, drag: 1.8, accel: ACCEL, bounces: 0, boxes: [[-250, -130, 34], [-250, 130, 34], [250, -130, 34], [250, 130, 34]] },
  { id: 'ice', name: 'Ice Rink', about: 'Slippery! Start turning early.', balls: 5, drag: 0.7, accel: 620, bounces: 0, boxes: [] },
  { id: 'space', name: 'Space Dome', about: 'Balls bounce off the walls and keep going.', balls: 5, drag: 1.4, accel: ACCEL, bounces: 1, boxes: [] },
];
export const courtOf = (id: unknown): CourtKind => COURTS.find((c) => c.id === id) ?? COURTS[0];

/** How good a computer player is. */
export interface Skill {
  /** Share of a pupil's running speed. */
  run: number;
  /** How far off it aims, and how long it holds a ball first. */
  miss: number;
  wait: number;
  /** Chance it notices a ball coming, and that it then tries to catch it. */
  dodge: number;
  grab: number;
  /** Share of the full throwing speed. */
  arm: number;
}
/** Team-mates, and the computer that steps in when a friend's wifi drops. */
export const MATE: Skill = { run: 0.8, miss: 62, wait: 1100, dodge: 0.6, grab: 0.2, arm: 0.92 };
export const STAND_IN: Skill = { run: 0.86, miss: 50, wait: 900, dodge: 0.7, grab: 0.25, arm: 1 };

export const QUICK_SECS = 75;
export type Bonus = 'catch1' | 'catch2' | 'outs3' | 'outs5' | 'left3' | 'left2' | 'quick';
export const BONUS: Record<Bonus, string> = {
  catch1: 'Catch a ball yourself',
  catch2: 'Catch 2 balls yourself',
  outs3: 'Get 3 players out yourself',
  outs5: 'Get 5 players out yourself',
  left2: 'Win the last round with 2 or more still in',
  left3: 'Win the last round with 3 or more still in',
  quick: `Win in under ${QUICK_SECS} seconds of play`,
};

export interface Rival {
  /** Its animal too: beat them and you can play as them. */
  id: string;
  name: string;
  court: CourtId;
  players: number;
  skill: Skill;
  /** How many of its players start each round with a shield. */
  shield: number;
  bonus: Bonus;
  /** One line before the match. */
  says: string;
}
const s = (run: number, miss: number, wait: number, dodge: number, grab: number, arm: number): Skill => ({ run, miss, wait, dodge, grab, arm });
/** The League: four teams on each court, the last of them its champions. */
export const LEAGUE: readonly Rival[] = [
  { id: 'duck', name: 'Puddle Ducks', court: 'gym', players: 3, skill: s(0.55, 130, 2400, 0.2, 0, 0.6), shield: 0, bonus: 'outs3', says: 'Quack! Is this the swimming pool?' },
  { id: 'pig', name: 'Muddy Pigs', court: 'gym', players: 4, skill: s(0.58, 120, 2200, 0.25, 0.04, 0.64), shield: 0, bonus: 'catch1', says: 'We only came for the snacks.' },
  { id: 'rabbit', name: 'Hoppity Rabbits', court: 'gym', players: 4, skill: s(0.85, 115, 2000, 0.45, 0.05, 0.64), shield: 0, bonus: 'left2', says: 'Catch us if you can!' },
  { id: 'bear', name: 'Big Bears', court: 'gym', players: 4, skill: s(0.58, 100, 1900, 0.2, 0.1, 0.74), shield: 3, bonus: 'outs5', says: 'Hugs after the game. Not before.' },
  { id: 'seal', name: 'Splashy Seals', court: 'beach', players: 4, skill: s(0.65, 100, 1800, 0.35, 0.18, 0.7), shield: 0, bonus: 'catch1', says: 'We balance balls on our noses.' },
  { id: 'gull', name: 'Chip Gulls', court: 'beach', players: 5, skill: s(0.82, 112, 1700, 0.4, 0.06, 0.7), shield: 0, bonus: 'outs5', says: 'Mine! Mine! That ball is mine!' },
  { id: 'turtle', name: 'Shelly Turtles', court: 'beach', players: 4, skill: s(0.5, 85, 1700, 0.15, 0.2, 0.78), shield: 3, bonus: 'left2', says: 'Slow and steady wins… eventually.' },
  { id: 'shark', name: 'Smiley Sharks', court: 'beach', players: 4, skill: s(0.84, 76, 1400, 0.5, 0.14, 0.84), shield: 0, bonus: 'quick', says: 'So many teeth. So friendly.' },
  { id: 'monkey', name: 'Cheeky Monkeys', court: 'park', players: 4, skill: s(0.88, 84, 1400, 0.55, 0.22, 0.8), shield: 0, bonus: 'catch2', says: 'We hid a banana in the crates.' },
  { id: 'fox', name: 'Sneaky Foxes', court: 'park', players: 4, skill: s(0.86, 84, 1450, 0.58, 0.1, 0.82), shield: 0, bonus: 'left2', says: 'You can’t see us. Can you?' },
  { id: 'pukeko', name: 'Pūkeko Posse', court: 'park', players: 5, skill: s(0.88, 82, 1300, 0.5, 0.16, 0.84), shield: 0, bonus: 'outs5', says: 'Long legs. Big plans.' },
  { id: 'elephant', name: 'Trunk Troop', court: 'park', players: 4, skill: s(0.6, 78, 1400, 0.22, 0.18, 0.88), shield: 2, bonus: 'catch2', says: 'We never forget a throw.' },
  { id: 'penguin', name: 'Slidey Penguins', court: 'ice', players: 5, skill: s(0.78, 90, 1450, 0.42, 0.12, 0.82), shield: 0, bonus: 'outs5', says: 'Wheeeeeee!' },
  { id: 'husky', name: 'Snow Huskies', court: 'ice', players: 4, skill: s(0.92, 82, 1350, 0.56, 0.12, 0.85), shield: 0, bonus: 'left2', says: 'A ball? A BALL! Throw it! Throw it!' },
  { id: 'owl', name: 'Night Ruru', court: 'ice', players: 4, skill: s(0.84, 70, 1450, 0.6, 0.16, 0.85), shield: 0, bonus: 'catch2', says: 'Who? You. That’s who.' },
  { id: 'moose', name: 'Mighty Moose', court: 'ice', players: 4, skill: s(0.68, 74, 1350, 0.3, 0.16, 0.92), shield: 2, bonus: 'left3', says: 'Mind the antlers, please.' },
  { id: 'frog', name: 'Moon Frogs', court: 'space', players: 5, skill: s(0.9, 90, 1450, 0.5, 0.1, 0.85), shield: 0, bonus: 'outs5', says: 'One small hop for frogs.' },
  { id: 'robot', name: 'Beep Boop Bots', court: 'space', players: 4, skill: s(0.84, 58, 1300, 0.56, 0.18, 0.9), shield: 0, bonus: 'catch2', says: 'Beep. Dodge. Boop. Repeat.' },
  { id: 'dragon', name: 'Star Dragons', court: 'space', players: 4, skill: s(0.85, 90, 1450, 0.44, 0.11, 0.88), shield: 2, bonus: 'left2', says: 'We promise not to toast the balls.' },
  { id: 'unicorn', name: 'Cosmic Unicorns', court: 'space', players: 5, skill: s(0.86, 95, 1520, 0.44, 0.11, 0.87), shield: 1, bonus: 'left3', says: 'Sparkle, sparkle… THROW!' },
];

/** After each loss to a team it plays a little softer next time, up to this many steps. */
export const SOFTEST = 3;
export function soften(k: Skill, steps: number): Skill {
  const n = Math.max(0, Math.min(SOFTEST, Math.floor(steps)));
  return { run: k.run * (1 - 0.05 * n), miss: k.miss * (1 + 0.22 * n), wait: k.wait * (1 + 0.17 * n), dodge: k.dodge * (1 - 0.14 * n), grab: k.grab * (1 - 0.25 * n), arm: k.arm * (1 - 0.06 * n) };
}

/** Yours from the start; every League team you beat joins them. */
export const STARTERS: readonly { id: string; name: string }[] = [{ id: 'cat', name: 'Cats' }, { id: 'dog', name: 'Dogs' }, { id: 'kiwi', name: 'Kiwi' }];
export const ANIMALS: readonly string[] = [...STARTERS.map((a) => a.id), ...LEAGUE.map((r) => r.id)];

/** The ball you throw, by League stars. Looks only. */
export const BALLS: readonly { id: string; name: string; stars: number }[] = [
  { id: 'red', name: 'Gym Red', stars: 0 },
  { id: 'tennis', name: 'Tennis', stars: 4 },
  { id: 'melon', name: 'Melon', stars: 9 },
  { id: 'cookie', name: 'Cookie', stars: 15 },
  { id: 'beach', name: 'Beach Ball', stars: 21 },
  { id: 'eye', name: 'Googly', stars: 28 },
  { id: 'planet', name: 'Planet', stars: 35 },
  { id: 'disco', name: 'Disco', stars: 43 },
  { id: 'rainbow', name: 'Rainbow', stars: 51 },
  { id: 'gold', name: 'Champion Gold', stars: 60 },
];

/** The first teams are open; after them this many new teams can be beaten each day (Unlimited today lifts it). */
export const OPEN_AT_START = 3;
export const NEW_TEAMS_A_DAY = 1;
