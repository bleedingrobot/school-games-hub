import type { BankSkill } from './bank';

/** NZC English 2026 p. 57: Give a reason */
export const GIVE_A_REASON: BankSkill = {
  id: 'give-a-reason',
  help: { title: 'Say what you think, then why', steps: ['An opinion says what you think or like.', 'A reason tells why.', 'The word because can join them.'] },
  types: [
    { id: 'which-reason', ask: '', tip: 'Ask “Why?” after the first part. Which one answers?', lines: [
      'Which one gives a reason?|I like cats as they purr.|I think cats are good.|I like cats a lot.',
      'Which one tells why?|I love rain as I can splash.|I really love rainy days.|I think rain is the best.',
      'Which one says why the writer likes it?|Kites are fun as they swoop.|Kites are really, really fun.|I like all of the kites.',
      'Which one has a why in it?|I swim as it keeps me fit.|You should go for a swim.|Swimming is my top sport.',
      'Which one backs up what it says?|Owls are cool as they hoot.|Owls are really cool birds.|I think owls are so cool.',
    ], whys: [
      '“as they purr” tells why the writer likes cats.',
      '“as I can splash” tells why rain is loved.',
      '“as they swoop” tells why kites are fun.',
      '“as it keeps me fit” tells why the writer swims.',
      '“as they hoot” gives the reason owls are cool.',
    ] },
    { id: 'because-gap', ask: 'Which words give a reason?', tip: 'Read it all. Does the ending tell why?', lines: [
      '“I think we need more trees because __.”|they give us shade|I think so|trees',
      '“We should wear hats because __.”|the sun can burn us|we should|of hats',
      '“I like my bike because __.”|it takes me far|I do like it|my bike',
      '“Our class needs a pet because __.”|we can learn to care|we need a pet|a pet please',
      '“I think soup is great because __.”|it warms me up|it is great|I think soup',
    ], whys: [
      'Shade is a good reason to have more trees.',
      'Sunburn is why we should wear hats.',
      'Going far is why the bike is liked.',
      'Learning to care is why a pet would help.',
      'Warming you up is why soup is great.',
    ] },
    { id: 'best-fit', ask: 'Which reason fits?', tip: 'The reason must be about the same thing as the opinion.', lines: [
      'Dogs are great pets because __.|they like to play|my hat is blue|grass is green',
      'I like summer because __.|we can go swimming|I have two hands|chairs have legs',
      'Books are fun because __.|they tell stories|my door is shut|bread is soft',
      'We should drink water because __.|it keeps us well|the bus is long|my pen is red',
      'Gardens are good because __.|we can grow food|a cup can break|my socks match',
    ], whys: [
      'Liking to play is about dogs being good pets.',
      'Swimming is something that makes summer fun.',
      'Telling stories is about why books are fun.',
      'Keeping well is about why we drink water.',
      'Growing food is about why gardens are good.',
    ] },
    { id: 'find-opinion', ask: '', tip: 'An opinion is what someone thinks. Others might not agree.', lines: [
      'Which one is what someone thinks?|I think red is the best.|A fire truck can be red.|I have a red pencil.',
      'Which one is an opinion?|Peas taste yummy.|Peas grow in pods.|We had peas on Monday.',
      'Which one might a friend not agree with?|Winter is the nicest time.|Winter comes after autumn.|June is a winter month here.',
      'Which one tells how someone feels about it?|I love our school garden.|Our school has a garden.|The garden is by the hall.',
      'Which one is a thought, not a fact?|Cats are better than fish.|Cats have four legs.|A fish lives in water.',
    ], whys: [
      '“I think” shows it is the writer’s own view.',
      'Some people like peas and some do not.',
      '“nicest” is what someone thinks, so a friend may differ.',
      '“I love” tells how the writer feels.',
      '“better” is what someone thinks. You can’t prove it.',
    ] },
    { id: 'next-sentence', ask: 'Which sentence gives a reason?', tip: 'It should answer the question “Why?”', lines: [
      'I like the beach.|I can dig in the sand.|The beach is a place.|I went there on Sunday.',
      'We should pick up litter.|It can hurt birds.|Litter is a word.|I saw some litter.',
      'I think frogs are cool.|They can jump very far.|I think that too.|Frogs, frogs and frogs.',
      'My favourite fruit is a kiwifruit.|It is sweet and juicy.|I had one at lunch.|It is a kind of fruit.',
      'We need a longer lunch.|We could finish our games.|Lunch is what we eat.|Lunch starts at noon.',
    ], whys: [
      'Digging in sand is why the beach is liked.',
      'Hurting birds is why litter should be picked up.',
      'Jumping far is why frogs seem cool.',
      'Being sweet and juicy is why it is a favourite.',
      'Finishing games is why lunch should be longer.',
    ] },
    { id: 'goes-with', ask: 'What is this a reason for?', tip: 'Try each one with “because”. Which makes sense?', lines: [
      'They keep my hands warm.|I like my gloves.|I like my sandals.|I like ice blocks.',
      'It helps me see at night.|A torch is handy.|A spoon is handy.|A pillow is handy.',
      'It gives us eggs.|We love our hen.|We love our rock.|We love our ladder.',
      'It keeps the rain off me.|My coat is the best.|My swing is the best.|My drum is the best.',
      'They make honey.|Bees are helpful.|Snails are helpful.|Worms are helpful.',
    ], whys: [
      'Gloves go on hands and keep them warm.',
      'A torch gives light, so you can see at night.',
      'Hens lay eggs.',
      'A coat stops rain getting to you.',
      'Bees are the ones that make honey.',
    ] },
    { id: 'join-word', ask: 'Which word fits?', tip: 'The word needs to lead into the why.', lines: [
      'I like Fridays __ we have art.|because|but|or',
      'Cats are nice __ they are soft.|because|or|but',
      'We should walk to school __ it keeps us fit.|because|but|or',
      'I think stars are lovely __ they twinkle.|because|or|but',
      'Apples are a good snack __ they are crunchy.|because|but|or',
    ], whys: [
      'Having art is why Fridays are liked.',
      'Being soft is why cats are nice.',
      'Keeping fit is why we should walk.',
      'Twinkling is why stars seem lovely.',
      'Being crunchy is why apples are a good snack.',
    ] },
    { id: 'whole-piece', ask: '', tip: 'Look for what the writer thinks, followed by why.', lines: [
      'Which has an opinion and then a reason?|I like ducks. They are funny.|I see a duck. It is brown.|Ducks swim. Ducks quack.',
      'Which says what they think and why?|PE is the best. I love to run.|We have PE. It is on Monday.|PE is on. Get your shoes.',
      'Which one gives a view with a why?|Snow is fun. You can build.|Snow is white. Snow is cold.|It snowed. We went inside.',
      'Which one shows a like and a reason?|I like baking. It smells nice.|I baked a cake. It was round.|We bake. Then we eat.',
      'Which one states an idea and backs it up?|We need a tap. We get thirsty.|We have a tap. It is silver.|The tap drips. Plip, plop.',
    ], whys: [
      'Liking ducks is the view. “They are funny” is why.',
      '“PE is the best” is the view. Loving to run is why.',
      '“Snow is fun” is the view. Building is why.',
      '“I like baking” is the like. The nice smell is why.',
      '“We need a tap” is the idea. Being thirsty is why.',
    ] },
  ],
};
