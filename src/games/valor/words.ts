/**
 * Every fixed line Valor Party shows and Bella can say (docs/VALOR-PLAN.md): the welcome guide, the maths set lines, the battle's
 * calls and How to play (its numbers read from shared/valor/config.ts). The screens use these words and voiceLines.ts
 * builds the clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud
 * here (the question pop-up has its own Hear it).
 */
import { BOSSES, FREE_BOSSES, NEW_BOSSES_A_DAY, POWER_SECONDS, HEROES_TO_WIN, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/valor/config';
// @ts-expect-error the game's own list of calls, a plain script with no types
import { ALL_LINES } from './arena/src/lines.js';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/valor/';

/** The opening words (while the game loads). */
export const OPENING = 'A row of grumpy giants is blocking the road. Five little heroes know what to do.';

/** What is called out in a battle (the game asks for one to be read). */
export const CALL_LINES = ALL_LINES as readonly string[];

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Valor Party!', say: `Welcome to Valor Party! Lead five heroes against ${BOSSES} giant bosses. Tire each one out and it goes off for a nap.` },
  { title: 'Your team fights by itself', say: 'Your heroes attack on their own. You press their skills at just the right moment.' },
  { title: 'Watch the red bar', say: 'A red bar means the boss is about to do something big. Press the skill that glows to shield, stop it or heal.' },
  { title: 'Maths moments', say: 'Full power, a team heal, getting back up, golden chests and new heroes each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Let’s go, heroes!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Pick five heroes for your team, or press Pick for me.',
  'Tough heroes stand in the front row. Heroes who shoot or heal stand in the back row.',
  'Your heroes attack by themselves. When a red bar shows, press the skill that glows.',
  'When little helpers come, tap one to hit it first.',
  'Two heroes with a combo can do one big move together.',
  `The first ${FREE_BOSSES} bosses are ready now. After that, ${NEW_BOSSES_A_DAY === 1 ? 'one new boss opens' : `${NEW_BOSSES_A_DAY} new bosses open`} each day. You can battle the others again any time.`,
  'Every boss has three stars to win.',
  'Battles give XP, which makes your whole team stronger. Skill points make skills stronger.',
  'Beat a boss to try it again on Hard.',
  'Boss Rush opens after boss 3. How many bosses can you beat in a row?',
  `Full power makes every skill ready and your team twice as strong for ${POWER_SECONDS} seconds.`,
  'A right answer can also heal your team or get everybody back up.',
  `It can open a golden chest, or win one of ${HEROES_TO_WIN} new heroes.`,
  'Keys: 1 to 5 use the small skills, Q W E R T the big ones, Space the glowing one, and P pauses.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Valor Party: Boss Rush by Kenny Tu, MIT licence.',
];
