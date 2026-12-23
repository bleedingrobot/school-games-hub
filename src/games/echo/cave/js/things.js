/** Echo Cave's numbers and names outside the caves: bat friends, squeaks, lost pups, fireflies and Moon Run. */
export const glowTime = 20;
/** Moon Run opens after this cave. */
export const RUN_AFTER = 4;
export const MOON = { start: 60, most: 120, gem: 6, relight: 30 };
/** Seconds a finished cave adds: more for a long cave, a little less each time. */
export const moonFor = (answer, done) => Math.round((8 + answer.time * 1.2) * Math.max(0.5, 1 - done * 0.03));

/** Pip is free; the others each need one right answer, after a cave. */
export const FRIENDS = [
  { id: 'pip', name: 'Pip', fur: '#d98a55', belly: '#ffdcb5', wing: '#a8543a', ear: '#ffb59c' },
  { id: 'minty', name: 'Minty', after: 2, fur: '#63c7a4', belly: '#e4fff0', wing: '#2f8a76', ear: '#c9ffe4', extra: 'leaf' },
  { id: 'bubbles', name: 'Bubbles', after: 6, fur: '#6fb4e8', belly: '#e6f6ff', wing: '#3f78b8', ear: '#d2ecff', extra: 'goggles' },
  { id: 'rosie', name: 'Rosie', after: 10, fur: '#f08fb0', belly: '#ffeaf1', wing: '#b8507a', ear: '#ffd6e4', extra: 'bow' },
  { id: 'zap', name: 'Zap', after: 16, fur: '#b9c4cf', belly: '#eef6fb', wing: '#6d7f92', ear: '#8ff0ff', extra: 'robot' },
  { id: 'boo', name: 'Boo', after: 22, fur: '#f4f1ff', belly: '#ffffff', wing: '#bdb2ec', ear: '#dcd3ff', extra: 'ghost' },
  { id: 'king', name: 'King Bat', after: 30, fur: '#7a55c8', belly: '#e7d8ff', wing: '#4b2f8f', ear: '#ffd35c', extra: 'crown' },
];

/** Squeaks change the colour and the sound of the rings. `voice`: from, to (Hz) and the kind of wave. */
export const SQUEAKS = [
  { id: 'plain', name: 'Pip squeak', cost: 0, ring: ['#ffe3c2'], voice: [1500, 2300, 'sine'] },
  { id: 'mint', name: 'Mint chirp', cost: 60, ring: ['#8ff5cb'], voice: [1100, 2600, 'triangle'] },
  { id: 'berry', name: 'Berry hoot', cost: 120, ring: ['#ff9ab8'], voice: [620, 880, 'sine'] },
  { id: 'fizz', name: 'Bubble pop', cost: 200, ring: ['#8fdcff'], voice: [500, 2100, 'sine'], dots: [2, 11] },
  { id: 'gold', name: 'Golden trill', cost: 320, ring: ['#ffd54a'], voice: [1760, 1980, 'triangle'], trill: true },
  { id: 'laser', name: 'Zappy laser', cost: 500, ring: ['#7cff6b'], voice: [2600, 320, 'square'], dots: [16, 10] },
  { id: 'party', name: 'Rainbow song', cost: 700, ring: ['#ff8a8a', '#ffd06b', '#a4f28a', '#8ad8ff', '#d2a1ff'], voice: [900, 1800, 'triangle'], trill: true },
];

/** The 12 lost pups, in the order of their caves. */
export const PUPS = ['Biscuit', 'Dot', 'Fern', 'Pebble', 'Mango', 'Bean', 'Crumpet', 'Noodle', 'Plum', 'Cocoa', 'Pickle', 'Moonpie'].map((name, i) => {
  const [fur, belly, wing] = [['#c98d5e', '#ffe2bd', '#8f5534'], ['#6d7d8f', '#dfe9f2', '#44525f'], ['#8fc36a', '#ecffd8', '#4f8741'], ['#a9a29a', '#f0ece6', '#6f6860'], ['#ffb052', '#fff0cf', '#cf7424'], ['#9a6a48', '#f2d5b8', '#64402a'],
    ['#e8c07a', '#fff5dc', '#ad8440'], ['#ffd97a', '#fffbe2', '#c9992e'], ['#a874c4', '#f3e0ff', '#6c3f8c'], ['#7a5140', '#e6c5b0', '#4b2c20'], ['#6fbf8e', '#e2ffec', '#35805a'], ['#b8c8f2', '#f6f9ff', '#7787c4']][i];
  return { name, fur, belly, wing, ear: belly };
});

/** Fireflies for a finished cave. */
export const beamsFor = (bits, fresh) => 5 + 5 * [1, 2, 4].filter((b) => bits & b).length + 10 * [1, 2, 4].filter((b) => fresh & b).length;
/** Squeaks allowed for the third star, from the solver's way through (it knows the cave; a pupil has to find it). */
export const goalOf = (answer) => Math.max(answer.least + 1, Math.round(answer.time / 5));

/** The colours of each place: rock, its darker patches, the lit edge, the wall's face, its cracks, the floor and its marks. */
export const LOOK = [
  { rock: '#7c3a3c', dark: '#5e2a34', rim: '#e79a72', face: '#b4583f', line: '#8f4038', floor: '#2b7078', marks: ['#368691', '#235d66', '#2f7a80'], stone: '#8fc3bd', deep: '#1b4a53' },
  { rock: '#2c5266', dark: '#1e3b4d', rim: '#7fd0cf', face: '#38708a', line: '#285468', floor: '#7a5a48', marks: ['#8c6a55', '#69493a', '#80604e'], stone: '#d3b79a', deep: '#4b3327' },
  { rock: '#4e2f6b', dark: '#3a2152', rim: '#d79bf0', face: '#7a4a9e', line: '#5b357a', floor: '#33507f', marks: ['#3d6094', '#294268', '#38588a'], stone: '#a9c1ea', deep: '#1e3152' },
  { rock: '#5a4a24', dark: '#443718', rim: '#f0cf6a', face: '#8a6e30', line: '#695222', floor: '#8a4152', marks: ['#a04e62', '#743443', '#934759'], stone: '#f0b8b0', deep: '#582531' },
  { rock: '#2f5a34', dark: '#214426', rim: '#b4e07a', face: '#4a8444', line: '#366532', floor: '#75653a', marks: ['#877646', '#61532d', '#7d6c40'], stone: '#dccf9a', deep: '#463b1d' },
  { rock: '#4a5a80', dark: '#364366', rim: '#e4efff', face: '#7085b0', line: '#546790', floor: '#264a6e', marks: ['#2f5a84', '#1d3b5a', '#2a527a'], stone: '#c2d8f0', deep: '#142b44' },
];
