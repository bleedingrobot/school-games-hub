import type { BankSkill } from './bank';

/** NZC English 2026 p. 81: Active and passive */
export const ACTIVE_PASSIVE: BankSkill = {
  id: 'active-passive',
  help: { title: 'Who does the action?', steps: ['Active: the doer comes first, as in Sam ate the cake.', 'Passive: the thing done to comes first, as in The cake was eaten.'] },
  types: [
    { id: 'pick-active', ask: '', tip: 'Find the sentence where the doer comes first and does the action.', lines: [
      'Which one is active?|Hana fed the cat.|The cat was fed.|The cat was fed by Hana.',
      'Which one is active?|Ana kicked the ball.|The ball was kicked.|The ball was kicked by Ana.',
      'Which one is active?|A gull took my chip.|My chip was taken.|My chip was taken by a gull.',
      'Which one is active?|Nan knitted a hat.|A hat was knitted.|A hat was knitted by Nan.',
      'Which one is active?|Leo rang the bell.|The bell was rung.|The bell was rung by Leo.',
    ] },
    { id: 'pick-passive', ask: '', tip: 'Find the sentence where something has an action done to it.', lines: [
      'Which one is passive?|The door was shut.|Leo shut the door.|Leo will shut the door.',
      'Which one is passive?|The hens were fed.|Mia fed the hens.|The hens ate the feed.',
      'Which one is passive?|A song was sung.|We sang a song.|We were singing a song.',
      'Which one is passive?|The nest was found.|Tama found the nest.|The bird left the nest.',
      'Which one is passive?|The path is swept daily.|Koro sweeps the path daily.|Koro is sweeping the path.',
    ] },
    { id: 'left-out', ask: '', tip: 'What would you still want to ask after reading it?', lines: [
      '“The window was broken.” What does this leave out?|who broke it|what was broken|that it broke',
      '“The cake was eaten.” What does this leave out?|who ate it|what was eaten|that it got eaten',
      '“The bins were emptied.” What does this leave out?|who emptied them|what was emptied|that bins got emptied',
      '“A new tree has been planted.” What does this leave out?|who planted it|what was planted|that it was planted',
      '“The lights were left on.” What does this leave out?|who left them on|what was left on|that they were left on',
    ] },
    { id: 'doer', ask: '', tip: 'Ask who or what was doing the action, wherever it sits.', lines: [
      '“The ball was caught by Mei.” Who did the catching?|Mei|the ball|we are not told',
      '“The fence was painted by Dad.” Who did the painting?|Dad|the fence|we are not told',
      '“Tom was chased by a goose.” What did the chasing?|a goose|Tom|we are not told',
      '“The prize was given to Ben by Aroha.” Who did the giving?|Aroha|Ben|we are not told',
      '“The letter was posted on Monday.” Who did the posting?|we are not told|the letter|Monday',
    ] },
    { id: 'to-passive', ask: '', tip: 'The thing that had the action done to it should move to the front.', lines: [
      '“Dad washed the car.” Which is the passive form?|The car was washed by Dad.|Dad was washed by the car.|Dad was washing the car.',
      '“Mia drew a map.” Which is the passive form?|A map was drawn by Mia.|Mia was drawn by a map.|Mia has drawn a map.',
      '“A dog dug a hole.” Which is the passive form?|A hole was dug by a dog.|A dog was dug by a hole.|A dog was digging a hole.',
      '“Nan made jam.” Which is the passive form?|Jam was made by Nan.|Nan was made by jam.|Nan was making jam.',
      '“Ben flew the kite.” Which is the passive form?|The kite was flown by Ben.|Ben was flown by the kite.|Ben was flying the kite.',
    ] },
    { id: 'to-active', ask: '', tip: 'Find the doer and put it at the front.', lines: [
      '“The hen was fed by Mia.” Which is the active form?|Mia fed the hen.|The hen fed Mia.|Mia was fed by the hen.',
      '“The goal was scored by Sione.” Which is the active form?|Sione scored the goal.|The goal scored Sione.|Sione was scored by a goal.',
      '“The boat was rowed by Hana.” Which is the active form?|Hana rowed the boat.|The boat rowed Hana.|Hana was rowed in the boat.',
      '“Leo was licked by the puppy.” Which is the active form?|The puppy licked Leo.|Leo licked the puppy.|Leo was licking the puppy.',
      '“The tower was built by Wiremu.” Which is the active form?|Wiremu built the tower.|The tower built Wiremu.|Wiremu was built by a tower.',
    ] },
    { id: 'make-passive', ask: 'Which words make it passive?', tip: 'Put each choice in. Is the first thing doing it, or having it done?', lines: [
      'The pie __ by Sam.|was baked|baked|has baked',
      'The song __ by our class.|was sung|sang|has sung',
      'The letter __ by Nan.|was written|wrote|has written',
      'The photo __ by Priya.|was taken|took|has taken',
      'The speech __ by the head girl.|was given|gave|has given',
    ] },
    { id: 'label', ask: 'Is this active or passive?', tip: 'Is the first thing named doing the action, or having it done?', lines: [
      'The kite was made by Ben.|passive|active',
      'Aroha planted the beans.|active|passive',
      'The floor has been mopped.|passive|active',
      'The wind slammed the gate.|active|passive',
      'Our bikes were locked up.|passive|active',
      'Koro was telling a story.|active|passive',
    ] },
  ],
};
