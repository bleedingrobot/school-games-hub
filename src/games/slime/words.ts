/**
 * Every fixed line Slime Tamer shows and Bella can say (docs/SLIME-PLAN.md): the welcome guide, the maths set lines
 * and How to play (its numbers read from shared/slime/config.ts). The screens use these words and
 * voiceLines.ts builds the clip list from them (and from the story, tamer/js/story.js), so text and clips can't drift. Maths questions and changing numbers are
 * never read aloud here (the question pop-up has its own Hear it).
 */
import { GATES, LEVELS, NEW_LEVELS_A_DAY, SLIMES, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/slime/config';

/** Relative to the page, so it works wherever the site is served from. */
export const VOICE_FOLDER = 'voice/slime/';

/** The opening words (while the game loads). */
export const OPENING = 'Everything in Jellyvale wobbles, and the slimes are waiting to meet you.';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Slime Tamer!', say: 'Go down into the Wobble Gates, make friends with slimes and bring them home to your ranch.' },
  { title: 'Getting around', say: 'Tap the ground to walk there, or use the arrow keys. Bump into a slime to start a battle. The swirly stairs go down.' },
  { title: 'Making friends', say: 'Your slimes battle by themselves. Tap Make friends, and a slime that likes you will come home with you.' },
  { title: 'Maths moments', say: 'The big gold buttons each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Off you go, tamer!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  `There are ${LEVELS} floors in ${GATES} gates. Find the stairs on each floor. A guardian waits at the bottom of each gate.`,
  'Tap the ground to walk there, or use the arrow keys. Bump into a slime to start a battle.',
  'Your 4 slimes battle by themselves. Tap Make friends to ask a slime to come home with you.',
  `You can finish ${NEW_LEVELS_A_DAY} new floors a day. Visiting an old floor again is free, and so is making friends.`,
  `There are ${SLIMES} slimes to find for your Slime Book. Some only come from fusing two slimes together.`,
  'Two slimes at level 10 or more can fuse into a new one. Your new slime starts small and grows up stronger.',
  'Spend your coins at the shop, or on Star Jelly to make a slime you love stronger.',
  'Wobble Power! comes once a battle. A right answer makes your team much stronger for 3 rounds.',
  'Friend Treat! makes slimes much more likely to say yes.',
  'Rescue! bounces your whole team back up when they are worn out.',
  'Perfect Fusion! gives your new slime 2 extra strength stars.',
  'Golden Chest! gives you double treasure.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Slime Tamer by ywchen0711, MIT licence.',
];
