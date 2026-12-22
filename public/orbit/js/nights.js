'use strict';
/**
 * Spellbound Orbit: the 20 nights (Games Hub's own). Five planets, four nights each, a boss on every fourth.
 * `power`: how strong the foes are on the first wave, counted in Long Night waves (one more each wave).
 * `tough`: their health against the Long Night's, since here you haven't been picking relics all along.
 * `foes`: who can turn up. `gold`: what you start with. `twist`: see TWISTS. `goal`: the third star.
 * Every night is checked by `node scripts/orbit-playthrough.mjs`.
 */
const PLANETS = {
  earth: { n: 'Earth', col: '#4aa8ff' },
  moon: { n: 'Moon', col: '#c8d4f0' },
  mars: { n: 'Mars', col: '#ff8a5a' },
  frost: { n: 'Snowball', col: '#8ff0ff' },
  bloom: { n: 'Bloom', col: '#ff9bf2' }
};
const PLANET_ORDER = Object.keys(PLANETS);
const TWISTS = {
  shower: 'Star shower! Tap the falling stars for gold.',
  dark: 'It’s dark tonight. Watch for glowing eyes.',
  swarm: 'So many of them, but they pop easily.',
  march: 'A slow march of very tough foes.',
  twins: 'Two bosses at once!'
};
const GOALS = {
  spells: k => `Cast ${k} spells`,
  stars: k => `Catch ${k} falling stars`,
  bang: k => (k === 1 ? 'Use the Big Bang' : `Use the Big Bang ${k} times`),
  runes: k => `Catch ${k} runes yourself`,
  team: k => `Have ${k} wizards in your team`,
  level: k => `Get a wizard to level ${k}`
};
const N = (name, planet, waves, power, tough, gold, foes, goal, o) => Object.assign({ name, planet, waves, power, tough, gold, foes, goal }, o);
const NIGHTS = [
  N('First Light', 'earth', 3, 1, 1, 60, ['imp'], ['spells', 3]),
  N('Flutter Night', 'earth', 3, 2, 1, 90, ['imp', 'bat'], ['stars', 3]),
  N('Tough Crowd', 'earth', 4, 3, 1, 140, ['imp', 'bat', 'shade'], ['runes', 2]),
  N('King Grump', 'earth', 4, 3, 1, 190, ['imp', 'shade'], ['bang', 1], { boss: ['grump'] }),
  N('Moon Watch', 'moon', 4, 5, 0.92, 300, ['imp', 'shade', 'eye'], ['team', 3]),
  N('Lights Out', 'moon', 4, 6, 0.8, 520, ['bat', 'shade', 'eye'], ['spells', 10], { twist: 'dark' }),
  N('Fizz Night', 'moon', 4, 7, 0.85, 680, ['imp', 'bomber', 'bat'], ['level', 5]),
  N('Big Peeper', 'moon', 4, 7, 0.88, 820, ['eye', 'bat', 'bomber'], ['bang', 1], { boss: ['peeper'] }),
  N('Goo Night', 'mars', 4, 9, 0.74, 1150, ['slime', 'imp', 'shade'], ['runes', 3]),
  N('Star Shower', 'mars', 5, 9, 0.72, 1150, ['bat', 'slime', 'bomber'], ['stars', 12], { twist: 'shower' }),
  N('Rocky March', 'mars', 4, 11, 0.42, 1900, ['golem', 'shade'], ['spells', 15], { twist: 'march' }),
  N('Rattlewing', 'mars', 5, 11, 0.85, 2100, ['slime', 'golem', 'bat'], ['bang', 2], { boss: ['rattle'] }),
  N('Snowy Menders', 'frost', 5, 13, 0.42, 2800, ['healer', 'shade', 'slime', 'imp'], ['spells', 20]),
  N('Shell Night', 'frost', 5, 14, 0.44, 3300, ['shell', 'eye', 'bat'], ['level', 8]),
  N('The Great Swarm', 'frost', 5, 14, 0.95, 3500, ['imp', 'bat', 'slime', 'bomber'], ['stars', 6], { twist: 'swarm' }),
  N('Queen Goo', 'frost', 5, 15, 0.55, 4000, ['slime', 'healer', 'shell'], ['bang', 2], { boss: ['goo'] }),
  N('Blink and Miss It', 'bloom', 5, 17, 0.5, 5400, ['blink', 'shade', 'bat'], ['runes', 5]),
  N('Darkest Night', 'bloom', 5, 18, 0.3, 6200, ['blink', 'golem', 'eye', 'shell'], ['spells', 25], { twist: 'dark' }),
  N('Double Trouble', 'bloom', 5, 18, 0.68, 6500, ['imp', 'slime', 'healer', 'bomber'], ['team', 6], { twist: 'twins', boss: ['grump', 'peeper'] }),
  N('Void Emperor', 'bloom', 6, 19, 0.36, 7400, ['shade', 'eye', 'golem', 'blink', 'healer'], ['bang', 3], { boss: ['emperor'] })
];
/** Relics you are given at the start of a later night, since the Long Night would have given you a pick after every wave. */
const giftsFor = night => Math.max(0, Math.round((night.power - 4) * 0.7));
/** The Long Night opens after this night. */
const LONG_AFTER = 3;
const planetOf = n => PLANET_ORDER[Math.floor((n - 1) / 4)];
/** The Long Night flies on to the next planet every six waves. */
const longPlanet = wave => PLANET_ORDER[Math.floor((Math.max(1, wave) - 1) / 6) % 5];
/** Foes get gentler for a pupil stuck on a night: a tenth off for each go in a row that didn't work out, down to half. */
const easing = losses => Math.max(0.5, 1 - 0.1 * (losses || 0));
const crystalsFor = (n, hard) => Math.round((10 + n) * (hard ? 1.6 : 1));
/** Extra crystals for each new star. */
const STAR_CRYSTALS = 5;
