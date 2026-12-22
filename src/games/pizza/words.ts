/**
 * Every fixed line Block City Pizza Dash shows and Bella can say (docs/PIZZA-PLAN.md): the welcome guide, the maths set lines, each
 * shift's hello and How to play (its numbers read from shared/pizza/config.ts). The screens use these words and voiceLines.ts
 * builds the clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud
 * here (the question pop-up has its own Hear it).
 */
import { KARTS_TO_WIN, NEW_SHIFTS_A_DAY, RESCUE_SECONDS, TURBOS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/pizza/config';
// @ts-expect-error the game's own list of shifts, a plain script with no types
import { SHIFTS } from './city/js/shifts.js';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/pizza/';

/** The opening words (while the game loads). */
export const OPENING = 'Tony’s oven is hot. Hop in your kart!';

/** What is said before each shift (the game asks for one to be read when its card opens). */
export const HELLOS: readonly string[] = (SHIFTS as { say: string }[]).map((s) => s.say);

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Block City!', say: 'Welcome to Block City Pizza Dash! Tony makes the pizzas and you deliver them. There are twenty shifts in five places, all the way to the moon!' },
  { title: 'Drive your kart', say: 'On a tablet, your kart drives by itself. Slide your left thumb to steer. On a computer, use the arrow keys.' },
  { title: 'Follow the arrows', say: 'Drive into the glowing ring at the shop to pick up pizzas. Then follow the orange arrows to each house.' },
  { title: 'Drift for a boost', say: 'Hold Drift while you turn. When the sparks go orange, let go for a big boost!' },
  { title: 'Maths moments', say: 'Turbos, second chances, gold stars and new karts each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Let’s drive!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Pick up pizzas in the ring at Tony’s, then drop them off in the ring at each house.',
  'On a tablet, slide your left thumb to steer. On a computer, use the arrow keys.',
  'Hold Drift, or the Space bar, while you turn. Let go when the sparks are orange for a boost.',
  'Blue arrows on the road zoom you along. Orange ramps make you fly!',
  'There are 20 shifts in five places. The fourth shift in each place is a race against a rival.',
  'Each shift has three stars: finish it, reach its goal, and answer right for the gold star.',
  `The first three shifts are ready now. After that, ${NEW_SHIFTS_A_DAY === 1 ? 'one new shift' : `${NEW_SHIFTS_A_DAY} new shifts`} can be finished each day. You can drive the others again any time.`,
  `The gold button gives you ${TURBOS} turbos for a right answer, once a drive.`,
  `If the clock runs out, a right answer gives you ${RESCUE_SECONDS} more seconds, once a drive. In a race, it gives your rival a flat tyre!`,
  `Stars unlock ${KARTS_TO_WIN} new karts. Each one needs a right answer to win it. Coins and tips buy funny things for your helmet.`,
  'In Pizza Rush, every pizza adds time to the clock. How many can you deliver?',
  'In My City you can build with blocks and ramps, then drive over them. It is all saved for next time.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Block City Pizza Dash by Trevor Banks, MIT licence.',
];
