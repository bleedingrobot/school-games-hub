/**
 * Every fixed line Skybreak Protocol shows and Bella can say (docs/SKYBREAK-PLAN.md): the welcome guide, the maths set lines and How
 * to play (its numbers read from shared/skybreak/config.ts). The screens use these words and voiceLines.ts builds the clip
 * list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here (the
 * question pop-up has its own Hear it).
 */
import { ACE_DAYS, ACES_TO_UNLOCK, BONUS_PERCENT, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/skybreak/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/skybreak/';

/** The opening words (while the game loads). */
export const OPENING = 'The hangar doors are open. Time to build a plane.';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Skybreak Protocol!', say: 'Welcome to Skybreak Protocol! Build your own plane from blocks in the hangar, then fly it against waves of robot drones.' },
  { title: 'Build', say: 'Pick a part and tap the grid to add it. Wings lift, engines push and guns shoot. Or load one of the sample planes and change it.' },
  { title: 'Fly', say: 'Press Sortie to take off. Shoot the gold ring in front of an enemy, not the enemy itself. Every fifth wave brings a boss.' },
  { title: 'Maths moments', say: 'A power up, a patch up, a mission bonus and the six ace planes each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Ready for take off!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Build a plane from blocks in the hangar, then fly it against waves of robot drones and planes. Every fifth wave brings a boss.',
  'In the hangar, pick a part and tap the grid to add it. Wings give lift, engines push, guns and missile racks shoot. Or load a sample plane and change it.',
  'On a tablet: the stick on the left steers, FIRE shoots, MISSILE fires once it locks on, FASTER and SLOWER change speed. Tilt steering is in the buttons too.',
  'On a computer: W and S pull up and dive, A and D bank to turn, Space shoots, F fires a missile, Shift and Control change speed, Escape pauses.',
  'Aim at the gold ring in front of an enemy, not at the enemy. Shot-down enemies sometimes drop power-ups: fly through them.',
  'Power up! comes once a run, after 20 seconds. A right answer gives you a power-up.',
  'When your hull gets low, Patch up! comes once a run. A right answer repairs half your hull.',
  `When a run ends with a score, a bonus question pops up. A right answer adds ${BONUS_PERCENT}% to your score.`,
  `Ten sample planes are free. The other ${ACES_TO_UNLOCK} are ace planes: each needs one right answer the first time you pick it.`,
  `The first ace plane is ready now. Another one opens every ${ACE_DAYS[1]} maths days. A maths day is a day you finish a maths set.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Skybreak Protocol by Larryzpl123, MIT licence.',
];
