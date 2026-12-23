/**
 * The avatar maker's painted pieces (docs/AVATAR-PLAN.md): what each one is called, and what unlocks it.
 *
 * This list is the only place to add or change a piece. The database holds a copy (public.avatar_items), written by
 * `node scripts/avatar-items-sql.mjs`; src/avatar/avatarParts.test.ts fails while the newest copy is out of date.
 * A piece's id is what the avatar saves, so never change one: 24 small letters, digits or dashes at most.
 */
export type ItemPart = 'kind' | 'hat' | 'face' | 'neck' | 'buddy' | 'scene';

export type Need =
  /** Everyone has it. */
  | { by: 'free' }
  /** Earn this many achievements, in any games. */
  | { by: 'achievements'; n: number }
  /** Earn an achievement in this many different games. */
  | { by: 'games'; n: number }
  /** Win this many different trophies or earned pictures. */
  | { by: 'trophies'; n: number }
  /** Win this one trophy. `how` is what a pupil reads. */
  | { by: 'trophy'; id: string; how: string }
  /** Earn this one achievement. */
  | { by: 'achievement'; id: string; how: string };

export interface AvatarItem {
  id: string;
  part: ItemPart;
  name: string;
  need: Need;
}

const free: Need = { by: 'free' };
const ach = (n: number): Need => ({ by: 'achievements', n });
const games = (n: number): Need => ({ by: 'games', n });
const trophies = (n: number): Need => ({ by: 'trophies', n });
const trophy = (id: string, how: string): Need => ({ by: 'trophy', id, how });
const one = (id: string, how: string): Need => ({ by: 'achievement', id, how });

const list = (part: ItemPart, rows: [id: string, name: string, need: Need][]): AvatarItem[] => rows.map(([id, name, need]) => ({ id, part, name, need }));

export const AVATAR_ITEMS: readonly AvatarItem[] = [
  ...list('kind', [
    ['tiger', 'Tiger', free],
    ['red-panda', 'Red panda', free],
    ['owl', 'Owl', free],
    ['kiwi', 'Kiwi', free],
    ['fox', 'Fox', free],
    ['bunny', 'Bunny', free],
    ['shark', 'Shark', ach(3)],
    ['dino', 'Dinosaur', games(3)],
    ['penguin', 'Penguin', ach(8)],
    ['lion', 'Lion', games(5)],
    ['unicorn', 'Unicorn', ach(15)],
    ['wolf', 'Snow wolf', trophies(1)],
    ['robo-hero', 'Robo hero', ach(25)],
    ['ninja-cat', 'Ninja cat', games(10)],
    ['astro-cat', 'Astro cat', trophies(3)],
    ['yeti', 'Yeti', ach(40)],
    ['goblin', 'Goblin', trophy('goblinstorm-crown', 'Win the Goblin King’s Crown in Goblin Storm.')],
    ['dragon', 'Dragon', trophy('dm-veteran', 'Win the Season Veteran trophy in Dragon Maths.')],
    ['ginger', 'Gingerbread', trophy('xmas-spirit', 'Win the Christmas Spirit trophy.')],
    ['phoenix', 'Phoenix', ach(60)],
    ['galaxy-fox', 'Galaxy fox', ach(80)],
    ['gold-dragon', 'Golden dragon', trophies(10)],
  ]),
  ...list('hat', [
    ['party', 'Party hat', free],
    ['sunhat', 'Sun hat', free],
    ['flowers', 'Flower crown', free],
    ['chef', 'Chef hat', ach(2)],
    ['pirate', 'Pirate hat', ach(5)],
    ['frog-hat', 'Frog hat', ach(7)],
    ['cowboy', 'Cowboy hat', ach(10)],
    ['viking', 'Viking helmet', games(4)],
    ['wizard', 'Wizard hat', ach(12)],
    ['detective', 'Detective hat', games(6)],
    ['cat-ears', 'Glowing cat ears', ach(18)],
    ['propeller', 'Propeller cap', one('quest-1', 'Finish your first class quest.')],
    ['jester', 'Jester hat', ach(20)],
    ['top-hat', 'Magic top hat', ach(30)],
    ['uni-horn', 'Unicorn horn', ach(35)],
    ['halo', 'Halo', one('century-days-5', 'Do your daily 100 in Century Club on 5 days.')],
    ['graduate', 'Graduate cap', trophy('training-shield', 'Win the Times Tables Shield in Training.')],
    ['miner', 'Miner’s helmet', trophy('diamond-rare-collection', 'Win the Rare Gem Cup in Diamond Drop.')],
    ['laurel', 'Laurel crown', trophy('archery-feather', 'Win the Hawk Feather in Archery.')],
    ['mushroom', 'Mushroom hat', trophy('potion-shops', 'Win the Potion Shop Trophy.')],
    ['santa', 'Santa hat', trophy('xmas-spirit', 'Win the Christmas Spirit trophy.')],
    ['dragon-horns', 'Dragon horns', trophy('dm-slayer', 'Win the Slayer’s Sword in Dragon Maths.')],
    ['ice-crown', 'Ice crown', ach(50)],
    ['gold-crown', 'Royal crown', trophies(5)],
  ]),
  ...list('face', [
    ['shades', 'Cool shades', free],
    ['hearts', 'Heart glasses', free],
    ['stars', 'Star glasses', ach(4)],
    ['clown-nose', 'Clown nose', ach(6)],
    ['eyepatch', 'Eyepatch', ach(9)],
    ['hero-mask', 'Hero mask', ach(14)],
    ['goggles', 'Ski goggles', games(7)],
    ['snorkel', 'Snorkel mask', ach(22)],
    ['moustache', 'Fancy moustache', trophies(2)],
    ['cyber', 'Cyber visor', ach(45)],
    ['gold-shades', 'Golden shades', trophies(8)],
  ]),
  ...list('neck', [
    ['bow-tie', 'Bow tie', free],
    ['scarf', 'Stripy scarf', free],
    ['lei', 'Flower lei', ach(11)],
    ['medal', 'Gold medal', trophies(1)],
    ['cape', 'Hero cape', ach(16)],
    ['gem', 'Magic gem', one('century-first', 'Do your first daily 100 in Century Club.')],
    ['chain', 'Gold chain', ach(28)],
    ['fur-cloak', 'Clan cloak', trophy('clan-veteran', 'Win the Clan Veteran trophy in Clan Quest.')],
  ]),
  ...list('buddy', [
    ['duckling', 'Duckling', free],
    ['ladybird', 'Ladybird', free],
    ['slime', 'Little slime', ach(1)],
    ['turtle', 'Turtle', games(2)],
    ['kitten', 'Kitten', ach(6)],
    ['bee', 'Bumblebee', games(8)],
    ['hedgehog', 'Hedgehog', ach(13)],
    ['robo-pal', 'Robo pal', ach(24)],
    ['ghost', 'Friendly ghost', ach(33)],
    ['axolotl', 'Axolotl', ach(38)],
    ['parrot', 'Parrot', trophy('hub-regular', 'Win the Season Regular trophy: play on 15 school days in a season.')],
    ['owlet', 'Baby owl', trophy('quick-looks-gate', 'Win the Garden Gate trophy in Quick Looks.')],
    ['star-sprite', 'Star sprite', trophy('mm-shiny', 'Win the Shiny Star in Maths Monsters.')],
    ['baby-dragon', 'Baby dragon', trophy('dm-slayer', 'Win the Slayer’s Sword in Dragon Maths.')],
    ['fire-fox', 'Fire fox', trophies(6)],
    ['phoenix-chick', 'Phoenix chick', ach(70)],
    ['gold-dragon-pet', 'Golden baby dragon', trophies(12)],
  ]),
  ...list('scene', [
    ['beach', 'Beach', free],
    ['rainbow', 'Rainbow', free],
    ['forest', 'Forest', free],
    ['clouds', 'Cloud land', ach(2)],
    ['candy', 'Candy land', ach(4)],
    ['underwater', 'Under the sea', ach(8)],
    ['space', 'Outer space', ach(10)],
    ['jungle', 'Jungle', games(3)],
    ['city', 'City lights', games(5)],
    ['castle', 'Castle', ach(17)],
    ['volcano', 'Volcano', ach(26)],
    ['stage', 'Rock stage', games(12)],
    ['storm', 'Lightning storm', trophy('goblinstorm-crown', 'Win the Goblin King’s Crown in Goblin Storm.')],
    ['crystal-cave', 'Crystal cave', trophy('diamond-rare-collection', 'Win the Rare Gem Cup in Diamond Drop.')],
    ['dragon-lair', 'Dragon’s lair', trophy('dm-veteran', 'Win the Season Veteran trophy in Dragon Maths.')],
    ['aurora', 'Northern lights', ach(36)],
    ['treasure', 'Treasure room', trophies(4)],
    ['portal', 'Magic portal', ach(55)],
    ['golden-hall', 'Golden hall', trophies(7)],
  ]),
];

const BY_KEY = new Map(AVATAR_ITEMS.map((i) => [`${i.part}:${i.id}`, i]));

export const avatarItem = (part: string, id: unknown): AvatarItem | undefined => (typeof id === 'string' ? BY_KEY.get(`${part}:${id}`) : undefined);

/** `hat:wizard`: how the server names a piece it has unlocked. */
export const itemKey = (item: Pick<AvatarItem, 'part' | 'id'>) => `${item.part}:${item.id}`;

export const isFree = (item: AvatarItem) => item.need.by === 'free';

/** How to unlock it, in a pupil's words. */
export function howToUnlock(need: Need): string {
  switch (need.by) {
    case 'free':
      return 'Yours already!';
    case 'achievements':
      return need.n === 1 ? 'Earn your first achievement in any game.' : `Earn ${need.n} achievements in any games.`;
    case 'games':
      return `Earn an achievement in ${need.n} different games.`;
    case 'trophies':
      return need.n === 1 ? 'Win your first trophy.' : `Win ${need.n} different trophies.`;
    default:
      return need.how;
  }
}

/** The same, short enough to go under a piece's picture. */
export function needInShort(need: Need): string {
  switch (need.by) {
    case 'free':
      return 'Free';
    case 'achievements':
      return need.n === 1 ? '1 achievement' : `${need.n} achievements`;
    case 'games':
      return `Achievements in ${need.n} games`;
    case 'trophies':
      return need.n === 1 ? '1 trophy' : `${need.n} trophies`;
    default:
      return need.how.replace(/\.$/, '');
  }
}
