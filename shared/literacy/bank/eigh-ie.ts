import type { BankSkill, BankType } from './bank';

const LETTERS = { ask: 'Which letters are missing?', sound: true } satisfies Partial<BankType>;
const DOOR = { ask: 'Which letters are missing?', sound: true, door: true } satisfies Partial<BankType>;

export const EIGH_IE: BankSkill = {
  id: 'eigh-ie',
  help: { title: 'Spelling with eigh and ie', steps: ['eigh often says ay, like in eight.', 'ie in the middle of a word often says ee, like in field.'] },
  types: [
    { id: 'eight', ...LETTERS, tip: 'This is about a number. Think how you write eight.', lines: [
      'An octopus has __t arms.|eigh|ay|ai',
      'My big cousin is __teen years old.|eigh|ay|ai',
      'Koro will turn __ty this year.|eigh|ay|ai',
      'Our class is on the __th floor.|eigh|ay|ai',
      'Ten take away two is __t.|eigh|ay|ai',
    ] },
    { id: 'weigh', ...LETTERS, tip: 'These words are about how heavy something is.', lines: [
      'Can you w__ the flour for the cake?|eigh|ay|ai',
      'The vet will w__ our puppy.|eigh|ay|ai',
      'What is the w__t of that huge pumpkin?|eigh|ay|ai',
      'Mum w__ed the baby on the scales.|eigh|ay|ai',
      'The strong man can lift heavy w__ts.|eigh|ay|ai',
    ] },
    { id: 'neighbour', ...DOOR, tip: 'Think of the letters in eight. The same four make this sound.', lines: [
      'My n__bour has a cat.|eigh|ay|ai',
      'Our n__bours wave to us every morning.|eigh|ay|ai',
      'We know everyone in our n__bourhood.|eigh|ay|ai',
      'The pony n__ed at the gate.|eigh|ay|ai',
      'The horses were n__ing in the paddock.|eigh|ay|ai',
    ] },
    { id: 'sleigh', ...LETTERS, tip: 'The gap says ay. Which four letters can make that sound?', lines: [
      'The sl__ slid over the snow.|eigh|ay|ie',
      'Bells jingled on the red sl__.|eigh|ay|ai',
      'The dogs pulled a sl__ across the ice.|eigh|ay|ai',
      'A long fr__t train rumbled past.|eigh|ay|ai',
      'The ship carries fr__t across the sea.|eigh|ay|ai',
    ] },
    { id: 'ie-ld', ...DOOR, tip: 'The gap says ee, and ld comes next. Think of field.', lines: [
      'The knight held up a sh__ld.|ie|ee|ea',
      'The sheep are resting in the f__ld.|ie|ee|ea',
      'Cows munch grass in the green f__lds.|ie|ee|ea',
      'Our plum trees y__ld lots of fruit.|ie|ee|ea',
      'The queen can w__ld a golden sword.|ie|ee|ea',
    ] },
    { id: 'ie-f', ...DOOR, tip: 'The gap says ee, and f comes next. Which two letters are usual here?', lines: [
      'In our play, a th__f steals a pie.|ie|ee|ea',
      'The fire ch__f showed us the truck.|ie|ee|ea',
      'Mr Tana gave a br__f speech.|ie|ee|ea',
      'It was a rel__f to find my bag.|ie|ee|ea',
      'I have a strong bel__f in my team.|ie|ee|ea',
    ] },
    { id: 'ie-more', ...DOOR, tip: 'The gap says ee in the middle of the word. Think of chief.', lines: [
      'My n__ce is two years old.|ie|ee|ea',
      'The lion at the zoo looked f__rce.|ie|ee|ea',
      'The kids gave a shr__k of joy.|ie|ee|ea',
      'A sharp pin can p__rce the balloon.|ie|ee|ea',
      'The kind pr__st waved from the church.|ie|ee|ea',
    ] },
    { id: 'meaning', ...LETTERS, ask: 'Which letters finish the word?', tip: 'Say the whole word, then picture how it looks in a book.', lines: [
      'The number after seven is __t.|eigh|ay|ai',
      'To find how heavy a fish is, you w__ it.|eigh|ay|ai',
      'A person who lives next door is a n__bour.|eigh|ay|ai',
      'A person who steals things is a th__f.|ie|ee|ea',
      'A grassy place where cows graze is a f__ld.|ie|ee|ea',
      'A knight’s guard against arrows is a sh__ld.|ie|ee|ea',
    ] },
  ],
};
