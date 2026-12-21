/**
 * Every fixed line Quimbleshaw shows around the table and Bella can say (docs/QUIMBLE-PLAN.md): the welcome guide,
 * the maths set lines and How to play (numbers from shared/quimble/config.ts). The screens use these words and
 * voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions are never read aloud here
 * (the question pop-up has its own Hear it).
 */
import { LUCKY_HATS, ROUNDS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/quimble/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/quimble/';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Quimbleshaw!', say: 'Welcome to Lord Quimbleshaw\'s ballroom! Hats are falling from the ceiling. Whoever wears the most hats when the bell rings wins.' },
  { title: 'Catch', say: 'Walk into a falling hat and it lands on your head. Every hat makes your tower taller and wobblier.' },
  { title: 'Steal', say: 'Jump onto a rival\'s tower to knock their top hats off, then catch them first. Your rivals are bots.' },
  { title: 'Move', say: 'Press the arrows at the bottom of the screen to run and jump. On a keyboard, use the arrow keys.' },
  { title: 'Maths moments', say: 'Answer a maths question for a lucky start, a bonus feather, to keep your feathers after a bad round, or to wear a new outfit.' },
];

export const GUIDE_DONE = 'Hats on!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Run with the left and right arrows. Jump with the up arrow. Press down to drop through a ledge.',
  'Walk into a falling hat to wear it. Turn too sharply or land too hard and your hats spill.',
  'Land on a rival\'s tower to knock their hats off. Only the hats on your head count when the bell rings.',
  'Special hats give a power for a few seconds: a magnet, an iron helm, a propeller cap, or a lit keg that pops hats off everyone close by.',
  'First place wins two feathers and second wins one. Third loses one and last loses two. Five feathers lift you a rank.',
  `You can play ${ROUNDS_A_DAY} rounds a day. Come back tomorrow for more.`,
  `Before a round, try a lucky start: a right answer puts ${LUCKY_HATS} hats on your head.`,
  'After a bad round, answer a maths question right to keep your feathers. After a good round, answer right for a bonus feather.',
  'New outfits unlock as your rank grows. The first time you wear one, answer a maths question to try it.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
