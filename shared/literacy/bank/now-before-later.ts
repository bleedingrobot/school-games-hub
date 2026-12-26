import type { BankSkill } from './bank';

/** NZC English 2026 p. 56: Now, before or later */
export const NOW_BEFORE_LATER: BankSkill = {
  id: 'now-before-later',
  help: { title: 'Doing words tell us when', steps: ['Look for a time word, like yesterday, now or tomorrow.', 'Before uses words like flew and jumped.', 'Later often uses will.'] },
  types: [
    { id: 'before', ask: 'Which words fit?', tip: 'It has already happened. Which word tells about before?', lines: [
      'Yesterday I __ to the park.|went|will go|go',
      'Last night Dad __ us a story.|told|tells|will tell',
      'Last week we __ a big kite.|made|make|will make',
      'Yesterday Mia __ in the rain.|played|plays|will play',
      'This morning I __ an egg.|ate|eat|will eat',
    ], whys: [
      '“Yesterday” is over, so use “went”.',
      '“Last night” is over, so use “told”.',
      '“Last week” is over, so use “made”.',
      '“Yesterday” is over, so use “played”.',
      'This morning’s egg is eaten, so use “ate”.',
    ] },
    { id: 'later', ask: 'Which words fit?', tip: 'It has not happened yet. Which words tell about later?', lines: [
      'Tomorrow we __ a cake.|will bake|bakes|baked',
      'Next week Leo __ six.|will turn|turned|turning',
      'Tonight I __ my book.|will finish|finished|finishes',
      'Soon the bus __ here.|will be|was|been',
      'Later on, Nana __ us.|will ring|rang|ringing',
    ], whys: [
      '“Tomorrow” has not come, so use “will”.',
      '“Next week” is still to come, so use “will”.',
      '“Tonight” is still to come, so use “will”.',
      '“Soon” means it has not happened yet.',
      '“Later on” has not come, so use “will”.',
    ] },
    { id: 'now', ask: 'Which words fit?', tip: 'It is happening now. Look for is or are, plus “ing”.', lines: [
      'Look! The dog __ right now.|is digging|dug|was digging',
      'Shh! The baby __ now.|is sleeping|slept|was sleeping',
      'Ana is in the pool. She __ now.|is swimming|swam|was swimming',
      'Listen! The birds __ now.|are singing|sang|were singing',
      'Right now we __ our lunch.|are eating|ate|were eating',
    ], whys: [
      '“right now” means the dog is still digging.',
      '“now” means the baby is still sleeping.',
      'She is in the pool now, so she is swimming.',
      'You can hear the birds now, so they are singing.',
      '“Right now” means we are still eating.',
    ] },
    { id: 'change', ask: 'Which word fits?', tip: 'Say “Yesterday I” with each word. Which would books use?', lines: [
      'Today I run. Yesterday I __.|ran|runs|running',
      'Today I sit. Yesterday I __.|sat|sits|sitting',
      'Today I see. Yesterday I __.|saw|seen|sees',
      'Today I come. Yesterday I __.|came|comes|coming',
      'Today I swim. Yesterday I __.|swam|swims|swimming',
    ], whys: [
      '“run” changes to “ran” for before.',
      '“sit” changes to “sat” for before.',
      '“see” changes to “saw”. “seen” needs “have” first.',
      '“come” changes to “came” for before.',
      '“swim” changes to “swam” for before.',
    ] },
    { id: 'when', ask: 'When does it happen?', tip: 'Look at the doing words. Done, now or coming?', lines: [
      'The frog jumped in the pond.|before|now|later',
      'I am feeding the cat.|now|before|later',
      'We will visit Koro.|later|before|now',
      'Sione kicked the ball.|before|later|now',
      'The girls will paint a fence.|later|now|before',
    ], whys: [
      '“jumped” shows the jump is done.',
      '“am feeding” shows it is going on now.',
      '“will visit” shows it is still to come.',
      '“kicked” shows the kick is done.',
      '“will paint” shows it is still to come.',
    ] },
    { id: 'time-word', ask: 'Which word fits?', tip: 'Look at the doing word first. Then pick the time that matches.', lines: [
      '__ I will swim at the pool.|Tomorrow|Yesterday|Last week',
      '__ we saw a big whale.|Yesterday|Tomorrow|Next week',
      '__ I am putting on my shoes.|Now|Yesterday|Last night',
      '__ Ben will get a haircut.|Next week|Last week|Yesterday',
      '__ Mum baked some bread.|Last night|Tomorrow|Next week',
    ], whys: [
      '“will swim” is still to come, like tomorrow.',
      '“saw” is done, so the time is in the past.',
      '“am putting” is going on right now.',
      '“will get” is still to come, like next week.',
      '“baked” is done, so the time is in the past.',
    ] },
    { id: 'sentence', ask: '', tip: 'Find the doing word. Done, now or still coming?', lines: [
      'Which one is about before?|We played tag.|We will play tag.|We are playing tag.',
      'Which one is about later?|I will feed the hens.|I fed the hens.|I am feeding the hens.',
      'Which one is about now?|Tama is reading.|Tama will read.|Tama read a lot.',
      'Which one tells what already happened?|Leo fell over.|Leo will fall over.|Leo is falling over.',
      'Which one has not happened yet?|Aroha will sing.|Aroha sang.|Aroha is singing.',
    ], whys: [
      '“played” shows the game is over.',
      '“will feed” shows the feeding is still to come.',
      '“is reading” shows it is going on now.',
      '“fell” shows it has already happened.',
      '“will sing” shows the singing has not started.',
    ] },
    { id: 'match', ask: 'Which words fit?', tip: 'Ask when it happens. Already done, or still coming?', lines: [
      'I woke up and then I __ up.|got|get|will get',
      'When it is Friday, we __ go.|will|did|was',
      'Last night the lambs were thirsty, so they __.|drank|drink|will drink',
      'She will pack, then she __ go.|will|did|has',
      'Yesterday he fell, but he __ not cry.|did|will|does',
    ], whys: [
      '“woke” is done, so the next thing is done too.',
      'Friday is still to come here, so use “will”.',
      '“Last night” is over, so use “drank”.',
      '“will pack” is still to come, so going is too.',
      '“fell” is done, so use “did”.',
    ] },
  ],
};
