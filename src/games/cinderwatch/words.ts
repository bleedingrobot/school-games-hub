/**
 * Every fixed line Cinderwatch shows and Bella can say: the guide, How to play (numbers from shared/cinderwatch/config.ts), the
 * land lines and the results. The screens use these words and voiceLines.ts builds the clip list from them, so text and
 * clips can't drift. Maths questions and changing numbers are never read aloud.
 */
import { LANDS, MIN_RIGHT_TO_WIN, POINT_BATTLES_A_DAY, POINTS, WAVES_PER_BATTLE, MAX_FLAMES } from '../../../shared/cinderwatch/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/cinderwatch/';

/** The guided first battle, one line at a time (CinderwatchGame's guide steps). */
export const GUIDE = {
  flag: 'Monsters are coming for the beacon! Tap a glowing flag on the ground to build a tower.',
  pick: 'Pick a tower. The archer tower is a good first one.',
  answer: 'Answer the question to build your tower. The battle waits for you.',
  built: 'Your tower shoots by itself! Build more towers as you earn gold.',
  wrong: 'Not quite. Your gold is safe. Tap the flag and try another question.',
  upgrade: 'Tip: tap a tower you have built to make it stronger.',
  boss: 'The boss is coming! Keep building and upgrading.',
} as const;

export const SHORT = {
  ask: 'Answer to build',
  askUp: 'Answer to upgrade',
  noteBuild: 'A right answer builds it. A wrong answer keeps your gold.',
  right: 'Built!',
  rightUp: 'Upgraded!',
  wrongLine: 'No tower this time. Your gold is safe.',
  pick: 'Pick a land',
  locked: 'Win the land before this one to open it.',
  tomorrow: 'Opens tomorrow. One new land each day.',
} as const;

export const RESULT_LINES = {
  won: 'You saved the beacon!',
  lost: 'The beacon went out.',
  lostCheer: 'Build towers near the start of the road, and upgrade the busy ones. You can do it!',
  firstWin: 'Tomorrow a new land opens:',
  openNow: 'A new land is open!',
  allLands: 'You have won every land!',
  notSaved: 'That battle couldn’t be saved. Play again to try for points.',
} as const;

export function landLine(n: number): string {
  const land = LANDS[n - 1];
  return land ? `${land.name}. ${land.blurb} The boss is ${land.boss}.` : '';
}

export interface HowTo {
  title: string;
  text: string;
}

export function howToPlay(): HowTo[] {
  return [
    { title: 'Guard the beacon', text: `Monsters walk along the road to the beacon. Each one that gets there puts out a flame. You have ${MAX_FLAMES} flames.` },
    { title: 'Build towers with maths', text: 'Tap a glowing flag, pick a tower, and answer one question. A right answer builds it. A wrong answer keeps your gold, so you can try again.' },
    { title: 'Four towers', text: 'Archer towers shoot far and hit flying monsters. Bombards blast groups. Storm spires zap with lightning. Guard posts send soldiers to block the road.' },
    { title: 'Upgrade', text: 'Tap a tower you have built to make it stronger. That takes a right answer too. You can also sell a tower to get some gold back.' },
    { title: 'Five waves, then a boss', text: `Each battle has ${WAVES_PER_BATTLE} waves. The boss comes on the last one. Beat it to win the land and open the next one.` },
    { title: 'Win', text: `You need at least ${MIN_RIGHT_TO_WIN} towers to win, so get your answers right!` },
    { title: 'Points', text: `${POINTS.wave} point for each wave you survive, ${POINTS.win} more for beating the boss, and ${POINTS.firstWin} more the first time you win a land. Your first ${POINT_BATTLES_A_DAY} battles each day earn points.` },
    { title: 'Buttons', text: 'Pause, speed and sound are at the bottom. Drag to move around, and pinch or use plus and minus to zoom. The Map button takes you back.' },
  ];
}
