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
    ] },
    { id: 'then-next', ask: 'Which time word or words fit?', tip: 'Think which job is done before the other.', lines: [
      'First we mixed the dough. __, we baked it.|After that|Before that|Long ago',
      'I put on my socks. __ I pulled on my boots.|Then|Yesterday|Earlier',
      'We picked the apples. __, we washed them.|Next|Before that|At first',
      'Ben finished his homework. __, he went out to play.|Afterwards|Beforehand|Until then',
      'Sand the wood well. __ that, you can paint it.|After|Before|Until',
    ] },
    { id: 'tells-when', ask: '', tip: 'One word or group of words answers “when?”', lines: [
      '“Later, we fed the ducks.” Which word tells when?|Later|fed|ducks',
      '“Tama soon fell asleep.” Which word tells when?|soon|fell|asleep',
      '“Yesterday, the phone rang.” Which word tells when?|Yesterday|phone|rang',
      '“After a while, the fog lifted.” Which words tell when?|After a while|the fog|fog lifted',
      '“We will pack up in the end.” Which words tell when?|in the end|will pack|pack up',
    ] },
    { id: 'start-middle-end', ask: 'Which time word fits?', tip: 'Is this the start of the job or story, or the end of it?', lines: [
      '__, crack an egg into the bowl. Then stir it.|First|Finally|Afterwards',
      'We climbed all day. __, we reached the top.|At last|At first|Meanwhile',
      '__, I was nervous, but soon I was having fun.|At first|At last|Finally',
      'Mix, roll and cut. __, put the tray in the oven.|Finally|Firstly|Beforehand',
      '__ the show began, we found our seats.|Before|Finally|Afterwards',
    ] },
    { id: 'what-first', ask: 'What happened first?', tip: 'Words like before and after can swap the order around.', lines: [
      '“After the swim, we had lunch.”|the swim|the lunch',
      '“Before the game, Mei stretched.”|the stretch|the game',
      '“We clapped after Aroha sang.”|the singing|the clapping',
      '“I fed the cat before I left.”|feeding the cat|leaving',
      '“Sam read the map once the bag was packed.”|packing the bag|reading the map',
    ] },
    { id: 'meaning', ask: '', tip: 'Picture a sentence that uses the word.', lines: [
      'What does “meanwhile” mean?|at the same time|a long time ago|right at the end',
      'What does “eventually” mean?|after a long while|straight away|once a week',
      'What does “immediately” mean?|right away|much later|now and then',
      'What does “previously” mean?|before this|after this|during this',
      'What does “occasionally” mean?|now and then|all the time|never at all',
    ] },
    { id: 'swap', ask: 'Which words could you use instead?', tip: 'The new words must keep the same order of events.', lines: [
      '“Next, we packed up.”|After that|Before that|Long ago',
      '“Finally, the bus came.”|At last|At first|Once again',
      '“Firstly, wash your hands.”|To begin|To finish|Later on',
      '“Meanwhile, Koro fished.”|At that time|The next day|Long before',
      '“Soon, the rain stopped.”|Before long|Long before|Long after',
    ] },
    { id: 'fix-order', ask: 'Which time word makes this make sense?', tip: 'Work out what has to happen before what.', lines: [
      'I ate the pie __ Nana had baked it.|after|before|until',
      'Put on your helmet __ you ride off.|before|after|since',
      'We waited __ the lights turned green.|until|since|during',
      'I have not seen Nana __ last summer.|since|until|while',
      'Hold the ladder __ I am up here.|while|after|before',
    ] },
  ],
};
