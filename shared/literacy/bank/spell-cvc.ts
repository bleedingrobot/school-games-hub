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
    ], whys: [
      'It makes the middle sound in hen, as in bed.',
      'It makes the middle sound in mud, as in cup.',
      'It makes the middle sound in dog, as in hot.',
      'It makes the middle sound in lid, as in pig.',
      'It makes the middle sound in hat, as in cat.',
    ], also: { title: 'Change the middle', steps: ['Say bag, beg, big, bog and bug.', 'Only the middle sound changes. Listen for yours.'] } },
    { id: 'first', ask: 'Which letter is missing?', sound: true, door: true, tip: 'Say the word slowly. What sound do you hear at the start?', lines: [
      'The __at sat on my lap.|c|f|v',
      'The __us stops at our gate.|b|p|d',
      'I can see the hot __un.|s|f|m',
      'A __ig rolled in the mud.|p|j|g',
      'Mum has a cup with a __id.|l|n|t',
    ], whys: [
      'Cat starts like cup. A cat can sit on laps.',
      'Bus starts like ball. A bus stops at gates.',
      'Sun starts like sock. The sun is hot.',
      'Pig starts like pan. Pigs like to roll in mud.',
      'Lid starts like leg. A cup can have one.',
    ], also: { title: 'Sound and picture', steps: ['Think of bat, bin and bag. They start alike.', 'Think of a word you know that starts the same way.'] } },
    { id: 'last', ask: 'Which letter is missing?', sound: true, door: true, tip: 'Say the word slowly. What sound do you hear at the end?', lines: [
      'I sleep in my be__.|d|t|g',
      'The fo__ had a red tail.|x|p|g',
      'We had ha__ and eggs.|m|t|d',
      'Leo can zi__ up his bag.|p|b|t',
      'Mei got wet in the tu__.|b|x|f',
    ], whys: [
      'Bed ends like red. You sleep in a bed.',
      'Fox ends like box. A fox can have a red tail.',
      'Ham ends like jam. People eat ham with eggs.',
      'Zip ends like lip. You zip a bag shut.',
      'Tub ends like rub. A tub can hold water.',
    ], also: { title: 'Change the end', steps: ['Say pin, pig, pit and pip.', 'Only the last sound changes. Listen for yours.'] } },
    { id: 'end-two', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Listen for two sounds: the middle one and the last one.', lines: [
      'A c__ licked my hand.|at|ap|ab',
      'The sheep is in the p__.|en|et|ed',
      'Hana hid under the b__.|ed|en|eg',
      'I can h__ on one leg.|op|ot|ob',
      'Put the fish in the n__.|et|ip|ap',
    ], whys: [
      'Cat rhymes with hat. A cat can lick you.',
      'Pen rhymes with hen. Sheep stay in a pen.',
      'Bed rhymes with red. You can hide under it.',
      'Hop rhymes with top. You can hop on one leg.',
      'Net rhymes with wet. Fish can go in a net.',
    ], also: { title: 'Rhyme families', steps: ['Fan, man and can end the same way.', 'Think of a rhyme to find the ending.'] } },
    { id: 'riddle', ask: 'Which word is it?', tip: 'Say the thing you are thinking of. Then check each letter.', lines: [
      'It says woof.|dog|dig|dot',
      'You cook food in it.|pan|pen|pin',
      'You use it to wash the floor.|mop|map|mat',
      'It is a baby bear.|cub|cab|cob',
      'It takes lots of children to school.|bus|bud|bun',
    ], whys: [
      'A dog says woof. To dig is to make holes.',
      'Food is cooked in a pan. A pen writes.',
      'A mop washes floors. A map shows the way.',
      'A baby bear is a cub. A cab is a taxi.',
      'A bus takes lots of children. A bun is food.',
    ], also: { title: 'Sound check', steps: ['Say each word slowly, like m, a, n.', 'One letter can change the whole word.'] } },
    { id: 'fits', ask: 'Which word fits?', tip: 'Read each word sound by sound. Which one makes sense?', lines: [
      'The dog can __ fast.|run|rug|rub',
      'Please __ on the mat.|sit|six|sad',
      'The key will __ in the lock.|fit|fin|fig',
      'The sun is very __.|hot|hop|hog',
      'Tama will __ the ball with a bat.|hit|hot|hip',
    ], whys: [
      'A dog can run. A rug is a mat.',
      'You can sit on a mat. Six is a number.',
      'A key can fit in a lock. A fish has a fin.',
      'The sun feels hot. To hop is to jump.',
      'A bat can hit a ball. A hip is part of your body.',
    ], also: { title: 'Say and check', steps: ['Put each word in the gap.', 'Ask which one could really happen.'] } },
    { id: 'change', ask: '', tip: 'Say the new first sound, then the rest of the word.', lines: [
      'Change the c in “cat” to h. What word do you get?|hat|cot|ham',
      'Change the p in “pin” to b. What word do you get?|bin|ban|bit',
      'Change the d in “dog” to l. What word do you get?|log|leg|lot',
      'Change the m in “man” to v. What word do you get?|van|vet|ran',
      'Change the b in “bed” to r. What word do you get?|red|rod|bad',
    ], whys: [
      'Swap the start of “cat” and keep “at”.',
      'Swap the start of “pin” and keep “in”.',
      'Swap the start of “dog” and keep “og”.',
      'Swap the start of “man” and keep “an”.',
      'Swap the start of “bed” and keep “ed”.',
    ], also: { title: 'Keep the rhyme', steps: ['Cover the first letter and say the rest.', 'The new word must rhyme with the old one.'] } },
    { id: 'same-middle', ask: '', tip: 'Say both words slowly and listen to the sound in the middle.', lines: [
      'Which word has the same middle sound as “pig”?|lip|leg|bag',
      'Which word has the same middle sound as “hat”?|map|mop|net',
      'Which word has the same middle sound as “pot”?|box|bat|pup',
      'Which word has the same middle sound as “cup”?|sun|pan|pen',
      'Which word has the same middle sound as “web”?|ten|tin|tap',
    ], whys: [
      'Pig and lip both have “i” in the middle.',
      'Hat and map both have “a” in the middle.',
      'Pot and box both have “o” in the middle.',
      'Cup and sun both have “u” in the middle.',
      'Web and ten both have “e” in the middle.',
    ], also: { title: 'Stretch it', steps: ['Say the word slowly. Stretch the middle sound.', 'Now stretch each choice and compare.'] } },
  ],
};
