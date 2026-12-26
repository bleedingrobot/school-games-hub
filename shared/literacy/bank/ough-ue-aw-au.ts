import type { BankSkill, BankType } from './bank';

const LETTERS = { ask: 'Which letters are missing?', sound: true } satisfies Partial<BankType>;
const DOOR = { ask: 'Which letters are missing?', sound: true, door: true } satisfies Partial<BankType>;

export const OUGH_UE_AW_AU: BankSkill = {
  id: 'ough-ue-aw-au',
  help: { title: 'Spelling with “ough”, “ue”, “aw” and “au”', steps: ['Say the word and listen for the missing sound.', 'One sound can be spelled in more than one way, so picture the word.'] },
  types: [
    { id: 'though', ...LETTERS, tip: 'The gap sounds like the end of go. Some words use four letters for that sound.', lines: [
      'We went out, alth__ it was wet.|ough|ow|oa',
      'Dad kneaded the pizza d__.|ough|ow|oa',
      'I am small, th__ I am strong.|ough|ow|oa',
      'She ran fast, even th__ she was tired.|ough|ow|oa',
      'I like beans. I don’t like peas, th__.|ough|ow|oa',
    ], why: 'This word uses “ough” to make the sound at the end of go.', also: { title: 'Or try this', steps: ['The letters “gh” are silent here, just as they are in high and sigh.'] } },
    { id: 'ought', ...LETTERS, tip: 'The gap sounds like the word or, with a “t” after it. Think how you spell fought.', lines: [
      'Mum b__t me a new kite.|ough|aw|or',
      'I th__t of a good idea.|ough|aw|or',
      'Sione br__t a cake to share.|ough|aw|or',
      'You __t to wear a sun hat.|ough|aw|or',
      'Another word for zero is n__t.|ough|aw|or',
    ], why: 'Before a “t”, this word spells the sound of or with “ough”, like fought.', also: { title: 'Or try this', steps: ['If you seek something, later you can say you sought it.', 'The word sought shares this spelling.'] } },
    { id: 'aw-end', ...DOOR, tip: 'The sound is right at the end of a short word. Think how you spell law.', lines: [
      'The cat hurt its p__.|aw|au|ough',
      'The crab nipped me with its cl__.|aw|au|ough',
      'We sip our drinks through a str__.|aw|au|ough',
      'Can you dr__ a horse?|aw|au|ough',
      'The shark has a very big j__.|aw|au|ough',
      'Dad cut the log with a s__.|aw|au|ough',
    ], why: 'At the end of a short word, the sound of or is often spelled “aw”.', also: { title: 'Or try this', steps: ['Words like law, raw and thaw end the same way.'] } },
    { id: 'aw-inside', ...DOOR, tip: 'The next letter is “l”, “k” or “n”. Think how you spell dawn.', lines: [
      'A h__k flew over the paddock.|aw|au|ough',
      'The baby is learning to cr__l.|aw|au|ough',
      'I gave a big y__n at bedtime.|aw|au|ough',
      'We played tag on the l__n.|aw|au|ough',
      'Nana wrapped a warm sh__l around her.|aw|au|ough',
    ], why: 'Before this last letter, the word spells the sound of or with “aw”, like dawn.', also: { title: 'Or try this', steps: ['Words like dawn, fawn and prawn share one spelling.'] } },
    { id: 'au', ...LETTERS, tip: 'The gap sounds like the word or. Think how you spell haunted.', lines: [
      'We kick up the leaves in __tumn.|au|aw|or',
      '__gust is a cold month in New Zealand.|Au|Aw|Or',
      'I put tomato s__ce on my pie.|au|aw|or',
      'The astron__t floated in space.|au|aw|or',
      'The __thor signed her new book.|au|aw|or',
      'We watched the rocket l__nch.|au|aw|or',
    ], why: 'This word spells the sound of or with “au”, like haunted.', also: { title: 'Or try this', steps: ['Words like haul, fault and pause share one spelling.'] } },
    { id: 'ue', ...LETTERS, tip: 'The sound comes at the end of the word. Think how you spell the end of clue.', lines: [
      'It is tr__ that whales are mammals.|ue|ew|oo',
      'The sky is a bright bl__ today.|ue|ew|oo',
      'Stick the star on with gl__.|ue|ew|oo',
      'We will resc__ the kitten from the roof.|ue|ew|oo',
      'There is a stat__ of a horse in the park.|ue|ew|oo',
      'The library book is d__ back on Monday.|ue|ew|oo',
    ], why: 'This word ends with “ue”, the same way clue does.', also: { title: 'Or try this', steps: ['Words like clue, value and argue end the same way.'] } },
    { id: 'meaning', ...LETTERS, ask: 'Which letters finish the word?', tip: 'Work out the word. Think of a word you know that rhymes with it or starts the same way.', lines: [
      'A dog’s foot is called a p__.|aw|au|ough',
      'A soft mix that bakes into bread is d__.|ough|aw|ue',
      'The season after summer is __tumn.|au|aw|or',
      'The colour of a clear sky is bl__.|ue|ew|oo',
      'A person who writes books is an __thor.|au|aw|or',
      'To move on your hands and knees is to cr__l.|aw|au|ough',
    ], whys: [
      'This word rhymes with saw and jaw, and ends the same way.',
      'The word for a soft bread mix ends with “ough”, like though.',
      'This season starts with “au”, just like August.',
      'This colour ends with “ue”, like glue.',
      'The word for a person who writes books starts with “au”, like August.',
      'This word has “aw” before the “l”, like shawl.',
    ], also: { title: 'Or try this', steps: ['Law and raw share one spelling. Haunt and pause share another.', 'Clue and value share one too.'] } },
    { id: 'same-as', ask: '', tip: 'Say each word, then look at the letters that make that sound.', lines: [
      'Which word spells the oh sound the same way as “though”?|dough|snow|boat',
      'Which word spells the oo sound the same way as “blue”?|glue|flew|moon',
      'Which word spells the or sound the same way as “autumn”?|sauce|claw|horse',
      'Which word spells the or sound the same way as “paw”?|yawn|door|sauce',
      'Which word spells the or sound the same way as “thought”?|bought|taught|short',
    ], whys: [
      'Dough and though both use “ough” for the sound at the end of go.',
      'Glue and blue both use “ue” for this sound.',
      'Sauce and autumn both use “au” for the sound of or.',
      'Yawn and paw both use “aw” for the sound of or.',
      'Bought and thought both use “ough” for the sound of or.',
    ], also: { title: 'Or try this', steps: ['Look at the word in the question and find the letters that make the sound.', 'Then hunt for those same letters in each choice.'] } },
  ],
};
