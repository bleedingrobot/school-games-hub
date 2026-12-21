/**
 * Every fixed line Hivebound shows around the game and Bella can say (docs/HIVEBOUND-PLAN.md): the welcome guide, the maths
 * set lines and How to play (numbers from shared/hivebound/config.ts). The screens use these words and voiceLines.ts builds
 * the clip list from them, so text and clips can't drift. Maths questions are never read aloud here (the question pop-up
 * has its own Hear it).
 */
import { VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/hivebound/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/hivebound/';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Hivebound!', say: 'Welcome to Hivebound! You are a little bee. Help the Queen build a humming hive.' },
  { title: 'Fly and gather', say: 'Tap a flower to fly there, or use the arrow pad. Your bee gathers nectar and pollen into its pouch.' },
  { title: 'Fly it home', say: 'When your pouch is full, tap Home. Inside the hive you can build rooms and talk to the Queen.' },
  { title: 'Maths moments', say: 'Answer a maths question for a Busy Buzz, to coax a shy bee back, or to find more golden pollen.' },
];

export const GUIDE_DONE = 'Off you go! Happy buzzing.';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Tap a tile to fly there, or use the arrow pad. Your bee gathers from flowers, clover and trees it lands on.',
  'When the pouch is full, tap Home to fly back. Unloading at the hive fills the store.',
  'Inside the hive, tap an empty cell and Build. Rooms turn nectar and pollen into honey, wax and more.',
  'The Queen asks for things. Bring them and her hive grows. Far away, the mist hides more island.',
  'The Queen tells one new part of her story each day. Come back tomorrow for the next one.',
  'Meet a wild bee? Tap the ring when the marker is in the green to make a friend. Friends gather for you.',
  'Busy Buzz: answer a maths question for fast wings and quick gathering for 90 seconds.',
  'A shy bee: if a wild bee gets too shy, answer a maths question to coax it back.',
  'Golden pollen sparkles far from home. When you find some, answer a maths question to find 2 more.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
