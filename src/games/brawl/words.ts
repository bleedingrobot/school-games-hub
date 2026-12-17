/**
 * Every fixed line Bolt Brawlers shows and Bella can say (docs/BRAWL-PLAN.md section 5.7): Sprocket Sue the garage mechanic's
 * guide and tips, How to play (its numbers read from shared/brawl/config.ts and garage.ts), banners, rival names and lines, and
 * the results. The screens use these words, and voiceLines.ts builds the clip list from the same functions, so text and clips
 * can't drift. Maths questions and changing numbers are never read aloud.
 */
import {
  ARMOUR_HP, BOLTS_A_DAY, CHARGER_GAIN, CORE_DAMAGE, GENTLE_DAMAGE, GOLD_HP_PCT, METER_MAX, RUNS_A_DAY, ROUND_SECONDS, SUPER_MISS_METER, WINS_NEEDED,
} from '../../../shared/brawl/config';
import { PARTS, PAINTS, TOPS } from '../../../shared/brawl/garage';
import { RIVALS } from '../../../shared/brawl/rivals';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/brawl/';

const pct = (x: number) => `${Math.round(x * 100)} percent`;

/** Sue's lines in the guided first fight (Rusty) and the first-time tips. */
export const SUE = {
  hello: 'Hi, I’m Sprocket Sue! I built your robot. Let’s fight Rusty!',
  helloPunch: 'Tap Punch to hit Rusty. Walk up close first!',
  helloKeys: 'Use A and D to walk and J to punch. Walk up close to Rusty first!',
  block: 'Hold Block when Rusty swings. It stops the hit!',
  meter: 'Your Super bar is full! Tap SUPER!',
  paused: 'The fight is paused. Take your time.',
  special: 'Tap Special to throw a Spark Ball!',
  garage: 'Bolts buy new parts in the Garage. Each part has one quick question.',
  garageShop: 'Spend bolts on armour, a power core, a Super charger and new moves. Each buy has one quick question.',
  gentle: 'Gentle mode makes the rival slower and softer. Gold needs normal mode.',
  skipped: 'Guide skipped. You can replay it from How to play.',
  turn: 'Turn your device sideways for a bigger fight!',
} as const;

/** Short lines said in a fight. */
export const SHORT = {
  ready: 'Ready?',
  fight: 'Fight!',
  round1: 'Round 1',
  round2: 'Round 2',
  roundFinal: 'Final round',
  poweredDown: 'Powered down!',
  timeUp: 'Time!',
  draw: 'Nobody won that round.',
  superGo: 'Super!',
  superMiss: 'Not quite. The bar drops to half.',
  youWin: 'You win!',
  youLose: 'Powered down. Try again!',
  flawless: 'Flawless!',
} as const;

export const MEDAL_LINE = { gold: 'Gold medal!', silver: 'Silver medal!', bronze: 'Bronze medal!' } as const;

export const RESULT_LINES = {
  newGold: 'A new gold medal!',
  newMedal: 'A better medal!',
  newRival: 'A new rival is open!',
  tomorrow: 'Well done! The next rival opens tomorrow. One new rival opens each day.',
  champion: 'You beat a champion!',
  lost: 'You lost that one, but you kept your bolts. Try again!',
  notChecked: 'That fight couldn’t be checked, so it wasn’t saved.',
  shop: 'Spend your bolts in the Garage.',
} as const;

/** Champion mode (docs/plans/brawl-champion/PLAN.md): the Ladder's tab, the Results and the Garage's rival paints. */
export const CHAMPION_WORDS = {
  tab: 'Champion',
  ladderTab: 'Ladder',
  intro: 'Champion mode: every rival is back with a gold trim. They hit harder, think faster and all use a Super.',
  oneADay: 'One new Champion rematch opens each day. Champion wins pay one and a half times the bolts.',
  win: 'Champion win!',
  newPaint: 'You unlocked a rival paint for your robot!',
  next: 'A new Champion rematch is open!',
  tomorrow: 'Well done! The next Champion rematch opens tomorrow.',
  paints: 'Beat a rival’s Champion rematch to unlock its colour. Free to fit.',
} as const;

/** The three leagues' one-line descriptions (the ladder). */
export const LEAGUE_LINE: Record<number, string> = {
  1: 'Rookie Yard: a scrapyard at sunset.',
  2: 'Neon City: a rooftop at night.',
  3: 'Sky Tower: an arena above the clouds.',
};

const PART_WORD: Record<string, string> = { uppercut: 'Rocket Uppercut', spin: 'Spin Kick', armour: 'Armour plating', core: 'Power core', charger: 'Super charger' };

/** How to play, one block per heading. Every number comes from the game's settings. */
export function howToPlay(): Array<{ id: string; title: string; text: string }> {
  const special = (id: string) => PARTS.find((p) => p.id === id)?.name ?? PART_WORD[id];
  return [
    { id: 'move', title: 'Move', text: 'Use the arrow keys or A and D to walk, W or the up arrow to jump and S or the down arrow to crouch. On a touch screen, use the D-pad on the left.' },
    { id: 'hit', title: 'Hit', text: 'J or Punch is a quick hit. K or Kick is slower and hits harder. Jump and kick to hit from above. Crouch and kick for a low kick.' },
    { id: 'block', title: 'Block', text: 'Hold L or Block to stop a hit. Stand to block high hits. Crouch to block low kicks. Blocking is never free, so watch for the rival’s moves.' },
    { id: 'special', title: 'Special', text: `Tap I, Space or Special to throw a Spark Ball. With ${special('uppercut')} you can press up and Special for a rising hit. With ${special('spin')} you can press down and Special for a spinning kick. No tricky moves to remember.` },
    { id: 'rounds', title: 'Rounds', text: `Each round is ${ROUND_SECONDS} seconds. Power down the rival, or have more power left when the time is up, to win the round. Win ${WINS_NEEDED} rounds to win the fight.` },
    { id: 'super', title: 'Super charge', text: `Hitting and getting hit fills the Super bar. When it is full, the SUPER button glows. Tap it for one maths question. A right answer unleashes a big Super move that can’t be blocked. A wrong answer shows the right answer, and the bar drops to ${Math.round((SUPER_MISS_METER / METER_MAX) * 100)} percent.` },
    { id: 'medals', title: 'Medals', text: `Win a fight for bronze. Win both rounds for silver. Win both rounds with at least ${GOLD_HP_PCT} percent of your power left for gold. Gold needs normal mode.` },
    { id: 'garage', title: 'The Garage', text: `Spend bolts on ${special('uppercut')}, ${special('spin')}, armour plating (power ${ARMOUR_HP.join(', ')}), a power core (damage times ${CORE_DAMAGE.join(', ')}) and a Super charger (the bar fills times ${CHARGER_GAIN.join(', ')}). Each buy asks one quick question first. You can sell parts for half their price.` },
    { id: 'paint', title: 'Paint and tops', text: `Choose from ${PAINTS.length + 1} paint colours and ${TOPS.length} head tops. They are just for looks. Picking one you own is free.` },
    { id: 'gentle', title: 'Gentle mode', text: `The rival thinks slower, blocks less and deals ${pct(GENTLE_DAMAGE)} damage. Winning still opens the next rival. Gold needs normal mode.` },
    { id: 'champion', title: 'Champion mode', text: 'Beat Mega Bolt to open Champion mode. Every rival comes back tougher, with a gold trim. One opens each day. Champion wins pay more bolts and unlock rival paints.' },
    { id: 'ladder', title: 'The Neon Tower', text: `${RIVALS.length} rivals in 3 leagues, with a champion at the end of each. One new rival opens each day. Rematches are always free and give bolts, up to ${BOLTS_A_DAY} a day. You get ${RUNS_A_DAY} fights a day.` },
  ];
}

/** "Gold on Clank needs a 2-0 win with half your power left." (collection.ts goldHint). */
const goldHint = (name: string): string => `Gold on ${name} needs a 2-0 win with ${GOLD_HP_PCT === 50 ? 'half' : `${GOLD_HP_PCT}%`} your power left.`;

/** Every next-step line the ladder can say (collection.ts nextStep). A price is fixed per part level, so each one is a line. */
export function nextStepLines(): string[] {
  const buys: string[] = [];
  for (const id of ['uppercut', 'armour', 'core', 'charger', 'spin']) {
    const part = PARTS.find((p) => p.id === id);
    if (part) for (const price of part.prices) if (price > 0) buys.push(`Buy ${part.name} for ${price} bolts`);
  }
  return [
    ...RIVALS.map((r) => `Fight rival ${r.n}: ${r.name}`),
    ...buys,
    'A new rival opens tomorrow. Fight again for more bolts!',
    ...RIVALS.map((r) => `A new rival opens tomorrow. ${goldHint(r.name)}`),
    ...RIVALS.map((r) => goldHint(r.name)),
    'Gold on every rival! You are the Tower Legend.',
    ...RIVALS.map((r) => `Champion rematch ${r.n}: ${r.name}`),
    'A new Champion rematch opens tomorrow. Fight again for more bolts!',
    ...RIVALS.map((r) => `Champion gold on ${r.name} needs a 2-0 win with half your power left.`),
    'Champion gold on every rival! You wear the Champion Crown.',
  ];
}
