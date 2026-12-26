import type { BankSkill } from './bank';

const WHAT = { ask: 'What kind of sentence is this?' };
const COMPLEX = 'a complex sentence|a simple sentence|a compound sentence';

export const COMPLEX_SENTENCES: BankSkill = {
  id: 'complex-sentences',
  help: { title: 'A complex sentence has a part that leans', steps: ['One part can stand alone.', 'The other part can’t. It starts with a word like because, when, if or although.', 'Two parts that can both stand alone make a compound sentence.'], also: { title: 'What the names mean', steps: ['A simple sentence has one full idea.', 'A compound sentence joins two parts that can both stand alone.', 'A complex sentence has a part that stands alone and a part that can’t.'] } },
  types: [
    { id: 'end', ...WHAT, tip: 'Look at the second part, with its joining word. Could that whole part be a sentence by itself?', lines: [
      `“We went inside because it rained.”|${COMPLEX}`,
      `“Ana smiled when she won.”|${COMPLEX}`,
      `“You can play if you finish your lunch.”|${COMPLEX}`,
      `“Dad waited until the paint was dry.”|${COMPLEX}`,
      `“The cat hid while we vacuumed.”|${COMPLEX}`,
    ], whys: [
      '“because it rained” can’t stand alone, so it leans on the first part.',
      '“when she won” can’t stand alone, so it leans on the first part.',
      '“if you finish your lunch” can’t stand alone, so it leans on the first part.',
      '“until the paint was dry” can’t stand alone, so it leans on the first part.',
      '“while we vacuumed” can’t stand alone, so it leans on the first part.',
    ] },
    { id: 'front', ...WHAT, tip: 'Look at the first word. Can the first part stand alone?', lines: [
      `“When the bell rang, we lined up.”|${COMPLEX}`,
      `“If it rains, we will stay in.”|${COMPLEX}`,
      `“Because he was hungry, Rua made toast.”|${COMPLEX}`,
      `“Although it was cold, we swam.”|${COMPLEX}`,
      `“After the game ended, we shook hands.”|${COMPLEX}`,
    ], whys: [
      '“When the bell rang” can’t stand alone, but “we lined up” can.',
      '“If it rains” can’t stand alone, but “we will stay in” can.',
      '“Because he was hungry” can’t stand alone, but “Rua made toast” can.',
      '“Although it was cold” can’t stand alone, but “we swam” can.',
      '“After the game ended” can’t stand alone, but “we shook hands” can.',
    ] },
    { id: 'compound', ...WHAT, tip: 'Try each side of the joining word by itself.', lines: [
      '“It rained and we got wet.”|a compound sentence|a complex sentence|a simple sentence',
      '“The shop was shut, so we went home.”|a compound sentence|a complex sentence|a simple sentence',
      '“I called Sione, but he was asleep.”|a compound sentence|a complex sentence|a simple sentence',
      '“Mia read and her brother drew.”|a compound sentence|a complex sentence|a simple sentence',
      '“We can go now, or we can wait.”|a compound sentence|a complex sentence|a simple sentence',
    ], whys: [
      '“It rained” and “we got wet” can both stand alone, joined by “and”.',
      '“The shop was shut” and “we went home” can both stand alone, joined by “so”.',
      '“I called Sione” and “he was asleep” can both stand alone, joined by “but”.',
      '“Mia read” and “her brother drew” can both stand alone, joined by “and”.',
      '“We can go now” and “we can wait” can both stand alone, joined by “or”.',
    ] },
    { id: 'pick', ask: '', tip: 'Look for a part that starts with a word like if, when or because.', lines: [
      'Which one is a complex sentence?|If it rains, we will stay in.|It rained and we got wet.|It rained all day.',
      'Which one is a complex sentence?|I ran because I was late.|I was late, so I ran.|I ran to the bus stop.',
      'Which one is a complex sentence?|When Koro sings, we clap.|Koro sang and we clapped.|Koro sang two songs.',
      'Which one is a complex sentence?|We ate after Dad got home.|Dad got home and we ate.|We ate at the big table.',
      'Which one is a complex sentence?|She won although she fell.|She fell, but she won.|She won the last race.',
    ], whys: [
      '“If it rains” can’t stand alone and leans on the rest.',
      '“because I was late” can’t stand alone and leans on “I ran”.',
      '“When Koro sings” can’t stand alone and leans on “we clap”.',
      '“after Dad got home” can’t stand alone and leans on “We ate”.',
      '“although she fell” can’t stand alone and leans on “She won”.',
    ] },
    { id: 'starter', ask: 'Which word starts the part that can’t stand alone?', tip: 'Split it into two parts. Which part sounds unfinished?', lines: [
      '“Ana smiled when she won.”|when|smiled|she',
      '“We wore boots because the track was muddy.”|because|wore|the',
      '“If you are ready, we can start.”|If|we|can',
      '“The baby slept while the rain fell.”|while|slept|the',
      '“Although Ben was tired, he kept walking.”|Although|he|kept',
    ], whys: [
      '“when she won” sounds unfinished. Without “when” it would be a sentence.',
      '“because the track was muddy” sounds unfinished because of its first word.',
      '“If you are ready” leaves you waiting to hear what happens.',
      '“while the rain fell” leaves you waiting to hear what else happened.',
      '“Although Ben was tired” leaves you waiting to hear what he did.',
    ] },
    { id: 'joiner', ask: 'Which word makes this a complex sentence?', tip: 'And, but and so make compound sentences.', lines: [
      '“We played __ the bell rang.”|until|and|but',
      '“I packed my coat __ it was cold.”|because|and|but',
      '“Hana laughed __ the puppy sneezed.”|when|and|so',
      '“Tama kept going __ his legs hurt.”|although|but|and',
      '“Dad cooked __ we set the table.”|while|and|so',
    ], whys: [
      '“until” makes “the bell rang” lean on the first part.',
      '“because” gives a reason and makes that part lean on the first.',
      '“when” tells the time and makes that part lean on the first.',
      '“although” makes that part lean on the first. “but” would make a compound.',
      '“while” makes that part lean on the first.',
    ] },
    { id: 'finish', ask: 'Which words make it a complex sentence?', tip: 'You need a joining word like because or when, then a who and a doing word.', lines: [
      '“We stayed home __.”|because Dad was sick|and Nana visited|all day long',
      '“The birds flew off __.”|when the dog barked|and the dog barked|over the trees',
      '“I will help you __.”|if you ask me|and Mia will too|with your maths',
      '“We watched the sea __.”|until it got dark|and Rua fished|from the hill',
      '“Mum reads the paper __.”|while she eats|and Dad cooks|in the garden',
    ], whys: [
      '“because Dad was sick” can’t stand alone, so it leans on the first part.',
      '“when the dog barked” can’t stand alone, so it leans on the first part.',
      '“if you ask me” can’t stand alone, so it leans on the first part.',
      '“until it got dark” can’t stand alone, so it leans on the first part.',
      '“while she eats” can’t stand alone, so it leans on the first part.',
    ] },
    { id: 'join', ask: 'Which one joins them in a complex sentence?', tip: 'Look at the joining word. Does one part lean on the other?', lines: [
      '“It was late. We went home.”|As it was late, we went home.|It was late, so we went home.|It was late and we went home.',
      '“I was cold. I ran.”|I ran because I was cold.|I was cold, so I ran.|I was cold and I ran.',
      '“The bell rang. We sat.”|When the bell rang, we sat.|The bell rang and we sat.|The bell rang, so we sat.',
      '“He was sick. He came.”|Although he was sick, he came.|He was sick, but he came.|He was sick and he came.',
      '“It snowed. We played.”|We played while it snowed.|It snowed and we played.|It snowed, so we played.',
    ], whys: [
      '“As it was late” can’t stand alone. “so” and “and” make compound sentences.',
      '“because I was cold” can’t stand alone, so it leans on “I ran”.',
      '“When the bell rang” can’t stand alone, so it leans on “we sat”.',
      '“Although he was sick” can’t stand alone, so it leans on “he came”.',
      '“while it snowed” can’t stand alone, so it leans on “We played”.',
    ] },
  ],
};
