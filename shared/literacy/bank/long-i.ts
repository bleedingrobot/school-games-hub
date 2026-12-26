import type { BankSkill, BankType } from './bank';

const LETTERS = { ask: 'Which letters are missing?', sound: true, door: true } satisfies Partial<BankType>;

export const LONG_I: BankSkill = {
  id: 'long-i',
  help: { title: 'Three ways to spell the long i sound', steps: ['Long i says its own name, like in ice.', 'It can be igh (light), y (my) or ie (lie).'] },
  types: [
    { id: 'ight', ...LETTERS, tip: 'Is there a t straight after the gap? Think of a word that rhymes, like light.', lines: [
      'The sun is br__t today.|igh|ie|y',
      'Turn off the l__t before bed.|igh|ie|y',
      'We looked at the stars last n__t.|igh|ie|y',
      'My new shoes are too t__t.|igh|ie|y',
      'The kn__t rode a white horse.|igh|ie|y',
      'Our fl__t to Fiji left at noon.|igh|ie|y',
    ] },
    { id: 'igh-long', ...LETTERS, tip: 'Look for a smaller word you know inside the long word.', lines: [
      'We are having pizza ton__t.|igh|ie|y',
      'The l__tning lit up the sky.|igh|ie|y',
      'The loud bang fr__tened the cat.|igh|ie|y',
      'Trucks zoomed along the h__way.|igh|ie|y',
      'Plants need sunl__t to grow.|igh|ie|y',
      'The clock struck midn__t.|igh|ie|y',
    ] },
    { id: 'y-short', ...LETTERS, tip: 'Is the long i sound the very last thing in a short word? Think of my and by.', lines: [
      'A kererū can fl__.|y|igh|ie',
      'The sk__ is full of clouds.|y|igh|ie',
      'The baby began to cr__.|y|igh|ie',
      'Hang the towels up to dr__.|y|igh|ie',
      'Dad will fr__ the eggs.|y|igh|ie',
      'I will tr__ to climb that tree.|y|igh|ie',
    ] },
    { id: 'y-more', ...LETTERS, tip: 'Is the long i sound the very last thing in the word? Think of fly and sky.', lines: [
      'Do you know wh__ the bus is late?|y|igh|ie',
      'The new boy is a bit sh__.|y|igh|ie',
      'The sp__ hid behind the door.|y|igh|ie',
      'The little fox was very sl__.|y|igh|ie',
      'I had to repl__ to the letter.|y|igh|ie',
      'My birthday is in Jul__.|y|igh|ie',
    ] },
    { id: 'ie-short', ...LETTERS, tip: 'Only a few short words end this way. Think of lie.', lines: [
      'I ate a slice of apple p__.|ie|y|igh',
      'Can you t__ your shoelaces?|ie|y|igh',
      'Dad wore a blue neckt__ to the wedding.|ie|y|igh',
      'The magp__ swooped at my hat.|ie|y|igh',
      'Please unt__ the rope on the boat.|ie|y|igh',
    ] },
    { id: 'ie-ending', ...LETTERS, tip: 'When y words like cry and fly grow a new ending, the y changes. What does it change to?', lines: [
      'The baby cr__d all night.|ie|y|igh',
      'She tr__d on a red hat.|ie|y|igh',
      'I dr__d the plates after tea.|ie|y|igh',
      'The plane fl__s over our house.|ie|y|igh',
      'We ate fish and fr__d rice.|ie|y|igh',
      'Three sp__s hid in the bush.|ie|y|igh',
    ] },
    { id: 'same-as', ask: '', tip: 'Say each word, then look at the letters that make the long i sound.', lines: [
      'Which word spells long i the same way as “light”?|fight|pie|sky',
      'Which word spells long i the same way as “my”?|why|tie|high',
      'Which word spells long i the same way as “pie”?|tie|fly|night',
      'Which word spells long i the same way as “cry”?|spy|lie|right',
      'Which word spells long i the same way as “high”?|sight|try|tie',
      'Which word spells long i the same way as “lie”?|pie|by|bright',
    ] },
    { id: 'meaning', ...LETTERS, ask: 'Which letters finish the word?', door: false, tip: 'Say the word out loud first, then picture how it looks in a book.', lines: [
      'Not low is h__.|igh|y|ie',
      'Not left is r__t.|igh|y|ie',
      'Not wet is dr__.|y|igh|ie',
      'Not daytime is n__ttime.|igh|y|ie',
      'To say something untrue is to tell a l__.|ie|y|igh',
      'A long breath out is a s__.|igh|y|ie',
    ] },
  ],
};
