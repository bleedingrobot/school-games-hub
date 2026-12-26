import type { BankSkill } from './bank';

/** NZC English 2026 p. 56: Join with because, when, if */
export const JOIN_BECAUSE_WHEN_IF: BankSkill = {
  id: 'join-because-when-if',
  help: { title: 'Joining words for why, when and if', steps: ['because tells why. when tells the time it happens.', 'if tells what must happen first.', 'A part that starts with one of these needs another part to finish the sentence.'] },
  types: [
    { id: 'tells-why', ask: '', tip: 'Find the word that tells why. Would “because” mean the same there?', lines: [
      '“We ran. We were late.” Which one tells you why they ran?|We ran because we were late.|We ran, but we were late.|We ran until we were late.',
      '“I laughed. The joke was funny.” Which one tells why I laughed?|I laughed as it was funny.|I laughed, but it was funny.|I laughed until it was funny.',
      '“Ben hid. He saw a wasp.” Which one tells why Ben hid?|Ben hid because he saw a wasp.|Ben hid, but he saw a wasp.|Ben hid before he saw a wasp.',
      '“We had a swim. It was hot.” Which one tells why?|We swam as it was hot.|We swam until it was hot.|We swam, or it was hot.',
      '“Ana smiled. She won a prize.” Which one tells why Ana smiled?|Ana smiled because she won.|Ana smiled before she won.|Ana smiled, but she won.',
    ], whys: [
      'Being late is why they ran, and “because” shows that.',
      'Here “as” means because. The joke made me laugh.',
      'Seeing a wasp is why Ben hid.',
      'Here “as” means because. The heat is why we swam.',
      'Winning is why Ana smiled, and “because” shows that.',
    ] },
    { id: 'whole', ask: '', tip: 'A whole sentence does not leave you waiting for more.', lines: [
      'Which one is a whole sentence?|When it rains, I stay in.|Because it rains.|When it rains.',
      'Which one is finished?|If I can, I will come.|If I can come.|Because I can come.',
      'Which one does not leave you waiting?|I hid because I was shy.|Because I was shy.|When I was very shy.',
      'Which one could stand on its own?|We clap when the song ends.|When the song ends.|If the song ever ends.',
      'Which one is a complete idea?|If you dig, you find worms.|If you dig in the soil.|When you dig for worms.',
    ], whys: [
      '“I stay in” finishes the idea started by “When”.',
      '“I will come” finishes the idea started by “If”.',
      '“I hid” is a whole idea, with the reason after it.',
      '“We clap” is a whole idea, with the time after it.',
      '“you find worms” finishes what “If” began.',
    ] },
    { id: 'why-gap', ask: 'Which joining word fits?', tip: 'The second part gives the reason.', lines: [
      'I took a torch __ it was dark.|because|but|or',
      'Sione is happy __ it is his birthday.|because|or|but',
      'The path was slippery __ it had rained.|because|or|but',
      'We played inside __ it was pouring.|because|but|or',
      'I drank some water __ I was thirsty.|because|or|but',
    ], whys: [
      'The dark is the reason for the torch.',
      'His birthday is the reason Sione is happy.',
      'The rain is the reason the path was slippery.',
      'The pouring rain is why we played inside.',
      'Being thirsty is why I drank.',
    ] },
    { id: 'when-gap', ask: 'Which joining word fits?', tip: 'The first part tells the time that something happens.', lines: [
      '__ the bell rings, we go inside.|When|But|Or',
      '__ I wake up, I open the curtains.|When|Or|But',
      '__ Dad got home, we had tea.|When|But|So',
      '__ the tide goes out, we look for crabs.|When|Or|So',
      '__ the light turns green, we can cross.|When|But|Or',
    ], whys: [
      '“When” tells the time we go inside: the bell.',
      '“When” tells the time the curtains get opened.',
      '“When” tells the time we had tea.',
      '“When” tells the time we look for crabs.',
      '“When” tells the time it is safe to cross.',
    ] },
    { id: 'if-gap', ask: 'Which joining word fits?', tip: 'The first part might happen. Which word shows we don’t know yet?', lines: [
      '__ you are cold, you can wear my jersey.|If|But|Or',
      '__ it is sunny tomorrow, we will swim.|If|But|So',
      '__ you plant a seed, it may grow.|If|Or|But',
      '__ I save my money, I can buy a ball.|If|So|But',
      '__ the bus is late, we will walk.|If|Or|So',
    ], whys: [
      'The jersey is only for when you are cold.',
      'We will swim only if it is sunny.',
      'A seed can only grow after it is planted.',
      'Saving must happen before buying the ball.',
      'We will walk only if the bus is late.',
    ] },
    { id: 'end-because', ask: 'Which ending gives a good reason?', tip: 'Ask why the first part happened.', lines: [
      'I put on a sunhat because __.|the sun was strong|it was midnight|hats go on heads',
      'Leo went to bed early because __.|he was worn out|he was wide awake|his bed is in a room',
      'The plant drooped because __.|it had no water|it had lots of care|it was a plant',
      'We could not see the hill because __.|thick fog came in|the day was clear|the hill is high',
      'Hana needed a towel because __.|she was dripping|she was bone dry|towels are soft',
    ], whys: [
      'Strong sun is a good reason for a sunhat.',
      'Being tired is why someone goes to bed early.',
      'Plants droop when they need water.',
      'Fog hides things, so the hill could not be seen.',
      'Someone who is dripping wet needs a towel.',
    ] },
    { id: 'end-if', ask: 'Which ending makes sense?', tip: 'Think about what would really happen next.', lines: [
      'If you drop an egg, __.|it may crack|it will float away|it turns into a hen',
      'If we leave ice in the sun, __.|it will melt|it will freeze|it will grow',
      'If you water the beans, __.|they can grow|they will bark|they turn to stone',
      'If I miss the bus, __.|I will be late|I will be early|the bus will miss me',
      'If the wind drops, __.|the kite will fall|the kite will climb|the kite will bark',
    ], whys: [
      'Eggshell is thin and breaks when dropped.',
      'The sun’s heat turns ice to water.',
      'Plants need water to grow.',
      'Without that bus, it takes you longer to get there.',
      'A kite needs wind to stay up.',
    ] },
    { id: 'which-part', ask: '', tip: 'Find the joining word, then read from there to the end of that part.', lines: [
      '“I smiled when Nana came.” Which part tells when?|when Nana came|I smiled|Nana',
      '“We stayed in because it poured.” Which part tells why?|because it poured|We stayed in|it',
      '“If it snows, we will make a snowman.” Which part must happen first?|If it snows|we will make|a snowman',
      '“Mei cheered when her team scored.” Which part tells when?|when her team scored|Mei cheered|her team',
      '“The dog barked because it saw a cat.” Which part tells why?|because it saw a cat|The dog barked|a cat',
    ], whys: [
      'It starts with “when” and says the time I smiled.',
      'It starts with “because” and gives the reason.',
      'The snow has to come before the snowman.',
      'It starts with “when” and says the time of the cheer.',
      'It starts with “because” and says why it barked.',
    ] },
  ],
};
