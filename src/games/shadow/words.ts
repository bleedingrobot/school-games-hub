/**
 * Every fixed line Shadow Shift shows and Bella can say (docs/SHADOW-PLAN.md): the welcome guide, the maths set lines, the
 * calls the game makes and How to play (its numbers read from shared/shadow/config.ts). The screens use these words and
 * voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions and changing numbers are
 * never read aloud here (the question pop-up has its own Hear it).
 */
import { FIRST_ROOMS, FRIENDS_TO_WIN, LEVELS, MOON_SECONDS, NEW_LEVELS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/shadow/config';

/** Relative to the page, so it works wherever the site is served from. */
export const VOICE_FOLDER = 'voice/shadow/';

/** The opening words (while the game loads). */
export const OPENING = 'Lights out! Only the shadows are solid tonight.';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Shadow Shift!', say: 'This is Pip. Pip is made of paper and lives on the wall. Pip can walk on shadows!' },
  { title: 'Move the lamp', say: 'Drag the lamp along the floor. Close to the wall makes big shadows. Far away makes small ones.' },
  { title: 'Ride the shadows', say: 'Stand on a shadow, then move the lamp. The shadow carries you! Get Pip to the red door.' },
  { title: 'Maths moments', say: 'The golden buttons need a maths answer: hints, Moon Jump, new paper friends and more. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Lamp on! Off you go.';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** Lines the game itself says while playing (src/games/shadow/wall/js/, say). */
export const CALLS: readonly string[] = [
  'Through the door!', 'You found the star!', 'You found the key!', 'The drawing came to life!', 'Moon Jump!',
  'A bright idea!', 'A new paper friend!', 'The candle is lit!', 'The candle went out. What a run!', 'You opened the moon door!',
];

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  `There are ${LEVELS} rooms over 6 nights. Get to the red door in each one.`,
  'On a tablet or phone: use the buttons to walk and jump, and drag anywhere else to move the lamp.',
  'On a computer: arrow keys walk and jump. Drag the lamp with the mouse, or use W, A, S and D.',
  'Only shadows and shelves are solid. If a lamp is closer to the wall than a toy, that toy has no shadow.',
  'If you fall in the water, or a moth nibbles you, you go back to the start of the room.',
  'Each room has 3 stars: one for the door, one for the hidden star, and one for using only a few lamp moves.',
  'Some rooms have a chalk drawing. Make a shadow fit it exactly to bring it to life.',
  `The first ${FIRST_ROOMS} rooms are open on day one. After that, ${NEW_LEVELS_A_DAY} new ones open each day.`,
  'Candle Run opens after room 4. How many doors can you reach before your candle burns out?',
  'Moonbeams buy new lamps that change the colour of the light.',
  'A bright idea shows you where the lamp should go. It needs a right answer.',
  `Moon Jump lets you jump twice as high for ${MOON_SECONDS} seconds, once a room. It needs a right answer.`,
  'You can light your candle again once in each Candle Run. It needs a right answer.',
  `There are ${FRIENDS_TO_WIN} more paper friends. Each one opens after a room and needs one right answer.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
