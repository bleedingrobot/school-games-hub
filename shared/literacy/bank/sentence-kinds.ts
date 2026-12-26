import type { BankSkill } from './bank';

const KIND = { ask: 'What kind of sentence is this?' };
const STATEMENT = 'a statement|a question|a command';
const QUESTION = 'a question|a statement|a command';
const COMMAND = 'a command|a statement|a question';
const EXCLAMATION = 'an exclamation|a question|a command';

export const SENTENCE_KINDS: BankSkill = {
  id: 'sentence-kinds',
  help: { title: 'Four kinds of sentence', steps: ['A statement tells you something. A question asks.', 'A command tells someone what to do.', 'An exclamation shows a strong feeling, like “What a mess!”'] },
  types: [
    { id: 'statement', ...KIND, tip: 'Is it telling you a fact, asking you, or telling you to do something?', lines: [
      `“Kiwi sleep during the day.”|${STATEMENT}`,
      `“My bike has a flat tyre.”|${STATEMENT}`,
      `“We are having fish for tea.”|${STATEMENT}`,
      `“The library opens at nine.”|${STATEMENT}`,
      `“Hana can swim ten lengths.”|${STATEMENT}`,
    ] },
    { id: 'question', ...KIND, tip: 'Is someone waiting for an answer?', lines: [
      `“Where did you put my hat?”|${QUESTION}`,
      `“Can we go to the beach?”|${QUESTION}`,
      `“Who left the gate open?”|${QUESTION}`,
      `“Is the paint still wet?”|${QUESTION}`,
      `“How many eggs do we need?”|${QUESTION}`,
    ] },
    { id: 'command', ...KIND, tip: 'Does it start by telling someone what to do?', lines: [
      `“Please shut the gate.”|${COMMAND}`,
      `“Put your lunch in your bag.”|${COMMAND}`,
      `“Don’t run near the pool.”|${COMMAND}`,
      `“Stir the eggs into the flour.”|${COMMAND}`,
      `“Line up by the door.”|${COMMAND}`,
    ] },
    { id: 'exclamation', ...KIND, tip: 'Look at the first word and the last mark. What feeling does it show?', lines: [
      `“What a huge wave!”|${EXCLAMATION}`,
      `“What a mess this is!”|${EXCLAMATION}`,
      `“How cold the water is!”|${EXCLAMATION}`,
      `“What sharp teeth it has!”|${EXCLAMATION}`,
      `“How fast she ran!”|${EXCLAMATION}`,
    ] },
    { id: 'pick-command', ask: '', tip: 'Find the one that tells someone what to do.', lines: [
      'Which one is a command?|Put your shoes on.|Your shoes are on.|Are your shoes on?',
      'Which one is a command?|Feed the hens.|The hens are fed.|Did you feed the hens?',
      'Which one is a command?|Wait for your sister.|She waited for me.|Who are you waiting for?',
      'Which one is a command?|Pick up that towel.|That towel is wet.|Whose towel is that?',
      'Which one is a command?|Turn left at the shop.|The shop is on the left.|Is the shop on the left?',
    ] },
    { id: 'pick-statement', ask: '', tip: 'Find the one that just tells you something.', lines: [
      'Which one is a statement?|The bus is late.|Is the bus late?|Run for the bus.',
      'Which one is a statement?|Our dog likes carrots.|Give the dog a carrot.|Does our dog like carrots?',
      'Which one is a statement?|I washed the dishes.|Wash the dishes, please.|Who washed the dishes?',
      'Which one is a statement?|It rained all night.|Did it rain last night?|What a wet night!',
      'Which one is a statement?|Rua drew a shark.|Draw me a shark.|Can you draw a shark?',
    ] },
    { id: 'pick-exclamation', ask: '', tip: 'It starts with What or How, but nobody is asking anything.', lines: [
      'Which one is an exclamation?|What a big fish!|What fish is that?|Look for a big fish.',
      'Which one is an exclamation?|How brave you are!|How are you?|Be brave.',
      'Which one is an exclamation?|What a lovely day!|What day is it?|Have a lovely day.',
      'Which one is an exclamation?|How tall it is!|How tall is it?|Stand up tall.',
      'Which one is an exclamation?|What a funny hat!|What is in the hat?|Take off your hat.',
    ] },
    { id: 'job', ask: '', tip: 'Think of a sentence of that kind. What was it for?', lines: [
      'What does a command do?|tells someone what to do|asks for an answer|shows a strong feeling',
      'What does a question do?|asks for an answer|tells you a fact|tells someone what to do',
      'What does a statement do?|tells you something|asks for an answer|tells someone what to do',
      'What does an exclamation do?|shows a strong feeling|asks for an answer|tells someone what to do',
      'Which kind often starts with a doing word, like “Shut” or “Put”?|a command|a question|a statement',
    ] },
  ],
};
