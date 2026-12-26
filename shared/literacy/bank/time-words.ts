import type { BankSkill } from './bank';

/** NZC English 2026 p. 70: Time words */
export const TIME_WORDS: BankSkill = {
  id: 'time-words',
  help: { title: 'Time words show when things happen', steps: ['first, next, after that and finally show the order.', 'meanwhile means at the same time.'] },
  types: [
    { id: 'same-time', ask: 'Which time word or words fit?', tip: 'Do the two things happen together, or a long way apart?', lines: [
      'Dad cooked tea. __, I set the table.|Meanwhile|Last year|Long ago',
      'Mum hung out washing. __, we made the beds.|Meanwhile|Years later|Last winter',
      'The pie was baking. __, Ana washed the dishes.|During that time|Next year|Long before',
      'Leo pitched the tent. __, Mia got firewood.|At the same time|The year before|A week later',
      'The kids built a sandcastle. __, the tide crept closer.|All the while|Last month|The next week',
    ], why: 'Both things are going on at once, and these words show that. The others jump to a time far away.' },
    { id: 'then-next', ask: 'Which time word or words fit?', tip: 'Think which job is done before the other.', lines: [
      'First we mixed the dough. __, we baked it.|After that|Before that|Long ago',
      'I put on my socks. __ I pulled on my boots.|Then|Yesterday|Earlier',
      'We picked the apples. __, we washed them.|Next|Before that|At first',
      'Ben finished his homework. __, he went out to play.|Afterwards|Beforehand|Until then',
      'Sand the wood well. __ that, you can paint it.|After|Before|Until',
    ], whys: [
      'Dough is mixed before it is baked, so the baking comes later.',
      'Socks go on first and boots go on next.',
      'Apples are picked first and then washed.',
      'He played once the homework was done.',
      'Sanding comes first, so painting comes once that is done.',
    ] },
    { id: 'tells-when', ask: '', tip: 'Ask “When?” Try each choice as the answer. Which one makes sense?', lines: [
      '“Later, we fed the ducks.” Which word tells when?|Later|fed|ducks',
      '“Tama soon fell asleep.” Which word tells when?|soon|fell|asleep',
      '“Yesterday, the phone rang.” Which word tells when?|Yesterday|phone|rang',
      '“After a while, the fog lifted.” Which words tell when?|After a while|the fog|fog lifted',
      '“We will pack up in the end.” Which words tell when?|in the end|will pack|pack up',
    ], whys: [
      '“Later” says at what time the ducks were fed.',
      '“soon” says it did not take long for Tama to sleep.',
      '“Yesterday” names the day the phone rang.',
      '“After a while” says when the fog lifted.',
      '“in the end” says when the packing up will happen.',
    ] },
    { id: 'start-middle-end', ask: 'Which time word fits?', tip: 'Is this near the start, near the end, or just ahead of something else?', lines: [
      '__, crack an egg into the bowl. Then stir it.|First|Finally|Afterwards',
      'We climbed all day. __, we reached the top.|At last|At first|Meanwhile',
      '__, I was nervous, but soon I was having fun.|At first|At last|Finally',
      'Mix, roll and cut. __, put the tray in the oven.|Finally|Firstly|Beforehand',
      '__ the show began, we found our seats.|Before|Finally|Afterwards',
    ], whys: [
      'Cracking the egg is the first job, and “Then” shows more comes after.',
      'Reaching the top came after a whole day of climbing.',
      'The nerves were at the start, before the fun began.',
      'Putting the tray in the oven is the last step after mixing and cutting.',
      'We sat down ahead of the start of the show.',
    ] },
    { id: 'what-first', ask: 'What happened first?', tip: 'Find before, after or once. Which thing was already done when the other one started?', lines: [
      '“After the swim, we had lunch.”|the swim|the lunch',
      '“Before the game, Mei stretched.”|the stretch|the game',
      '“We clapped after Aroha sang.”|the singing|the clapping',
      '“I fed the cat before I left.”|feeding the cat|leaving',
      '“Sam read the map once the bag was packed.”|packing the bag|reading the map',
    ], whys: [
      '“After the swim” means the swim was over when lunch began.',
      '“Before the game” means the stretching was done ahead of the game.',
      '“after Aroha sang” means the song was finished before the clapping.',
      '“before I left” means the cat was fed ahead of leaving.',
      '“once the bag was packed” means packing was finished, then Sam read.',
    ] },
    { id: 'meaning', ask: '', tip: 'Think where you have heard the word. Which meaning still makes sense there?', lines: [
      'What does “meanwhile” mean?|at the same time|a long time ago|right at the end',
      'What does “eventually” mean?|after a long while|straight away|once a week',
      'What does “immediately” mean?|right away|much later|now and then',
      'What does “previously” mean?|before this|after this|during this',
      'What does “occasionally” mean?|now and then|all the time|never at all',
    ], whys: [
      'It is used for two things that go on together, like cooking and setting.',
      'It is used when something happens only after much waiting.',
      'It is used when there is no waiting at all.',
      '“pre” is a word part that means before, as it does in preview.',
      'It is used for things that happen sometimes, not often.',
    ], clues: [
      'Mum cooked. Meanwhile, I set the table.',
      'We waited and waited, and eventually the bus came.',
      'When the fire alarm rings, we leave immediately.',
      'I can swim now, but previously I could not.',
      'We walk most days, and occasionally we take the car.',
    ] },
    { id: 'swap', ask: 'Which words could you use instead?', tip: 'The new words must keep the same order of events.', lines: [
      '“Next, we packed up.”|After that|Before that|Long ago',
      '“Finally, the bus came.”|At last|At first|Once again',
      '“Firstly, wash your hands.”|To begin|To finish|Later on',
      '“Meanwhile, Koro fished.”|At that time|The next day|Long before',
      '“Soon, the rain stopped.”|Before long|Long before|Long after',
    ], whys: [
      '“Next” moves on to the following step, and so does this.',
      '“Finally” is used when something comes after a long wait.',
      '“Firstly” marks the very start of the steps.',
      '“Meanwhile” means while something else was going on.',
      '“Soon” means only a short time passed.',
    ] },
    { id: 'fix-order', ask: 'Which time word makes this make sense?', tip: 'Try each word. Does one thing come first, do two things happen together, or does one keep going?', lines: [
      'I ate the pie __ Nana had baked it.|after|before|until',
      'Put on your helmet __ you ride off.|before|after|since',
      'We waited __ the lights turned green.|until|since|during',
      'I have not seen Nana __ last summer.|since|until|while',
      'Hold the ladder __ I am up here.|while|after|before',
    ], whys: [
      'Nana has to bake the pie before it can be eaten.',
      'A helmet goes on first, and then you ride.',
      'The waiting stopped when the lights went green.',
      'The time of not seeing Nana began last summer and is still going.',
      'The holding goes on during the same time you are up there.',
    ] },
  ],
};
