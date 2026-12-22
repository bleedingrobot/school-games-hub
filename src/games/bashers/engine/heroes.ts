/**
 * The eight Sky Bashers heroes: our own animal superheroes, made of shapes (heroModel.ts). Their numbers for the fighting
 * (sim.ts), words for the cards and the colours each one can wear (the first is free, the rest cost coins).
 */
export type HeroId = 'kiwi' | 'woolly' | 'penguin' | 'kea' | 'tuatara' | 'robot' | 'dragon' | 'tiger';

export interface HeroColours {
  name: string;
  body: string;
  /** Tummy, face or wool. */
  light: string;
  cape: string;
}

export interface Hero {
  id: HeroId;
  name: string;
  /** What it is, for the card. */
  kind: string;
  /** Ground speed, jump speed, jumps in the air, how hard it is to launch, how hard it hits. */
  speed: number;
  jump: number;
  airJumps: number;
  weight: number;
  power: number;
  special: { name: string; how: string; cooldown: number };
  colours: HeroColours[];
}

export const HEROES: Record<HeroId, Hero> = {
  kiwi: {
    id: 'kiwi', name: 'Rocket', kind: 'Kiwi', speed: 8.6, jump: 15.5, airJumps: 1, weight: 1, power: 1,
    special: { name: 'Beak Dash', how: 'Zooms forward and bumps everyone in the way.', cooldown: 4 },
    colours: [
      { name: 'Bush brown', body: '#8a5a33', light: '#f3d9b1', cape: '#e8413c' },
      { name: 'Sky blue', body: '#4a8fd8', light: '#e3f3ff', cape: '#ffd23f' },
      { name: 'Berry', body: '#b0407c', light: '#ffd9ec', cape: '#3fd0c9' },
      { name: 'Midnight', body: '#3c3f63', light: '#cfd3ff', cape: '#ff8a2b' },
    ],
  },
  woolly: {
    id: 'woolly', name: 'Woolly', kind: 'Sheep', speed: 7.6, jump: 15.5, airJumps: 1, weight: 1.12, power: 1,
    special: { name: 'Wool Roll', how: 'Curls into a bouncy ball and rolls over everyone.', cooldown: 5 },
    colours: [
      { name: 'Snow white', body: '#fbf7ee', light: '#5a4a48', cape: '#ffc52e' },
      { name: 'Candy floss', body: '#ffb7dc', light: '#6b4460', cape: '#6a5cff' },
      { name: 'Mint', body: '#b6f0cf', light: '#35594a', cape: '#ff6b57' },
      { name: 'Storm', body: '#8d97b5', light: '#2c3150', cape: '#7dfcff' },
    ],
  },
  penguin: {
    id: 'penguin', name: 'Pebble', kind: 'Penguin', speed: 8, jump: 15.5, airJumps: 1, weight: 1.02, power: 0.98,
    special: { name: 'Snowball', how: 'Throws a snowball that freezes one rival.', cooldown: 4 },
    colours: [
      { name: 'Ocean', body: '#27466e', light: '#f7fbff', cape: '#57d2ff' },
      { name: 'Sunset', body: '#d8543f', light: '#fff0dc', cape: '#ffd23f' },
      { name: 'Lime', body: '#4f9a2c', light: '#f4ffe0', cape: '#ff70b8' },
      { name: 'Grape', body: '#5c3c94', light: '#efe2ff', cape: '#ffb52e' },
    ],
  },
  kea: {
    id: 'kea', name: 'Swoop', kind: 'Kea', speed: 9.2, jump: 15, airJumps: 2, weight: 0.88, power: 0.95,
    special: { name: 'Wing Gust', how: 'Flaps a big wind that blows rivals away. Jumps three times!', cooldown: 4.5 },
    colours: [
      { name: 'Alpine green', body: '#5a8f3c', light: '#d8e8a8', cape: '#ff7a1f' },
      { name: 'Flame', body: '#e0532b', light: '#ffe0a0', cape: '#2f6fe0' },
      { name: 'Ice', body: '#7cc8e8', light: '#ffffff', cape: '#7a4fe0' },
      { name: 'Gold', body: '#e8b020', light: '#fff4c4', cape: '#c02f5e' },
    ],
  },
  tuatara: {
    id: 'tuatara', name: 'Boulder', kind: 'Tuatara', speed: 6.8, jump: 14.8, airJumps: 1, weight: 1.3, power: 1.14,
    special: { name: 'Island Stomp', how: 'Leaps up and slams down with a shock wave.', cooldown: 5 },
    colours: [
      { name: 'Moss', body: '#6d8a4e', light: '#dbe6b8', cape: '#3a68d8' },
      { name: 'Lava', body: '#8f3326', light: '#ffc27a', cape: '#ffd23f' },
      { name: 'Slate', body: '#66707f', light: '#dfe6ee', cape: '#35d08a' },
      { name: 'Royal', body: '#6a3fa8', light: '#ead8ff', cape: '#ffb52e' },
    ],
  },
  robot: {
    id: 'robot', name: 'Zapper', kind: 'Robot', speed: 7.8, jump: 15.2, airJumps: 1, weight: 1.14, power: 1.02,
    special: { name: 'Zap', how: 'Lightning jumps to the nearest rival, then the next.', cooldown: 5 },
    colours: [
      { name: 'Steel', body: '#9fb3c8', light: '#1d2b45', cape: '#ff4f8b' },
      { name: 'Taxi', body: '#ffc928', light: '#2b2333', cape: '#3aa0ff' },
      { name: 'Rose', body: '#ff9aae', light: '#4b1f38', cape: '#48e0b0' },
      { name: 'Copper', body: '#c87a4a', light: '#23302b', cape: '#8be04a' },
    ],
  },
  dragon: {
    id: 'dragon', name: 'Ember', kind: 'Dragon', speed: 8, jump: 15.2, airJumps: 2, weight: 1.05, power: 1.06,
    special: { name: 'Fire Puff', how: 'Puffs a fireball that pops with a big bang.', cooldown: 5 },
    colours: [
      { name: 'Ruby', body: '#d63a4a', light: '#ffe0a8', cape: '#7a3cff' },
      { name: 'Jade', body: '#1fa07a', light: '#e0ffd8', cape: '#ffb02e' },
      { name: 'Sapphire', body: '#2f5fd0', light: '#d8ecff', cape: '#ff6a4a' },
      { name: 'Shadow', body: '#40364f', light: '#d0a8ff', cape: '#39e0e0' },
    ],
  },
  tiger: {
    id: 'tiger', name: 'Pounce', kind: 'Tiger', speed: 9, jump: 16, airJumps: 1, weight: 1, power: 1.1,
    special: { name: 'Sky Pounce', how: 'Leaps in a spinning somersault that sends rivals flying.', cooldown: 4.5 },
    colours: [
      { name: 'Stripes', body: '#ff9a2e', light: '#fff2dc', cape: '#1fb8a8' },
      { name: 'Snow tiger', body: '#f2f4fa', light: '#ffffff', cape: '#3a6cff' },
      { name: 'Bubblegum', body: '#ff7ab8', light: '#fff0f7', cape: '#ffd23f' },
      { name: 'Night', body: '#4a5078', light: '#d8dcff', cape: '#ff5a5a' },
    ],
  },
};
export const HERO_IDS = Object.keys(HEROES) as HeroId[];
/** Coins for each extra colour. */
export const COLOUR_PRICES = [0, 60, 120, 200] as const;
