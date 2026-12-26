/** Word Battle's heroes, monsters and powers. All plain data; engine.ts plays them. */

/** When a power counts. Every part given must be true. */
export interface When {
  minLength?: number;
  maxLength?: number;
  /** The word has at least one of these letters. */
  has?: string;
  /** Every nth word of the fight. */
  every?: number;
  /** The hero's health is under this part of full. */
  below?: number;
  /** The word uses the letter team. */
  team?: true;
  /** The first word of the fight. */
  first?: true;
}
export interface Effect {
  when?: When;
  /** Added to the hit. */
  flat?: number;
  /** Added to the times number (0.5 is half as much again). */
  mult?: number;
  /** Added for each of `letters` in the word. */
  each?: { letters: string; n: number };
  heal?: number;
  shield?: number;
  poison?: number;
}
export interface Kit {
  /** On every word that the effect's `when` allows. */
  onWord?: Effect[];
  /** Taken off every hit. */
  block?: number;
  /** Hits back when hit. */
  thorns?: number;
  /** At the start of each fight. */
  startShield?: number;
  startPoison?: number;
  /** After each fight. */
  restHeal?: number;
  /** After each word, before the monster moves. */
  turnHeal?: number;
  turnHit?: number;
  maxHp?: number;
  shuffles?: number;
  hints?: number;
}

export interface Hero extends Kit {
  id: string;
  name: string;
  line: string;
  colour: string;
}
export const HEROES: Hero[] = [
  { id: 'blaze', name: 'Blaze', line: 'Every word hits 5 harder.', colour: '#f97316', onWord: [{ flat: 5 }] },
  { id: 'shelly', name: 'Shelly', line: 'Starts every fight with a shield of 14.', colour: '#0ea5a4', startShield: 14 },
  { id: 'sprout', name: 'Sprout', line: 'Words with 5 or more letters heal 5.', colour: '#4d9f0c', onWord: [{ when: { minLength: 5 }, heal: 5 }] },
  { id: 'volt', name: 'Volt', line: 'Every third word hits twice as hard.', colour: '#a855f7', onWord: [{ when: { every: 3 }, mult: 1 }] },
  { id: 'gizmo', name: 'Gizmo', line: 'J, Q, X, Z, K and V are worth 7 more. One extra shuffle.', colour: '#2563eb', shuffles: 1, onWord: [{ each: { letters: 'jqxzkv', n: 7 } }] },
];
export const heroById = (id: string) => HEROES.find((h) => h.id === id) ?? HEROES[0];

export type Trick =
  /** Chains up tiles for some turns. */
  | { kind: 'lock'; count: number; turns: number }
  /** Tiles that sting the hero when used. */
  | { kind: 'sting'; count: number; hurt: number }
  /** New letters everywhere. */
  | { kind: 'scramble' }
  /** Puts up a shield. */
  | { kind: 'guard'; amount: number };

export interface Monster {
  id: string;
  name: string;
  /** Which land: 0, 1 or 2. */
  land: number;
  boss?: true;
  hp: number;
  hit: number;
  /** Attacks every nth turn. */
  slow?: number;
  /** Taken off each word's hit. */
  armour?: number;
  /** Heals each turn. */
  regen?: number;
  /** Hits harder each turn by this much. */
  anger?: number;
  /** Shorter words only do half. */
  wants?: number;
  trick?: Trick & { every: number };
  /** What the pupil should know, said in the fight. */
  tip: string;
}
export const LANDS = [
  { name: 'Spooky Swamp', id: 'swamp' },
  { name: 'Volcano Valley', id: 'volcano' },
  { name: 'Storm Castle', id: 'storm' },
];
export const MONSTERS: Monster[] = [
  { id: 'bog-blob', name: 'Bog Blob', land: 0, hp: 40, hit: 6, tip: 'A soft one. Any word will hurt it.' },
  { id: 'toad-knight', name: 'Toad Knight', land: 0, hp: 46, hit: 7, armour: 3, tip: 'Armour takes 3 off every hit.' },
  { id: 'buzz-pirate', name: 'Buzz Pirate', land: 0, hp: 42, hit: 5, trick: { kind: 'sting', count: 1, hurt: 3, every: 3 }, tip: 'It leaves stingers on your tiles.' },
  { id: 'mush-bandit', name: 'Mush Bandit', land: 0, hp: 44, hit: 6, regen: 2, tip: 'It heals 2 every turn.' },
  { id: 'croc-chef', name: 'Croc Chef', land: 0, hp: 50, hit: 12, slow: 2, tip: 'It hits hard, but only every second turn.' },
  { id: 'gobblesaurus', name: 'Gobblesaurus', land: 0, boss: true, hp: 95, hit: 8, trick: { kind: 'lock', count: 3, turns: 2, every: 3 }, tip: 'It chains up three of your tiles.' },
  { id: 'lava-slug', name: 'Lava Slug', land: 1, hp: 68, hit: 8, trick: { kind: 'sting', count: 2, hurt: 3, every: 3 }, tip: 'Its slime makes tiles sting.' },
  { id: 'cinder-bat', name: 'Cinder Bat', land: 1, hp: 60, hit: 6, anger: 1, tip: 'It gets angrier every turn. Be quick!' },
  { id: 'magma-crab', name: 'Magma Crab', land: 1, hp: 66, hit: 8, armour: 5, tip: 'Its shell takes 5 off every hit.' },
  { id: 'ash-ghost', name: 'Ash Ghost', land: 1, hp: 64, hit: 8, trick: { kind: 'scramble', every: 4 }, tip: 'It scares all your letters away.' },
  { id: 'rock-golem', name: 'Rock Golem', land: 1, hp: 72, hit: 8, wants: 5, tip: 'Words under 5 letters only do half.' },
  { id: 'scorchwing', name: 'Scorchwing', land: 1, boss: true, hp: 150, hit: 9, anger: 1, trick: { kind: 'sting', count: 3, hurt: 3, every: 3 }, tip: 'A dragon that gets angrier and sets tiles on fire.' },
  { id: 'thunder-goose', name: 'Thunder Goose', land: 2, hp: 105, hit: 10, anger: 1, tip: 'Honk! It gets angrier every turn.' },
  { id: 'storm-ninja', name: 'Storm Ninja', land: 2, hp: 96, hit: 9, trick: { kind: 'lock', count: 3, turns: 2, every: 2 }, tip: 'It chains up tiles every second turn.' },
  { id: 'cloud-shark', name: 'Cloud Shark', land: 2, hp: 110, hit: 19, slow: 2, tip: 'One giant bite every second turn.' },
  { id: 'ice-knight', name: 'Ice Knight', land: 2, hp: 100, hit: 10, armour: 7, tip: 'Armour takes 7 off. Use big words.' },
  { id: 'robo-owl', name: 'Robo Owl', land: 2, hp: 105, hit: 10, wants: 5, trick: { kind: 'guard', amount: 14, every: 3 }, tip: 'It wants words with 5 or more letters.' },
  { id: 'word-eater', name: 'The Word Eater', land: 2, boss: true, hp: 230, hit: 11, armour: 4, regen: 3, trick: { kind: 'scramble', every: 4 }, tip: 'It eats letters, heals and wears armour. Give it everything!' },
];
export const monsterById = (id: string) => MONSTERS.find((m) => m.id === id) ?? MONSTERS[0];

export interface Power extends Kit {
  id: string;
  name: string;
  icon: string;
  line: string;
  /** 1 common, 2 rare, 3 gold (offered after a boss). */
  rank: 1 | 2 | 3;
}
const p = (id: string, name: string, icon: string, rank: 1 | 2 | 3, line: string, kit: Kit): Power => ({ id, name, icon, rank, line, ...kit });
export const POWERS: Power[] = [
  p('big-boots', 'Big Boots', '🥾', 1, 'Every word hits 4 harder.', { onWord: [{ flat: 4 }] }),
  p('vowel-power', 'Vowel Power', '🅰️', 1, 'Each vowel is worth 2 more.', { onWord: [{ each: { letters: 'aeiou', n: 2 } }] }),
  p('snake-tooth', 'Snake Tooth', '🐍', 1, 'Words with S hit 7 harder.', { onWord: [{ when: { has: 's' }, flat: 7 }] }),
  p('tee-hammer', 'T Hammer', '🔨', 1, 'Words with T hit 7 harder.', { onWord: [{ when: { has: 't' }, flat: 7 }] }),
  p('small-but-mighty', 'Small but Mighty', '🐜', 1, 'Words with 4 letters or fewer hit 8 harder.', { onWord: [{ when: { maxLength: 4 }, flat: 8 }] }),
  p('long-sword', 'Long Sword', '🗡️', 1, 'Words with 5 or more letters hit 9 harder.', { onWord: [{ when: { minLength: 5 }, flat: 9 }] }),
  p('bubble-coat', 'Bubble Coat', '🫧', 1, 'Every word gives you a shield of 3.', { onWord: [{ shield: 3 }] }),
  p('thick-skin', 'Thick Skin', '🦏', 1, 'Every hit on you is 2 smaller.', { block: 2 }),
  p('lunch-box', 'Lunch Box', '🥪', 1, 'Heal 14 after every fight.', { restHeal: 14 }),
  p('plasters', 'Box of Plasters', '🩹', 1, 'Heal 2 after every word.', { turnHeal: 2 }),
  p('stink-bomb', 'Stink Bomb', '💨', 1, 'Every word poisons the monster by 1.', { onWord: [{ poison: 1 }] }),
  p('cactus-suit', 'Cactus Suit', '🌵', 1, 'Hits back for 6 whenever you are hit.', { thorns: 6 }),
  p('lucky-dice', 'Lucky Dice', '🎲', 1, 'One more free shuffle every fight.', { shuffles: 1 }),
  p('fast-start', 'Fast Start', '🏁', 1, 'Your first word in a fight hits twice as hard.', { onWord: [{ when: { first: true }, mult: 1 }] }),
  p('team-shirt', 'Team Shirt', '👕', 1, 'Letter team words heal 5.', { onWord: [{ when: { team: true }, heal: 5 }] }),
  p('wooden-shield', 'Wooden Shield', '🛡️', 1, 'Start each fight with a shield of 10.', { startShield: 10 }),
  p('odd-socks', 'Odd Socks', '🧦', 1, 'Words with W, Y, H or F hit 8 harder.', { onWord: [{ when: { has: 'wyhf' }, flat: 8 }] }),
  p('bag-of-gold', 'Treasure Letters', '💎', 2, 'J, Q, X and Z are worth 12 more.', { onWord: [{ each: { letters: 'jqxz', n: 12 } }] }),
  p('team-captain', 'Team Captain', '🏅', 2, 'Letter team words hit half as hard again.', { onWord: [{ when: { team: true }, mult: 0.75 }] }),
  p('giant-pencil', 'Giant Pencil', '✏️', 2, 'Words with 6 or more letters hit twice as hard.', { onWord: [{ when: { minLength: 6 }, mult: 1 }] }),
  p('hot-sauce', 'Hot Sauce', '🌶️', 2, 'Every word hits 30% harder.', { onWord: [{ mult: 0.3 }] }),
  p('drum-beat', 'Drum Beat', '🥁', 2, 'Every second word hits half as hard again.', { onWord: [{ when: { every: 2 }, mult: 0.5 }] }),
  p('angry-hat', 'Angry Hat', '😤', 2, 'When your health is under half, hit 80% harder.', { onWord: [{ when: { below: 0.5 }, mult: 0.8 }] }),
  p('pet-dragon', 'Pet Dragon', '🐉', 2, 'It breathes fire for 5 after every word.', { turnHit: 5 }),
  p('steel-armour', 'Steel Armour', '⚙️', 2, 'Every hit on you is 4 smaller.', { block: 4 }),
  p('swamp-gas', 'Swamp Gas', '☠️', 2, 'Words with 5 or more letters poison the monster by 3.', { onWord: [{ when: { minLength: 5 }, poison: 3 }] }),
  p('honey-pot', 'Honey Pot', '🍯', 2, 'Words with 5 or more letters heal 7.', { onWord: [{ when: { minLength: 5 }, heal: 7 }] }),
  p('big-heart', 'Big Heart', '💗', 2, '25 more health.', { maxHp: 25 }),
  p('magnifier', 'Magnifying Glass', '🔍', 2, 'Three more hints.', { hints: 3 }),
  p('mirror', 'Magic Mirror', '🪞', 2, 'Hits back for 12 whenever you are hit.', { thorns: 12 }),
  p('dragon-heart', 'Dragon Heart', '❤️‍🔥', 3, 'Every word hits 80% harder.', { onWord: [{ mult: 0.8 }] }),
  p('golden-team', 'Golden Team', '🌟', 3, 'Letter team words hit twice as hard again, and heal 6.', { onWord: [{ when: { team: true }, mult: 1.5, heal: 6 }] }),
  p('phoenix', 'Phoenix Feather', '🪶', 3, 'Heal 40 after every fight, and 2 after every word.', { restHeal: 40, turnHeal: 2 }),
  p('mega-pencil', 'Mega Pencil', '🚀', 3, 'Words with 5 or more letters hit twice as hard.', { onWord: [{ when: { minLength: 5 }, mult: 1.1 }] }),
  p('dragon-army', 'Dragon Army', '🐲', 3, 'Breathes fire for 14 after every word.', { turnHit: 14 }),
  p('diamond-coat', 'Diamond Coat', '💠', 3, 'Every hit on you is 6 smaller, and start with a shield of 15.', { block: 6, startShield: 15 }),
  p('poison-cloud', 'Poison Cloud', '🌫️', 3, 'Monsters start with 8 poison. Every word adds 1.', { startPoison: 8, onWord: [{ poison: 1 }] }),
];
export const powerById = (id: string) => POWERS.find((x) => x.id === id) ?? POWERS[0];
