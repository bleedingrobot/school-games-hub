/**
 * Every fixed line Pom Patrol shows and Bella can say (docs/POM-PLAN.md): the welcome guide, the maths set lines, the game's
 * calls, Captain Biscuit's words, each boss cat's hello and How to play (its numbers read from shared/pom/config.ts). The screens use these words and voiceLines.ts
 * builds the clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud
 * here (the question pop-up has its own Hear it).
 */
import { NEW_PATROLS_A_DAY, HOWL_SECONDS, PRIZES_TO_WIN, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/pom/config';
// @ts-expect-error the game's own list of calls, a plain script with no types
import { ALL_LINES } from './field/js/lines.js';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/pom/';

/** The opening words (while the game loads). */
export const OPENING = 'Paws ready! The cats are after the biscuits.';

/** What is called out in a patrol, and what Captain Biscuit or a boss cat says before one (the game asks for one to be read). */
export const CALL_LINES = ALL_LINES as readonly string[];

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Pom Patrol!', say: 'Welcome to Pom Patrol! Cheeky cats want our biscuits, and your pack of Poms must guard the den.' },
  { title: 'Place your Poms', say: 'Tap a Pom, then tap the grass beside the road. They bark all by themselves.' },
  { title: 'Bones and learning', say: 'Every cat you send home drops bones. Spend them on more Poms, or tap a Pom to teach it something new.' },
  { title: 'Maths moments', say: 'The Big Howl, bonus bones, gold stars and new outfits each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Paws up!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Tap a Pom, then tap the grass beside the road to put it there. Bends are good spots, because the cats pass twice.',
  'Tap the green button when you are ready for the next round of cats.',
  'Cats are never hurt. They run home for their tea, and they drop bones.',
  'Tap a Pom to teach it something new. Each Pom has two paths. Only one can go all the way.',
  'Shadow Cats are hard to see. Fetch can find them, and so can a Barker with a clever nose.',
  'If a cat reaches the den, it takes some hearts. When the hearts run out, the patrol is over.',
  'Boss cats play tricks. If one freezes a Pom, tap that Pom to warm it up.',
  'There are 20 patrols in five places. A boss cat waits at the end of each place, and new Poms join on the way.',
  'Each patrol has three stars: win it, keep most of your hearts, and answer right for the gold star.',
  `The first three patrols are ready now. After that, ${NEW_PATROLS_A_DAY === 1 ? 'one new patrol opens' : `${NEW_PATROLS_A_DAY} new patrols open`} each day. You can play the others again any time.`,
  'In the Long Patrol, the cats never stop coming. How many rounds can you last?',
  'Spend your treats on training. It helps the whole pack, and you keep it.',
  `Send cats home to fill up the Big Howl. A right answer makes every Pom twice as fast for ${HOWL_SECONDS} seconds or more.`,
  'If the cats take your last heart, a right answer saves the den, once a patrol.',
  `Stars unlock ${PRIZES_TO_WIN} hats and scarves. Each one needs a right answer to win it.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Pom Patrol: Jungle Defense by Mangodude1, MIT licence.',
];
