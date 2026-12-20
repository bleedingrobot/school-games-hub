/**
 * Every fixed line Rail Builder shows around the railway and Bella can say (docs/RAILS-PLAN.md): the welcome guide, the
 * maths set line and How to play (numbers from shared/rails/config.ts). The screens use these words and voiceLines.ts
 * builds the clip list from them, so text and clips can't drift. Maths questions are never read aloud here (the question
 * pop-up has its own Hear it).
 */
import { GRANTS_A_DAY, GRANT_GOLD, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/rails/config';

/** Relative to the page, so it works at any address the site is served from. */
export const VOICE_FOLDER = 'voice/rails/';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Rail Builder!', say: 'Welcome to Rail Builder! Build a railway across the hills, rivers and mountains.' },
  { title: 'Tap to build', say: 'Tap the ground and a new station appears there. The track and a train come with it.' },
  { title: 'Passengers', say: 'Passengers wait at your stations. The trains carry them and you earn gold.' },
  { title: 'Goals', say: 'Follow the goal card to grow your railway. Each goal you finish pays gold.' },
  { title: 'Maths moments', say: `Low on gold? Tap Gold delivery and answer a maths question for ${GRANT_GOLD} gold. You can also double a goal’s gold, and cut the ribbon on new trains.` },
];

export const GUIDE_DONE = 'All aboard!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Tap the ground to build a station there. The track runs from your last station, and a train starts running on it.',
  'Tap a station first to build from that one instead. Tap two stations, one after the other, to join them.',
  'Stations and track cost gold. Bridges and tunnels cost more. Passengers pay gold when a train carries them.',
  'Tap an Upgrade tag over a track for a faster train, or one that carries more people.',
  'Follow the goal card. Every goal you finish pays gold.',
  `Tap Gold delivery and answer a maths question for ${GRANT_GOLD} gold. You get ${GRANTS_A_DAY} gold deliveries a day.`,
  'When you finish a goal, answer a maths question to double its gold.',
  'The first time you buy each new kind of train, answer a maths question to cut the ribbon and get it free.',
  'Tap a train to ride along with it. Drag to look around, and pinch or scroll to zoom.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
