import type { BankSkill } from './bank';

/** NZC English 2026 p. 80: Letters that change */
export const LETTERS_THAT_CHANGE: BankSkill = {
  id: 'letters-that-change',
  help: { title: 'A suffix can change a consonant', steps: ['Say the base word, then the longer word, and listen.', 'Common changes are “d” to “s”, “t” to “ss”, “b” to “p” and “f” to “v”.'] },
  types: [
    { id: 'gaps', ask: 'Which letters are missing?', sound: true, door: true, tip: 'A letter from the base word may change or drop. Think of words with the same ending.', lines: [
      'Explain becomes expl__nation.|a|ai|ay',
      'Mischief becomes mischie__ous.|v|ff|f',
      'Decide becomes deci__ion.|s|d|sh',
      'Describe becomes descri__tion.|p|b|bb',
      'Permit becomes permi__ion.|ss|t|tt',
    ], whys: [
      'Explain drops its “i” when it becomes explanation.',
      'In mischievous, the “f” of mischief turns into “v”.',
      'Decide changes its “d” to “s” in decision.',
      'Describe changes its “b” to “p” in description.',
      'Permit changes its “t” to “ss” in permission.',
    ], also: { title: 'Or try this', steps: ['Exclaim becomes exclamation, collide becomes collision and admit becomes admission.'] } },
    { id: 'd-to-s', ask: 'Which word has lost the d of the word in front?', tip: 'The d does not stay. Listen for the sound that takes its place.', lines: [
      'divide|division|divider|divided',
      'expand|expansion|expanding|expandable',
      'explode|explosion|exploding|exploded',
      'persuade|persuasion|persuading|persuaded',
      'extend|extension|extending|extended',
    ], whys: [
      'Divide drops its “d” and takes “s” in division.',
      'The “d” in expand turns into “s” in expansion.',
      'The “d” in explode turns into “s” in explosion.',
      'The “d” in persuade turns into “s” in persuasion.',
      'The “d” in extend turns into “s” in extension.',
    ] },
    { id: 'in-sentence', ask: 'Which word fits?', tip: 'You need the naming word, and its spelling shifts from the base.', lines: [
      'Admit: __ to the show is free.|Admission|Admitting|Admitted',
      'Receive: Sign in at __ when you arrive.|reception|receiving|receiver',
      'Conclude: My speech had a strong __.|conclusion|concluding|concluded',
      'Introduce: Write a short __ for your report.|introduction|introducing|introducer',
      'Absorb: These paper towels have good __.|absorption|absorbing|absorbed',
    ], whys: [
      'Admission names getting in. The “t” of admit became “ss”.',
      'Reception is the desk or place where visitors sign in.',
      '“a strong” needs a naming word, and a conclusion is an ending.',
      '“your” needs a naming word, and an introduction opens a report.',
      '“good” needs a naming word, and absorption is soaking up.',
    ] },
    { id: 'base', ask: 'Which base word does it come from?', tip: 'Undo the ending and the changed letter.', lines: [
      'decision|decide|deceive|decimal',
      'permission|permit|perform|persist',
      'description|describe|descend|deserve',
      'collision|collide|collect|college',
      'consumption|consume|consult|consent',
    ], whys: [
      'A decision is what you make when you decide.',
      'Permission is what people give when they permit something.',
      'A description is what you give when you describe.',
      'A collision happens when two things collide.',
      'Consumption is eating or using, which is to consume.',
    ] },
    { id: 'f-and-v', ask: 'Which letter is missing?', sound: true, door: true, tip: 'Say the whole word and feel whether your voice buzzes.', lines: [
      'Two halves make a whole, but one is a hal__.|f|v|ph',
      'To believe in a friend is to have belie__ in them.|f|v|ff',
      'A soak in warm water may relie__e sore feet.|v|f|ff',
      'The thie__es ran when the alarm rang.|v|f|ff',
      'Can you pro__e that the Earth is round?|v|f|ph',
    ], whys: [
      'Half ends in a sound with no buzz, so it has an “f”.',
      'Belief is the naming word, with an “f” sound. Believe has a “v”.',
      'The voice buzzes in relieve, so it has a “v”. The naming word is relief.',
      'One thief but many thieves, as the “f” turns into a buzzing “v”.',
      'The voice buzzes in prove, so it has a “v”. The naming word is proof.',
    ], also: { title: 'Or try this', steps: ['Grief goes with grieve, and leaf goes with leaves.'] } },
    { id: 't-and-c', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Think of the shorter word it grew from. Some keep their letter, but “t” or “te” may turn into “c”.', lines: [
      'A president holds the presiden__y.|c|t|ss',
      'Keep it private to protect your priva__y.|c|t|s',
      'A room with lots of space is spa__ious.|c|t|s',
      'We only saw a par__ial eclipse of the moon.|t|c|sh',
      'My office sent an offi__ial letter.|c|t|s',
    ], whys: [
      'The “t” at the end of president turns into “c” in presidency.',
      'The “t” in private turns into “c” in privacy.',
      'Spacious comes from space, so it keeps the “c”.',
      'Partial comes from part, so it keeps the “t”.',
      'Official comes from office, so it keeps the “c”.',
    ], also: { title: 'Or try this', steps: ['Grace becomes gracious, face becomes facial and infant becomes infancy.'] } },
    { id: 'change-what', ask: 'What changes when the ending is added?', tip: 'Put the two words side by side and compare them letter by letter.', lines: [
      'decide, decision|d becomes s|d becomes t|d becomes c',
      'admit, admission|t becomes ss|t becomes c|t becomes d',
      'describe, description|b becomes p|b becomes d|b becomes v',
      'mischief, mischievous|f becomes v|f becomes p|f becomes ph',
      'private, privacy|t becomes c|t becomes s|t becomes d',
    ], whys: [
      'Decide has a “d” where decision has an “s”.',
      'Admit has one “t” where admission has “ss”.',
      'Describe has a “b” where description has a “p”.',
      'Mischief has an “f” where mischievous has a “v”.',
      'Private has a “t” where privacy has a “c”.',
    ] },
    { id: 'odd-one', ask: 'Which word keeps the base word’s consonant?', tip: 'Compare each longer word with the word it grew from.', lines: [
      'One of these keeps its d.|kindness|decision|explosion',
      'One of these keeps its t.|sweetness|permission|admission',
      'One of these keeps its b.|absorbing|description|absorption',
      'One of these keeps its f.|chiefly|thieves|mischievous',
      'One of these keeps its d.|guidance|division|expansion',
    ], whys: [
      'Kindness still has the “d” of kind.',
      'Sweetness still has the “t” of sweet.',
      'Absorbing still has the “b” of absorb.',
      'Chiefly still has the “f” of chief.',
      'Guidance still has the “d” of guide.',
    ] },
  ],
};
