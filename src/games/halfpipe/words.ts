/**
 * Every fixed line Skateboard Halfpipe shows around the table and Bella can say (docs/HALFPIPE-PLAN.md): the welcome guide,
 * the maths set lines and How to play (numbers from shared/halfpipe/config.ts). The screens use these words and
 * voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions are never read aloud here
 * (the question pop-up has its own Hear it).
 */
import { BONUS_PERCENT, EXTRA_SECONDS, LUCKY_SECONDS, VISIT_POINTS, VISIT_QUESTIONS, SESSIONS_A_DAY } from '../../../shared/halfpipe/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/halfpipe/';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Skateboard Halfpipe!', say: 'Welcome to Skateboard Halfpipe! Ride a skateboard, a scooter or a BMX, and do big tricks in the air.' },
  { title: 'Drop in', say: 'Tap Jump, or tap the game, to drop in. On a keyboard, press Space.' },
  { title: 'Pump for speed', say: 'Hold the down button while you ride down the wall, then let go at the bottom. Good timing says Pump, and you go faster.' },
  { title: 'Tricks', say: 'In the air, spin with the turn buttons, flip with the up button, and grab with the down button. Land straight, or you bail!' },
  { title: 'Maths moments', say: 'When the clock runs out, answer a maths question for extra time. You can also win a lucky start, a session bonus, and new rides and parks.' },
];

export const GUIDE_DONE = 'Drop in!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Tap Jump, or tap the game, to drop in. On a keyboard, press Space.',
  'Pump for speed: hold the down button while you ride down a wall, and let go at the bottom. On a keyboard, use the down arrow.',
  'In the air: the turn buttons spin, the up button flips, and holding down grabs. On a keyboard, use the arrow keys.',
  'Land straight or you bail. Tricks in a row build a combo, up to five times the points.',
  'In the street park, jump just before the rail to grind it, then keep your balance with the turn buttons.',
  'In the BMX park, jump over the tyres, and jump at the top of the ramp to fly over the old car.',
  'New parks and rides unlock as your best score grows. The first go on a new one needs a right maths answer.',
  `When the 60 seconds run out, answer a maths question right for ${EXTRA_SECONDS} more seconds, once a session.`,
  `Before a session, try a lucky start: a right answer doubles your points for the first ${LUCKY_SECONDS} seconds.`,
  `After a session, try the session bonus: a right answer adds ${BONUS_PERCENT} percent to your score.`,
  'Free ride has no clock. Its points don\'t count for your best score.',
  `You can skate ${SESSIONS_A_DAY} sessions a day. Come back tomorrow for more.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
