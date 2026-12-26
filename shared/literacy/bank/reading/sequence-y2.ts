import type { BankSkill } from '../bank';

/** RS.Y2.CMP.STR.P4: First, next, last */
export const SEQUENCE_Y2: BankSkill = {
  id: 'sequence-y2',
  help: { title: 'Put it in order', steps: ['Look for words like first, then and last.', 'Watch out for before and after.', 'Go back and check.'] },
  texts: {
    sandwich: 'First, Ana got some bread. Next, she put on butter. Then she added cheese. Last, she cut it in half.',
    bus: 'Before Dan got on the bus, he fed his fish. On the bus he read a book. At school he hung up his bag.',
    monarch: 'A monarch starts as an egg. A caterpillar comes out and eats and eats. It makes a green case. Then a butterfly comes out.',
    marae: 'We waited at the gate. We heard the call and walked on. Then we sat down for the speeches. After a song, we had kai.',
    nan: 'Dear Nan, ¶ On Monday we went to the zoo. On Tuesday it rained, so I drew a lion. Today we will swim. ¶ Love, Tūī',
    bean: 'Fill a pot with soil. Make a hole with your finger. Drop in a bean. Cover it up, then give it water.',
    scooter: 'Rosa fell off her scooter. Her brother ran to get Mum. Mum washed Rosa’s knee. She put on a plaster. Then Rosa had a hug.',
    hens: 'Hen helpers ¶ Shut the gate before you feed the hens. After you feed them, get the eggs. Wash your hands last.',
    beach: 'We dug for pipi when the sun came up. At lunch we cooked them. After a nap, we played cricket. We went home in the dark.',
    goat: 'The wind took Pita’s hat. It landed in a tree. A goat pulled it down and chewed it. Pita got it back with a hole in it!',
  },
  types: [
    { id: 'first', ask: '', tip: 'The first thing is not always the first thing you read.', lines: [
      'bus: What did Dan do first?|fed his fish|got on the bus|read a book',
      'marae: What did we do first?|waited at the gate|heard the call|sat down',
      'bean: What do you do first?|fill the pot|make a hole|drop in a bean',
      'hens: What do you do first?|shut the gate|feed the hens|get the eggs',
      'beach: What did we do first?|dug for pipi|cooked the pipi|played cricket',
    ] },
    { id: 'last', ask: '', tip: 'Check that nothing else comes after it.', lines: [
      'sandwich: What did Ana do last?|cut it in half|added cheese|put on butter',
      'monarch: What comes last?|the butterfly|the green case|the caterpillar',
      'nan: What will Tūī do last?|swim|draw a lion|go to the zoo',
      'scooter: What happened last?|Rosa had a hug.|Rosa got a plaster.|Mum washed her knee.',
      'goat: What happened last?|Pita got his hat back.|The goat pulled the hat down.|The hat landed in a tree.',
    ] },
    { id: 'after', ask: '', tip: 'Find the thing in the question, then read on.', lines: [
      'sandwich: What did Ana do just after she got the bread?|put on butter|added cheese|cut it in half',
      'marae: What did we do just after we heard the call?|walked on|had kai|sang a song',
      'bean: What do you do just after you make the hole?|drop in the bean|give it water|cover it up',
      'hens: What do you do just after you feed the hens?|get the eggs|wash your hands|shut the gate',
      'goat: What happened just after the wind took the hat?|It landed in a tree.|A goat chewed it.|Pita got it back.',
    ] },
    { id: 'before', ask: '', tip: 'Find the thing in the question, then look back.', lines: [
      'bus: What did Dan do before he got on the bus?|fed his fish|read a book|hung up his bag',
      'monarch: What is there just before the butterfly?|a green case|an egg|a caterpillar',
      'nan: What did Tūī do the day before drawing the lion?|went to the zoo|went for a swim|stayed in from the rain',
      'scooter: What did Mum do just before she put on the plaster?|washed Rosa’s knee|gave Rosa a hug|got the scooter',
      'beach: What did we do just before we played cricket?|had a nap|cooked pipi|went home',
    ] },
    { id: 'between', ask: '', tip: 'Find both things, then look in the middle.', lines: [
      'sandwich: What came between the butter and the cutting?|the cheese|the bread|the jam',
      'monarch: What comes between the egg and the green case?|the caterpillar|the butterfly|the leaf',
      'marae: What came between the speeches and the kai?|a song|a call|a walk',
      'bean: What do you do between making the hole and covering it?|drop in the bean|fill the pot|give it water',
      'beach: What did we do between digging and the nap?|cooked the pipi|played cricket|went home',
    ] },
    { id: 'number', ask: '', tip: 'Count each thing as you read it.', lines: [
      'sandwich: What was the third thing Ana did?|added cheese|put on butter|cut it in half',
      'monarch: What comes second?|a caterpillar|a green case|an egg',
      'bean: What is the third thing you do?|drop in a bean|make a hole|cover it up',
      'scooter: What was the second thing that happened?|Her brother ran to Mum.|Rosa fell off.|Mum washed her knee.',
      'goat: What was the third thing that happened?|A goat got the hat.|Pita got the hat.|A tree got the hat.',
    ] },
    { id: 'when', ask: '', tip: 'Look for time words close to the thing in the question.', lines: [
      'bus: When did Dan read his book?|on the bus|before the bus|at school',
      'marae: When did we eat?|after the song|before the speeches|before the call',
      'nan: When did Tūī draw a lion?|on Tuesday|on Monday|today',
      'hens: When do you wash your hands?|at the end|at the start|before you get the eggs',
      'beach: When did we cook the pipi?|at lunch|when the sun came up|after a nap',
    ] },
    { id: 'order', ask: '', tip: 'Check each part of the list with the text.', lines: [
      'bus: Which shows the right order?|fish, book, bag|book, fish, bag|bag, book, fish',
      'nan: Which shows the right order?|zoo, lion, swim|lion, zoo, swim|swim, zoo, lion',
      'scooter: Which shows the right order?|fall, wash, plaster|fall, plaster, wash|wash, fall, plaster',
      'hens: Which shows the right order?|gate, feed, eggs|feed, gate, eggs|eggs, feed, gate',
      'goat: Which shows the right order?|wind, tree, goat|wind, goat, tree|tree, wind, goat',
    ] },
  ],
};
