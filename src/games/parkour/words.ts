/**
 * Every fixed line Parkour Universe shows and Bella can say (docs/PARKOUR-PLAN.md): the welcome guide, the maths set lines
 * and How to play (its numbers read from shared/parkour/config.ts). The screens use these words and voiceLines.ts builds
 * the clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here
 * (the question pop-up has its own Hear it).
 */
import { BOOTS_SECONDS, NEW_LEVELS_A_DAY, SKINS_TO_UNLOCK, TIME_BONUS_PERCENT, VISIT_POINTS, VISIT_QUESTIONS, WORLDS_TO_UNLOCK } from '../../../shared/parkour/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/parkour/';

/** The opening words (while the game loads). */
export const OPENING = 'The courses are floating in space. Your runner is ready.';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Parkour Universe!', say: 'Welcome to Parkour Universe! Jump from platform to platform and reach the gold beacon at the end of each level.' },
  { title: 'Move, jump and sprint', say: 'Move with the stick or the W A S D keys. Jump with the jump button or space. Sprint to jump further.' },
  { title: 'Turbo bounce', say: 'Some platforms are too high to jump. Use turbo for a giant bounce. Falling is fine. You go back to your last platform.' },
  { title: 'Maths moments', say: 'Rocket boots, a time bonus, new worlds and new runners each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Ready, set, jump!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Jump from platform to platform and reach the gold beacon at the end of each level.',
  'On a tablet or phone, drag on the left to move and on the right to look. Tap JUMP to jump, SPRINT to run and TURBO for a giant bounce. Play with the device sideways.',
  'On a computer, click the game, then use W A S D to move, the mouse to look, Space to jump, Shift to sprint and Shift and Space for a turbo bounce. M opens the menu.',
  'If you fall, you go back to your last platform. The clock keeps going, so try to be quick.',
  'The campaign has 100 levels: ladders, spirals, narrow beams, mazes, upside-down gravity, the Moon and Jupiter storms. Level codes make a new level from numbers.',
  `You can clear ${NEW_LEVELS_A_DAY} new levels a day. Replay the levels you have already cleared as often as you like.`,
  `Rocket boots come once a level. A right answer gives ${BOOTS_SECONDS} seconds of super jumps.`,
  `After each level, take the gold time bonus. A right answer takes ${TIME_BONUS_PERCENT}% off your time.`,
  `Earth Sandbox is free to explore and build in. The other ${WORLDS_TO_UNLOCK} worlds each need one right answer.`,
  `Pick your runner on the Runner tab. The first is free, and the other ${SKINS_TO_UNLOCK} each need one right answer.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Parkour Universe by Isaac Olmstead, MIT licence.',
];
