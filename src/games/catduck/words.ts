/**
 * Every fixed line CatDuck Pinball shows around the table and Bella can say (docs/CATDUCK-PLAN.md): the welcome guide,
 * the maths set lines and How to play (numbers from shared/catduck/config.ts). The screens use these words and
 * voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions are never read aloud here
 * (the question pop-up has its own Hear it).
 */
import { BONUS_PERCENT, LEVELS, LEVELS_PER_DAY, LUCKY_SECONDS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/catduck/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/catduck/';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to CatDuck Pinball!', say: 'Welcome to CatDuck Pinball! A cat and a duck share a pond. Keep the silver ball bouncing.' },
  { title: 'Launch', say: 'Hold your finger on the table to pull the plunger back, then let go to launch the ball.' },
  { title: 'Flip', say: 'Press the left half of the table for the left flipper, and the right half for the right flipper. On a keyboard, use the arrow keys.' },
  { title: 'Six tables', say: `Pick a table with the arrows. Each table has ${LEVELS} levels: reach the score to clear one. Clear all ${LEVELS} to open Endless mode.` },
  { title: 'Score big', say: 'Bounce off the lily pads, light C A T for double score, and ride the ramps to spell D U C K for an extra ball.' },
  { title: 'Maths moments', say: 'Lost your last ball? Answer a maths question for a rescue ball. You can also win a lucky start, a bonus after a game, and new balls to play with.' },
];

export const GUIDE_DONE = 'Flip away!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Hold your finger on the table to pull the plunger, then let go to launch. On a keyboard, hold Space.',
  'Press the left or right half of the table to flip that flipper. On a keyboard, use the left and right arrow keys.',
  'Bumpers give points. Hit all five targets for a big bonus.',
  'Roll over the three letters at the top for double score. Ride the ramps to spell the word for an extra ball.',
  'A ball down the right lane is saved. A ball down the middle is lost. You have three balls.',
  `There are six tables. Each has ${LEVELS} levels: reach the level's score and the game ends, cleared. Your next game plays the next level.`,
  `You can clear ${LEVELS_PER_DAY} levels a day on each table. After that, play free, or try another table.`,
  `Clear all ${LEVELS} levels of a table to open Endless mode: each time you lose the ball, a right answer brings it back.`,
  'Lost your last ball? Answer a maths question right for a rescue ball, once a game.',
  `Before a game, try a lucky start: a right answer doubles your score for the first ${LUCKY_SECONDS} seconds.`,
  `After a game, try the bonus: a right answer adds ${BONUS_PERCENT} percent to your score.`,
  'New balls unlock as your best score grows. The first time you play with one, answer a maths question to try it.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
