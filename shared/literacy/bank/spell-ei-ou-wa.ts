import type { BankSkill } from './bank';

/** NZC English 2026 p. 80: Spell ei, ou and a after w */
export const SPELL_EI_OU_WA: BankSkill = {
  id: 'spell-ei-ou-wa',
  help: { title: 'Three tricky vowel spellings', steps: ['“ei” can sound like the end of see, often after “c”, or like the end of day.', '“ou” can sound like the vowel in cup or the vowel in moon.', 'After “w”, the letter “a” often sounds like the vowel in hot.'] },
  types: [
    { id: 'ei-long-e', ask: 'Which letters are missing?', sound: true, door: true, tip: 'You hear the sound at the end of see, straight after the letter “c”.', lines: [
      'The c__ling is very high.|ei|ee|ie',
      'Did you rec__ve my message?|ei|ee|ie',
      'Keep the rec__pt from the shop.|ei|ee|ie',
      'The magician tried to dec__ve us.|ei|ea|ie',
      'I could perc__ve a faint glow ahead.|ei|ea|ie',
    ], why: 'After “c”, the sound at the end of see is usually spelled “ei”.', also: { title: 'Or try this', steps: ['Words like conceit and deceit belong to this family.'] } },
    { id: 'wa', ask: 'Which letter is missing?', sound: true, door: true, tip: 'It comes after a “w” sound, where this vowel often sounds like the one in hot.', lines: [
      'Two white sw__ns swam by.|a|o|u',
      'Please w__sh your muddy hands.|a|o|u',
      'A w__sp buzzed near the jam.|a|o|u',
      'The frogs live in the sw__mp.|a|o|u',
      'We like to w__tch the boats.|a|o|u',
    ], why: 'After a “w” sound, “a” often sounds like the vowel in hot.', also: { title: 'Or try this', steps: ['Words like want, wander and squad belong to this family.'] } },
    { id: 'ei-long-a', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The sound is long a, but it is not spelled the most common way.', lines: [
      'A spider has __ght legs.|ei|ai|ay',
      'The bride lifted her v__l.|ei|ai|ae',
      'Our n__ghbour grows lemons.|ei|ai|ay',
      'Please w__gh the flour first.|ei|ai|ay',
      'A fr__ght train rolled past.|ei|ai|ay',
    ], why: 'Here the sound at the end of day is spelled “ei”, as it is in sleigh.', also: { title: 'Or try this', steps: ['Words like sleigh, beige and reindeer belong to this family.'] } },
    { id: 'ou-short-u', ask: 'Which letters are missing?', sound: true, door: true, tip: 'You hear the vowel in cup, spelled with two letters. Think how cousin is spelled.', lines: [
      'The y__ng lambs leapt about.|ou|oo|ow',
      'Do not t__ch the wet paint.|ou|oo|ow',
      'I will have a d__ble scoop.|ou|oo|ow',
      'A c__ple of ducks waddled in.|ou|oo|ow',
      'We drove out into the c__ntry.|ou|oo|ow',
    ], why: 'Here “ou” makes the vowel sound in cup, as it does in cousin.', also: { title: 'Or try this', steps: ['Words like trouble, cousin and southern belong to this family.'] } },
    { id: 'ou-oo', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The sound is the one in the middle of moon, spelled another way.', lines: [
      'Nana made pumpkin s__p.|ou|oo|ue',
      'We worked in a small gr__p.|ou|oo|u',
      'The y__th club meets on Friday.|ou|oo|u',
      'The ferry took a different r__te.|ou|oo|u',
      'The ball went thr__gh the hoop.|ou|oo|ew',
    ], why: 'Here the vowel sound in moon is spelled “ou”, as it is in you.', also: { title: 'Or try this', steps: ['Words like you, wound and toucan belong to this family.'] } },
    { id: 'homophone', ask: 'Which spelling fits the meaning?', sound: true, tip: 'Cross out any spelling you know does not fit. Then look for a memory hook.', lines: [
      'The queen’s __ lasted fifty years.|reign|rain|rein',
      'Please __ here until I return.|wait|weight',
      'The nurse checked my __.|weight|wait',
      'The rider pulled gently on the __.|rein|reign|rain',
      'The nurse found a __ in my arm.|vein|vain|vane',
    ], whys: [
      'The time when a queen rules is called a reign.',
      'To wait is to stay where you are until something happens.',
      'How heavy you are is your weight, which a nurse may check.',
      'A rein is a strap that a rider holds to guide a horse.',
      'A vein is a tube in your body that carries blood.',
    ], clues: [
      'A king or queen is a sovereign. The word for their time of rule has that quiet “g” too.',
      'The spelling with “eigh” is about how heavy something is.',
      'How heavy you are has the number eight hiding in its spelling.',
      'Water from clouds has “ai”. A king’s rule has a “g”. A horse strap has neither.',
      'Too proud has “ai”. A wind pointer ends in “e”. Blood flows in the other one.',
    ], also: { title: 'Or try this', steps: ['Sovereign and foreign keep a quiet “g”.', 'For heaviness, think of the “eigh” in eight kilos.'] } },
    { id: 'says-ee', ask: 'Which word has ei saying long e?', quiet: true, tip: 'Say each word aloud and listen for the sound in seed.', lines: [
      'Listen to the ei in each one.|ceiling|eight|reign',
      'Only one of these has the long e sound.|receive|vein|sleigh',
      'Find the one that rhymes its ei with tree.|deceive|weigh|veil',
      'Which ei is different from long a?|receipt|neigh|freight',
      'Say each one slowly.|conceit|reindeer|eighty',
    ], whys: [
      'Ceiling has the vowel sound in see. Eight and reign sound like day.',
      'Receive has the vowel sound in see. Vein and sleigh sound like day.',
      'Deceive rhymes with leave. Weigh and veil have the sound in day.',
      'Receipt has the vowel sound in see. Neigh and freight sound like day.',
      'Conceit has the vowel sound in see. Reindeer and eighty sound like day.',
    ] },
    { id: 'says-o', ask: 'In which word does a sound like o?', quiet: true, tip: 'Say each word aloud. Listen for the vowel in hot.', lines: [
      'These all start with w.|wasp|wave|wax',
      'These have sw in them.|swan|swam|sway',
      'Listen to the vowel in each.|watch|wake|wag',
      'Only one vowel sounds like o.|swap|swag|swam',
      'Try each a in turn.|wallet|waist|wagon',
    ], whys: [
      'Wasp has the vowel sound in hot. Wave and wax do not.',
      'Swan has the vowel sound in hot. Swam and sway do not.',
      'Watch has the vowel sound in hot. Wake and wag do not.',
      'Swap has the vowel sound in hot. Swag and swam do not.',
      'Wallet has the vowel sound in hot. Waist and wagon do not.',
    ] },
  ],
};
