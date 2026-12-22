'use strict';
/**
 * Blob Knight: every foe, boss, floor, weapon, helper and price in one place (docs/BLOB-PLAN.md). After changing anything
 * here run `node scripts/blob-playthrough.mjs`: pretend pupils play all 32 floors.
 * Ideas and many numbers come from Blob Knight by zixygit (MIT, LICENSE.txt); the names, story and floors are the hub's own.
 */
const BK = {};
BK.W = 960; BK.H = 640; BK.EDGE = 46;
BK.LAST = 32;

/**
 * Foes. r: size, hp, speed, dmg: how hard a bump is, ai: how it behaves (engine.js), pts: how much of a wave it uses up.
 * Nobody is hurt: at no hearts the gloom pops off and the creature floats home in a bubble, smiling.
 */
BK.foes = {
  chaser: { name: 'Prickle', r: 14, hp: 22, speed: 92, dmg: 7, ai: 'chase', pts: 1, colour: '#7cc53a' },
  swarm: { name: 'Buzzlet', r: 10, hp: 9, speed: 128, dmg: 4, ai: 'swarm', pts: 0.5, colour: '#ffd23e' },
  imp: { name: 'Sparkling', r: 11, hp: 12, speed: 122, dmg: 5, ai: 'chase', pts: 0.7, colour: '#ff9a3c' },
  brute: { name: 'Moss Troll', r: 24, hp: 74, speed: 54, dmg: 13, ai: 'slam', pts: 2.6, colour: '#4d9a45', reach: 62 },
  shooter: { name: 'Pinecone Pitcher', r: 14, hp: 20, speed: 70, dmg: 6, ai: 'shoot', pts: 1.4, colour: '#8f6a3c', shot: { look: 'cone', speed: 210, r: 8, gap: 2.4 } },
  bomber: { name: 'Boom-shroom', r: 14, hp: 18, speed: 104, dmg: 14, ai: 'bomb', pts: 1.4, colour: '#e2483d' },
  charger: { name: 'Rammy', r: 17, hp: 40, speed: 62, dmg: 12, ai: 'charge', pts: 2, colour: '#e9d7b4', rush: 430 },
  elite: { name: 'Old Oak', r: 27, hp: 120, speed: 44, dmg: 15, ai: 'slam', pts: 4, colour: '#7a5a36', reach: 78 },
  freezer: { name: 'Frost Fox', r: 14, hp: 24, speed: 84, dmg: 5, ai: 'shoot', pts: 1.6, colour: '#9fd8f5', shot: { look: 'ice', speed: 230, r: 8, gap: 2.3, slow: 1.3 } },
  phantom: { name: 'Spook', r: 15, hp: 26, speed: 82, dmg: 8, ai: 'blink', pts: 1.8, colour: '#a78be8' },
  summoner: { name: 'Bell Toad', r: 17, hp: 40, speed: 56, dmg: 6, ai: 'summon', pts: 2.6, colour: '#8a5ec9', calls: 'imp' },
  splitter: { name: 'Double Jelly', r: 18, hp: 34, speed: 74, dmg: 8, ai: 'chase', pts: 2, colour: '#4cc9b8', splits: 'imp' },
  shielder: { name: 'Shield Snail', r: 18, hp: 42, speed: 50, dmg: 9, ai: 'chase', pts: 2.4, colour: '#7f9cc4', front: 1.15 },
  healer: { name: 'Nurse Moth', r: 14, hp: 24, speed: 78, dmg: 4, ai: 'heal', pts: 1.8, colour: '#8fe0b4' },
  burrower: { name: 'Digger Mole', r: 15, hp: 32, speed: 88, dmg: 10, ai: 'dig', pts: 2, colour: '#8a6140' },
  sniper: { name: 'Lookout Owl', r: 14, hp: 22, speed: 64, dmg: 11, ai: 'snipe', pts: 2, colour: '#f08a34' },
  guard: { name: 'Stone Guard', r: 19, hp: 58, speed: 62, dmg: 11, ai: 'slam', pts: 2.4, colour: '#8596ad', reach: 56 },
  acid: { name: 'Swamp Spitter', r: 16, hp: 32, speed: 62, dmg: 6, ai: 'shoot', pts: 2, colour: '#8bc83a', shot: { look: 'goo', speed: 220, r: 10, gap: 3, pool: 'goo' } },
  drone: { name: 'Glass Hornet', r: 12, hp: 20, speed: 130, dmg: 5, ai: 'orbit', pts: 1.8, colour: '#9fdcf0', shot: { look: 'glass', speed: 250, r: 6, gap: 2.8 } },
  assassin: { name: 'Dusk Cat', r: 14, hp: 30, speed: 112, dmg: 11, ai: 'pounce', pts: 2.4, colour: '#6b4aa8' },
  gazer: { name: 'Big Eye', r: 18, hp: 40, speed: 46, dmg: 12, ai: 'gaze', pts: 2.6, colour: '#c79cf0' },
  berserker: { name: 'Cross Rhino', r: 22, hp: 84, speed: 70, dmg: 12, ai: 'rage', pts: 3, colour: '#d6483f' },
  hunter: { name: 'Prowler Wolf', r: 16, hp: 38, speed: 118, dmg: 11, ai: 'hunt', pts: 2.4, colour: '#f0a030' },
  commander: { name: 'Banner Boar', r: 21, hp: 66, speed: 58, dmg: 10, ai: 'rally', pts: 3, colour: '#c89238' },
  tentacle: { name: 'Wiggler', r: 20, hp: 46, speed: 0, dmg: 11, ai: 'wiggle', pts: 2, colour: '#9a5fd0' },
  trapper: { name: 'Silky Spider', r: 15, hp: 32, speed: 66, dmg: 4, ai: 'shoot', pts: 2, colour: '#d9d9ea', shot: { look: 'silk', speed: 230, r: 9, gap: 3, pool: 'silk' } },
  blink_assassin: { name: 'Blink Bat', r: 13, hp: 24, speed: 120, dmg: 9, ai: 'pounce', pts: 2, colour: '#c23a55' },
  siege_drone: { name: 'Clockwork Beetle', r: 19, hp: 54, speed: 52, dmg: 8, ai: 'burst', pts: 3, colour: '#4c8fdc', shot: { look: 'gear', speed: 270, r: 8, gap: 3.4 } },
  mimic_knight: { name: 'Tin Knight', r: 18, hp: 56, speed: 66, dmg: 12, ai: 'charge', pts: 2.8, colour: '#c0c8d8', front: 0.8, rush: 340 },
  plague_crawler: { name: 'Slime Slug', r: 18, hp: 46, speed: 48, dmg: 7, ai: 'trail', pts: 2.2, colour: '#7fd43c' },
  rift_mage: { name: 'Portal Mouse', r: 14, hp: 32, speed: 74, dmg: 7, ai: 'summon', pts: 2.8, colour: '#b89cf0', calls: 'swarm', shot: { look: 'star', speed: 240, r: 8, gap: 3 } },
  executioner: { name: 'Hammer Bear', r: 26, hp: 118, speed: 56, dmg: 17, ai: 'slam', pts: 4, colour: '#39507f', reach: 88 },
  chain_beast: { name: 'Hook Crab', r: 23, hp: 84, speed: 52, dmg: 11, ai: 'hook', pts: 3.2, colour: '#a8683a' },
  bolt_eater: { name: 'Gulper', r: 20, hp: 62, speed: 58, dmg: 9, ai: 'gulp', pts: 2.8, colour: '#8e62d8' },
  mb_warden: { name: 'Shield Bot', r: 32, hp: 640, speed: 60, dmg: 10, ai: 'warden', mini: true, pts: 9, colour: '#4a9fe8', shot: { look: 'spark', speed: 250, r: 8, gap: 2.3 } },
  mb_paragon: { name: 'Sir Mantis', r: 30, hp: 760, speed: 84, dmg: 12, ai: 'paragon', mini: true, pts: 9, colour: '#e8c34a' },
  mb_glutton: { name: 'The Gobbler', r: 38, hp: 980, speed: 62, dmg: 14, ai: 'gobble', mini: true, pts: 9, colour: '#c8453d' },
  mb_nullsinger: { name: 'Opera Ghost', r: 30, hp: 980, speed: 70, dmg: 11, ai: 'sing', mini: true, pts: 9, colour: '#b79cf0', shot: { look: 'note', speed: 230, r: 9, gap: 2.4 } },
  gilded_mimic: { name: 'Runaway Chest', r: 18, hp: 95, speed: 196, dmg: 0, ai: 'flee', pts: 1, colour: '#ffcf3e' },
};

/**
 * Bosses, one for each depth. moves: what they do in turn; more: added once they are under `at` (default half) of their
 * hearts. Every move shows itself first (engine.js, MOVES). badge: what their friendship badge does when it is worn.
 */
BK.bosses = [
  { id: 1, name: 'Chief Prickleback', r: 42, hp: 820, speed: 62, dmg: 11, look: 'leaf', colour: '#7cc53a',
    moves: [['fan', { n: 3, wide: 0.6 }], ['charge', { n: 1 }]], more: [['ring', { n: 10 }], ['summon', { who: 'chaser', n: 2 }]],
    badge: { name: 'Prickle Badge', does: 'Foes that bump you get bopped back', mod: { thorns: 14 } } },
  { id: 2, name: 'Sir Clank-a-lot', r: 44, hp: 1120, speed: 56, dmg: 12, look: 'bolt', colour: '#a9b8d0',
    moves: [['cone', { reach: 170 }], ['guard', {}], ['fan', { n: 5, wide: 1 }]], more: [['stomp', { n: 2 }], ['summon', { who: 'guard', n: 1 }]],
    badge: { name: 'Clank Badge', does: 'Bumps take 12% fewer hearts', mod: { armour: 0.12 } } },
  { id: 3, name: 'Cinderpuff', r: 46, hp: 1350, speed: 66, dmg: 12, look: 'fire', colour: '#ff7a3c',
    moves: [['breath', { wide: 0.7 }], ['rain', { n: 5 }], ['fan', { n: 5, wide: 0.9 }]], more: [['charge', { n: 2, pool: 'fire' }], ['ring', { n: 14 }]],
    badge: { name: 'Cinder Badge', does: 'Every third swing sets foes sizzling', mod: { burn: 1 } } },
  { id: 4, name: 'King Shiver', r: 48, hp: 1600, speed: 54, dmg: 13, look: 'ice', colour: '#8fd4f7',
    moves: [['fan', { n: 4, wide: 1.1, big: 1, slow: 1.2 }], ['stomp', { n: 1 }], ['lines', { n: 3 }]], more: [['stomp', { n: 3 }], ['pools', { kind: 'ice', n: 4 }], ['summon', { who: 'freezer', n: 1 }]],
    badge: { name: 'Shiver Badge', does: 'Your shots chill foes and slow them down', mod: { chill: 1 } } },
  { id: 5, name: 'The Hush King', r: 44, hp: 1750, speed: 70, dmg: 12, look: 'feather', colour: '#a78be8',
    moves: [['blink', {}], ['ring', { n: 14 }], ['fan', { n: 5, wide: 0.8 }]], more: [['clones', { n: 2, who: 'phantom' }], ['pull', {}], ['homing', { n: 2 }]],
    badge: { name: 'Hush Badge', does: 'Dash again sooner', mod: { dash: 0.25 } } },
  { id: 6, name: 'Queen Nebula', r: 50, hp: 2050, speed: 50, dmg: 12, look: 'star', colour: '#d58cf5',
    moves: [['spiral', { arms: 2 }], ['laser', {}], ['homing', { n: 2 }]], more: [['pull', {}], ['spiral', { arms: 3 }], ['rain', { n: 7 }]],
    badge: { name: 'Nebula Badge', does: 'A little star circles you and bops foes', mod: { orbit: 1 } } },
  { id: 7, name: 'Marshal Mallow', r: 50, hp: 2250, speed: 60, dmg: 13, look: 'mallow', colour: '#ffe3c4',
    moves: [['charge', { n: 2, pool: 'silk' }], ['fan', { n: 6, wide: 1.2 }], ['stomp', { n: 1 }]], more: [['summon', { who: 'splitter', n: 2 }], ['charge', { n: 3, pool: 'silk' }]],
    badge: { name: 'Mallow Badge', does: '20 more hearts', mod: { hearts: 20 } } },
  { id: 8, name: 'Professor Inkwell', r: 50, hp: 2450, speed: 52, dmg: 13, look: 'ink', colour: '#3fb8b0',
    moves: [['wigglers', { n: 5 }], ['pools', { kind: 'ink', n: 3 }], ['homing', { n: 2, look: 'book' }]], more: [['lines', { n: 5 }], ['ring', { n: 16 }], ['summon', { who: 'tentacle', n: 2 }]],
    badge: { name: 'Inkwell Badge', does: 'Gadgets are ready much sooner', mod: { gadget: 0.35 } } },
  { id: 9, name: 'Rumbletum', r: 54, hp: 2750, speed: 44, dmg: 15, look: 'fire', colour: '#e8582e',
    moves: [['rain', { n: 8 }], ['stomp', { n: 2 }], ['cone', { reach: 210 }]], more: [['cross', {}], ['stomp', { n: 3 }], ['summon', { who: 'imp', n: 4 }]],
    badge: { name: 'Rumble Badge', does: 'Your third swing shakes the ground all around', mod: { quake: 1 } } },
  { id: 10, name: 'The Great Grumbus', r: 56, hp: 3050, speed: 66, dmg: 15, look: 'spark', colour: '#7f5bb8',
    moves: [['charge', { n: 2 }], ['ring', { n: 16 }], ['summon', { who: 'hunter', n: 1 }]], more: [['charge', { n: 3 }], ['rain', { n: 9 }], ['spiral', { arms: 2 }]],
    badge: { name: 'Grumbus Badge', does: '12% stronger bops', mod: { power: 0.12 } } },
  { id: 11, name: 'Echo', r: 44, hp: 2900, speed: 92, dmg: 13, look: 'glass', colour: '#3ed0d4',
    moves: [['dashes', { n: 3 }], ['fan', { n: 5, wide: 0.7 }], ['blink', {}]], more: [['clones', { n: 2, who: 'mimic_knight' }], ['dashes', { n: 5 }], ['ring', { n: 18 }]],
    badge: { name: 'Echo Badge', does: 'Now and then a swing happens twice', mod: { echo: 0.25 } } },
  { id: 12, name: 'Old Croaker', r: 56, hp: 3250, speed: 40, dmg: 15, look: 'goo', colour: '#5fb53c',
    moves: [['jump', { n: 2 }], ['tongue', {}], ['pools', { kind: 'goo', n: 3 }]], more: [['jump', { n: 4 }], ['summon', { who: 'acid', n: 2 }], ['ring', { n: 16 }]],
    badge: { name: 'Croaker Badge', does: 'Potions give half as much again', mod: { potion: 0.5 } } },
  { id: 13, name: 'Crystal Queen', r: 50, hp: 3400, speed: 58, dmg: 14, look: 'glass', colour: '#f49ad8',
    moves: [['checker', {}], ['laser', {}], ['fan', { n: 7, wide: 1.4 }]], more: [['spiral', { arms: 3 }], ['clones', { n: 2, who: 'drone' }], ['checker', { twice: 1 }]],
    badge: { name: 'Crystal Badge', does: 'Lucky big bops much more often', mod: { lucky: 0.12 } } },
  { id: 14, name: 'Captain Thunderbeak', r: 50, hp: 3600, speed: 76, dmg: 14, look: 'spark', colour: '#5a9bf0',
    moves: [['bolts', { n: 5 }], ['charge', { n: 2 }], ['gust', {}]], more: [['bolts', { n: 9 }], ['checker', {}], ['summon', { who: 'swarm', n: 5 }]],
    badge: { name: 'Thunder Badge', does: 'Bops sometimes zap another foe too', mod: { zap: 0.2 } } },
  { id: 15, name: 'Gaffer Gearbox', r: 54, hp: 3300, speed: 50, dmg: 15, look: 'gear', colour: '#c98f3f',
    moves: [['gears', { n: 3 }], ['stomp', { n: 2 }], ['lines', { n: 5 }]], more: [['laser', {}], ['summon', { who: 'siege_drone', n: 1 }], ['gears', { n: 5 }], ['cross', {}]],
    badge: { name: 'Gearbox Badge', does: 'Start every floor with a little helper cannon', mod: { cannon: 1 } } },
  { id: 16, name: 'The Gloom', r: 64, hp: 3300, speed: 54, dmg: 15, look: 'gloom', colour: '#ff9a4a', at: 0.66,
    moves: [['fan', { n: 7, wide: 1.3 }], ['rain', { n: 9 }], ['stomp', { n: 2 }]], more: [['spiral', { arms: 3 }], ['pull', {}], ['homing', { n: 3 }], ['checker', {}]],
    last: [['laser', {}], ['bolts', { n: 9 }], ['ring', { n: 20 }], ['charge', { n: 3 }]],
    badge: { name: 'Sunny Badge', does: '10% stronger, quicker and tougher', mod: { power: 0.1, speed: 0.1, armour: 0.1 } } },
];

/** The 16 depths. who: the creatures there. ground: what makes the floor itself different. block: the obstacles. */
BK.depths = [
  { name: 'Mossy Woods', block: 'moss', who: ['chaser', 'chaser', 'shooter', 'brute'], colour: '#5b9a3e', dark: '#1f3d1d' },
  { name: 'Clanky Halls', block: 'stone', who: ['chaser', 'guard', 'shielder', 'shooter'], colour: '#7d90ab', dark: '#262f40' },
  { name: 'Dragon’s Den', block: 'lava', who: ['imp', 'imp', 'bomber', 'charger'], ground: 'vents', colour: '#b05a3a', dark: '#3d1a14' },
  { name: 'Frosty Spire', block: 'ice', who: ['freezer', 'charger', 'swarm', 'brute'], ground: 'ice', colour: '#a5dcf4', dark: '#1d4966' },
  { name: 'Moonlit Court', block: 'stone', who: ['phantom', 'summoner', 'shielder', 'swarm'], colour: '#7864b8', dark: '#221a42' },
  { name: 'Starry Throne', block: 'crystal', who: ['gazer', 'drone', 'splitter', 'imp'], ground: 'pads', colour: '#5a4fae', dark: '#141036' },
  { name: 'Toasty Fields', block: 'moss', who: ['charger', 'swarm', 'swarm', 'commander', 'shooter'], colour: '#dba860', dark: '#53340f' },
  { name: 'Sunken Library', block: 'books', who: ['tentacle', 'healer', 'gazer', 'splitter'], ground: 'ink', colour: '#3f9c98', dark: '#0f3a3e' },
  { name: 'Crimson Peaks', block: 'lava', who: ['berserker', 'imp', 'bomber', 'sniper'], ground: 'vents', colour: '#b6493b', dark: '#40120f' },
  { name: 'World’s Edge', block: 'stone', who: ['hunter', 'elite', 'blink_assassin', 'healer'], colour: '#5f7390', dark: '#161f30' },
  { name: 'Echo Caves', block: 'crystal', who: ['mimic_knight', 'bolt_eater', 'drone', 'blink_assassin'], ground: 'pads', colour: '#2f9ea0', dark: '#0c3338' },
  { name: 'Soggy Swamp', block: 'moss', who: ['acid', 'plague_crawler', 'trapper', 'swarm', 'splitter'], ground: 'goo', colour: '#6a8f3c', dark: '#1d2f12' },
  { name: 'Glass Palace', block: 'crystal', who: ['drone', 'assassin', 'shielder', 'healer', 'gazer'], ground: 'ice', colour: '#e0a6d8', dark: '#4b2350' },
  { name: 'Thunder Nest', block: 'stone', who: ['swarm', 'swarm', 'hunter', 'sniper', 'commander'], ground: 'wind', colour: '#d3b565', dark: '#25344f' },
  { name: 'Clockwork Forge', block: 'gear', who: ['siege_drone', 'burrower', 'mimic_knight', 'bomber'], ground: 'vents', colour: '#a9764a', dark: '#2f1d12' },
  { name: 'The Gloom Pit', block: 'lava', who: ['executioner', 'chain_beast', 'rift_mage', 'phantom', 'berserker'], ground: 'vents', colour: '#52627f', dark: '#10141f' },
];

/**
 * The first floor of each depth (its boss is on the second). goal: clear (every wave), hold (keep going for `secs`),
 * lamps (light them all by standing close), chase (catch the runaway chests), mini (a big foe at the end).
 */
BK.firsts = [
  { name: 'The Woods Wake Up', goal: 'clear', waves: [2, 4, 6, 8] },
  { name: 'Rusty Steps', goal: 'clear', waves: [6, 8, 10, 11] },
  { name: 'Light the Den', goal: 'lamps', lamps: 4, waves: [8, 9] },
  { name: 'The Runaway Chests', goal: 'chase', chests: 4, waves: [8, 9] },
  { name: 'Who Goes There?', goal: 'mini', mini: 'mb_warden', waves: [9, 11, 12] },
  { name: 'Shooting Stars', goal: 'hold', secs: 60, waves: [9] },
  { name: 'Sir Mantis Bows', goal: 'mini', mini: 'mb_paragon', waves: [10, 12, 13] },
  { name: 'Lamps Under the Sea', goal: 'lamps', lamps: 5, waves: [10, 11] },
  { name: 'Hot Feet', goal: 'hold', secs: 70, waves: [10] },
  { name: 'Five Runaways', goal: 'chase', chests: 5, waves: [11, 12] },
  { name: 'Hall of Mirrors', goal: 'clear', waves: [11, 13, 14, 16] },
  { name: 'The Gobbler’s Lunch', goal: 'mini', mini: 'mb_glutton', waves: [12, 14, 15] },
  { name: 'Lamps of Glass', goal: 'lamps', lamps: 6, waves: [13, 14] },
  { name: 'Hold On Tight', goal: 'hold', secs: 75, waves: [12] },
  { name: 'Opera at the Forge', goal: 'mini', mini: 'mb_nullsinger', waves: [14, 15, 17] },
  { name: 'Into the Gloom', goal: 'clear', waves: [15, 17, 19, 21] },
];

/** The 32 floors: { n, depth (0 to 15), boss, name, goal, … }. */
BK.floors = BK.firsts.flatMap((f, d) => [
  { ...f, n: d * 2 + 1, depth: d },
  { n: d * 2 + 2, depth: d, name: BK.bosses[d].name, goal: 'boss', boss: d, waves: [2 + Math.min(8, d * 0.7)] },
]);

/** How much tougher a floor's creatures are, and how hard they bump, as the pupil's own kit grows. */
BK.tough = (n) => 1 + (n - 1) * 0.052;
BK.hard = (n) => Math.min(1.5, 0.8 + (n - 1) * 0.024);

/** Heroes: Blob is free; the others each need one maths answer. */
BK.heroes = {
  knight: { name: 'Blob', line: 'Good at everything', hearts: 100, power: 1, speed: 1, colour: '#4db4f5', melee: 'sword', ranged: 'wave' },
  ranger: { name: 'Fern', line: 'Quick, with strong shots', hearts: 90, power: 0.94, shots: 1.3, speed: 1.12, colour: '#6cc84a', melee: 'sword', ranged: 'crossbow' },
  mage: { name: 'Starla', line: 'Gadgets and hook come back fast', hearts: 95, power: 1, shots: 1.12, quick: 0.35, speed: 1.03, colour: '#a873ea', melee: 'sword', ranged: 'wave' },
};

/** Swords and other swinging things. dmg: a bop, gap: seconds between swings, reach and arc (half the sweep), push. */
BK.melee = {
  sword: { name: 'Knight Sword', cost: 0, dmg: 10, gap: 0.32, reach: 56, arc: 1.15, push: 210, line: 'A good friend' },
  chainblade: { name: 'Ribbon Blade', cost: 150, dmg: 9.5, gap: 0.36, reach: 92, arc: 1, push: 190, line: 'Reaches far' },
  twin: { name: 'Twin Blades', cost: 220, dmg: 6.4, gap: 0.17, reach: 50, arc: 1, push: 80, line: 'So fast!' },
  broom: { name: 'Mighty Broom', cost: 300, dmg: 11, gap: 0.42, reach: 76, arc: 3.2, push: 330, line: 'Sweeps all the way round' },
  leech: { name: 'Heart Blade', cost: 420, dmg: 11, gap: 0.33, reach: 60, arc: 1.15, push: 200, drink: 0.05, line: 'Bops give you hearts' },
  hammer: { name: 'Squeaky Hammer', cost: 520, dmg: 30, gap: 0.72, reach: 74, arc: 1.3, push: 480, daze: 0.8, line: 'Slow, but WOW' },
  saber: { name: 'Dash Sabre', cost: 640, dmg: 14, gap: 0.38, reach: 62, arc: 1.2, push: 160, lunge: 1, line: 'Zips forward with every swing' },
  echo: { name: 'Echo Blade', cost: 850, dmg: 13, gap: 0.33, reach: 62, arc: 1.2, push: 210, wave: 1, line: 'Every swing flies on' },
};
/** Things that shoot. gap: seconds between shots. shots: what flies (engine.js, shoot). */
BK.ranged = {
  wave: { name: 'Wave Horn', cost: 0, dmg: 7, gap: 0.9, kind: 'wave', line: 'A splash all around' },
  crossbow: { name: 'Crossbow', cost: 120, dmg: 8, gap: 0.42, speed: 560, look: 'arrow', r: 6, line: 'Quick and straight' },
  boomerang: { name: 'Boomerang', cost: 180, dmg: 9, gap: 0.8, speed: 430, look: 'boomerang', r: 12, back: 1, pierce: 9, line: 'Bops going out and coming back' },
  spear: { name: 'Long Spear', cost: 230, dmg: 17, gap: 0.8, speed: 680, look: 'spear', r: 8, pierce: 9, ttl: 0.4, line: 'Straight through a whole row' },
  ricochet: { name: 'Bouncy Sling', cost: 280, dmg: 9, gap: 0.5, speed: 460, look: 'ball', r: 8, bounce: 4, pierce: 3, ttl: 2.2, line: 'Bounces off everything' },
  bow: { name: 'Fire Bow', cost: 340, dmg: 8, gap: 0.5, speed: 580, look: 'firearrow', r: 6, burn: 3, line: 'Foes keep sizzling' },
  chakram: { name: 'Zoom Disc', cost: 400, dmg: 13, gap: 0.85, speed: 480, look: 'disc', r: 13, back: 1, pierce: 20, bounce: 2, line: 'A big spinning disc' },
  stars: { name: 'Star Darts', cost: 460, dmg: 6, gap: 0.5, speed: 520, look: 'dart', r: 6, n: 3, wide: 0.32, line: 'Three at once' },
  staff: { name: 'Ember Staff', cost: 540, dmg: 14, gap: 1, speed: 360, look: 'fireball', r: 12, boom: 84, line: 'BOOM, all around' },
  lspear: { name: 'Lightning Spear', cost: 620, dmg: 17, gap: 0.75, speed: 860, look: 'lightning', r: 9, pierce: 9, zap: 1, line: 'Zaps the ones beside too' },
  orbs: { name: 'Orbit Orbs', cost: 700, dmg: 11, gap: 6, kind: 'orbs', line: 'Three orbs guard you' },
  zap: { name: 'Zap Wand', cost: 780, dmg: 13, gap: 0.7, kind: 'chain', line: 'Jumps from foe to foe' },
  gravity: { name: 'Whirl Orb', cost: 900, dmg: 9, gap: 2.2, speed: 220, look: 'whirl', r: 15, pierce: 99, whirl: 1, ttl: 1.8, line: 'Pulls everyone in' },
};
BK.gadgets = {
  bomb: { name: 'Fizz Bomb', cost: 0, wait: 8, line: 'Throw it. Big fizzy boom!' },
  trap: { name: 'Honey Trap', cost: 200, wait: 9, line: 'Foes get stuck in it' },
  turret: { name: 'Helper Cannon', cost: 350, wait: 14, line: 'Shoots for you for a while' },
};
/** Campfire upgrades, bought with coins. */
BK.upgrades = {
  hearts: { name: 'Bigger blob', icon: 'heart', each: '12 more hearts', costs: [40, 90, 160, 260, 400, 600] },
  power: { name: 'Stronger bops', icon: 'drum', each: '9% stronger bops and shots', costs: [50, 110, 190, 300, 450, 650] },
  speed: { name: 'Quick wobble', icon: 'wings', each: '4% faster, and dash sooner', costs: [40, 100, 180, 300] },
  lucky: { name: 'Lucky clover', icon: 'clover', each: '15% more coins', costs: [60, 140, 260, 420] },
  potions: { name: 'Berry juice', icon: 'potion', each: 'One more potion a floor', costs: [80, 220, 480] },
  hook: { name: 'Hook and gadget', icon: 'bomb', each: 'Ready 12% sooner', costs: [70, 160, 300] },
};

/** Deep Dive: pick one of three after every floor; the same one can be picked again up to `max` times. */
BK.perks = {
  heart: { name: 'Big Heart', icon: 'heart', line: '20 more hearts, and heal 30', max: 5, mod: { hearts: 20 }, heal: 30 },
  drum: { name: 'War Drum', icon: 'drum', line: '15% stronger', max: 6, mod: { power: 0.15 } },
  wings: { name: 'Zoomy Wings', icon: 'wings', line: 'Faster, and dash sooner', max: 3, mod: { speed: 0.08, dash: 0.2 } },
  cactus: { name: 'Prickly Pal', icon: 'cactus', line: 'Foes that bump you get bopped', max: 3, mod: { thorns: 20 } },
  clover: { name: 'Lucky Clover', icon: 'clover', line: 'More big bops and more coins', max: 4, mod: { lucky: 0.1, coins: 0.2 } },
  feather: { name: 'Phoenix Feather', icon: 'feather', line: 'Pop back up once by yourself', max: 2, mod: { feather: 1 } },
  juice: { name: 'Berry Juice', icon: 'potion', line: '2 more potions', max: 5, mod: {}, potions: 2 },
  leech: { name: 'Sweet Bops', icon: 'leech', line: 'Bops give you a few hearts', max: 3, mod: { drink: 0.03 } },
  zap: { name: 'Crackle', icon: 'zap', line: 'Bops sometimes zap another foe', max: 3, mod: { zap: 0.18 } },
  orbs: { name: 'Orbit Star', icon: 'orbs', line: 'A star circles you', max: 3, mod: { orbit: 1 } },
  quake: { name: 'Big Stomp', icon: 'hammer', line: 'Every third swing shakes the ground', max: 2, mod: { quake: 1 } },
  shell: { name: 'Snail Shell', icon: 'trap', line: 'Bumps take 10% fewer hearts', max: 4, mod: { armour: 0.1 } },
  quick: { name: 'Quick Hands', icon: 'twin', line: 'Swing and shoot 10% faster', max: 4, mod: { haste: 0.1 } },
  shots: { name: 'Super Shots', icon: 'crossbow', line: 'Shots are 25% stronger', max: 4, mod: { shots: 0.25 } },
};

/** Sparkly foes: one extra trick, more coins. */
BK.sparkly = { quick: { name: 'Speedy', colour: '#ffe14d' }, tough: { name: 'Mighty', colour: '#ff7a5c' }, bubble: { name: 'Bubbly', colour: '#6fe3ff' } };

/** The story, before the floor with that number (who: 'hero' or a boss number) and after the last one. */
BK.story = {
  1: [['hero', 'Something is wrong, deep down below. A sticky gloom has leaked up, and it makes everyone grumpy!'], ['hero', 'One good bop knocks the gloom right out of them. Then they float home, happy again.'], ['hero', '16 worlds, all the way to the bottom. I may be a blob, but I am a BRAVE blob!']],
  2: [['1', 'Grrr! These are MY woods! Out, out, out!'], ['hero', 'Sorry, Chief. This might tickle.']],
  8: [['4', 'Brrr-huh? A warm visitor? I do NOT like warm!'], ['hero', 'You used to love a cuddle, Your Majesty. Let’s fix that.']],
  16: [['8', 'Shhh! No bouncing in the library! Late books! Late books EVERYWHERE!'], ['hero', 'He has eight arms and eight pens. Watch your feet!']],
  20: [['10', 'I AM THE GREAT GRUMBUS! NOBODY IS GRUMPIER THAN ME!'], ['hero', 'Ooh, he is good at it. Not for long!']],
  22: [['11', 'I am you. You are me. Which one is the REAL brave blob?'], ['hero', 'The one with the most friends!']],
  32: [['16', 'So. The little blob who keeps giving everybody back their smile.'], ['16', 'Nobody ever comes down here to see ME. So I made the whole world as gloomy as I am!'], ['hero', 'You were lonely? Oh! Then hold still. Best bop of my life, coming up!']],
};
BK.after = { 32: [['16', 'I feel… light. Like a cloud with the sun behind it!'], ['16', 'Would you… come and visit again?'], ['hero', 'Every single day. That is what the stairs are for!']] };

