import type { BankSkill } from './bank';

/** NZC English 2026 p. 81: Colons and semicolons */
export const COLONS_SEMICOLONS: BankSkill = {
  id: 'colons-semicolons',
  help: { title: 'Two dots, or a dot and comma', steps: ['A colon can introduce a list after a complete sentence.', 'A semicolon can join two related sentences without a joining word.'] },
  types: [
    { id: 'colon-gap', ask: 'Which mark is missing?', sound: true, tip: 'A list is coming after a full sentence. Which mark points ahead to it?', lines: [
      'Pack three things__ a hat, togs and a towel.|:|?|;',
      'We saw two birds__ a tūī and a kererū.|:|;|?',
      'I have three pets__ a cat, a hen and a fish.|:|?|;',
      'Nan grows my favourite foods__ peas, plums and kūmara.|:|;|?',
      'There are two pool rules__ walk slowly and shower first.|:|?|;',
    ] },
    { id: 'right-semi', ask: '', quiet: true, tip: 'Each side of a semicolon should make sense as a sentence.', lines: [
      'Which one is right?|It was late; we went home.|It was; late we went home.|It was late, we went home.',
      'Which one is right?|Tama ran; Ben walked.|Tama; ran Ben walked.|Tama ran, Ben walked.',
      'Which one is right?|I like figs; Mum likes pears.|I like; figs Mum likes pears.|I like figs, Mum likes pears.',
      'Which one is right?|The hen clucked; it was cross.|The hen; clucked it was cross.|The hen clucked, it was cross.',
      'Which one is right?|Snow fell; the road closed.|Snow fell the; road closed.|Snow fell, the road closed.',
    ] },
    { id: 'semi-gap', ask: 'Which mark is missing?', sound: true, tip: 'There is a full sentence on each side, and no joining word.', lines: [
      'The sun set__ the stars came out.|;|,|?',
      'Mia can swim__ her brother is still learning.|;|,|?',
      'The shop was shut__ we tried again on Monday.|;|,|?',
      'My boots were soaked__ my socks were dry.|;|,|?',
      'Leo chose the red kite__ Ana chose the blue one.|;|,|?',
    ] },
    { id: 'colon-place', ask: 'Where should the colon go?', tip: 'Read up to each spot. Is it a complete sentence yet?', lines: [
      '“I need three things glue, card and string.”|after “things”|after “need”|after “glue”',
      '“Sione has two hobbies drumming and surfing.”|after “hobbies”|after “has”|after “drumming”',
      '“We packed some food rolls, fruit and cheese.”|after “food”|after “packed”|after “rolls”',
      '“The flag has three colours red, black and white.”|after “colours”|after “has”|after “red”',
      '“Priya invited two friends Mei and Ben.”|after “friends”|after “invited”|after “Mei”',
    ] },
    { id: 'right-colon', ask: '', quiet: true, tip: 'Check that the words before the colon could be a sentence alone.', lines: [
      'Which one is right?|Get two things: tea and cake.|Get: two things, tea and cake.|Get two: things, tea and cake.',
      'Which one is right?|I got two gifts: tea and jam.|I got: two gifts, tea and jam.|I got two: gifts, tea and jam.',
      'Which one is right?|She has one wish: a puppy.|She has: one wish, a puppy.|She has one: wish, a puppy.',
      'Which one is right?|We need these: milk and eggs.|We need: these, milk and eggs.|We: need these, milk and eggs.',
      'Which one is right?|Pick one drink: milk or tea.|Pick: one drink, milk or tea.|Pick one: drink, milk or tea.',
    ] },
    { id: 'before-colon', ask: '', tip: 'Say each choice alone. Does it sound finished?', lines: [
      'Which words can come before a colon and a list?|I have three pets|My pets are|I have',
      'Which words can come before a colon and a list?|Ben packed two items|Ben packed|The items are',
      'Which words can come before a colon and a list?|We grow some vegetables|We grow|Our vegetables are',
      'Which words can come before a colon and a list?|The kit has four parts|The parts are|The kit has',
      'Which words can come before a colon and a list?|Mum bought some fruit|Mum bought|The fruit was',
    ] },
    { id: 'after-semi', ask: 'Which words can follow the semicolon?', tip: 'The words after it need to work as a sentence on their own.', lines: [
      '“The rain stopped; __.”|the sun came out|and very sunny|because of the wind',
      '“Dad lit the fire; __.”|the room grew warm|and a warm room|with some dry wood',
      '“The tide was low; __.”|we hunted for crabs|hunting for crabs|and lots of crabs',
      '“Hana loves art; __.”|she paints every day|painting every day|and also painting',
      '“The bus was full; __.”|we had to stand|so many people|because of the game',
    ] },
    { id: 'mark-jobs', ask: '', tip: 'Picture each mark and the job it does in a sentence.', lines: [
      'Which mark introduces a list after a complete sentence?|colon|semicolon|comma',
      'Which mark can join two related sentences with no joining word?|semicolon|comma|question mark',
      'What should come before a colon that starts a list?|a complete sentence|a single verb|a joining word',
      'In “I like plums; Mum likes figs.” what does the semicolon do?|joins two sentences|starts a list|ends a question',
      'In “Pack this: a hat.” what does the colon tell you?|something is coming|the sentence is over|someone is talking',
    ] },
  ],
};
