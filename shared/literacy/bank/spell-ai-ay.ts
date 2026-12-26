import type { BankSkill } from './bank';

/** NZC English 2026 p. 55: Spell a_e, ai and ay */
export const SPELL_AI_AY: BankSkill = {
  id: 'spell-ai-ay',
  help: { title: 'Three ways to spell long “a”', steps: ['“ai” often comes in the middle of a word.', '“ay” often comes at the end of a word.', 'Long “a” can be “a” and “e” split, like cake.'] },
  types: [
    { id: 'ai', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The long “a” sound is in the middle. Think of tail.', lines: [
      'The sn__l left a silver trail.|ai|a|ay',
      'We got wet in the r__n.|ai|a|ay',
      'Hop on the tr__n to town.|ai|a|ay',
      'Please w__t for me.|ai|a|ay',
      'I will p__nt the gate blue.|ai|a|ay',
    ], why: 'In the middle, long “a” is often “ai”.', also: { title: 'Same family', steps: ['Sail, main and chain are in one family.', 'Two vowels sit side by side in each.'] } },
    { id: 'ay', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The long “a” sound is right at the end. Think of day.', lines: [
      'Can we pl__ outside?|ay|ai|a',
      'I like the w__ you sing.|ay|ai|a',
      'The h__ is in the shed.|ay|ai|a',
      'We made a pot out of cl__.|ay|ai|a',
      'What did Koro s__ to you?|ay|ai|a',
    ], why: 'At the very end, it is usually “ay”.', also: { title: 'Same family', steps: ['Stay, tray and spray end the same.', 'Today and away do too.'] } },
    { id: 'split', ask: 'Which letters finish the word?', sound: true, door: true, tip: 'This word ends with a silent letter. Think of make.', lines: [
      'We had a slice of c__.|ake|aik|ayk',
      'Mia swam in the l__.|ake|aik|ayk',
      'Sione came first in the r__.|ace|aic|ayce',
      'I shut the g__ behind me.|ate|at|ayt',
      'What is your n__?|ame|aim|aym',
    ], whys: [
      'Cake has long “a” and a quiet “e”.',
      'Lake has long “a” and a quiet “e”.',
      'Race has long “a” and a quiet “e”.',
      'Gate has long “a” and a quiet “e”.',
      'Name has long “a” and a quiet “e”.',
    ], also: { title: 'Same families', steps: ['Bake and make help with one ending.', 'Face, late and same help with others.'] } },
    { id: 'e-or-not', ask: 'Which word fits?', sound: true, tip: 'Which word makes sense? Then check how its “a” sounds.', lines: [
      'I __ a card for Nan.|made|mad|mud',
      'Dad wore a red __ on his head.|cap|cape|cup',
      'We stuck it on with sticky __.|tape|tap|type',
      'I will __ a cake for Nan.|bake|back|bike',
      'Ben ate a __ from the bag.|date|dad|day',
    ], whys: [
      'I made a card. Long “a” needs the quiet “e”.',
      'A cap goes on a head. A cape hangs on your back.',
      'Sticky tape has a long “a”. To tap is to knock.',
      'You bake a cake. Your back is behind you.',
      'A date is a sweet fruit you can eat.',
    ], also: { title: 'The quiet “e”', steps: ['Compare hat with hate, and fat with fate.', 'The “e” changes what the “a” says.'] } },
    { id: 'sounds-same', ask: 'Which word fits?', sound: true, tip: 'Where have you seen each spelling? What was it about?', lines: [
      'The dog wagged its __.|tail|tale|tall',
      'We put up the __ on the boat.|sail|sale|sell',
      'I got a letter in the __.|mail|male|meal',
      'The shop is having a big __.|sale|sail|seal',
      'Nana read me a funny __.|tale|tail|tile',
    ], whys: [
      'A dog’s tail has “ai”. A tale is a story.',
      'A boat’s sail has “ai”. A sale is cheap selling.',
      'Letters are mail. A male is a man or boy.',
      'A shop sale has “a” and quiet “e”.',
      'A tale is a story. A tail is on an animal.',
    ], clues: [
      'The wagging part of an animal uses “ai”, like paint.',
      'The cloth that catches wind uses “ai”, like rain.',
      'Letters in the post use “ai”, like train.',
      'The word for cheap selling has “a” and “e” split, like cake.',
      'The word for a story has “a” and “e” split, like made.',
    ], also: { title: 'Two spellings', steps: ['A plain is flat land. A plane flies.', 'Link each spelling to its own picture.'] } },
    { id: 'long-a', ask: '', quiet: true, tip: 'Say each word. Which one has a long “a”?', lines: [
      'Which word has the long a sound?|rain|ran|run',
      'Which word has the long a sound?|cake|cat|cup',
      'Which word has the long a sound?|play|plan|plum',
      'Which word has the long a sound?|snake|snack|snap',
      'Which word has the long a sound?|paint|pant|pond',
    ], whys: [
      'Rain has “ai”, which says long “a”.',
      'Cake has a quiet “e”, so the “a” is long.',
      'Play ends in “ay”, which says long “a”.',
      'Snake has a quiet “e”, so the “a” is long.',
      'Paint has “ai”, which says long “a”.',
    ], also: { title: 'Spot the clues', steps: ['Look for “ai” or “ay” in a word.', 'Or look for a quiet “e” at the end.'] } },
    { id: 'add-e', ask: '', tip: 'An “e” on the end can change the “a” sound.', lines: [
      'Add e to “cap”. What word do you get?|cape|cup|cop',
      'Add e to “tap”. What word do you get?|tape|tip|type',
      'Add e to “mad”. What word do you get?|made|mud|mid',
      'Add e to “man”. What word do you get?|mane|mean|moon',
      'Add e to “plan”. What word do you get?|plane|plant|plank',
    ], whys: [
      'The quiet “e” turns short “a” in cap to long.',
      'The quiet “e” turns short “a” in tap to long.',
      'The quiet “e” turns short “a” in mad to long.',
      'The quiet “e” turns short “a” in man to long.',
      'The quiet “e” turns short “a” in plan to long.',
    ], also: { title: 'Keep the letters', steps: ['Keep every old letter. Put “e” last.', 'Then say the “a” by its name.'] } },
    { id: 'riddle', ask: 'Which word is it?', tip: 'Only one word has a long “a”. Say each one.', lines: [
      'You use a spade to dig and this to gather leaves.|rake|rack|rock',
      'A dog wags it when it is happy.|tail|tall|tell',
      'It is what you do with a brush and colours.|paint|pant|point',
      'It is a flat dish for your food.|plate|pleat|plot',
      'It is water that falls from the clouds.|rain|ran|run',
    ], whys: [
      'You gather leaves with a rake. A rack holds things.',
      'A happy dog wags its tail. Tall means high.',
      'You paint with a brush. To point is to show.',
      'Food goes on a plate. A pleat is a fold.',
      'Rain falls from clouds. To run is to go fast.',
    ], also: { title: 'Three spellings', steps: ['Grape, snail and hay all say long “a”.', 'Look for one of those patterns.'] } },
  ],
};
