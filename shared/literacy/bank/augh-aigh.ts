import type { BankSkill, BankType } from './bank';

const LETTERS = { ask: 'Which letters are missing?', sound: true } satisfies Partial<BankType>;

export const AUGH_AIGH: BankSkill = {
  id: 'augh-aigh',
  help: { title: 'Spelling with ough, eigh, aigh and augh', steps: ['These letters go together in groups of four.', 'Say the word, then picture which group looks right.'] },
  types: [
    { id: 'augh-or', ...LETTERS, tip: 'The gap says or. Think of caught and taught.', lines: [
      'They have a son and a d__ter.|augh|ough|or',
      'Nana has one d__ter, and that is Mum.|augh|ough|or',
      'Rua c__t the ball with one hand.|augh|ough|or',
      'Koro t__t me how to fish.|augh|ough|or',
      'The n__ty puppy chewed my sock.|augh|ough|or',
    ] },
    { id: 'augh-f', ...LETTERS, tip: 'The gap says af or arf, but no f is written.', lines: [
      'The clown always makes us l__.|augh|ough|af',
      'We l__ed at the silly joke.|augh|ough|af',
      'The room was full of l__ter.|augh|ough|af',
      'Stop l__ing and listen!|augh|ough|af',
      'Koro and I like to play dr__ts.|augh|ough|af',
    ] },
    { id: 'ough-f', ...LETTERS, tip: 'The gap ends in an f sound, but no f is written.', lines: [
      'The sea was r__ and wavy today.|ough|uff|augh',
      'We have en__ chairs for everyone.|ough|uff|augh',
      'These boots are t__ and strong.|ough|uff|augh',
      'I had a c__ and a runny nose.|ough|off|augh',
      'It will take r__ly an hour.|ough|uff|augh',
    ] },
    { id: 'eigh', ...LETTERS, tip: 'The gap says ay. Think of the letters in eight.', lines: [
      'The box w__s ten kilograms.|eigh|aigh|ay',
      'A spider has __t legs.|eigh|aigh|ay',
      'We checked the w__t of the parcel.|eigh|aigh|ay',
      'Our n__bour grows lemons.|eigh|aigh|ay',
      'The horse began to n__ loudly.|eigh|aigh|ay',
      'The reindeer pulled the sl__.|eigh|aigh|ay',
    ] },
    { id: 'aigh', ...LETTERS, tip: 'These words come from the word for not bent.', lines: [
      'We drove str__t home.|aigh|eigh|ay',
      'Sit up str__t on the mat.|aigh|eigh|ay',
      'Can you str__ten the rug?|aigh|eigh|ay',
      'Draw a str__t line with your ruler.|aigh|eigh|ay',
      'My sister has long, str__t hair.|aigh|eigh|ay',
    ] },
    { id: 'ough-or', ...LETTERS, tip: 'The gap says or, with a t after it. Think of bought.', lines: [
      'I b__t a ticket for the raffle.|ough|augh|or',
      'Hemi th__t it was Friday.|ough|augh|or',
      'We br__t togs to the beach.|ough|augh|or',
      'The two pups f__t over a stick.|ough|augh|or',
      'We s__t help from the librarian.|ough|augh|or',
    ] },
    { id: 'ough-other', ...LETTERS, tip: 'These words use the same four letters but make different sounds.', lines: [
      'We walked thr__ the gate.|ough|oo|ue',
      'The train went thr__ a long tunnel.|ough|oo|ue',
      'Roll the d__ out flat.|ough|ow|oa',
      'The farmer will pl__ the field.|ough|augh|oo',
      'It was cold, alth__ the sun was out.|ough|ow|oa',
    ] },
    { id: 'same-as', ask: '', tip: 'Say both words, then look for the matching group of letters.', lines: [
      'Which word spells its sound the same way as “caught”?|taught|bought|fort',
      'Which word spells its sound the same way as “laugh”?|draught|cough|half',
      'Which word spells its sound the same way as “eight”?|weigh|straight|play',
      'Which word spells its sound the same way as “thought”?|bought|taught|short',
      'Which word spells its sound the same way as “tough”?|rough|stuff|puff',
    ] },
  ],
};
