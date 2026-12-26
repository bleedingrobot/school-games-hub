import type { BankSkill } from './bank';

/** NZC English 2026 p. 80: Spell gh as f, and ch three ways */
export const SPELL_GH_CH: BankSkill = {
  id: 'spell-gh-ch',
  help: { title: 'Two letters, new sounds', steps: ['gh can say f, as in trough.', 'ch can sound as in chip, like sh, or like k.'] },
  types: [
    { id: 'ch-sounds-k', ask: '', quiet: true, tip: 'Say each word aloud. Listen to the sound that ch makes.', lines: [
      'In which word does ch sound like k?|chemist|cheese|chef',
      'In which word does ch sound like k?|school|chips|chalet',
      'In which word does ch sound like k?|anchor|lunch|chute',
      'In which word does ch sound like k?|echo|peach|machine',
      'In which word does ch sound like k?|stomach|bench|brochure',
    ] },
    { id: 'gh-gap', ask: 'Which letters are missing?', sound: true, door: true, tip: 'You hear f, but the word may not use that letter. Picture it in a book.', lines: [
      'That is enou__ cake for me.|gh|ph|ff',
      'The bark of the old tree felt rou__.|gh|ph|ff',
      'A tickly throat made me cou__.|gh|ph|ff',
      'Sione’s joke made us all lau__.|gh|ph|ff',
      'The crust was too tou__ to chew.|gh|ph|ff',
    ] },
    { id: 'ch-sounds-sh', ask: '', quiet: true, tip: 'Listen for the soft sound you make to ask for quiet.', lines: [
      'In which word does ch sound like sh?|chef|cheese|chemist',
      'In which word does ch sound like sh?|machine|church|anchor',
      'In which word does ch sound like sh?|parachute|chicken|school',
      'In which word does ch sound like sh?|brochure|branch|choir',
      'In which word does ch sound like sh?|chalet|chimney|echo',
    ] },
    { id: 'gh-sounds-f', ask: '', quiet: true, tip: 'In some words gh is silent. In others you can hear it.', lines: [
      'In which word does gh sound like f?|laugh|light|high',
      'In which word does gh sound like f?|cough|night|sigh',
      'In which word does gh sound like f?|rough|though|weigh',
      'In which word does gh sound like f?|tough|through|eight',
      'In which word does gh sound like f?|enough|caught|bright',
    ] },
    { id: 'k-gap', ask: 'Which letters are missing?', sound: true, door: true, tip: 'You hear k, but some of these words came from Greek.', lines: [
      'The s__ool bus was late today.|ch|k|ck',
      'My sore tooth began to a__e.|ch|k|ck',
      'The boat dropped its an__or.|ch|k|ck',
      'We heard an e__o in the cave.|ch|k|ck',
      'The or__estra began to play.|ch|k|ck',
      'Aroha sings in the school __oir.|ch|k|sh',
    ] },
    { id: 'sh-gap', ask: 'Which letters are missing?', sound: true, door: true, tip: 'You hear sh, but these words do not spell it the usual way.', lines: [
      'The __ef made a tasty soup.|ch|sh|s',
      'Dad fixed the washing ma__ine.|ch|sh|tch',
      'She floated down with a para__ute.|ch|sh|tch',
      'Read the bro__ure about the zoo.|ch|sh|s',
      'We stayed in a snowy __alet.|ch|sh|s',
      'Grandad has a bushy mousta__e.|ch|sh|tch',
    ] },
    { id: 'same-sound', ask: '', quiet: true, tip: 'Say the first word, find its ch sound, then try each choice.', lines: [
      'Which word has the same ch sound as “school”?|echo|lunch|chef',
      'Which word has the same ch sound as “chef”?|machine|chess|ache',
      'Which word has the same ch sound as “chip”?|beach|chemist|chalet',
      'Which word has the same ch sound as “anchor”?|stomach|chimney|chute',
      'Which word has the same ch sound as “parachute”?|brochure|cheek|chorus',
    ] },
    { id: 'clue', ask: '', tip: 'Think about what the clue means, then read every choice.', lines: [
      'Which word means hard to chew?|tough|laugh|cough',
      'Which word means as much as you need?|enough|rough|laugh',
      'Which word names a person who sells medicine?|chemist|chef|choir',
      'Which word names a group of singers?|choir|chef|anchor',
      'Which word means a sound that bounces back?|echo|ache|anchor',
      'Which word means bumpy, not smooth?|rough|cough|laugh',
    ] },
  ],
};
