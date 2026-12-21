/**
 * Every fixed line Atelier Air Hockey shows around the table and Bella can say (docs/HOCKEY-PLAN.md): the welcome guide,
 * the maths set lines and How to play (numbers from shared/hockey/config.ts). The screens use these words and
 * voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions are never read aloud here
 * (the question pop-up has its own Hear it).
 */
import { NEW_TABLES_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/hockey/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/hockey/';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Atelier Air Hockey!', say: 'Welcome to Atelier Air Hockey! Hit the puck into the other goal. First to seven wins.' },
  { title: 'Move', say: 'Drag your finger behind your mallet to move it. On a computer, move the mouse.' },
  { title: 'Who to play', say: 'Play the computer: Rookie, Club Pro or Champion. Or pick Two Players, and play a friend on the same screen.' },
  { title: 'Ten tables', say: 'Four tables are open to start. Win, practise in the Workshop, or answer a maths question to open the others.' },
  { title: 'Maths moments', say: 'When the computer scores, answer a maths question to block the goal. With two players, every goal needs a right answer to count. You can also win a head start and new mallet colours.' },
];

export const GUIDE_DONE = 'Face off!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Drag your finger behind your mallet to move it. On a computer, move the mouse or use the arrow keys.',
  'Hit the puck into the other goal. Stay on your own half of the table.',
  'Pick Vs House to play the computer, or Two Players to play a friend on the same screen. Each player drags on their own half.',
  'Match rules change the score to win, how fast the puck goes, and how wide the goals are.',
  'Four tables are open. Win on them, clear Workshop drills, or answer a maths question to open the other six.',
  `You can open ${NEW_TABLES_A_DAY} new table a day. Play the tables you have already opened as often as you like.`,
  'When the computer scores, answer a maths question right and that goal does not count.',
  'With two players, every goal needs a right answer to a maths question before it counts.',
  'Tap Head start before a match against the computer. A right answer starts you one goal up.',
  'New mallet colours unlock as you win against the computer. The first time you pick one, answer a maths question to try it.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
