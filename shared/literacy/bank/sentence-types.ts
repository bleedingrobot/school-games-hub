import type { BankSkill } from './bank';

const WHAT = { ask: 'What kind of sentence is this?' };
const SIMPLE = 'simple|compound|complex';
const COMPOUND = 'compound|simple|complex';
const COMPLEX = 'complex|simple|compound';

export const SENTENCE_TYPES: BankSkill = {
  id: 'sentence-types',
  help: { title: 'Count the clauses, then test them', steps: ['A clause has a who and a doing word. Only one? It is simple.', 'Two that can each stand alone? It is compound.', 'One that can’t stand alone? It is complex.'] },
  types: [
    { id: 'long-simple', ...WHAT, tip: 'Long does not mean complex. Count the doing words.', lines: [
      `“After lunch, the tired team walked home along the beach.”|${SIMPLE}`,
      `“The old wooden bridge near our school creaks in the wind.”|${SIMPLE}`,
      `“Before the game, Koro gave us some oranges.”|${SIMPLE}`,
      `“At the end of the day, the ferry left without us.”|${SIMPLE}`,
      `“The girl with the red bag lives in the house on the hill.”|${SIMPLE}`,
    ] },
    { id: 'and-simple', ...WHAT, tip: 'What does and join here: two things, or two whole clauses?', lines: [
      `“Hana and Ben walked to the shop.”|${SIMPLE}`,
      `“We need nails, wood and a hammer.”|${SIMPLE}`,
      `“The kea and the falcon are rare birds.”|${SIMPLE}`,
      `“My cousins from Nelson and Picton came for tea.”|${SIMPLE}`,
      `“The long and winding road follows the river.”|${SIMPLE}`,
    ] },
    { id: 'compound', ...WHAT, tip: 'Take out the joining word. Are there two whole sentences left?', lines: [
      `“Rua was hungry, so he ate lunch.”|${COMPOUND}`,
      `“The tide was low, but the rocks were still wet.”|${COMPOUND}`,
      `“Mum drove and Dad read the map.”|${COMPOUND}`,
      `“You can catch the bus, or I can pick you up.”|${COMPOUND}`,
      `“The lights went out, so we lit some candles.”|${COMPOUND}`,
    ] },
    { id: 'complex-front', ...WHAT, tip: 'Try the part before the comma by itself.', lines: [
      `“Although he was tired, Sione kept running.”|${COMPLEX}`,
      `“Since the road was closed, we walked.”|${COMPLEX}`,
      `“While the bread baked, we cleaned the kitchen.”|${COMPLEX}`,
      `“Unless you hurry, you will miss the bus.”|${COMPLEX}`,
      `“Before the sun rose, the fishers left the bay.”|${COMPLEX}`,
    ] },
    { id: 'complex-who', ...WHAT, tip: 'Find the part that starts with who, that or because. Can it stand alone?', lines: [
      `“The boy who won the race is my cousin.”|${COMPLEX}`,
      `“I lost the book that you gave me.”|${COMPLEX}`,
      `“We thanked the woman who found our dog.”|${COMPLEX}`,
      `“The hut that we built fell down.”|${COMPLEX}`,
      `“The crowd cheered because our team scored.”|${COMPLEX}`,
    ] },
    { id: 'pick', ask: '', tip: 'Name each choice before you answer.', lines: [
      'Which one is a complex sentence?|We hid when the owl called.|The owl called and we hid.|We hid under the old tree.',
      'Which one is a compound sentence?|Ana dug and Rua planted.|Ana dug while Rua planted.|Ana and Rua planted beans.',
      'Which one is a simple sentence?|Before tea, we fed the pig.|We ate after we fed the pig.|We ate and the pig slept.',
      'Which one is a complex sentence?|I know a girl who surfs.|I surf and my sister swims.|I surf with my sister.',
      'Which one is a compound sentence?|It was wet, but we played.|We played although it was wet.|We played in the wet grass.',
    ] },
    { id: 'joiner', ask: '', tip: 'And, but, or and so join equals. Words like because and when make one part lean.', lines: [
      '“Rua was hungry __ he ate lunch.” Which word makes it compound?|so|when|because',
      '“We left early __ the road was icy.” Which word makes it complex?|because|and|but',
      '“The dog barked __ the postie came.” Which word makes it complex?|when|and|so',
      '“I like the bush __ I hate sandflies.” Which word makes it compound?|but|although|because',
      '“Mia waited __ the rain stopped.” Which word makes it complex?|until|and|but',
    ] },
    { id: 'how-many', ask: 'How many clauses does it have?', tip: 'Count each who that has its own doing word.', lines: [
      '“When the tide turned, we packed up.”|2|1|3',
      '“The three small boats drifted across the harbour.”|1|2|3',
      '“I cooked, Mia washed and Ben dried.”|3|1|2',
      '“We cheered because Hemi scored.”|2|1|3',
      '“During the storm, the old tree lost a branch.”|1|2|3',
    ] },
  ],
};
