/**
 * Every fixed line the Claw Machine shows and Bella can say (docs/CLAW-PLAN.md): the welcome guide, the coin crate lines
 * and How to play (its numbers read from shared/claw/config.ts). The screens use these words and voiceLines.ts builds the
 * clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here (the
 * question pop-up has its own Hear it).
 */
import { COINS_RIGHT, CRATE_POINTS, CRATE_QUESTIONS, DAILY_COINS } from '../../../shared/claw/config';

/** Relative to the page, so it works wherever the site is served from. */
export const VOICE_FOLDER = 'voice/claw/';

export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to the Claw Machine!', say: 'Welcome to the Claw Machine! Grab toys and drop them in the prize hole to fill your Toy Book.' },
  { title: 'Put in a coin', say: 'Each go costs one play coin. You get free coins every day.' },
  { title: 'Aim the claw', say: 'Tap a toy to send the claw over it, or use the joystick. Then press DROP.' },
  { title: 'Maths helpers', say: 'Out of coins? Answer a maths question for more. You can also answer for a Super grip, or to double your stars.' },
];

export const GUIDE_DONE = 'Good luck!';

export const SAY_CRATE_DONE = 'Coin crate finished! Well done.';

export const SAY_DOUBLE = 'Double your stars!';

/** The coin crate line at the top. */
export const crateLine = (answered: number) => `Coin crate: ${answered} of ${CRATE_QUESTIONS}`;

export const crateDone = (points: number) => `Coin crate finished! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Put in a play coin. Tap a toy, or use the joystick or arrow keys, to move the claw over it.',
  'Press DROP. The claw goes down, grabs, and carries the toy to the prize hole at the front.',
  'Aim right at the middle of a toy, and don’t rush, or it can slip out of the claw.',
  'Drag the screen to look around the machine.',
  `You get ${DAILY_COINS} free coins each day. Out of coins? Answer a maths question for ${COINS_RIGHT} more.`,
  'Before you drop, tap Super grip and answer right. That toy can’t slip!',
  'Won a toy? Answer right to double its stars.',
  'Tap Toy Book to see the toys you have won and the ones still missing.',
  'There are four claw machines. Win more different toys to open the next one. Tap Machines to change.',
  'Rare, ultra rare and legendary toys are worth more stars. A legendary only comes on some days!',
  'Each week a visitor toy comes to every machine. Win it before it leaves!',
  `A coin crate is ${CRATE_QUESTIONS} maths moments. Finish one for ${CRATE_POINTS} points, plus 1 for each right answer.`,
];
