'use strict';
/**
 * Fists of Fluff: every toy, place and level (docs/FLUFF-PLAN.md). Based on Fists of Fluff by Lumi Pakkanen (MIT); the story
 * is a toy rescue, the 36 levels, six bosses, four heroes and the workshop are the hub's own.
 */
const FO = {};
FO.LAST = 36;
FO.WORLD = 2220;
FO.TOP = 505;
FO.LOW = 661;
FO.GATES = [800, 1490, 2200];
FO.clamp = (n, a, b) => Math.max(a, Math.min(b, n));
FO.actions = ['spin', 'repair', 'dodge', 'grab', 'kick', 'punch'];
FO.keys = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  KeyJ: 'punch', KeyZ: 'punch', KeyK: 'kick', KeyX: 'kick', KeyL: 'grab', KeyC: 'grab', Space: 'dodge', KeyR: 'repair', KeyU: 'spin', KeyV: 'spin',
};

// ---- Heroes: the numbers are times the ordinary amount ----
FO.heroes = {
  bear: { name: 'Bear', bop: 1, speed: 1, stuffing: 100, spin: 1, tint: '#d99a4e', line: 'Good at everything.' },
  fox: { name: 'Rosie Fox', bop: 0.92, speed: 1.2, stuffing: 95, spin: 1.1, tint: '#f08a3c', line: 'Quick on her paws.' },
  panda: { name: 'Bamboo', bop: 1.22, speed: 0.92, stuffing: 120, spin: 0.9, tint: '#e9edf0', line: 'Slow, but what a bop!' },
  dino: { name: 'Patch', bop: 1.02, speed: 1, stuffing: 108, spin: 1.6, tint: '#58c25b', line: 'Loves a Fluff Spin.' },
};

// ---- Grumpy toys: [name, stuffing, speed, bop, height, tint, things that make it different] ----
const foe = (name, hp, speed, power, height, tint, more = {}) => ({ name, hp, speed, power, height, tint, reach: 88, wind: 0.55, ...more });
FO.foes = {
  rat: foe('Scruff Rat', 55, 105, 7, 150, '#9aa3ad'),
  monkey: foe('Cheeky Monkey', 60, 124, 7, 165, '#c9773a', { reach: 140, lunge: 58, weave: true }),
  rabbit: foe('Karate Bunny', 75, 114, 9, 185, '#b4b8c4', { reach: 146, lunge: 58 }),
  bulldog: foe('Bulldozer Dog', 120, 62, 13, 200, '#cfa46b', { heavy: true, brace: true, wind: 0.72 }),
  clown: foe('Giggles', 83, 90, 8, 170, '#f2c14e', { wind: 0.85, sway: true, hunts: true }),
  worker: foe('Tidy-Up Crew', 94, 82, 10, 176, '#5b86c9', { hunts: true }),
  patchy: foe('Patchwork Pup', 140, 70, 13, 205, '#a56bb0', { heavy: true }),
  penguin: foe('Snowball Pen', 65, 92, 7, 150, '#3d4a60', { throws: true, reach: 430, wind: 0.7 }),
  robot: foe('Tin Robot', 127, 60, 12, 196, '#7ac7c4', { heavy: true, tin: true, wind: 0.75 }),
  // Bosses: `moves` go round in order; `calls` are who turns up when they are down to that share of stuffing.
  kingrat: foe('King Ratty', 520, 84, 11, 238, '#8d6bb0', { boss: true, reach: 110, wind: 0.62, moves: ['bop', 'bop', 'leap'], calls: [[0.66, ['rat', 'rat']], [0.33, ['monkey']]] }),
  jester: foe('Jumbo Jester', 690, 80, 12, 246, '#b05bc0', { boss: true, reach: 120, wind: 0.66, moves: ['hoop', 'bop', 'leap'], calls: [[0.5, ['clown']]] }),
  bunny: foe('Boxer Bunny', 820, 108, 12, 240, '#c94f4f', { boss: true, reach: 150, lunge: 95, wind: 0.46, moves: ['bop', 'bop', 'bop', 'rest'], calls: [[0.6, ['rabbit']], [0.3, ['rabbit']]] }),
  lion: foe('Ringmaster Roary', 970, 82, 13, 248, '#e79b3b', { boss: true, reach: 130, wind: 0.7, moves: ['balls', 'bop', 'hoop'], calls: [[0.5, ['penguin', 'monkey']]] }),
  gizmo: foe('Gizmo', 1090, 70, 14, 262, '#c96a4a', { boss: true, tin: true, reach: 120, wind: 0.75, moves: ['charge', 'bop', 'hoop'], calls: [[0.5, ['robot']]] }),
  cotton: foe('Mr Cotton', 1220, 88, 12.5, 250, '#fff4e0', { boss: true, reach: 134, wind: 0.6, moves: ['bop', 'hoop', 'leap', 'balls'], calls: [[0.7, ['worker', 'worker']], [0.35, ['patchy', 'rabbit']]] }),
};

// ---- The six districts. `floor`: how far down each painting its ground starts ----
FO.districts = [
  { id: 'town', name: 'Toy Town', colour: '#ef7d57', sky: ['#ffc9a3', '#8fb7e8'], ground: '#b98d6a', floor: 0.68, boss: 'kingrat' },
  { id: 'nursery', name: 'The Big Playroom', colour: '#5aa9e6', sky: ['#fbe7c6', '#a9d8f0'], ground: '#7fa8c9', floor: 0.68, boss: 'jester' },
  { id: 'railway', name: 'Toot Toot Station', colour: '#57b26a', sky: ['#c9efff', '#8bd17c'], ground: '#d9c08e', floor: 0.68, boss: 'bunny' },
  { id: 'fair', name: 'Fluff Fair', colour: '#a86bd1', sky: ['#5b3c8f', '#f29ac0'], ground: '#a98cb8', floor: 0.68, boss: 'lion' },
  { id: 'factory', name: 'The Stuffing Factory', colour: '#2fa7a0', sky: ['#5fb7b0', '#e6d2a0'], ground: '#5f9a98', floor: 0.68, boss: 'gizmo' },
  { id: 'tower', name: 'Cotton Tower', colour: '#e0a52f', sky: ['#ffd98a', '#f6a6a0'], ground: '#d9cfc4', floor: 0.68, boss: 'cotton' },
];

// ---- The lost toys, in the order they are rescued ----
FO.pals = [
  ['duck', 'Quackers'], ['bunnylop', 'Pip'], ['yoyo', 'Whizz'], ['soldier', 'Drummer Tom'], ['kitten', 'Marmalade'], ['mouse', 'Squeak'],
  ['rockhorse', 'Rocky'], ['dolly', 'Daisy'], ['lamb', 'Woolly'], ['stacker', 'Ringo'], ['owl', 'Hoot'], ['elephant', 'Nelly'],
  ['train', 'Chuff'], ['conductor', 'Mr Badger'], ['kiwi', 'Kiri'], ['truck', 'Dusty'], ['hedgehog', 'Prickles'], ['puppy', 'Biscuit'],
  ['seal', 'Splash'], ['balloon', 'Poppet'], ['unicorn', 'Sparkle'], ['parrot', 'Captain Squawk'], ['octopus', 'Wiggles'], ['pony', 'Carousel'],
  ['tinbot', 'Bolt'], ['turtle', 'Tuck'], ['ladybug', 'Dot'], ['spinner', 'Twirl'], ['frog', 'Hopscotch'], ['pig', 'Truffle'],
  ['dragon', 'Ember'], ['penguinchick', 'Fuzzy'], ['star', 'Twinkle'], ['moon', 'Snooze'], ['snowman', 'Frosty'], ['button', 'Button'],
];

/**
 * The levels. groups: who is in each of the three stretches. goal: 'free' (open both boxes with a puppy inside), 'friend' (the lost toy
 * walks with you, keep it safe), 'machine' (bop the Fluff Machine to bits). also: what else is about ('blocks' fall, a 'train' runs
 * through, 'balls' roll by, 'steam' puffs, 'belt' carries you, 'wind' blows).
 */
const lv = (name, groups, goal, also = [], spools = 2) => ({ name, groups: groups.map((g) => g.split(' ')), goal, also, spools });
FO.levels = [
  // Toy Town
  lv('Somebody Took Quackers', ['rat', 'rat rat', 'rat rat']),
  lv('Awning Alley', ['rat rat', 'monkey', 'rat monkey']),
  lv('The Button Shop', ['rat monkey', 'rat rat', 'rabbit rat'], 'free'),
  lv('Market Day', ['monkey monkey', 'rabbit rat', 'bulldog']),
  lv('Walk Home With Marmalade', ['rat rat monkey', 'rabbit monkey', 'bulldog rat'], 'friend'),
  lv('King Ratty', ['rat monkey', 'rabbit rat', 'kingrat'], 'boss'),
  // The Big Playroom
  lv('Under the Bookshelf', ['clown', 'clown rat', 'clown monkey'], undefined, ['blocks']),
  lv('Doll’s House Dash', ['rabbit rat', 'clown clown', 'rabbit clown rat'], 'free'),
  lv('Falling Blocks', ['monkey rat rat', 'clown rabbit', 'bulldog monkey'], undefined, ['blocks']),
  lv('Follow Ringo', ['clown rat', 'patchy', 'clown rabbit rat'], 'friend'),
  lv('Patchwork Pups', ['patchy rat', 'clown monkey rat', 'patchy rabbit'], undefined, ['blocks']),
  lv('Jumbo Jester', ['clown clown', 'patchy monkey', 'jester'], 'boss'),
  // Toot Toot Station
  lv('Mind the Train', ['worker', 'worker rat', 'worker monkey'], undefined, ['train']),
  lv('Lost Luggage', ['worker rabbit', 'bulldog rat', 'worker worker monkey'], 'free', ['train']),
  lv('Kiri’s Great Trek', ['rabbit monkey', 'worker worker', 'bulldog rabbit rat'], 'friend'),
  lv('Express Trouble', ['worker monkey rat', 'rabbit rabbit', 'bulldog worker monkey'], undefined, ['train']),
  lv('The Goods Yard', ['bulldog rat rat', 'worker patchy', 'rabbit worker worker'], 'machine', ['train']),
  lv('Boxer Bunny', ['worker rabbit', 'bulldog monkey rat', 'bunny'], 'boss'),
  // Fluff Fair
  lv('Roll Up, Roll Up', ['penguin', 'penguin monkey', 'clown penguin rat'], undefined, ['balls']),
  lv('Balloon Rescue', ['clown clown rat', 'penguin rabbit', 'patchy penguin'], 'free', ['balls']),
  lv('Sparkle’s Parade', ['monkey monkey', 'penguin clown', 'rabbit rabbit penguin'], 'friend'),
  lv('Hook a Duck', ['penguin penguin', 'bulldog clown', 'penguin patchy monkey'], undefined, ['balls']),
  lv('Behind the Big Tent', ['clown rabbit rat', 'penguin penguin rabbit', 'bulldog patchy'], undefined, ['balls', 'blocks']),
  lv('Ringmaster Roary', ['penguin monkey', 'clown patchy rat', 'lion'], 'boss'),
  // The Stuffing Factory
  lv('Tin Robots', ['robot', 'worker worker', 'robot worker'], undefined, ['steam']),
  lv('The Moving Floor', ['worker rat rat', 'robot penguin', 'worker worker monkey'], 'free', ['belt', 'steam']),
  lv('Dot’s Way Out', ['robot rat', 'worker rabbit', 'patchy worker'], 'friend', ['steam']),
  lv('Stop That Machine', ['robot worker', 'penguin worker worker', 'robot patchy'], 'machine', ['belt']),
  lv('Double Shift', ['worker worker rabbit', 'robot robot', 'patchy penguin worker'], 'machine', ['steam', 'belt']),
  lv('Gizmo', ['robot worker', 'patchy penguin rat', 'gizmo'], 'boss', ['steam']),
  // Cotton Tower
  lv('Hold On to Your Ears', ['rabbit monkey', 'robot clown', 'bulldog worker rat'], undefined, ['wind']),
  lv('The Spool Garden', ['penguin penguin rat', 'patchy rabbit', 'robot monkey monkey'], 'free', ['wind']),
  lv('Twinkle, Twinkle', ['clown rabbit monkey', 'robot penguin', 'patchy bulldog'], 'friend', ['wind']),
  lv('Cotton’s Best Machine', ['worker worker penguin', 'robot rabbit', 'bulldog patchy rat'], 'machine', ['steam', 'wind']),
  lv('The Last Staircase', ['rabbit rabbit monkey', 'robot robot rat', 'patchy bulldog penguin'], undefined, ['blocks', 'wind']),
  lv('Mr Cotton', ['worker robot', 'patchy rabbit monkey', 'cotton'], 'boss'),
].map((l, i) => ({ ...l, n: i + 1, district: Math.floor(i / 6), pal: FO.pals[i] }));

/**
 * Who comes to help in each stretch once the first lot have cheered up: the level's own toys again in a new order, one more lot
 * in the early levels, two later on. Boss stretches have none (a boss calls its own).
 */
FO.helpers = (level, stretch) => {
  if (level.goal === 'boss' && stretch === 2) return [];
  const all = level.groups.flat().filter((t) => !FO.foes[t].boss), size = level.n === 1 ? 1 : level.n < 9 ? 2 : 3;
  const lots = level.n < 5 ? 1 : level.n < 20 ? 2 : 3;
  return Array.from({ length: lots }, (_, k) => {
    const lot = [];
    for (let i = 0; lot.length < size && i < 20; i++) { const t = all[(level.n + stretch * 3 + k * 2 + i) % all.length]; if (!(FO.foes[t].heavy && lot.some((o) => FO.foes[o].heavy))) lot.push(t); }
    return lot;
  });
};

/** What stands about in each level: five things to bop open, set out the same way every time. One hides the golden button. */
FO.things = (level) => {
  const kinds = ['crate', 'chair', 'drum', 'stall', 'blocks'];
  const n = level.n;
  const at = [470, 760, 1130, 1420, 1830];
  return at.map((x, i) => ({ type: kinds[(n * 3 + i * 2) % kinds.length], x: x + ((n * 37 + i * 53) % 90) - 45, y: 540 + ((n * 29 + i * 41) % 90) }));
};
FO.goldAt = (level) => (level.n * 7 + 2) % 5;

/** Levels get a little tougher: a toy's stuffing and bop, times these. */
FO.tough = (n) => 1 + (n - 1) * 0.034;
FO.strong = (n) => (n < 4 ? 1.1 : 1.45) + (n - 1) * 0.045;

// ---- Stitches' workshop ----
FO.upgrades = {
  paws: { name: 'Bouncy paws', icon: '🥊', costs: [40, 90, 160, 240, 340], each: 'Bops are 10% stronger' },
  stuffing: { name: 'More stuffing', icon: '🧸', costs: [40, 90, 160, 240, 340], each: '+12 stuffing' },
  thread: { name: 'Thread pocket', icon: '🧵', costs: [60, 150, 280], each: 'Start with 1 more spool' },
  boots: { name: 'Springy feet', icon: '👟', costs: [60, 150, 280], each: 'Move 5% faster' },
  spin: { name: 'Fluff Spin', icon: '🌀', costs: [60, 150, 280], each: 'Spin fills 20% faster' },
  lucky: { name: 'Lucky pockets', icon: '🍀', costs: [80, 180, 320], each: '15% more buttons' },
};

// ---- The story, told when a district opens and when its boss cheers up. [who, words] ----
FO.story = {
  1: [['cotton', 'Old toys are untidy! From now on Plushmore will only have NEW toys. Crew, box them all up!'], ['bear', 'My little brother Button is in one of those boxes. Nobody boxes up my friends.'], ['bear', 'Those toys are only grumpy because of the red buttons he pinned on them. Pop the button, cheer them up!']],
  7: [['jester', 'Hee hee! Come and play in the Big Playroom. Mind your head!'], ['bear', 'Watch for shadows on the floor. Something is about to fall.']],
  13: [['pal-conductor', 'They are sending boxes away by train! Please hurry, Bear.'], ['bear', 'When the bell rings, get off the track.']],
  19: [['lion', 'Roll up, roll up! See the amazing bear who could not save his friends!'], ['bear', 'Roll those balls my way. I will bop them right back.']],
  25: [['gizmo', 'BZZT. OLD TOYS IN. NEW STUFFING OUT. BZZT.'], ['bear', 'Tin is hard. A good kick or a throw will rattle it.']],
  31: [['cotton', 'You again! My tower is spotless, and there is no room in it for a scruffy bear.'], ['bear', 'Then open the last boxes, Mr Cotton, and I will wipe my feet on the way out.']],
};
FO.after = {
  6: [['kingrat', 'Oh! My head feels lighter. Was I being mean? I am so sorry, Bear.'], ['bear', 'It was only the button. Which way did the boxes go?'], ['kingrat', 'To the Big Playroom. Take care up there!']],
  12: [['jester', 'I do like a joke, but boxing up toys is not funny at all.'], ['jester', 'The boxes left for Toot Toot Station this morning.']],
  18: [['bunny', 'Best match I have ever had. You fight fair, Bear.'], ['bunny', 'Try the Fluff Fair. I saw a stripy tent full of boxes.']],
  24: [['lion', 'Ladies and gentletoys, I was WRONG! A big hand for Bear!'], ['lion', 'The rest are at the Stuffing Factory. Go, go!']],
  30: [['gizmo', 'BZZT. GRUMPY BUTTON GONE. GIZMO LIKES FRIENDS.'], ['gizmo', 'BUTTON IS AT THE TOP OF COTTON TOWER.']],
  36: [['cotton', 'I pinned a grumpy button on myself, years ago, when nobody wanted to play with me.'], ['bear', 'Then come and play with us.'], ['pal-button', 'You came! I knew you would. Can we go home now?'], ['bear', 'All of us, Button. Every single toy.']],
};
if (typeof module !== 'undefined') module.exports = FO;
