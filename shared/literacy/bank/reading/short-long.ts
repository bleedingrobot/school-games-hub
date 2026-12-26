import type { BankSkill } from '../bank';

/** RS.Y1.WRD.PHO.P1: Short or long vowel */
export const SHORT_LONG: BankSkill = {
  id: 'short-long',
  help: { title: 'Short or long?', steps: ['A long vowel says its own name, like the a in cake.', 'A short vowel is quick, like the a in cat.', 'Say the word and hold the vowel.'] },
  types: [
    { id: 'a', ask: 'Is the a sound short or long?', hear: true, tip: 'Short is the sound in ant. Long is the sound in acorn.', lines: [
      'cake|long|short',
      'hat|short|long',
      'map|short|long',
      'rain|long|short',
      'game|long|short',
    ] },
    { id: 'e', ask: 'Is the e sound short or long?', hear: true, tip: 'Short is the sound in egg. Long is the sound in eagle.', lines: [
      'bed|short|long',
      'feet|long|short',
      'green|long|short',
      'leg|short|long',
      'sheep|long|short',
    ] },
    { id: 'i', ask: 'Is the i sound short or long?', hear: true, tip: 'Short is the sound in ink. Long is the sound in ice.', lines: [
      'bike|long|short',
      'fish|short|long',
      'kite|long|short',
      'pig|short|long',
      'milk|short|long',
    ] },
    { id: 'o', ask: 'Is the o sound short or long?', hear: true, tip: 'Short is the sound in orange. Long is the sound in open.', lines: [
      'dog|short|long',
      'boat|long|short',
      'bone|long|short',
      'sock|short|long',
      'frog|short|long',
    ] },
    { id: 'u', ask: 'Is the u sound short or long?', hear: true, tip: 'Short is the sound in up. Long is the sound in unicorn.', lines: [
      'cup|short|long',
      'cube|long|short',
      'duck|short|long',
      'tune|long|short',
      'mud|short|long',
    ] },
    { id: 'pick-long', ask: 'Which word has the same vowel sound?', hear: true, tip: 'Say the word you hear, then each word. Listen to the vowel sound.', lines: [
      'cake|rain|cat|back',
      'bike|pie|bit|big',
      'boat|bone|box|bat',
      'feet|sea|fed|fit',
      'cube|tune|cub|cup',
    ] },
    { id: 'pick-short', ask: 'Which word has the same vowel sound?', hear: true, tip: 'Say the word you hear, then each word. Listen to the vowel sound.', lines: [
      'hat|map|hate|late',
      'bed|leg|bee|seed',
      'pig|fin|pie|pine',
      'dog|pot|dough|go',
      'cup|mud|cube|cute',
    ] },
    { id: 'partners', ask: 'Tap the word you hear.', hear: true, tip: 'The e on the end changes the vowel. Which one do you hear?', lines: [
      'cap|cap|cape|cup',
      'kite|kite|kit|kick',
      'hop|hop|hope|hip',
      'pin|pin|pine|pan',
      'made|made|mad|mud',
    ] },
  ],
};
