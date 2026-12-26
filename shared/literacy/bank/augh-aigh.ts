import type { BankSkill, BankType } from './bank';

const LETTERS = { ask: 'Which letters are missing?', sound: true } satisfies Partial<BankType>;

export const AUGH_AIGH: BankSkill = {
  id: 'augh-aigh',
  help: { title: 'Spelling with “ough”, “eigh”, “aigh” and “augh”', steps: ['These letters go together in groups of four.', 'Say the word, then picture which group looks right.'] },
  types: [
    { id: 'augh-or', ...LETTERS, tip: 'The gap says or. It starts like the first sound in August, and has a silent “gh”.', lines: [
      'They have a son and a d__ter.|augh|ough|or',
      'Nana has one d__ter, and that is Mum.|augh|ough|or',
      'Rua c__t the ball with one hand.|augh|ough|or',
      'Koro t__t me how to fish.|augh|ough|or',
      'The n__ty puppy chewed my sock.|augh|ough|or',
    ], why: 'In this word the or sound is spelt “augh”, with a silent “gh”.', also: { title: 'Or try this', steps: ['Catch and teach change in the past.', 'Both then use the same four letters.'] } },
    { id: 'augh-f', ...LETTERS, tip: 'The gap sounds like the end of half, but has no “f” in it. Picture the word for a ha ha sound.', lines: [
      'The clown always makes us l__.|augh|ough|af',
      'We l__ed at the silly joke.|augh|ough|af',
      'The room was full of l__ter.|augh|ough|af',
      'Stop l__ing and listen!|augh|ough|af',
      'Koro and I like to play dr__ts.|augh|ough|af',
    ], why: 'In this word “augh” makes the sound with an f, even though no f is written.', also: { title: 'Or try this', steps: ['A draught is cold air sneaking into a room.', 'It has the same four letters and sound.'] } },
    { id: 'ough-f', ...LETTERS, tip: 'No f is written. Two groups of four can say f, and one is for ha ha words. Is this one of those?', lines: [
      'The sea was r__ and wavy today.|ough|uff|augh',
      'We have en__ chairs for everyone.|ough|uff|augh',
      'These boots are t__ and strong.|ough|uff|augh',
      'I had a c__ and a runny nose.|ough|off|augh',
      'It will take r__ly an hour.|ough|uff|augh',
    ], why: 'In this word “ough” makes a sound ending in f, though no f is written.', also: { title: 'Or try this', steps: ['A trough that pigs drink from ends the same way.', 'It has an f sound too.'] } },
    { id: 'eigh', ...LETTERS, tip: 'The gap sounds like the end of day. Think of the number after seven. How is it spelt?', lines: [
      'The box w__s ten kilograms.|eigh|aigh|ay',
      'A spider has __t legs.|eigh|aigh|ay',
      'We checked the w__t of the parcel.|eigh|aigh|ay',
      'Our n__bour grows lemons.|eigh|aigh|ay',
      'The horse began to n__ loudly.|eigh|aigh|ay',
      'The reindeer pulled the sl__.|eigh|aigh|ay',
    ], why: 'In this word the sound at the end of day is spelt “eigh”.', also: { title: 'Or try this', steps: ['Freight, eighteen and eighty share the same four letters.'] } },
    { id: 'aigh', ...LETTERS, tip: 'This word means not bent. “eight” has the same sound, but this word starts that sound differently.', lines: [
      'We drove str__t home.|aigh|eigh|ay',
      'Sit up str__t on the mat.|aigh|eigh|ay',
      'Can you str__ten the rug?|aigh|eigh|ay',
      'Draw a str__t line with your ruler.|aigh|eigh|ay',
      'My sister has long, str__t hair.|aigh|eigh|ay',
    ], why: 'It comes from the word for not bent, which spells that sound “aigh”.', also: { title: 'Or try this', steps: ['Picture a ruler line that does not bend.', 'Is its word spelt like “eight”, or another way?'] } },
    { id: 'ough-or', ...LETTERS, tip: 'The gap says or, then t. Think of ought, as in you ought to go.', lines: [
      'I b__t a ticket for the raffle.|ough|augh|or',
      'Hemi th__t it was Friday.|ough|augh|or',
      'We br__t togs to the beach.|ough|augh|or',
      'The two pups f__t over a stick.|ough|augh|or',
      'We s__t help from the librarian.|ough|augh|or',
    ], why: 'In this word the or sound before “t” is spelt “ough”.', also: { title: 'Or try this', steps: ['Nought, meaning zero, belongs to this family.'] } },
    { id: 'ough-other', ...LETTERS, tip: 'Which four letters can sound like the end of zoo, go or cow?', lines: [
      'We walked thr__ the gate.|ough|oo|ue',
      'The train went thr__ a long tunnel.|ough|oo|ue',
      'Roll the d__ out flat.|ough|ow|oa',
      'The farmer will pl__ the field.|ough|augh|oo',
      'It was cold, alth__ the sun was out.|ough|ow|oa',
    ], whys: [
      'In this word “ough” makes the oo sound.',
      '“through” means in one side and out the other. Here “ough” says oo.',
      'In this word “ough” makes the oh sound.',
      'In this word “ough” makes the ow sound.',
      'In this word “ough” makes the oh sound.',
    ], also: { title: 'Or try this', steps: ['Though, thorough and drought use the same four letters.', 'Each one sounds a bit different.'] } },
    { id: 'same-as', ask: '', tip: 'Say both words, then look for the matching group of letters.', lines: [
      'Which word spells its sound the same way as “caught”?|taught|bought|fort',
      'Which word spells its sound the same way as “laugh”?|draught|cough|half',
      'Which word spells its sound the same way as “eight”?|weigh|straight|play',
      'Which word spells its sound the same way as “thought”?|bought|taught|short',
      'Which word spells its sound the same way as “tough”?|rough|stuff|puff',
    ], whys: [
      'Both use “augh” for the sound in the middle.',
      'Both use “augh” to make an f sound.',
      'Both use “eigh” to make the sound at the end of day.',
      'Both use “ough” with a t after it.',
      'Both use “ough” to say “uff”, as in cuff.',
    ], also: { title: 'Or try this', steps: ['Nought and sought share one group of letters.', 'Freight and eighteen share another.'] } },
  ],
};
