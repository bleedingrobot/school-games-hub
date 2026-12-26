import type { BankSkill } from './bank';

/** NZC English 2026 p. 55: Tricky words we use a lot */
export const TRICKY_WORDS: BankSkill = {
  id: 'tricky-words',
  help: { title: 'Some words you just learn', steps: ['Some words do not sound the way they look.', 'Look at the word, say it, then cover it and write it.', 'Check the tricky part.'] },
  types: [
    { id: 'middle', ask: 'Which letters are missing?', sound: true, door: true, tip: 'This is a word you see a lot. Picture it in a book.', lines: [
      '“Come here,” s__d Mum.|ai|e|ay',
      'They w__e late for lunch.|er|ur|ir',
      'My d__r is painted red.|oo|aw|or',
      'Do you want s__e milk?|om|um|im',
      'I have a good fr__nd.|ie|e|ee',
    ] },
    { id: 'end', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The end of this word is not said the way it looks.', lines: [
      'Th__ went to the park.|ey|ay|ai',
      'Wh__ is my other sock?|ere|air|are',
      'Can I come with y__?|ou|oo|ew',
      'This present is for h__.|er|ur|ir',
      'The cat jumped ov__ the box.|er|ur|ar',
    ] },
    { id: 'start', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Some words start with letters that sound odd. Picture the word.', lines: [
      'I have __ne nose and two eyes.|o|wu|wo',
      '__at is your name?|Wh|W|V',
      '__o is at the door?|Wh|H|Wr',
      'Hana __as late for school.|w|wh|v',
      'I __ant a turn on the swing.|w|wh|u',
    ] },
    { id: 'look-alike', ask: 'Which word fits?', tip: 'These words look alike. Check each letter from left to right.', lines: [
      'I __ a dog at the park.|saw|say|so',
      'She __ very happy with her prize.|was|saw|as',
      'Please take your hat __.|off|of|for',
      'May I have a cup __ water?|of|off|if',
      'We __ at the beach yesterday.|were|where|here',
    ] },
    { id: 'fits', ask: 'Which word fits?', tip: 'Say the sentence with each word in it. Then look closely.', lines: [
      'Can I have __ of your chips?|some|same|come',
      'Will you __ to my party?|come|came|some',
      'I __ a big brother.|have|has|hive',
      'Put the box over __, by the door.|there|three|then',
      'Is this __ school bag?|your|you|yes',
    ] },
    { id: 'meaning', ask: '', tip: 'Think of the word you want, then picture how it is spelled.', lines: [
      'Which word do you use to ask about a place?|where|were|there',
      'Which word do you use to ask about a person?|who|how|now',
      'Which word means a person you like to play with?|friend|fried|found',
      'Which word means lots of men, women and children?|people|purple|paper',
      'Which word means me and the others with me?|we|was|he',
    ] },
    { id: 'rhyme', ask: '', tip: 'Say both words out loud. Do they end with the same sound?', lines: [
      'Which word rhymes with “said”?|bed|paid|sad',
      'Which word rhymes with “come”?|drum|home|cone',
      'Which word rhymes with “they”?|day|the|key',
      'Which word rhymes with “you”?|zoo|yes|toe',
      'Which word rhymes with “there”?|chair|they|then',
    ] },
    { id: 'hiding', ask: '', tip: 'Look at the letters in each word, one by one.', lines: [
      'Which word has “he” hiding inside it?|the|was|you',
      'Which word has “here” hiding inside it?|there|their|three',
      'Which word has “hat” hiding inside it?|what|wait|want',
      'Which word has “our” hiding inside it?|your|you|out',
      'Which word has “me” hiding inside it?|come|man|mum',
    ] },
  ],
};
