/**
 * Every fixed line Marble Mist shows around the game and Bella can say (docs/MIST-PLAN.md): the welcome guide, the maths
 * set lines and How to play (numbers from shared/mist/config.ts). The screens use these words and voiceLines.ts builds
 * the clip list from them, so text and clips can't drift. Maths questions are never read aloud here (the question pop-up
 * has its own Hear it).
 */
import { NEW_LEVELS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/mist/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/mist/';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Marble Mist!', say: 'Welcome to Marble Mist! Race your marble down floating courses in the clouds, against ten other marbles.' },
  { title: 'Steer', say: 'Hold your finger or the mouse where you want to roll. The arrow keys work too. Follow the yellow arrow.' },
  { title: 'Brake before corners', say: 'Slow down before the edges. If you fall, you pop back at the last checkpoint and keep racing.' },
  { title: 'Maths moments', say: 'Answer a maths question for a turbo roll, for bubbles that save you, for bonus coins, or to unlock a new marble.' },
];

export const GUIDE_DONE = 'Off you roll! Good luck in the mist.';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Steer with your finger, the mouse, the arrow keys or a game controller. Roll to the finish before the other marbles.',
  'The fog hides what is coming. Follow the yellow arrow, and look at the little map to see the next bend.',
  'Brake before the edges. If you fall or get squashed, you pop back at the last checkpoint.',
  `Finish a course to open the next one. ${NEW_LEVELS_A_DAY} new courses can open each day. Race the open ones as often as you like.`,
  'Easy is best to start with. When you win a course, try it on Normal and then Hard for a better medal.',
  'Turbo roll: a gold button near the start of each race. Answer a maths question to roll much faster for 10 seconds.',
  'Bubble: after two falls, answer a maths question for 3 bubbles. A bubble puts you back right where you fell.',
  'Bonus coins: when a race ends a maths question pops up. Answer right to double your coins.',
  'Bet: pick a marble, bet some play coins and watch the race. The coins are only for this game.',
  'Marbles: spend coins and answer a maths question to unlock a new look. You can unlock one new marble a day.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
