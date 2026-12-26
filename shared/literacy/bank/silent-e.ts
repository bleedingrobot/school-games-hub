import type { BankSkill } from './bank';

/** NZC English 2026 p. 55: Silent e: bike, home, cube */
export const SILENT_E: BankSkill = {
  id: 'silent-e',
  help: { title: 'The “e” at the end is quiet', steps: ['A last “e” can change the vowel before it.', 'The vowel then says its name, like “i” in bike.', 'The “e” makes no sound.'] },
  types: [
    { id: 'gap', ask: 'Which letters finish the word?', sound: true, door: true, tip: 'The vowel says its own name, and there is a quiet letter at the end.', lines: [
      'I h__ my dog will come back.|ope|op|opp',
      'Mia flies a red k__.|ite|it|yt',
      'I ride my b__ to school.|ike|ik|yk',
      'We walked h__ after the game.|ome|om|oam',
      'A c__ has six square faces.|ube|ub|oob',
    ], whys: [
      'Hope has a long “o” and a quiet “e”.',
      'Kite has a long “i” and a quiet “e”.',
      'Bike has a long “i” and a quiet “e”.',
      'Home has a long “o” and a quiet “e”.',
      'Cube has a long “u” and a quiet “e”.',
    ], also: { title: 'Same families', steps: ['Rope and site show the pattern.', 'So do like, dome and tube.'] } },
    { id: 'add-e', ask: '', tip: 'Add a quiet “e”. The vowel says its name.', lines: [
      'Add e to “kit”. What word do you get?|kite|kitten|kick',
      'Add e to “pin”. What word do you get?|pine|pink|pan',
      'Add e to “not”. What word do you get?|note|net|nut',
      'Add e to “cub”. What word do you get?|cube|cup|cab',
      'Add e to “rid”. What word do you get?|ride|red|raid',
    ], whys: [
      'The quiet “e” makes the “i” in kit long.',
      'The quiet “e” makes the “i” in pin long.',
      'The quiet “e” makes the “o” in not long.',
      'The quiet “e” makes the “u” in cub long.',
      'The quiet “e” makes the “i” in rid long.',
    ], also: { title: 'Keep the letters', steps: ['Keep the old letters. Put “e” last.', 'Now say the vowel by its name.'] } },
    { id: 'take-e', ask: '', tip: 'Without the “e”, the vowel is short.', lines: [
      'Take the e off “hope”. What word do you get?|hop|hip|hoe',
      'Take the e off “tube”. What word do you get?|tub|tab|toe',
      'Take the e off “bite”. What word do you get?|bit|bat|bet',
      'Take the e off “robe”. What word do you get?|rob|rub|roe',
      'Take the e off “cute”. What word do you get?|cut|cot|cue',
    ], whys: [
      'Without its “e”, the “o” in hope goes short.',
      'Without its “e”, the “u” in tube goes short.',
      'Without its “e”, the “i” in bite goes short.',
      'Without its “e”, the “o” in robe goes short.',
      'Without its “e”, the “u” in cute goes short.',
    ], also: { title: 'Cover it', steps: ['Put your finger over the last letter.', 'Read what is left with a short vowel.'] } },
    { id: 'pick', ask: 'Which word fits?', tip: 'Which word makes sense? Then check its vowel and spelling.', lines: [
      'We flew a __ at the park.|kite|kit|kitten',
      'The frog can __ over the rock.|hop|hope|hip',
      'I dug a __ in the sand.|hole|hop|home',
      'The lion has a long __.|mane|man|main',
      'Tie the rope to the __ tree.|pine|pin|pip',
    ], whys: [
      'You fly a kite. A kitten is a baby cat.',
      'A frog can hop. To hope is to wish.',
      'You dig a hole. A home is where you live.',
      'A lion’s hair is its mane. Main means biggest.',
      'A pine is a tree. A pin is small and sharp.',
    ], also: { title: 'Pairs to compare', steps: ['Compare can with cane.', 'The quiet “e” makes a new word.'] } },
    { id: 'hear', ask: '', quiet: true, tip: 'Say each word out loud. Which one has a vowel that says its own name?', lines: [
      'In which word does i say its name?|time|tin|tip',
      'In which word does o say its name?|bone|box|bog',
      'In which word does u say its name?|mule|mud|mug',
      'In which word does a say its name?|lake|lamp|last',
      'In which word does i say its name?|slide|slid|slip',
    ], whys: [
      'The quiet “e” in time lets “i” say its name.',
      'The quiet “e” in bone lets “o” say its name.',
      'The quiet “e” in mule lets “u” say its name.',
      'The quiet “e” in lake lets “a” say its name.',
      'The quiet “e” in slide lets “i” say its name.',
    ], also: { title: 'Look for “e”', steps: ['Find a word that ends with “e”.', 'Say its vowel by name. Does it work?'] } },
    { id: 'riddle', ask: 'Which word is it?', tip: 'Say the thing. Does its vowel say its name?', lines: [
      'You use it to smell.|nose|nod|knot',
      'It is how many toes are on one foot.|five|fin|fix',
      'It is a long pipe you water plants with.|hose|hoot|hop',
      'You hold the ends and skip over it.|rope|rob|rot',
      'It is a big animal that swims in the sea.|whale|wall|well',
    ], whys: [
      'You smell with your nose. To nod is to agree.',
      'One foot has five toes. A fish has fins.',
      'A hose waters plants. An owl can hoot.',
      'You skip over a rope. To rob is to steal.',
      'A whale is a huge sea animal.',
    ], also: { title: 'Word families', steps: ['Rose, hive, pole and tale end with a quiet letter.', 'Each has a vowel that says its name.'] } },
    { id: 'rhyme', ask: '', tip: 'Say both words. The ends should sound just the same.', lines: [
      'Which word rhymes with “line”?|shine|shin|lip',
      'Which word rhymes with “rose”?|nose|boss|rot',
      'Which word rhymes with “cave”?|wave|have|cage',
      'Which word rhymes with “tune”?|June|jump|tin',
      'Which word rhymes with “mice”?|rice|miss|mix',
    ], whys: [
      'Line and shine both end with “ine”.',
      'Rose and nose both end with “ose”.',
      'Cave and wave both end with “ave”.',
      'Tune and June end with the same sound.',
      'Mice and rice both end with “ice”.',
    ], also: { title: 'Change the start', steps: ['Say the word without its first sound.', 'The rhyme keeps that same ending.'] } },
    { id: 'middle-gap', ask: 'Which letter is missing?', sound: true, door: true, tip: 'Look for the quiet “e”. Which vowel says its name?', lines: [
      'We had a picnic by the l__ke.|a|u|o',
      'Dad dug a h__le for the tree.|o|a|u',
      'I like to r__de my scooter.|i|a|o',
      'The dog has a b__ne.|o|a|u',
      'Ana played a t__ne on the flute.|u|i|a',
    ], whys: [
      'A long “a” gives lake, a big pool of water.',
      'A long “o” gives hole, the thing you dig.',
      'A long “i” gives ride, as on a scooter.',
      'A long “o” gives bone, what dogs chew.',
      'A long “u” gives tune, played on a flute.',
    ], also: { title: 'Try the names', steps: ['Try each vowel by its name.', 'Which makes a real word you know?'] } },
  ],
};
