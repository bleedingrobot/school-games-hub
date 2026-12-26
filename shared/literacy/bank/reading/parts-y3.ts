import type { BankSkill } from '../bank';

/** RS.Y3.WRD.DEC.P2: in-, dis-, -less and -ful */
export const PARTS_Y3: BankSkill = {
  id: 'parts-y3',
  help: { title: 'Beginnings and endings carry meaning', steps: ['in- and dis- can mean not, or the opposite.', '-less means without.', '-ful means full of.'] },
  types: [
    { id: 'less', ask: '', tip: '-less means without.', lines: [
      'What does “fearless” mean?|without fear|full of fear|a little afraid',
      'What does “homeless” mean?|without a home|near a home|full of homes',
      'What does “spotless” mean?|without any spots|with big spots|with one spot',
      'What does “cloudless” mean?|without clouds|full of clouds|under a cloud',
      'What does “painless” mean?|without pain|full of pain|with some pain',
    ] },
    { id: 'ful', ask: '', tip: '-ful means full of, or having a lot of.', lines: [
      'What does “joyful” mean?|full of joy|without joy|not joy',
      'What does “colourful” mean?|with lots of colour|with no colour|with one colour',
      'What does “thankful” mean?|full of thanks|without thanks|not thanked',
      'What does “playful” mean?|likes to play|never plays|played again',
      'What does “powerful” mean?|having lots of power|having no power|losing power',
    ] },
    { id: 'in-not', ask: '', tip: 'in- can mean not.', lines: [
      'What does “incorrect” mean?|not correct|very correct|correct again',
      'What does “incomplete” mean?|not complete|complete again|very complete',
      'What does “invisible” mean?|not able to be seen|easy to see|seen again',
      'What does “inactive” mean?|not active|very active|active again',
      'What does “indirect” mean?|not direct|very direct|direct again',
    ] },
    { id: 'dis-not', ask: '', tip: 'dis- can mean not, or that something is undone.', lines: [
      'What does “disagree” mean?|not agree|agree again|agree a lot',
      'What does “disconnect” mean?|undo a connection|connect again|connect quickly',
      'What does “disobey” mean?|not obey|obey again|obey first',
      'What does “disappear” mean?|go out of sight|come into sight|look the same',
      'What does “dishonest” mean?|not honest|very honest|honest again',
    ] },
    { id: 'pick-less-ful', ask: 'Which word fits?', tip: 'Does the sentence need full of, or without?', lines: [
      'The baby bird was __ without its mother.|helpless|helpful|helping',
      'Thank you for being so __ with the dishes.|helpful|helpless|helped',
      'Be __ with that sharp knife.|careful|careless|caring',
      'He was __ and spilled paint everywhere.|careless|careful|cared',
      'The old phone was broken and __.|useless|useful|using',
    ] },
    { id: 'pick-in-dis', ask: 'Which word fits?', tip: 'Read the whole sentence. Which word makes sense in it?', lines: [
      'Seven is an __ answer to two plus two.|incorrect|correctly|incorrectly',
      'Shoes on the table? Mum will __ of that!|disapprove|approve|approval',
      'The magician made the coin __, and no one could see it.|disappear|appearing|appear',
      'The jigsaw is __ because a piece is lost.|incomplete|completely|complete',
      'They __ about which team is best, so they argue.|disagree|agree|agreement',
    ] },
    { id: 'base', ask: '', tip: 'Take off the beginning or the ending. What is left?', lines: [
      'What is the base word in “dislike”?|like|dis|lick',
      'What is the base word in “hopeful”?|hope|full|hop',
      'What is the base word in “harmless”?|harm|less|arm',
      'What is the base word in “incorrect”?|correct|collect|in',
      'What is the base word in “distrust”?|trust|rust|dis',
    ] },
    { id: 'opposites', ask: '', tip: 'Which word part turns it around?', lines: [
      'Which word is the opposite of “careful”?|careless|carefully|caring',
      'Which word is the opposite of “visible”?|invisible|vision|visibly',
      'Which word is the opposite of “connect”?|disconnect|connecting|reconnect',
      'Which word is the opposite of “obey”?|disobey|obeyed|obeying',
      'Which word is the opposite of “harmful”?|harmless|harming|harmed',
    ] },
  ],
};
