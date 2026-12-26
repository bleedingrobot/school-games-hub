import type { BankSkill, BankType } from './bank';

const WHAT = { ask: 'What is this?' } satisfies Partial<BankType>;
const SENTENCE = 'a whole sentence|a fragment|a run-on';
const FRAGMENT = 'a fragment|a whole sentence|a run-on';
const RUN_ON = 'a run-on|a whole sentence|a fragment';

export const SENTENCE_FRAGMENT: BankSkill = {
  id: 'sentence-fragment',
  help: {
    title: 'Does it say who, and what they did?',
    steps: ['A whole sentence is one full idea: who, and what they did.', 'A fragment is only a piece. It leaves you waiting.', 'A run-on is two sentences stuck together with nothing between them.'],
  },
  types: [
    { id: 'whole-short', ...WHAT, tip: 'It can be short. Is there a who, and something they did?', lines: [
      `“We ran inside.”|${SENTENCE}`, `“The baby laughed.”|${SENTENCE}`, `“My dog barks.”|${SENTENCE}`,
      `“It is raining.”|${SENTENCE}`, `“Hana won the race.”|${SENTENCE}`, `“The bell rang.”|${SENTENCE}`,
    ] },
    { id: 'whole-long', ...WHAT, tip: 'It can be long. Count the ideas: is it one full idea, or two stuck together?', lines: [
      `“The old brown horse stood under the tree.”|${SENTENCE}`, `“My big sister plays the drums on Fridays.”|${SENTENCE}`,
      `“We had fish and chips at the beach.”|${SENTENCE}`, `“The boy with the red cap kicked the ball.”|${SENTENCE}`,
      `“Two black cats slept on the warm step.”|${SENTENCE}`, `“Our class planted ten trees by the river.”|${SENTENCE}`,
    ] },
    { id: 'because', ...WHAT, tip: 'Look at the first word. Does it leave you asking “what happened?”', lines: [
      `“Because the rain was heavy.”|${FRAGMENT}`, `“When we got home.”|${FRAGMENT}`, `“If you find my hat.”|${FRAGMENT}`,
      `“After the game was over.”|${FRAGMENT}`, `“Because I was hungry.”|${FRAGMENT}`, `“While Dad cooked tea.”|${FRAGMENT}`,
    ] },
    { id: 'no-doing', ...WHAT, tip: 'It names someone or something. Does it say what they did?', lines: [
      `“The tall man in the hat.”|${FRAGMENT}`, `“My very best friend.”|${FRAGMENT}`, `“A big box of old toys.”|${FRAGMENT}`,
      `“The girl next door.”|${FRAGMENT}`, `“Three little kittens in a basket.”|${FRAGMENT}`, `“The last piece of cake.”|${FRAGMENT}`,
    ] },
    { id: 'no-who', ...WHAT, tip: 'It says what happened. Does it say who did it?', lines: [
      `“Ran down the hill.”|${FRAGMENT}`, `“Was eating a sandwich.”|${FRAGMENT}`, `“Jumped over the puddle.”|${FRAGMENT}`,
      `“Went to the shop and bought milk.”|${FRAGMENT}`, `“Fell off the wall.”|${FRAGMENT}`, `“Waved at the bus driver.”|${FRAGMENT}`,
    ] },
    { id: 'run-on', ...WHAT, tip: 'Read it aloud. Is there a place where you want to stop, but there is no full stop?', lines: [
      `“I like swimming I go every day.”|${RUN_ON}`, `“The cat is black it has a white tail.”|${RUN_ON}`,
      `“We went to the park we played tag.”|${RUN_ON}`, `“Dinner was cold nobody ate it.”|${RUN_ON}`,
      `“My bike is broken I have to walk.”|${RUN_ON}`, `“The sun came out we took off our coats.”|${RUN_ON}`,
    ] },
    { id: 'pick-whole', ask: 'Which one is a whole sentence?', tip: 'Look for a who and what they did, with nothing missing.', lines: [
      'Only one of these is finished.|The duck swam away.|The duck on the pond.|When the duck swam.',
      'Only one of these is finished.|Dad fixed my bike.|Because Dad fixed it.|My old blue bike.',
      'Only one of these is finished.|The wind blew hard.|After the big wind.|The cold, wet wind.',
      'Only one of these is finished.|Rua lost a tooth.|If Rua lost a tooth.|Lost a tooth today.',
      'Only one of these is finished.|The boat sank.|The boat with a hole.|Sank in the lake.',
    ] },
    { id: 'where-stop', ask: 'Where should the first sentence stop?', tip: 'Find the end of the first full idea. The next word starts a new one.', lines: [
      '“I like dogs they are fun.”|after dogs|after like|after are',
      '“The tide went out we found crabs.”|after out|after tide|after found',
      '“Mia is seven her brother is two.”|after seven|after her|after is',
      '“It was dark I could not see.”|after dark|after was|after could',
      '“The bus was late we missed the film.”|after late|after bus|after missed',
      '“We made a hut it fell down.”|after hut|after made|after fell',
    ] },
  ],
};
