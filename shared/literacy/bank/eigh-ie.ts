import type { BankSkill, BankType } from './bank';

const LETTERS = { ask: 'Which letters are missing?', sound: true } satisfies Partial<BankType>;
const DOOR = { ask: 'Which letters are missing?', sound: true, door: true } satisfies Partial<BankType>;

export const EIGH_IE: BankSkill = {
  id: 'eigh-ie',
  help: { title: 'Spelling with “eigh” and “ie”', steps: ['The letters “eigh” often make the sound at the end of day.', 'In the middle of a word, “ie” often sounds like the end of bee.'] },
  types: [
    { id: 'eight', ...LETTERS, tip: 'Each word has a number in it. Think how you write the number after seven.', lines: [
      'An octopus has __t arms.|eigh|ay|ai',
      'My big cousin is __teen years old.|eigh|ay|ai',
      'Koro will turn __ty this year.|eigh|ay|ai',
      'Our class is on the __th floor.|eigh|ay|ai',
      'Ten take away two is __t.|eigh|ay|ai',
    ], why: 'This word is built on the number after seven, so it keeps that number’s spelling, “eigh”.', also: { title: 'Or try this', steps: ['Sleigh, weigh and neighbour share the same four letters for this sound.'] } },
    { id: 'weigh', ...LETTERS, tip: 'These words are about how heavy something is.', lines: [
      'Can you w__ the flour for the cake?|eigh|ay|ai',
      'The vet will w__ our puppy.|eigh|ay|ai',
      'What is the w__t of that huge pumpkin?|eigh|ay|ai',
      'Mum w__ed the baby on the scales.|eigh|ay|ai',
      'The strong man can lift heavy w__ts.|eigh|ay|ai',
    ], why: 'Words about how heavy something is use “eigh” for this sound.', also: { title: 'Or try this', steps: ['Eight, sleigh and neighbour share the same spelling for this sound.'] } },
    { id: 'neighbour', ...DOOR, tip: 'Think how you spell eight. Its first four letters make this sound.', lines: [
      'My n__bour has a cat.|eigh|ay|ai',
      'Our n__bours wave to us every morning.|eigh|ay|ai',
      'We know everyone in our n__bourhood.|eigh|ay|ai',
      'The pony n__ed at the gate.|eigh|ay|ai',
      'The horses were n__ing in the paddock.|eigh|ay|ai',
    ], why: 'This word spells the sound at the end of day with “eigh”, just as eight does.', also: { title: 'Or try this', steps: ['Sleigh, eight and weigh share the same spelling for this sound.'] } },
    { id: 'sleigh', ...LETTERS, tip: 'The gap sounds like the end of day. Which four letters can also make that sound?', lines: [
      'The sl__ slid over the snow.|eigh|ay|ie',
      'Bells jingled on the red sl__.|eigh|ay|ai',
      'The dogs pulled a sl__ across the ice.|eigh|ay|ai',
      'A long fr__t train rumbled past.|eigh|ay|ai',
      'The ship carries fr__t across the sea.|eigh|ay|ai',
    ], why: 'This is one of the words that spells the sound at the end of day with “eigh”.', also: { title: 'Or try this', steps: ['Eight, weigh and neighbour share the same spelling for this sound.'] } },
    { id: 'ie-ld', ...DOOR, tip: 'The gap sounds like the end of bee. Think how you spell the middle of piece.', lines: [
      'The knight held up a sh__ld.|ie|ee|ea',
      'The sheep are resting in the f__ld.|ie|ee|ea',
      'Cows munch grass in the green f__lds.|ie|ee|ea',
      'Our plum trees y__ld lots of fruit.|ie|ee|ea',
      'The queen can w__ld a golden sword.|ie|ee|ea',
    ], why: 'Before “ld”, the sound at the end of bee is often spelled “ie”.', also: { title: 'Or try this', steps: ['Chief, thief and piece share the same middle spelling.'] } },
    { id: 'ie-f', ...DOOR, tip: 'The gap sounds like the end of bee. Think how you spell the middle of piece.', lines: [
      'In our play, a th__f steals a pie.|ie|ee|ea',
      'The fire ch__f showed us the truck.|ie|ee|ea',
      'Mr Tana gave a br__f speech.|ie|ee|ea',
      'It was a rel__f to find my bag.|ie|ee|ea',
      'I have a strong bel__f in my team.|ie|ee|ea',
    ], why: 'Before “f”, this sound is often spelled “ie”, as it is in the middle of piece.', also: { title: 'Or try this', steps: ['Field, shield and piece share the same middle spelling.'] } },
    { id: 'ie-more', ...DOOR, tip: 'The gap sounds like the end of bee. Think how you spell the middle of chief.', lines: [
      'My n__ce is two years old.|ie|ee|ea',
      'The lion at the zoo looked f__rce.|ie|ee|ea',
      'The kids gave a shr__k of joy.|ie|ee|ea',
      'A sharp pin can p__rce the balloon.|ie|ee|ea',
      'The kind pr__st waved from the church.|ie|ee|ea',
    ], why: 'In the middle of this word, the sound is spelled “ie”, just like in chief.', also: { title: 'Or try this', steps: ['Piece, field and thief share the same middle spelling.'] } },
    { id: 'meaning', ...LETTERS, ask: 'Which letters finish the word?', tip: 'Does the gap sound like the end of day or bee? Think of a word you know with that sound.', lines: [
      'The number after seven is __t.|eigh|ay|ai',
      'To find how heavy a fish is, you w__ it.|eigh|ay|ai',
      'A person who lives next door is a n__bour.|eigh|ay|ai',
      'A person who steals things is a th__f.|ie|ee|ea',
      'A grassy place where cows graze is a f__ld.|ie|ee|ea',
      'A knight’s guard against arrows is a sh__ld.|ie|ee|ea',
    ], whys: [
      'The number after seven is spelled with “eigh” for its first sound.',
      'The word for checking how heavy something is uses “eigh”, like eight.',
      'The word for a person next door has “eigh” in its first part.',
      'In this word, the sound at the end of bee is spelled “ie”, as in chief.',
      'Before “ld”, this sound is often spelled “ie”.',
      'Before “ld”, this sound is often spelled “ie”.',
    ], also: { title: 'Or try this', steps: ['Sleigh and freight share one spelling.', 'Chief, piece and niece share another.'] } },
  ],
};
