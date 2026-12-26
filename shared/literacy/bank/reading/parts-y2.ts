import type { BankSkill } from '../bank';

/** RS.Y2.WRD.DEC.P2: re-, un-, -er, -est and -ly */
export const PARTS_Y2: BankSkill = {
  id: 'parts-y2',
  help: { title: 'Word parts change the meaning', steps: ['re- means again, and un- means not.', '-er can mean a person who does it, or more. -est means the most.', '-ly tells how something is done.'] },
  types: [
    { id: 're-means', ask: '', tip: 'Cover the re- and read the rest. Then add the word again.', lines: [
      'Which word means “play again”?|replay|player|playful',
      'Which word means “fill again”?|refill|filling|filled',
      'Which word means “read again”?|reread|reader|reading',
      'Which word means “build again”?|rebuild|builder|building',
      'Which word means “use again”?|reuse|useful|user',
    ] },
    { id: 'un-means', ask: '', tip: 'Cover the un- and read the rest. Then think not.', lines: [
      'Which word means “not happy”?|unhappy|happily|happier',
      'Which word means “not kind”?|unkind|kindest|kindly',
      'Which word means “not safe”?|unsafe|safely|safer',
      'Which word means “not well”?|unwell|wellness|well',
      'Which word means “not fair”?|unfair|fairly|fairest',
    ] },
    { id: 'er-person', ask: '', tip: 'The -er here means a person who does it.', lines: [
      'What does a baker do?|bakes|bikes|banks',
      'What does a farmer do?|farms|frames|forms',
      'Which word means “a person who teaches”?|teacher|teaching|teach',
      'Which word means “a person who sings”?|singer|singing|sings',
      'Which word means “a person who paints”?|painter|repaint|painted',
    ] },
    { id: 'er-more', ask: 'Which word fits?', tip: 'Two things are being compared. Which ending means more?', lines: [
      'My tower is __ than your tower.|taller|tallest|tall',
      'A car is __ than a bike.|faster|fastest|fast',
      'This bag is __ than that one.|heavier|heaviest|heavy',
      'Today is __ than yesterday.|colder|coldest|cold',
      'Dad is __ than my brother.|older|oldest|old',
    ] },
    { id: 'est-most', ask: 'Which word fits?', tip: 'More than two things are being compared. Which ending means the most?', lines: [
      'Mia is the __ runner in the whole class.|fastest|faster|fast',
      'That is the __ tree in the forest.|tallest|taller|tall',
      'This is the __ day of the year.|longest|longer|long',
      'Pip is the __ of all the puppies.|smallest|smaller|small',
      'I took the __ piece of them all.|biggest|bigger|big',
    ] },
    { id: 'ly-how', ask: 'Which word fits?', tip: 'The word tells how it is done. Which ending does that?', lines: [
      'She crept __ past the baby.|quietly|quietest|quieter',
      'He ran __ to the bus.|quickly|quickest|quicker',
      'Pat the cat __.|gently|gentlest|gentler',
      'We walked __ up the big hill.|slowly|slowest|slower',
      'Hold the glass __.|carefully|careful|care',
    ] },
    { id: 'base-word', ask: '', tip: 'Take off the beginning or the ending. What is left?', lines: [
      'What is the base word in “unlock”?|lock|unlock|un',
      'What is the base word in “slowly”?|slow|slowly|low',
      'What is the base word in “helper”?|help|helper|her',
      'What is the base word in “repaint”?|paint|repaint|pain',
      'What is the base word in “kindest”?|kind|kindest|kin',
    ] },
    { id: 'in-sentence', ask: '', tip: 'Find the word part first, then read the sentence again.', lines: [
      '“Nana will reheat the soup.” What will Nana do?|heat it again|make it cold|eat it all',
      '“Tom unpacked his bag.” What did Tom do?|took things out|put things in|lost his bag',
      '“The dancer bowed.” What does a dancer do?|dances|paints|sits',
      '“The loudest dog was Rex.” What do we know?|No dog was louder than Rex.|Rex was quiet.|All dogs were the same.',
      '“She smiled sadly.” How did she smile?|in a sad way|in a loud way|in a fast way',
    ] },
  ],
};
