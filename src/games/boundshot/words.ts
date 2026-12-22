/**
 * Every fixed line Boundshot shows and Bella can say (docs/BOUNDSHOT-PLAN.md): the welcome guide and How to play. The screens use
 * these words and voiceLines.ts builds the clip list from them, so text and clips can't drift.
 */
import { BATTLES, COST, HILL_AFTER, OPEN_FIRST, PATCH_COST, TANKS, VOLLEYS_A_BREAK } from '../../../shared/boundshot/config';

export const VOICE_FOLDER = 'voice/boundshot/';

export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Boundshot!', say: 'Welcome to Boundshot! Two little tanks lob balls over the hills. Knock out the other tank to win.' },
  { title: 'Aim', say: 'Drag anywhere on the screen to point your barrel. The dots show where your ball will start to go.' },
  { title: 'Fire', say: 'Hold the fire button and the power goes up and down. Let go when the dots look right.' },
  { title: 'Both together', say: 'You both aim at the same time, then both balls fly together. Watch the wind. It pushes the balls.' },
  { title: 'Power up', say: 'Right answers to your maths questions give you power. Spend it on trick shots, haymakers and patches.' },
];
export const GUIDE_DONE = 'Let’s play!';

export const HOW_TO_PLAY: readonly string[] = [
  'Drag on the screen, or use the up and down keys, to aim. Hold the arrow buttons, or the left and right keys, to roll a little way.',
  'Hold the fire button, or the space bar, and let go at the power you want. You can change your shot until you are both ready.',
  `Maths questions come at the start and after every ${VOLLEYS_A_BREAK} shots. The first right answer gives the most power.`,
  `A trick shot costs ${COST[1]} power. A haymaker costs ${COST[2]} power. A patch costs ${PATCH_COST} power and mends your tank.`,
  'From the seventh shot the booms get bigger, so a battle never drags on.',
  `The Boom Road has ${BATTLES.length} battles with three stars each: win it, keep half your health, and win quickly.`,
  `The first ${OPEN_FIRST} battles are open now. After that, one new battle opens each day. You can play the others again any time.`,
  `Hill King opens after ${HILL_AFTER} wins. Beat as many rivals as you can, one after another.`,
  `Win battles to unlock all ${TANKS.length} tanks, and stars to unlock new paint.`,
  'With a friend, you each get your own maths questions. If their wifi drops, the computer plays for them until they are back.',
  'Based on Boundshot by Joshua Garrison, MIT licence.',
];
