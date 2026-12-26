import type { BankSkill } from '../bank';

/** RS.6M.WRD.PHO.P3: Letter names */
export const LETTER_NAMES: BankSkill = {
  id: 'letter-names',
  letters: true,
  help: { title: 'Hear it, then find it', steps: ['Listen to the letter’s name.', 'Say the name yourself.', 'Tap a letter to hear its name.'] },
  types: [
    { id: 'lower-1', ask: 'Tap the letter you hear.', hear: true, tip: 'Say the name you heard. Look at each letter slowly.', lines: [
      'm|m|s|t',
      'a|a|o|e',
      'f|f|h|l',
      'c|c|k|g',
      'r|r|n|w',
    ], whys: [
      '“m” has a stick and two humps.',
      '“a” is a ball with a stick after it.',
      '“f” is tall, curls over and has a bar.',
      '“c” is a curve with an open side.',
      '“r” is a short stick with one arm.',
    ] },
    { id: 'lower-2', ask: 'Tap the letter you hear.', hear: true, tip: 'Say the name you heard. Look at each letter slowly.', lines: [
      'i|i|u|a',
      'v|v|y|x',
      'j|j|g|i',
      'z|z|s|x',
      'q|q|k|g',
    ], whys: [
      '“i” is a short stick with a dot.',
      '“v” has two slopes that meet at the bottom.',
      '“j” has a dot and a hook going down.',
      '“z” goes across, slides down, then across again.',
      '“q” is a ball, then a stick going down.',
    ] },
    { id: 'round', ask: 'Tap the letter you hear.', hear: true, tip: 'Say the name you heard. Some look alike, so go slowly.', lines: [
      'b|b|d|p',
      'd|d|b|q',
      'p|p|q|b',
      'o|o|c|a',
      'g|g|q|j',
    ], whys: [
      'Bed starts with “b”. Its stick comes before the ball.',
      'Bed ends with “d”. Its ball comes before the stick.',
      '“p” has a stick going down, then a ball.',
      '“o” is a round ring with no gaps.',
      '“g” is round, with a tail curling under.',
    ] },
    { id: 'sound-alike', ask: 'Tap the letter you hear.', hear: true, tip: 'Listen to how the name starts and ends.', lines: [
      't|t|d|p',
      'e|e|i|a',
      'n|n|m|l',
      'k|k|j|h',
      's|s|f|x',
    ], whys: [
      'The name “t” starts with a crisp tongue tap and no buzz.',
      'The name “e” sounds like the end of me.',
      'The name “n” ends with a hum in your nose, mouth open.',
      'The name “k” starts like the word kite.',
      'The name “s” goes from “e” straight into a snake’s hiss.',
    ] },
    { id: 'tall-or-tail', ask: 'Tap the letter you hear.', hear: true, tip: 'Say the name. Where have you seen that letter?', lines: [
      'h|h|n|m',
      'y|y|v|u',
      'l|l|t|i',
      'u|u|n|v',
      'w|w|v|m',
    ], whys: [
      '“h” has a tall stick and one hump.',
      '“y” has two arms and a tail going down.',
      '“l” is one tall, straight stick.',
      '“u” is shaped like a cup.',
      '“w” has two dips. Its name starts with double.',
    ] },
    { id: 'capital-1', ask: 'Tap the letter you hear.', hear: true, tip: 'These are big letters. Think of friends’ names.', lines: [
      'm|M|N|W',
      'b|B|D|P',
      'r|R|P|K',
      'e|E|F|L',
      's|S|C|Z',
    ], whys: [
      'Big “M” has two tall sides and a dip.',
      'Big “B” has a stick and two round bumps.',
      'Big “R” has a round top and a leg.',
      'Big “E” has a stick and three arms.',
      'Big “S” curves like a snake.',
    ] },
    { id: 'capital-2', ask: 'Tap the letter you hear.', hear: true, tip: 'These are big letters. Think of friends’ names.', lines: [
      'g|G|C|Q',
      'a|A|V|H',
      't|T|F|I',
      'y|Y|X|V',
      'd|D|O|B',
    ], whys: [
      'Big “G” is a curve with a bar inside.',
      'Big “A” has two sloping sides and a bar.',
      'Big “T” has a flat top on a stick.',
      'Big “Y” has two arms on one stick.',
      'Big “D” has a stick and one big curve.',
    ] },
    { id: 'partners', ask: 'You hear a letter. Tap its big letter.', hear: true, tip: 'Think of a name starting with it. Picture it.', lines: [
      'h|H|N|K',
      'q|Q|O|G',
      'f|F|E|T',
      'j|J|U|L',
      'n|N|Z|M',
    ], whys: [
      'Big “H” is two tall sticks joined across.',
      'Big “Q” is a ring with a little tail.',
      'Big “F” is a stick with two arms.',
      'Big “J” comes down and hooks at the bottom.',
      'Big “N” is two sticks joined by a slope.',
    ] },
  ],
};
