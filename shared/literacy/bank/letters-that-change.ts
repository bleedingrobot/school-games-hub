import type { BankSkill } from './bank';

/** NZC English 2026 p. 80: Letters that change */
export const LETTERS_THAT_CHANGE: BankSkill = {
  id: 'letters-that-change',
  help: { title: 'A suffix can change a consonant', steps: ['Say the base word, then the longer word, and listen.', 'Common changes are d to s, t to ss, b to p and f to v.'] },
  types: [
    { id: 'gaps', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Say the longer word aloud and think what you have seen in print.', lines: [
      'Explain becomes expl__nation.|a|ai|ay',
      'Mischief becomes mischie__ous.|v|ff|f',
      'Decide becomes deci__ion.|s|d|sh',
      'Describe becomes descri__tion.|p|b|bb',
      'Permit becomes permi__ion.|ss|t|tt',
    ] },
    { id: 'd-to-s', ask: 'Which word has lost the d of the word in front?', tip: 'The d does not stay. Listen for the sound that takes its place.', lines: [
      'divide|division|divider|divided',
      'expand|expansion|expanding|expandable',
      'explode|explosion|exploding|exploded',
      'persuade|persuasion|persuading|persuaded',
      'extend|extension|extending|extended',
    ] },
    { id: 'in-sentence', ask: 'Which word fits?', tip: 'You need the naming word, and its spelling shifts from the base.', lines: [
      'Admit: __ to the show is free.|Admission|Admitting|Admitted',
      'Receive: Sign in at __ when you arrive.|reception|receiving|receiver',
      'Conclude: My speech had a strong __.|conclusion|concluding|concluded',
      'Introduce: Write a short __ for your report.|introduction|introducing|introducer',
      'Absorb: These paper towels have good __.|absorption|absorbing|absorbed',
    ] },
    { id: 'base', ask: 'Which base word does it come from?', tip: 'Undo the ending and the changed letter.', lines: [
      'decision|decide|deceive|decimal',
      'permission|permit|perform|persist',
      'description|describe|descend|deserve',
      'collision|collide|collect|college',
      'consumption|consume|consult|consent',
    ] },
    { id: 'f-and-v', ask: 'Which letter is missing?', sound: true, door: true, tip: 'Say the whole word and feel whether your voice buzzes.', lines: [
      'Two halves make a whole, but one is a hal__.|f|v|ph',
      'To believe in a friend is to have belie__ in them.|f|v|ff',
      'A soak in warm water may relie__e sore feet.|v|f|ff',
      'The thie__es ran when the alarm rang.|v|f|ff',
      'Can you pro__e that the Earth is round?|v|f|ph',
    ] },
    { id: 't-and-c', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The sound changes, so the spelling does too. Picture the word.', lines: [
      'A president holds the presiden__y.|c|t|ss',
      'Keep it private to protect your priva__y.|c|t|s',
      'A room with lots of space is spa__ious.|c|t|s',
      'We only saw a par__ial eclipse of the moon.|t|c|sh',
      'My office sent an offi__ial letter.|c|t|s',
    ] },
    { id: 'change-what', ask: 'What changes when the ending is added?', tip: 'Put the two words side by side and compare them letter by letter.', lines: [
      'decide, decision|d becomes s|d becomes t|d becomes c',
      'admit, admission|t becomes ss|t becomes c|t becomes d',
      'describe, description|b becomes p|b becomes d|b becomes v',
      'mischief, mischievous|f becomes v|f becomes p|f becomes ph',
      'private, privacy|t becomes c|t becomes s|t becomes d',
    ] },
    { id: 'odd-one', ask: 'Which word keeps the base word’s consonant?', tip: 'Compare each longer word with the word it grew from.', lines: [
      'One of these keeps its d.|kindness|decision|explosion',
      'One of these keeps its t.|sweetness|permission|admission',
      'One of these keeps its b.|absorbing|description|absorption',
      'One of these keeps its f.|chiefly|thieves|mischievous',
      'One of these keeps its d.|guidance|division|expansion',
    ] },
  ],
};
