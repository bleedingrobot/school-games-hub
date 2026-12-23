/**
 * Every fixed line Doodle Drive shows around the game and Bella can say (docs/DOODLE-PLAN.md): the welcome guide, the maths
 * set lines and How to play (numbers from shared/doodle/config.ts). The screens use these words and voiceLines.ts builds
 * the clip list from them, so text and clips can't drift. Maths questions are never read aloud here (the question pop-up
 * has its own Hear it).
 */
import { NEW_COURSES_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/doodle/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/doodle/';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Doodle Drive!', say: 'Welcome to Doodle Drive! Whatever you draw on the paper becomes a real machine. Can you drive it to the flag?' },
  { title: 'Draw', say: 'Draw a body with your finger. Then draw circles touching it. Circles become wheels.' },
  { title: 'Go', say: 'Press Go, then hold anywhere on the screen to drive. Hold the left edge to go backwards.' },
  { title: 'Maths moments', say: 'At the flag, answer a maths question to finish the course. You can also answer one for a turbo, the tow truck, or a new magic paint.' },
];

export const GUIDE_DONE = 'Off you go! Draw something silly.';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Draw a body: any closed shape, like a car, a boot or a banana. Then draw circles touching it. Circles become wheels with motors.',
  'A line that does not close becomes a stick. A small shape inside the body becomes a window. Tap a shape to swap it between body and wheel.',
  'Press Go, then hold anywhere to drive. Let go to roll. The left edge of the screen goes backwards.',
  'Reach the flag, then answer a maths question to finish. Faster gets more stars, up to three on each course.',
  'Finish a course to open the next one. There are twenty-five, and they get harder as you go. Tap the course name to pick a course.',
  `You can finish ${NEW_COURSES_A_DAY} new courses a day. Replay the courses you have already finished as often as you like.`,
  'Square wheels work, slowly. Tall towers fall over. If it goes wrong, tap Redraw and try again.',
  'Turbo: answer a maths question before you press Go for super-strong motors on that go.',
  'Tow truck: when you are stuck, answer a maths question and the tow truck puts your machine back on its wheels, a little further on. Once a go.',
  'Magic paint: the paints with a star need a right answer the first time, then they are yours.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
