import type { BankSkill } from './bank';

/** NZC English 2026 p. 55: Tricky words we use a lot */
export const TRICKY_WORDS: BankSkill = {
  id: 'tricky-words',
  help: { title: 'Some words you just learn', steps: ['Some words do not sound the way they look.', 'Try each choice. Which looks like a word you’ve read?', 'Check the tricky part.'] },
  types: [
    { id: 'middle', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Try each choice. Which looks like a word you’ve read?', lines: [
      '“Come here,” s__d Mum.|ai|e|ay',
      'They w__e late for lunch.|er|ur|ir',
      'My d__r is painted red.|oo|aw|or',
      'Do you want s__e milk?|om|um|im',
      'I have a good fr__nd.|ie|e|ee',
    ], whys: [
      '“said” rhymes with bed, but is spelled with “ai”.',
      '“were” has an “e” on each side of the “r”.',
      '“door” has a double “o”, like floor.',
      '“some” is spelled with “o” and a quiet “e”.',
      '“friend” has a hidden “i” before the “end”.',
    ], also: { title: 'Read it first', steps: ['Read the whole sentence and know the word you need.', 'Now picture that word on a page of a book.'] } },
    { id: 'end', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Say the word. Try each choice. Which looks right?', lines: [
      'Th__ went to the park.|ey|ay|ai',
      'Wh__ is my other sock?|ere|air|are',
      'Can I come with y__?|ou|oo|ew',
      'This present is for h__.|er|ur|ir',
      'The cat jumped ov__ the box.|er|ur|ar',
    ], whys: [
      '“they” starts like “the” and adds one more letter.',
      '“where” has “here” inside. Both are about places.',
      '“you” ends with “ou”, the two letters that start “out”.',
      '“her” has the word “he” inside it.',
      '“over” ends like ever and never.',
    ], also: { title: 'Family words', steps: ['“here” and “there” share an ending.', 'The words the, then and them all start alike.'] } },
    { id: 'start', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Try each choice at the front. Which looks right?', lines: [
      'I have __ne nose and two eyes.|o|wu|wo',
      '__at is your name?|Wh|W|V',
      '__o is at the door?|Wh|H|Wr',
      'Hana __as late for school.|w|wh|v',
      'I __ant a turn on the swing.|w|wh|u',
    ], whys: [
      '“one” starts with “o”, though it sounds like a “w”.',
      'Many asking words start with “wh”.',
      '“who” is an asking word, so it starts “wh”.',
      '“was” starts with just “w”. It isn’t an asking word.',
      '“want” starts with just “w”, like water.',
    ], also: { title: 'Asking words', steps: ['When, why and which all start “wh”.', 'Those are words that ask things.'] } },
    { id: 'look-alike', ask: 'Which word fits?', tip: 'Try each word in the sentence. Then check its letters.', lines: [
      'I __ a dog at the park.|saw|say|so',
      'She __ very happy with her prize.|was|saw|as',
      'Please take your hat __.|off|of|for',
      'May I have a cup __ water?|of|off|if',
      'We __ at the beach yesterday.|were|where|here',
    ], whys: [
      'You saw a dog with your eyes, before now.',
      '“was” tells how she felt, before now.',
      'Take a hat off your head. “of” sounds like “ov”.',
      'A cup of water has water in it.',
      '“were” tells where we had been. “where” asks a place.',
    ], also: { title: 'Look closely', steps: ['Some words use nearly the same letters.', 'Point under each letter as you read it.'] } },
    { id: 'fits', ask: 'Which word fits?', tip: 'Say the sentence with each word in it. Then look closely.', lines: [
      'Can I have __ of your chips?|some|same|come',
      'Will you __ to my party?|come|came|some',
      'I __ a big brother.|have|has|hive',
      'Put the box over __, by the door.|there|three|then',
      'Is this __ school bag?|your|you|yes',
    ], whys: [
      '“some” means a few. “come” means move here.',
      'You ask someone to come to a party.',
      'You have a brother. A hive is for bees.',
      '“there” points to a place. “then” is about time.',
      '“your” means the bag belongs to you.',
    ], also: { title: 'Word links', steps: ['Home and done end with a quiet “e”.', '“you” is inside the word for belonging to you.'] } },
    { id: 'meaning', ask: '', tip: 'Think of the word you want. Read each choice aloud.', lines: [
      'Which word do you use to ask about a place?|where|were|there',
      'Which word do you use to ask about a person?|who|how|now',
      'Which word means a person you like to play with?|friend|fried|found',
      'Which word means lots of men, women and children?|people|purple|paper',
      'Which word means me and the others with me?|we|was|he',
    ], whys: [
      '“where” asks about a place, as in “Where is it?”',
      '“who” asks about a person, as in “Who is it?”',
      'A friend is a pal. “fried” means cooked in a pan.',
      '“people” means more than one person. Purple is a colour.',
      '“we” means me and others. “he” is one boy or man.',
    ], also: { title: 'Make your own', steps: ['Put each word in a sentence of your own.', 'Keep the one that means what you want.'] } },
    { id: 'rhyme', ask: '', tip: 'Say both words. Take off the start. Same rest?', lines: [
      'Which word rhymes with “said”?|bed|paid|sad',
      'Which word rhymes with “come”?|drum|home|cone',
      'Which word rhymes with “they”?|day|the|key',
      'Which word rhymes with “you”?|zoo|yes|toe',
      'Which word rhymes with “there”?|chair|they|then',
    ], whys: [
      'Said and bed both end with the sound in Ted.',
      'Come and drum both end with the sound in hum.',
      'They and day end with the same long “a” sound.',
      'You and zoo end with the same long sound.',
      'There and chair end with the same air sound.',
    ], also: { title: 'Ears, not eyes', steps: ['Rhymes can be spelled in different ways.', 'Shut your eyes and just listen.'] } },
    { id: 'hiding', ask: '', tip: 'Find the small word’s letters, side by side, in order.', lines: [
      'Which word has “he” hiding inside it?|the|was|you',
      'Which word has “here” hiding inside it?|there|their|three',
      'Which word has “hat” hiding inside it?|what|wait|want',
      'Which word has “our” hiding inside it?|your|you|out',
      'Which word has “me” hiding inside it?|come|man|mum',
    ], whys: [
      '“the” has “h” then “e” at its end.',
      '“there” is “t” and then all of “here”.',
      '“what” is “w” and then all of “hat”.',
      '“your” is “y” and then all of “our”.',
      '“come” ends with “m” then “e”.',
    ], also: { title: 'Cover up', steps: ['Cover the first letter, then the first two.', 'Each time, look for the small word in what is left.'] } },
  ],
};
