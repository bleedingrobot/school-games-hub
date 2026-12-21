/**
 * Every fixed line Blocky Survivors shows and Bella can say (docs/BLOCKY-PLAN.md): the welcome guide, the power set lines
 * and How to play (its numbers read from shared/blocky/config.ts). The screens use these words and voiceLines.ts builds
 * the clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here
 * (the question pop-up has its own Hear it).
 */
import { CRATE_SECONDS, VISIT_POINTS, VISIT_QUESTIONS, RUNS_A_DAY } from '../../../shared/blocky/config';
import { runsDoneLine, runsLeftLine } from '../runsToday';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/blocky/';

/** The game's one-line pitch (the loading card). */
export const OPENING = 'Three little robots against a never-ending army of blocks. How long can you last?';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Blocky Survivors!', say: 'Welcome to Blocky Survivors! Pick a robot and stay alive as long as you can while the blocks close in.' },
  { title: 'Just move', say: 'Your robot attacks all by itself. You only move: drag anywhere on a tablet, or use the arrow keys on a computer.' },
  { title: 'Collect and level up', say: 'Smashed blocks drop gems. Grab them to level up, then pick one of three cards to power up your robot.' },
  { title: 'Maths moments', say: 'When the power crate is full, tap it and answer right for a bonus card. If you fall, answer right for a second wind. And after a boss chest, answer to open it again.' },
];
export const GUIDE_DONE = 'Let’s go!';

export const SAY_VISIT_DONE = 'Power set done! Great work.';

/** The maths set line beside the buttons (a "power set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;
export const visitDone = (points: number) => `Power set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Pick one of three robots. Each has its own weapon and its own special move.',
  'Your robot attacks by itself. You just move: drag anywhere on a tablet or phone, or use the arrow keys or WASD on a computer.',
  'Tap the special move button, or press Space, when it is charged.',
  'Smashed blocks drop gems. Collect them to level up, then pick one of three cards: a new weapon, a gadget, or a level up for one you have.',
  'Big bosses come along every few minutes. Beat one for a boss chest.',
  `The Power crate fills up after ${Math.round(CRATE_SECONDS / 60 * 2) / 2} minutes of play. Tap it and answer right for a bonus card.`,
  'If your robot falls, answer right for a Second wind and jump back up with full health. You get one Second wind each run.',
  'Picked up a boss chest? Answer right with Double chest! and you open it again.',
  `A power set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  `You can start ${RUNS_A_DAY} runs a day. Come back tomorrow for more.`,
];

/** The limit line on the screen ("7 of 10 runs left today"), and the note when they are used up. Not read aloud (changing numbers). */
export const runsLeft = (used: number, allowed: number) => runsLeftLine(used, allowed, 'runs');
export const runsDone = (allowed: number) => runsDoneLine(allowed, 'runs');
