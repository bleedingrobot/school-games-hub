/**
 * Every fixed line Clay Brigade shows and Bella can say (docs/CLAY-PLAN.md): the welcome guide, the maths set lines and How
 * to play (its numbers read from shared/clay/config.ts). The screens use these words and voiceLines.ts builds the clip
 * list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here (the
 * question pop-up has its own Hear it).
 */
import { CAPTAIN_DAYS, MARCHES_A_DAY, STRIKE_DAYS, STRIKES_TO_UNLOCK, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/clay/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/clay/';

/** The opening words (while the game loads). */
export const OPENING = 'The clay army is lining up. Get ready to march!';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Clay Brigade!', say: 'Welcome to Clay Brigade! March your little green clay soldier up the road, all the way to the red fortress.' },
  { title: 'March', say: 'Drag, or use the arrow keys, to move. You shoot all by yourself. Dodge the red clay balls and the red circles.' },
  { title: 'Gates', say: 'Shoot a gate to turn it from red to blue, then march through it. Blue gates make you stronger. Red gates make you weaker.' },
  { title: 'Maths moments', say: 'Tap the gold supply drop, get back up, double your coins or win a new strike. Each one needs a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Off we march!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'March up the road through four stages. Each one ends with a big boss, and the last is the red fortress.',
  'Drag to move, or use the arrow keys. You shoot all by yourself. Press P to pause.',
  'Shoot a gate to turn it blue before you march through. Blue gates make you stronger. Red ones make you weaker.',
  'Shoot the star crates to get a better blaster, a better ride and more teammates.',
  'Your strike button fills as you play. When it says FIRE, tap it or press Space.',
  'Red circles show where something will land. Step out of them!',
  'A gold supply drop comes once a stage. A right answer fills your strike and gives you 35 HP.',
  'Knocked down? Once a run, a right answer gets you back up.',
  `You can start ${MARCHES_A_DAY} marches a day. Come back tomorrow for more.`,
  'After a run, a right answer doubles your coins. Spend them on upgrades that last for good.',
  `There are ${STRIKES_TO_UNLOCK} new strikes to win. Each one needs coins and a right answer. The first is ready now, and the last opens on maths day ${STRIKE_DAYS[STRIKE_DAYS.length - 1]}.`,
  `Army Builder opens on maths day ${CAPTAIN_DAYS[0]}. Pick a captain, collect troops, and join three the same into a star troop.`,
  'A maths day is a day you finish a maths set.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Clay Brigade by storybook808, MIT licence.',
];
