/**
 * Every fixed line Neon Jump shows and Bella can say (docs/NEONJUMP-PLAN.md section 5.7): Pixel the hologram helper's
 * guide and tips, How to play (its numbers read from shared/neonjump/config.ts), level names and new things, and the
 * results. The screens use these words, and voiceLines.ts builds the clip list from the same functions, so text and clips
 * can't drift. Maths questions and changing numbers are never read aloud.
 */
import {
  BOSS_DOWN_STEPS, BOSS_HITS, BUMP_PENALTY_STEPS, BITS_A_DAY, DOOR_BITS, DOOR_BONUS_STEPS, GENTLE_SPEED, SHIELD_STEPS,
  STATION_BONUS_STEPS, STEPS_PER_SECOND, STOMP_BITS,
} from '../../../shared/neonjump/config';
import type { Medal } from '../../../shared/neonjump/engine';
import { LEVELS } from '../../../shared/neonjump/levels';
import { MEDALS } from '../../../shared/neonjump/medals';

const sec = (steps: number) => steps / STEPS_PER_SECOND;

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/neonjump/';

/** Pixel's lines in the guided first go (level 1) and the first-time tips. */
export const PIXEL = {
  hello: 'Hi, I’m Pixel! Press the right arrow to run. Press Space to jump.',
  helloTouch: 'Hi, I’m Pixel! Hold the right button to run. Tap the big button to jump.',
  gap: 'A gap! Jump when you reach the glowing arrow.',
  bump: 'Oops! Just 3 seconds. You beam back and keep going.',
  station: 'The clock is stopped. Take your time.',
  undock: 'Press jump to run on.',
  item: 'Grab the bits! Spend them in the Workshop.',
  chip: 'A data chip! There are 3 hidden on every level.',
  portal: 'Run into the portal to finish!',
  door: 'Run into the door with the answer!',
  drone: 'Jump on top of it!',
  boss: 'Answer at the pad to drop the shield. Then jump on the glowing core!',
  skipped: 'Guide skipped. You can replay it from How to play.',
} as const;

/** Short lines said once the guide is done. */
export const SHORT = {
  charged: 'Charged! 3 seconds off.',
  shortcut: 'Shortcut!',
  overload: 'Overload! The shield is down.',
  shieldDown: 'Shield down! Jump on the core!',
  bossBeaten: 'You beat the boss!',
  portalOpen: 'The portal is open!',
} as const;

export const MEDAL_LINE: Record<Medal, string> = { gold: 'Gold medal!', silver: 'Silver medal!', bronze: 'Bronze medal!' };

export const RESULT_LINES = {
  newGold: 'A new gold medal!',
  newBest: 'New best time!',
  newLevel: 'A new level is open!',
  tomorrow: 'Well done! The next level opens tomorrow. One new level opens each day.',
  allChips: 'All 3 data chips!',
  gear: 'You found the golden gear!',
  look: 'You unlocked a new look in the Workshop!',
  notChecked: 'That run couldn’t be checked, so it wasn’t saved.',
} as const;

export const BOSS_NAMES = { 'glitch-king': 'The Glitch King', 'mega-core': 'Mega Core' } as const;

/** How to play, one block per heading. Every number comes from the game's settings. */
export function howToPlay(): Array<{ id: string; title: string; text: string }> {
  return [
    { id: 'run', title: 'Run and jump', text: 'Run with the arrow keys, or A and D. Jump with Space, W or the up arrow. On a tablet, hold the arrow buttons and tap the big jump button. From level 2, press jump again in the air for a double jump.' },
    { id: 'bumps', title: 'Bumps', text: `Fall in a gap or touch a laser, spikes or an enemy, and Bit Bot beams back to the last station. It is just ${sec(BUMP_PENALTY_STEPS)} seconds added. There is no game over.` },
    { id: 'stomp', title: 'Drones', text: `Jump on top of a drone to pop it. Each one gives ${STOMP_BITS} bits.` },
    { id: 'stations', title: 'Charging stations', text: `At a station the clock stops and a maths question pops up. Take your time. A right answer takes ${sec(STATION_BONUS_STEPS)} seconds off. A wrong one loses nothing: you see the right answer.` },
    { id: 'doors', title: 'Answer doors', text: `From level 3 a sign shows a quick question. Then come doors with numbers. Run into the door with the answer for a shortcut: ${sec(DOOR_BONUS_STEPS)} seconds off and ${DOOR_BITS} bits.` },
    { id: 'items', title: 'Things to find', text: `Grab energy bits on the way. Every level hides 3 data chips and 1 golden gear. A power core gives you a shield for ${sec(SHIELD_STEPS)} seconds.` },
    { id: 'bosses', title: 'Bosses', text: `Level 5 has the Glitch King and level 10 has Mega Core. Answer at the pad and the shield drops for ${sec(BOSS_DOWN_STEPS)} seconds. Then jump on the glowing core. The Glitch King needs ${BOSS_HITS['glitch-king']} hits and Mega Core needs ${BOSS_HITS['mega-core']}.` },
    { id: 'medals', title: 'Medals', text: 'Every finish earns a medal from your time: bronze, silver or gold. Few bumps and right answers are the way to gold.' },
    { id: 'gentle', title: 'Gentle mode', text: `Everything moves at ${Math.round(GENTLE_SPEED * 100)} percent speed and you get more time to jump off an edge. Finishing still opens the next level. Gold needs normal mode.` },
    { id: 'workshop', title: 'The Workshop', text: `Spend bits and golden gears on new looks for Bit Bot. Looks never change how Bit Bot plays. Replays can earn up to ${BITS_A_DAY} bits a day.` },
    { id: 'levels', title: 'Ten worlds', text: 'Finish a level to open the next one. One new level opens each day. You can play any open level as often as you like.' },
  ];
}

/** Every next-step line the map can say (collection.ts nextStep), except ones with a changing chip count. */
export function nextStepLines(): string[] {
  return [
    `Tap ${LEVELS[0].name} to start.`,
    ...LEVELS.slice(1).map((l) => `Play ${l.name} next (level ${l.n}).`),
    'A new level opens tomorrow. Try for a better medal today!',
    ...LEVELS.map((l) => (MEDALS[l.id]?.gold ? `Gold on ${l.name} needs ${MEDALS[l.id].gold} s.` : `Try for gold on ${l.name}.`)),
    'Find every data chip to build Glitch Bot.',
    'Every level done with gold! You beat the Core.',
  ];
}
