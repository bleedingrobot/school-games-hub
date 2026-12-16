/**
 * Smash Quest's names and words (docs/BONKERS-PLAN.md): the classes, zones, monsters, trainers, gear and quests. Kept
 * apart from the numbers (config.ts) so the words can change without touching the pace. Emoji are drawn stand-ins until
 * the bouncy-cartoon paintings (stage B.6).
 */

export const CLASSES = ['knight', 'dazzler', 'granny', 'ninja'] as const;
export type HeroClass = (typeof CLASSES)[number];

export const LOOKS = ['boy', 'girl', 'animal'] as const;
export type Look = (typeof LOOKS)[number];

export interface ClassInfo {
  id: HeroClass;
  name: string;
  /** A girl, boy and animal version of the class's name where it says who they are. */
  names: Record<Look, string>;
  animal: string;
  emoji: Record<Look, string>;
  colour: string;
  blurb: string;
  move: { name: string; does: string };
}

export const CLASS_INFO: Record<HeroClass, ClassInfo> = {
  knight: {
    id: 'knight', name: 'Kitchen Knight', names: { boy: 'Kitchen Knight', girl: 'Kitchen Knight', animal: 'Kitchen Knight Badger' },
    animal: 'badger', emoji: { boy: '🧑‍🍳', girl: '👩‍🍳', animal: '🦡' }, colour: '#e8833a',
    blurb: 'A saucepan helmet, a flowery apron and a very big rolling pin.',
    move: { name: 'Mighty Whack', does: 'Your next right answer hits three times as hard.' },
  },
  dazzler: {
    id: 'dazzler', name: 'Disco Dazzler', names: { boy: 'Disco Dazzler', girl: 'Disco Dazzler', animal: 'Disco Dazzler Flamingo' },
    animal: 'flamingo', emoji: { boy: '🕺', girl: '💃', animal: '🦩' }, colour: '#c04fd8',
    blurb: 'Sparkly cape, giant sunglasses and the dance moves of a legend.',
    move: { name: 'Dazzle Dance', does: 'The monster is so dazzled it can’t smash you this question, and a right answer hits harder.' },
  },
  granny: {
    id: 'granny', name: 'Pirate Granny', names: { boy: 'Pirate Grandad', girl: 'Pirate Granny', animal: 'Pirate Parrot' },
    animal: 'parrot', emoji: { boy: '👴', girl: '👵', animal: '🦜' }, colour: '#2f8fbf',
    blurb: 'An eye patch, two knitting needles and absolutely no fear.',
    move: { name: 'Wool Whirlwind', does: 'The monster is tied up in wool and can’t smash you for 2 questions.' },
  },
  ninja: {
    id: 'ninja', name: 'Bin Ninja', names: { boy: 'Bin Ninja', girl: 'Bin Ninja', animal: 'Bin Ninja Raccoon' },
    animal: 'raccoon', emoji: { boy: '🥷', girl: '🥷', animal: '🦝' }, colour: '#4a5a6a',
    blurb: 'A bin-lid shield, sneaky socks and a pocket full of banana peels.',
    move: { name: 'Banana Peel', does: 'The monster slips: a right answer hits twice as hard and you pinch 2 stickers.' },
  },
};

export const heroName = (cls: HeroClass, look: Look) => CLASS_INFO[cls].names[look];

export interface MonsterInfo {
  id: string;
  name: string;
  emoji: string;
  colour: string;
  /** What it says when it pops up. */
  line: string;
  /** What it says when it's bonked. */
  ouch: string;
}

export interface ZoneInfo {
  id: string;
  name: string;
  /** The hero level that opens this zone. */
  opens: number;
  sky: [string, string];
  ground: string;
  monsters: [MonsterInfo, MonsterInfo, MonsterInfo];
  big: MonsterInfo;
}

const m = (id: string, name: string, emoji: string, colour: string, line: string, ouch: string): MonsterInfo => ({ id, name, emoji, colour, line, ouch });

export const ZONES: ZoneInfo[] = [
  {
    id: 'laundry', name: 'Laundry Swamp', opens: 1, sky: ['#bfe8ff', '#e8f7ff'], ground: '#8fcf8a',
    monsters: [
      m('sock-goblin', 'Sock Goblin', '🧦', '#3fb0e8', 'It smells like a PE bag. It is proud of this.', 'My toes! My lovely holey toes!'),
      m('lint-monster', 'Lint Monster', '🌫️', '#a9a9c8', 'A fluffy grey blob. It has eaten 400 odd socks.', 'Fluff! Everywhere! Fluff!'),
      m('angry-pegs', 'Angry Pegs', '📎', '#f2c14e', 'Three clothes pegs who want to pinch your nose.', 'We’ll be back… on the line.'),
    ],
    big: m('odd-sock-king', 'The Odd Sock King', '👑', '#7a5cd6', 'He has one sock of every kind. He wants yours.', 'My kingdom… for a matching pair!'),
  },
  {
    // C4 (docs/plans/bonkers-content/PLAN.md, 17 Dec 2026 NZ): four new zones, one opening at every level.
    id: 'playground', name: 'Playground of Peril', opens: 2, sky: ['#bde4ff', '#effaff'], ground: '#e8c27a',
    monsters: [
      m('seesaw-serpent', 'Seesaw Serpent', '🎢', '#5ac85a', 'Up it goes. Down it goes. It never stops going.', 'I feel… a bit… seasick…'),
      m('swing-gremlin', 'Swing Gremlin', '😈', '#e8703a', 'It swings higher than anyone is allowed to.', 'Wheeee… oof. Off I fall.'),
      m('sandpit-shark', 'Sandpit Shark', '🦈', '#8a9aaa', 'Dun-dun. Dun-dun. It swims through the sandpit.', 'Sand in my gills! Bleurgh!'),
    ],
    big: m('lost-hat-hydra', 'The Lost Hat Hydra', '🧢', '#3f7fe8', 'Five heads. Every one wearing somebody’s lost sunhat.', 'Fine! Take your hats back!'),
  },
  {
    id: 'custard', name: 'Custard Caves', opens: 3, sky: ['#ffe8a8', '#fff5d6'], ground: '#f2cf5a',
    monsters: [
      m('jelly-knight', 'Jelly Knight', '🍮', '#e8506a', 'It wobbles bravely. It wobbles a lot.', 'Wobble… wobble… flop.'),
      m('grumpy-teapot', 'Grumpy Teapot', '🫖', '#d9895a', 'It is short and stout and VERY cross.', 'Tip me over and pour me out!'),
      m('sprinkle-bat', 'Sprinkle Bat', '🦇', '#ff7ac8', 'It flaps about dropping hundreds and thousands.', 'Eeek! My sprinkles!'),
    ],
    big: m('custard-blob', 'Big Custard Blob', '🟡', '#f0b429', 'It is warm. It is lumpy. It is coming for you.', 'Glorp. Glorp. Glorp.'),
  },
  {
    id: 'bouncy', name: 'Bouncy Castle Ruins', opens: 4, sky: ['#c9d8ff', '#eef2ff'], ground: '#ff9fb0',
    monsters: [
      m('balloon-ogre', 'Balloon Ogre', '🎈', '#e84a4a', 'A huge ogre made of party balloons. It squeaks when it walks.', 'POP! Oh no, that was my arm.'),
      m('trampoline-troll', 'Trampoline Troll', '🤸', '#5ac85a', 'It boings at you from every direction.', 'Boing… boing… bonk.'),
      m('party-popper-imp', 'Party Popper Imp', '🎉', '#f28c28', 'It goes off at the worst possible moment.', 'Pff. Streamers everywhere.'),
    ],
    big: m('bouncy-dragon', 'The Bouncy Dragon', '🐉', '#3fbf8f', 'An inflatable dragon. Its roar is mostly wheezing.', 'Pssssssssssssss…'),
  },
  {
    id: 'beach', name: 'Bach Beach Bother', opens: 5, sky: ['#a8e4ff', '#e8f8ff'], ground: '#f2dca0',
    monsters: [
      m('jandal-crab', 'Jandal Crab', '🦀', '#e85a3a', 'It wears four jandals and slaps them all at once.', 'Flip-flop… flip… flop.'),
      m('chip-seagull', 'Chip-Stealing Seagull', '🐦', '#c8c8d8', 'MINE? MINE? MINE? It wants your hot chips.', 'Mine… not mine… sorry.'),
      m('sunblock-slime', 'Sunblock Slime', '🧴', '#ffffff', 'A big white blob. Slip, slop, SLIME.', 'You forgot to rub me in!'),
    ],
    big: m('captain-sandcastle', 'Captain Sandcastle', '🏰', '#e8b45a', 'A sandcastle with a moat, a flag and a very bad temper.', 'The tide! The tide is coming in!'),
  },
  {
    id: 'supermarket', name: 'Supermarket of Doom', opens: 6, sky: ['#d6f5e3', '#f2fff7'], ground: '#c9c9c9',
    monsters: [
      m('trolley-beast', 'Trolley Beast', '🛒', '#8a9aaa', 'It has one wobbly wheel and a bad attitude.', 'Clatter! Clang! Squeak!'),
      m('shouty-banana', 'Shouty Banana', '🍌', '#f5d63c', 'IT ONLY KNOWS HOW TO SHOUT.', 'I’M… OKAY… THANKS.'),
      m('frozen-pea-swarm', 'Frozen Pea Swarm', '🫛', '#6ccf5c', 'Two hundred angry frozen peas, all at once.', 'We’re melting! Mushy!'),
    ],
    big: m('manager-of-mayhem', 'The Manager of Mayhem', '🧾', '#b84ad8', 'Clean-up on aisle you!', 'Store… closing… early…'),
  },
  {
    id: 'toiletroll', name: 'Toilet Roll Towers', opens: 7, sky: ['#e6dcff', '#f7f3ff'], ground: '#f2f2f2',
    monsters: [
      m('roll-mummy', 'Roll Mummy', '🧻', '#e8e0d0', 'It is wrapped in two-ply. It is very soft and very angry.', 'Unravelling… unravelling…'),
      m('bubble-bath-beast', 'Bubble Bath Beast', '🫧', '#8fd8ff', 'A giant blob of bubbles that smells of strawberries.', 'Pop… pop… pop… pop.'),
      m('rubber-duck-gang', 'Rubber Duck Gang', '🦆', '#ffd23c', 'Six squeaky ducks in tiny sunglasses.', 'SQUEAK! (that means sorry)'),
    ],
    big: m('plunger-pirate', 'The Plunger Pirate', '🪠', '#c43c3c', 'Arr! It sticks its plunger on everything.', 'Shloop! Unstuck!'),
  },
  {
    id: 'shed', name: 'Garden Shed of Secrets', opens: 8, sky: ['#cfe8c0', '#f0fae8'], ground: '#7aa85a',
    monsters: [
      m('lawnmower-lion', 'Lawnmower Lion', '🦁', '#e8a83a', 'Its mane is freshly mowed. It roars like an engine.', 'Splutter… cough… out of petrol.'),
      m('gnome-gang', 'Garden Gnome Gang', '🍄', '#e84a4a', 'Five gnomes with fishing rods. None of them have caught a fish.', 'We’re just… garden ornaments now.'),
      m('hose-snake', 'Hose Snake', '🐍', '#3fb04a', 'It squirts cold water at the worst moment.', 'Pssssht… all out of water.'),
    ],
    big: m('compost-king', 'The Compost Heap King', '🥬', '#6a5a3a', 'A crown of banana skins. A cape of old lettuce. A smell of… worms.', 'I shall return… as lovely soil.'),
  },
  {
    id: 'volcano', name: 'Volcano of Slight Annoyance', opens: 9, sky: ['#ffc9a8', '#ffe8da'], ground: '#c8643c',
    monsters: [
      m('toaster-dragon', 'Toaster Dragon', '🍞', '#e8a040', 'It breathes toast. Slightly burnt toast.', 'Ding! I’m done.'),
      m('lava-lamp', 'Lava Lamp', '🪔', '#ff5a8a', 'Groovy, gloopy and grumpy.', 'Bloop… bloop… switched off.'),
      m('hot-sauce-hydra', 'Hot Sauce Hydra', '🌶️', '#e83a2a', 'Three heads, all spicy, none polite.', 'Water! WATER!'),
    ],
    big: m('mild-dragon', 'The Dragon of Mild Inconvenience', '🐲', '#d84a3a', 'It’s not evil. It just keeps parking in your spot.', 'Fine. FINE. I’ll move.'),
  },
  {
    id: 'fridge', name: 'Fridge Frontier', opens: 10, sky: ['#d8f2ff', '#f5fcff'], ground: '#cfe6f2',
    monsters: [
      m('fish-finger-yeti', 'Fish Finger Yeti', '🐟', '#f2a83a', 'A huge furry beast made of frozen fish fingers.', 'Crunchy on the outside…'),
      m('brain-freeze', 'Brain-Freeze Ice Cream', '🍦', '#ffb0d8', 'One lick and your head goes OWWW.', 'I’m… melting… drip.'),
      m('leftover-lasagne', 'Leftover Lasagne', '🍝', '#e8703a', 'It’s been at the back of the fridge since last term.', 'Throw me out! I deserve it.'),
    ],
    big: m('frost-fridge-giant', 'The Frost Fridge Giant', '🧊', '#7ac8f2', 'Shut the door! You’re letting all the cold out!', 'Defrosting… defrosting… drip.'),
  },
];

export const zoneById = (id: string) => ZONES.find((z) => z.id === id);
export const openZones = (level: number) => ZONES.filter((z) => z.opens <= level);

export interface TrainerInfo {
  /** The level you reach by beating them. */
  to: number;
  name: string;
  emoji: string;
  colour: string;
  line: string;
  beaten: string;
}

export const TRAINERS: TrainerInfo[] = [
  { to: 2, name: 'Coach Crumpet', emoji: '🥯', colour: '#d9a35a', line: 'Twenty laps of the duck pond! Or one fight with me.', beaten: 'Well buttered! You’re level 2!' },
  { to: 3, name: 'Sir Reginald the Very Tall Snail', emoji: '🐌', colour: '#7ac870', line: 'I shall defeat you… eventually. I am quite slow.', beaten: 'Most impressive. I’ll tell my shell.' },
  { to: 4, name: 'Madame Moustache', emoji: '🥸', colour: '#8a5a3a', line: 'My moustache has won forty duels!', beaten: 'Mon dieu! My moustache is shaking!' },
  { to: 5, name: 'Captain Custard', emoji: '🦸', colour: '#f2c14e', line: 'Nobody gets past Captain Custard!', beaten: 'Somebody got past Captain Custard.' },
  { to: 6, name: 'Professor Pickle', emoji: '🥒', colour: '#5aa83c', line: 'I have done the sums. You cannot win.', beaten: 'I must have carried the one wrong.' },
  { to: 7, name: 'The Great Gazebo', emoji: '⛺', colour: '#e85a8a', line: 'I am a garden tent. Fear my flapping!', beaten: 'Folded flat. Well done.' },
  { to: 8, name: 'Lady Lasagne', emoji: '🍝', colour: '#e8703a', line: 'Layer upon layer of pure power!', beaten: 'Delicious work, hero.' },
  { to: 9, name: 'Baron Von Bubblewrap', emoji: '🫧', colour: '#9ad8ff', line: 'Pop me if you can!', beaten: 'Pop… pop… pop… I’m out.' },
  { to: 10, name: 'King Kevin the Enormous Toddler', emoji: '👶', colour: '#ffb0c8', line: 'NO NAP! FIGHT!', beaten: 'Okay. Nap now. You’re level 10!' },
];

export const trainerFor = (level: number) => TRAINERS.find((t) => t.to === level + 1);

/** Gear: four slots, each with a ladder of ever sillier pieces. Power is what it adds to every right hit. */
export const SLOTS = ['weapon', 'shoes', 'cape', 'shield'] as const;
export type Slot = (typeof SLOTS)[number];

export interface GearInfo {
  id: string;
  slot: Slot;
  tier: number;
  name: string;
  emoji: string;
  power: number;
}

const GEAR_NAMES: Record<Slot, Array<[string, string]>> = {
  weapon: [['Wooden Spoon', '🥄'], ['Rolling Pin of Doom', '🪵'], ['Spaghetti Whip', '🍝'], ['Baguette Sword', '🥖'], ['Rubber Chicken of Justice', '🐔'], ['Fish Slapper', '🐟'], ['Pool Noodle of Power', '🌀']],
  shoes: [['Fluffy Slippers', '🥿'], ['Clown Shoes of Stomping', '🤡'], ['High Heels of Distraction', '👠'], ['Jet-Powered Slippers', '🚀'], ['Roller Skates of Speed', '🛼'], ['Moon Boots', '🌙'], ['Golden Gumboots', '🥾']],
  cape: [['Tea Towel', '🧣'], ['Bath Towel of Bravery', '🛁'], ['Shower Curtain Cape', '🚿'], ['Picnic Blanket', '🧺'], ['Bubble Wrap Cape', '🫧'], ['Sparkly Curtain Cape', '✨'], ['Superhero Duvet', '🛏️']],
  shield: [['Bin Lid', '🗑️'], ['Pizza Box Shield', '🍕'], ['Saucepan Shield', '🍳'], ['Giant Biscuit', '🍪'], ['Trampoline Shield', '🥏'], ['Umbrella of Fury', '☂️'], ['Disco Ball Shield', '🪩']],
};

const GEAR_POWER: Record<Slot, number> = { weapon: 2, shoes: 1, cape: 1, shield: 1 };

export const GEAR: GearInfo[] = SLOTS.flatMap((slot) =>
  GEAR_NAMES[slot].map(([name, emoji], tier) => ({ id: `${slot}-${tier}`, slot, tier, name, emoji, power: tier * GEAR_POWER[slot] })),
);

export const gearById = (id: string) => GEAR.find((g) => g.id === id);

/**
 * What each piece of gear says it does (James, 28 Nov 2026: "need to feel like upgrades, even if it's just make
 * pretend"). Flavour only: the one real number is `power`, which the hero's smash power already counts.
 */
const GEAR_STATS: Record<Slot, Array<[string, string, number]>> = {
  weapon: [['💥', 'Smash', 3], ['🎯', 'Crit', 2]],
  shoes: [['🌀', 'Dodge', 5], ['💨', 'Speed', 2]],
  cape: [['✨', 'Swoosh', 4], ['🍀', 'Luck', 2]],
  shield: [['🛡️', 'Block', 5], ['💪', 'Toughness', 3]],
};
export interface GearStat { icon: string; label: string; value: number }
export const gearStats = (g: GearInfo): GearStat[] =>
  GEAR_STATS[g.slot].map(([icon, label, step]) => ({ icon, label, value: 1 + g.tier * step }));
export const TOP_TIER = GEAR_NAMES.weapon.length - 1;

/** Silly titles that come with each level. */
export const LEVEL_TITLES = ['', 'Brand New Hero', 'Puddle Splasher', 'Sock Botherer', 'Jelly Wobbler', 'Custard Champion', 'Trolley Tamer', 'Duck Defeater', 'Toast Master', 'Legend-ish', 'Smash Legend'];

/** The innkeeper. */
export const INNKEEPER = { name: 'Granny Jetpack', emoji: '👵🏼' };

/**
 * The sticker shop (stage B.2; James's brainstorm: hats and pets). Stickers come from fights won (1 each, 2 more with the
 * Banana Peel) and full chests, so about 5 a day: the first hat on day 1, a golden crown after a few weeks. Bought for
 * keeps (through New Season too); one hat and one pet worn at a time. Looks only: nothing here changes a fight.
 */
export type ShopKind = 'hat' | 'pet' | 'dance';
export interface ShopItem {
  id: string;
  kind: ShopKind;
  name: string;
  emoji: string;
  price: number;
}

export const SHOP: ShopItem[] = [
  { id: 'hat-paper-crown', kind: 'hat', name: 'Paper Crown', emoji: '👑', price: 5 },
  { id: 'hat-party', kind: 'hat', name: 'Party Hat', emoji: '🥳', price: 10 },
  { id: 'hat-propeller', kind: 'hat', name: 'Propeller Cap', emoji: '🧢', price: 12 },
  { id: 'hat-chef', kind: 'hat', name: 'Chef’s Hat', emoji: '👨‍🍳', price: 15 },
  { id: 'hat-viking', kind: 'hat', name: 'Viking Helmet', emoji: '⛑️', price: 20 },
  { id: 'hat-wizard', kind: 'hat', name: 'Wizard Hat', emoji: '🧙', price: 25 },
  { id: 'hat-top-hat', kind: 'hat', name: 'Fancy Top Hat', emoji: '🎩', price: 30 },
  { id: 'hat-unicorn', kind: 'hat', name: 'Unicorn Horn', emoji: '🦄', price: 40 },
  { id: 'hat-golden-crown', kind: 'hat', name: 'Golden Crown', emoji: '👑', price: 60 },
  { id: 'pet-pet-rock', kind: 'pet', name: 'Pet Rock', emoji: '🪨', price: 8 },
  { id: 'pet-rubber-duck', kind: 'pet', name: 'Rubber Duck', emoji: '🦆', price: 15 },
  { id: 'pet-hamster', kind: 'pet', name: 'Hamster Ball', emoji: '🐹', price: 20 },
  { id: 'pet-flying-toast', kind: 'pet', name: 'Flying Toast', emoji: '🍞', price: 25 },
  { id: 'pet-jelly-slime', kind: 'pet', name: 'Jelly Slime', emoji: '🟢', price: 35 },
  { id: 'pet-baby-dragon', kind: 'pet', name: 'Baby Dragon', emoji: '🐉', price: 50 },
  // C5 (docs/plans/bonkers-content/PLAN.md, 17 Dec 2026 NZ): round 2, and victory dances played after every win.
  { id: 'hat-traffic-cone', kind: 'hat', name: 'Traffic Cone', emoji: '🚧', price: 18 },
  { id: 'hat-teapot', kind: 'hat', name: 'Teapot Helmet', emoji: '🫖', price: 22 },
  { id: 'hat-pineapple', kind: 'hat', name: 'Pineapple Hat', emoji: '🍍', price: 28 },
  { id: 'hat-pirate', kind: 'hat', name: 'Pirate Hat', emoji: '🏴‍☠️', price: 35 },
  { id: 'hat-astronaut', kind: 'hat', name: 'Space Helmet', emoji: '🧑‍🚀', price: 45 },
  { id: 'hat-cake', kind: 'hat', name: 'Birthday Cake Hat', emoji: '🎂', price: 55 },
  { id: 'pet-snail', kind: 'pet', name: 'Racing Snail', emoji: '🐌', price: 12 },
  { id: 'pet-penguin', kind: 'pet', name: 'Tiny Penguin', emoji: '🐧', price: 30 },
  { id: 'pet-kiwi', kind: 'pet', name: 'Kiwi in a Scarf', emoji: '🥝', price: 40 },
  { id: 'pet-robot', kind: 'pet', name: 'Toaster Robot', emoji: '🤖', price: 60 },
  { id: 'dance-chicken', kind: 'dance', name: 'Chicken Dance', emoji: '🐔', price: 15 },
  { id: 'dance-worm', kind: 'dance', name: 'The Worm', emoji: '🪱', price: 20 },
  { id: 'dance-spin', kind: 'dance', name: 'Tornado Spin', emoji: '🌪️', price: 25 },
  { id: 'dance-bow', kind: 'dance', name: 'Very Fancy Bow', emoji: '🙇', price: 30 },
];

/**
 * Gear sets (C5): all four slots at the same tier or better makes a set, with a name and a glow on the hero. Index =
 * the lowest tier worn.
 */
export const GEAR_SETS = ['', 'Wobbly Set', 'Silly Set', 'Breakfast Set', 'Bouncy Set', 'Fancy Set', 'Golden Set'] as const;
export const gearSetName = (gear: Record<Slot, number>): string | null => GEAR_SETS[Math.min(...SLOTS.map((s) => gear[s]))] || null;

/**
 * Legend ranks past level 10 (C6): the XP bar keeps filling, LEGEND_STARS a rank. After Rainbow it counts up
 * (Rainbow Legend ×2…). Each rank's cape glows its colour.
 */
export const LEGEND_RANKS = [
  { name: 'Bronze Legend', colour: '#cd7f32' },
  { name: 'Silver Legend', colour: '#c0c8d8' },
  { name: 'Gold Legend', colour: '#ffcc33' },
  { name: 'Diamond Legend', colour: '#7ae8ff' },
  { name: 'Rainbow Legend', colour: '#ff5ac8' },
] as const;
export function legendRank(ranks: number): { name: string; colour: string } | null {
  if (ranks <= 0) return null;
  const top = LEGEND_RANKS.length;
  const r = LEGEND_RANKS[Math.min(ranks, top) - 1];
  return ranks > top ? { ...r, name: `${r.name} ×${ranks - top + 1}` } : r;
}

export const shopItem = (id: unknown): ShopItem | undefined => (typeof id === 'string' ? SHOP.find((x) => x.id === id) : undefined);

/** Every monster the Monster Book has a page for, zone by zone (the big one last). */
export const BOOK_MONSTERS: MonsterInfo[] = ZONES.flatMap((z) => [...z.monsters, z.big]);

/** Monster quirks (C3, docs/plans/bonkers-content/PLAN.md): they change the fight, never the maths. */
export const QUIRKS: Record<'sleepy' | 'showoff' | 'armoured' | 'thief', { name: string; emoji: string; does: string }> = {
  sleepy: { name: 'Sleepy', emoji: '😴', does: 'Too sleepy to swing at you before your first question.' },
  showoff: { name: 'Show-off', emoji: '💃', does: 'Busy dancing: your first right answer smashes it flat.' },
  armoured: { name: 'Armoured', emoji: '🛡️', does: 'Your first big smash knocks its armour off. Then smash it again!' },
  thief: { name: 'Sticker Thief', emoji: '🦹', does: 'Smash it for 2 extra stickers. If it wins, it pinches your sticker!' },
};

/** Wandering events (C3): one surprise between two fights on about half of adventures. */
export const WANDERS: Record<'duckling' | 'picnic' | 'chest', { title: string; emoji: string; line: string; gift: string }> = {
  duckling: { title: 'A lost duckling!', emoji: '🐥', line: 'A tiny duckling is lost. You walk it home to its mum. Quack quack, thank you!', gift: '+2 stars' },
  picnic: { title: 'Granny’s picnic!', emoji: '🧺', line: 'Granny Jetpack zooms past and drops a picnic. Scones! Jam! Extra hearts!', gift: '+2 hearts next fight' },
  chest: { title: 'A mystery chest!', emoji: '🎁', line: 'A little chest is sitting by the path. It burps, then spits out stickers.', gift: '+2 stickers' },
};
