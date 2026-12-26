import type { BankSkill } from './bank';

export const SENTENCE_ENDS_Y6: BankSkill = {
  id: 'sentence-ends-y6',
  help: { title: 'Every sentence needs a start and an end', steps: ['Read it aloud and listen for each full idea.', 'End each one with a full stop or question mark.', 'Start the next one with a capital letter.'] },
  types: [
    { id: 'missing-stop', ask: '', tip: 'Read each part aloud. Find where one full idea ends and another begins.', lines: [
      '“The ferry was late. We waited on the wharf Dad bought us chips.” Where is a full stop missing?|after wharf|after waited|after Dad',
      '“Mia found a crab it was tiny. She put it back.” Where is a full stop missing?|after crab|after found|after tiny',
      '“We reached the top of the hill the view was huge. We rested.” Where is a full stop missing?|after hill|after top|after view',
      '“The hens were hungry. Tama fed them wheat they were happy.” Where is a full stop missing?|after wheat|after Tama|after fed',
      '“I love the library it is quiet. I read there.” Where is a full stop missing?|after library|after love|after quiet',
      '“The lights went out. Nana lit a candle we played cards.” Where is a full stop missing?|after candle|after Nana|after lit',
    ] },
    { id: 'capitals', ask: '', tip: 'Check the very first word and the word after each full stop.', lines: [
      '“we left at six. the road was icy. We drove slowly.” How many capital letters are missing?|2|1|3',
      '“The sun rose. birds began to sing. we got up.” How many capital letters are missing?|2|1|3',
      '“our team won. we were thrilled. the coach clapped.” How many capital letters are missing?|3|2|4',
      '“Ana made soup. it was hot. She blew on it.” How many capital letters are missing?|1|2|3',
      '“it rained. we stayed in. Dad made scones. they were good.” How many capital letters are missing?|3|2|4',
    ] },
    { id: 'word-before', ask: '', tip: 'Say it slowly. Which word is the last one of the first idea?', lines: [
      '“Nobody spoke the door slowly opened.” Which word needs a full stop after it?|spoke|door|slowly',
      '“The whistle blew everyone ran.” Which word needs a full stop after it?|blew|whistle|everyone',
      '“Our waka was ready we pushed off.” Which word needs a full stop after it?|ready|waka|pushed',
      '“The kettle boiled Mum made tea.” Which word needs a full stop after it?|boiled|kettle|Mum',
      '“My legs were tired I sat on a log.” Which word needs a full stop after it?|tired|legs|sat',
    ] },
    { id: 'count', ask: 'How many sentences should this be?', tip: 'Count the full ideas. Each one is its own sentence.', lines: [
      '“The sun set we lit the fire it was warm.”|3|2|4',
      '“Hana has a rabbit its name is Moss.”|2|1|3',
      '“The bell rang we lined up the teacher smiled we went in.”|4|3|5',
      '“My brother can swim very well for his age.”|1|2|3',
      '“The wind picked up the waves grew we rowed home.”|3|2|4',
    ] },
    { id: 'ask-or-tell', ask: 'Which mark goes at the end?', sound: true, tip: 'Is it asking someone for an answer, or only telling?', lines: [
      'Where did you put my boots__|?|.',
      'We asked if the shop was open__|.|?',
      'Can the ferry sail in this wind__|?|.',
      'I wonder what is in the box__|.|?',
      'How many eggs did the hens lay__|?|.',
      'Dad told us how kites are made__|.|?',
    ] },
    { id: 'which-right', ask: 'Which one is written correctly?', sound: true, tip: 'Check for two ideas, each with a capital at the start and a mark at the end.', lines: [
      'Look at the capitals and full stops.|We won. Everyone cheered.|We won everyone cheered.|We won. everyone cheered.',
      'Look at the capitals and full stops.|The cat sat. It purred.|The cat sat it purred.|The cat. Sat it purred.',
      'Look at the capitals and full stops.|I can’t stay. It’s late.|I can’t stay it’s late.|I can’t. Stay it’s late.',
      'Look at the capitals and full stops.|Who’s there? It is me.|Who’s there. It is me?|Who’s there it is me.',
      'Look at the capitals and full stops.|Snow fell. We made a fort.|Snow fell we made a fort.|Snow fell. we made a fort.',
    ] },
    { id: 'comma-join', ask: 'What goes in the gap?', sound: true, tip: 'Is each side a full idea on its own? A comma is too weak to split them.', lines: [
      'The tide was out__ We looked for shells.|.|,',
      'My torch went flat__ Rua lent me one.|.|,',
      'The movie ended__ Everyone clapped.|.|,',
      'When the movie ended__ everyone clapped.|,|.',
      'If the tide is out__ we can look for shells.|,|.',
      'After we had eaten__ we washed the plates.|,|.',
    ] },
    { id: 'next-word', ask: 'Which word starts the second sentence?', tip: 'Find the end of the first full idea, then look at the very next word.', lines: [
      '“The bus stopped at the zoo we all got off.”|we|zoo|all',
      '“Sione dropped his ice cream the dog was pleased.”|the|cream|was',
      '“The sky turned pink it was nearly night.”|it|pink|nearly',
      '“I packed my togs today is swimming day.”|today|togs|swimming',
      '“Grandad grows beans they climb up the fence.”|they|beans|climb',
    ] },
  ],
};
