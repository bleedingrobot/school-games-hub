/**
 * Every fixed line Kaiju Dokan shows and Bella can say (docs/KAIJU-PLAN.md): the welcome guide, the maths set lines and How
 * to play (its numbers read from shared/kaiju/config.ts). The screens use these words and voiceLines.ts builds the clip
 * list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here (the
 * question pop-up has its own Hear it).
 */
import { COLOURS_TO_UNLOCK, RAMPAGE_BONUS_PERCENT, VISIT_POINTS, VISIT_QUESTIONS, RAMPAGES_A_DAY } from '../../../shared/kaiju/config';
import { runsDoneLine, runsLeftLine } from '../runsToday';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/kaiju/';

/** The opening words (while the game loads). */
export const OPENING = 'The sun is setting over Bay City. Something big is rising from the sea.';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Kaiju Dokan!', say: 'Welcome to Kaiju Dokan! You are a giant monster. Stomp through the city and smash 40 percent of it before the time runs out.' },
  { title: 'Move and smash', say: 'Move with the stick on the left or the W A S D keys. Punch, tail spin, jump and stomp, and roar with the buttons. Hold breath for magma breath when your energy is up.' },
  { title: 'Watch out', say: 'Tanks and helicopters fight back. If your HP runs out, the rampage ends. Knocking down buildings fills your energy and gives a little HP back.' },
  { title: 'Maths moments', say: 'A power up, a second wind, a rampage bonus and new kaiju colours each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Time to stomp!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'You are a giant kaiju. Smash 40% of Bay City in 4 minutes to clear the stage, then keep smashing for a bigger score.',
  'On a tablet: drag on the left to move and on the right to turn the camera. The buttons punch, tail spin, jump, breathe magma (hold) and roar.',
  'On a computer: W A S D to move, Shift to run, the mouse to look. Left click punches, E is the tail, Space jumps and stomps, hold right click for magma breath, Q roars.',
  'Buildings fall floor by floor. Knock out the bottom and the whole building comes down. Keep smashing for a combo of up to five times the points.',
  'Tanks and helicopters fight back. Stomp, punch or breathe on them. If your HP runs out, the rampage ends.',
  'Power up! comes once a rampage. A right answer fills your magma breath.',
  'When your HP gets low, Second wind! comes once a rampage. A right answer gives you half your HP back.',
  `When a rampage ends with a score, a bonus question pops up. A right answer adds ${RAMPAGE_BONUS_PERCENT}% to your score.`,
  `Pick your kaiju's colour on the menu. The first is free, and the other ${COLOURS_TO_UNLOCK} each need one right answer.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Kaiju Dokan by tanuu5, MIT licence.',
  `You can start ${RAMPAGES_A_DAY} rampages a day. Come back tomorrow for more.`,
];

/** The limit line on the screen ("7 of 10 rampages left today"), and the note when they are used up. Not read aloud (changing numbers). */
export const runsLeft = (used: number, allowed: number) => runsLeftLine(used, allowed, 'rampages');
export const runsDone = (allowed: number) => runsDoneLine(allowed, 'rampages');
