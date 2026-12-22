/**
 * Every fixed line Barrelwing shows and Bella can say (docs/BARRELWING-PLAN.md): the welcome guide, the maths set lines, the game's
 * story and calls, and How to play (its numbers read from shared/barrelwing/config.ts). The screens use these words and
 * voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions and changing numbers are
 * never read aloud here (the question pop-up has its own Hear it).
 */
import { NEW_STAGES_A_DAY, PRIZES_TO_WIN, SUPER_SECONDS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/barrelwing/config';
import { ALL_LINES } from './engine/src/game/data/words';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/barrelwing/';

/** The opening words (while the game loads). */
export const OPENING = 'Tie your scarf and grab your post bag.';

/** The story and what is called out in a run (the game asks for one to be read). */
export const CALL_LINES: readonly string[] = ALL_LINES;

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Barrelwing!', say: 'Welcome to Barrelwing! You are Pip, the bravest post squirrel in the sky.' },
  { title: 'Run and flap', say: 'Run with the arrow keys or the buttons on the screen. Jump, then jump again in the air to flap.' },
  { title: 'Smash and bounce', say: 'Dash into barrels to smash them, and bounce on the heads of baddies. Look for three sky gems in every stage.' },
  { title: 'Maths moments', say: 'Gold buttons give you a boost for one maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Let’s go!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Run with the arrow keys or A and D. Jump with space, and jump again in the air to flap. On a tablet, use the buttons on the screen.',
  'Dash with shift or X. A dash smashes barrels and gets you over gaps.',
  'Bounce on the heads of baddies. Hold down in the air to pound the ground.',
  'If you fall or lose your hearts, you go back to the last flag. You can carry on as many times as you like.',
  'Every stage has three sky gems, three stars and three stamps to win.',
  'There are 12 stages and a dragon to catch. Then nine Sky Trials open.',
  `The first three stages are ready now. After that, ${NEW_STAGES_A_DAY === 1 ? 'one new stage opens' : `${NEW_STAGES_A_DAY} new stages open`} each day. You can play the others again any time.`,
  'In a Sky Sprint you fly on and on through the gaps. How far can you get?',
  'In a Barrel Brawl you bump another courier off the platforms. Nobody gets hurt.',
  `Super courier comes once a stage. A right answer gives you every power for ${SUPER_SECONDS} seconds.`,
  'If you run out of lives, a right answer gives you a second wind, once a go.',
  'After each run, a right answer wins you more sky shards.',
  `Sky shards get you ${PRIZES_TO_WIN} prizes: new friends, wind trails and upgrades. Each one needs a right answer to win it.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Barrelwing: The Great Sky Heist by lukifer23, MIT licence.',
];
