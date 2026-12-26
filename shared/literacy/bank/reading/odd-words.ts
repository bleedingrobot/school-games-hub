import type { BankSkill } from '../bank';

/** RS.Y3.WRD.DEC.P4: Words that break the pattern */
export const ODD_WORDS: BankSkill = {
  id: 'odd-words',
  help: { title: 'Some words don’t follow the pattern', steps: ['Use the letters that do follow it.', 'Learn the part that is odd.', 'Check that the word makes sense.'] },
  types: [
    { id: 'ough', ask: '', quiet: true, tip: 'ough can make many different sounds.', lines: [
      'Which word rhymes with “stuff”?|enough|though|through',
      'Which word rhymes with “go”?|though|tough|cough',
      'Which word rhymes with “blue”?|through|rough|though',
      'Which word rhymes with “off”?|cough|dough|bough',
      'Which word rhymes with “cow”?|bough|rough|dough',
    ] },
    { id: 'rhyme', ask: '', quiet: true, tip: 'Say each word. Listen to the end.', lines: [
      'Which word rhymes with “bed”?|said|paid|maid',
      'Which word rhymes with “fun”?|done|bone|gone',
      'Which word rhymes with “fur”?|were|here|where',
      'Which word rhymes with “shoe”?|who|show|toe',
      'Which word rhymes with “bunny”?|money|phoney|pony',
    ] },
    { id: 'rhyme-more', ask: '', quiet: true, tip: 'Say each word. Listen to the end.', lines: [
      'Which word rhymes with “hum”?|come|home|dome',
      'Which word rhymes with “love”?|glove|stove|move',
      'Which word rhymes with “hair”?|there|were|fire',
      'Which word rhymes with “zoo”?|two|toe|low',
      'Which word rhymes with “skate”?|great|treat|seat',
    ] },
    { id: 'fits-common', ask: 'Which word fits?', quiet: true, tip: 'Read the odd part from memory.', lines: [
      'How __ people are coming?|many|money|mainly',
      'I went __ the lake is.|where|were|wear',
      'He __ that he was sorry.|said|sad|side',
      '__ is my best friend.|She|Shoe|Shy',
      '__ shoes are these?|Whose|House|Hose',
    ] },
    { id: 'fits-more', ask: 'Which word fits?', quiet: true, tip: 'Think of a word that makes sense, then check the letters.', lines: [
      'I ate one half and you ate the __ half.|other|order|otter',
      'We went out, even __ it was wet.|though|tough|thought',
      'You __ always wear a helmet.|should|shoulder|shed',
      'My __ is a nurse and my father cooks.|mother|moth|month',
      'Can you __ the question?|answer|anchor|answered',
    ] },
    { id: 'silent', ask: '', quiet: true, tip: 'Which letter is there, but makes no sound?', lines: [
      'Which letter is silent in “island”?|s|l|d',
      'Which letter is silent in “half”?|l|h|f',
      'Which letter is silent in “listen”?|t|l|n',
      'Which letter is silent in “answer”?|w|n|s',
      'Which letter is silent in “hour”?|h|o|u',
    ] },
    { id: 'odd-one', ask: 'Which word does not rhyme with the others?', quiet: true, tip: 'They look alike. Say each one.', lines: [
      'Say all three.|done|bone|phone',
      'Say them out loud.|move|love|glove',
      'Listen to the end of each word.|food|good|wood',
      'Listen, and don’t trust the look.|home|come|some',
      'Say each word slowly.|paid|said|bread',
    ] },
    { id: 'meaning', ask: '', quiet: true, tip: 'Read each word with care.', lines: [
      'Which word is land with water all around it?|island|inland|icing',
      'Which word is a number?|eight|weigh|height',
      'Which word is a person?|friend|fried|field',
      'Which word is a part of your body?|tongue|tone|tonne',
      'Which word is a colour?|purple|people|purpose',
    ] },
  ],
};
