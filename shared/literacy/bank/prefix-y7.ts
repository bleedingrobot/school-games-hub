import type { BankSkill } from './bank';

/** NZC English 2026 p. 80: inter-, over-, anti- and more */
export const PREFIX_Y7: BankSkill = {
  id: 'prefix-y7',
  help: { title: 'Beginnings with two beats', steps: ['inter means between, and anti means against.', 'over can mean too much, and under can mean below or too little.'] },
  types: [
    { id: 'which-start', ask: 'Which beginning fits?', tip: 'Decide what the sentence means: between, against or too much?', lines: [
      'A match between two nations is __national.|inter|anti|over',
      'Wiremu got up late because he __slept.|over|inter|anti',
      'This soap kills germs. It is __bacterial.|anti|inter|over',
      'Sit in the shade so you don’t __heat.|over|anti|inter',
      'A game between two schools is an __school game.|inter|anti|over',
    ] },
    { id: 'start-means', ask: '', tip: 'Think of other words with this beginning. What do they share?', lines: [
      'What does anti- mean in “antislip”?|against|before|both',
      'What does inter- mean in “interisland”?|between|against|under',
      'What does over- mean in “overcook”?|too much|too little|between',
      'What does under- mean in “underground”?|below|between|against',
      'What does super- mean in “superhuman”?|beyond|against|between',
      'What does anti- mean in “anticlockwise”?|opposite to|before|between',
    ] },
    { id: 'over-under', ask: 'Which beginning fits?', tip: 'Picture what happened. Was it too much, too little or below?', lines: [
      'The toast turned black. It was __cooked.|over|under|inter',
      'The rice was still hard. It was __cooked.|under|over|anti',
      'The bath __flowed onto the floor.|over|under|inter',
      'The ducks dived and swam __water.|under|inter|anti',
      'Ben packed so much that his bag was __loaded.|over|under|inter',
    ] },
    { id: 'word-fits', ask: 'Which word fits?', tip: 'Use the beginning of each choice as a clue to its meaning.', lines: [
      'The truck was slow, so we tried to __ it.|overtake|interrupt|oversleep',
      'Please don’t __ while Mei is talking.|interrupt|overtake|overflow',
      'We ate oranges in the __ of the play.|interval|antidote|overcoat',
      'Laughing is a great __ to a grumpy mood.|antidote|interval|overflow',
      'Leo wore a long __ in the cold rain.|overcoat|antidote|interview',
    ] },
    { id: 'word-for', ask: '', tip: 'Split each choice into its beginning and the rest.', lines: [
      'Which word means “between islands”?|interisland|overland|underwater',
      'Which word means “to guess too high”?|overestimate|underestimate|interact',
      'Which word means “stops germs growing”?|antiseptic|interval|overgrown',
      'Which word means “paid too little”?|underpaid|overpaid|interact',
      'Which word means “between countries”?|international|antisocial|overnight',
    ] },
    { id: 'too-much', ask: '', tip: 'Try swapping in “too much”. Does the meaning still work?', lines: [
      'In which word does over mean “too much”?|overload|overhead|overcoat',
      'In which word does over mean “too much”?|overeat|overseas|overhang',
      'In which word does over mean “too much”?|overheat|overarm|overland',
      'In which word does over mean “too much”?|overcrowded|overboard|overnight',
      'In which word does over mean “too much”?|overpriced|overalls|overpass',
    ] },
    { id: 'add-start', ask: '', tip: 'Put the beginning on each choice and listen for a real word.', lines: [
      'Which word can take “inter” on the front?|view|chair|banana',
      'Which word can take “anti” on the front?|freeze|table|sing',
      'Which word can take “over” on the front?|board|pencil|kitten',
      'Which word can take “under” on the front?|stand|pumpkin|happy',
      'Which word can take “inter” on the front?|act|jump|sock',
    ] },
    { id: 'whole-meaning', ask: '', tip: 'Work out the beginning first, then the rest of the word.', lines: [
      '“The two towns have an intercity bus.” What does intercity mean?|between cities|against cities|inside one city',
      '“Dad put antifreeze in the car.” What does antifreeze do?|stops freezing|makes ice|cools drinks',
      '“Priya was overjoyed.” What does overjoyed mean?|very, very happy|a little happy|not happy at all',
      '“The pie is underdone.” What does underdone mean?|not cooked enough|cooked too long|cooked from below',
      '“This spray is antistatic.” What does antistatic mean?|against static|full of static|between sparks',
    ] },
  ],
};
