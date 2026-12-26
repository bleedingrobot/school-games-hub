import type { BankSkill } from './bank';

/** NZC English 2026 p. 81: Longer sentences */
export const LONGER_SENTENCES: BankSkill = {
  id: 'longer-sentences',
  help: { title: 'Compound-complex sentences', steps: ['They have at least two parts that could stand alone.', 'They also have a part that cannot, often starting with when, because or if.'] },
  types: [
    { id: 'how-many', ask: 'How many parts could stand alone?', tip: 'Cover the part that starts with a waiting word. Count the parts with their own doer and action.', lines: [
      '“When it rained, we ran, but Tama stayed.”|two|three|one',
      '“Because she was early, Mei sat and read.”|one|two|three',
      '“I cooked, Dad washed up, and Ana dried.”|three|one|two',
      '“If you call, I will come, and Leo will too.”|two|one|three',
      '“The bell rang while we were still eating.”|one|two|three',
    ], whys: [
      '“we ran” and “Tama stayed” can each stand alone.',
      'Only “Mei sat and read” stands alone. Mei does both actions.',
      '“I cooked”, “Dad washed up” and “Ana dried” each stand alone.',
      '“I will come” and “Leo will too” can each stand alone.',
      'Only “The bell rang” stands alone. The “while” part cannot.',
    ] },
    { id: 'finish', ask: 'Which words finish the sentence?', tip: 'Each side of “and”, “but” or “so” needs a full idea, with a doer and an action.', lines: [
      '“__, and we were hungry when we got home.”|The walk was long|Walking a long way|Because it was long',
      '“When the tide went out, we dug, and __.”|Sione found a shell|finding a shell|because of a shell',
      '“Although I was tired, I kept going, but __.”|my legs were sore|my legs being sore|though my legs hurt',
      '“__, so we stayed inside until it stopped.”|The hail was heavy|When the hail fell|Heavy hail falling',
      '“Mia waved as the ferry left, and __.”|her nana waved back|waving back at her|while her nana waved',
    ], whys: [
      '“The walk was long” is a full idea with a doer and a verb.',
      '“Sione found a shell” has a doer, Sione, and an action, found.',
      '“my legs were sore” can stand alone as a sentence.',
      '“The hail was heavy” is a full idea that can come before “so”.',
      '“her nana waved back” has a doer and an action.',
    ] },
    { id: 'kind', ask: 'What kind of sentence is this?', tip: 'One full idea is simple and two are compound. A part that cannot stand alone adds the word complex.', lines: [
      '“The dog barked.”|simple|compound|compound-complex',
      '“The dog barked, and the cat hid.”|compound|simple|complex',
      '“The cat hid when the dog barked.”|complex|simple|compound',
      '“When the dog barked, the cat hid, and I laughed.”|compound-complex|compound|complex',
      '“Ben and Hana ran around the field.”|simple|compound|complex',
    ], whys: [
      'It has one full idea and no part that needs another.',
      'Two full ideas are joined by “and”.',
      'It has one full idea, plus a part starting with “when” that cannot stand alone.',
      'It has two full ideas, and a “When” part that cannot stand alone.',
      'Ben and Hana both ran, so it is still one full idea.',
    ], also: { title: 'What the names mean', steps: ['Simple: one full idea.', 'Compound: two or more full ideas joined together.', 'Complex: one full idea and a part that cannot stand alone.', 'Compound-complex: two or more full ideas and a part that cannot stand alone.'] } },
    { id: 'which-one', ask: 'Which one is compound-complex?', tip: 'Look for two full ideas and one part that cannot stand alone.', lines: [
      'Choose one.|As he sat, I sang and she hid.|I sang, and she hid.|I sang while he drummed.',
      'Pick the sentence.|If I can, I go, or I ring.|I can go, or I can ring.|If I can, I will ring.',
      'Select one.|She left, but I sat as I ate.|I sat on the mat as I ate.|She left, but I stayed.',
      'Which fits?|I hum if I walk, and Mia nods.|I hum and Mia nods.|I hum if I walk.',
      'Find it.|I swam, and Al read as I did.|I swam, and Al read a book.|Al read while I swam.',
    ], whys: [
      '“I sang” and “she hid” stand alone, but “As he sat” cannot.',
      '“I go” and “I ring” stand alone, but “If I can” cannot.',
      '“She left” and “I sat” stand alone, but “as I ate” cannot.',
      '“I hum” and “Mia nods” stand alone, but “if I walk” cannot.',
      '“I swam” and “Al read” stand alone, but “as I did” cannot.',
    ] },
    { id: 'join', ask: 'Which joining word fits?', tip: 'How do the ideas link: a reason, a result, a surprise, a time or “except if”?', lines: [
      '“I wore a coat __ it was cold, and Ben wore a hat.”|because|unless|so',
      '“We will picnic __ it rains, and Mum will bring rugs.”|unless|because|so',
      '“It was late, __ we kept reading until the page ended.”|but|unless|if',
      '“__ the lights went out, we froze, and someone giggled.”|When|But|So',
      '“Tama trained hard, __ he was thrilled when he won.”|so|unless|if',
    ], whys: [
      'The cold is the reason for the coat, so use “because”.',
      'The picnic is on except if it rains, which is “unless”.',
      'Reading on when it is late is a surprise turn, so use “but”.',
      'It tells the time when they froze, so “When” fits.',
      'The thrill follows from the hard training, so use “so”.',
    ] },
    { id: 'add-part', ask: 'Which part makes it compound-complex?', tip: 'The new part needs a waiting word and its own doer and action.', lines: [
      '“The sun rose, and the birds sang __.”|as we woke|in the trees|very sweetly',
      '“Priya knocked, but nobody came __.”|although we waited|to the door|for a while',
      '“I packed the tent, and Dad lit the stove __.”|before it got dark|in the evening|with great care',
      '“The waka slid in, and the crowd cheered __.”|as it reached the shore|at the sandy shore|from the beach',
      '“We can walk, or we can bike __.”|if the track is dry|along the dry track|to the lake',
    ], whys: [
      '“as we woke” has a waiting word, a doer and an action.',
      '“although we waited” has its own doer and action.',
      '“before it got dark” has a waiting word, a doer and an action.',
      '“as it reached the shore” has its own doer and action.',
      '“if the track is dry” has its own verb but cannot stand alone.',
    ] },
    { id: 'commas', ask: 'Which one has its commas in the right places?', sound: true, tip: 'A comma follows an opening waiting part, and comes before “and” or “but” joining full ideas.', lines: [
      'Choose one.|If I go, I run, and he naps.|If I go I run and, he naps.|If I, go I run and he naps.',
      'Pick the sentence.|If I sit, he sits, and we nap.|If I sit he sits and, we nap.|If, I sit he sits and we nap.',
      'Select one.|As Al sang, I hid, but he saw.|As, Al sang I hid but he saw.|As Al sang I hid but, he saw.',
      'Which fits?|When I won, he hid, and I sat.|When I won he hid and, I sat.|When, I won he hid and I sat.',
      'Find it.|As it set, we sat, but Al ran.|As it set we sat but, Al ran.|As it, set we sat but Al ran.',
    ], why: 'One comma ends the opening part, and one comes before the joining word.' },
    { id: 'cannot', ask: 'Which part cannot stand alone?', tip: 'One part starts with a word that leaves you waiting.', lines: [
      '“While Nan baked, I swept, and Koro sang.”|While Nan baked|I swept|Koro sang',
      '“The gate creaked, and Mia jumped as it shut.”|as it shut|The gate creaked|Mia jumped',
      '“We hid, but Sione found us because we giggled.”|because we giggled|We hid|Sione found us',
      '“Although it was steep, we climbed, and we sang.”|Although it was steep|we climbed|we sang',
      '“I will text, or I will ring if I am late.”|if I am late|I will text|I will ring',
    ], whys: [
      '“While” leaves you waiting to hear what else happened.',
      '“as it shut” leaves you asking what happened then.',
      '“because” gives a reason, so it needs a main idea with it.',
      '“Although” leaves you waiting for the rest.',
      '“if I am late” leaves you asking what will happen.',
    ] },
  ],
};
