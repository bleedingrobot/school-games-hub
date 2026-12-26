import type { BankSkill } from '../bank';

/** RS.6M.WRD.PHO.P3: Letter names */
export const LETTER_NAMES: BankSkill = {
  id: 'letter-names',
  help: { title: 'Hear it, then find it', steps: ['Listen to the letter’s name.', 'Say the name yourself.', 'Look at each letter, then tap.'] },
  types: [
    { id: 'lower-1', ask: 'Tap the letter you hear.', hear: true, tip: 'Trace each letter with your finger. Which one has that name?', lines: [
      'm|m|s|t',
      'a|a|o|e',
      'f|f|h|l',
      'c|c|k|g',
      'r|r|n|w',
    ] },
    { id: 'lower-2', ask: 'Tap the letter you hear.', hear: true, tip: 'Trace each letter with your finger. Which one has that name?', lines: [
      'i|i|u|a',
      'v|v|y|x',
      'j|j|g|i',
      'z|z|s|x',
      'q|q|k|g',
    ] },
    { id: 'round', ask: 'Tap the letter you hear.', hear: true, tip: 'Look closely at the shape. Which way does it face?', lines: [
      'b|b|d|p',
      'd|d|b|q',
      'p|p|q|b',
      'o|o|c|a',
      'g|g|q|j',
    ] },
    { id: 'sound-alike', ask: 'Tap the letter you hear.', hear: true, tip: 'Listen to the whole name, right to the end.', lines: [
      't|t|d|p',
      'e|e|i|a',
      'n|n|m|l',
      'k|k|j|h',
      's|s|f|x',
    ] },
    { id: 'tall-or-tail', ask: 'Tap the letter you hear.', hear: true, tip: 'Look at the shape. Is it tall, round or pointy?', lines: [
      'h|h|n|m',
      'y|y|v|u',
      'l|l|t|i',
      'u|u|n|v',
      'w|w|v|m',
    ] },
    { id: 'capital-1', ask: 'Tap the letter you hear.', hear: true, tip: 'These are big letters. Say each name.', lines: [
      'm|M|N|W',
      'b|B|D|P',
      'r|R|P|K',
      'e|E|F|L',
      's|S|C|Z',
    ] },
    { id: 'capital-2', ask: 'Tap the letter you hear.', hear: true, tip: 'These are big letters. Say each name.', lines: [
      'g|G|C|Q',
      'a|A|V|H',
      't|T|F|I',
      'y|Y|X|V',
      'd|D|O|B',
    ] },
    { id: 'partners', ask: 'You hear a letter. Tap its big letter.', hear: true, tip: 'Think of the small letter first. What does its big partner look like?', lines: [
      'h|H|N|K',
      'q|Q|O|G',
      'f|F|E|T',
      'j|J|U|L',
      'n|N|Z|M',
    ] },
  ],
};
