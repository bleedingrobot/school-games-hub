/**
 * Every fixed line Fold shows and Bella can say (docs/FOLD-PLAN.md): the welcome guide, the maths set lines, the
 * calls the game makes and How to play (its numbers read from shared/fold/config.ts). The screens use these words and
 * voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions and changing numbers are
 * never read aloud here (the question pop-up has its own Hear it).
 */
import { FIRST_ROOMS, FRIENDS_TO_WIN, LEVELS, HOP_SECONDS, NEW_LEVELS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/fold/config';

/** Relative to the page, so it works wherever the site is served from. */
export const VOICE_FOLDER = 'voice/fold/';

/** The opening words (while the game loads). */
export const OPENING = 'The whole world is one sheet of paper. Fold it!';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Fold!', say: 'This is Tuck, an origami fox. Tuck lives on a sheet of paper and wants to get to the red door.' },
  { title: 'Fold the paper', say: 'Pull a corner and the paper folds over. Two places that were far apart can touch!' },
  { title: 'Look for faint shapes', say: 'Faint shapes are on the back of the paper. Fold it over to bring them to the front.' },
  { title: 'Ride the fold', say: 'Stand on a folded part, then pull the corner. The paper carries you!' },
  { title: 'Maths moments', say: 'The golden buttons need a maths answer: hints, Big Hop, new origami friends and more. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Paper ready! Off you go.';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** Lines the game itself says while playing (src/games/fold/paper/js/, say). */
export const CALLS: readonly string[] = [
  'Through the door!', 'You found the star!', 'You found the key!', 'The picture is whole!', 'Big Hop!', 'Off we go!',
  'A bright idea!', 'A new origami friend!', 'Full of ink again!', 'Out of ink. What a chase!', 'You opened the golden door!',
];

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  `There are ${LEVELS} rooms in 6 books. Get to the red door in each one.`,
  'On a tablet or phone: use the buttons to walk and jump, and drag anywhere on the paper to pull the corner.',
  'On a computer: arrow keys walk and jump. Drag the corner with the mouse, or use W, A, S and D.',
  'Ink is solid. Paper on top covers the ink under it, so a fold can hide a wall as well as bring a floor.',
  'If you fall off the page, or touch a pin or a bug, you go back to the start of the room.',
  'Each room has 3 stars: one for the door, one for the hidden star, and one for using only a few folds.',
  'Some rooms have a picture cut in half. Fold the paper so the two halves meet.',
  `The first ${FIRST_ROOMS} rooms are open on day one. After that, ${NEW_LEVELS_A_DAY} new ones open each day.`,
  'Paper Chase opens after room 4. How many doors can you reach before your ink runs out?',
  'Paperclips buy new papers that change the back of the sheet.',
  'A bright idea shows you where to pull the corners. It needs a right answer.',
  `Big Hop lets you jump twice as high for ${HOP_SECONDS} seconds, once a room. It needs a right answer.`,
  'You can fill up your ink once in each Paper Chase. It needs a right answer.',
  `There are ${FRIENDS_TO_WIN} more origami friends. Each one opens after a room and needs one right answer.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
