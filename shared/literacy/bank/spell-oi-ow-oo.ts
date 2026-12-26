import type { BankSkill } from './bank';

/** NZC English 2026 p. 55: Spell oi, oy, ou, ow and oo */
export const SPELL_OI_OW_OO: BankSkill = {
  id: 'spell-oi-ow-oo',
  help: { title: 'Two letters, one sound', steps: ['Say the word and listen for the sound.', '“oi” and “ou” often go in the middle. “oy” often ends words.', '“ow” can be in the middle or end. “oo” is in pool.'] },
  types: [
    { id: 'oi-middle', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Say the word slowly. Is the sound in the middle or at the end?', lines: [
      'I put a c__n in the slot.|oi|ow|oy',
      'Plant the seed in the s__l.|oi|oy|oo',
      'The milk will sp__l in the sun.|oi|oy|oo',
      'Can you p__nt to the door?|oi|oy|ow',
      'Please j__n our game.|oi|oy|ow',
    ], why: 'In the middle, this sound is often “oi”.', also: { title: 'Same family', steps: ['Oil, noise and boil share a spelling.', 'So do foil and voice.'] } },
    { id: 'ow-end', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Try “ow” at the end of a word. It can come before a last “l” or “n” too.', lines: [
      'The c__ ate the grass.|ow|oi|ou',
      'H__ old are you?|ow|oi|oy',
      'The dog began to gr__l at me.|ow|oi|ou',
      'The king wore a gold cr__n.|ow|oi|oy',
      'A funny cl__n did a trick.|ow|oi|ou',
    ], whys: [
      'At the end, this sound is often “ow”.',
      '“how” ends like now.',
      'Growl uses “ow” before “l”, like howl.',
      'Crown uses “ow” before “n”, like brown.',
      'Clown uses “ow” before “n”, like town.',
    ], also: { title: 'Same family', steps: ['Now, owl and down share a spelling.', 'So do wow, fowl and gown.'] } },
    { id: 'oy-end', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The sound comes at the end of the word.', lines: [
      'The b__ has a red hat.|oy|oi|ou',
      'My puppy has a new t__.|oy|oi|ou',
      'The baby laughed with j__.|oy|oi|oo',
      'I hope you enj__ the show.|oy|oi|ou',
      'A kind cowb__ fed his horse.|oy|oi|oo',
    ], why: 'At the end, this sound is usually “oy”.', also: { title: 'Same family', steps: ['Ahoy and annoy end the same way.', 'So does Roy. “oi” is rarely last.'] } },
    { id: 'moon-oo', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Think of the long sound in too.', lines: [
      'The m__n is big tonight.|oo|ow|oi',
      'I eat soup with a sp__n.|oo|oi|ow',
      'A bird sat on the r__f.|oo|oi|ow',
      'We saw a seal at the z__.|oo|oi|oy',
      'Mum made some f__d for us.|oo|oi|ow',
    ], why: 'The long sound in too is “oo” here.', also: { title: 'Same family', steps: ['Pool, zoom and boot share a spelling.', 'So do hoop, roost and tool.'] } },
    { id: 'ou-middle', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Think of the sound in the middle of out.', lines: [
      'My h__se has a blue door.|ou|oi|oo',
      'A white cl__d is in the sky.|ou|oi|oo',
      'Open your m__th wide.|ou|oi|oo',
      'The wheel is r__nd.|ou|oi|oy',
      'The drum is very l__d.|ou|oi|oy',
    ], why: 'The sound in out is often “ou” inside words.', also: { title: 'Same family', steps: ['Shout, mouse and count share a spelling.', 'So do pound and proud.'] } },
    { id: 'book-oo', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Think of the short sound in good.', lines: [
      'I read a b__k in bed.|oo|oi|ow',
      'Dad can c__k eggs.|oo|oi|ow',
      'The fire needs more w__d.|oo|oi|ow',
      'Hang your bag on the h__k.|oo|oi|ow',
      'Tama hurt his left f__t.|oo|oi|oy',
    ], why: 'The short sound, as in good, is often spelled “oo”.', also: { title: 'Same family', steps: ['Look, took and hood share a spelling.', 'So do stood and wool.'] } },
    { id: 'same-sound', ask: '', quiet: true, tip: 'Say each word aloud and listen to the sound in it.', lines: [
      'Which word has the same sound as the middle of “coin”?|boil|bowl|ball',
      'Which word has the same sound as the end of “cow”?|town|tone|torn',
      'Which word has the same sound as the end of “boy”?|toy|tie|tea',
      'Which word has the same sound as the middle of “out”?|shout|shut|short',
      'Which word has the same sound as the middle of “moon”?|room|road|rain',
    ], whys: [
      'Coin and boil have the same sound in the middle.',
      'Town has the sound that ends cow.',
      'Toy ends with the same sound as boy.',
      'Shout has the same middle sound as out.',
      'Room has the same long sound as moon.',
    ], also: { title: 'Say it apart', steps: ['Say just the sound from the first word.', 'Listen for that sound in each choice.'] } },
    { id: 'real-word', ask: 'Which word fits?', tip: 'Read each word, then try it in the sentence.', lines: [
      'The mouse ran into the __.|house|horse|hours',
      'The wise old __ said hoot.|owl|oil|ail',
      'We dug in the brown __.|soil|sail|seal',
      'Mia opened her mouth wide to __.|yawn|yarn|young',
      'A frog can croak very __.|loud|load|lead',
    ], whys: [
      'A mouse can run into a house. Hours are time.',
      'An owl says hoot. Oil is slippery.',
      'You dig in soil. A sail is on a boat.',
      'You open wide to yawn. Yarn is wool.',
      'Loud means noisy. A load is something carried.',
    ], also: { title: 'Picture it', steps: ['Make a picture of the whole sentence.', 'Which word belongs in your picture?'] } },
  ],
};
