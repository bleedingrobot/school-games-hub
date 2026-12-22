/**
 * Every fixed line Wave Riders shows and Bella can say (docs/WAVERIDERS-PLAN.md): the welcome guide, the maths set lines, the race's
 * calls, each boss's hello and How to play (its numbers read from shared/waveriders/config.ts). The screens use these words and voiceLines.ts
 * builds the clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud
 * here (the question pop-up has its own Hear it).
 */
import { NEW_RACES_A_DAY, SUPER_SECONDS, PRIZES_TO_WIN, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/waveriders/config';
// @ts-expect-error the game's own list of calls, a plain script with no types
import { ALL_LINES } from './sea/js/lines.js';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/waveriders/';

/** The opening words (while the game loads). */
export const OPENING = 'Start your engine. The Wave Cup is waiting.';

/** What is called out in a race and what each boss says before one (the game asks for one to be read). */
export const CALL_LINES = ALL_LINES as readonly string[];

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Wave Riders!', say: 'Welcome to Wave Riders! Race over real rolling waves, win five cups and beat every boss.' },
  { title: 'You just steer', say: 'Your boat goes by itself. You steer it with your thumb or the arrow keys.' },
  { title: 'Gates and boosts', say: 'Go through the green gates to fill your boost, then zoom. Fly off a ramp and do a trick for even more.' },
  { title: 'Maths moments', say: 'A Super Boost, a dolphin tow, gold stars and new boats each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Let’s race!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Your boat goes by itself. Steer with your thumb, or the left and right arrow keys. The down arrow slows down.',
  'Go through the green gate each time. The yellow arrow points to it. Gates and blue rings fill your boost.',
  'Hold Space or the rocket button to boost. Tap it in the air to do a trick, and you get more boost.',
  'Scoop up golden shells. Spend them at the dock to make your boat faster, tougher and better at turning.',
  'On the Deep Run you drive a submarine. Slide your thumb up to rise and down to dive, or use the up and down arrow keys.',
  'The Wave Cup has 20 races in five cups. The last race of each cup has a boss to beat.',
  'Each race has three stars: finish in the top three, win it, and answer right for the gold star.',
  `The first three races are ready now. After that, ${NEW_RACES_A_DAY === 1 ? 'one new race opens' : `${NEW_RACES_A_DAY} new races open`} each day. You can race the others again any time.`,
  `A Super Boost comes once a race. A right answer makes you super fast for ${SUPER_SECONDS} seconds, and nothing can slow you down.`,
  'If you are last and far behind, a right answer calls two dolphins to pull you back to the race.',
  `Stars unlock ${PRIZES_TO_WIN} new boats and outfits. Each one needs a right answer to win it.`,
  'In a Time trial you race the clock, and everyone has the same boat. Can you beat your best lap?',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Wave Riders by Davi, MIT licence. Boats by Kenney.',
];
