/**
 * Every fixed line Fists of Fluff shows and Bella can say (docs/FLUFF-PLAN.md): the welcome guide, the maths set lines,
 * the calls the game makes and How to play (its numbers read from shared/fluff/config.ts). The screens use these words and
 * voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions and changing numbers are
 * never read aloud here (the question pop-up has its own Hear it).
 */
import { HEROES_TO_UNLOCK, LEVELS, NEW_LEVELS_A_DAY, RIBBON_BONUS_PERCENT, SUPER_SECONDS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/fluff/config';

/** Relative to the page, so it works wherever the site is served from. */
export const VOICE_FOLDER = 'voice/fluff/';

/** The opening words (while the game loads). */
export const OPENING = 'Down in Plushmore, the old toys are waiting for Bear to bring them home.';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Fists of Fluff!', say: 'Mr Cotton has locked up every old toy in Plushmore. Bear is off to bring them home!' },
  { title: 'Moving and bopping', say: 'On a tablet, the stick on the left moves. The buttons on the right bop, kick, grab and roll. On a computer, the arrow keys move, J bops, K kicks, L grabs, Space rolls and U does the Fluff Spin.' },
  { title: 'Grumpy toys', say: 'Each grumpy toy wears a grumpy button. Bop it until the button pops off, and they cheer up.' },
  { title: 'Maths moments', say: 'Super Fluff, patching up, getting back on your paws, gold ribbons and new heroes each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Off you go, Bear!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** Lines the game itself says while playing. */
export const CALLS: readonly string[] = ['Boss time!', 'Toy rescued!', 'Super Fluff!', 'Everyone is home!', 'Great bopping!'];

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  `Mr Cotton has locked up every old toy in Plushmore. There are ${LEVELS} levels, and each one rescues one lost toy.`,
  'On a tablet: the stick on the left moves, and the buttons on the right bop, kick, grab and roll.',
  'On a computer: the arrow keys move, J bops, K kicks, L grabs, Space rolls and U does the Fluff Spin.',
  'Each grumpy toy wears a grumpy button. Bop it until the button pops off, and they cheer up.',
  'Each level has 3 stars: rescue the toy, find the golden button hidden in a box, and never get knocked down.',
  `You can finish ${NEW_LEVELS_A_DAY} new levels a day. Playing a level again is free.`,
  'Spend your buttons on upgrades at the workshop with Stitches. Patch up with thread: press R.',
  `Super Fluff! comes once a level. A right answer makes you twice as strong for ${SUPER_SECONDS} seconds.`,
  'Patch up! comes once a level. A right answer gives you half your stuffing back.',
  'If you are knocked down, Back on your paws! comes once a level. A right answer stands you up with full stuffing.',
  `When the toy box opens, answer right to give the toy a gold ribbon and get ${RIBBON_BONUS_PERCENT}% more buttons.`,
  `Bear is ready to go. The other ${HEROES_TO_UNLOCK} heroes each need one right answer.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Fists of Fluff by Lumi Pakkanen, MIT licence.',
];
