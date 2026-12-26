import type { BankSkill } from '../bank';

/** RS.Y1.WRD.PRT.P3: Full stops and exclamation marks */
export const END_MARKS: BankSkill = {
  id: 'end-marks',
  help: { title: 'Find where sentences begin and end', steps: ['A sentence starts with a capital letter.', 'It can end with a full stop.', 'It can end with an exclamation mark, to show a big feeling.'] },
  types: [
    { id: 'first-end', ask: 'Which word ends the first sentence?', tip: 'Look for the first full stop or exclamation mark.', lines: [
      'The cat sat down. It fell asleep!|down|cat|asleep',
      'Look out! The branch is falling.|out|branch|falling',
      'We won! I hugged my team.|won|hugged|team',
      'The rain stopped. We went to play.|stopped|rain|play',
      'I lost my tooth! It was wobbly.|tooth|lost|wobbly',
    ], whys: [
      'The first full stop comes just after “down”.',
      'The first exclamation mark comes just after “out”.',
      'The first exclamation mark comes just after “won”.',
      'The first full stop comes just after “stopped”.',
      'The first exclamation mark comes just after “tooth”.',
    ] },
    { id: 'count', ask: 'How many sentences are there?', tip: 'Count the full stops and the exclamation marks.', lines: [
      'Stop! The light is red.|2|1|3',
      'Wow! What a big fish! Dad was so happy.|3|2|1',
      'The kitten chased the ball under the bed.|1|2|3',
      'It is my birthday! I am seven.|2|1|3',
      'Run! The tide is coming in! We must go.|3|1|2',
    ], whys: [
      'One sentence ends after “Stop”, the other after “red”.',
      'Sentences end after “Wow”, “fish” and “happy”.',
      'There is only one end mark, the full stop.',
      'There is an exclamation mark, then a full stop.',
      'Sentences end after “Run”, “in” and “go”.',
    ] },
    { id: 'feeling', ask: '', tip: 'Say it the way the person would. How do they feel?', lines: [
      '“We won the cup!” What does the ! show?|a big feeling|a question|a list',
      '“Help! I am stuck!” What does the ! show?|a big feeling|a pause|a name',
      '“What a huge whale!” What does the ! show?|surprise|a question|the start',
      '“I got a puppy!” How does the person feel?|excited|sleepy|bored',
      '“Oh no! My ice cream fell!” How does the person feel?|upset|calm|sleepy',
    ], whys: [
      'Winning a cup is exciting. The mark shows that big feeling.',
      'Someone is stuck and needs help. That is a big feeling.',
      'A huge whale is amazing to see. The mark shows surprise.',
      'Getting a puppy is a happy thing. So they are excited.',
      'Dropping an ice cream is sad. “Oh no” shows that too.',
    ] },
    { id: 'pick-mark', ask: 'Which mark fits best at the end?', quiet: true, tip: 'Is it a big feeling, or just telling?', lines: [
      'Look out, a snake__|!|,',
      'Hooray, we did it__|!|,',
      'I put my cup on the bench__|.|,',
      'My shoes are by the door__|.|,',
      'Ouch, that really hurt__|!|,',
    ], whys: [
      'Seeing a snake is a shock. This warns people.',
      '“Hooray” shows a big happy feeling.',
      'This just tells where the cup went.',
      'This just tells where the shoes are.',
      '“Ouch” shows a big feeling of pain.',
    ] },
    { id: 'second-start', ask: 'Which word starts the second sentence?', tip: 'Go past the first end mark. Look for the capital letter.', lines: [
      'The wind blew. Leaves went everywhere!|Leaves|wind|went',
      'Come here! Your lunch is ready.|Your|Come|lunch',
      'I can hear a ruru. It is calling.|It|ruru|calling',
      'Yum! This pie is hot.|This|Yum|pie',
      'Nana came over. We made scones.|We|over|scones',
    ], whys: [
      '“Leaves” has a capital, just after the first full stop.',
      '“Your” has a capital, just after “Come here!”',
      '“It” has a capital, just after the first full stop.',
      '“This” has a capital, just after “Yum!”',
      '“We” has a capital, just after the first full stop.',
    ] },
    { id: 'why-capital', ask: '', tip: 'Is it about the start or the end? Look there.', lines: [
      '“The boat is blue.” Why does The have a capital?|It starts the sentence.|It is a name.|It ends the sentence.',
      '“My hat is off!” Why does My have a capital?|It starts the sentence.|It is the longest word.|It ends the sentence.',
      '“Birds can fly.” Why does Birds have a capital?|It starts the sentence.|It is a big word.|It ends the sentence.',
      '“He ran home.” What tells you the sentence is over?|the full stop|the word ran|the capital H',
      '“We are here!” What tells you the sentence is over?|the exclamation mark|the word are|the capital W',
    ], whys: [
      '“The” is the first word, so it gets a capital.',
      '“My” is the first word, so it gets a capital.',
      '“Birds” is the first word, so it gets a capital.',
      'The full stop comes at the end of the sentence.',
      'The exclamation mark comes at the end of the sentence.',
    ] },
    { id: 'right-one', ask: 'Which one is written correctly?', tip: 'Check the start and the end.', lines: [
      'Tell about a late bus.|The bus was late.|the bus was late.|The bus was late',
      'Warn a friend about a car.|Watch out!|watch out!|watch Out',
      'Tell about the pool.|We went swimming.|we went swimming.|We went swimming',
      'Tell about a frog.|The frog jumped.|the frog jumped|the frog jumped.',
      'Tell about a big win.|We won!|we won!|we Won!',
    ], whys: [
      'It has a capital “T” and a full stop.',
      'It has a capital “W” and an exclamation mark.',
      'It has a capital “W” and a full stop.',
      'It has a capital “T” and a full stop.',
      'It has a capital “W” and an exclamation mark.',
    ] },
    { id: 'where-stop', ask: 'Where does the first sentence end?', tip: 'Read a few words, then stop. Does each part make sense?', lines: [
      'The door was open the dog ran out.|after open|after door|after dog',
      'My kitten is soft she likes to nap.|after soft|after kitten|after likes',
      'Mia made a card it was for Koro.|after card|after made|after for',
      'The pool is cold I cannot get in.|after cold|after pool|after can',
      'We saw a seal it was fast asleep.|after seal|after saw|after was',
    ], whys: [
      '“The door was open” makes sense. Then a new idea starts.',
      '“My kitten is soft” makes sense. Then “she” starts the next sentence.',
      '“Mia made a card” makes sense. Then “it” starts the next sentence.',
      '“The pool is cold” makes sense. Then “I” starts the next sentence.',
      '“We saw a seal” makes sense. Then “it” starts the next sentence.',
    ] },
  ],
};
