/**
 * Every fixed line Hyper Ping Pong shows and Bella can say (docs/PINGPONG-PLAN.md): the welcome guide, the maths set lines, each
 * robot's hello and How to play (its numbers read from shared/pingpong/config.ts). The screens use these words and voiceLines.ts
 * builds the clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud
 * here (the question pop-up has its own Hear it).
 */
import { BATS_TO_WIN, NEW_FOES_A_DAY, POWER_POINTS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/pingpong/config';
// @ts-expect-error the game's own list of players, a plain script with no types
import { FOES } from './table/js/foes.js';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/pingpong/';

/** The opening words (while the game loads). */
export const OPENING = 'Grab your bat. The robots are warming up.';

/** What each robot on the tour says before a match (the game asks for one to be read when its card opens). */
export const HELLOS: readonly string[] = (FOES as { say: string }[]).map((f) => f.say);

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Hyper Ping Pong!', say: 'Welcome to Hyper Ping Pong! Twenty robots are waiting on the World Tour. Can you beat them all?' },
  { title: 'Move your bat', say: 'Slide your finger or move the mouse to move your bat. Get it behind the ball and it hits by itself.' },
  { title: 'Swipe your shots', say: 'Swipe up as you hit for topspin. Swipe sideways to bend the ball. Swipe fast for a smash!' },
  { title: 'Maths moments', say: 'The Power bat, saving a lost point, gold stars and new bats each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Let’s play!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Slide your finger or move the mouse to move your bat. Tap or click to serve.',
  'A ring on the table shows where the ball will land. Get your bat behind it.',
  'Swipe up as you hit for topspin. Swipe sideways to bend the ball. A fast swipe is a smash.',
  'The World Tour has 20 robots in five cups. The fourth robot in each cup is a boss with a trick.',
  'Each robot has three stars: win the match, reach its goal, and answer right for the gold star.',
  `The first three robots are ready now. After that, ${NEW_FOES_A_DAY === 1 ? 'one new robot' : `${NEW_FOES_A_DAY} new robots`} can be beaten each day. You can play the others again any time.`,
  `Power bat! comes once a match. A right answer gives you a bigger bat and harder shots for ${POWER_POINTS} points.`,
  'If you are about to lose, a right answer lets you play the last point again, once a match.',
  `Stars unlock ${BATS_TO_WIN} new bats. Each one needs a right answer to win it.`,
  'Hyper Rally gets faster with every hit. You have three balls. How long can you last?',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Hyper Ping Pong by Danji Tosaka, MIT licence.',
];
