import type { BankSkill } from '../bank';

/** RS.Y1.CMP.STR.P1: Remembering the details */
export const STORY_DETAILS_Y1: BankSkill = {
  id: 'story-details-y1',
  help: { title: 'Hold on to the details', steps: ['Make a picture in your head.', 'Who, where and when?', 'What happened first, next and last?'] },
  texts: {
    market: 'On Saturday, Aunty Sefa sold pies at the market. Leilani put them in bags. The pies were all gone by lunch, so they went home early.',
    eel: 'After dinner, Hemi and Koro walked to the creek. Hemi held the torch. First they saw a frog. Then a long eel swam by. Last, they saw a duck.',
    seeds: 'Amy filled a pot with dirt. Next, she pushed in two seeds. Then she gave them some water. Last, she put the pot by the window.',
    play: 'The school play was in the hall. Josh was a purple dragon. He forgot his words, so he roared. Then everyone clapped.',
    ferry: 'Nan and Theo went on the ferry. It was windy, so they sat inside. Theo counted nine boats. When they got off, Uncle Rob gave them a hug.',
    sparrow: 'At lunchtime, a sparrow flew into the library. Miss Kaur opened all the windows. The sparrow flew round and round. Then out it went.',
    soup: 'Dad and Noah made soup. First, they cut up the carrots. Next, they put in the corn. Last of all, Noah stirred in some milk.',
    shoes: 'On Monday, Lucy wore one red shoe and one blue shoe. She had got dressed in the dark! Her friends liked it, so on Tuesday they did it too.',
    rubbish: 'Early in the morning, Pita and his sister went to the beach. They picked up six bags of rubbish. Then they sat on the sand and had toast.',
    biscuit: 'Biscuit the dog hid under the bed. The vacuum was too loud. First, Mum turned it off. Then she shook his food bowl. Out he came!',
  },
  readTexts: true,
  types: [
    { id: 'who', ask: '', tip: 'Listen for the name that goes with what was done.', lines: [
      'market: Who put the pies in bags?|Leilani|Aunty Sefa|Hemi',
      'eel: Who held the torch?|Hemi|Koro|Aunty',
      'ferry: Who gave them a hug?|Uncle Rob|Nan|Theo',
      'sparrow: Who opened the windows?|Miss Kaur|Mr Kaur|the children',
      'soup: Who made soup with Noah?|Dad|Mum|Nan',
    ] },
    { id: 'where', ask: '', tip: 'Listen for the place.', lines: [
      'market: Where did Aunty Sefa sell the pies?|at the market|at school|at the beach',
      'play: Where was the school play?|in the hall|in the library|on the field',
      'sparrow: Where did the sparrow fly in?|the library|the hall|the shop',
      'rubbish: Where did Pita and his sister go?|to the beach|to the park|to the creek',
      'biscuit: Where did Biscuit hide?|under the bed|under the table|in the bath',
    ] },
    { id: 'when', ask: '', tip: 'Listen for the day or the time of day.', lines: [
      'market: When did Aunty Sefa sell pies?|on Saturday|on Sunday|on Monday',
      'eel: When did they walk to the creek?|after dinner|after lunch|before breakfast',
      'sparrow: When did the sparrow fly in?|at lunchtime|at bedtime|before school',
      'shoes: When did Lucy wear two colours?|on Monday|on Friday|on Sunday',
      'rubbish: When did they pick up rubbish?|in the morning|at night|after dinner',
    ] },
    { id: 'first', ask: '', tip: 'What came before all the other things?', lines: [
      'eel: What did they see first?|a frog|an eel|a duck',
      'seeds: What did Amy do first?|filled a pot|got some water|pushed in seeds',
      'soup: What did they cut up?|carrots|corn|apples',
      'rubbish: What did they do first at the beach?|got the rubbish|had toast|sat on the sand',
      'biscuit: What did Mum do first?|stopped the vacuum|shook his bowl|made the bed',
    ] },
    { id: 'next', ask: '', tip: 'Find that part of the story, then think what came after it.', lines: [
      'seeds: What did Amy do after she put in the seeds?|gave them water|filled the pot|went outside',
      'sparrow: What did the sparrow do after it flew round?|flew out|sat on a book|ate some crumbs',
      'soup: What went in after the carrots?|corn|milk|rice',
      'shoes: What did Lucy’s friends do on Tuesday?|wore odd shoes|hid her shoes|got dressed late',
      'biscuit: What did Mum do after the vacuum stopped?|shook his bowl|went to bed|gave him a bath',
    ] },
    { id: 'how-many-what-colour', ask: '', tip: 'Listen for numbers and colours.', lines: [
      'seeds: How many seeds did Amy put in?|two|three|six',
      'play: What colour was the dragon?|purple|green|red',
      'ferry: How many boats did Theo count?|nine|five|two',
      'shoes: What colours were Lucy’s shoes?|red and blue|red and green|blue and yellow',
      'rubbish: How many bags did they fill?|six|two|nine',
    ] },
    { id: 'why', ask: '', tip: 'Listen for the part that tells the reason.', lines: [
      'market: Why did they go home early?|The pies were gone.|It was raining.|Leilani was sick.',
      'play: Why did Josh roar?|He forgot his words.|He was cross.|He saw a dragon.',
      'ferry: Why did they sit inside?|It was windy.|It was dark.|Nan was sleepy.',
      'shoes: Why did Lucy’s shoes not match?|It was dark.|She lost a shoe.|It was a game.',
      'biscuit: Why did Biscuit hide?|It was too loud.|He was sleepy.|He was naughty.',
    ] },
    { id: 'last', ask: '', tip: 'Think about how the story ends.', lines: [
      'eel: What did they see last?|a duck|an eel|a frog',
      'seeds: Where did Amy put the pot last?|by the window|in the garden|on her bed',
      'play: What did everyone do at the end?|clapped|roared|went to sleep',
      'ferry: What happened after the ferry ride?|They got a hug.|They saw a shark.|They had a swim.',
      'soup: What went into the soup last?|milk|corn|carrots',
    ] },
  ],
};
