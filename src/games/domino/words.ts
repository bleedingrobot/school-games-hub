/**
 * Every fixed line Domino Topple shows and Bella can say (docs/DOMINO-PLAN.md): the welcome guide, the maths set lines and
 * How to play (its numbers read from shared/domino/config.ts). The screens use these words and voiceLines.ts builds the clip
 * list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here (the question
 * pop-up has its own Hear it).
 */
import { FREE_LEVELS, NEW_LEVELS_A_DAY, SETS_TO_WIN, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/domino/config';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/domino/';

/** The opening words (while the game loads). */
export const OPENING = 'Line them up. One little push, and down they go!';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Domino Topple!', say: 'Welcome to Domino Topple! Build a long row, give it a push, and watch it all fall down.' },
  { title: 'Draw a row', say: 'Drag your finger from Start to Goal. Dominoes pop up along your line.' },
  { title: 'Press GO', say: 'Press GO and the hammer starts your row. If it stops, a red ring shows you where to fix it.' },
  { title: 'Three stars', say: 'Reach the goal, knock over the gold star, and answer a maths question for the third star.' },
  { title: 'Maths moments', say: 'The Magic hand, more dominoes, gold stars and new domino sets each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Let’s build!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Pick a piece at the bottom, then tap the table to put it down. Drag to lay a whole row of dominoes.',
  'Start your row by the hammer, the toy car or the marble. Lay it all the way to the goal.',
  'Leave no big gaps. A domino can only knock over one that is close.',
  'Small dominoes knock over tall ones. Tall ones knock over giants. Giants knock over nearly anything.',
  'Use two fingers to move and zoom the table. On a computer, use the mouse wheel.',
  'To move a piece, tap Move, then drag it. Tap a piece to turn it or take it away.',
  'If you get stuck, call the Magic hand. A right answer shows you where every piece goes.',
  'Each level has three stars: reach the goal, knock over the gold star, and answer right.',
  `The first ${FREE_LEVELS} levels are ready now. After that, ${NEW_LEVELS_A_DAY} new levels open each day. You can play the others again any time.`,
  'At the Topple Party you can build anything. Every star puts more in your party box.',
  `Stars unlock ${SETS_TO_WIN} new sets of dominoes. Each one needs a right answer to win it.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Domino Topple by Ron Picard, MIT licence.',
];
