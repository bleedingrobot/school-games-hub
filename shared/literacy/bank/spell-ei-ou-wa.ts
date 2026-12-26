import type { BankSkill } from './bank';

/** NZC English 2026 p. 80: Spell ei, ou and a after w */
export const SPELL_EI_OU_WA: BankSkill = {
  id: 'spell-ei-ou-wa',
  help: { title: 'Three tricky vowel spellings', steps: ['ei can say long e, as after c, or long a, as in sleigh.', 'ou can say short u or long oo.', 'After w, the letter a often sounds like o.'] },
  types: [
    { id: 'ei-long-e', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The sound is long e, and it comes straight after the letter c.', lines: [
      'The c__ling is very high.|ei|ee|ie',
      'Did you rec__ve my message?|ei|ee|ie',
      'Keep the rec__pt from the shop.|ei|ee|ie',
      'The magician tried to dec__ve us.|ei|ea|ie',
      'I could perc__ve a faint glow ahead.|ei|ea|ie',
    ] },
    { id: 'wa', ask: 'Which letter is missing?', sound: true, door: true, tip: 'It comes after a w sound, where the vowel often sounds like o.', lines: [
      'Two white sw__ns swam by.|a|o|u',
      'Please w__sh your muddy hands.|a|o|u',
      'A w__sp buzzed near the jam.|a|o|u',
      'The frogs live in the sw__mp.|a|o|u',
      'We like to w__tch the boats.|a|o|u',
    ] },
    { id: 'ei-long-a', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The sound is long a, but it is not spelled the most common way.', lines: [
      'A spider has __ght legs.|ei|ai|ay',
      'The bride lifted her v__l.|ei|ai|ae',
      'Our n__ghbour grows lemons.|ei|ai|ay',
      'Please w__gh the flour first.|ei|ai|ay',
      'A fr__ght train rolled past.|ei|ai|ay',
    ] },
    { id: 'ou-short-u', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The sound is a short u, as in cup. Picture the whole word in a book.', lines: [
      'The y__ng lambs leapt about.|ou|oo|ow',
      'Do not t__ch the wet paint.|ou|oo|ow',
      'I will have a d__ble scoop.|ou|oo|ow',
      'A c__ple of ducks waddled in.|ou|oo|ow',
      'We drove out into the c__ntry.|ou|oo|ow',
    ] },
    { id: 'ou-oo', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The sound is a long oo, as in moon, spelled another way.', lines: [
      'Nana made pumpkin s__p.|ou|oo|ue',
      'We worked in a small gr__p.|ou|oo|u',
      'The y__th club meets on Friday.|ou|oo|u',
      'The ferry took a different r__te.|ou|oo|u',
      'The ball went thr__gh the hoop.|ou|oo|ew',
    ] },
    { id: 'homophone', ask: 'Which spelling fits the meaning?', sound: true, tip: 'These words sound alike. Think about what the sentence is really about.', lines: [
      'The queen’s __ lasted fifty years.|reign|rain|rein',
      'Please __ here until I return.|wait|weight',
      'The nurse checked my __.|weight|wait',
      'The rider pulled gently on the __.|rein|reign|rain',
      'The nurse found a __ in my arm.|vein|vain|vane',
    ] },
    { id: 'says-ee', ask: 'Which word has ei saying long e?', quiet: true, tip: 'Say each word aloud and listen for the sound in seed.', lines: [
      'Listen to the ei in each one.|ceiling|eight|reign',
      'Only one of these has the long e sound.|receive|vein|sleigh',
      'Find the one that rhymes its ei with tree.|deceive|weigh|veil',
      'Which ei is different from long a?|receipt|neigh|freight',
      'Say each one slowly.|conceit|reindeer|eighty',
    ] },
    { id: 'says-o', ask: 'In which word does a sound like o?', quiet: true, tip: 'Say each word aloud. Listen for the vowel in hot.', lines: [
      'These all start with w.|wasp|wave|wax',
      'These have sw in them.|swan|swam|sway',
      'Listen to the vowel in each.|watch|wake|wag',
      'Only one vowel sounds like o.|swamp|swag|swam',
      'Try each a in turn.|wallet|waist|wagon',
    ] },
  ],
};
