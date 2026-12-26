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
    { id: 'whole-short', ...WHAT, tip: 'It can be short. Is there a who or a what, and does it say what happens?', lines: [
      `“We ran inside.”|${SENTENCE}`, `“The baby laughed.”|${SENTENCE}`, `“My dog barks.”|${SENTENCE}`,
      `“It is raining.”|${SENTENCE}`, `“Hana won the race.”|${SENTENCE}`, `“The bell rang.”|${SENTENCE}`,
    ], whys: [
      '“We” says who and “ran” says what they did, so the idea is finished.',
      '“The baby” is who and “laughed” is what happened.',
      '“My dog” is who and “barks” is what it does.',
      '“It is raining” says what is happening, and nothing is left to wait for.',
      '“Hana” is who and “won” is what Hana did.',
      '“The bell” is what and “rang” is what happened.',
    ] },
    { id: 'whole-long', ...WHAT, tip: 'It can be long. Count the ideas: is it one full idea, or two stuck together?', lines: [
      `“The old brown horse stood under the tree.”|${SENTENCE}`, `“My big sister plays the drums on Fridays.”|${SENTENCE}`,
      `“We had fish and chips at the beach.”|${SENTENCE}`, `“The boy with the red cap kicked the ball.”|${SENTENCE}`,
      `“Two black cats slept on the warm step.”|${SENTENCE}`, `“Our class planted ten trees by the river.”|${SENTENCE}`,
    ], whys: [
      'It is one idea, the horse stood. The other words add detail.',
      'It is one idea, my sister plays the drums. The rest adds detail.',
      'It is one idea, we had a meal. “fish and chips” are just two foods.',
      'It is one idea, the boy kicked the ball. The rest says which boy.',
      'It is one idea, the cats slept. The other words add detail.',
      'It is one idea, our class planted trees. The rest adds detail.',
    ] },
    { id: 'because', ...WHAT, tip: 'Look at the first word. Does it leave you asking “what happened?”', lines: [
      `“Because the rain was heavy.”|${FRAGMENT}`, `“When we got home.”|${FRAGMENT}`, `“If you find my hat.”|${FRAGMENT}`,
      `“After the game was over.”|${FRAGMENT}`, `“Because I was hungry.”|${FRAGMENT}`, `“While Dad cooked tea.”|${FRAGMENT}`,
    ], whys: [
      '“Because” leaves you waiting to hear what happened from the heavy rain.',
      '“When” leaves you waiting to hear what happened once we got home.',
      '“If” leaves you waiting to hear what happens when the hat is found.',
      '“After” leaves you waiting to hear what happened next.',
      '“Because” leaves you waiting to hear what being hungry led to.',
      '“While” leaves you waiting to hear what else was going on.',
    ] },
    { id: 'no-doing', ...WHAT, tip: 'It names someone or something. Does it say what they did?', lines: [
      `“The tall man in the hat.”|${FRAGMENT}`, `“My very best friend.”|${FRAGMENT}`, `“A big box of old toys.”|${FRAGMENT}`,
      `“The girl next door.”|${FRAGMENT}`, `“Three little kittens in a basket.”|${FRAGMENT}`, `“The last piece of cake.”|${FRAGMENT}`,
    ], whys: [
      'It names a man but never says what he did.',
      'It names a friend but never says what they do.',
      'It names a box but never says what happened to it.',
      'It names a girl but never says what she did.',
      'It names some kittens but never says what they did.',
      'It names a piece of cake but never says what happened to it.',
    ] },
    { id: 'no-who', ...WHAT, tip: 'It says what happened. Does it say who did it?', lines: [
      `“Ran down the hill.”|${FRAGMENT}`, `“Was eating a sandwich.”|${FRAGMENT}`, `“Jumped over the puddle.”|${FRAGMENT}`,
      `“Went to the shop and bought milk.”|${FRAGMENT}`, `“Fell off the wall.”|${FRAGMENT}`, `“Waved at the bus driver.”|${FRAGMENT}`,
    ], whys: [
      'Something ran, but the words never say who.',
      'Someone was eating, but the words never say who.',
      'Something jumped, but the words never say who or what.',
      'Someone went and bought milk, but the words never say who.',
      'Something fell, but the words never say who or what.',
      'Someone waved, but the words never say who.',
    ] },
    { id: 'run-on', ...WHAT, tip: 'Read it aloud. Is there a place where you want to stop, but there is no full stop?', lines: [
      `“I like swimming I go every day.”|${RUN_ON}`, `“The cat is black it has a white tail.”|${RUN_ON}`,
      `“We went to the park we played tag.”|${RUN_ON}`, `“Dinner was cold nobody ate it.”|${RUN_ON}`,
      `“My bike is broken I have to walk.”|${RUN_ON}`, `“The sun came out we took off our coats.”|${RUN_ON}`,
    ], whys: [
      '“I like swimming” and “I go every day” are two ideas with nothing between them.',
      '“The cat is black” and “it has a white tail” are squashed together.',
      '“We went to the park” and “we played tag” need a full stop between them.',
      '“Dinner was cold” and “nobody ate it” run straight into each other.',
      '“My bike is broken” and “I have to walk” are two ideas with nothing between.',
      '“The sun came out” and “we took off our coats” are squashed together.',
    ] },
    { id: 'pick-whole', ask: 'Which one is a whole sentence?', tip: 'Look for a who or what, and what happens. It must not leave you waiting to hear more.', lines: [
      'Only one of these is finished.|The duck swam away.|The duck on the pond.|When the duck swam.',
      'Only one of these is finished.|Dad fixed my bike.|Because Dad fixed it.|My old blue bike.',
      'Only one of these is finished.|The wind blew hard.|After the big wind.|The cold, wet wind.',
      'Only one of these is finished.|Rua lost a tooth.|If Rua lost a tooth.|Lost a tooth today.',
      'Only one of these is finished.|The boat sank.|The boat with a hole.|Sank in the lake.',
    ], whys: [
      '“The duck swam away” says who and what it did. The others leave you waiting.',
      '“Dad” is who and “fixed” is what he did, and the idea is finished.',
      '“The wind” is what and “blew” is what happened, with nothing left over.',
      '“Rua lost a tooth” has who and what happened, and no “If” to leave you waiting.',
      '“The boat sank” says what and what happened. It is short but finished.',
    ] },
    { id: 'where-stop', ask: 'Where should the first sentence stop?', tip: 'Find the end of the first full idea. The next word starts a new one.', lines: [
      '“I like dogs they are fun.”|after dogs|after like|after are',
      '“The tide went out we found crabs.”|after out|after tide|after found',
      '“Mia is seven her brother is two.”|after seven|after her|after is',
      '“It was dark I could not see.”|after dark|after was|after could',
      '“The bus was late we missed the film.”|after late|after bus|after missed',
      '“We made a hut it fell down.”|after hut|after made|after fell',
    ], whys: [
      '“I like dogs” is a full idea. “they are fun” is the next one.',
      '“The tide went out” is a full idea. “we found crabs” is the next one.',
      '“Mia is seven” is a full idea. “her brother is two” is the next one.',
      '“It was dark” is a full idea. “I could not see” is the next one.',
      '“The bus was late” is a full idea. “we missed the film” is the next one.',
      '“We made a hut” is a full idea. “it fell down” is the next one.',
    ] },
  ],
};
