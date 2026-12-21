/**
 * Every fixed line Menagerie shows and Bella can say (docs/MENAGERIE-PLAN.md): the welcome guide, the zoo crate lines and
 * How to play (its numbers read from shared/menagerie/config.ts). The screens use these words and voiceLines.ts builds the
 * clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here (the
 * question pop-up has its own Hear it).
 */
import { GLUE_EVERY, RESCUES_PER_RUN, VISIT_POINTS, VISIT_QUESTIONS, RUNS_A_DAY } from '../../../shared/menagerie/config';

/** Relative to the page, so it works wherever the site is served from. */
export const VOICE_FOLDER = 'voice/menagerie/';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Menagerie!', say: 'Welcome to Menagerie! Build the tallest tower of animals you can.' },
  { title: 'Turn the animal', say: 'Drag across the bubble to turn the animal. Swirl around the edge to twist it.' },
  { title: 'Pop to drop', say: 'When it looks right, tap the bubble to pop it. The animal drops onto the tower.' },
  { title: 'Maths helpers', say: 'If the tower falls, answer a maths question to rescue it. Answer to glue your tower, or swap an animal you don’t like.' },
];

export const GUIDE_DONE = 'Time to stack!';

export const SAY_VISIT_DONE = 'Zoo crate finished! Well done.';

/** The zoo crate line beside the buttons. */
export const visitLine = (answered: number) => `Zoo crate: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Zoo crate finished! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Drag across the bubble to tumble the animal. Swirl around its edge to twist it. Flick to spin it.',
  'Tap the bubble to pop it. The animal drops straight down onto the tower.',
  'Each animal that stays on the tower scores one. If one falls to the ground, the run ends.',
  'Drag below the bubble to look around the tower.',
  `If the tower falls, answer a maths question to put it back as it was. You can do this ${RESCUES_PER_RUN} times in a run.`,
  `After every ${GLUE_EVERY} animals, a glue pot is ready. Answer right and your tower so far is glued and can’t fall.`,
  'Don’t like the waiting animal? Tap Swap and answer right to get the next one.',
  `You can play ${RUNS_A_DAY} runs a day. Come back tomorrow for more.`,
  `A zoo crate is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];

/** The end of a run. */
export const runOver = (height: number, best: number) =>
  height > 0 && height >= best ? `New best! A tower of ${height}.` : `A tower of ${height}. Your best is ${best}.`;
