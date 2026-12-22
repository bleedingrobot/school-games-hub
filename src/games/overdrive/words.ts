/**
 * Every fixed line Overdrive Riot shows and Bella can say (docs/OVERDRIVE-PLAN.md): the welcome guide, the maths set lines, the announcer's
 * calls, each boss's hello and How to play (its numbers read from shared/overdrive/config.ts). The screens use these words and voiceLines.ts
 * builds the clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud
 * here (the question pop-up has its own Hear it).
 */
import { NEW_RACES_A_DAY, OVERDRIVE_SECONDS, PRIZES_TO_WIN, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/overdrive/config';
// @ts-expect-error the game's own list of calls, a plain script with no types
import { ALL_LINES } from './riot/js/lines.js';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/overdrive/';

/** The opening words (while the game loads). */
export const OPENING = 'Start your engine. The Riot League is waiting.';

/** What the announcer calls out in a race and what each boss says before one (the game asks for one to be read). */
export const CALL_LINES = ALL_LINES as readonly string[];

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Overdrive Riot!', say: 'Welcome to Overdrive Riot! Race on alien planets, win five cups and beat every boss.' },
  { title: 'You just steer', say: 'Your car drives by itself. You steer it with your thumb or the arrow keys.' },
  { title: 'Weapons', say: 'Fire at the car in front, drop mines behind you, and use nitro to zoom. Every lap fills them up again.' },
  { title: 'Maths moments', say: 'Overdrive, a Quick fix, gold stars and new cars each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Let’s race!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Your car drives by itself. Steer with your thumb, or the left and right arrow keys. The down arrow brakes.',
  'Fire with Space or the rocket button. Drop a mine with E or the bomb button. Use nitro with Shift or the flame button.',
  'Every lap fills up your weapons. Drive through a green cross to fix your armour and a gold coin for money.',
  'Go fast at a lava jump, and keep straight.',
  'The Riot League has 20 races in five cups. The last race of each cup has a boss to beat.',
  'Each race has three stars: finish in the top three, win it, and answer right for the gold star.',
  `The first three races are ready now. After that, ${NEW_RACES_A_DAY === 1 ? 'one new race opens' : `${NEW_RACES_A_DAY} new races open`} each day. You can race the others again any time.`,
  'Spend your prize money in the garage to make your car faster, tougher and stronger.',
  `Overdrive comes once a race. A right answer makes you super fast, with a shield, for ${OVERDRIVE_SECONDS} seconds.`,
  'If your car is knocked out, a right answer gives you a Quick fix, once a race.',
  `Stars unlock ${PRIZES_TO_WIN} new cars and paints. Each one needs a right answer to win it.`,
  'In a Time trial you race the clock, and everyone has the same car. Can you beat your best lap?',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Overdrive Riot by 0xInsiderhq, MIT licence.',
];
