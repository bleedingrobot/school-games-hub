/**
 * Every fixed line Crayon Contraptions shows around the game and Bella can say (docs/CRAYON-PLAN.md): the welcome guide, the maths
 * set lines and How to play (numbers from shared/crayon/config.ts). The screens use these words and voiceLines.ts builds
 * the clip list from them, so text and clips can't drift. Maths questions are never read aloud here (the question pop-up
 * has its own Hear it).
 */
import { NEW_LEVELS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/crayon/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/crayon/';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Crayon Contraptions!', say: 'Welcome to Crayon Contraptions! Each sheet is a machine with a missing part. Draw it in crayon and watch every piece set off the next.' },
  { title: 'Draw', say: 'Pick a crayon and draw with your finger. Blue stays put, orange falls down, green bounces. Each new world brings a new crayon.' },
  { title: 'Press GO', say: 'Press GO to start the machine. Missed? Press Rewind, change your drawing and try again.' },
  { title: 'Maths moments', say: 'Answer a maths question for a hint, for more crayon, to skip a tricky level, or to win a gold sticker.' },
];

export const GUIDE_DONE = 'Off you go! Grab a crayon.';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Each sheet is a machine with a missing part. The story tells you what should happen, letter by letter. The dashed blue letter is the part you draw.',
  'Pick a crayon and draw with your finger. Blue stays put. Orange is heavy and falls. Green bounces. Yellow floats up. Purple swings from a pin. Red pushes things along. Black is a magnet.',
  'Press GO to start the machine. Missed? Press Rewind, change your drawing and try again. The eraser rubs out just the bit under it.',
  'Use less crayon for more stars, up to three on each level. Solve a level to open the next one. Every tenth level is a boss.',
  `You can open ${NEW_LEVELS_A_DAY} new levels a day. Replay the levels you have already solved as often as you like.`,
  'Live levels start by themselves after a countdown, so draw while they run. The floor is lava!',
  'Hint: answer a maths question to see a known answer, drawn faintly. After that, hints are free for the rest of the level.',
  'More crayon: when a level runs out of crayon, answer a maths question for half as much again. Once a level.',
  'Skip ticket: after a few tries on one level, answer a maths question to open the next level.',
  'Gold sticker: every time the ball lands and you solve a level, a maths question pops up. Answer right for a gold sticker.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
