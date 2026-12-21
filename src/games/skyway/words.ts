/**
 * Every fixed line Monster Skyway shows and Bella can say (docs/SKYWAY-PLAN.md): the welcome guide, the maths set lines and How
 * to play (its numbers read from shared/skyway/config.ts). The screens use these words and voiceLines.ts builds the clip
 * list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here (the
 * question pop-up has its own Hear it).
 */
import { MEGA_TURBO_SECONDS, STAR_BONUS, TRUCKS_TO_UNLOCK, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/skyway/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/skyway/';

/** The opening words (while the game loads). */
export const OPENING = 'Start your engines! The skyway is open.';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Monster Skyway!', say: 'Welcome to Monster Skyway! Drive a giant monster truck along the skyway. Squash toy cars, jump the ramps and race to the finish.' },
  { title: 'Drive', say: 'Your truck drives by itself. Steer with the arrow buttons. Tap jump to jump, turbo to go fast, and robot to turn into a flying robot.' },
  { title: 'Cruise or race', say: 'Cruise is a gentle drive. Rival Race is a real race against four friendly trucks. Every race wins stars for your garage.' },
  { title: 'Maths moments', say: 'A mega turbo, a star bonus and every new monster truck each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Let’s drive!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Drive a monster truck along the skyway, through Bear Woods, the Sky Loop and Gator Bay, or pick a shorter track.',
  'Your truck drives by itself. Steer with the arrow buttons or the arrow keys. Jump is Space, turbo is B, robot is T.',
  'Drive over little toy cars to squash them for stars and a speed burst. Smash crates and barrels for more stars.',
  'Turn into a robot to fly over canyons. Tap truck to turn back.',
  'Cruise is a gentle drive. Rival Race is a real race, and the other trucks can win.',
  `Once a race, a gold Mega turbo button comes up. A right answer gives a ${MEGA_TURBO_SECONDS} second turbo.`,
  `When a race ends, a Star bonus question pops up. A right answer adds ${STAR_BONUS} stars to your garage.`,
  'Your first 6 races each day earn stars. After that, keep racing for fun, and come back tomorrow for more.',
  `Stars bring new monster trucks. When a truck has its stars, answer one maths question in the garage to unlock it. There are ${TRUCKS_TO_UNLOCK} to unlock.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Monster Skyway, MIT licence.',
];
