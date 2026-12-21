/**
 * Every fixed line Magic Attic shows around the rooms and Bella can say (docs/ATTIC-PLAN.md): the welcome guide, the maths
 * set lines and How to play (numbers from shared/attic/config.ts). The screens use these words and voiceLines.ts builds
 * the clip list from them, so text and clips can't drift. Maths questions are never read aloud here (the question pop-up
 * has its own Hear it).
 */
import { BOOST_GIFT, HALF_COINS, HALF_SECONDS, NEW_ROOMS_A_DAY, RESCUE_SECONDS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/attic/config';

/** Relative to the page, so it works on any address the site is served from. */
export const VOICE_FOLDER = 'voice/attic/';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Magic Attic!', say: 'Welcome to Magic Attic! A witch’s house is full of clutter. Can you find the things on your list?' },
  { title: 'Find things', say: 'Look at your list, then tap each thing when you spot it in the room.' },
  { title: 'Zoom in', say: 'Pinch or use the magnifier to zoom in. Drag to look around.' },
  { title: 'The clock', say: 'Find everything before the clock runs out. Tap the clock for Relaxed mode: answer a maths question and that room has no clock.' },
  { title: 'Maths moments', say: 'Out of boosters, or out of time? Answer a maths question to get more. After a room, a right answer doubles your coins.' },
];

export const GUIDE_DONE = 'Happy hunting!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  `You can clear ${NEW_ROOMS_A_DAY} new rooms a day. Replay the rooms you have already cleared as often as you like.`,
  'Find every thing on your list. Tap it when you spot it in the room.',
  'Pinch, scroll or tap the magnifier to zoom in. Drag to look around.',
  'Every room hides a golden mouse too. Find it for extra coins.',
  'Some lists show pictures, some show shadows, and some show words.',
  'Tap the clock to switch Relaxed mode on or off. In Relaxed mode, each room starts with a maths question: answer it right and that room has no clock.',
  'With the clock on, a wrong tap takes 2 seconds off.',
  'Boosters: a hint shows one thing, freeze stops the clock, and the clock button adds time.',
  `Out of a booster? Answer a maths question right for ${BOOST_GIFT} more, or buy one with coins.`,
  `Out of time? Answer a maths question right for ${RESCUE_SECONDS} more seconds, once a room.`,
  `Halfway through a room, a maths question pops up. Answer it right for ${HALF_SECONDS} more seconds, or ${HALF_COINS} coins in Relaxed mode.`,
  'After a room, answer a maths question right to double that room’s coins.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
