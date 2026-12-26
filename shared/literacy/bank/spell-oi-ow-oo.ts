import type { BankSkill } from './bank';

/** NZC English 2026 p. 55: Spell oi, oy, ou, ow and oo */
export const SPELL_OI_OW_OO: BankSkill = {
  id: 'spell-oi-ow-oo',
  help: { title: 'Two letters, one sound', steps: ['Say the word and listen for the sound.', 'oi and ou often come in the middle. oy often comes at the end.', 'ow can be in the middle or at the end. oo is in moon and book.'] },
  types: [
    { id: 'oi-middle', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Say the word slowly. Is the sound in the middle or at the end?', lines: [
      'I put a c__n in the slot.|oi|ow|oy',
      'Plant the seed in the s__l.|oi|oy|oo',
      'The milk will sp__l in the sun.|oi|oy|oo',
      'Can you p__nt to the door?|oi|oy|ow',
      'Please j__n our game.|oi|oy|ow',
    ] },
    { id: 'ow-end', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Say the word slowly. Then picture it in a book.', lines: [
      'The c__ ate the grass.|ow|oi|ou',
      'H__ old are you?|ow|oi|oy',
      'The dog began to gr__l at me.|ow|oi|ou',
      'The king wore a gold cr__n.|ow|oi|oy',
      'A funny cl__n did a trick.|ow|oi|ou',
    ] },
    { id: 'oy-end', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The sound comes at the end of the word.', lines: [
      'The b__ has a red hat.|oy|oi|ou',
      'My puppy has a new t__.|oy|oi|ou',
      'The baby laughed with j__.|oy|oi|oo',
      'I hope you enj__ the show.|oy|oi|ou',
      'A kind cowb__ fed his horse.|oy|oi|oo',
    ] },
    { id: 'moon-oo', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Think of the long sound in too.', lines: [
      'The m__n is big tonight.|oo|ow|oi',
      'I eat soup with a sp__n.|oo|oi|ow',
      'A bird sat on the r__f.|oo|oi|ow',
      'We saw a seal at the z__.|oo|oi|oy',
      'Mum made some f__d for us.|oo|oi|ow',
    ] },
    { id: 'ou-middle', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Think of the sound in the middle of out.', lines: [
      'My h__se has a blue door.|ou|oi|oo',
      'A white cl__d is in the sky.|ou|oi|oo',
      'Open your m__th wide.|ou|oi|oo',
      'The wheel is r__nd.|ou|oi|oy',
      'The drum is very l__d.|ou|oi|oy',
    ] },
    { id: 'book-oo', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Think of the short sound in good.', lines: [
      'I read a b__k in bed.|oo|oi|ow',
      'Dad can c__k eggs.|oo|oi|ow',
      'The fire needs more w__d.|oo|oi|ow',
      'Hang your bag on the h__k.|oo|oi|ow',
      'Tama hurt his left f__t.|oo|oi|oy',
    ] },
    { id: 'same-sound', ask: '', quiet: true, tip: 'Say each word aloud and listen to the sound in it.', lines: [
      'Which word has the same sound as the middle of “coin”?|boil|bowl|ball',
      'Which word has the same sound as the end of “cow”?|town|tone|torn',
      'Which word has the same sound as the end of “boy”?|toy|tie|tea',
      'Which word has the same sound as the middle of “out”?|shout|shut|short',
      'Which word has the same sound as the middle of “moon”?|room|road|rain',
    ] },
    { id: 'real-word', ask: 'Which word fits?', tip: 'Read each word, then try it in the sentence.', lines: [
      'The mouse ran into the __.|house|horse|hours',
      'The wise old __ said hoot.|owl|oil|ail',
      'We dug in the brown __.|soil|sail|seal',
      'Mia opened her mouth wide to __.|yawn|yarn|young',
      'A frog can croak very __.|loud|load|lead',
    ] },
  ],
};
