import type { BankSkill } from '../bank';

/** RS.Y3.WRD.DEC.P4: Words that break the pattern */
export const ODD_WORDS: BankSkill = {
  id: 'odd-words',
  help: { title: 'Some words don’t follow the pattern', steps: ['Use the letters that do follow it.', 'Learn the part that is odd.', 'Check that the word makes sense.'] },
  types: [
    { id: 'ough', ask: '', quiet: true, tip: 'Try “ough” like the end of stuff, off, go, zoo or cow.', lines: [
      'Which word rhymes with “stuff”?|enough|though|through',
      'Which word rhymes with “go”?|though|tough|cough',
      'Which word rhymes with “blue”?|through|rough|though',
      'Which word rhymes with “off”?|cough|dough|bough',
      'Which word rhymes with “cow”?|bough|rough|dough',
    ], whys: [
      'Enough ends with the same sounds as stuff.',
      'Though sounds like go. Tough and cough end with “f”.',
      'Through ends with the same sound as blue.',
      'Cough ends like off. Dough sounds like go.',
      'Bough sounds like cow. Rough ends like stuff.',
    ], also: { title: 'Words that belong together', steps: ['Tough and rough rhyme with puff.', 'Dough and although rhyme with slow.'] } },
    { id: 'rhyme', ask: '', quiet: true, tip: 'Say each word. Listen to the end.', lines: [
      'Which word rhymes with “bed”?|said|paid|maid',
      'Which word rhymes with “fun”?|done|bone|gone',
      'Which word rhymes with “fur”?|were|here|where',
      'Which word rhymes with “shoe”?|who|show|toe',
      'Which word rhymes with “bunny”?|money|phoney|pony',
    ], whys: [
      'Said sounds like it has the “e” in bed. Paid and maid don’t.',
      'Done ends like fun. Bone and gone have other sounds.',
      'Were ends like fur. Here and where have other sounds.',
      'Who ends with the same sound as shoe.',
      'Money ends like bunny, though it is spelled with “o”.',
    ], also: { title: 'Words that belong together', steps: ['One and none sound like sun.', 'Honey rhymes with funny.', 'Whose and whole start with an “h” sound.'] } },
    { id: 'rhyme-more', ask: '', quiet: true, tip: 'Say each word. Listen to the end.', lines: [
      'Which word rhymes with “hum”?|come|home|dome',
      'Which word rhymes with “love”?|glove|stove|move',
      'Which word rhymes with “hair”?|there|were|fire',
      'Which word rhymes with “zoo”?|two|toe|low',
      'Which word rhymes with “skate”?|great|treat|seat',
    ], whys: [
      'Come ends like hum. Home and dome have the sound in go.',
      'Glove ends like love. Stove and move have other sounds.',
      'There rhymes with hair. Were rhymes with fur.',
      'Two sounds like too, so it rhymes with zoo.',
      'Great rhymes with skate. Treat and seat have long “e”.',
    ], also: { title: 'Words that belong together', steps: ['Some and dove use “o” for the sound in cup.', 'Where and bear rhyme with air.', 'Break and steak use “ea” for long “a”.'] } },
    { id: 'fits-common', ask: 'Which word fits?', quiet: true, tip: 'Try each word in the sentence, then check its spelling.', lines: [
      'How __ people are coming?|many|money|mainly',
      'I went __ the lake is.|where|were|wear',
      'He __ that he was sorry.|said|sad|side',
      '__ is my best friend.|She|Shoe|Shy',
      '__ shoes are these?|Whose|House|Hose',
    ], whys: [
      'Many is about a number. Money is what you spend.',
      'Where is about a place. Were goes with we or they.',
      'Said comes from say. Sad is a feeling.',
      'She stands for a girl or woman. Shy means timid.',
      'Whose asks who owns something. A hose sprays water.',
    ], also: { title: 'Words that belong together', steps: ['In any, the “a” sounds like the “e” in egg.', 'Here and there are place words too.', 'He, me and we end with long “e”.'] } },
    { id: 'fits-more', ask: 'Which word fits?', quiet: true, tip: 'Think of a word that makes sense, then check the letters.', lines: [
      'I ate one half and you ate the __ half.|other|order|otter',
      'We went out, even __ it was wet.|though|tough|thought',
      'You __ always wear a helmet.|should|shoulder|shed',
      'My __ is a nurse and my father cooks.|mother|moth|month',
      'Can you __ the question?|answer|anchor|answered',
    ], whys: [
      'You ate one half, so the other half is what’s left.',
      'Though can join on to even. Tough means hard.',
      'Should tells you what is a good idea.',
      'A mother is a parent. A moth is an insect.',
      'To answer a question is to reply to it.',
    ], also: { title: 'Words that belong together', steps: ['Brother and another use “o” like cup.', 'Could and would end in “ould”.', 'Sword hides a quiet “w” too.'] } },
    { id: 'silent', ask: '', quiet: true, tip: 'Say the word slowly. Which letter gets no sound?', lines: [
      'Which letter is silent in “island”?|s|l|d',
      'Which letter is silent in “half”?|l|h|f',
      'Which letter is silent in “listen”?|t|l|n',
      'Which letter is silent in “answer”?|w|n|s',
      'Which letter is silent in “hour”?|h|o|u',
    ], whys: [
      'The start of island sounds like eye. The “s” is silent.',
      'Half ends with an “f” sound. You don’t hear the “l”.',
      'We hear “s” then “n” in listen. The “t” is silent.',
      'The “w” is there, but you don’t hear it.',
      'Hour sounds just like our, so the “h” is silent.',
    ], also: { title: 'Words with quiet letters', steps: ['Aisle, calm, castle, sword and honest each have a quiet letter.'] } },
    { id: 'odd-one', ask: 'Which word does not rhyme with the others?', quiet: true, tip: 'Say each one. The letters can trick you.', lines: [
      'Say all three.|done|bone|phone',
      'Say them out loud.|move|love|glove',
      'Listen to the end of each word.|food|good|wood',
      'Listen, and don’t trust the look.|home|come|some',
      'Say each word slowly.|paid|said|bread',
    ], whys: [
      'Bone and phone have the sound in go. Done rhymes with sun.',
      'Love and glove rhyme. Move has the sound in zoo.',
      'Good and wood rhyme. Food has the longer sound in moon.',
      'Come and some rhyme with hum. Home has the sound in go.',
      'Said and bread rhyme with bed. Paid rhymes with made.',
    ], also: { title: 'Words that belong together', steps: ['Gone, one and bone look alike but sound different.', 'Cough and dough look alike too.'] } },
    { id: 'meaning', ask: '', quiet: true, tip: 'Say each word and check every letter. Then think what it means.', lines: [
      'Which word is land with water all around it?|island|inland|icing',
      'Which word is a number?|eight|weigh|height',
      'Which word is a person?|friend|fried|field',
      'Which word is a part of your body?|tongue|tone|tonne',
      'Which word is a colour?|purple|people|purpose',
    ], whys: [
      'An island is land in water. Inland means away from the sea.',
      'Eight is a number. Weigh and height are about size.',
      'A friend is a person you like and play with.',
      'Your tongue is in your mouth. A tone is a sound.',
      'Purple is a colour made from red and blue.',
    ], clues: [
      'Boats take people to it. It has a silent “s”.',
      'A spider has this many legs.',
      'You like this person and have fun together.',
      'You use it to taste and to talk.',
      'Mix red and blue paint to get it.',
    ], also: { title: 'Words that belong together', steps: ['Isle and aisle hide a quiet “s” too.', 'Weigh and sleigh share “eigh”.', 'Young and touch have surprising letters too.'] } },
  ],
};
