/**
 * Every fixed line Fruit Slice Party shows around the game and Bella can say (docs/FRUIT-PLAN.md): the welcome guide,
 * the maths set lines and How to play (numbers from shared/fruit/config.ts). The screens use these words and
 * voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions are never read aloud here
 * (the question pop-up has its own Hear it).
 */
import { BOOST_SECONDS, EXTRA_SECONDS, NEW_LEVELS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/fruit/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/fruit/';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Fruit Slice Party!', say: 'Welcome to Fruit Slice Party! Swipe across the flying fruit to slice it.' },
  { title: 'Watch out for bombs', say: 'Don’t slice the black bombs! A bomb ends your round, unless you answer a maths question right.' },
  { title: 'Levels', say: 'Start at Easy level 1. Reach the target score before the time runs out to open the next level.' },
  { title: 'Maths moments', say: 'Answer maths questions to keep going after a bomb, win extra time, get a juice boost, and try new blades.' },
]

export const GUIDE_DONE = 'Let’s slice!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Swipe your finger across the fruit to slice it. On a computer, hold the mouse button down and drag.',
  'Each fruit is worth points. Bananas and dragon fruit are worth the most.',
  'There are 10 levels at each speed: Easy, Busy and Expert. Each takes about 3 minutes. Reach the target score before the time runs out to open the next level.',
  'Win Easy level 5 to open Busy, and Busy level 5 to open Expert.',
  `You can win ${NEW_LEVELS_A_DAY} new levels a day. Replay the levels you have already won as often as you like.`,
  'Don’t slice the black bombs! A bomb sets your score to zero and ends the round.',
  'Slice a bomb, and you get one maths question a round. Answer right to keep your score and carry on.',
  `When the time runs out, answer a maths question right for ${EXTRA_SECONDS} more seconds. Once a round.`,
  `Tap Juice boost before a round. A right answer makes every fruit score double for the first ${BOOST_SECONDS} seconds.`,
  'New blades unlock as you win more levels. The first time you pick one, answer a maths question to try it.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
