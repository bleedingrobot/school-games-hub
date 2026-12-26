import type { BankSkill } from './bank';

/** NZC English 2026 p. 56: Words that describe */
export const DESCRIBING_WORDS: BankSkill = {
  id: 'describing-words',
  help: { title: 'Describing words give details', steps: ['Some tell what a thing looks, feels or sounds like.', 'Some tell how something is done, like quickly or softly.', 'Ask: what is it like? How did it happen?'] },
  types: [
    { id: 'looks', ask: '', tip: 'Find the word that says what the thing is like.', lines: [
      '“The spotty dog ran.” Which word tells you how the dog looks?|spotty|ran|dog',
      '“A tall tree grew.” Which word tells you how the tree looks?|tall|grew|tree',
      '“I saw a red kite.” Which word tells you how the kite looks?|red|saw|kite',
      '“The tall boy sat.” Which word tells you how the boy looks?|tall|sat|boy',
      '“She has long hair.” Which word tells you how the hair looks?|long|has|hair',
    ], whys: [
      '“spotty” says what the dog’s coat looks like.',
      '“tall” says how high the tree is.',
      '“red” says the colour of the kite.',
      '“tall” tells us about the boy’s height.',
      '“long” says what the hair is like.',
    ] },
    { id: 'how-done', ask: '', tip: 'Find the word that tells the way it was done.', lines: [
      '“Mia ran quickly home.” Which word tells you how she ran?|quickly|home|Mia',
      '“The baby slept soundly.” Which word tells how the baby slept?|soundly|baby|slept',
      '“Leo gently held the chick.” Which word tells how Leo held it?|gently|held|chick',
      '“The band played loudly.” Which word tells how they played?|loudly|band|played',
      '“Nana slowly opened the box.” Which word tells how she did it?|slowly|opened|box',
    ], whys: [
      '“quickly” says how fast Mia ran.',
      '“soundly” says the sleep was deep.',
      '“gently” says how softly Leo held it.',
      '“loudly” says how noisy the playing was.',
      '“slowly” says how fast Nana opened it.',
    ] },
    { id: 'fits-thing', ask: 'Which word fits best?', tip: 'Think about what the thing is really like.', lines: [
      'The ice felt __ in my hand.|cold|hot|loud',
      'The pillow is soft and __.|fluffy|prickly|crunchy',
      'A lemon tastes very __.|sour|salty|sweet',
      'The new chips were __ to bite.|crunchy|runny|silky',
      'The old socks smelled __.|stinky|shiny|noisy',
    ], whys: [
      'Ice is frozen water, so it feels cold.',
      'A soft pillow is light and puffy, not spiky.',
      'Lemons have a sharp taste that is not sweet.',
      'Fresh chips snap and crackle when you bite.',
      'Old socks often have a bad smell.',
    ] },
    { id: 'fits-action', ask: 'Which word fits best?', tip: 'Picture the action. How would it be done?', lines: [
      'The snail moved __ along the path.|slowly|quickly|loudly',
      'Shh! Talk __ in the library.|quietly|loudly|angrily',
      'The hungry dog ate its food __.|quickly|sleepily|sadly',
      'Hold the egg __ so it does not crack.|carefully|roughly|wildly',
      'We all laughed __ at the funny joke.|loudly|silently|sadly',
    ], whys: [
      'Snails take a long time to get anywhere.',
      'A library is a place for soft voices.',
      'A hungry dog gobbles food fast.',
      'Care stops the egg from breaking.',
      'A funny joke makes people laugh out loud.',
    ] },
    { id: 'sense', ask: '', tip: 'Say “It is” with each word. What does it tell you?', lines: [
      'Which word tells how something sounds?|noisy|yellow|round',
      'Which word tells how something feels?|rough|green|loud',
      'Which word tells what colour something is?|purple|narrow|sticky',
      'Which word tells the shape of something?|square|salty|quiet',
      'Which word tells the size of something?|tiny|wet|pink',
    ], whys: [
      'You hear if something is noisy.',
      'You feel rough things with your hands.',
      'Purple is a colour.',
      'A square is a shape with four equal sides.',
      'Tiny means very little in size.',
    ] },
    { id: 'clearest', ask: '', tip: 'Which one helps you make the best picture in your head?', lines: [
      'Which one tells the most about a cat?|A fat, black cat.|A cat was there.|That is a cat.',
      'Which one tells the most about a shell?|A tiny pink shell.|I have a shell.|It is one shell.',
      'Which one tells the most about how Ben walked?|Ben crept on tiptoes.|Ben went to the door.|Ben was walking.',
      'Which one tells the most about the day?|It was a hot, windy day.|It was a day last week.|That day was a Monday.',
      'Which one tells the most about a bike?|My shiny blue bike.|The bike I have.|That bike is mine.',
    ], whys: [
      '“fat” and “black” tell what the cat looks like.',
      '“tiny” and “pink” tell its size and colour.',
      '“crept on tiptoes” shows just how Ben moved.',
      '“hot” and “windy” tell what the day felt like.',
      '“shiny” and “blue” tell how the bike looks.',
    ] },
    { id: 'stronger', ask: 'Which word means this?', tip: 'Read the words at the top. Which one word means that?', lines: [
      'very big|huge|tiny|flat',
      'very small|tiny|tall|wide',
      'very cold|freezing|steaming|sunny',
      'very tired|worn out|hungry|happy',
      'very wet|soaking|dusty|dry',
    ], whys: [
      'Something huge is much bigger than big.',
      'Something tiny is much smaller than small.',
      'Freezing is so cold that water could turn to ice.',
      'Worn out means you have no energy left.',
      'Soaking means wet right through.',
    ], clues: [
      'Think of the word you’d use for a whale.',
      'Think of an ant, or a grain of rice.',
      'Think of fingers going numb in snow and ice.',
      'Think how you feel after running all day long.',
      'Think of clothes dripping after you fall in a pool.',
    ] },
    { id: 'clue', ask: 'What is it?', tip: 'Think about every describing word in the clue.', lines: [
      'It is long, thin and wriggly.|a worm|a ball|a brick',
      'It is round, red and crunchy.|an apple|a carrot|a lemon',
      'It is soft, warm and woolly.|a jersey|a spoon|a stone',
      'It is cold, white and fluffy.|snow|milk|sand',
      'It is hard, grey and heavy.|a rock|a cloud|a leaf',
    ], whys: [
      'A worm is long and thin, and it wriggles.',
      'An apple is round, red and crunches when bitten.',
      'A jersey is soft and warm, often made of wool.',
      'Snow is cold, white and fluffy.',
      'A rock is hard and heavy, and often grey.',
    ] },
  ],
};
