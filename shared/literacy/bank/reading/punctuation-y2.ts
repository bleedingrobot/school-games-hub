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
    ] },
    { id: 'exclaim', ask: '', quiet: true, tip: 'What feeling goes with it?', lines: [
      '“That is amazing!” What does the ! tell you?|There is a big feeling.|It is a question.|It is a list.',
      '“Stop right there!” How should you read this?|with a strong voice|with a sleepy voice|as a question',
      '“We saw a real shark!” Why is there a ! at the end?|to show excitement|to ask something|to show a list',
      '“Ouch!” What does the ! tell you?|It really hurt.|It did not hurt.|Someone is asking.',
      '“You scared me!” Which mark shows the strong feeling?|!|.|,',
    ] },
    { id: 'speech', ask: '', tip: 'What is inside the marks?', lines: [
      '“I’m ready,” said Lani. What do the speech marks show?|the words Lani said|a list of things|a question',
      'Dad said, “Dinner time.” Why are there speech marks?|to show what Dad said|to show a big feeling|to end the page',
      '“Look up,” he said. Where do the speech marks go?|around the spoken words|around his name|at the end only',
      '“Hi,” said Tom. “Hi,” said Mia. How many people talk?|2|1|4',
      '“I can’t see,” said Ria. Which words are outside the speech marks?|said Ria|I can’t see',
    ] },
    { id: 'comma-list', ask: '', tip: 'The commas split up the things in a list.', lines: [
      '“I need eggs, milk, flour and jam.” What do the commas do?|split up the list|show a question|show talking',
      '“We saw kea, tūī and ruru.” How many kinds of bird?|3|2|1',
      '“Pack a hat, a towel and togs.” Why is there a comma after hat?|It is a list.|It is the end.|It is a shout.',
      '“Red, blue, green and gold flags flew.” How many colours?|4|3|2',
      '“My dog is big, black and noisy.” What does the comma split up?|words about the dog|two dogs|two sentences',
    ] },
    { id: 'comma-pause', ask: '', tip: 'A comma tells you to pause a little.', lines: [
      '“After lunch, we ran.” What should you do at the comma?|pause a little|stop reading|shout',
      '“When it rains, the frogs come out.” Where is the pause?|after rains|after frogs|after the',
      '“Yes, you can come.” What does the comma tell you?|to take a small pause|to ask|to shout',
      '“Tama, your mum is here.” Who is being talked to?|Tama|Mum',
      '“In the end, everyone was safe.” Where is the pause?|after end|after was|after safe',
    ] },
    { id: 'pick-end', ask: 'Which mark goes at the end?', quiet: true, tip: 'Is it asking, telling, or a big feeling?', lines: [
      'Where did you put the keys__|?|.|,',
      'I put them on the hook__|.|?|,',
      'What time does it start__|?|.|,',
      'My sister is ten__|.|?|,',
      'Do you like feijoas__|?|.|,',
    ] },
    { id: 'same-words', ask: '', tip: 'The words are the same. What does the mark change?', lines: [
      '“You won.” and “You won!” Which one sounds more excited?|You won!|You won.',
      '“It’s gone.” and “It’s gone?” Which one is asking?|It’s gone?|It’s gone.',
      '“Really?” What does the speaker want?|an answer|a rest|a drink',
      '“He’s here!” and “He’s here?” Which one is not sure?|He’s here?|He’s here!',
      '“Sit.” and “Sit!” Which one is louder?|Sit!|Sit.',
    ] },
    { id: 'name-mark', ask: '', tip: 'Say what the mark is called.', lines: [
      '“?” What is this mark called?|a question mark|a full stop|a comma',
      '“!” What is this mark called?|an exclamation mark|a question mark|a comma',
      '“,” What is this mark called?|a comma|a full stop|a speech mark',
      '“.” What is this mark called?|a full stop|a comma|a question mark',
      'Which marks go around spoken words?|speech marks|commas|full stops',
    ] },
  ],
};
