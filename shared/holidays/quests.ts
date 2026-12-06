/**
 * Holiday quests (docs/plans/holiday-quests/PLAN.md): a whole-school quest for each New Zealand public holiday, built from
 * Christmas Spirit (shared/xmas/challenges.ts). Years 4 to 6 and teachers; a school admin switches each one on (Admin →
 * School quests). Each runs for a short window around its holiday (NZ days, both ends counted).
 *
 * Mirrors the migration 20261206093000_holiday_quests.sql (holiday_quests, holiday_windows, holiday_challenges,
 * holiday_rewards); shared/quests/titles.test.ts checks they match. Everything that counts is on the server.
 */

export type HolidayId = 'new-year' | 'waitangi' | 'easter' | 'anzac' | 'kings' | 'matariki' | 'labour';

export interface HolidayChallenge {
  /** The game's home card id (its address). */
  id: string;
  game: string;
  /** The quest_tallies measure the server counts. */
  measure: string;
  amount: number;
  /** What to do, as a command. */
  goal: string;
  emoji: string;
  /** The token's colour (its glow, and its tint when the quest tints its token). */
  colour: string;
  /** What this token is called in the quest (e.g. a star of Matariki), and a few words about it. */
  name?: string;
  about?: string;
}

export interface HolidayReward {
  at: number;
  emoji: string;
  text: string;
}

export interface HolidayQuest {
  id: HolidayId;
  /** The quest's name on the card. */
  name: string;
  /** The holiday itself, as people say it. */
  holiday: string;
  emoji: string;
  /** Window per year: [first day, last day] (NZ), and the holiday's own day(s) in words. */
  windows: Record<number, { starts: string; ends: string; days: string }>;
  /** Two or three short kid-friendly sentences about the holiday. */
  fact: string;
  /** What each finished challenge is on the card ("star", "poppy"...), one and many. */
  token: { one: string; many: string };
  /** What the school meter fills ("Matariki sky"), and its milestones from the bottom up. */
  meterName: string;
  milestones: readonly { at: number; name: string }[];
  challenges: readonly HolidayChallenge[];
  rewards: readonly HolidayReward[];
  /** Title and frame ids (special_title_ids(), holiday_frame_ids()); the trophy is `holiday-<id>`. */
  firstTitle: string;
  legendTitle: string;
  legendName: string;
  frame: string;
  /** Trophy steps: bronze, silver, gold at these counts. */
  trophyAt: readonly [number, number, number];
  /** Looks: card colours, what falls in the celebration, and a calm one (no confetti, no fanfare) for ANZAC Day. */
  colours: { sky: string; deep: string; glow: string; ink: string };
  confetti: readonly string[];
  calm?: true;
  /** Paint each challenge's token in its own colour (one painting, tinted). */
  tint?: true;
  /** Bella: a challenge done, and all done. */
  say: { done: string; legend: string };
  /** Button on the celebration. */
  ok: string;
}

const ch = (id: string, amount: number, extra: Partial<HolidayChallenge> = {}): HolidayChallenge => {
  const g = GAMES[id];
  return { id, game: g.game, measure: g.measure, amount, goal: g.goal(amount), emoji: g.emoji, colour: g.colour, ...extra };
};

/** The games a holiday quest can use: each has a class-quest measure already counted by a watcher (as Christmas Spirit). */
const GAMES: Record<string, { game: string; measure: string; emoji: string; colour: string; goal: (n: number) => string }> = {
  toonflap: { game: 'Toon Flap', measure: 'toonflap_runs', emoji: '🐦', colour: '#4fb3ff', goal: (n) => `Fly ${n} runs` },
  goblinstorm: { game: 'Goblin Storm', measure: 'goblinstorm_runs', emoji: '👺', colour: '#9b59ff', goal: (n) => `Finish ${n} runs` },
  archery: { game: 'Archery Challenge', measure: 'archery_fights', emoji: '🏹', colour: '#2ecc71', goal: (n) => `Finish ${n} bot fights (win or lose)` },
  diamond: { game: 'Diamond Drop', measure: 'diamond_levels', emoji: '💎', colour: '#3a5bd9', goal: (n) => `Play ${n} levels (replays count)` },
  neonjump: { game: 'Neon Jump', measure: 'neonjump_finishes', emoji: '🤖', colour: '#00e5ff', goal: (n) => `Finish ${n} levels (replays count)` },
  marble: { game: 'Marble Rush', measure: 'marble_runs', emoji: '🔵', colour: '#ff8a1f', goal: (n) => `Roll ${n} runs` },
  potion: { game: 'Potion Shop', measure: 'potion_answers', emoji: '🧪', colour: '#1abc9c', goal: (n) => `Get ${n} right answers` },
  'dragon-maths': { game: 'Dragon Maths', measure: 'lord_arena', emoji: '🐉', colour: '#e74c3c', goal: (n) => `Fight ${n} arena fights (any result)` },
  isles: { game: 'Sky Isles', measure: 'isles_races', emoji: '🏝️', colour: '#7fe3e0', goal: (n) => `Start ${n} races (any result)` },
  bonkers: { game: 'Smash Quest', measure: 'bonkers_adventures', emoji: '🔨', colour: '#ff4fa3', goal: (n) => `Finish ${n} adventure${n === 1 ? '' : 's'} (win or lose)` },
};

/** The rewards ladder for a quest of `n` challenges (holiday_rewards in the migration says the same). */
function ladder(n: number, t: [number, number, number], first: string, frameName: string, legend: string, name: string, extra: { emoji: [string, string, string]; pic: string }): HolidayReward[] {
  const [e1, eFrame, eLegend] = extra.emoji;
  const rows: HolidayReward[] = [
    { at: 1, emoji: e1, text: `Title: ${first}` },
    { at: t[0], emoji: eFrame, text: `${frameName} frame + ${extra.pic} profile picture + bronze ${name} trophy` },
    { at: t[1], emoji: '🥈', text: `Silver ${name} trophy + silver ring on your picture` },
    { at: n, emoji: eLegend, text: `${legend.toUpperCase()}: title ${legend}, the gold trophy and a gold ring` },
  ];
  return rows;
}

export const HOLIDAY_QUESTS: readonly HolidayQuest[] = [
  {
    id: 'new-year',
    name: 'New Year Fireworks',
    holiday: 'New Year’s Day',
    emoji: '🎆',
    windows: { 2027: { starts: '2027-01-01', ends: '2027-01-17', days: 'Friday 1 and Monday 4 January' } },
    fact: 'Happy New Year! New Year’s Day and the day after are public holidays. Aotearoa New Zealand is one of the first countries in the world to see each new year begin.',
    token: { one: 'firework', many: 'fireworks' },
    meterName: 'school fireworks show',
    milestones: [
      { at: 15, name: 'Sparklers' },
      { at: 45, name: 'Rockets' },
      { at: 90, name: 'Spinning wheels' },
      { at: 150, name: 'Golden rain' },
      { at: 240, name: 'Sky full of colour' },
      { at: 360, name: 'The grand finale' },
    ],
    challenges: [ch('toonflap', 5), ch('marble', 3), ch('diamond', 3), ch('neonjump', 2), ch('isles', 2), ch('potion', 20)],
    rewards: ladder(6, [2, 4, 6], 'New Year Spark', 'Fireworks', 'Fireworks Legend', 'New Year', { emoji: ['🎇', '🎆', '🌟'], pic: 'New Year Kiwi' }),
    firstTitle: 'ny-spark',
    legendTitle: 'ny-legend',
    legendName: 'Fireworks Legend',
    frame: 'ny-fireworks',
    trophyAt: [2, 4, 6],
    colours: { sky: '#120a3a', deep: '#05031a', glow: '#ffcf4a', ink: '#fff6dc' },
    confetti: ['🎆', '🎇', '✨', '⭐', '🎉'],
    tint: true,
    say: { done: 'Bang! A new firework lights up the sky!', legend: 'Fireworks Legend! You finished every New Year challenge! Happy New Year!' },
    ok: 'Happy New Year! 🎉',
  },
  {
    id: 'waitangi',
    name: 'Waitangi Day: Together',
    holiday: 'Waitangi Day',
    emoji: '🤝',
    windows: { 2027: { starts: '2027-02-01', ends: '2027-02-14', days: 'Saturday 6 February (holiday Monday 8 February)' } },
    fact: 'Waitangi Day, 6 February, is New Zealand’s national day. On 6 February 1840 about 40 rangatira (chiefs) and William Hobson, for the British Crown, first signed Te Tiriti o Waitangi (the Treaty of Waitangi) at Waitangi in the Bay of Islands. By September more than 500 rangatira had signed, most of them the te reo Māori text, which says some things differently from the English one. It is a day to celebrate, to learn about the Treaty, and to think about how we live together.',
    token: { one: 'harakeke strand', many: 'harakeke strands' },
    meterName: 'school whāriki (woven mat)',
    milestones: [
      { at: 15, name: 'First strands' },
      { at: 45, name: 'A corner' },
      { at: 90, name: 'Half woven' },
      { at: 150, name: 'Nearly there' },
      { at: 240, name: 'The border' },
      { at: 360, name: 'Woven together' },
    ],
    challenges: [ch('isles', 2), ch('marble', 3), ch('toonflap', 5), ch('diamond', 3), ch('potion', 20), ch('neonjump', 2)],
    rewards: ladder(6, [2, 4, 6], 'Team Player', 'Harakeke', 'Kotahitanga Champion', 'Waitangi Day', { emoji: ['🤝', '🌿', '🌟'], pic: 'Tūī' }),
    firstTitle: 'waitangi-team',
    legendTitle: 'waitangi-legend',
    legendName: 'Kotahitanga Champion',
    frame: 'waitangi-flax',
    trophyAt: [2, 4, 6],
    colours: { sky: '#0f3b46', deep: '#082128', glow: '#f2c14e', ink: '#f6f1e1' },
    confetti: ['🌿', '✨', '🌊', '⭐'],
    say: { done: 'Ka pai! Another strand is woven into the school mat.', legend: 'Kotahitanga Champion! You finished every Waitangi Day challenge. Ka pai!' },
    ok: 'Ka pai! 🌿',
  },
  {
    id: 'easter',
    name: 'Easter Egg Hunt',
    holiday: 'Easter',
    emoji: '🥚',
    windows: { 2027: { starts: '2027-03-15', ends: '2027-04-04', days: 'Good Friday 26 March and Easter Monday 29 March' } },
    fact: 'Easter is a Christian festival, and Good Friday and Easter Monday are public holidays. Lots of families share chocolate eggs and hot cross buns, and some go on egg hunts.',
    token: { one: 'egg', many: 'eggs' },
    meterName: 'school egg basket',
    milestones: [
      { at: 20, name: 'A few eggs' },
      { at: 60, name: 'Spotted eggs' },
      { at: 120, name: 'Striped eggs' },
      { at: 200, name: 'Chocolate bunnies' },
      { at: 320, name: 'Overflowing' },
      { at: 480, name: 'The golden egg' },
    ],
    challenges: [ch('toonflap', 5), ch('goblinstorm', 3), ch('archery', 2), ch('diamond', 3), ch('neonjump', 2), ch('marble', 3), ch('potion', 20), ch('isles', 2)],
    rewards: ladder(8, [3, 5, 8], 'Egg Hunter', 'Easter Egg', 'Golden Egg Legend', 'Easter', { emoji: ['🥚', '🐣', '🐰'], pic: 'Easter Bunny' }),
    firstTitle: 'easter-hunter',
    legendTitle: 'easter-legend',
    legendName: 'Golden Egg Legend',
    frame: 'easter-egg',
    trophyAt: [3, 5, 8],
    colours: { sky: '#3d7a3a', deep: '#1d4a1e', glow: '#ffd84a', ink: '#fffbe8' },
    confetti: ['🥚', '🐣', '🐰', '🌼', '🍫'],
    tint: true,
    say: { done: 'You found an Easter egg!', legend: 'Golden Egg Legend! You found every Easter egg! Happy Easter!' },
    ok: 'Happy Easter! 🐰',
  },
  {
    id: 'anzac',
    name: 'ANZAC Day: We Remember',
    holiday: 'ANZAC Day',
    // There is no poppy emoji (🌺 is a hibiscus): the dove stands in, and the painted poppy is the token.
    emoji: '🕊️',
    windows: { 2027: { starts: '2027-04-19', ends: '2027-05-02', days: 'Sunday 25 April (holiday Monday 26 April)' } },
    fact: 'On ANZAC Day, 25 April, New Zealand and Australia remember everyone who served and died in wars. It began after the ANZAC soldiers landed at Gallipoli in 1915. Many people go to a dawn service and wear a red poppy.',
    token: { one: 'poppy', many: 'poppies' },
    meterName: 'school poppy wreath',
    milestones: [
      { at: 15, name: 'First poppies' },
      { at: 45, name: 'A ring of poppies' },
      { at: 90, name: 'Green leaves' },
      { at: 150, name: 'A full wreath' },
      { at: 240, name: 'Dawn light' },
      { at: 360, name: 'We will remember them' },
    ],
    challenges: [ch('toonflap', 5), ch('marble', 3), ch('diamond', 3), ch('neonjump', 2), ch('potion', 20), ch('isles', 2)],
    rewards: ladder(6, [2, 4, 6], 'Poppy Planter', 'Red Poppy', 'Poppy Keeper', 'ANZAC Day', { emoji: ['🕊️', '🎗️', '🕯️'], pic: 'Dawn Poppy' }),
    firstTitle: 'anzac-planter',
    legendTitle: 'anzac-keeper',
    legendName: 'Poppy Keeper',
    frame: 'anzac-poppy',
    trophyAt: [2, 4, 6],
    colours: { sky: '#2a2f3d', deep: '#14171f', glow: '#e8a33a', ink: '#f3eee6' },
    confetti: [],
    calm: true,
    say: { done: 'Thank you. You laid a poppy on the school wreath.', legend: 'Poppy Keeper. You laid all six poppies. We will remember them.' },
    ok: 'Thank you 🌺',
  },
  {
    id: 'kings',
    name: 'King’s Birthday Crown Jewels',
    holiday: 'King’s Birthday',
    emoji: '👑',
    windows: { 2027: { starts: '2027-05-31', ends: '2027-06-11', days: 'Monday 7 June' } },
    fact: 'King’s Birthday is a public holiday on the first Monday in June. It marks the birthday of New Zealand’s head of state, King Charles III, even though his real birthday is in November!',
    token: { one: 'jewel', many: 'jewels' },
    meterName: 'school crown',
    milestones: [
      { at: 15, name: 'Golden band' },
      { at: 45, name: 'Pearls' },
      { at: 90, name: 'Emeralds' },
      { at: 150, name: 'Sapphires' },
      { at: 240, name: 'Rubies' },
      { at: 360, name: 'The great diamond' },
    ],
    challenges: [ch('archery', 2), ch('dragon-maths', 2), ch('goblinstorm', 3), ch('bonkers', 1), ch('diamond', 3), ch('potion', 20)],
    rewards: ladder(6, [2, 4, 6], 'Royal Helper', 'Royal Crown', 'Crown Champion', 'King’s Birthday', { emoji: ['🛡️', '👑', '🏰'], pic: 'Royal Corgi' }),
    firstTitle: 'kings-helper',
    legendTitle: 'kings-legend',
    legendName: 'Crown Champion',
    frame: 'kings-crown',
    trophyAt: [2, 4, 6],
    colours: { sky: '#3a1660', deep: '#1c0833', glow: '#ffd24a', ink: '#fff4d6' },
    confetti: ['👑', '💎', '✨', '🎉'],
    tint: true,
    say: { done: 'A new jewel for the crown!', legend: 'Crown Champion! You finished every King’s Birthday challenge!' },
    ok: 'Hooray! 👑',
  },
  {
    id: 'matariki',
    name: 'Matariki: Nine Stars',
    holiday: 'Matariki',
    emoji: '✨',
    windows: { 2027: { starts: '2027-06-14', ends: '2027-07-02', days: 'Friday 25 June' } },
    fact: 'Matariki is the Māori name for a cluster of nine stars. In midwinter it rises again in the north-east just before dawn, and that marks the Māori New Year (some iwi look to the star Puanga instead). It is a time to remember those who have died, to celebrate the present with whānau, friends and kai, and to plan for the year ahead.',
    token: { one: 'star', many: 'stars' },
    meterName: 'school Matariki sky',
    milestones: [
      { at: 20, name: 'Dawn' },
      { at: 60, name: 'Remembering' },
      { at: 120, name: 'Gathering together' },
      { at: 200, name: 'Sharing kai' },
      { at: 320, name: 'Wishes for the year' },
      { at: 480, name: 'All nine stars' },
    ],
    // Each challenge lights one of the nine stars of Matariki. What each star is connected to: Te Papa ("Stars of Matariki") and
    // Prof. Rangi Matamua's nine stars (Wellington City Council, "Nine stars of Matariki"). Drawn in place by scripts/matariki-sky.py.
    challenges: [
      ch('potion', 20, { name: 'Matariki', about: 'the mother star: health, wellbeing and gathering together' }),
      ch('neonjump', 2, { name: 'Pōhutukawa', about: 'loved ones who have died' }),
      ch('diamond', 3, { name: 'Tupuānuku', about: 'food grown in the ground' }),
      ch('toonflap', 5, { name: 'Tupuārangi', about: 'food from the trees and sky: birds, fruit and berries' }),
      ch('marble', 3, { name: 'Waitī', about: 'fresh water: rivers, lakes and their food' }),
      ch('isles', 2, { name: 'Waitā', about: 'the ocean and its food' }),
      ch('goblinstorm', 3, { name: 'Waipuna-ā-Rangi', about: 'rain, hail and snow' }),
      ch('archery', 2, { name: 'Ururangi', about: 'the winds' }),
      ch('dragon-maths', 2, { name: 'Hiwa-i-te-rangi', about: 'wishes and dreams for the year ahead' }),
    ],
    rewards: ladder(9, [3, 6, 9], 'Star Gazer', 'Matariki Stars', 'Nine Stars Navigator', 'Matariki', { emoji: ['🔭', '✨', '🌟'], pic: 'Matariki at Dawn' }),
    firstTitle: 'matariki-gazer',
    legendTitle: 'matariki-legend',
    legendName: 'Nine Stars Navigator',
    frame: 'matariki-stars',
    trophyAt: [3, 6, 9],
    colours: { sky: '#0b1640', deep: '#040a22', glow: '#bfe3ff', ink: '#eef6ff' },
    confetti: ['✨', '⭐', '🌟'],
    say: { done: 'Ka pai! Another star of Matariki is shining.', legend: 'Nine Stars Navigator! All nine stars of Matariki are shining. Mānawatia a Matariki!' },
    ok: 'Ka pai! ✨',
  },
  {
    id: 'labour',
    name: 'Labour Day: Build It',
    holiday: 'Labour Day',
    emoji: '🔨',
    windows: { 2027: { starts: '2027-10-18', ends: '2027-10-29', days: 'Monday 25 October' } },
    fact: 'Labour Day, the fourth Monday in October, remembers the fight for an eight-hour working day. In 1840 a Wellington carpenter, Samuel Parnell, said there should be eight hours for work, eight hours for rest, and eight hours for what we will.',
    token: { one: 'tool', many: 'tools' },
    meterName: 'school build',
    milestones: [
      { at: 20, name: 'Foundations' },
      { at: 60, name: 'The frame' },
      { at: 120, name: 'Walls' },
      { at: 200, name: 'The roof' },
      { at: 320, name: 'Windows and door' },
      { at: 480, name: 'Garden party' },
    ],
    challenges: [ch('toonflap', 5), ch('goblinstorm', 3), ch('diamond', 3), ch('neonjump', 2), ch('marble', 3), ch('potion', 20), ch('isles', 2), ch('bonkers', 1)],
    rewards: ladder(8, [3, 5, 8], 'Busy Builder', 'Tool Belt', 'Eight Hour Hero', 'Labour Day', { emoji: ['🔨', '🧰', '🏡'], pic: 'Builder Kea' }),
    firstTitle: 'labour-builder',
    legendTitle: 'labour-legend',
    legendName: 'Eight Hour Hero',
    frame: 'labour-tools',
    trophyAt: [3, 5, 8],
    colours: { sky: '#1f4f7a', deep: '#0e2a44', glow: '#ffb02e', ink: '#fff6e6' },
    confetti: ['🔨', '🪚', '🧱', '✨', '🎉'],
    tint: true,
    say: { done: 'Bang bang! You built another part!', legend: 'Eight Hour Hero! You finished every Labour Day challenge!' },
    ok: 'Nice work! 🔨',
  },
];

export const holidayQuest = (id: string) => HOLIDAY_QUESTS.find((q) => q.id === id);

/** The quest whose window has this NZ day (YYYY-MM-DD) in it, and that window's year; undefined when none does. */
export function questOn(day: string): { quest: HolidayQuest; year: number } | undefined {
  for (const quest of HOLIDAY_QUESTS) {
    for (const [year, w] of Object.entries(quest.windows)) {
      if (day >= w.starts && day <= w.ends) return { quest, year: Number(year) };
    }
  }
  return undefined;
}

/** How many milestones the school has reached, and the next one (undefined once the last is reached). */
export function holidayMeter(quest: HolidayQuest, total: number) {
  const reached = quest.milestones.filter((m) => total >= m.at).length;
  return { reached, next: quest.milestones[reached] as { at: number; name: string } | undefined };
}

/** Days left in the window, counting today. */
export function holidayDaysLeft(ends: string, today: string): number {
  const ms = Date.parse(`${ends}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`);
  return Math.max(0, Math.round(ms / 86_400_000) + 1);
}

/** The rewards reached going from `before` to `after` challenges done. */
export const holidayNewRewards = (quest: HolidayQuest, before: number, after: number) => quest.rewards.filter((r) => r.at > before && r.at <= after);

/** Today in New Zealand, YYYY-MM-DD. */
export const nzToday = (now = new Date()) => now.toLocaleDateString('en-CA', { timeZone: 'Pacific/Auckland' });
