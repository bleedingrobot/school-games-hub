/**
 * Every fixed line Whisker Trap shows around the board and Bella can say (docs/WHISKER-PLAN.md): the welcome guide,
 * the maths set lines and How to play (numbers from shared/whisker/config.ts). The screens use these words and
 * voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions are never read aloud here
 * (the question pop-up has its own Hear it).
 */
import { BONUS_POINTS, NAP_SECONDS, NEW_LEVELS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/whisker/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/whisker/';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Whisker Trap!', say: 'Welcome to Whisker Trap! You are a little mouse, and the cats are after you.' },
  { title: 'Push crates', say: 'Walk into a crate to push it. A whole line of crates moves together. Use the arrow buttons, swipe, or the arrow keys.' },
  { title: 'Trap the cats', say: 'Push crates all round a cat until it has nowhere to go. When a cat is trapped, tap Cheese spell. Answer right and it turns into cheese. Eat it up!' },
  { title: 'Maths moments', say: 'Every trapped cat needs the cheese spell and a maths question to turn into cheese. You can also win extra lives, sleepy starts, a cheese bonus, and new mouse colours.' },
];

export const GUIDE_DONE = 'Off you scamper!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  `You can clear ${NEW_LEVELS_A_DAY} new level${NEW_LEVELS_A_DAY === 1 ? '' : 's'} a day. Replay the levels you have already cleared as often as you like.`,
  'You are the mouse. Move with the arrow buttons, by swiping, or with the arrow keys.',
  'Walk into a crate to push it. A whole line of crates moves together, unless something blocks the end.',
  'Push crates round a cat until it has nowhere to go, and it falls asleep.',
  'A trapped cat falls asleep. Tap Cheese spell and answer right to turn it into cheese. Each piece is worth 100 points. Eat the last cheese to clear the level.',
  'A cat that reaches you costs a life. You have three lives a level. Furniture never moves.',
  'Lost your last life? Answer a maths question right for an extra life, once a level.',
  'Trapped a cat? Tap Cheese spell. Answer a maths question right and every trapped cat turns into cheese. Turn a whole wave into cheese and the next wave comes.',
  `Try a sleepy start before a level: a right answer makes the cats move slowly for ${NAP_SECONDS} seconds.`,
  `After a level, try the cheese bonus: a right answer adds ${BONUS_POINTS} points.`,
  'New mouse colours unlock as you clear levels. The first time you pick one, answer a maths question to try it.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
