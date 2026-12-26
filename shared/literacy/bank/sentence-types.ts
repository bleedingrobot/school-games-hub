import type { BankSkill } from './bank';

const WHAT = { ask: 'What kind of sentence is this?' };
const SIMPLE = 'simple|compound|complex';
const COMPOUND = 'compound|simple|complex';
const COMPLEX = 'complex|simple|compound';

export const SENTENCE_TYPES: BankSkill = {
  id: 'sentence-types',
  help: { title: 'Count the clauses, then test them', steps: ['A clause has a who and a doing word. Only one? It is simple.', 'Two that can each stand alone? It is compound.', 'One that can’t stand alone? It is complex.'], also: { title: 'What the names mean', steps: ['A simple sentence has one clause: one who and what they do or are.', 'A compound sentence joins two clauses that can each stand alone.', 'A complex sentence has a clause that cannot stand alone.'] } },
  types: [
    { id: 'long-simple', ...WHAT, tip: 'Long does not mean complex. Count the doing words.', lines: [
      `“After lunch, the tired team walked home along the beach.”|${SIMPLE}`,
      `“The old wooden bridge near our school creaks in the wind.”|${SIMPLE}`,
      `“Before the game, Koro gave us some oranges.”|${SIMPLE}`,
      `“At the end of the day, the ferry left without us.”|${SIMPLE}`,
      `“The girl with the red bag lives in the house on the hill.”|${SIMPLE}`,
    ], whys: [
      'Only “walked” is a doing word, about one team, so there is one clause.',
      'Only “creaks” is a doing word, about one bridge, so there is one clause.',
      'Only “gave” is a doing word. “Before the game” is just a phrase.',
      'Only “left” is a doing word. The opening words just tell when.',
      'Only “lives” is a doing word. The other words describe the girl and house.',
    ] },
    { id: 'and-simple', ...WHAT, tip: 'What does and join here: two things, or two whole clauses?', lines: [
      `“Hana and Ben walked to the shop.”|${SIMPLE}`,
      `“We need nails, wood and a hammer.”|${SIMPLE}`,
      `“The kea and the falcon are rare birds.”|${SIMPLE}`,
      `“My cousins from Nelson and Picton came for tea.”|${SIMPLE}`,
      `“The long and winding road follows the river.”|${SIMPLE}`,
    ], whys: [
      '“and” joins two names. There is one doing word, “walked”.',
      '“and” joins things in a list. There is one doing word, “need”.',
      '“and” joins two birds. There is one clause, about both of them.',
      '“and” joins two places. There is one doing word, “came”.',
      '“and” joins two describing words. There is one doing word, “follows”.',
    ] },
    { id: 'compound', ...WHAT, tip: 'Take out the joining word. Are there two whole sentences left?', lines: [
      `“Rua was hungry, so he ate lunch.”|${COMPOUND}`,
      `“The tide was low, but the rocks were still wet.”|${COMPOUND}`,
      `“Mum drove and Dad read the map.”|${COMPOUND}`,
      `“You can catch the bus, or I can pick you up.”|${COMPOUND}`,
      `“The lights went out, so we lit some candles.”|${COMPOUND}`,
    ], whys: [
      '“Rua was hungry” and “he ate lunch” can each stand alone, joined by “so”.',
      '“The tide was low” and “the rocks were still wet” can each stand alone.',
      '“Mum drove” and “Dad read the map” are each whole sentences.',
      '“You can catch the bus” and “I can pick you up” can each stand alone.',
      '“The lights went out” and “we lit some candles” can each stand alone.',
    ] },
    { id: 'complex-front', ...WHAT, tip: 'Try the part before the comma by itself.', lines: [
      `“Although he was tired, Sione kept running.”|${COMPLEX}`,
      `“Since the road was closed, we walked.”|${COMPLEX}`,
      `“While the bread baked, we cleaned the kitchen.”|${COMPLEX}`,
      `“Unless you hurry, you will miss the bus.”|${COMPLEX}`,
      `“Before the sun rose, the fishers left the bay.”|${COMPLEX}`,
    ], whys: [
      '“Although he was tired” cannot stand alone. It leans on the rest.',
      '“Since the road was closed” cannot stand alone. It leans on the rest.',
      '“While the bread baked” cannot stand alone. It leans on the rest.',
      '“Unless you hurry” cannot stand alone. It leans on the rest.',
      '“Before the sun rose” cannot stand alone. It leans on the rest.',
    ] },
    { id: 'complex-who', ...WHAT, tip: 'Find the part starting with who, that or because. As a telling sentence, can it stand alone?', lines: [
      `“The boy who won the race is my cousin.”|${COMPLEX}`,
      `“I lost the book that you gave me.”|${COMPLEX}`,
      `“We thanked the woman who found our dog.”|${COMPLEX}`,
      `“The hut that we built fell down.”|${COMPLEX}`,
      `“The crowd cheered because our team scored.”|${COMPLEX}`,
    ], whys: [
      '“who won the race” needs “The boy” to make sense, so it cannot stand alone.',
      '“that you gave me” needs “the book” to make sense.',
      '“who found our dog” needs “the woman” to make sense.',
      '“that we built” needs “The hut” to make sense.',
      '“because our team scored” cannot stand alone. It gives the reason.',
    ] },
    { id: 'pick', ask: '', tip: 'For each choice, count the clauses. Then check whether each one can stand alone.', lines: [
      'Which one is a complex sentence?|We hid when the owl called.|The owl called and we hid.|We hid under the old tree.',
      'Which one is a compound sentence?|Ana dug and Rua planted.|Ana dug while Rua planted.|Ana and Rua planted beans.',
      'Which one is a simple sentence?|Before tea, we fed the pig.|We ate after we fed the pig.|We ate and the pig slept.',
      'Which one is a complex sentence?|I know a girl who surfs.|I surf and my sister swims.|I surf with my sister.',
      'Which one is a compound sentence?|It was wet, but we played.|We played although it was wet.|We played in the wet grass.',
    ], whys: [
      '“when the owl called” cannot stand alone, so the sentence is complex.',
      '“Ana dug” and “Rua planted” can each stand alone, joined by “and”.',
      'It has one clause, “we fed the pig”. “Before tea” is only a phrase.',
      '“who surfs” leans on “a girl” and cannot stand alone.',
      '“It was wet” and “we played” can each stand alone, joined by “but”.',
    ] },
    { id: 'joiner', ask: '', tip: 'Try each word. Compound: both parts can stand alone. Complex: one part cannot.', lines: [
      '“Rua was hungry __ he ate lunch.” Which word makes it compound?|so|when|because',
      '“We left early __ the road was icy.” Which word makes it complex?|because|and|but',
      '“The dog barked __ the postie came.” Which word makes it complex?|when|and|so',
      '“I like the bush __ I hate sandflies.” Which word makes it compound?|but|although|because',
      '“Mia waited __ the rain stopped.” Which word makes it complex?|until|and|but',
    ], whys: [
      '“so” joins two parts that can each stand alone.',
      '“because the road was icy” cannot stand alone, so it is complex.',
      '“when the postie came” cannot stand alone, so it is complex.',
      '“but” joins two parts that can each stand alone.',
      '“until the rain stopped” cannot stand alone, so it is complex.',
    ] },
    { id: 'how-many', ask: 'How many clauses does it have?', tip: 'Count each who that has its own doing word.', lines: [
      '“When the tide turned, we packed up.”|2|1|3',
      '“The three small boats drifted across the harbour.”|1|2|3',
      '“I cooked, Mia washed and Ben dried.”|3|1|2',
      '“We cheered because Hemi scored.”|2|1|3',
      '“During the storm, the old tree lost a branch.”|1|2|3',
    ], whys: [
      '“the tide turned” and “we packed up” are two clauses.',
      'Only “drifted” is a doing word, so there is one clause.',
      '“I cooked”, “Mia washed” and “Ben dried” make three clauses.',
      '“We cheered” and “Hemi scored” are two clauses.',
      'Only “lost” is a doing word. “During the storm” is a phrase.',
    ] },
  ],
};
