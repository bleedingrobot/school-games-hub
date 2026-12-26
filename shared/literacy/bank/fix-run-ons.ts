import type { BankSkill } from './bank';

/** NZC English 2026 p. 58: Fix a run-on sentence */
export const FIX_RUN_ONS: BankSkill = {
  id: 'fix-run-ons',
  help: { title: 'A run-on is two sentences squashed together', steps: ['Find where the first idea ends.', 'Put a full stop there, or add a comma and a joining word.'] },
  types: [
    { id: 'which-fix', ask: '', sound: true, tip: 'Find the two ideas. The fix goes where they meet.', lines: [
      '“It was hot we swam.” Which one fixes it?|It was hot, so we swam.|It was hot we, swam.|It was, hot we swam.',
      '“I was cold I got a rug.” Which one fixes it?|I was cold, so I got a rug.|I was, cold I got a rug.|I was cold I got, a rug.',
      '“Mia sang we clapped.” Which one fixes it?|Mia sang, and we clapped.|Mia, sang we clapped.|Mia sang we, clapped.',
      '“The bell rang we ran in.” Which one fixes it?|The bell rang. We ran in.|The bell. Rang we ran in.|The bell rang we. Ran in.',
      '“I like figs Ben does not.” Which one fixes it?|I like figs, but Ben does not.|I like, figs Ben does not.|I like figs Ben, does not.',
    ], whys: [
      '“It was hot” and “we swam” are two ideas. A comma and “so” join them where they meet.',
      '“I was cold” is the first idea. The comma and “so” go straight after it.',
      '“Mia sang” and “we clapped” are two ideas, so the comma and “and” go between them.',
      '“The bell rang” is finished, so a full stop goes there and “We” starts a new sentence.',
      '“I like figs” is one idea. A comma and “but” lead into the different one about Ben.',
    ] },
    { id: 'stop-where', ask: '', tip: 'Read it aloud. Stop where the first idea is finished.', lines: [
      '“I fell I hurt my knee.” Where does the full stop go?|after fell|after my|after hurt',
      '“The sun is up it is warm.” Where does the full stop go?|after up|after is|after it',
      '“Leo has a dog its name is Bo.” Where does the full stop go?|after dog|after has|after name',
      '“We got to the park Ana hid.” Where does the full stop go?|after park|after got|after Ana',
      '“My boots are wet I left them out.” Where does the full stop go?|after wet|after boots|after left',
    ], whys: [
      '“I fell” is a whole idea. “I hurt my knee” is the next one.',
      '“The sun is up” is a whole idea. “it is warm” is a new one.',
      '“Leo has a dog” is a whole idea. “its name is Bo” is a new one.',
      '“We got to the park” is a whole idea. “Ana hid” is a new one.',
      '“My boots are wet” is a whole idea. “I left them out” is a new one.',
    ] },
    { id: 'written-right', ask: '', sound: true, tip: 'Each sentence needs its own capital letter and full stop.', lines: [
      'Which one is written correctly?|The dog barked. It was loud.|The dog barked it was loud.|The dog. Barked it was loud.',
      'Which one is written properly?|Sione ran. He was fast.|Sione ran he was fast.|Sione ran he. Was fast.',
      'Which one has no run-on?|I see a tūī. It is singing.|I see a tūī it is singing.|I see a. Tūī it is singing.',
      'Which one is set out well?|We made a hut. It fell down.|We made a hut it fell down.|We made. A hut it fell down.',
      'Which one has full stops right?|Nana is here. Let us eat.|Nana is here let us eat.|Nana is. Here let us eat.',
    ], why: 'There are two whole ideas, so each one has its own capital letter and full stop.' },
    { id: 'second-starts', ask: '', tip: 'Find where the first idea ends. What comes straight after it?', lines: [
      '“We ran home it was late.” Which word starts the second sentence?|it|home|late',
      '“The cat woke she wanted food.” Which word starts the second sentence?|she|woke|food',
      '“Tama can swim he can dive too.” Which word starts the second sentence?|he|swim|dive',
      '“Look at the sky stars are out.” Which word starts the second sentence?|stars|sky|out',
      '“I lost my hat both ears got cold.” Which word starts the second sentence?|both|hat|ears',
    ], whys: [
      '“We ran home” is the first idea. The next one is “it was late”.',
      '“The cat woke” is the first idea. The next one is “she wanted food”.',
      '“Tama can swim” is the first idea. The next one is “he can dive too”.',
      '“Look at the sky” is the first idea. The next one is “stars are out”.',
      '“I lost my hat” is the first idea. The next one is “both ears got cold”.',
    ] },
    { id: 'joiner', ask: 'Which joining word fixes the run-on?', tip: 'Use “so” for a result, “but” for a surprise, “or” for a choice and “and” to add more.', lines: [
      'I was tired, __ I went to bed.|so|but|or',
      'I looked for my sock, __ I could not find it.|but|so|or',
      'You can have an apple, __ you can have a pear.|or|so|because',
      'Priya got the ball, __ she kicked it hard.|and|but|or',
      'The path was muddy, __ we wore our boots.|so|or|but',
    ], whys: [
      'Going to bed happened because of being tired, and “so” shows a result.',
      'You would expect to find a sock you look for. “but” shows things went another way.',
      'You can have one fruit or the other, and “or” gives a choice.',
      'Priya got the ball and then did one more thing with it. “and” adds that on.',
      'The mud is why the boots went on, and “so” shows a result.',
    ] },
    { id: 'mark-gap', ask: 'Which mark fits the gap?', sound: true, tip: 'Say the first sentence. Does it tell you something, or ask you something?', lines: [
      'The sun came out__ We went outside.|.|,|?',
      'Is your kite red__ Mine is blue.|?|,|.',
      'The pool was shut__ We went home.|.|,|?',
      'Did Aroha make a card__ Dad will love it.|?|,|.',
      'I can hear waves__ The sea is close.|.|,|?',
    ], whys: [
      '“The sun came out” tells you something, so it ends with a full stop.',
      '“Is your kite red” asks something, so it needs a question mark.',
      '“The pool was shut” tells you something, so it ends with a full stop.',
      '“Did Aroha make a card” asks something, so it needs a question mark.',
      '“I can hear waves” tells you something, so it ends with a full stop.',
    ] },
    { id: 'spot-run-on', ask: 'Which one is a run-on?', quiet: true, tip: 'Look for two whole ideas with nothing between them.', lines: [
      'Find the squashed sentences.|The cat sat it purred.|The cat sat and purred.|The cat sat, so I sat too.',
      'One of these needs fixing.|We dug we found a shell.|We dug and found a shell.|We dug. We found a shell.',
      'Which one needs fixing?|Ben is six I am eight.|Ben is six, and I am eight.|Ben is six. I am eight.',
      'Look for the one that runs on.|It rained the grass grew.|After rain, the grass grew.|It rained, and the grass grew.',
      'Which two ideas are stuck fast?|Mum drove I read a map.|Mum drove while I read a map.|Mum drove, and I read a map.',
    ], whys: [
      '“The cat sat” and “it purred” are two whole ideas with nothing between them.',
      '“We dug” and “we found a shell” are squashed together with no mark or joining word.',
      '“Ben is six” and “I am eight” need a full stop or a joining word between them.',
      '“It rained” and “the grass grew” run straight into each other.',
      '“Mum drove” and “I read a map” are two whole ideas with nothing joining them.',
    ] },
    { id: 'how-many', ask: 'How many sentences are squashed together?', tip: 'Count each whole idea: who or what, and what it did or is like.', lines: [
      '“Ben woke up he got dressed he ate toast.”|three|two|four',
      '“The bird flew off it sat in a tree.”|two|three|four',
      '“I ran Mia hopped Leo skipped Ana walked.”|four|three|two',
      '“We packed a bag Dad got the map off we went.”|three|two|five',
      '“My sister has a new bike it is bright green.”|two|one|three',
    ], whys: [
      'Ben woke up, he got dressed and he ate toast. Each one is a whole idea.',
      'The bird flew off is one idea. It sat in a tree is another.',
      'I ran, Mia hopped, Leo skipped and Ana walked. Each person has their own idea.',
      'We packed a bag, Dad got the map and off we went. Each is a whole idea.',
      'One idea is that my sister has a bike. The other is what the bike is like.',
    ] },
  ],
};
