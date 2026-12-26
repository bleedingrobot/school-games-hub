import type { BankSkill } from './bank';

/** NZC English 2026 p. 55: Silent e: bike, home, cube */
export const SILENT_E: BankSkill = {
  id: 'silent-e',
  help: { title: 'The e at the end is quiet', steps: ['A final e can change the vowel before it.', 'The vowel then says its own name, like the i in bike.', 'The e makes no sound.'] },
  types: [
    { id: 'gap', ask: 'Which letters finish the word?', sound: true, door: true, tip: 'The vowel says its own name, and there is a quiet letter at the end.', lines: [
      'I h__ my dog will come back.|ope|op|opp',
      'Mia flies a red k__.|ite|it|yt',
      'I ride my b__ to school.|ike|ik|yk',
      'We walked h__ after the game.|ome|om|oam',
      'A c__ has six square faces.|ube|ub|oob',
    ] },
    { id: 'add-e', ask: '', tip: 'Add a quiet e and let the vowel say its name.', lines: [
      'Add e to “kit”. What word do you get?|kite|kitten|kick',
      'Add e to “pin”. What word do you get?|pine|pink|pan',
      'Add e to “not”. What word do you get?|note|net|nut',
      'Add e to “cub”. What word do you get?|cube|cup|cab',
      'Add e to “rid”. What word do you get?|ride|red|raid',
    ] },
    { id: 'take-e', ask: '', tip: 'Without the e, the vowel is short.', lines: [
      'Take the e off “hope”. What word do you get?|hop|hip|hoe',
      'Take the e off “tube”. What word do you get?|tub|tab|toe',
      'Take the e off “bite”. What word do you get?|bit|bat|bet',
      'Take the e off “robe”. What word do you get?|rob|rub|roe',
      'Take the e off “cute”. What word do you get?|cut|cot|cue',
    ] },
    { id: 'pick', ask: 'Which word fits?', tip: 'Say the sentence both ways. Does the vowel sound short or long?', lines: [
      'We flew a __ at the park.|kite|kit|kitten',
      'The frog can __ over the rock.|hop|hope|hip',
      'I dug a __ in the sand.|hole|hop|home',
      'The lion has a long __.|mane|man|main',
      'Tie the rope to the __ tree.|pine|pin|pip',
    ] },
    { id: 'hear', ask: '', quiet: true, tip: 'Say each word out loud. Which one has a vowel that says its own name?', lines: [
      'In which word does i say its name?|time|tin|tip',
      'In which word does o say its name?|bone|box|bog',
      'In which word does u say its name?|mule|mud|mug',
      'In which word does a say its name?|lake|lamp|last',
      'In which word does i say its name?|slide|slid|slip',
    ] },
    { id: 'riddle', ask: 'Which word is it?', tip: 'Each answer ends with a quiet letter.', lines: [
      'You use it to smell.|nose|nod|knot',
      'It is how many toes are on one foot.|five|fin|fix',
      'It is a long pipe you water plants with.|hose|hoot|hop',
      'You hold the ends and skip over it.|rope|rob|rot',
      'It is a big animal that swims in the sea.|whale|wall|well',
    ] },
    { id: 'rhyme', ask: '', tip: 'Say both words. The ends should sound just the same.', lines: [
      'Which word rhymes with “line”?|shine|shin|lip',
      'Which word rhymes with “rose”?|nose|boss|rot',
      'Which word rhymes with “cave”?|wave|have|cage',
      'Which word rhymes with “tune”?|June|jump|tin',
      'Which word rhymes with “mice”?|rice|miss|mix',
    ] },
    { id: 'middle-gap', ask: 'Which letter is missing?', sound: true, door: true, tip: 'Check for the quiet e at the end of the word. Which vowel is saying its name?', lines: [
      'We had a picnic by the l__ke.|a|u|o',
      'Dad dug a h__le for the tree.|o|a|u',
      'I like to r__de my scooter.|i|a|o',
      'The dog has a b__ne.|o|a|u',
      'Ana played a t__ne on the flute.|u|i|a',
    ] },
  ],
};
