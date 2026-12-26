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
    ] },
    { id: 'end-same', ask: 'Tap the word you hear.', hear: true, tip: 'Read the first beat with care, then the second.', lines: [
      'sunset|sunset|upset|reset',
      'robin|robin|cabin|raisin',
      'kitten|kitten|mitten|button',
      'tennis|tennis|dentist|finish',
      'pumpkin|pumpkin|napkin|pumping',
    ] },
    { id: 'look-alike', ask: 'Tap the word you hear.', hear: true, tip: 'Read every letter, right to the end.', lines: [
      'rapid|rapid|rabbit|robin',
      'panic|panic|picnic|plastic',
      'comic|comic|comet|common',
      'melon|melon|lemon|mellow',
      'hidden|hidden|hitting|hotdog',
    ] },
    { id: 'animals', ask: 'Tap the word you hear.', hear: true, tip: 'Read the first beat, then the second.', lines: [
      'puppet|puppet|puppy|pocket',
      'insect|insect|inset|invent',
      'dragon|dragon|wagon|drag',
      'goblin|goblin|cobweb|robin',
      'muffin|muffin|puffin|mutton',
    ] },
    { id: 'at-home', ask: 'Tap the word you hear.', hear: true, tip: 'Read the first beat, then the second.', lines: [
      'blanket|blanket|basket|bucket',
      'button|button|bitten|batten',
      'cotton|cotton|cutting|carton',
      'pocket|pocket|packet|picket',
      'cabin|cabin|cabbage|captain',
    ] },
    { id: 'first-half', ask: 'You hear a word. Which is its first beat?', hear: true, tip: 'Say the word slowly. Stop after one beat.', lines: [
      'sunset|sun|set|sum',
      'napkin|nap|kin|nip',
      'upset|up|set|us',
      'velvet|vel|vet|vol',
      'hotdog|hot|dog|hut',
    ] },
    { id: 'last-half', ask: 'You hear a word. Which is its second beat?', hear: true, tip: 'Say the word slowly. What comes last?', lines: [
      'picnic|nic|pic|nap',
      'cobweb|web|cob|wet',
      'sunhat|hat|sun|hut',
      'laptop|top|lap|tap',
      'uphill|hill|up|hall',
    ] },
    { id: 'doing', ask: 'Tap the word you hear.', hear: true, tip: 'Read each beat with care, right to the end.', lines: [
      'finish|finish|fishing|furnish',
      'visit|visit|visor|vivid',
      'invent|invent|insect|invite',
      'admit|admit|adding|armpit',
      'collect|collect|correct|connect',
    ] },
  ],
};
