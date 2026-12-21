/**
 * Every fixed line Wobble Rush shows and Bella can say (docs/WOBBLE-PLAN.md): the welcome guide, the maths set lines
 * and How to play (its numbers read from shared/wobble/config.ts). The screens use these words and voiceLines.ts builds
 * the clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here
 * (the question pop-up has its own Hear it).
 */
import { COLOURS_TO_UNLOCK, SHIELD_SECONDS, TIME_BONUS_SECONDS, TURBO_SECONDS, VISIT_POINTS, VISIT_QUESTIONS, RACES_A_DAY } from '../../../shared/wobble/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/wobble/';

/** The opening words (while the game loads). */
export const OPENING = 'The wobblers are lining up at the start. Get ready to rush!';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Wobble Rush!', say: 'Welcome to Wobble Rush! Race four other wobblers over a toy obstacle course to the finish gate.' },
  { title: 'Run, jump and dive', say: 'Use the stick or the arrow keys to run. Tap jump to hop, or hold it for a big jump. Dive gives you a quick lunge forward.' },
  { title: 'Watch out!', say: 'Spinning red bars knock you over and pink bumpers bounce you away. If you fall off, you go back to the last flag.' },
  { title: 'Maths moments', say: 'A turbo start, a bounce shield, a time bonus and new colours each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Ready, set, wobble!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Race four other wobblers over the obstacle course. Get to the finish gate first, as fast as you can.',
  'Move with the stick, or the arrow keys or W A S D. Jump with the jump button or the space bar. Hold it for a bigger jump.',
  'Dive, or the shift key, is a quick lunge forward. It is great for long gaps and for the finish line.',
  'Spinning red bars knock you over. Pink bumpers bounce you away. Fall off and you go back to the last flag.',
  'Drag on the course to look around. Finish under 45 seconds for bronze, 32 for silver and 25 for gold.',
  `Before GO, tap Turbo start. A right answer makes you run extra fast for ${TURBO_SECONDS} seconds.`,
  `In the race, tap Bounce shield. A right answer means the red bars can't knock you over for ${SHIELD_SECONDS} seconds.`,
  `After the finish, a Time bonus is offered. A right answer takes ${TIME_BONUS_SECONDS} seconds off your time.`,
  `Pick your wobbler's colour on the menu. Two are free, and the other ${COLOURS_TO_UNLOCK} each need one right answer.`,
  `You can run ${RACES_A_DAY} races a day. Come back tomorrow for more.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Wobble Rush 3D by YeonGyu Kim, MIT licence.',
];
