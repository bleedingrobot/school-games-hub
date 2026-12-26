import type { BankSkill } from './bank';

/** NZC English 2026 p. 72: Find a word in the dictionary */
export const FIND_IN_DICTIONARY: BankSkill = {
  id: 'find-in-dictionary',
  help: { title: 'Dictionaries go in a to z order', steps: ['Check the first letter.', 'If it matches, check the second letter, then the third.'] },
  types: [
    { id: 'between', ask: '', tip: 'Say the alphabet and see where the first letter of the word falls.', lines: [
      'Where would you find “plum”?|between pig and pond|between sun and top|between ant and egg',
      'Where would you find “frog”?|between fish and fun|between jam and kit|between bat and cow',
      'Where would you find “map”?|between leg and net|between pan and rug|between dog and hen',
      'Where would you find “drum”?|between door and duck|between bag and box|between gap and hat',
      'Where would you find “wing”?|between web and wool|between tap and van|between yak and zip',
    ] },
    { id: 'first', ask: 'Which word comes first in a dictionary?', tip: 'Find the first letter that is different, then think of the alphabet.', lines: [
      'Look at these words.|cloud|crab|cup',
      'These three start the same way.|sand|seal|sock',
      'Put them in order in your head.|bell|bird|bus',
      'Check the second letter.|hand|hill|hut',
      'Think hard about these.|pencil|piano|pumpkin',
    ] },
    { id: 'last', ask: 'Which word comes last in a dictionary?', tip: 'Put all three in a to z order in your head.', lines: [
      'Look at the first letters.|tiger|lion|bear',
      'All of these start with m.|moth|meat|milk',
      'All of these start with s.|swan|ship|snail',
      'Check the second letter.|frog|fair|fern',
      'Think carefully about these.|grass|gate|goat',
    ] },
    { id: 'guide', ask: 'Which word is on this page?', tip: 'The two guide words are the first and last words on the page.', lines: [
      'The guide words are “cat” and “cow”.|cop|cut|cab',
      'The guide words are “day” and “dig”.|den|dog|dad',
      'The guide words are “leg” and “lip”.|let|log|lap',
      'The guide words are “rat” and “rib”.|red|rock|ran',
      'The guide words are “top” and “tug”.|tree|twin|tin',
    ] },
    { id: 'after', ask: '', tip: 'Go along the letters until two words are different.', lines: [
      'Which of these comes after “bat”?|bed|ant|axe',
      'Which of these comes after “kite”?|lamp|jug|ink',
      'Which of these comes after “ship”?|shop|shed|seed',
      'Which of these comes after “pear”?|peg|pea|pat',
      'Which of these comes after “star”?|step|stab|snow',
    ] },
    { id: 'third', ask: 'Which word comes first? Check the third letter.', tip: 'The first two letters match, so look at the next one.', lines: [
      'All begin with “st”.|stamp|stem|stone',
      'All begin with “tr”.|train|tree|truck',
      'All begin with “ch”.|chain|cheese|chip',
      'All begin with “bl”.|black|blend|blue',
      'All begin with “sp”.|spade|spin|spot',
    ] },
    { id: 'which-letter', ask: 'Which letter section would you open?', tip: 'Look at how the word is written, not only how it sounds.', lines: [
      'You want to check the spelling of “knee”.|k|n|e',
      'You want to know what “giraffe” means.|g|j|r',
      'You want to look up “phone”.|p|f|h',
      'You want to look up “write”.|w|r|t',
      'You want to check the word “city”.|c|s|k',
    ] },
    { id: 'which-way', ask: 'Which way should you turn the pages?', tip: 'Is your word earlier or later in the alphabet than the page you are on?', lines: [
      'You are at M and want a T word.|towards the back|towards the front|stay on this page',
      'You are at S and want a D word.|towards the front|towards the back|stay on this page',
      'The page starts with “fig” and you want “apple”.|towards the front|towards the back|stay on this page',
      'The page starts with “nest” and you want “yacht”.|towards the back|towards the front|stay on this page',
      'The guide words are “hat” and “hop” and you want “hen”.|stay on this page|towards the front|towards the back',
    ] },
  ],
};
