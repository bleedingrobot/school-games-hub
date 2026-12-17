/**
 * Every fixed line Deepglow shows and Bella can say (docs/DEEPGLOW-PLAN.md section 5.7): Pip the glow-worm's guide and tips, How
 * to play (its numbers read from shared/deepglow config, camp and heroes), banners, hero and skill words, cave lines and the
 * results. The screens use these words, and voiceLines.ts builds the clip list from the same functions, so text and clips can't
 * drift. Maths questions and changing numbers are never read aloud.
 */
import {
  BAG_SIZE, BOSS_STUN_HIT, CHEST_CONSOLATION, DOOR_TRIES, GENTLE_DAMAGE, GENTLE_SPEED, GOLD_HEALTH, GOLD_RATE, POTION_CAP, POTION_HEAL,
  QUIET_S, RUNS_A_DAY, SILVER_RATE,
} from '../../../shared/deepglow/config';
import { UPGRADES } from '../../../shared/deepglow/camp';
import { HEROES, type HeroId, type SkillKind } from '../../../shared/deepglow/heroes';
import { DEEPER, FLOORS } from '../../../shared/deepglow/floors';
import { goDownLine } from '../../../shared/deepglow/collection';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/deepglow/';

const pct = (x: number) => `${Math.round(x * 100)} percent`;

/** Pip's lines in the guided first go (floor 1) and the first-time tips. */
export const PIP = {
  hello: 'Hi, I’m Pip! Tap the ground to walk there.',
  helloKeys: 'Hi, I’m Pip! Click the ground to walk there, or use the arrow keys.',
  fight: 'Tap a critter to fight it. Your hero keeps hitting until it pops!',
  chest: 'Tap the chest for treasure!',
  paused: 'The game is paused. Take your time.',
  health: 'Low health! Tap the potion.',
  healthNoPotion: 'Low health! Step back from the critters for a moment.',
  stairs: 'Walk onto the glowing stairs to go deeper.',
  door: 'A rune door! Tap it. A right answer opens it.',
  boss: 'A boss! Step out of the glowing rings.',
  skills: 'Tap a skill button for a big move. Then it needs a moment to cool down.',
  potion: 'You have a potion. Tap it when your health is low.',
  pick: 'Pick any hero. You can swap at camp.',
  camp: 'You’re ready. Tap Go down!',
  campShop: 'Spend gems at the Smith. Each upgrade has one quick question.',
  loot: 'New treasure! Tap it in your bag to put it on.',
  gentle: 'Gentle mode makes the critters slower and softer. Gold needs normal mode.',
  skipped: 'Guide skipped. You can replay it from How to play.',
  dark: 'Your lantern lights the way. Rooms glow once you find them.',
} as const;

/** Short lines said in a run. */
export const SHORT = {
  chestGems: 'Not quite. Here are some gems.',
  doorOpen: 'The door is open!',
  doorWrong: 'Not quite. Try another one!',
  doorCrack: 'Pip found a crack. The door is open!',
  bossHit: 'Weak spot! Huge hit!',
  bossMiss: 'No problem. Keep going!',
  bossBeaten: 'You beat the boss!',
  stairsOpen: 'The stairs are glowing!',
  clear: 'Floor cleared!',
  fainted: 'Pip pulls you out…',
  potion: 'Glug glug!',
  potionFound: 'A potion!',
  room: 'A new room!',
} as const;

/** Words that flash up over the hero in a fight (shown only, never spoken, so they need no voice clips). */
export const COMBAT = {
  notReady: 'Not ready yet',
  /** A skill pressed with nothing for it to do. */
  noneNear: { dash: 'Nothing awake to dash at!', bash: 'Get closer to a critter!', blink: 'Nothing to hop away from!' } as Partial<Record<string, string>>,
  full: 'Hearts are full!',
  stunned: 'Stunned!',
  slowed: 'Frozen!',
} as const;

export const MEDAL_LINE = { gold: 'Gold medal!', silver: 'Silver medal!', bronze: 'Bronze medal!' } as const;

export const RESULT_LINES = {
  newGold: 'A new gold medal!',
  newBest: 'A new best!',
  newFloor: 'A new floor is open!',
  tomorrow: 'Well done! The next floor opens tomorrow. One new floor opens each day.',
  fainted: 'Pip pulled you out, but you kept every gem. Try again!',
  notChecked: 'That run couldn’t be checked, so it wasn’t saved.',
  loot: 'You found treasure! Put it on at camp.',
} as const;

export const CAVE_LINE: Record<number, string> = {
  1: 'Mossglow Caves: soft green moss and sleepy slimes.',
  2: 'Crystal Deep: blue crystals and icy halls.',
  3: 'Ember Depths: warm rock and glowing lava.',
};

/**
 * The deeper floors (stage 4: after floor 12, floor k's course one tier harder). Shown on the map, not read aloud yet: these
 * lines have no clips (voiceLines.ts leaves them out until they are recorded).
 */
export const DEEPER_WORDS = {
  title: 'Deeper',
  line: 'The same caves, one step harder: tougher Gloomlings, better treasure. One new deeper floor opens each day.',
  caveName: { 1: 'Deeper Mossglow', 2: 'Deeper Crystal', 3: 'Deeper Embers' } as Record<number, string>,
  cave: {
    1: 'Deeper Mossglow: the slimes have grown big and grumpy.',
    2: 'Deeper Crystal: sharper crystals and colder halls.',
    3: 'Deeper Embers: the lava runs hotter.',
  } as Record<number, string>,
  howTo: 'After floor 12, a deeper version of every floor opens, one a day: the same rooms with tougher, more Gloomlings, better treasure and more gems. The bosses come back stronger.',
  /** The map's deeper row before floor 12 is cleared. */
  locked: 'Beat the Ember Golem on floor 12 to open the deeper floors.',
  /** Results, the first time floor 12 is cleared. */
  unlocked: 'The deeper floors are open! Tougher Gloomlings, better treasure.',
} as const;

/** Each hero's card words. */
export const HERO_WORDS: Record<HeroId, { name: string; what: string; icon: string }> = {
  knight: { name: HEROES.knight.name, what: 'Sword, close up. Quick hits.', icon: '🗡️' },
  mage: { name: HEROES.mage.name, what: 'Ice bolts from far away. Fewer hearts.', icon: '❄️' },
  guardian: { name: HEROES.guardian.name, what: 'Hammer and shield. The most hearts.', icon: '🛡️' },
};

/** Each skill's words (`short`: the one word on its round button). */
export const SKILL_WORDS: Record<SkillKind, { name: string; short: string; icon: string; what: string }> = {
  spin: { name: 'Spin', short: 'Spin', icon: '🌀', what: 'Spin round and hit every critter close by.' },
  dash: { name: 'Dash', short: 'Dash', icon: '💨', what: 'Jump at the nearest critter and hit it hard.' },
  nova: { name: 'Frost Nova', short: 'Nova', icon: '❄️', what: 'Freeze everything round you: it is hit and slowed down.' },
  blink: { name: 'Blink', short: 'Blink', icon: '✨', what: 'Hop away from the nearest critter.' },
  bash: { name: 'Shield Bash', short: 'Bash', icon: '🛡️', what: 'A big hit that stuns the nearest critter.' },
  heal: { name: 'Glow Heal', short: 'Heal', icon: '💚', what: 'Get some hearts back.' },
};

/** How to play, one block per heading. Every number comes from the game's settings. */
export function howToPlay(): Array<{ id: string; title: string; text: string }> {
  const up = (id: string) => UPGRADES.find((u) => u.id === id);
  return [
    { id: 'walk', title: 'Walk', text: 'Tap or click the ground and your hero walks there, finding the way round walls. On a keyboard, the arrow keys or W, A, S, D take one step.' },
    { id: 'fight', title: 'Fight', text: 'Tap a Gloomling to fight it. Your hero walks close and keeps hitting until it pops. Popped critters drop gems that fly to you.' },
    { id: 'skills', title: 'Skills', text: 'Each hero has two skill buttons (keys 1 and 2). A skill is a big move, then it cools down: the ring fills up again. The potion button (key Q) gives back hearts.' },
    { id: 'health', title: 'Health', text: `Critter hits take hearts. A potion gives back ${pct(POTION_HEAL)} of your hearts. You can carry ${POTION_CAP}. If your hearts run out, Pip pulls you out. You keep every gem.` },
    { id: 'chests', title: 'Treasure chests', text: `Tap a chest. The game stops and asks one maths question. A right answer gives treasure. A wrong answer shows the right one and gives ${CHEST_CONSOLATION} gems.` },
    { id: 'doors', title: 'Rune doors', text: `A glowing door opens with a right answer. A wrong one shows the answer and asks another. After ${DOOR_TRIES} tries Pip finds a crack and it opens anyway.` },
    { id: 'bosses', title: 'Bosses', text: `Floors 4, 8 and 12 have a boss. Step out of the glowing rings before they land. At each line on its health bar it stops for a question: a right answer is a huge hit (${pct(BOSS_STUN_HIT)} of its health).` },
    { id: 'heroes', title: 'Heroes', text: `${HERO_WORDS.knight.name}: ${HERO_WORDS.knight.what} ${HERO_WORDS.mage.name}: ${HERO_WORDS.mage.what} ${HERO_WORDS.guardian.name}: ${HERO_WORDS.guardian.what} Swap any time at camp.` },
    { id: 'loot', title: 'Treasure', text: `A weapon adds attack, armour adds hearts, and a charm adds speed or luck (more gems). Common items are plain, magic ones have a star, rare ones two stars and epic ones a crown. Your bag holds ${BAG_SIZE}. Salvage what you don’t need for gems.` },
    { id: 'smith', title: 'The Smith', text: `At camp the Smith sells ${UPGRADES.map((u) => u.name).join(', ')}. Each buy asks one quick question first. Lantern makes your light bigger (${up('lantern')?.max ?? 3} levels).` },
    { id: 'medals', title: 'Medals', text: `Reach the stairs for bronze. Pop ${pct(SILVER_RATE)} of the critters for silver. Pop ${pct(GOLD_RATE)} with at least ${pct(GOLD_HEALTH)} of your hearts left for gold. Gold needs normal mode.` },
    { id: 'gentle', title: 'Gentle mode', text: `Critters hit ${pct(GENTLE_DAMAGE)} as hard and move at ${pct(GENTLE_SPEED)} speed. Clearing a floor still opens the next one.` },
    { id: 'floors', title: `${FLOORS.length} floors`, text: `Three caves of four floors. On your first floor the slimes can’t hurt you for ${QUIET_S} seconds. One new floor opens each day, and replays are always free. You get ${RUNS_A_DAY} runs a day.` },
  ];
}

/**
 * Every next-step line (shared/deepglow/collection.ts nextStep) that never changes: the floor to go down to, the gold hints and
 * the last line. "Equip your new …" and "Buy … for N gems" carry names and numbers that change, so they are shown, not read.
 */
export function nextStepLines(): string[] {
  const gold = FLOORS.flatMap((f) => [
    `Gold on ${f.name} needs 85% of the Gloomlings popped (not in Gentle mode).`,
    `Gold on ${f.name} needs half your health left (not in Gentle mode).`,
  ]);
  const deeperGold = DEEPER.flatMap((f) => [
    `Gold on Deeper ${f.base} needs 85% of the Gloomlings popped (not in Gentle mode).`,
    `Gold on Deeper ${f.base} needs half your health left (not in Gentle mode).`,
  ]);
  return [
    ...FLOORS.map((f) => `Go down to floor ${f.n}: ${f.name}`),
    'A new floor opens tomorrow. Play again for more gems!',
    ...gold,
    ...gold.map((g) => `A new floor opens tomorrow. ${g}`),
    'Gold on every floor! You beat the Ember Golem.',
    ...DEEPER.map((f) => goDownLine(f)),
    ...deeperGold,
    ...deeperGold.map((g) => `A new floor opens tomorrow. ${g}`),
    'Gold on every deeper floor too! You are a true Deep Delver.',
  ];
}
