/**
 * Dungeon Scoundrel (id `scoundrel`): every tuning number, card and word the rules need, in one place
 * (docs/SCOUNDREL-PLAN.md). The rules are in rules.ts; after changing a number here run `node scripts/scoundrel-sim.mjs`.
 */

/** Goes up whenever a change would make an old run play out differently: unfinished runs from before start again. */
export const RULES = 1;

// ---------------------------------------------------------------- the hub's side: pacing, maths sets, saves

/** Floors in the game: 6 dungeons of 4, the fourth with a boss. */
export const LEVELS = 24;
/** Floors anyone can clear on their first day; after those, NEW_LEVELS_A_DAY new ones a NZ day. */
export const FIRST_FLOORS = 3;
/** New floors a NZ day (doubled on a Double Turns Day, no limit on Unlimited today). Replays, the Deep and the daily deck are free. */
export const NEW_LEVELS_A_DAY = 1;
/** A finished go counts only if the last counted one was at least this long ago (ms). */
export const MIN_FINISH_MS = 15_000;
/** A lost go (or a go in the Deep) counts as a go for quests only after this many rooms. */
export const MIN_ROOMS = 3;

/** Maths moments in one set, and the points for finishing a set (plus one for each right answer; the hub's daily cap still applies). */
export const VISIT_QUESTIONS = 5;
export const VISIT_POINTS = 2;
/** The longest answer time kept (ms). */
export const MAX_ANSWER_MS = 120_000;
/** The game's own save: a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 24_000;
/** The longest go the server plays through again: moves, and letters of moves. */
export const MAX_MOVES = 3000;
export const MAX_MOVES_TEXT = 12_000;

/** The Deep opens after this floor. */
export const DEEP_AFTER = 3;

export const ACTIVITIES = ['lucky', 'chest', 'sharpen', 'revive', 'bonus', 'hero', 'upgrade'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment, what a right answer does, and what it says when it's won. */
export const MOMENTS: Record<Activity, { title: string; line: string; reward: string }> = {
  lucky: { title: 'Lucky start!', line: 'Answer right to choose a charm to take with you.', reward: 'Pick a charm!' },
  chest: { title: 'Pick the lock!', line: 'Answer right to open the chest.', reward: 'Click! It’s open!' },
  sharpen: { title: 'Magic whetstone!', line: 'Answer right to make your weapon good as new, and 2 stronger.', reward: 'Super sharp!' },
  revive: { title: 'Second wind!', line: 'Answer right to jump back up with half your hearts.', reward: 'You’re back!' },
  bonus: { title: 'Double loot!', line: 'Answer right to double your coins.', reward: 'Double loot!' },
  hero: { title: 'A new hero!', line: 'Answer right and this hero joins you for good.', reward: 'A new hero!' },
  upgrade: { title: 'Fix up the hideout!', line: 'Answer right to buy this. Get it wrong and you keep your coins.', reward: 'All fixed up!' },
};

// ---------------------------------------------------------------- the cards

/** Monsters by strength, 2 to 14. Bopped ones scamper off. */
export const MONSTERS: Record<number, { id: string; name: string; emoji: string }> = {
  2: { id: 'bunny', name: 'Dust Bunny', emoji: '🐰' },
  3: { id: 'rat', name: 'Cheeky Rat', emoji: '🐀' },
  4: { id: 'bat', name: 'Flappy Bat', emoji: '🦇' },
  5: { id: 'mushroom', name: 'Grumpy Mushroom', emoji: '🍄' },
  6: { id: 'slime', name: 'Sticky Slime', emoji: '🟢' },
  7: { id: 'bones', name: 'Rattlebones', emoji: '💀' },
  8: { id: 'spook', name: 'Giggling Ghost', emoji: '👻' },
  9: { id: 'troll', name: 'Bridge Troll', emoji: '👹' },
  10: { id: 'mimic', name: 'Snappy Chest', emoji: '🧰' },
  11: { id: 'armour', name: 'Empty Armour', emoji: '🛡️' },
  12: { id: 'witch', name: 'Bog Witch', emoji: '🧙' },
  13: { id: 'golem', name: 'Stone Golem', emoji: '🗿' },
  14: { id: 'dragon', name: 'Ember Dragon', emoji: '🐲' },
};
/** The painted monster for any strength (the Deep's go past 14). */
export const monsterOf = (v: number) => MONSTERS[Math.max(2, Math.min(14, v))];

export const WEAPONS: Record<number, { id: string; name: string; emoji: string }> = {
  2: { id: 'spoon', name: 'Wooden Spoon', emoji: '🥄' },
  3: { id: 'brush', name: 'Toilet Brush', emoji: '🪥' },
  4: { id: 'pan', name: 'Frying Pan', emoji: '🍳' },
  5: { id: 'mallet', name: 'Mallet', emoji: '🔨' },
  6: { id: 'sword', name: 'Short Sword', emoji: '🗡️' },
  7: { id: 'mace', name: 'Bonk Mace', emoji: '🏏' },
  8: { id: 'axe', name: 'Big Axe', emoji: '🪓' },
  9: { id: 'hammer', name: 'Thunder Hammer', emoji: '⚒️' },
  10: { id: 'blade', name: 'Shining Blade', emoji: '⚔️' },
};
export const weaponOf = (v: number) => WEAPONS[Math.max(2, Math.min(10, v))];

/** Potions: little to 4, middling to 7, then big. */
export const POTIONS = [
  { id: 'small', name: 'Little Potion', emoji: '🧪' },
  { id: 'medium', name: 'Potion', emoji: '⚗️' },
  { id: 'large', name: 'Big Potion', emoji: '🍶' },
] as const;
export const potionOf = (v: number) => POTIONS[v <= 4 ? 0 : v <= 7 ? 1 : 2];

export const PIE_HEAL = 10;
export const HEART_UP = 4;
export const SAUCE_BOPS = 3;
export const SAUCE = 3;
export const PURSE = 10;
export const COIN_HEAL = 8;
export const COIN_HURT = 3;
/** Special cards, by number. */
export const SPECIALS = [
  { id: 'smoke', name: 'Smoke Puff', emoji: '💨', about: 'The next monster that would hurt you misses.' },
  { id: 'swing', name: 'Big Swing', emoji: '💪', about: 'Your next bop is twice as strong.' },
  { id: 'pie', name: 'Hot Pie', emoji: '🥧', about: `Win back ${PIE_HEAL} hearts.` },
  { id: 'heart', name: 'Brave Heart', emoji: '💗', about: `${HEART_UP} more hearts for this go.` },
  { id: 'sauce', name: 'Hot Sauce', emoji: '🌶️', about: `Your next ${SAUCE_BOPS} bops are ${SAUCE} stronger.` },
  { id: 'broom', name: 'Magic Broom', emoji: '🧹', about: 'Sweeps the strongest monster out of the room.' },
  { id: 'coin', name: 'Flip a Coin', emoji: '🪙', about: `Heads: ${COIN_HEAL} hearts back. Tails: it bites for ${COIN_HURT}.` },
  { id: 'purse', name: 'Dropped Purse', emoji: '👛', about: `${PURSE} gold!` },
] as const;

// ---------------------------------------------------------------- charms

/** What a charm changes. Numbers add up; the rest are on or off. */
export interface Boost {
  hearts?: number; attack?: number; potion?: number; gold?: number; bopGold?: number; rest?: number; uses?: number; pockets?: number;
  potions?: number; armour?: number; first?: number; low?: number; bite?: number; cheap?: number; streak?: number;
  runs?: true; peek?: true; softFirst?: true; missFirst?: true; thunder?: true; mend?: true; phoenix?: true; forever?: true; draw?: number;
}
export interface Charm { id: string; name: string; emoji: string; about: string; rare: 0 | 1 | 2; does: Boost }
/** In order: the save keeps each one's number, so only ever add to the end. */
export const CHARMS: readonly Charm[] = [
  { id: 'button', name: 'Lucky Button', emoji: '🔘', about: '3 more hearts', rare: 0, does: { hearts: 3 } },
  { id: 'ring', name: 'Bronze Ring', emoji: '💍', about: 'Weapons are 1 stronger', rare: 0, does: { attack: 1 } },
  { id: 'honey', name: 'Honey Pot', emoji: '🍯', about: 'Potions heal 2 more', rare: 0, does: { potion: 2 } },
  { id: 'pouch', name: 'Coin Pouch', emoji: '💰', about: '2 gold for each room', rare: 0, does: { gold: 2 } },
  { id: 'boots', name: 'Quick Boots', emoji: '👢', about: 'Run away twice in a row', rare: 0, does: { runs: true } },
  { id: 'tea', name: 'Flask of Tea', emoji: '🍵', about: 'Win back 1 heart each room', rare: 0, does: { rest: 1 } },
  { id: 'bag', name: 'Feather Bag', emoji: '🪶', about: '1 more pocket', rare: 0, does: { pockets: 1 } },
  { id: 'gloves', name: 'Grippy Gloves', emoji: '🧤', about: 'New weapons last 1 bop longer', rare: 0, does: { uses: 1 } },
  { id: 'herb', name: 'Fresh Herbs', emoji: '🌿', about: 'Drink 2 potions in a room', rare: 0, does: { potions: 1 } },
  { id: 'pebble', name: 'Pet Pebble', emoji: '🪨', about: 'The first hurt each room is 2 less', rare: 0, does: { softFirst: true } },
  { id: 'tooth', name: 'Wobbly Tooth', emoji: '🦷', about: '1 more gold from every monster', rare: 0, does: { bopGold: 1 } },
  { id: 'map', name: 'Old Map', emoji: '🗺️', about: 'See the next 3 cards', rare: 0, does: { peek: true } },
  { id: 'shield', name: 'Silver Shield', emoji: '🛡️', about: '6 more hearts', rare: 1, does: { hearts: 6 } },
  { id: 'silver', name: 'Silver Ring', emoji: '💠', about: 'Weapons are 2 stronger', rare: 1, does: { attack: 2 } },
  { id: 'vest', name: 'Padded Vest', emoji: '🦺', about: 'Every hurt is 1 less', rare: 1, does: { armour: 1 } },
  { id: 'gauntlet', name: 'Boxing Glove', emoji: '🥊', about: 'The first bop each room is 3 stronger', rare: 1, does: { first: 3 } },
  { id: 'cloak', name: 'Shadow Cloak', emoji: '🧥', about: 'The first monster to hurt you each room misses', rare: 1, does: { missFirst: true } },
  { id: 'idol', name: 'Golden Duck', emoji: '🦆', about: '4 gold for each room', rare: 1, does: { gold: 4 } },
  { id: 'fang', name: 'Jelly Fangs', emoji: '🧛', about: 'A perfect bop wins back 1 heart', rare: 1, does: { bite: 1 } },
  { id: 'chilli', name: 'Chilli Ring', emoji: '🔥', about: 'Streaks make you stronger, faster', rare: 1, does: { streak: 1 } },
  { id: 'horn', name: 'Viking Horn', emoji: '📯', about: '4 stronger with half your hearts or fewer', rare: 1, does: { low: 4 } },
  { id: 'crystal', name: 'Haggling Hat', emoji: '🎩', about: 'Shops are cheaper', rare: 1, does: { cheap: 25 } },
  { id: 'gold', name: 'Golden Shield', emoji: '🔰', about: '10 more hearts', rare: 2, does: { hearts: 10 } },
  { id: 'dancer', name: 'Dancing Blade', emoji: '🗡️', about: 'Weapons are 3 stronger', rare: 2, does: { attack: 3 } },
  { id: 'thunder', name: 'Thunder Glove', emoji: '⚡', about: 'One bop in five is twice as strong', rare: 2, does: { thunder: true } },
  { id: 'smith', name: 'Pocket Blacksmith', emoji: '🧑‍🏭', about: 'Mends your weapon 1 bop each room', rare: 2, does: { mend: true } },
  { id: 'phoenix', name: 'Phoenix Feather', emoji: '🦅', about: 'Get back up once, with 10 hearts', rare: 2, does: { phoenix: true } },
  { id: 'forge', name: 'Forever Forge', emoji: '♾️', about: 'New weapons never break', rare: 2, does: { forever: true } },
];

// ---------------------------------------------------------------- heroes

export interface Hero {
  id: string; name: string; emoji: string;
  /** The floor that must be cleared first (0: from the start). */
  after: number;
  perks: readonly string[];
  does: Boost;
  power: null | { name: string; emoji: string; about: string; wait: number };
}
export const DANCE_HEAL = 5;
export const DANCE_BOOST = 2;
export const RAGE_COST = 4;
export const DUCK_CHANCE = 0.15;
export const RUN_GOLD = 2;
export const HEROES: readonly Hero[] = [
  { id: 'scoundrel', name: 'Scoundrel', emoji: '🦊', after: 0, perks: [`Finds ${RUN_GOLD} gold each time you run away`], does: {}, power: null },
  { id: 'knight', name: 'Knight', emoji: '🐻', after: 2, perks: ['5 more hearts', 'Weapons last 1 bop longer'], does: { hearts: 5, uses: 1 },
    power: { name: 'Shield Bash', emoji: '🛡️', about: 'Knocks your weapon’s strength off the strongest monster, for free.', wait: 3 } },
  { id: 'rogue', name: 'Rogue', emoji: '🐱', after: 6, perks: ['2 pockets', '1 more gold each room'], does: { pockets: 1, gold: 1 },
    power: { name: 'Sneak Attack', emoji: '👣', about: 'The next bop is twice as strong and keeps your streak.', wait: 4 } },
  { id: 'dancer', name: 'Dancer', emoji: '🦩', after: 10, perks: ['Potions heal 3 more', 'Drink 2 potions in a room'], does: { potion: 3, potions: 1 },
    power: { name: 'Happy Dance', emoji: '💃', about: `Win back ${DANCE_HEAL} hearts, and the next 2 bops are ${DANCE_BOOST} stronger.`, wait: 5 } },
  { id: 'viking', name: 'Viking', emoji: '🐗', after: 14, perks: ['The fewer hearts you have, the stronger you get'], does: {},
    power: { name: 'Mighty Roar', emoji: '📣', about: `Costs ${RAGE_COST} hearts. The next 2 bops are 3 times as strong.`, wait: 4 } },
  { id: 'druid', name: 'Druid', emoji: '🦌', after: 18, perks: ['Sometimes ducks out of the way', 'Potions heal 2 more'], does: { hearts: 2, potion: 2 },
    power: { name: 'Nature’s Trick', emoji: '🌱', about: 'Turns the strongest monster into a potion.', wait: 6 } },
];

// ---------------------------------------------------------------- the hideout

export const HIDEOUT = [
  { id: 'bed', name: 'Comfy bed', emoji: '🛏️', about: '2 more hearts', does: { hearts: 2 } as Boost, most: 3, cost: 40 },
  { id: 'bench', name: 'Workbench', emoji: '🔧', about: 'Weapons last 1 bop longer', does: { uses: 1 } as Boost, most: 1, cost: 150 },
  { id: 'jar', name: 'Coin jar', emoji: '🫙', about: 'Start with 4 gold more', does: {} as Boost, most: 3, cost: 25 },
  { id: 'dummy', name: 'Bopping dummy', emoji: '🥋', about: 'Weapons are 1 stronger', does: { attack: 1 } as Boost, most: 2, cost: 100 },
  { id: 'garden', name: 'Herb garden', emoji: '🪴', about: 'Potions heal 1 more', does: { potion: 1 } as Boost, most: 3, cost: 35 },
  { id: 'cat', name: 'Shop cat', emoji: '🐈', about: 'Shops are cheaper', does: { cheap: 8 } as Boost, most: 3, cost: 30 },
] as const;
export const JAR_GOLD = 4;
/** The next one costs more each time. */
export const hideoutCost = (i: number, have: number) => HIDEOUT[i].cost * (have + 1);

// ---------------------------------------------------------------- dungeons and floors

export const DUNGEONS = [
  { id: 'cellar', name: 'Cheesy Cellar', emoji: '🧀', dark: '#4a3420', boss: { id: 'cheese', name: 'Big Cheese', emoji: '🐭', says: 'Who’s been nibbling my cheese?' } },
  { id: 'caves', name: 'Mushroom Caves', emoji: '🍄', dark: '#3b2a58', boss: { id: 'toadstool', name: 'Old Toadstool', emoji: '🍄', says: 'I was having a lovely nap.' } },
  { id: 'vault', name: 'Sunken Vault', emoji: '🐚', dark: '#12465a', boss: { id: 'barnacle', name: 'Captain Barnacle', emoji: '🦀', says: 'Snip snap! That’s my treasure!' } },
  { id: 'clock', name: 'Clockwork Keep', emoji: '⚙️', dark: '#5a3a22', boss: { id: 'ticktock', name: 'Tick-Tock Titan', emoji: '🤖', says: 'You. Are. Late.' } },
  { id: 'frost', name: 'Frosty Crypt', emoji: '❄️', dark: '#24406e', boss: { id: 'brrr', name: 'Baron Brrr', emoji: '🧊', says: 'Shut the door! You’re letting the cold out!' } },
  { id: 'hoard', name: 'Dragon’s Hoard', emoji: '👑', dark: '#5c2230', boss: { id: 'goldwing', name: 'Goldwing', emoji: '🐉', says: 'One… two… hey! Where’s my third coin?' } },
] as const;
export const dungeonOf = (floor: number) => DUNGEONS[Math.max(0, Math.min(5, Math.floor((floor - 1) / 4)))];

export interface Floor {
  /** Ordinary rooms before the end (a boss waits after them on every fourth floor). */
  rooms: number;
  /** Monster strengths, weakest and strongest, in a deck of DECK.monsters. */
  low: number; high: number;
  /** Weapon strengths. */
  soft: number; sharp: number;
  boss: number;
}
export const DECK = { monsters: 13, weapons: 4, potions: 4, specials: 3 };
export const FLOORS: readonly Floor[] = [
  { rooms: 3, low: 2, high: 6, soft: 4, sharp: 6, boss: 0 },
  { rooms: 4, low: 2, high: 8, soft: 4, sharp: 6, boss: 0 },
  { rooms: 5, low: 2, high: 9, soft: 4, sharp: 6, boss: 0 },
  { rooms: 4, low: 2, high: 9, soft: 4, sharp: 7, boss: 24 },
  { rooms: 5, low: 2, high: 12, soft: 4, sharp: 7, boss: 0 },
  { rooms: 5, low: 3, high: 12, soft: 4, sharp: 7, boss: 0 },
  { rooms: 6, low: 3, high: 13, soft: 4, sharp: 7, boss: 0 },
  { rooms: 5, low: 3, high: 11, soft: 4, sharp: 7, boss: 34 },
  { rooms: 6, low: 3, high: 13, soft: 4, sharp: 8, boss: 0 },
  { rooms: 6, low: 4, high: 14, soft: 4, sharp: 8, boss: 0 },
  { rooms: 7, low: 4, high: 14, soft: 4, sharp: 8, boss: 0 },
  { rooms: 6, low: 3, high: 12, soft: 4, sharp: 8, boss: 44 },
  { rooms: 7, low: 4, high: 16, soft: 4, sharp: 8, boss: 0 },
  { rooms: 7, low: 5, high: 16, soft: 5, sharp: 8, boss: 0 },
  { rooms: 7, low: 5, high: 16, soft: 5, sharp: 9, boss: 0 },
  { rooms: 6, low: 4, high: 14, soft: 5, sharp: 9, boss: 54 },
  { rooms: 7, low: 5, high: 17, soft: 5, sharp: 9, boss: 0 },
  { rooms: 8, low: 6, high: 17, soft: 5, sharp: 9, boss: 0 },
  { rooms: 8, low: 6, high: 18, soft: 5, sharp: 9, boss: 0 },
  { rooms: 7, low: 5, high: 15, soft: 5, sharp: 10, boss: 64 },
  { rooms: 8, low: 6, high: 18, soft: 5, sharp: 10, boss: 0 },
  { rooms: 8, low: 6, high: 19, soft: 5, sharp: 10, boss: 0 },
  { rooms: 9, low: 7, high: 20, soft: 5, sharp: 10, boss: 0 },
  { rooms: 8, low: 6, high: 16, soft: 5, sharp: 10, boss: 80 },
];
/** The Deep: a boss every so many rooms, and every so many rooms each monster is 1 stronger, faster and faster. */
export const DEEP = { low: 2, high: 10, soft: 4, sharp: 9, bossEvery: 8, boss: 26, bossUp: 14, tougher: 3, steeper: 200 };
/** The daily deck: one pass through a big deck, the same for the whole school. Scoundrel only, no hideout. */
export const DAILY = { low: 2, high: 12, soft: 3, sharp: 10, monsters: 21, weapons: 8, potions: 7, specials: 4 };

export const HEARTS = 20;
/** A streak of perfect bops makes the next one stronger: 1 from the second on, up to this much. */
export const STREAK_MOST = 3;
export const ROOM_CARDS = 4;
export const WEAPON_USES = 3;
/** An extra-tough room (behind the skull door): monsters are this much stronger, and it ends in a choice of charms. */
export const TOUGH = 2;
/** What a boss knocks off you each time it calls for more monsters: this, one more for each dungeon, one more each time. */
export const THUMP = 2;

export const NAP = 0.4;
export const SHOP = { pie: 8, pieHeal: 8, weapon: 12, sharpen: 10, charm: 22, sweep: 9 };
export const CHEST_GOLD = 8;
export const CHEST_CRUMBS = 4;

export const DOORS = {
  camp: { name: 'Campfire', emoji: '🔥', about: 'Rest, sharpen up or scare off a monster' },
  shop: { name: 'Shop', emoji: '🛒', about: 'Spend your gold' },
  chest: { name: 'Locked chest', emoji: '🎁', about: 'Pick the lock to win a charm' },
  mystery: { name: 'Mystery', emoji: '❓', about: 'Who knows?' },
  tough: { name: 'Tough room', emoji: '😈', about: 'Stronger monsters, then a charm' },
} as const;
export type Door = keyof typeof DOORS;

/** What one choice does: `need` gold to pay, then the changes; with `odds`, `or` happens the rest of the time. */
export interface Outcome { gold?: number; hearts?: number; most?: number; charm?: 0 | 1 | 2; sharpen?: number; mend?: true; smoke?: true; sauce?: true; say: string }
export interface Choice { label: string; sub: string; need?: number; weapon?: true; odds?: number; then: Outcome; or?: Outcome }
export const EVENTS: readonly { id: string; title: string; emoji: string; text: string; choices: readonly Choice[] }[] = [
  { id: 'well', title: 'Wishing Well', emoji: '⛲', text: 'Something at the bottom is humming a tune.', choices: [
    { label: 'Make a wish', sub: '8 gold: 5 more hearts', need: 8, then: { most: 5, say: 'Your wish came true! 5 more hearts.' } },
    { label: 'Have a drink', sub: '5 hearts back', then: { hearts: 5, say: 'Cold and fizzy! 5 hearts back.' } }] },
  { id: 'cups', title: 'Three Cups', emoji: '🥤', text: 'A cat in a waistcoat shuffles three cups. “Find the pea! Eight gold a go.”', choices: [
    { label: 'Play', sub: '8 gold: half the time you win 20', need: 8, odds: 0.5, then: { gold: 20, say: 'You found the pea! 20 gold.' }, or: { say: 'No pea. The cat bows.' } },
    { label: 'Just watch', sub: 'It’s a good show: 3 hearts back', then: { hearts: 3, say: 'What a show! 3 hearts back.' } }] },
  { id: 'snore', title: 'Snoring Dragon', emoji: '😴', text: 'A baby dragon is fast asleep on a pile of gold.', choices: [
    { label: 'Tiptoe in', sub: 'Most times 18 gold, but it might sneeze', odds: 0.6, then: { gold: 18, say: 'Sneaky! 18 gold.' }, or: { hearts: -5, say: 'Aaa-CHOO! That cost 5 hearts.' } },
    { label: 'Take one handful', sub: '5 gold, nice and safe', then: { gold: 5, say: '5 gold. It didn’t even stir.' } }] },
  { id: 'mirror', title: 'Cheeky Mirror', emoji: '🪞', text: 'Your reflection pokes its tongue out at you.', choices: [
    { label: 'Pull a face back', sub: 'Costs 4 hearts, wins a charm', then: { hearts: -4, charm: 1, say: 'It laughed so hard it dropped a charm!' } },
    { label: 'Fix your hair', sub: '4 hearts back', then: { hearts: 4, say: 'Looking good! 4 hearts back.' } }] },
  { id: 'ghost', title: 'Friendly Ghost', emoji: '👻', text: '“Boo! Sorry. Force of habit. Would you like a present?”', choices: [
    { label: 'Yes please', sub: 'Smoke Puff or Hot Sauce', odds: 0.5, then: { smoke: true, say: 'A Smoke Puff! The next hurt will miss.' }, or: { sauce: true, say: 'Hot Sauce! Your next bops are stronger.' } },
    { label: 'Have a chat', sub: '4 hearts back', then: { hearts: 4, say: 'A lovely chat. 4 hearts back.' } }] },
  { id: 'smithy', title: 'Grumbly Blacksmith', emoji: '🧔', text: '“Call that a weapon? Give it here.”', choices: [
    { label: 'Pay for the best', sub: '8 gold: weapon 3 stronger', need: 8, weapon: true, then: { sharpen: 3, say: 'Bang, bang, bang! 3 stronger.' } },
    { label: 'Just a quick fix', sub: 'Free: weapon good as new', weapon: true, then: { mend: true, say: 'Good as new.' } },
    { label: 'Sweep the floor', sub: '4 gold', then: { gold: 4, say: '4 gold for a tidy floor.' } }] },
  { id: 'portal', title: 'Wobbly Portal', emoji: '🌀', text: 'It goes whum, whum, whum. It smells of toast.', choices: [
    { label: 'Jump in', sub: 'Could be a charm, could be a bump', odds: 0.6, then: { charm: 0, say: 'You fell into a toy box! A charm!' }, or: { hearts: -4, say: 'Bump! That cost 4 hearts.' } },
    { label: 'Pinch some toast', sub: '5 hearts back', then: { hearts: 5, say: 'Buttery! 5 hearts back.' } }] },
  { id: 'puppy', title: 'Lost Puppy', emoji: '🐶', text: 'Big eyes. Waggy tail. Very hungry.', choices: [
    { label: 'Buy it a sausage', sub: '6 gold: it digs up a charm', need: 6, then: { charm: 1, say: 'Dig, dig, dig… a charm!' } },
    { label: 'Give it a pat', sub: '3 hearts back', then: { hearts: 3, say: 'Good dog. 3 hearts back.' } }] },
  { id: 'library', title: 'Whispering Library', emoji: '📚', text: 'The books are gossiping about you.', choices: [
    { label: 'Read about bopping', sub: 'Weapon 2 stronger', weapon: true, then: { sharpen: 2, say: 'So THAT’S how you hold it. 2 stronger.' } },
    { label: 'Nap on the beanbag', sub: '6 hearts back', then: { hearts: 6, say: 'Zzz. 6 hearts back.' } }] },
  { id: 'floor', title: 'Creaky Floor', emoji: '🕳️', text: 'Creak. Creak. Uh oh.', choices: [
    { label: 'Run for it', sub: 'Half the time you find 14 gold. The rest, you trip', odds: 0.5, then: { gold: 14, say: 'Made it! And look, 14 gold.' }, or: { hearts: -4, say: 'Down you go! That cost 4 hearts.' } },
    { label: 'Go on tiptoes', sub: 'Slow and safe', then: { say: 'Tip. Tap. Tip. Phew.' } }] },
];

/** Stars for a floor: cleared; cleared with this share of your hearts; a streak this long. */
export const STAR_HEARTS = 0.5;
export const STAR_STREAK = 4;
