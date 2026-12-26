import type { BankSkill, BankType } from './bank';

const LETTERS = { ask: 'Which letters are missing?', sound: true } satisfies Partial<BankType>;
const DOOR = { ask: 'Which letters are missing?', sound: true, door: true } satisfies Partial<BankType>;

export const SILENT_LETTERS: BankSkill = {
  id: 'silent-letters',
  help: { title: 'Some letters are written but not said', steps: ['kn says n, and wr says r.', 'mb says m, and sc can say s.'] },
  types: [
    { id: 'kn', ...LETTERS, tip: 'The word starts with an n sound. Is there a silent letter in front?', lines: [
      'I scraped my __ee on the path.|kn|n|gn',
      'Give a loud __ock on the door.|kn|n|gn',
      'Can you tie a __ot in the rope?|kn|n|gn',
      'Turn the door __ob to get in.|kn|n|gn',
      'I __ew the answer to the question.|kn|n|gn',
      'Tama was a brave __ight in our play.|kn|n|gn',
    ] },
    { id: 'kn-more', ...LETTERS, tip: 'Think about things hands and knees can do.', lines: [
      'Nana likes to __it warm hats.|kn|n|gn',
      'Please __eel down on the mat.|kn|n|gn',
      'We __ead the dough to make bread.|kn|n|gn',
      'I bumped a __uckle on my hand.|kn|n|gn',
      'Dad spread jam with a butter __ife.|kn|n|gn',
    ] },
    { id: 'wr', ...LETTERS, tip: 'The word starts with an r sound. Is there a silent letter in front?', lines: [
      'I hurt my __ist at netball.|wr|r|kn',
      'Please __ite your name at the top.|wr|r|kn',
      'Help me __ap the present in paper.|wr|r|kn',
      'Worms wiggle and __iggle.|wr|r|kn',
      'A tiny __en hopped along the fence.|wr|r|kn',
      'Iron the shirt to remove each __inkle.|wr|r|kn',
    ] },
    { id: 'mb', ...DOOR, tip: 'The word ends with an m sound. Is another letter hiding after the m?', lines: [
      'Can you cli__ that tree?|mb|m|mm',
      'Mia gave me a big thu__s up.|mb|m|mm',
      'Tidy your hair with a co__.|mb|m|mm',
      'There is a cru__ on your chin.|mb|m|mm',
      'My toes were nu__ with cold.|mb|m|mm',
    ] },
    { id: 'mb-longer', ...LETTERS, tip: 'Find the short word inside, like climb or thumb.', lines: [
      'We cli__ed to the top of the hill.|mb|m|mm',
      'The plu__er fixed our tap.|mb|m|mm',
      'The rock cli__er wore a helmet.|mb|m|mm',
      'Babies often suck their thu__s.|mb|m|mm',
      'The sparrows ate our cru__s.|mb|m|mm',
    ] },
    { id: 'sc', ...LETTERS, tip: 'The gap makes an s sound, but it may take two letters.', lines: [
      'Cut the paper with __issors.|sc|s|c',
      'We made slime in __ience today.|sc|s|c',
      'The roses have a lovely __ent.|sc|s|c',
      'Our class acted out a __ene.|sc|s|c',
      'Swimming makes your mu__les strong.|sc|s|c',
      'We stopped to look at the __enery.|sc|s|c',
    ] },
    { id: 'which', ask: '', tip: 'Say the word slowly. Which letter can you not hear?', lines: [
      'Which letter is silent in “knee”?|k|n',
      'Which letter is silent in “lamb”?|b|l|a',
      'Which letter is silent in “write”?|w|r|t',
      'Which letter is silent in “wrist”?|w|r|s',
      'Which letter is silent in “scissors”?|c|i|o',
      'Which letter is silent in “thumb”?|b|m|u',
    ] },
    { id: 'meaning', ...LETTERS, ask: 'Which letters finish the word?', tip: 'Work out the word from the clue, then think how it looks.', lines: [
      'The joint in the middle of your leg is a __ee.|kn|n|gn',
      'The joint between hand and arm is a __ist.|wr|r|kn',
      'A baby sheep is called a la__.|mb|m|mm',
      'To put words on paper is to __ite.|wr|r|kn',
      'To go up a ladder is to cli__ it.|mb|m|mm',
      'A sweet smell from a flower is a __ent.|sc|s|c',
    ] },
  ],
};
