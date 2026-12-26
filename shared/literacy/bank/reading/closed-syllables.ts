import type { BankSkill } from '../bank';

/** RS.Y1.WRD.DEC.P4: Two-beat words */
export const CLOSED_SYLLABLES: BankSkill = {
  id: 'closed-syllables',
  help: { title: 'Read it in two bits', steps: ['Cover the end and read the first beat.', 'Read the second beat.', 'Join the two beats together.'] },
  types: [
    { id: 'start-same', ask: 'Tap the word you hear.', hear: true, tip: 'They start the same. Read the second beat.', lines: [
      'picnic|picnic|picket|pickle',
      'rabbit|rabbit|rapid|rabble',
      'magnet|magnet|magpie|magic',
      'napkin|napkin|napping|nappies',
      'basket|basket|basil|bashful',
    ], whys: [
      'Pic, nic. It ends with nic.',
      'Rab, bit. It has “bb” and ends “it”.',
      'Mag, net. It ends with net.',
      'Nap, kin. It ends with kin.',
      'Bas, ket. It ends with ket.',
    ] },
    { id: 'end-same', ask: 'Tap the word you hear.', hear: true, tip: 'Read the first beat with care, then the second.', lines: [
      'sunset|sunset|upset|reset',
      'robin|robin|cabin|raisin',
      'kitten|kitten|mitten|button',
      'tennis|tennis|dentist|finish',
      'pumpkin|pumpkin|napkin|pumping',
    ], whys: [
      'Sun, set. It starts with sun.',
      'Rob, in. It starts with rob.',
      'Kit, ten. It starts with “k”.',
      'Ten, nis. It starts with ten.',
      'Pump, kin. It has “pump” first and then “kin”.',
    ] },
    { id: 'look-alike', ask: 'Tap the word you hear.', hear: true, tip: 'Read every letter, right to the end.', lines: [
      'rapid|rapid|rabbit|robin',
      'panic|panic|picnic|plastic',
      'comic|comic|comet|common',
      'melon|melon|lemon|mellow',
      'hidden|hidden|hitting|hotdog',
    ], whys: [
      'It has one “p” and ends in “id”.',
      'It starts “pan” and ends “ic”.',
      'It ends with “ic”. Comet ends “et”.',
      'It starts with “m”. Lemon starts “l”.',
      'It has “dd” and ends with “en”.',
    ] },
    { id: 'animals', ask: 'Tap the word you hear.', hear: true, tip: 'Read the first beat, then the second.', lines: [
      'puppet|puppet|puppy|pocket',
      'insect|insect|inset|invent',
      'dragon|dragon|wagon|drag',
      'goblin|goblin|cobweb|robin',
      'muffin|muffin|puffin|mutton',
    ], whys: [
      'Pup, pet. It starts with “pup” and ends with “et”.',
      'In, sect. It ends with “ct”.',
      'Drag, on. It starts with “dr” and ends with “on”.',
      'Gob, lin. It starts with “g”.',
      'Muf, fin. It starts with “m” and ends with “in”.',
    ] },
    { id: 'at-home', ask: 'Tap the word you hear.', hear: true, tip: 'Read the first beat, then the second.', lines: [
      'blanket|blanket|basket|bucket',
      'button|button|bitten|batten',
      'cotton|cotton|cutting|carton',
      'pocket|pocket|packet|picket',
      'cabin|cabin|cabbage|captain',
    ], whys: [
      'Blan, ket. It starts with “bl”.',
      'But, ton. It has “u” then “on”.',
      'Cot, ton. It has “o” in both beats.',
      'Pock, et. It has “o” then “e”.',
      'Cab, in. It starts with “cab” and ends with “in”.',
    ] },
    { id: 'first-half', ask: 'You hear a word. Which is its first beat?', hear: true, tip: 'Say the word slowly. Stop after one beat.', lines: [
      'sunset|sun|set|sum',
      'napkin|nap|kin|nip',
      'upset|up|set|us',
      'velvet|vel|vet|vol',
      'hotdog|hot|dog|hut',
    ], whys: [
      'Sun, set. Sun is said first.',
      'Nap, kin. Nap is said first.',
      'Up, set. Up is said first.',
      'Vel, vet. Vel is said first.',
      'Hot, dog. Hot is said first.',
    ] },
    { id: 'last-half', ask: 'You hear a word. Which is its second beat?', hear: true, tip: 'Say the word slowly. What comes last?', lines: [
      'picnic|nic|pic|nap',
      'cobweb|web|cob|wet',
      'sunhat|hat|sun|hut',
      'laptop|top|lap|tap',
      'uphill|hill|up|hall',
    ], whys: [
      'Pic, nic. Nic is said last.',
      'Cob, web. Web is said last.',
      'Sun, hat. Hat is said last.',
      'Lap, top. Top is said last.',
      'Up, hill. Hill is said last.',
    ] },
    { id: 'doing', ask: 'Tap the word you hear.', hear: true, tip: 'Read each beat with care, right to the end.', lines: [
      'finish|finish|fishing|furnish',
      'visit|visit|visor|vivid',
      'invent|invent|insect|invite',
      'admit|admit|adding|armpit',
      'collect|collect|correct|connect',
    ], whys: [
      'Fin, ish. It starts with “fin” and ends with “ish”.',
      'Vis, it. It ends with “it”.',
      'In, vent. It ends with vent.',
      'Ad, mit. It ends with mit.',
      'Col, lect. It has “ll” in the middle.',
    ] },
  ],
};
