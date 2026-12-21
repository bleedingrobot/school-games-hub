/**
 * Every fixed line Paper Plane shows around the game and Bella can say (docs/PLANE-PLAN.md): the welcome guide, the maths
 * set lines and How to play (numbers from shared/plane/config.ts). The screens use these words and voiceLines.ts builds
 * the clip list from them, so text and clips can't drift. Maths questions are never read aloud here (the question pop-up
 * has its own Hear it).
 */
import { VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/plane/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/plane/';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Paper Plane!', say: 'Welcome to Paper Plane! Throw your paper plane out of the window. How far can it fly over the town?' },
  { title: 'Throw', say: 'Press on the screen, pull back, aim, and let go. Pull further back for a harder throw.' },
  { title: 'Fly', say: 'While it flies, hold the screen to lift the nose. Look for warm air rising over roofs and sunny fields.' },
  { title: 'Maths moments', say: 'After each round of three throws, answer a maths question to stamp it in your log book. You can also answer one for a tail wind, a bonus throw, or a new paper.' },
];

export const GUIDE_DONE = 'Off you go! Happy flying.';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Press on the screen near the plane, pull back, aim and let go. The plane flies the other way to your pull.',
  'Pull further for a harder throw. A throw aimed at the ceiling stalls and lands at your feet.',
  'While it flies, hold the screen, or the space bar, to lift the nose. It slows down and sinks less.',
  'Warm roofs and sunny fields send up rising air. Cold water pulls air down. Wind against a hill lifts the plane.',
  'Every day has a new sky, the same for everyone in the class. Free flight gives you a sky of your own.',
  'You get three throws a round. Your best throw today shows as a faint line.',
  'Log book: after each round, answer a maths question to stamp the round in your log book.',
  'Checkpoints: every 200 metres the plane stops for a maths question. Answer right and a gust carries it on. Miss it and 50 metres come off your distance.',
  'Tail wind: before a throw, answer a maths question and a tail wind pushes that throw much further.',
  'Bonus throw: at the end of a round, answer a maths question for one more throw.',
  'Paper: the papers with a star need a right answer the first time, then they are yours.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
