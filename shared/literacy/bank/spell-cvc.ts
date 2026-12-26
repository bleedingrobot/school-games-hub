import type { BankSkill } from './bank';

/** NZC English 2026 p. 54: Spell short words */
export const SPELL_CVC: BankSkill = {
  id: 'spell-cvc',
  help: { title: 'Spell short words sound by sound', steps: ['Say the word slowly.', 'Listen for the first, middle and last sound.', 'Pick the letter that makes the sound you need.'] },
  types: [
    { id: 'middle', ask: 'Which letter is missing?', sound: true, door: true, tip: 'Say the word slowly. What sound do you hear in the middle?', lines: [
      'The h__n laid an egg.|e|a|i',
      'The pig sat in the m__d.|u|a|o',
      'My d__g can wag his tail.|o|i|u',
      'Dad put a l__d on the pot.|i|e|a',
      'Ben put on his red h__t.|a|i|o',
    ] },
    { id: 'first', ask: 'Which letter is missing?', sound: true, door: true, tip: 'Say the word slowly. What sound do you hear at the start?', lines: [
      'The __at sat on my lap.|c|f|v',
      'The __us stops at our gate.|b|p|d',
      'I can see the hot __un.|s|f|m',
      'A __ig rolled in the mud.|p|j|g',
      'Mum has a cup with a __id.|l|n|t',
    ] },
    { id: 'last', ask: 'Which letter is missing?', sound: true, door: true, tip: 'Say the word slowly. What sound do you hear at the end?', lines: [
      'I sleep in my be__.|d|t|g',
      'The fo__ had a red tail.|x|p|g',
      'We had ha__ and eggs.|m|t|d',
      'Leo can zi__ up his bag.|p|b|t',
      'Mei got wet in the tu__.|b|x|f',
    ] },
    { id: 'end-two', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Listen for two sounds: the middle one and the last one.', lines: [
      'A c__ licked my hand.|at|ap|ab',
      'The sheep is in the p__.|en|et|ed',
      'Hana hid under the b__.|ed|en|eg',
      'I can h__ on one leg.|op|ot|ob',
      'Put the fish in the n__.|et|ip|ap',
    ] },
    { id: 'riddle', ask: 'Which word is it?', tip: 'Say the thing you are thinking of. Then check each letter.', lines: [
      'It says woof.|dog|dig|dot',
      'You cook food in it.|pan|pen|pin',
      'You use it to wash the floor.|mop|map|mat',
      'It is a baby bear.|cub|cab|cob',
      'It takes lots of children to school.|bus|bud|bun',
    ] },
    { id: 'fits', ask: 'Which word fits?', tip: 'Read each word sound by sound. Which one makes sense?', lines: [
      'The dog can __ fast.|run|rug|rub',
      'Please __ on the mat.|sit|six|sad',
      'The key will __ in the lock.|fit|fin|fig',
      'The sun is very __.|hot|hop|hog',
      'Tama will __ the ball with a bat.|hit|hot|hip',
    ] },
    { id: 'change', ask: '', tip: 'Say the new first sound, then the rest of the word.', lines: [
      'Change the c in “cat” to h. What word do you get?|hat|cot|ham',
      'Change the p in “pin” to b. What word do you get?|bin|ban|bit',
      'Change the d in “dog” to l. What word do you get?|log|leg|lot',
      'Change the m in “man” to v. What word do you get?|van|vet|ran',
      'Change the b in “bed” to r. What word do you get?|red|rod|bad',
    ] },
    { id: 'same-middle', ask: '', tip: 'Say both words slowly and listen to the sound in the middle.', lines: [
      'Which word has the same middle sound as “pig”?|lip|leg|bag',
      'Which word has the same middle sound as “hat”?|map|mop|net',
      'Which word has the same middle sound as “pot”?|box|bat|pup',
      'Which word has the same middle sound as “cup”?|sun|pan|pen',
      'Which word has the same middle sound as “web”?|ten|tin|tap',
    ] },
  ],
};
