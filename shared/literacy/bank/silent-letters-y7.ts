import type { BankSkill } from './bank';

/** NZC English 2026 p. 80: More silent letters */
export const SILENT_LETTERS_Y7: BankSkill = {
  id: 'silent-letters-y7',
  help: { title: 'Letters you do not hear', steps: ['Some words keep a letter that makes no sound, like the k in knee.', 'Say the word, then picture how it looks in a book.'] },
  types: [
    { id: 'rh-start', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The word starts with an r sound. Is there a quiet letter too?', lines: [
      'The __ino has a thick hide.|rh|wr|r',
      'We clapped along to the __ythm.|rh|wr|r',
      'Nana grows pink __ubarb by the shed.|rh|wr|r',
      'The words “cat” and “hat” __yme.|rh|wr|r',
      'A __ombus has four equal sides.|rh|wr|r',
    ] },
    { id: 'mn-end', ask: 'Which letter is missing?', sound: true, door: true, tip: 'You hear an m sound. A quiet letter may come after it.', lines: [
      'In autum__, the leaves fall.|n|m|e',
      'Add up each colum__ of numbers.|n|m|e',
      'The judge looked very solem__.|n|m|e',
      'Tall stone colum__s held up the roof.|n|m|e',
      'They will condem__ the unsafe bridge.|n|m|e',
    ] },
    { id: 'which-letter', ask: '', tip: 'Say the word slowly. Which letter in it makes no sound?', lines: [
      'Which letter is silent in “island”?|s|l|d',
      'Which letter is silent in “receipt”?|p|c|t',
      'Which letter is silent in “salmon”?|l|m|n',
      'Which letter is silent in “column”?|n|l|m',
      'Which letter is silent in “castle”?|t|c|l',
      'Which letter is silent in “sign”?|g|s|n',
    ] },
    { id: 'b-and-p', ask: 'Which letter is missing?', sound: true, door: true, tip: 'Nobody hears this letter, so picture the whole word.', lines: [
      'I dou__t it will rain today.|b|p|t',
      'Mum paid off the last of her de__t.|b|p|t',
      'The two blues have a su__tle difference.|b|p|t',
      'Keep the recei__t from the shop.|p|b|t',
      'The cu__board is full of tins.|p|b|u',
      'The ras__berry jam was sweet.|p|b|t',
    ] },
    { id: 'l-and-t', ask: 'Which letter is missing?', sound: true, door: true, tip: 'Say the word, then think how it is written.', lines: [
      'We had smoked sa__mon for tea.|l|w|u',
      'Mix the egg yo__k into the flour.|l|w|u',
      'The cow licked her new ca__f.|l|r|u',
      'We toured an old stone cas__le.|t|c|s',
      'Please lis__en to the speaker.|t|c|s',
      'The referee blew her whis__le.|t|c|s',
    ] },
    { id: 'g-and-h', ask: 'Which letter is missing?', sound: true, door: true, tip: 'Picture the word in a book. Which letter sits there without a sound?', lines: [
      'Look for the si__n to the beach.|g|j|w',
      'Priya drew a desi__n for a kite.|g|j|w',
      'We tasted food from a forei__n land.|g|j|w',
      'Please give me an __onest answer.|h|w|y',
      'Sprinkle some t__yme on the potatoes.|h|w|r',
      'The ve__icle stopped at the lights.|h|w|y',
    ] },
    { id: 'has-silent', ask: '', quiet: true, tip: 'Say each word aloud. Check that you hear every letter.', lines: [
      'Which word has a silent b?|debt|robot|cabin',
      'Which word has a silent p?|receipt|carpet|tulip',
      'Which word has a silent l?|salmon|melon|silver',
      'Which word has a silent t?|listen|winter|mister',
      'Which word has a silent g?|sign|signal|magnet',
      'Which word has a silent s?|island|insect|desert',
    ] },
    { id: 'both-silent', ask: '', quiet: true, tip: 'Check both words in each pair, one at a time.', lines: [
      'Which pair has a silent letter in both words?|debt and sign|desk and sing|dent and sign',
      'Which pair has a silent letter in both words?|autumn and island|August and inland|autumn and insect',
      'Which pair has a silent letter in both words?|castle and salmon|cactus and salad|castle and salad',
      'Which pair has a silent letter in both words?|doubt and listen|dust and listen|doubt and sister',
      'Which pair has a silent letter in both words?|honest and column|hornet and camel|honest and comet',
    ] },
  ],
};
