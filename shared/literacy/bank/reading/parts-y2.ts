import type { BankSkill } from '../bank';

/** RS.Y2.WRD.DEC.P2: re-, un-, -er, -est and -ly */
export const PARTS_Y2: BankSkill = {
  id: 'parts-y2',
  help: { title: 'Word parts change the meaning', steps: ['“re” means again. “un” can mean not.', '“er” can mean a person, or more. “est” means most.', '“ly” tells how something is done.'] },
  types: [
    { id: 're-means', ask: '', tip: 'Cover the “re” and read the rest. Then say “again” after.', lines: [
      'Which word means “play again”?|replay|player|playful',
      'Which word means “fill again”?|refill|filling|filled',
      'Which word means “read again”?|reread|reader|reading',
      'Which word means “build again”?|rebuild|builder|building',
      'Which word means “use again”?|reuse|useful|user',
    ], whys: [
      '“re” means again, so it is play, one more time.',
      '“re” means again, so it is fill, one more time.',
      '“re” means again, so it is read, one more time.',
      '“re” means again, so it is build, one more time.',
      '“re” means again, so it is use, one more time.',
    ] },
    { id: 'un-means', ask: '', tip: 'Cover the “un” and read the rest. Then put “not” first.', lines: [
      'Which word means “not happy”?|unhappy|happily|happier',
      'Which word means “not kind”?|unkind|kindest|kindly',
      'Which word means “not safe”?|unsafe|safely|safer',
      'Which word means “not well”?|unwell|wellness|well',
      'Which word means “not fair”?|unfair|fairly|fairest',
    ], whys: [
      '“un” means not, and it goes in front of happy.',
      '“un” means not, and it goes in front of kind.',
      '“un” means not, and it goes in front of safe.',
      '“un” means not, and it goes in front of well.',
      '“un” means not, and it goes in front of fair.',
    ] },
    { id: 'er-person', ask: '', tip: 'The “er” here means a person who does it.', lines: [
      'What does a baker do?|bakes|bikes|banks',
      'What does a farmer do?|farms|frames|forms',
      'Which word means “a person who teaches”?|teacher|teaching|teach',
      'Which word means “a person who sings”?|singer|singing|sings',
      'Which word means “a person who paints”?|painter|repaint|painted',
    ], whys: [
      'A baker is a person who bakes bread and cakes.',
      'A farmer is a person who works on a farm.',
      'The word is teach with “er” for the person.',
      'The word is sing with “er” for the person.',
      'The word is paint with “er” for the person.',
    ] },
    { id: 'er-more', ask: 'Which word fits?', tip: 'Two things are being compared. Which ending means more?', lines: [
      'My tower is __ than your tower.|taller|tallest|tall',
      'A car is __ than a bike.|faster|fastest|fast',
      'This bag is __ than that one.|heavier|heaviest|heavy',
      'Today is __ than yesterday.|colder|coldest|cold',
      'Dad is __ than my brother.|older|oldest|old',
    ], whys: [
      'Two towers are compared, so tall gets “er”.',
      'A car and bike are compared, so fast gets “er”.',
      'Two bags are compared. The “y” in heavy changes to “i”.',
      'Today and yesterday are compared, so cold gets “er”.',
      'Dad and my brother are compared, so old gets “er”.',
    ] },
    { id: 'est-most', ask: 'Which word fits?', tip: 'More than two things are being compared. Which ending means the most?', lines: [
      'Mia is the __ runner in the whole class.|fastest|faster|fast',
      'That is the __ tree in the forest.|tallest|taller|tall',
      'This is the __ day of the year.|longest|longer|long',
      'Pip is the __ of all the puppies.|smallest|smaller|small',
      'I took the __ piece of them all.|biggest|bigger|big',
    ], whys: [
      'Mia beats everyone in the class, so fast gets “est”.',
      'It is compared with every tree, so tall gets “est”.',
      'It is compared with all days. Long gets “est”.',
      'Pip is compared with all puppies. Small gets “est”.',
      'It is compared with all pieces. Big gets “est”.',
    ] },
    { id: 'ly-how', ask: 'Which word fits?', tip: 'The word tells how it is done. Which ending does that?', lines: [
      'She crept __ past the baby.|quietly|quietest|quieter',
      'He ran __ to the bus.|quickly|quickest|quicker',
      'Pat the cat __.|gently|gentlest|gentler',
      'We walked __ up the big hill.|slowly|slowest|slower',
      'Hold the glass __.|carefully|careful|care',
    ], whys: [
      'It tells how she crept, so quiet gets “ly”.',
      'It tells how he ran, so quick gets “ly”.',
      'It tells how to pat. Gentle changes to end in “ly”.',
      'It tells how we walked, so slow gets “ly”.',
      'It tells how to hold it, so careful gets “ly”.',
    ] },
    { id: 'base-word', ask: '', tip: 'Take off the beginning or the ending. What is left?', lines: [
      'What is the base word in “unlock”?|lock|unlock|un',
      'What is the base word in “slowly”?|slow|slowly|low',
      'What is the base word in “helper”?|help|helper|her',
      'What is the base word in “repaint”?|paint|repaint|pain',
      'What is the base word in “kindest”?|kind|kindest|kin',
    ], whys: [
      'Take “un” off the front. A whole word is left.',
      'Take “ly” off the end. A whole word is left.',
      'Take “er” off the end. A whole word is left.',
      'Take “re” off the front. A whole word is left.',
      'Take “est” off the end. A whole word is left.',
    ] },
    { id: 'in-sentence', ask: '', tip: 'Find the word part and think what it adds. “un” can undo.', lines: [
      '“Nana will reheat the soup.” What will Nana do?|heat it again|make it cold|eat it all',
      '“Tom unpacked his bag.” What did Tom do?|took things out|put things in|lost his bag',
      '“The dancer bowed.” What does a dancer do?|dances|paints|sits',
      '“The loudest dog was Rex.” What do we know?|No dog was louder than Rex.|Rex was quiet.|All dogs were the same.',
      '“She smiled sadly.” How did she smile?|in a sad way|in a loud way|in a fast way',
    ], whys: [
      '“re” means again, so Nana will warm it once more.',
      '“un” can undo. Tom undid his packing.',
      'A dancer is a person who dances. “er” means the person.',
      '“est” means the most, so Rex was louder than all.',
      '“ly” tells how. She smiled and felt sad too.',
    ], clues: [
      'If you retell a story, you tell it once more.',
      'When you untie a shoe, you undo the knot.',
      'A runner runs. A swimmer swims.',
      'The tallest child is taller than all the others.',
      'If you walk slowly, you walk in a slow way.',
    ] },
  ],
};
