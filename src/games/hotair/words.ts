/**
 * Every fixed line Hot Air shows and Bella can say (docs/HOTAIR-PLAN.md): the welcome guide, the maths set lines and How
 * to play (its numbers read from shared/hotair/config.ts). The screens use these words and voiceLines.ts builds the clip
 * list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here (the
 * question pop-up has its own Hear it).
 */
import { COLOURS_TO_UNLOCK, LANDING_BONUS_PERCENT, VISIT_POINTS, VISIT_QUESTIONS, FLIGHTS_A_DAY } from '../../../shared/hotair/config';
import { runsDoneLine, runsLeftLine } from '../runsToday';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/hotair/';

/** The opening words (while the game loads). */
export const OPENING = 'It is a calm morning. The balloon is ready on the launch field.';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Hot Air!', say: 'Welcome to Hot Air! Fly your balloon as far as you can, then land softly on a dry, flat field.' },
  { title: 'Burn and vent', say: 'Hold burn to heat the air and go up. Hold vent to let hot air out and go down. The balloon answers late, so burn early and wait.' },
  { title: 'Every height has its own wind', say: 'You can only go up and down. The wind is different at each height. Green arrows on the ladder take you further away.' },
  { title: 'Maths moments', say: 'A weather report, a propane top up, a landing bonus and new balloon colours each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Up, up and away!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Fly as far from the launch field as the propane lets you, then land softly on dry, flat ground.',
  'Hold BURN to heat the balloon and go up. Hold VENT to go down. The balloon answers late: burn, then wait.',
  'You only go up and down. Every height has its own wind. The ladder on the right shows the winds you know. Green arrows take you further away.',
  'Land gently. Very soft is exceptional and scores one and a half times the distance. Water, buildings, wires, trees, other balloons or a hard bump are a crash.',
  'Pick a country: the Netherlands is easy, Tuscany in Italy is medium and Switzerland is hard. Pick how much propane to take.',
  'Weather report shows the wind at every height at once. It comes once a flight, and a right answer turns it on.',
  'When the propane bar reaches the reserve, Top up! comes once a flight. A right answer adds more propane.',
  `After every safe landing a bonus question pops up. A right answer adds ${LANDING_BONUS_PERCENT}% to your score.`,
  `Pick balloon colours on the menu. The first is free, and the other ${COLOURS_TO_UNLOCK} each need one right answer.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Hot Air by Jakub W. Adamczyk, MIT licence.',
  `You can start ${FLIGHTS_A_DAY} flights a day. Come back tomorrow for more.`,
];

/** The limit line on the screen ("7 of 10 flights left today"), and the note when they are used up. Not read aloud (changing numbers). */
export const runsLeft = (used: number, allowed: number) => runsLeftLine(used, allowed, 'flights');
export const runsDone = (allowed: number) => runsDoneLine(allowed, 'flights');
