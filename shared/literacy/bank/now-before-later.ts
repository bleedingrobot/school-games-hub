import type { BankSkill } from './bank';

/** NZC English 2026 p. 56: Now, before or later */
export const NOW_BEFORE_LATER: BankSkill = {
  id: 'now-before-later',
  help: { title: 'Verbs tell us when', steps: ['Look for a time word, like yesterday, now or tomorrow.', 'Before uses words like went and jumped.', 'Later often uses will.'] },
  types: [
    { id: 'before', ask: 'Which words fit?', tip: 'It has already happened. Which word tells about before?', lines: [
      'Yesterday I __ to the park.|went|will go|go',
      'Last night Dad __ us a story.|told|tells|will tell',
      'Last week we __ a big kite.|made|make|will make',
      'Yesterday Mia __ in the rain.|played|plays|will play',
      'This morning I __ an egg.|ate|eat|will eat',
    ] },
    { id: 'later', ask: 'Which words fit?', tip: 'It has not happened yet. Which words tell about later?', lines: [
      'Tomorrow we __ a cake.|will bake|bakes|baked',
      'Next week Leo __ six.|will turn|turned|turning',
      'Tonight I __ my book.|will finish|finished|finishes',
      'Soon the bus __ here.|will be|was|been',
      'Later on, Nana __ us.|will ring|rang|ringing',
    ] },
    { id: 'now', ask: 'Which words fit?', tip: 'It is happening as we speak.', lines: [
      'Look! The dog __ right now.|is digging|dug|was digging',
      'Shh! The baby __ now.|is sleeping|slept|was sleeping',
      'Ana is in the pool. She __ now.|is swimming|swam|was swimming',
      'Listen! The birds __ now.|are singing|sang|were singing',
      'Right now we __ our lunch.|are eating|ate|were eating',
    ] },
    { id: 'change', ask: 'Which word fits?', tip: 'Some words change a lot when we talk about before.', lines: [
      'Today I run. Yesterday I __.|ran|runs|running',
      'Today I sit. Yesterday I __.|sat|sits|sitting',
      'Today I see. Yesterday I __.|saw|seen|sees',
      'Today I come. Yesterday I __.|came|comes|coming',
      'Today I swim. Yesterday I __.|swam|swims|swimming',
    ] },
    { id: 'when', ask: 'When does it happen?', tip: 'Look at the doing word. Has it happened yet?', lines: [
      'The frog jumped in the pond.|before|now|later',
      'I am feeding the cat.|now|before|later',
      'We will visit Koro.|later|before|now',
      'Sione kicked the ball.|before|later|now',
      'The girls will paint a fence.|later|now|before',
    ] },
    { id: 'time-word', ask: 'Which word fits?', tip: 'Look at the doing word first. Then pick the time that matches.', lines: [
      '__ I will swim at the pool.|Tomorrow|Yesterday|Last week',
      '__ we saw a big whale.|Yesterday|Tomorrow|Next week',
      '__ I am putting on my shoes.|Now|Yesterday|Last night',
      '__ Ben will get a haircut.|Next week|Last week|Yesterday',
      '__ Mum baked some bread.|Last night|Tomorrow|Next week',
    ] },
    { id: 'sentence', ask: '', tip: 'Find the doing word in each one.', lines: [
      'Which one is about before?|We played tag.|We will play tag.|We are playing tag.',
      'Which one is about later?|I will feed the hens.|I fed the hens.|I am feeding the hens.',
      'Which one is about now?|Tama is reading.|Tama will read.|Tama read a lot.',
      'Which one tells what already happened?|Leo fell over.|Leo will fall over.|Leo is falling over.',
      'Which one has not happened yet?|Aroha will sing.|Aroha sang.|Aroha is singing.',
    ] },
    { id: 'match', ask: 'Which words fit?', tip: 'The first part tells you when. Make the second part match.', lines: [
      'I woke up and then I __ up.|got|get|will get',
      'When it is Friday, we __ go.|will|did|was',
      'Last night the lambs were thirsty, so they __.|drank|drink|will drink',
      'She will pack, then she __ go.|will|did|has',
      'Yesterday he fell, but he __ not cry.|did|will|does',
    ] },
  ],
};
