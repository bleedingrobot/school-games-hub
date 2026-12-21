/**
 * Every fixed line Deep Salvage shows and Bella can say (docs/SALVAGE-PLAN.md): the welcome guide, the trip lines and
 * How to play (its numbers read from shared/salvage/config.ts). The screens use these words and voiceLines.ts builds the
 * clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here
 * (the question pop-up has its own Hear it).
 */
import { APPRAISE_BONUS, DIVES_A_DAY, RECHARGE_AMOUNT, RECHARGE_BELOW, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/salvage/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/salvage/';

/** The opening words (title screen). */
export const OPENING = 'Deep below the waves lie old wrecks full of treasure. Time to dive.';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Deep Salvage!', say: 'Welcome to Deep Salvage! Dive for treasure in your little yellow submarine.' },
  { title: 'Steer and grab', say: 'Steer the submarine with the arrow keys, the mouse or your finger. Use the arm to grab crates from the sea floor.' },
  { title: 'Sonar and the ship', say: 'Ping the sonar to find wrecks. Take your cargo back to the ship to sell it, then buy upgrades to dive deeper.' },
  { title: 'Maths moments', say: 'Upgrades, appraisals, the emergency winch and recharging each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Dive, dive, dive!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line beside the buttons (a "trip" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Steer the submarine with the arrow keys or W, A, S and D, or drag on a screen. Dive down the reef and into the trench.',
  'Ping the sonar to find wrecks. Grab crates and treasure with the arm and keep them in the hold.',
  `You can make ${DIVES_A_DAY} dives a day. Come back tomorrow for more.`,
  'Your battery and hull run down as you dive. Watch the gauges, and head back to the ship before they run out.',
  'Dock at the ship to sell your cargo for credits. Then upgrade the hull, battery, lights, sonar, arm and hold to dive deeper.',
  'Find the six wrecks and read their logbook pages. At the very bottom, light the lantern of the old station.',
  'Upgrades need a right answer in the workshop. A wrong answer keeps your credits, and you can try again with a new question.',
  `When you dock with a haul, an appraisal: a right answer makes the haul pay ${Math.round(APPRAISE_BONUS * 100)}% more.`,
  'If the power runs out or the hull gives out, the emergency winch: a right answer keeps your finds safe in the basket. A wrong answer lets them slip out and lie where you found them.',
  `When the battery is under ${Math.round(RECHARGE_BELOW * 100)}%, a Recharge button shows once a dive: a right answer gives ${Math.round(RECHARGE_AMOUNT * 100)}% battery back.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Deep Salvage by Brombach Technologies (oryn.dev), MIT licence.',
];
