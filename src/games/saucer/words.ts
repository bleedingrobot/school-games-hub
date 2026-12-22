/**
 * Every fixed line Saucer Snatch shows and Bella can say (docs/SAUCER-PLAN.md): the welcome guide, the maths set lines, the game's
 * calls, the Mothership's orders, each rival's hello and How to play (its numbers read from shared/saucer/config.ts). The screens use these words and voiceLines.ts
 * builds the clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud
 * here (the question pop-up has its own Hear it).
 */
import { NEW_MISSIONS_A_DAY, MEGA_SECONDS, PRIZES_TO_WIN, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/saucer/config';
// @ts-expect-error the game's own list of calls, a plain script with no types
import { ALL_LINES } from './ship/js/lines.js';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/saucer/';

/** The opening words (while the game loads). */
export const OPENING = 'Warm up the beam. The Mothership is calling.';

/** What is called out in a flight, and what the Mothership or a rival says before one (the game asks for one to be read). */
export const CALL_LINES = ALL_LINES as readonly string[];

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Saucer Snatch!', say: 'Welcome to Saucer Snatch! You are Captain Quack, and the Space Zoo needs visitors. Beam them up!' },
  { title: 'Fly, then stop', say: 'Slide your finger or use the arrow keys to fly. Let go to stop, and your beam switches on by itself.' },
  { title: 'Everyone gets home', say: 'Everything you snatch goes to the Space Zoo for tea, then gets beamed home safe.' },
  { title: 'Maths moments', say: 'The Mega Beam, extra time, gold stars and new saucers each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Let’s fly!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Slide your finger anywhere to fly, or use the arrow keys. Let go to stop. Your beam switches on by itself.',
  'Little things pop up fast. Big things are slow, and they fall if you fly off too soon.',
  'Snatch things quickly, one after another, to build a combo worth up to five times the points.',
  'Keep out of the search lights. They jam your beam, and you drop everything.',
  'A golden animal hides in each place. It runs away, but it gets tired.',
  'There are 20 missions in five places. Reach the target, finish the list, or beat a rival captain.',
  'Fly fast into a rival to bump them. They drop the lot!',
  'Each mission has three stars: finish it, do it really well, and answer right for the gold star.',
  `The first three missions are ready now. After that, ${NEW_MISSIONS_A_DAY === 1 ? 'one new mission opens' : `${NEW_MISSIONS_A_DAY} new missions open`} each day. You can fly the others again any time.`,
  'In a Sky Rush, everything you snatch adds time to the clock. How long can you keep flying?',
  'Spend your space coins in the Workshop to make your saucer better.',
  `The Mega Beam comes once a flight. A right answer gives you a giant beam that works while you fly, for ${MEGA_SECONDS} seconds.`,
  'If the clock runs out too soon, a right answer gives you more time, once a flight.',
  `Stars unlock ${PRIZES_TO_WIN} new saucers, beams and hats. Each one needs a right answer to win it.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Hover to Abduct by IsaacSuo, MIT licence.',
];
