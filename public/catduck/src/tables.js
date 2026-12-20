// Games Hub: the six tables. Every table shares the fair frame in table.js (walls, outlane banks, slingshots, flippers,
// launch lane); each has its own bumpers, targets, rollovers and ramps, its own words, colours and paintings, and ten
// score levels. The level targets come from the hub (shared/catduck/config.ts, which the server checks); the numbers
// here are only for playing the game on its own.

const wall = (y) => ({ x: 64, y }); // a target on the left wall's face
const lane = (y) => ({ x: 408, y }); // a target on the launch lane divider's face

export const TABLES = {
  pond: {
    name: 'Lily Pond',
    word: 'CAT', // the rollovers: all three lit doubles the score
    ramps: 'DUCK', // each ramp lights a letter: all four is an extra ball
    bonus: 'POND', // all five targets
    target: 'fish',
    art: 'table', // public/catduck/art/table (the first paintings kept their folder)
    theme: { wood: ['#2a170c', '#4a2a15'], rail: ['#334155', '#b8c4d2'], sling: ['#fdba74', '#c2410c'], tint: 'rgba(8, 60, 84, 0.34)', water: ['#22b8cf', '#0e7490', '#134e5e'] },
    bumpers: [[170, 250, 26], [310, 250, 26], [240, 330, 26]],
    targets: [wall(397), wall(447), wall(497), lane(407), lane(457)],
    rollovers: [150, 240, 330],
    rampSides: ['left', 'right'],
    targets10: [6000, 10000, 14000, 20000, 26000, 32000, 40000, 51000, 63000, 77000], // the score that clears each level (the hub sends its own: shared/catduck/config.ts)
  },
  candy: {
    name: 'Candy Castle',
    word: 'POP',
    ramps: 'CAKE',
    bonus: 'SWEET',
    target: 'sweet',
    art: 'candy',
    theme: { wood: ['#5b1f3c', '#9d3b6a'], rail: ['#9d174d', '#fbcfe8'], sling: ['#a7f3d0', '#059669'], tint: 'rgba(120, 30, 80, 0.12)', water: ['#fbcfe8', '#f9a8d4', '#be185d'] },
    bumpers: [[200, 215, 22], [280, 215, 22], [165, 300, 22], [315, 300, 22]],
    targets: [wall(330), wall(380), wall(430), lane(300), lane(350)],
    rollovers: [140, 240, 340],
    rampSides: ['left', 'right'],
    targets10: [1500, 2600, 3600, 5000, 6500, 8000, 10000, 13000, 16000, 19500], // the score that clears each level (the hub sends its own: shared/catduck/config.ts)
  },
  snow: {
    name: 'Snowy Peak',
    word: 'SKI',
    ramps: 'SNOW',
    bonus: 'BLIZZARD',
    target: 'flake',
    art: 'snow',
    theme: { wood: ['#1e3a5f', '#36608f'], rail: ['#1e40af', '#e0f2fe'], sling: ['#bae6fd', '#0284c7'], tint: 'rgba(20, 60, 120, 0.12)', water: ['#e0f2fe', '#7dd3fc', '#0c4a6e'] },
    bumpers: [[165, 270, 24], [240, 310, 24], [315, 270, 24], [200, 200, 12], [280, 200, 12]],
    targets: [wall(430), wall(480), lane(320), lane(370), lane(420)],
    rollovers: [160, 240, 320],
    rampSides: ['left'],
    targets10: [500, 900, 1200, 1800, 2300, 2800, 3600, 4400, 5500, 6500], // the score that clears each level (the hub sends its own: shared/catduck/config.ts)
  },
  jungle: {
    name: 'Jungle Temple',
    word: 'ZOO',
    ramps: 'VINE',
    bonus: 'JUNGLE',
    target: 'banana',
    art: 'jungle',
    theme: { wood: ['#1f3b14', '#3f6b25'], rail: ['#713f12', '#fde68a'], sling: ['#fde047', '#ca8a04'], tint: 'rgba(30, 60, 10, 0.2)', water: ['#a3e635', '#4d7c0f', '#1a2e05'] },
    bumpers: [[240, 230, 26], [170, 320, 26], [310, 320, 26], [140, 240, 12], [330, 240, 12]],
    targets: [wall(300), wall(350), wall(400), wall(450), wall(500)],
    rollovers: [150, 240, 330],
    rampSides: ['right'],
    targets10: [800, 1400, 2000, 2800, 3600, 4500, 5500, 7000, 8500, 10500], // the score that clears each level (the hub sends its own: shared/catduck/config.ts)
  },
  space: {
    name: 'Star Station',
    word: 'UFO',
    ramps: 'STAR',
    bonus: 'GALAXY',
    target: 'rocket',
    art: 'space',
    theme: { wood: ['#0f0a24', '#2b1d5c'], rail: ['#4c1d95', '#ddd6fe'], sling: ['#f0abfc', '#a21caf'], tint: 'rgba(10, 5, 40, 0.1)', water: ['#6d28d9', '#312e81', '#0b0920'] },
    bumpers: [[240, 225, 18], [306, 270, 18], [282, 350, 18], [198, 350, 18], [174, 270, 18]],
    targets: [wall(380), wall(430), lane(330), lane(380), lane(430)],
    rollovers: [150, 240, 330],
    rampSides: ['left', 'right'],
    targets10: [5000, 8500, 12000, 17500, 23000, 28000, 35000, 44000, 54000, 66000], // the score that clears each level (the hub sends its own: shared/catduck/config.ts)
  },
  pirate: {
    name: 'Pirate Cove',
    word: 'SEA',
    ramps: 'GOLD',
    bonus: 'TREASURE',
    target: 'chest',
    art: 'pirate',
    theme: { wood: ['#3b2410', '#6b4423'], rail: ['#78350f', '#fcd34d'], sling: ['#fca5a5', '#b91c1c'], tint: 'rgba(60, 30, 5, 0.15)', water: ['#fcd9a8', '#d6a46a', '#7c4a1e'] },
    bumpers: [[175, 280, 30], [305, 280, 30], [240, 200, 22]],
    targets: [wall(360), wall(410), wall(460), lane(380), lane(430)],
    rollovers: [140, 240, 340],
    rampSides: ['left', 'right'],
    targets10: [900, 1500, 2100, 3000, 3900, 4800, 6000, 7500, 9500, 11500], // the score that clears each level (the hub sends its own: shared/catduck/config.ts)
  },
};

export const TABLE_IDS = Object.keys(TABLES);
export const tableOf = (id) => TABLES[id] || TABLES.pond;
