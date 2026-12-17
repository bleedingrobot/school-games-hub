/**
 * Every fixed line Falcon Flight shows and Bella can say (docs/FALCON-PLAN.md section 5.7): Kea the hangar mechanic's guide
 * and tips, How to play (its numbers read from shared/falcon/config.ts and gear.ts), prize banners, wave names and new things,
 * and the results. The screens use these words, and voiceLines.ts builds the clip list from the same functions, so text and
 * clips can't drift. Maths questions and changing numbers are never read aloud.
 */
import {
  BOMB_CAP, CRATE_CONSOLATION, CRATE_SHIELD, ENDLESS, GENTLE_DAMAGE, GENTLE_SHOT, GOLD_RATE, RUNS_A_DAY, SHIELD_BY_LEVEL, SILVER_RATE,
} from '../../../shared/falcon/config';
import type { CratePrize, Medal } from '../../../shared/falcon/engine';
import { GEAR } from '../../../shared/falcon/gear';
import { RUSH_BOSSES } from '../../../shared/falcon/modes';
import { FAR_FROM, WAVES } from '../../../shared/falcon/waves';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/falcon/';

const pct = (x: number) => `${Math.round(x * 100)} percent`;

/** Kea's lines in the guided first go (wave 1) and the first-time tips. */
export const KEA = {
  hello: 'Hi, I’m Kea! Drag anywhere to fly. The plane sits above your finger.',
  helloKeys: 'Hi, I’m Kea! Use the arrow keys or W, A, S, D to fly.',
  guns: 'Your guns fire by themselves. Just steer!',
  crate: 'Shoot the yellow crate for a prize!',
  paused: 'The game is paused. Take your time.',
  shield: 'Shield low! Dodge the red shots.',
  bomb: 'Tap Bomb to clear every shot on the screen!',
  boss: 'A boss! Shoot its guns first, then the glowing core.',
  special: 'Your special weapon fires by itself too. Swap it any time in the Hangar.',
  hangar: 'You’re all set. Tap Take off!',
  hangarShop: 'Spend stars on better guns and a stronger shield. Each buy has one quick question.',
  gentle: 'Gentle mode makes the red shots slower and softer. Gold needs normal mode.',
  skipped: 'Guide skipped. You can replay it from How to play.',
} as const;

/** Short lines said in flight. */
export const SHORT = {
  gunsUp: 'Guns up!',
  shieldFixed: 'Shield repaired!',
  bomb: 'Bomb!',
  crateStars: 'Not quite. Here are some stars.',
  bossBeaten: 'You beat the boss!',
  bombed: 'Boom!',
  clear: 'Wave cleared!',
  limped: 'Limping home…',
} as const;

/**
 * Kea's lines for the modes, Boss Rush and Endless Skies (docs/plans/falcon-areas/PLAN.md stage A.4). Short, no numbers, no maths.
 */
export const KEA_MODE = {
  locked: 'Beat the Swarm Queen to open Boss Rush and Endless Skies.',
  rushStart: 'Boss Rush! Every boss in a row. Look after your shield!',
  rushNext: 'Here comes the next boss!',
  rushDone: 'You beat every boss in a row. Amazing!',
  rushLimped: 'Great try! Next time, beat even more bosses.',
  endlessStart: 'Endless Skies! Fly as far as you can.',
  checkpoint: 'A checkpoint! Answer to top up your shield.',
  checkpointRight: 'Shield topped up!',
  checkpointWrong: 'No problem. Fly on!',
  endlessDone: 'You flew the whole way. Incredible!',
  endlessLimped: 'What a flight! Try to fly even further.',
  tryRush: 'Try Boss Rush on the Far Islands map!',
} as const;

/** The modes on the Far Islands map (screen words, not read aloud: they have numbers). */
export const MODE_INFO = {
  rush: { name: 'Boss Rush', icon: '👑', blurb: `All ${RUSH_BOSSES.length} bosses in a row on one shield. A supply crate comes between bosses.` },
  endless: { name: 'Endless Skies', icon: '♾️', blurb: 'Robots from every area, harder each minute. A maths checkpoint every minute tops up your shield.' },
} as const;

export const PRIZE_LINE: Record<CratePrize, string> = { guns: SHORT.gunsUp, shield: SHORT.shieldFixed, bomb: SHORT.bomb, gate: KEA_MODE.checkpointRight };
export const PRIZE_SUB: Record<CratePrize, string> = {
  guns: 'Stronger guns for the rest of the wave.',
  shield: `+${CRATE_SHIELD} shield.`,
  bomb: 'One more bomb to use.',
  gate: `+${ENDLESS.shield} shield and ${ENDLESS.stars} bonus stars.`,
};

/** "4:05" from whole seconds. */
export const clock = (seconds: number): string => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

export const MEDAL_LINE: Record<Medal, string> = { gold: 'Gold medal!', silver: 'Silver medal!', bronze: 'Bronze medal!' };

export const RESULT_LINES = {
  newGold: 'A new gold medal!',
  newBest: 'A new best!',
  newWave: 'A new wave is open!',
  tomorrow: 'Well done! The next wave opens tomorrow. One new wave opens each day.',
  limped: 'You limped home, but you kept every star. Try again!',
  notChecked: 'That flight couldn’t be checked, so it wasn’t saved.',
  shop: 'Spend your stars in the Hangar.',
} as const;

export const SECTOR_LINE: Record<number, string> = {
  1: 'Sunny Bay: sea, sand and little islands.',
  2: 'Bush Ranges: rivers, bush and green hills.',
  3: 'Fire Mountain: snow peaks and volcanoes.',
  4: 'Kelp Coast: kelp forests, whales and old shipwrecks.',
  5: 'Thunder Plains: storm clouds and wild lightning.',
  6: 'Frozen South: pack ice, penguins and icy wind.',
  7: 'Red Canyon: red rock, sand and dust devils.',
  8: 'Scrap City: the Swarm’s factories and chimneys.',
  9: 'Moonlight Bay: a dark bay under the moon.',
  10: 'Swarm Sky Fortress: the Swarm Queen’s home in the clouds.',
};

/** What is new in each Far Islands area, shown on the map (words on the screen, not read aloud). */
export const SECTOR_NEW: Record<number, string> = {
  4: 'New: Bubble Subs and whirlpools',
  5: 'New: Spark Kites and lightning',
  6: 'New: Ice Skaters and icy wind',
  7: 'New: Burrowers and dust devils',
  8: 'New: Fix-it Drones and chimney sparks',
  9: 'New: Lantern Drones and searchlights',
  10: 'New: Shield Bots and cannon rows',
};

/**
 * Kea's hint the first time a new robot or hazard shows up in a flight (Far Islands). The key is the robot's or hazard's kind;
 * `below` is the first robot that flies up from the bottom edge. No maths and no numbers in any of them.
 */
export const KEA_ROBOT: Record<string, string> = {
  sub: 'Bubble Subs only take hits while they are up. Wait for the bubbles!',
  kite: 'Spark Kites leave a crackling trail. Keep clear of the sparks!',
  skater: 'Ice Skaters slide fast. Shoot them as they zoom past.',
  burrower: 'Burrowers hide in the sand. Shoot them when they pop up!',
  fixer: 'Fix-it Drones heal hurt robots nearby. Pop them first!',
  lantern: 'Lantern Drones light up the dark around them.',
  shieldbot: 'Shield Bots protect the robots near them. Pop the Shield Bot first!',
  below: 'Some robots fly up from below. Watch the bottom edge!',
};
export const KEA_HAZARD: Record<string, string> = {
  whirlpool: 'A whirlpool pulls your plane in. Fly out of the swirl!',
  lightning: 'Lightning! When a column flashes, move away.',
  wind: 'Icy wind pushes you sideways. Steer against it!',
  devil: 'Dust devils push you away. Keep your distance.',
  sparks: 'Sparks rise from the chimneys after a flash. Move aside!',
  searchlight: 'Searchlights call more drones if they see you.',
  cannon: 'Cannons flash first, then fire a line of shots.',
};

/** Kea cheers after each Far Islands boss. The Swarm Queen's is the happy ending: the Swarm turns friendly. */
export const KEA_CHEER: Record<string, string> = {
  octopus: 'Great job! The Iron Octopus is down!',
  stormkite: 'Wow! You tamed the Storm Kite!',
  walrus: 'The Walrus Plough has stopped. Nice flying!',
  drill: 'You stopped the Sand Drill. Brilliant!',
  crane: 'The Mega Crane has fallen. Well done!',
  owl: 'You caught the Owl-bot in the dark. Amazing!',
  queen: 'The Queen is beaten! The Swarm is friendly now. They just wanted friends!',
};

/** One short story line on the first wave of each Far Islands area (the Swarm flees, the Queen, the happy ending comes after). */
export const KEA_STORY: Record<number, string> = {
  4: 'The Swarm is running away across the sea! Follow them to the Kelp Coast.',
  5: 'The Swarm is hiding in the storm clouds. Hold on tight!',
  6: 'The Swarm flew far south, over the ice.',
  7: 'The Swarm is digging into the red canyon.',
  8: 'The Swarm’s factories! Someone is giving the orders here.',
  9: 'It is dark in the bay. The Swarm keeps going.',
  10: 'This is the Swarm Queen’s fortress. She is waiting for you!',
};

/** How to play, one block per heading. Every number comes from the game's settings. */
export function howToPlay(): Array<{ id: string; title: string; text: string }> {
  const shield = SHIELD_BY_LEVEL.join(', ');
  const specials = GEAR.filter((g) => g.slot === 'special').map((g) => g.name).join(', ');
  return [
    { id: 'fly', title: 'Fly', text: 'Drag anywhere on the screen. The plane flies to just above your finger. With a mouse, hold the button and move. On a keyboard, use the arrow keys or W, A, S, D.' },
    { id: 'guns', title: 'Guns', text: 'Your guns fire by themselves, so you only steer. Pop the purple Swarm robots to make stars. Stars fly to your plane and you keep them.' },
    { id: 'shield', title: 'Shield', text: `Red shots and bumping a robot wear your shield down. It starts at ${SHIELD_BY_LEVEL[0]}. If it hits zero you limp home. You still keep every star.` },
    { id: 'bombs', title: 'Bombs', text: `Tap Bomb, or press B or Shift. A bomb wipes out every enemy shot and hurts everything on the screen. You can hold ${BOMB_CAP} at most.` },
    { id: 'crates', title: 'Supply crates', text: `Shoot a yellow crate to open it. The game stops and asks one maths question. A right answer gives a prize for this wave: stronger guns, ${CRATE_SHIELD} shield back, or a bomb. A wrong answer shows the right one and gives ${CRATE_CONSOLATION} stars.` },
    { id: 'bosses', title: 'Bosses', text: 'Every fourth wave ends with a boss. Knock off its guns first. Then the glowing core can be hurt. Bosses cost you shield but they can’t win.' },
    { id: 'medals', title: 'Medals', text: `Clear a wave for bronze. Pop ${pct(SILVER_RATE)} of the Swarm for silver. Pop ${pct(GOLD_RATE)} and keep at least half your shield for gold. Gold needs normal mode.` },
    { id: 'hangar', title: 'The Hangar', text: `Spend stars on twin guns, ${specials}, shield plating (${shield}), bombs and wingmates. Each buy asks one quick question first. You can sell gear for half its price.` },
    { id: 'far', title: 'Far Islands gear', text: 'Beat the Scrap King for a star magnet and a tail gun. Each new boss wins a paint job.' },
    { id: 'gentle', title: 'Gentle mode', text: `Red shots fly at ${pct(GENTLE_SHOT)} speed and take ${pct(GENTLE_DAMAGE)} of the shield. Clearing a wave still opens the next one. Gold needs normal mode.` },
    { id: 'modes', title: 'Boss Rush and Endless Skies', text: 'Beat the Swarm Queen to open Boss Rush and Endless Skies. Boss Rush is every boss in a row on one shield. In Endless Skies, a checkpoint every minute can top up your shield.' },
    { id: 'waves', title: 'Forty waves', text: `${FAR_FROM - 1} waves in the Home Islands. Beat the Scrap King to open ${WAVES.length - FAR_FROM + 1} more in the Far Islands. One new wave opens each day. Replays of a beaten wave keep a quarter of their stars. You get ${RUNS_A_DAY} flights a day.` },
  ];
}

/** Every next-step line the map can say (collection.ts nextStep), except ones with a changing star count. */
export function nextStepLines(): string[] {
  return [
    `Fly wave 1: ${WAVES[0].name}`,
    ...WAVES.slice(1).map((w) => `Fly wave ${w.n}: ${w.name}`),
    'A new wave opens tomorrow. Fly again for more stars!',
    ...WAVES.map((w) => `Gold on ${w.name} needs 85% of the Swarm popped.`),
    ...WAVES.map((w) => `Gold on ${w.name} needs half your shield left.`),
    'Every wave done with gold! You beat the Swarm Queen.',
    KEA_MODE.tryRush,
  ];
}
