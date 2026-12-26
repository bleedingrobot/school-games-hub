import type { BankSkill } from './bank';

/** NZC English 2026 p. 70: especially, in contrast, consequently */
export const CLARIFY_WORDS: BankSkill = {
  id: 'clarify-words',
  help: { title: 'Signal words show how ideas connect', steps: ['For example illustrates an idea.', 'In contrast shows a difference.', 'Consequently shows a result, and especially picks one out.'] },
  types: [
    { id: 'three-way', ask: 'Which words fit?', tip: 'Is the second sentence a result, an example or a difference?', lines: [
      'The road flooded. __, school was closed.|Consequently|For example|In contrast',
      'The Far North is often mild. __, Central Otago gets hard frosts.|In contrast|Consequently|For example',
      'Many birds here are rare. __, the kākāpō is one.|For example|In contrast|Consequently',
      'The power went out. __, we ate by torchlight.|Consequently|In contrast|For example',
      'Sione is an early riser. __, his sister sleeps till ten.|In contrast|For example|Consequently',
    ] },
    { id: 'especially', ask: 'Which word fits?', tip: 'The last part singles out one thing as the most.', lines: [
      'I love fruit, __ plums.|especially|consequently|in contrast',
      'The beach is busy, __ in January.|especially|consequently|however',
      'Mia enjoys art, __ painting.|especially|consequently|instead',
      'Take care on the path, __ when it is wet.|especially|consequently|in contrast',
      'All the baking was good, __ the ginger slice.|especially|therefore|whereas',
    ] },
    { id: 'contrast', ask: 'Which sentence shows a contrast with the first?', tip: 'A contrast sets something different beside the first idea.', lines: [
      '“Tūī are noisy.”|Moreporks are quiet by day.|Tūī also sing at dawn.|Bellbirds are noisy too.',
      '“Summer days are long.”|Winter days are short.|Summer is also warm.|We swim in those months.',
      '“My bag is heavy.”|Yours is light as a feather.|It is full of books.|My lunch box adds weight.',
      '“The city is crowded.”|The farm has lots of space.|Buses are full there.|Its streets are packed.',
      '“Snails move slowly.”|Hares can dash along.|Slugs crawl gently too.|They creep over leaves.',
    ] },
    { id: 'meaning', ask: 'What does the word or phrase mean?', tip: 'Try it in a sentence of your own, then swap in each choice.', lines: [
      'What does “consequently” mean?|as a result|at the same time|most of all',
      'What does “in contrast” mean?|on the other hand|in the same way|as well as that',
      'What does “especially” mean?|most of all|after that|in spite of it',
      'What does “for example” mean?|here is one case|here is the result|here is the opposite',
      'What does “similarly” mean?|in much the same way|before that happened|on the other side',
    ] },
    { id: 'ending', ask: 'Which ending fits?', tip: 'Read the signal word, then decide what kind of idea must follow.', lines: [
      'It rained all night. Consequently, __.|the field was boggy|the field stayed dusty|rain is made of water',
      'Ben likes sport. In contrast, __.|Leo prefers quiet puzzles|Leo loves sport as well|Ben plays it each week',
      'Some animals sleep by day. For example, __.|the ruru rests till dusk|hens peck about at noon|beds can be very soft',
      'Hana loves animals, especially __.|her old tabby cat|on rainy days she reads|she dislikes most of them',
      'The kettle is broken. Consequently, __.|we cannot boil water in it|it was a silver kettle|our tea is extra hot',
    ] },
    { id: 'suits', ask: '', tip: 'Say the two ideas with the signal word between them. Does the link make sense?', lines: [
      'Which two ideas suit “consequently”?|no rain, dry grass|green grass, blue sky|a red hat, a red bag',
      'Which two ideas suit “in contrast”?|hot days, cold nights|hot days, hot nights|hot days, more heat',
      'Which two ideas suit “for example”?|some insects, a wētā|some insects, a gecko|some insects, a trout',
      'Which two ideas suit “especially”?|any fruit, plums most|no fruit, plums most|plums, then bedtime',
      'Which two ideas suit “similarly”?|frogs swim, toads swim|frogs swim, rocks sink|frogs swim, pans fry',
    ] },
    { id: 'job', ask: 'What is the signal word doing?', tip: 'Look at how the idea after it links to the idea before it.', lines: [
      '“Kea are clever. For example, they can open bins.”|giving an example|showing a result|showing a difference',
      '“Frost came; consequently, the beans died.”|showing a result|giving an example|showing a difference',
      '“Lions live in groups. In contrast, tigers live alone.”|showing a difference|showing a result|giving an example',
      '“We love the bush, especially the tall rimu.”|picking one out|showing a result|showing a difference',
      '“Whales are mammals. Similarly, seals are too.”|showing a likeness|showing a result|showing a difference',
    ] },
    { id: 'start', ask: 'Which words should start the second sentence?', tip: 'Work out how the two ideas are linked before you choose.', lines: [
      'Our hens are friendly. __, the rooster chases everyone.|In contrast|Consequently|For example',
      'Some sports need a net. __, volleyball does.|For example|In contrast|Consequently',
      'The dam was full. __, water spilled over the top.|Consequently|In contrast|Similarly',
      'Kauri grow slowly. __, rimu take a long time too.|Similarly|In contrast|Consequently',
      'Ana trained hard all term. __, she beat her best time.|Consequently|For example|In contrast',
    ] },
  ],
};
