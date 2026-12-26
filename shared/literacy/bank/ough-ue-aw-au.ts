import type { BankSkill, BankType } from './bank';

const LETTERS = { ask: 'Which letters are missing?', sound: true } satisfies Partial<BankType>;
const DOOR = { ask: 'Which letters are missing?', sound: true, door: true } satisfies Partial<BankType>;

export const OUGH_UE_AW_AU: BankSkill = {
  id: 'ough-ue-aw-au',
  help: { title: 'Spelling with ough, ue, aw and au', steps: ['Say the word and listen for the missing sound.', 'One sound can be spelled in more than one way, so picture the word.'] },
  types: [
    { id: 'though', ...LETTERS, tip: 'The gap says oh. Some words use four letters for that sound.', lines: [
      'We went out, alth__ it was wet.|ough|ow|oa',
      'Dad kneaded the pizza d__.|ough|ow|oa',
      'I am small, th__ I am strong.|ough|ow|oa',
      'She ran fast, even th__ she was tired.|ough|ow|oa',
      'I like beans. I don’t like peas, th__.|ough|ow|oa',
    ] },
    { id: 'ought', ...LETTERS, tip: 'The gap says or, with a t after it. Think of bought.', lines: [
      'Mum b__t me a new kite.|ough|aw|or',
      'I th__t of a good idea.|ough|aw|or',
      'Sione br__t a cake to share.|ough|aw|or',
      'You __t to wear a sun hat.|ough|aw|or',
      'Another word for zero is n__t.|ough|aw|or',
    ] },
    { id: 'aw-end', ...DOOR, tip: 'The sound is right at the end of a short word. Think of saw.', lines: [
      'The cat hurt its p__.|aw|au|ough',
      'The crab nipped me with its cl__.|aw|au|ough',
      'We sip our drinks through a str__.|aw|au|ough',
      'Can you dr__ a horse?|aw|au|ough',
      'The shark has a very big j__.|aw|au|ough',
      'Dad cut the log with a s__.|aw|au|ough',
    ] },
    { id: 'aw-inside', ...DOOR, tip: 'Look at the letter after the gap. It is l, k or n.', lines: [
      'A h__k flew over the paddock.|aw|au|ough',
      'The baby is learning to cr__l.|aw|au|ough',
      'I gave a big y__n at bedtime.|aw|au|ough',
      'We played tag on the l__n.|aw|au|ough',
      'Nana wrapped a warm sh__l around her.|aw|au|ough',
    ] },
    { id: 'au', ...LETTERS, tip: 'The gap says or, and it is not at the end of the word.', lines: [
      'We kick up the leaves in __tumn.|au|aw|or',
      '__gust is a cold month in New Zealand.|Au|Aw|Or',
      'I put tomato s__ce on my pie.|au|aw|or',
      'The astron__t floated in space.|au|aw|or',
      'The __thor signed her new book.|au|aw|or',
      'We watched the rocket l__nch.|au|aw|or',
    ] },
    { id: 'ue', ...LETTERS, tip: 'The sound comes at the end of the word. Think of blue.', lines: [
      'It is tr__ that whales are mammals.|ue|ew|oo',
      'The sky is a bright bl__ today.|ue|ew|oo',
      'Stick the star on with gl__.|ue|ew|oo',
      'We will resc__ the kitten from the roof.|ue|ew|oo',
      'There is a stat__ of a horse in the park.|ue|ew|oo',
      'The library book is d__ back on Monday.|ue|ew|oo',
    ] },
    { id: 'meaning', ...LETTERS, ask: 'Which letters finish the word?', tip: 'Work out the word from the clue, then picture its spelling.', lines: [
      'A dog’s foot is called a p__.|aw|au|ough',
      'A soft mix that bakes into bread is d__.|ough|aw|ue',
      'The season after summer is __tumn.|au|aw|or',
      'The colour of a clear sky is bl__.|ue|ew|oo',
      'A person who writes books is an __thor.|au|aw|or',
      'To move on your hands and knees is to cr__l.|aw|au|ough',
    ] },
    { id: 'same-as', ask: '', tip: 'Say each word, then look at the letters that make that sound.', lines: [
      'Which word spells the oh sound the same way as “though”?|dough|snow|boat',
      'Which word spells the oo sound the same way as “blue”?|glue|flew|moon',
      'Which word spells the or sound the same way as “autumn”?|sauce|claw|horse',
      'Which word spells the or sound the same way as “paw”?|yawn|door|sauce',
      'Which word spells the or sound the same way as “thought”?|bought|taught|short',
    ] },
  ],
};
