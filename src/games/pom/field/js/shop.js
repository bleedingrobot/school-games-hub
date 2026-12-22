/** What treats buy between patrols (training for the whole pack, kept for good) and what stars win (hats and scarves, each with a right answer). */
export const MAX_LEVEL = 5;
export const TRAINING = [
  { k: 'loud', emoji: '📢', name: 'Bigger barks', fx: 'Every Pom bumps harder', cost: [60, 120, 200, 300, 420] },
  { k: 'quick', emoji: '⚡', name: 'Quick paws', fx: 'Every Pom is faster', cost: [60, 120, 200, 300, 420] },
  { k: 'reach', emoji: '🔭', name: 'Long legs', fx: 'Every Pom reaches further', cost: [50, 100, 170, 250, 350] },
  { k: 'den', emoji: '🏠', name: 'Strong den', fx: 'Two more hearts', cost: [40, 80, 140, 210, 300] },
  { k: 'bones', emoji: '🦴', name: 'Bone bank', fx: 'Start with more bones', cost: [50, 100, 170, 250, 350] },
  { k: 'howl', emoji: '🌕', name: 'Howl lessons', fx: 'The Big Howl lasts longer', cost: [40, 80, 140, 210, 300] },
];
export const noTraining = () => ({ loud: 0, quick: 0, reach: 0, den: 0, bones: 0, howl: 0 });
export const trainingFor = (up) => ({
  loud: 1 + 0.07 * up.loud, quick: 1 + 0.05 * up.quick, reach: 1 + 0.03 * up.reach, bake: 1, hearts: 20 + 2 * up.den, bones: 40 * up.bones, howl: 8 + up.howl,
});

/** Hats and scarves for the whole pack. Won with stars; the first of each is there from the start. */
export const WEAR = {
  hats: [
    { id: 'none', name: 'No hat', emoji: '🐶', stars: 0 }, { id: 'party', name: 'Party hat', emoji: '🥳', stars: 3 }, { id: 'cap', name: 'Blue cap', emoji: '🧢', stars: 8 }, { id: 'flowers', name: 'Flower crown', emoji: '🌸', stars: 15 },
    { id: 'pirate', name: 'Pirate hat', emoji: '🏴‍☠️', stars: 22 }, { id: 'wizard', name: 'Wizard hat', emoji: '🧙', stars: 30 }, { id: 'crown', name: 'Gold crown', emoji: '👑', stars: 42 }, { id: 'halo', name: 'Star halo', emoji: '🌟', stars: 55 },
  ],
  scarves: [
    { id: 'none', name: 'No scarf', color: 0xe8dcc0, stars: 0 }, { id: 'green', name: 'Ranger green', color: 0x3fa34d, stars: 5 }, { id: 'blue', name: 'Sky blue', color: 0x3aa0f0, stars: 11 }, { id: 'pink', name: 'Hot pink', color: 0xff5fa2, stars: 18 },
    { id: 'purple', name: 'Royal purple', color: 0x8a4fe0, stars: 26 }, { id: 'gold', name: 'Gold', color: 0xffc62e, stars: 36 }, { id: 'rainbow', name: 'Rainbow', color: 0xff6a3a, stars: 48 },
  ],
};

/** Treats for a patrol. `kind`: 'first' time won, won 'again', or a 'long' patrol; `rounds` finished; `hearts` left (0 to 1). */
export function treatsFor({ kind, rounds, hearts = 0, boss = false, won = true }) {
  if (kind === 'long') return Math.round(8 * rounds + 0.6 * rounds * rounds);
  if (!won) return 5 + 4 * rounds;
  const full = 50 + 7 * rounds + 30 * hearts + (boss ? 40 : 0);
  return Math.round(kind === 'again' ? full * 0.4 : full);
}
