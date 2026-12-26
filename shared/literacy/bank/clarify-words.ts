import type { BankSkill } from './bank';

/** NZC English 2026 p. 70: especially, in contrast, consequently */
export const CLARIFY_WORDS: BankSkill = {
  id: 'clarify-words',
  help: { title: 'Signal words show how ideas connect', steps: ['“For example” gives one case of an idea.', '“In contrast” shows a difference.', '“Consequently” shows a result, and “especially” picks one out.'] },
  types: [
    { id: 'three-way', ask: 'Which words fit?', tip: 'Is the second sentence a result, an example or a difference?', lines: [
      'The road flooded. __, school was closed.|Consequently|For example|In contrast',
      'The Far North is often mild. __, Central Otago gets hard frosts.|In contrast|Consequently|For example',
      'Many birds here are rare. __, the kākāpō is one.|For example|In contrast|Consequently',
      'The power went out. __, we ate by torchlight.|Consequently|In contrast|For example',
      'Sione is an early riser. __, his sister sleeps till ten.|In contrast|For example|Consequently',
    ], whys: [
      'School closing happened because of the flood, so it is a result.',
      'A mild north and frosty Central Otago are different.',
      'The kākāpō is one case of the rare birds.',
      'Eating by torchlight happened because the power went out.',
      'Sione gets up early but his sister sleeps late, which is a difference.',
    ] },
    { id: 'especially', ask: 'Which word fits?', tip: 'The last part singles out one thing as the most.', lines: [
      'I love fruit, __ plums.|especially|consequently|in contrast',
      'The beach is busy, __ in January.|especially|consequently|however',
      'Mia enjoys art, __ painting.|especially|consequently|instead',
      'Take care on the path, __ when it is wet.|especially|consequently|in contrast',
      'All the baking was good, __ the ginger slice.|especially|therefore|whereas',
    ], whys: [
      'Plums are picked out from all fruit as the favourite.',
      'January is picked out as the time the beach is busiest.',
      'Painting is picked out from all the art Mia enjoys.',
      'Wet days are picked out as when care matters most.',
      'The ginger slice is picked out as the best of the baking.',
    ] },
    { id: 'contrast', ask: 'Which sentence shows a contrast with the first?', tip: 'A contrast shows the other side. Look for an opposite of something in the first sentence.', lines: [
      '“Tūī are noisy.”|Moreporks are quiet by day.|Tūī also sing at dawn.|Bellbirds are noisy too.',
      '“Summer days are long.”|Winter days are short.|Summer is also warm.|We swim in those months.',
      '“My bag is heavy.”|Yours is light as a feather.|It is full of books.|My lunch box adds weight.',
      '“The city is crowded.”|The farm has lots of space.|Buses are full there.|Its streets are packed.',
      '“Snails move slowly.”|Hares can dash along.|Slugs crawl gently too.|They creep over leaves.',
    ], whys: [
      '“quiet” is the opposite of “noisy”.',
      '“Winter” and “short” are the opposites of “Summer” and “long”.',
      '“light as a feather” is the opposite of “heavy”.',
      '“lots of space” is the opposite of “crowded”.',
      '“dash along” is the opposite of “move slowly”.',
    ] },
    { id: 'meaning', ask: 'What does the word or phrase mean?', tip: 'Think where you have read it. Look for a smaller word inside, then try each meaning.', lines: [
      'What does “consequently” mean?|as a result|at the same time|most of all',
      'What does “in contrast” mean?|on the other hand|in the same way|as well as that',
      'What does “especially” mean?|most of all|after that|in spite of it',
      'What does “for example” mean?|here is one case|here is the result|here is the opposite',
      'What does “similarly” mean?|in much the same way|before that happened|on the other side',
    ], whys: [
      '“Consequently” tells what happened because of something.',
      '“Contrast” is about difference, so it brings in the other side.',
      '“Especially” picks out the one that matters more than the rest.',
      '“Example” means one thing that shows what you mean.',
      '“Similar” means alike, so “similarly” means in a like way.',
    ], clues: [
      'A consequence is what happens because of something you did.',
      'To contrast two things is to show how they differ.',
      'Look for the word “special” hiding in it. One thing stands out.',
      'A teacher shows an example so you can see how it is done.',
      'Two similar jumpers look almost the same.',
    ] },
    { id: 'ending', ask: 'Which ending fits?', tip: 'Read the signal word, then decide what kind of idea must follow.', lines: [
      'It rained all night. Consequently, __.|the field was boggy|the field stayed dusty|rain is made of water',
      'Ben likes sport. In contrast, __.|Leo prefers quiet puzzles|Leo loves sport as well|Ben plays it each week',
      'Some animals sleep by day. For example, __.|the ruru rests till dusk|hens peck about at noon|beds can be very soft',
      'Hana loves animals, especially __.|her old tabby cat|on rainy days she reads|she dislikes most of them',
      'The kettle is broken. Consequently, __.|we cannot boil water in it|it was a silver kettle|our tea is extra hot',
    ], whys: [
      '“Consequently” needs a result, and all that rain makes a boggy field.',
      '“In contrast” needs a difference, and quiet puzzles differ from sport.',
      '“For example” needs one animal that sleeps by day, like the ruru.',
      '“especially” picks out one animal she loves, her old cat.',
      '“Consequently” needs a result: a broken kettle cannot boil water.',
    ] },
    { id: 'suits', ask: '', tip: 'Say the two ideas with the signal word between them. Does the link make sense?', lines: [
      'Which two ideas suit “consequently”?|no rain, dry grass|green grass, blue sky|a red hat, a red bag',
      'Which two ideas suit “in contrast”?|hot days, cold nights|hot days, hot nights|hot days, more heat',
      'Which two ideas suit “for example”?|some insects, a wētā|some insects, a gecko|some insects, a trout',
      'Which two ideas suit “especially”?|any fruit, plums most|no fruit, plums most|plums, then bedtime',
      'Which two ideas suit “similarly”?|frogs swim, toads swim|frogs swim, rocks sink|frogs swim, pans fry',
    ], whys: [
      'Dry grass happens because of no rain, so it is a result.',
      'Hot days and cold nights are different from each other.',
      'A wētā is one kind of insect. The others are not insects.',
      'Plums are picked out from all the fruit as the best liked.',
      'Frogs and toads do the same thing, so they are alike.',
    ] },
    { id: 'job', ask: 'What is the signal word doing?', tip: 'Look at how the idea after it links to the idea before it.', lines: [
      '“Kea are clever. For example, they can open bins.”|giving an example|showing a result|showing a difference',
      '“Frost came; consequently, the beans died.”|showing a result|giving an example|showing a difference',
      '“Lions live in groups. In contrast, tigers live alone.”|showing a difference|showing a result|giving an example',
      '“We love the bush, especially the tall rimu.”|picking one out|showing a result|showing a difference',
      '“Whales are mammals. Similarly, seals are too.”|showing a likeness|showing a result|showing a difference',
    ], whys: [
      'Opening bins is one case of how clever kea are.',
      'The beans died because of the frost, so it is a result.',
      'Living in groups and living alone are opposites.',
      'Rimu are singled out from the rest of the bush.',
      'Seals are like whales in being mammals.',
    ] },
    { id: 'start', ask: 'Which words should start the second sentence?', tip: 'Work out how the two ideas are linked before you choose.', lines: [
      'Our hens are friendly. __, the rooster chases everyone.|In contrast|Consequently|For example',
      'Some sports need a net. __, volleyball does.|For example|In contrast|Consequently',
      'The dam was full. __, water spilled over the top.|Consequently|In contrast|Similarly',
      'Kauri grow slowly. __, rimu take a long time too.|Similarly|In contrast|Consequently',
      'Ana trained hard all term. __, she beat her best time.|Consequently|For example|In contrast',
    ], whys: [
      'Friendly hens and a chasing rooster are quite different.',
      'Volleyball is one case of a sport that needs a net.',
      'Water spilled because the dam was full, so it is a result.',
      'Both trees grow slowly, so the second idea is like the first.',
      'Beating her best time was the result of training hard.',
    ] },
  ],
};
