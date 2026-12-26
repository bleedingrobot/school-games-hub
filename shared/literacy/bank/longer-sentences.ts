import type { BankSkill } from './bank';

/** NZC English 2026 p. 81: Longer sentences */
export const LONGER_SENTENCES: BankSkill = {
  id: 'longer-sentences',
  help: { title: 'Compound-complex sentences', steps: ['They have at least two parts that could stand alone.', 'They also have a part that cannot, often starting with when, because or if.'] },
  types: [
    { id: 'how-many', ask: 'How many parts could stand alone?', tip: 'Cover the part that starts with a waiting word, then count full ideas.', lines: [
      '“When it rained, we ran, but Tama stayed.”|two|three|one',
      '“Because she was early, Mei sat and read.”|one|two|three',
      '“I cooked, Dad washed up, and Ana dried.”|three|one|two',
      '“If you call, I will come, and Leo will too.”|two|one|three',
      '“The bell rang while we were still eating.”|one|two|three',
    ] },
    { id: 'finish', ask: 'Which words finish the sentence?', tip: 'After “and” or “but” you need another full idea.', lines: [
      '“__, and we were hungry when we got home.”|The walk was long|Walking a long way|Because it was long',
      '“When the tide went out, we dug, and __.”|Sione found a shell|finding a shell|because of a shell',
      '“Although I was tired, I kept going, but __.”|my legs were sore|my legs being sore|though my legs hurt',
      '“__, so we stayed inside until it stopped.”|The hail was heavy|When the hail fell|Heavy hail falling',
      '“Mia waved as the ferry left, and __.”|her nana waved back|waving back at her|while her nana waved',
    ] },
    { id: 'kind', ask: 'What kind of sentence is this?', tip: 'Count the full ideas, then look for a part that leans on one.', lines: [
      '“The dog barked.”|simple|compound|compound-complex',
      '“The dog barked, and the cat hid.”|compound|simple|complex',
      '“The cat hid when the dog barked.”|complex|simple|compound',
      '“When the dog barked, the cat hid, and I laughed.”|compound-complex|compound|complex',
      '“Ben and Hana ran around the field.”|simple|compound|complex',
    ] },
    { id: 'which-one', ask: 'Which one is compound-complex?', tip: 'Look for two full ideas and one part that cannot stand alone.', lines: [
      'Choose one.|As he sat, I sang and she hid.|I sang, and she hid.|I sang while he drummed.',
      'Pick the sentence.|If I can, I go, or I ring.|I can go, or I can ring.|If I can, I will ring.',
      'Select one.|She left, but I sat as I ate.|I sat on the mat as I ate.|She left, but I stayed.',
      'Which fits?|Hens cluck if fed, and I grin.|Hens cluck and lay eggs.|If fed, the hen clucks.',
      'Find it.|I swam, and Al read as I did.|I swam, and Al read a book.|Al read while I swam.',
    ] },
    { id: 'join', ask: 'Which joining word fits?', tip: 'Read the two ideas around the gap and ask how they are linked.', lines: [
      '“I wore a coat __ it was cold, and Ben wore a hat.”|because|unless|so',
      '“We will picnic __ it rains, and Mum will bring rugs.”|unless|because|so',
      '“It was late, __ we kept reading until the page ended.”|but|unless|if',
      '“__ the lights went out, we froze, and someone giggled.”|When|But|So',
      '“Tama trained hard, __ he was thrilled when he won.”|so|unless|if',
    ] },
    { id: 'add-part', ask: 'Which part makes it compound-complex?', tip: 'The new part needs a waiting word and its own doer and action.', lines: [
      '“The sun rose, and the birds sang __.”|as we woke|in the trees|very sweetly',
      '“Priya knocked, but nobody came __.”|although we waited|to the door|for a while',
      '“I packed the tent, and Dad lit the stove __.”|before it got dark|in the evening|with great care',
      '“The waka slid in, and the crowd cheered __.”|as it reached the shore|at the sandy shore|from the beach',
      '“We can walk, or we can bike __.”|if the track is dry|along the dry track|to the lake',
    ] },
    { id: 'commas', ask: 'Which one has its commas in the right places?', sound: true, tip: 'A comma follows an opening waiting part, and comes before “and” or “but” joining full ideas.', lines: [
      'Choose one.|If I go, I run, and he naps.|If I go I run and, he naps.|If I, go I run and he naps.',
      'Pick the sentence.|If I sit, he sits, and we nap.|If I sit he sits and, we nap.|If, I sit he sits and we nap.',
      'Select one.|As Al sang, I hid, but he saw.|As, Al sang I hid but he saw.|As Al sang I hid but, he saw.',
      'Which fits?|When I won, he hid, and I sat.|When I won he hid and, I sat.|When, I won he hid and I sat.',
      'Find it.|As it set, we sat, but Al ran.|As it set we sat but, Al ran.|As it, set we sat but Al ran.',
    ] },
    { id: 'cannot', ask: 'Which part cannot stand alone?', tip: 'One part starts with a word that leaves you waiting.', lines: [
      '“While Nan baked, I swept, and Koro sang.”|While Nan baked|I swept|Koro sang',
      '“The gate creaked, and Mia jumped as it shut.”|as it shut|The gate creaked|Mia jumped',
      '“We hid, but Sione found us because we giggled.”|because we giggled|We hid|Sione found us',
      '“Although it was steep, we climbed, and we sang.”|Although it was steep|we climbed|we sang',
      '“I will text, or I will ring if I am late.”|if I am late|I will text|I will ring',
    ] },
  ],
};
