/**
 * Every fixed line Rocket Cars shows and Bella can say (docs/ROCKETCARS-PLAN.md): the welcome guide, the maths set lines, the game's
 * calls, each boss's hello and How to play (its numbers read from shared/rocketcars/config.ts). The screens use these words and voiceLines.ts
 * builds the clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud
 * here (the question pop-up has its own Hear it).
 */
import { NEW_RACES_A_DAY, BOOST_SECONDS, PRIZES_TO_WIN, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/rocketcars/config';
// @ts-expect-error the game's own list of calls, a plain script with no types
import { ALL_LINES } from '../../../public/rocketcars/js/league.js';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/rocketcars/';

/** The opening words (while the game loads). */
export const OPENING = 'Start your rockets. The Rocket Cup is about to begin.';

/** What is called out in a race, and what a boss says before one (the game asks for one to be read). */
export const CALL_LINES = ALL_LINES as readonly string[];

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Rocket Cars!', say: 'Welcome to Rocket Cars! These cars have rockets, so they can fly anywhere. Win the Rocket Cup!' },
  { title: 'Push where you want to go', say: 'Use the stick, the arrow keys, or hold the mouse button. Your rockets push the car that way.' },
  { title: 'Keep your cool', say: 'If your rockets get too hot, let go for a moment. Follow the green arrows round the track.' },
  { title: 'Maths moments', say: 'Rocket Boost, a tow, gold stars and new cars each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Let’s race!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'On a tablet or phone, push the stick the way you want to fly. On a computer, use the arrow keys, or hold the mouse button and point.',
  'The bar by your car shows how hot your rockets are. If they get too hot they lose power, so let go now and then.',
  'Follow the green arrows. The little map shows where everybody is.',
  'Look for shortcuts. Wind blows through some of them and carries you along.',
  'Stuck? Press the round arrow button, or the R key, to go back on the track.',
  'There are 20 races in five cups. Finish in the top 3 to pass. At the end of each cup, finish in front of the boss.',
  'Every boss has a trick. Read what it is before you race.',
  'Each race has three stars: pass it, win it, and answer right for the gold star.',
  `The first three races are ready now. After that, ${NEW_RACES_A_DAY === 1 ? 'one new race opens' : `${NEW_RACES_A_DAY} new races open`} each day. You can fly the others again any time.`,
  'Each time you lose a race, your rivals slow down a little.',
  'Quick race lets you pick a track. Pilot School has nine flying jobs to do against the clock.',
  'Spend your coins in the Garage to make your car better.',
  'Flying help keeps you off the walls. Turn it off for a harder race and more coins.',
  `Rocket Boost comes once a race. A right answer gives you ${BOOST_SECONDS} seconds of huge power with no overheating.`,
  'If you fall a long way behind, a right answer gets you a tow back to the others, once a race.',
  `Stars unlock ${PRIZES_TO_WIN} new cars, flames and smokes. Each one needs a right answer to win it.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Tryskoauta by Jiří Rajský, MIT licence.',
];
