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
    ], why: 'A full sentence comes first and a list follows, so a colon introduces it.' },
    { id: 'right-semi', ask: '', quiet: true, tip: 'Read each side of the mark. With two full sentences and no joining word, a comma is too weak.', lines: [
      'Which one is right?|It was late; we went home.|It was; late we went home.|It was late, we went home.',
      'Which one is right?|Tama ran; Ben walked.|Tama; ran Ben walked.|Tama ran, Ben walked.',
      'Which one is right?|I like figs; Mum likes pears.|I like; figs Mum likes pears.|I like figs, Mum likes pears.',
      'Which one is right?|The hen clucked; it was cross.|The hen; clucked it was cross.|The hen clucked, it was cross.',
      'Which one is right?|Snow fell; the road closed.|Snow fell the; road closed.|Snow fell, the road closed.',
    ], why: 'The semicolon sits between two full sentences. A comma is too weak there.' },
    { id: 'semi-gap', ask: 'Which mark is missing?', sound: true, tip: 'There is a full sentence on each side, and no joining word.', lines: [
      'The sun set__ the stars came out.|;|,|?',
      'Mia can swim__ her brother is still learning.|;|,|?',
      'The shop was shut__ we tried again on Monday.|;|,|?',
      'My boots were soaked__ my socks were dry.|;|,|?',
      'Leo chose the red kite__ Ana chose the blue one.|;|,|?',
    ], why: 'A semicolon can link two full, related sentences with no joining word.' },
    { id: 'colon-place', ask: 'Where should the colon go?', tip: 'Find where the list starts. The words before the colon should make you ask “which ones?”', lines: [
      '“I need three things glue, card and string.”|after “things”|after “need”|after “glue”',
      '“Sione has two hobbies drumming and surfing.”|after “hobbies”|after “has”|after “drumming”',
      '“We packed some food rolls, fruit and cheese.”|after “food”|after “packed”|after “rolls”',
      '“The flag has three colours red, black and white.”|after “colours”|after “has”|after “red”',
      '“Priya invited two friends Mei and Ben.”|after “friends”|after “invited”|after “Mei”',
    ], whys: [
      '“I need three things” is complete, and then the things are listed.',
      '“Sione has two hobbies” is complete, and then they are named.',
      '“We packed some food” is complete, and the list of food follows.',
      '“The flag has three colours” is complete, and then come the colours.',
      '“Priya invited two friends” is complete, and then they are named.',
    ] },
    { id: 'right-colon', ask: '', quiet: true, tip: 'Before the colon there is a full sentence. After it come only the items.', lines: [
      'Which one is right?|Get two things: tea and cake.|Get: two things, tea and cake.|Get two: things, tea and cake.',
      'Which one is right?|I got two gifts: tea and jam.|I got: two gifts, tea and jam.|I got two: gifts, tea and jam.',
      'Which one is right?|She has one wish: a puppy.|She has: one wish, a puppy.|She has one: wish, a puppy.',
      'Which one is right?|We need these: milk and eggs.|We need: these, milk and eggs.|We: need these, milk and eggs.',
      'Which one is right?|Pick one drink: milk or tea.|Pick: one drink, milk or tea.|Pick one: drink, milk or tea.',
    ], whys: [
      '“Get two things” is complete, and only the two items follow.',
      '“I got two gifts” is complete, and only the gifts follow.',
      '“She has one wish” is complete, and then comes the wish.',
      '“We need these” is complete, and only the items follow.',
      '“Pick one drink” is complete, and then come the drinks.',
    ] },
    { id: 'before-colon', ask: '', tip: 'Say each choice alone. If you must ask “have what?” or “are what?”, it is not finished.', lines: [
      'Which words can come before a colon and a list?|I have three pets|My pets are|I have',
      'Which words can come before a colon and a list?|Ben packed two items|Ben packed|The items are',
      'Which words can come before a colon and a list?|We grow some vegetables|We grow|Our vegetables are',
      'Which words can come before a colon and a list?|The kit has four parts|The parts are|The kit has',
      'Which words can come before a colon and a list?|Mum bought some fruit|Mum bought|The fruit was',
    ], whys: [
      '“I have three pets” is a full sentence before the list starts.',
      '“Ben packed two items” is complete. “Ben packed” leaves out what.',
      '“We grow some vegetables” is a full sentence on its own.',
      '“The kit has four parts” is complete before the list.',
      '“Mum bought some fruit” is a full sentence on its own.',
    ] },
    { id: 'after-semi', ask: 'Which words can follow the semicolon?', tip: 'The words after it need to work as a sentence on their own.', lines: [
      '“The rain stopped; __.”|the sun came out|and very sunny|because of the wind',
      '“Dad lit the fire; __.”|the room grew warm|and a warm room|with some dry wood',
      '“The tide was low; __.”|we hunted for crabs|hunting for crabs|and lots of crabs',
      '“Hana loves art; __.”|she paints every day|painting every day|and also painting',
      '“The bus was full; __.”|we had to stand|so many people|because of the game',
    ], why: 'It has its own doer and action, so it works as a sentence on its own.' },
    { id: 'mark-jobs', ask: '', tip: 'Picture each mark and the job it does in a sentence.', lines: [
      'Which mark introduces a list after a complete sentence?|colon|semicolon|comma',
      'Which mark can join two related sentences with no joining word?|semicolon|comma|question mark',
      'What should come before a colon that starts a list?|a complete sentence|a single verb|a joining word',
      'In “I like plums; Mum likes figs.” what does the semicolon do?|joins two sentences|starts a list|ends a question',
      'In “Pack this: a hat.” what does the colon tell you?|something is coming|the sentence is over|someone is talking',
    ], whys: [
      'A colon follows a full sentence and points ahead to the list.',
      'A semicolon can join two related sentences by itself.',
      'A list colon needs a full sentence before it.',
      '“I like plums” and “Mum likes figs” are sentences that it joins.',
      'The colon points ahead, so the thing to pack comes next.',
    ] },
  ],
};
