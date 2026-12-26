import type { BankSkill } from '../bank';

/** RS.Y1.WRD.PHO.P1: Short or long vowel */
export const SHORT_LONG: BankSkill = {
  id: 'short-long',
  help: { title: 'Short or long?', steps: ['A long vowel says its name, like “a” in cake.', 'A short vowel is quick, like “a” in cat.', 'Say the word and hold the vowel.'] },
  types: [
    { id: 'a', ask: 'Is the a sound short or long?', hear: true, tip: 'Short is the sound in ant. Long is the sound in acorn.', lines: [
      'cake|long|short',
      'hat|short|long',
      'map|short|long',
      'rain|long|short',
      'game|long|short',
    ], whys: [
      'In cake, “a” says its own name.',
      'In hat, “a” is quick, like in ant.',
      'In map, “a” is quick, like in ant.',
      'In rain, you hear the name of “a”.',
      'In game, “a” says its own name.',
    ] },
    { id: 'e', ask: 'Is the e sound short or long?', hear: true, tip: 'Short is the sound in egg. Long is the sound in eagle.', lines: [
      'bed|short|long',
      'feet|long|short',
      'green|long|short',
      'leg|short|long',
      'sheep|long|short',
    ], whys: [
      'In bed, “e” is quick, like in egg.',
      'In feet, you hear the name of “e”.',
      'In green, you hear the name of “e”.',
      'In leg, “e” is quick, like in egg.',
      'In sheep, you hear the name of “e”.',
    ] },
    { id: 'i', ask: 'Is the i sound short or long?', hear: true, tip: 'Short is the sound in ink. Long is the sound in ice.', lines: [
      'bike|long|short',
      'fish|short|long',
      'kite|long|short',
      'pig|short|long',
      'milk|short|long',
    ], whys: [
      'In bike, “i” says its own name.',
      'In fish, “i” is quick, like in ink.',
      'In kite, “i” says its own name.',
      'In pig, “i” is quick, like in ink.',
      'In milk, “i” is quick, like in ink.',
    ] },
    { id: 'o', ask: 'Is the o sound short or long?', hear: true, tip: 'Short is the sound in orange. Long is the sound in open.', lines: [
      'dog|short|long',
      'boat|long|short',
      'bone|long|short',
      'sock|short|long',
      'frog|short|long',
    ], whys: [
      'In dog, “o” is quick, like in orange.',
      'In boat, you hear the name of “o”.',
      'In bone, “o” says its own name.',
      'In sock, “o” is quick, like in orange.',
      'In frog, “o” is quick, like in orange.',
    ] },
    { id: 'u', ask: 'Is the u sound short or long?', hear: true, tip: 'Short is the sound in up. Long is the sound in unicorn.', lines: [
      'cup|short|long',
      'cube|long|short',
      'duck|short|long',
      'tune|long|short',
      'mud|short|long',
    ], whys: [
      'In cup, “u” is quick, like in up.',
      'In cube, “u” says its own name.',
      'In duck, “u” is quick, like in up.',
      'In tune, “u” says its own name.',
      'In mud, “u” is quick, like in up.',
    ] },
    { id: 'pick-long', ask: 'Which word has the same vowel sound?', hear: true, tip: 'Say the word you hear, then each word. Listen to the vowel sound.', lines: [
      'cake|rain|cat|back',
      'bike|pie|bit|big',
      'boat|bone|box|bat',
      'feet|sea|fed|fit',
      'cube|tune|cub|cup',
    ], whys: [
      'Cake and rain both say the name “a”.',
      'Bike and pie both say the name “i”.',
      'Boat and bone both say the name “o”.',
      'Feet and sea both say the name “e”.',
      'Cube and tune both say the name “u”.',
    ] },
    { id: 'pick-short', ask: 'Which word has the same vowel sound?', hear: true, tip: 'Say the word you hear, then each word. Listen to the vowel sound.', lines: [
      'hat|map|hate|late',
      'bed|leg|bee|seed',
      'pig|fin|pie|pine',
      'dog|pot|dough|go',
      'cup|mud|cube|cute',
    ], whys: [
      'Hat and map both have a quick “a”.',
      'Bed and leg both have a quick “e”.',
      'Pig and fin both have a quick “i”.',
      'Dog and pot both have a quick “o”.',
      'Cup and mud both have a quick “u”.',
    ] },
    { id: 'partners', ask: 'Tap the word you hear.', hear: true, tip: 'An “e” on the end often changes the vowel. Listen.', lines: [
      'cap|cap|cape|cup',
      'kite|kite|kit|kick',
      'hop|hop|hope|hip',
      'pin|pin|pine|pan',
      'made|made|mad|mud',
    ], whys: [
      'Cap has a quick “a” and no “e” after.',
      'Kite says the name “i”. Kit is quick.',
      'Hop has a quick “o”. Hope says the name “o”.',
      'Pin has a quick “i”. Pine says the name “i”.',
      'Made says the name “a”. Mad is quick.',
    ] },
  ],
};
