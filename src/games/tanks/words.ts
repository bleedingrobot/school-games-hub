/**
 * Every fixed line Battle Tank Arena shows and Bella can say (docs/TANKS-PLAN.md): the welcome guide, the maths set lines
 * and How to play (its numbers read from shared/tanks/config.ts). The screens use these words and voiceLines.ts builds
 * the clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here
 * (the question pop-up has its own Hear it).
 */
import { CRATE_AFTER_SECONDS, NEW_STAGES_A_DAY, PAINTS_TO_UNLOCK, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/tanks/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/tanks/';

/** The opening words (while the game loads). */
export const OPENING = 'Engines on, commander. The arena is waiting.';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Battle Tank Arena!', say: 'Welcome to Battle Tank Arena! Drive your tank, collect gems and beat the boss at the end of every stage.' },
  { title: 'Drive and aim', say: 'On a tablet, the left thumb drives and the right thumb aims and fires. On a computer, use W A S D to drive and the mouse to aim.' },
  { title: 'Gems and skills', say: 'Knocked out tanks drop gems. Collect enough gems and you pick a new skill, like fireballs or lightning.' },
  { title: 'Maths moments', say: 'A power crate, a second chance, double coins and new tank paints each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Roll out!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'There are 10 levels of 5 stages. Finish the stage mission, then beat the boss to open the next stage.',
  `You can clear ${NEW_STAGES_A_DAY} new stages a day. Replay the stages you have already cleared as often as you like.`,
  'On a tablet the left thumb drives and the right thumb aims and fires. On a computer, W A S D or the arrows drive, the mouse aims, and holding the mouse or Space fires.',
  'Knocked out tanks drop gems and coins. Gems level up your tank: pick one of three skills each time. Coins buy Garage upgrades that stay forever.',
  `Once a stage, after ${CRATE_AFTER_SECONDS} seconds, a gold Power crate button shows. A right answer gives you a free skill.`,
  'If your tank is knocked out, you get one second chance a stage. A right answer brings it back with half its health.',
  'After you beat a boss, a right answer doubles the coins you won in that stage.',
  `Pick a tank paint in the Garage. The first is free, and the other ${PAINTS_TO_UNLOCK} each need one right answer.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Battle Tank Arena by Bot-Dot-Net, MIT licence.',
];
