import type { BankSkill } from './bank';

/** NZC English 2026 p. 72: Find a word in the dictionary */
export const FIND_IN_DICTIONARY: BankSkill = {
  id: 'find-in-dictionary',
  help: { title: 'Dictionaries go in “a” to “z” order', steps: ['Check the first letter.', 'If it matches, check the second letter, then the third.'] },
  types: [
    { id: 'between', ask: '', tip: 'Compare first letters. If they match, go on to the next letter and use the alphabet.', lines: [
      'Where would you find “plum”?|between pig and pond|between sun and top|between ant and egg',
      'Where would you find “frog”?|between fish and fun|between jam and kit|between bat and cow',
      'Where would you find “map”?|between leg and net|between pan and rug|between dog and hen',
      'Where would you find “drum”?|between door and duck|between bag and box|between gap and hat',
      'Where would you find “wing”?|between web and wool|between tap and van|between yak and zip',
    ], whys: [
      'All start with “p”. The next letters go “i”, “l”, “o”, so “plum” sits between.',
      'All start with “f”. The next letters go “i”, “r”, “u”, so “frog” sits between.',
      'In the alphabet, “m” comes after “l” and before “n”.',
      'All start with “d”. The next letters go “o”, “r”, “u”, so “drum” sits between.',
      'All start with “w”. The next letters go “e”, “i”, “o”, so “wing” sits between.',
    ] },
    { id: 'first', ask: 'Which word comes first in a dictionary?', tip: 'Find the first letter that is different, then think of the alphabet.', lines: [
      'Look at these words.|cloud|crab|cup',
      'These three start the same way.|sand|seal|sock',
      'Put them in order in your head.|bell|bird|bus',
      'Check the second letter.|hand|hill|hut',
      'Think hard about these.|pencil|piano|pumpkin',
    ], whys: [
      'All start with “c”. Next, “l” comes before “r” and “u”.',
      'All start with “s”. Next, “a” comes before “e” and “o”.',
      'All start with “b”. Next, “e” comes before “i” and “u”.',
      'All start with “h”. Next, “a” comes before “i” and “u”.',
      'All start with “p”. Next, “e” comes before “i” and “u”.',
    ] },
    { id: 'last', ask: 'Which word comes last in a dictionary?', tip: 'Compare first letters, then the next ones if they match. Which is furthest along the alphabet?', lines: [
      'Look at the first letters.|tiger|lion|bear',
      'All of these start with m.|moth|meat|milk',
      'All of these start with s.|swan|ship|snail',
      'Check the second letter.|frog|fair|fern',
      'Think carefully about these.|grass|gate|goat',
    ], whys: [
      'The first letters are “t”, “l” and “b”, and “t” is furthest along.',
      'All start with “m”. Next, “o” comes after “e” and “i”.',
      'All start with “s”. Next, “w” comes after “h” and “n”.',
      'All start with “f”. Next, “r” comes after “a” and “e”.',
      'All start with “g”. Next, “r” comes after “a” and “o”.',
    ] },
    { id: 'guide', ask: 'Which word is on this page?', tip: 'Your word must come after the first guide word and before the last, in “a” to “z” order.', lines: [
      'The guide words are “cat” and “cow”.|cop|cut|cab',
      'The guide words are “day” and “dig”.|den|dog|dad',
      'The guide words are “leg” and “lip”.|let|log|lap',
      'The guide words are “rat” and “rib”.|red|rock|ran',
      'The guide words are “top” and “tug”.|tree|twin|tin',
    ], whys: [
      '“cop” is after “cat” and before “cow”, so it is on that page.',
      '“den” is after “day” and before “dig”, so it is on that page.',
      '“let” is after “leg” and before “lip”, so it is on that page.',
      '“red” is after “rat” and before “rib”, so it is on that page.',
      '“tree” is after “top” and before “tug”, so it is on that page.',
    ] },
    { id: 'after', ask: '', tip: 'Go along the letters until two words are different. A later letter means a later word.', lines: [
      'Which of these comes after “bat”?|bed|ant|axe',
      'Which of these comes after “kite”?|lamp|jug|ink',
      'Which of these comes after “ship”?|shop|shed|seed',
      'Which of these comes after “pear”?|peg|pea|pat',
      'Which of these comes after “star”?|step|stab|snow',
    ], whys: [
      'The second letters differ. “e” comes after “a”, so “bed” is after “bat”.',
      '“l” comes after “k” in the alphabet, so “lamp” is after “kite”.',
      'The third letters differ. “o” comes after “i”, so “shop” is after “ship”.',
      'The third letters differ. “g” comes after “a”, so “peg” is after “pear”.',
      'The third letters differ. “e” comes after “a”, so “step” is after “star”.',
    ] },
    { id: 'third', ask: 'Which word comes first? Check the third letter.', tip: 'The first two letters match, so look at the next one.', lines: [
      'All begin with “st”.|stamp|stem|stone',
      'All begin with “tr”.|train|tree|truck',
      'All begin with “ch”.|chain|cheese|chip',
      'All begin with “bl”.|black|blend|blue',
      'All begin with “sp”.|spade|spin|spot',
    ], whys: [
      'After “st”, the next letters are “a”, “e” and “o”. “a” comes first.',
      'After “tr”, the next letters are “a”, “e” and “u”. “a” comes first.',
      'After “ch”, the next letters are “a”, “e” and “i”. “a” comes first.',
      'After “bl”, the next letters are “a”, “e” and “u”. “a” comes first.',
      'After “sp”, the next letters are “a”, “i” and “o”. “a” comes first.',
    ] },
    { id: 'which-letter', ask: 'Which letter section would you open?', tip: 'Look at how the word is written, not only how it sounds.', lines: [
      'You want to check the spelling of “knee”.|k|n|e',
      'You want to know what “giraffe” means.|g|j|r',
      'You want to look up “phone”.|p|f|h',
      'You want to look up “write”.|w|r|t',
      'You want to check the word “city”.|c|s|k',
    ], whys: [
      '“knee” starts with a silent “k”, and the dictionary goes by spelling.',
      '“giraffe” starts with “g”, even though it sounds like “j”.',
      '“phone” starts with “p”, even though it sounds like “f”.',
      '“write” starts with a silent “w”, and the dictionary goes by spelling.',
      '“city” starts with “c”, even though it sounds like “s”.',
    ] },
    { id: 'which-way', ask: 'Which way should you turn the pages?', tip: 'Is your word earlier or later in the alphabet than the page you are on?', lines: [
      'You are at M and want a T word.|towards the back|towards the front|stay on this page',
      'You are at S and want a D word.|towards the front|towards the back|stay on this page',
      'The page starts with “fig” and you want “apple”.|towards the front|towards the back|stay on this page',
      'The page starts with “nest” and you want “yacht”.|towards the back|towards the front|stay on this page',
      'The guide words are “hat” and “hop” and you want “hen”.|stay on this page|towards the front|towards the back',
    ], whys: [
      '“T” comes after “M” in the alphabet, so it is further on.',
      '“D” comes before “S” in the alphabet, so go back.',
      '“a” comes before “f”, so “apple” is earlier in the book.',
      '“y” comes after “n”, so “yacht” is later in the book.',
      '“hen” comes after “hat” and before “hop”, so it is already here.',
    ] },
  ],
};
