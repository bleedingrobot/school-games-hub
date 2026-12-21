/**
 * Every fixed line Roadster Flip shows and Bella can say (docs/ROADSTER-PLAN.md): the welcome guide, the maths set lines and How
 * to play (its numbers read from shared/roadster/config.ts). The screens use these words and voiceLines.ts builds the clip
 * list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here (the
 * question pop-up has its own Hear it).
 */
import { LANDING_BONUS_PERCENT, PAINTS_TO_UNLOCK, SUPER_TANK_PERCENT, VISIT_POINTS, VISIT_QUESTIONS, RUNS_A_DAY } from '../../../shared/roadster/config';
import { runsDoneLine, runsLeftLine } from '../runsToday';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/roadster/';

/** The opening words (while the game loads). */
export const OPENING = 'Engines on! The stunt park is open.';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Roadster Flip!', say: 'Welcome to Roadster Flip! Drive up the giant ramp, flip your car in the air and land on your wheels.' },
  { title: 'Drive and let go', say: 'Hold Gas to drive. Suction keeps you on the ramp, even upside down. At the top, tap Let go.' },
  { title: 'Flip and land', say: 'In the air, use the turn buttons to spin. Get your wheels down, then hold Gas to fire the thrusters and land softly.' },
  { title: 'Maths moments', say: 'A super tank, a landing bonus and new challenges, worlds and paints each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Ready, set, go!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'J-Ramp: hold Gas to drive up the ramp. Suction keeps you on the wall and the ceiling. At the top, tap Let go.',
  'In the air, the turn buttons spin the car. Get the wheels pointing down before you land.',
  'Hold Gas in the air to fire the thrusters under the car. They slow your fall so you land softly.',
  'Car Jump: hit the kicker inside the speed window, fly over every parked car and land on the ramp.',
  'Boost pushes you faster. Brake slows you down. Thruster gas runs out, so use it at the end.',
  'More spins, more air time and a softer landing all score more. Landing on the roof or crooked is a crash.',
  `Super tank! comes before each run. A right answer gives ${SUPER_TANK_PERCENT}% more thruster gas for that run.`,
  `After a good landing a bonus question pops up. A right answer adds ${LANDING_BONUS_PERCENT}% to your score.`,
  `Mega Ramp and Long Jump, the Moon, Mars and Arcade worlds, and ${PAINTS_TO_UNLOCK} paints each need one right answer to unlock.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Roadster Flip by thefhiter, MIT licence.',
  `You can start ${RUNS_A_DAY} runs a day. Come back tomorrow for more.`,
];

/** The limit line on the screen ("7 of 10 runs left today"), and the note when they are used up. Not read aloud (changing numbers). */
export const runsLeft = (used: number, allowed: number) => runsLeftLine(used, allowed, 'runs');
export const runsDone = (allowed: number) => runsDoneLine(allowed, 'runs');
