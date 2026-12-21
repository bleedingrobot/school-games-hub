/**
 * Every fixed line Disc Dogs shows and Bella can say (docs/DISCDOGS-PLAN.md): the welcome guide, the maths set lines and
 * How to play (its numbers read from shared/discdogs/config.ts). The screens use these words and voiceLines.ts builds the
 * clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here
 * (the question pop-up has its own Hear it).
 */
import { BONUS_BONE_SECONDS, MATCHES_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/discdogs/config';
import { DISCS_TO_UNLOCK } from './discs';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/discdogs/';

/** The opening words (while the game loads). */
export const OPENING = 'The dogs are warming up. Grab your frisbee!';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { icon: string; title: string; say: string }[] = [
  { icon: '🏁', title: 'Score in the end zone', say: 'Your dogs play frisbee against the cats. Catch the disc in the cats’ end zone, on the right, to score. First to 3 wins.' },
  { icon: '👆', title: 'Tap a dog to throw', say: 'When you have the disc, you can’t run. Tap one of your dogs to throw it to them. Then you become the dog that catches it.' },
  { icon: '✨', title: 'Throw to a free dog', say: 'Pick a dog with no cat near them. Short throws are safest. Long throws wobble, and the wind pushes them. You have 7 seconds to throw.' },
  { icon: '🏃', title: 'Run and block', say: 'When the cats have the disc, drag anywhere to run. Get under their throw to knock it down.' },
  { icon: '⚡', title: 'Zoomies!', say: 'Good plays fill your meter at the top. Tap it when it is full for zoomies: fast dogs and rocket throws.' },
  { icon: '🧮', title: 'Maths moments', say: 'Score a point and a bonus question pops up. A treat before a match, a rematch and a new disc need a maths answer too. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Let’s play!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The pre-match treat offer on the matchup screen. */
export const TREAT_OFFER = 'Pre-match treat!';
export const TREAT_OFFER_LINE = 'Answer a maths question to start with Zoomies ready';
export const TREAT_OR = 'or tap the field to just play';

/** The rematch offer after a lost cup match. */
export const REMATCH_TITLE = 'So close!';
export const REMATCH_LINE = 'Answer a maths question to play that match again. The loss is forgotten.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Your dogs play ultimate frisbee against the cats. Get the disc into the cats’ end zone, on the right. First to 3, or whoever is ahead when the minute is up.',
  'Tap a dog to throw to it, and you become the dog that catches it. Hold before letting go for a faster, flatter throw. You have 7 seconds to throw.',
  'Drag anywhere to run. On a keyboard, use the arrow keys, Space to throw and Shift to switch dog.',
  'The wind box in the bottom corner shows the wind. The aim line bends to show where the disc will land.',
  'Good plays fill your meter. Tap it when it is full for zoomies: fast dogs and rocket throws. Run over a bone, a star or a squeaky duck to grab it.',
  'Win the Park Cup against five cat teams to open the City Cup at night. Win a match for a bronze paw, by 2 for silver, 3 to 0 for gold.',
  `You can play ${MATCHES_A_DAY} matches a day. Come back tomorrow for more.`,
  `Score a point and a bonus question pops up. A right answer gives every dog speed bones for ${BONUS_BONE_SECONDS} seconds at the next kickoff.`,
  'Before each cup match, a pre-match treat can start the match with Zoomies ready. A right answer turns it on.',
  'Lost a cup match? A rematch comes up once a round. A right answer lets you play that match again.',
  `Pick a disc with the Discs button. The Classic disc is free, and the other ${DISCS_TO_UNLOCK} each need one right answer.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Disc Dogs by BillBaggs, MIT licence. Dog and cat pictures by LuizMelo, CC0.',
];
