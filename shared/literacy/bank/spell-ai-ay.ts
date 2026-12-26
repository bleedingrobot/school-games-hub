import type { BankSkill } from './bank';

/** NZC English 2026 p. 55: Spell a_e, ai and ay */
export const SPELL_AI_AY: BankSkill = {
  id: 'spell-ai-ay',
  help: { title: 'Three ways to spell long a', steps: ['ai often comes in the middle of a word.', 'ay often comes at the end of a word.', 'a, a consonant, then e also says long a, as in cake.'] },
  types: [
    { id: 'ai', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The long a sound is in the middle of the word. Think of tail.', lines: [
      'The sn__l left a silver trail.|ai|a|ay',
      'We got wet in the r__n.|ai|a|ay',
      'Hop on the tr__n to town.|ai|a|ay',
      'Please w__t for me.|ai|a|ay',
      'I will p__nt the gate blue.|ai|a|ay',
    ] },
    { id: 'ay', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The long a sound is right at the end. Think of day.', lines: [
      'Can we pl__ outside?|ay|ai|a',
      'I like the w__ you sing.|ay|ai|a',
      'The h__ is in the shed.|ay|ai|a',
      'We made a pot out of cl__.|ay|ai|a',
      'What did Koro s__ to you?|ay|ai|a',
    ] },
    { id: 'split', ask: 'Which letters finish the word?', sound: true, door: true, tip: 'This word ends with a silent letter. Think of make.', lines: [
      'We had a slice of c__.|ake|aik|ayk',
      'Mia swam in the l__.|ake|aik|ayk',
      'Sione came first in the r__.|ace|aic|ayce',
      'I shut the g__ behind me.|ate|at|ayt',
      'What is your n__?|ame|aim|aym',
    ] },
    { id: 'e-or-not', ask: 'Which word fits?', sound: true, tip: 'One word has a short a and one has a long a.', lines: [
      'I __ a card for Nan.|made|mad|mud',
      'Dad wore a red __ on his head.|cap|cape|cup',
      'We stuck it on with sticky __.|tape|tap|type',
      'I will __ a cake for Nan.|bake|back|bike',
      'Ben ate a __ from the bag.|date|dad|day',
    ] },
    { id: 'sounds-same', ask: 'Which word fits?', sound: true, tip: 'These sound the same or nearly. Think about what the word means.', lines: [
      'The dog wagged its __.|tail|tale|tall',
      'We put up the __ on the boat.|sail|sale|sell',
      'I got a letter in the __.|mail|male|meal',
      'The shop is having a big __.|sale|sail|seal',
      'Nana read me a funny __.|tale|tail|tile',
    ] },
    { id: 'long-a', ask: '', quiet: true, tip: 'Say each word out loud. In which one do you hear a long a?', lines: [
      'Which word has the long a sound?|rain|ran|run',
      'Which word has the long a sound?|cake|cat|cup',
      'Which word has the long a sound?|play|plan|plum',
      'Which word has the long a sound?|snake|snack|snap',
      'Which word has the long a sound?|paint|pant|pond',
    ] },
    { id: 'add-e', ask: '', tip: 'An e on the end can change the sound of the a.', lines: [
      'Add e to “cap”. What word do you get?|cape|cup|cop',
      'Add e to “tap”. What word do you get?|tape|tip|type',
      'Add e to “mad”. What word do you get?|made|mud|mid',
      'Add e to “man”. What word do you get?|mane|mean|moon',
      'Add e to “plan”. What word do you get?|plane|plant|plank',
    ] },
    { id: 'riddle', ask: 'Which word is it?', tip: 'Only one word has a long a sound. Say each one.', lines: [
      'You use a spade to dig and this to gather leaves.|rake|rack|rock',
      'A dog wags it when it is happy.|tail|tall|tell',
      'It is what you do with a brush and colours.|paint|pant|point',
      'It is a flat dish for your food.|plate|pleat|plot',
      'It is water that falls from the clouds.|rain|ran|run',
    ] },
  ],
};
