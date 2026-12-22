/**
 * Every fixed line Tornado Simulator shows and Bella can say: the welcome guide, the maths set lines, the game's own calls and How
 * to play (its numbers read from shared/tornado/config.ts). The screens use these words and voiceLines.ts builds the clip list
 * from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here (the question
 * pop-up has its own Hear it).
 */
import { MEGA_SECONDS, NEW_STORMS_A_DAY, PRIZES_TO_WIN, SECOND_WIND_SECONDS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/tornado/config';
import { ALL_LINES } from './storm/lines';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/tornado/';

/** The opening words (while the game loads). */
export const OPENING = 'Hold on to your hat. The wind is picking up.';

/** What the game calls out (the game asks for one to be read). */
export const CALL_LINES: readonly string[] = ALL_LINES;

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Tornado Simulator!', say: 'You are the twister! This is a toy model county where nobody lives. Every piece flies back after each storm.' },
  { title: 'Steer the wind', say: 'Steer with the arrow keys or WASD. On a tablet, drag on the left side.' },
  { title: 'Grow big', say: 'You start as a thin rope. Lift letterboxes and bins first. Then you can lift cars, barns and towers.' },
  { title: 'Maths moments', say: 'Mega Twister, a Second wind, gold stars and new looks each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Let’s spin!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Steer with WASD or the arrow keys, and drag to look around. On a tablet, drag on the left to steer.',
  'Lift small things first to grow. Your size goes from EF0 up to EF5.',
  'Breaking things fills your Surge. Press Space or the Surge button for a few seconds of extra wind.',
  'Storm Season has 24 storms in six places. The fourth storm in each place has a giant thing to bring down.',
  'Each storm has three stars: the main job, a bonus job, and a maths answer for the gold star.',
  `The first three storms are ready now. After that, ${NEW_STORMS_A_DAY === 1 ? 'one new storm opens' : `${NEW_STORMS_A_DAY} new storms open`} each day. You can play the others again any time.`,
  'The Big Storm is three minutes in Storm Town, the same for everybody. The Sandbox opens later.',
  'Spend your coins in the Storm Lab to make your twister better.',
  `Mega Twister comes once a storm. A right answer makes you the biggest twister for ${MEGA_SECONDS} seconds.`,
  `If time runs out, a right answer gives you a Second wind with ${SECOND_WIND_SECONDS} more seconds, once a storm.`,
  `Stars unlock ${PRIZES_TO_WIN} twister looks. Each one needs a right answer to win it.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Tornado Simulator: Storm County by oryn-dev, MIT licence.',
];
