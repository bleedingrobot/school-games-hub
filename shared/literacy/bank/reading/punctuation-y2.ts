import type { BankSkill } from '../bank';

/** RS.Y2.WRD.PRT.P1: What punctuation tells you */
export const PUNCTUATION_Y2: BankSkill = {
  id: 'punctuation-y2',
  help: { title: 'Each mark has a job', steps: ['A question mark shows asking. An exclamation mark shows a big feeling.', 'Speech marks show talking.', 'A comma shows a small pause, or splits up a list.'] },
  types: [
    { id: 'question', ask: '', quiet: true, tip: 'What is the sentence doing?', lines: [
      '“Where is my hat?” What does the ? tell you?|Someone is asking.|Someone is shouting.|It is a list.',
      '“Can we go now?” What does the ? tell you?|It is a question.|It is a big surprise.|There is more to come.',
      '“Who ate the cake?” Why is there a ? at the end?|to show it is asking|to show it is loud|to show a pause',
      '“How old are you?” Which mark shows that this is a question?|?|“ ”|,',
      '“Why is the sky blue?” What should your voice sound like?|asking something|very angry|sleepy',
    ], whys: [
      'A question mark shows someone wants to find out.',
      'The mark shows this asks for an answer.',
      'The words ask “who”, so it needs that mark.',
      'The mark “?” goes at the end of a question.',
      'It is a question, so your voice asks.',
    ] },
    { id: 'exclaim', ask: '', quiet: true, tip: 'What feeling goes with it?', lines: [
      '“That is amazing!” What does the ! tell you?|There is a big feeling.|It is a question.|It is a list.',
      '“Stop right there!” How should you read this?|with a strong voice|with a sleepy voice|as a question',
      '“We saw a real shark!” Why is there a ! at the end?|to show excitement|to ask something|to show a list',
      '“Ouch!” What does the ! tell you?|It really hurt.|It did not hurt.|Someone is asking.',
      '“You scared me!” Which mark shows the strong feeling?|!|.|,',
    ], whys: [
      'The mark shows the speaker feels amazed.',
      'The mark and the words show it is urgent.',
      'Seeing a shark is exciting.',
      '“Ouch” is what you cry when something hurts.',
      'The mark “!” shows a big feeling.',
    ] },
    { id: 'speech', ask: '', tip: 'Find the speech marks. Check what is inside and outside.', lines: [
      '“I’m ready,” said Lani. What do the speech marks show?|the words Lani said|a list of things|a question',
      'Dad said, “Dinner time.” Why are there speech marks?|to show what Dad said|to show a big feeling|to end the page',
      '“Look up,” he said. Where do the speech marks go?|around the spoken words|around his name|at the end only',
      '“Hi,” said Tom. “Hi,” said Mia. How many people talk?|2|1|4',
      '“I can’t see,” said Ria. Which words are outside the speech marks?|said Ria|I can’t see',
    ], whys: [
      'The marks go around the words Lani spoke.',
      '“Dinner time” is what Dad said.',
      'Speech marks hug the words that are spoken.',
      'Tom says “Hi” and Mia says “Hi”.',
      '“Said Ria” is not inside the marks.',
    ] },
    { id: 'comma-list', ask: '', tip: 'Point to each thing. A comma or “and” splits them.', lines: [
      '“I need eggs, milk, flour and jam.” What do the commas do?|split up the list|show a question|show talking',
      '“We saw kea, tūī and ruru.” How many kinds of bird?|3|2|1',
      '“Pack a hat, a towel and togs.” Why is there a comma after hat?|It is a list.|It is the end.|It is a shout.',
      '“Red, blue, green and gold flags flew.” How many colours?|4|3|2',
      '“My dog is big, black and noisy.” What does the comma split up?|words about the dog|two dogs|two sentences',
    ], whys: [
      'Eggs, milk, flour and jam are a list.',
      'Kea, tūī and ruru are three birds.',
      'A hat, a towel and togs are a list.',
      'Red, blue, green and gold are four colours.',
      '“Big” and “black” both describe the dog.',
    ] },
    { id: 'comma-pause', ask: '', tip: 'Find the comma. Read the words on each side.', lines: [
      '“After lunch, we ran.” What should you do at the comma?|pause a little|stop reading|shout',
      '“When it rains, the frogs come out.” Where is the pause?|after rains|after frogs|after the',
      '“Yes, you can come.” What does the comma tell you?|to take a small pause|to ask|to shout',
      '“Tama, your mum is here.” Who is being talked to?|Tama|Mum',
      '“In the end, everyone was safe.” Where is the pause?|after end|after was|after safe',
    ], whys: [
      'A comma is a small rest, not a stop.',
      'The comma comes just after “rains”.',
      'The comma after “Yes” makes a little rest.',
      'The speaker says Tama’s name to talk to Tama.',
      'The comma comes just after “end”.',
    ] },
    { id: 'pick-end', ask: 'Which mark goes at the end?', quiet: true, tip: 'Is it asking, telling, or a big feeling?', lines: [
      'Where did you put the keys__|?|.|,',
      'I put them on the hook__|.|?|,',
      'What time does it start__|?|.|,',
      'My sister is ten__|.|?|,',
      'Do you like feijoas__|?|.|,',
    ], whys: [
      'It asks where the keys are.',
      'This tells where the keys went.',
      'It asks what time, so it is a question.',
      'This just tells how old she is.',
      'It asks if you like feijoas.',
    ] },
    { id: 'same-words', ask: '', tip: 'Say each one the way its mark tells you.', lines: [
      '“You won.” and “You won!” Which one sounds more excited?|You won!|You won.',
      '“It’s gone.” and “It’s gone?” Which one is asking?|It’s gone?|It’s gone.',
      '“Really?” What does the speaker want?|an answer|a rest|a drink',
      '“He’s here!” and “He’s here?” Which one is not sure?|He’s here?|He’s here!',
      '“Sit.” and “Sit!” Which one is louder?|Sit!|Sit.',
    ], whys: [
      'The exclamation mark shows the bigger feeling.',
      'The question mark shows someone is asking.',
      'The question mark asks someone to reply.',
      'A question mark shows the speaker is not sure.',
      'The exclamation mark makes it louder and stronger.',
    ] },
    { id: 'name-mark', ask: '', tip: 'Think what the mark does. Then think of its name.', lines: [
      '“?” What is this mark called?|a question mark|a full stop|a comma',
      '“!” What is this mark called?|an exclamation mark|a question mark|a comma',
      '“,” What is this mark called?|a comma|a full stop|a speech mark',
      '“.” What is this mark called?|a full stop|a comma|a question mark',
      'Which marks go around spoken words?|speech marks|commas|full stops',
    ], whys: [
      'It goes at the end of a question.',
      'It shows a shout or a big feeling.',
      'It shows a small pause.',
      'It stops a telling sentence.',
      'They go around the words someone speaks.',
    ], also: { title: 'What the names mean', steps: ['A question mark ends a question.', 'An exclamation mark shows a big feeling.', 'A comma shows a small pause.', 'A full stop ends a telling sentence.', 'Speech marks show when someone is talking.'] } },
  ],
};
