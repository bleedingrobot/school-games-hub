import type { BankSkill } from './bank';

const WHAT = { ask: 'What kind of sentence is this?' };
const SIMPLE = 'a simple sentence|a compound sentence';
const COMPOUND = 'a compound sentence|a simple sentence';

export const SIMPLE_COMPOUND: BankSkill = {
  id: 'simple-compound',
  help: { title: 'One full idea, or two joined up?', steps: ['A simple sentence has one full idea.', 'A compound sentence has two, joined by a word like and, but or so.', 'Cover the joining word. Is there a whole sentence on each side?'], also: { title: 'What the names mean', steps: ['A simple sentence has one full idea: The dog ran.', 'A compound sentence joins two full ideas: The dog ran and I sat.'] } },
  types: [
    { id: 'simple', ...WHAT, tip: 'How many things happen? It can be long and still have one full idea.', lines: [
      `“The big dog barked at the gate.”|${SIMPLE}`,
      `“My aunty lives by the sea.”|${SIMPLE}`,
      `“The old bus stopped outside our school.”|${SIMPLE}`,
      `“We found a tiny crab under a rock.”|${SIMPLE}`,
      `“The wind blew all night.”|${SIMPLE}`,
    ], whys: [
      'Only one thing happens: the dog barked. The rest adds detail.',
      'There is one full idea, about where my aunty lives.',
      'Only one thing happens: the bus stopped.',
      'Only one thing happens: we found a crab.',
      'Only one thing happens: the wind blew.',
    ] },
    { id: 'and', ...WHAT, tip: 'Look on each side of the word and.', lines: [
      `“The dog barked and the cat ran away.”|${COMPOUND}`,
      `“I set the table and Dad made tea.”|${COMPOUND}`,
      `“The rain stopped and the sun came out.”|${COMPOUND}`,
      `“Mia played the drum and Tama sang.”|${COMPOUND}`,
      `“The bell rang and we lined up.”|${COMPOUND}`,
    ], whys: [
      '“The dog barked” and “the cat ran away” could each be a sentence.',
      '“I set the table” and “Dad made tea” could each be a sentence.',
      '“The rain stopped” and “the sun came out” could each be a sentence.',
      '“Mia played the drum” and “Tama sang” could each be a sentence.',
      '“The bell rang” and “we lined up” could each be a sentence.',
    ] },
    { id: 'but-so-or', ...WHAT, tip: 'Look on each side of “but”, “so” or “or”.', lines: [
      `“We looked for shells, but we found none.”|${COMPOUND}`,
      `“I was cold, so I put on a jumper.”|${COMPOUND}`,
      `“You can walk, or you can ride your bike.”|${COMPOUND}`,
      `“The soup was hot, so we let it cool.”|${COMPOUND}`,
      `“Hana likes kiwifruit, but Ben likes plums.”|${COMPOUND}`,
    ], whys: [
      '“We looked for shells” and “we found none” are both full ideas.',
      '“I was cold” and “I put on a jumper” are both full ideas.',
      '“You can walk” and “you can ride your bike” are both full ideas.',
      '“The soup was hot” and “we let it cool” are both full ideas.',
      '“Hana likes kiwifruit” and “Ben likes plums” are both full ideas.',
    ] },
    { id: 'tricky-and', ...WHAT, tip: 'The word “and” might only join two words, not two full ideas.', lines: [
      `“Mia and Dad swam at the beach.”|${SIMPLE}`,
      `“I packed a towel and a hat.”|${SIMPLE}`,
      `“The black and white cat is asleep.”|${SIMPLE}`,
      `“Nana grows beans and corn.”|${SIMPLE}`,
      `“Rua and his sister share a room.”|${SIMPLE}`,
    ], whys: [
      '“and” only joins two people, Mia and Dad. They did one thing together.',
      '“and” only joins two things that were packed.',
      '“and” only joins two colours of one cat.',
      '“and” only joins two plants that Nana grows.',
      '“and” only joins two people who share the room.',
    ] },
    { id: 'pick-compound', ask: '', tip: 'Find the one with a full idea on each side of a joining word.', lines: [
      'Which one is a compound sentence?|We swam, but Dad read.|We swam at the beach.|Mia and Dad swam.',
      'Which one is a compound sentence?|I fell, so Mum helped me.|I fell off my bike.|Mum helped Ana and me.',
      'Which one is a compound sentence?|Ben sang and Ana danced.|Ben and Ana danced.|Ana danced on the stage.',
      'Which one is a compound sentence?|It was late, so we left.|We left the big hall.|Sione and Rua left early.',
      'Which one is a compound sentence?|The tūī sang and I listened.|The tūī sang in the tree.|I like tūī and kererū.',
    ], whys: [
      '“We swam” and “Dad read” are two full ideas joined by “but”.',
      '“I fell” and “Mum helped me” are two full ideas joined by “so”.',
      '“Ben sang” and “Ana danced” are two full ideas joined by “and”.',
      '“It was late” and “we left” are two full ideas joined by “so”.',
      '“The tūī sang” and “I listened” are two full ideas joined by “and”.',
    ] },
    { id: 'pick-simple', ask: '', tip: 'Find the one with only one full idea.', lines: [
      'Which one is a simple sentence?|The hens laid six eggs.|I called and the hens came.|I looked, but I saw no eggs.',
      'Which one is a simple sentence?|Kai and Mia built a hut.|Kai dug and Mia built.|It rained, so we built a hut.',
      'Which one is a simple sentence?|The baby has two teeth.|I sang and the baby slept.|He is small, but he is loud.',
      'Which one is a simple sentence?|We ate chips on the wharf.|I ate and Dad fished.|I was full, so I stopped.',
      'Which one is a simple sentence?|Our team won the game.|We ran, but they were fast.|I passed and Hemi scored.',
    ], whys: [
      'There is one idea, the hens laid eggs. The others join two ideas.',
      'Kai and Mia did one thing together, so it is one idea.',
      'There is one idea, about the baby’s teeth.',
      'Only one thing happens: we ate chips.',
      'Only one thing happens: our team won.',
    ] },
    { id: 'joiner', ask: 'Which word joins the two full ideas?', tip: 'Find the word in the middle, with a full idea on each side.', lines: [
      '“I was tired, so I went to bed.”|so|was|to',
      '“Dad cooked and I washed up.”|and|cooked|up',
      '“The path was steep, but we kept going.”|but|was|we',
      '“You can draw, or you can read.”|or|can|you',
      '“The tide came in, so we moved our towels.”|so|in|our',
    ], whys: [
      '“so” sits between “I was tired” and “I went to bed”.',
      '“and” sits between “Dad cooked” and “I washed up”.',
      '“but” sits between “The path was steep” and “we kept going”.',
      '“or” sits between “You can draw” and “you can read”.',
      '“so” sits between “The tide came in” and “we moved our towels”.',
    ] },
    { id: 'make', ask: 'Which words make this a compound sentence?', tip: 'You need a joining word and then a whole new idea.', lines: [
      '“The sun came out __.”|so we went outside|in the morning|over the hills',
      '“Ana kicked the ball __.”|and Ben caught it|over the fence|and the stick',
      '“We waited for the bus __.”|but it never came|for a long time|near the shop',
      '“I drew a whale __.”|and Mia drew a boat|with a blue pen|and a boat',
      '“The dog was muddy __.”|so we washed it|after its walk|from nose to tail',
    ], whys: [
      '“so” joins on a new full idea, “we went outside”.',
      '“and” joins on a new full idea, “Ben caught it”.',
      '“but” joins on a new full idea, “it never came”.',
      '“and” joins on a new full idea, “Mia drew a boat”.',
      '“so” joins on a new full idea, “we washed it”.',
    ] },
  ],
};
