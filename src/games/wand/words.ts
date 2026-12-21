/**
 * Every fixed line Wand Duel shows and Bella can say (docs/WAND-PLAN.md): the welcome guide, the maths set lines, How to
 * play (its numbers read from shared/wand/config.ts) and the Duelmaster's plain English call-outs in the duel. The screens
 * use these words and voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions and
 * changing numbers are never read aloud here (the question pop-up has its own Hear it).
 */
import { BOOST_AFTER_SECONDS, NEW_FLOORS_A_DAY, TOWER_FLOORS, VISIT_POINTS, VISIT_QUESTIONS, WIZARDS_TO_UNLOCK } from '../../../shared/wand/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/wand/';

/** The opening words (while the game loads). */
export const OPENING = 'Wands ready, wizard. The duelling circle is waiting.';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Wand Duel!', say: 'Welcome to Wand Duel! Pick a wizard, cast spells and block with your shield. Hit the other wizard to score a point.' },
  { title: 'Step, cast and shield', say: 'Step in and out, cast a spark bolt, and raise your shield just before a bolt reaches you. Do not step out of the circle!' },
  { title: 'Super spells', say: 'The star bar under your name fills up as you duel. When it is full, fire your wizard’s own super spell.' },
  { title: 'Maths moments', say: 'A star boost, a lucky shield and new wizards each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Wands up!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

/**
 * The Duelmaster's call-outs, in plain English (the original called them in Latin). public/wand/index.html shows the same
 * words and plays these clips by name (CALL in the game). Keep the two lists the same.
 */
export const CALLS: Readonly<Record<string, string>> = {
  bow: 'Bow!',
  wands: 'Wands up!',
  duel: 'Duel!',
  stop: 'Stop!',
  point: 'Point!',
  both: 'Both hit. No point!',
  out: 'Out of the circle!',
  time: 'Time!',
  next: 'Next point wins!',
  winner: 'We have a winner!',
  starfall: 'Starfall!',
  phoenix: 'Phoenix!',
  rootbind: 'Rootbind!',
  mirror: 'Mirror ward!',
  storm: 'Storm lash!',
  volley: 'Triple volley!',
  gold: 'Gold shield!',
};

export const HOW_TO_PLAY: readonly string[] = [
  'Duel the bot or a friend on the same device. Hit the other wizard to score a point. The first to the point target wins.',
  'Step closer or further away, cast a spark bolt, and raise your shield just before a bolt reaches you. Stepping out of the circle gives the other wizard a point.',
  'The star bar under your name fills up as you duel. When it is full, fire your wizard’s own super spell.',
  `Climb the Wizard Tower: ${TOWER_FLOORS} floors, each a duel against a stronger wizard. Win by more for more stars.`,
  `You can win ${NEW_FLOORS_A_DAY} new floor a day. Replay the floors you have already won, or duel the bot, as often as you like.`,
  `In a duel against the bot, a gold Star boost button shows after ${BOOST_AFTER_SECONDS} seconds while your star bar is low. A right answer fills it, once a duel.`,
  'When the bot is one point from winning, you can try for a lucky shield. A right answer gives you a gold shield that stops the next hit.',
  `Two wizards are free. The other ${WIZARDS_TO_UNLOCK} each need one right answer to unlock.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Wand Duel by Matdata, MIT licence.',
];
