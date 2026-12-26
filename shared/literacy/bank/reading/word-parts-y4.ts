import type { BankSkill } from '../bank';

/** RS.Y4.WRE.DEC.P1: Splitting long words into parts */
export const WORD_PARTS_Y4: BankSkill = {
  id: 'word-parts-y4',
  help: { title: 'Look for the parts you know', steps: ['Find the base word.', 'Take off the beginning and the ending.', 'Read each part, then join them.'] },
  types: [
    { id: 'three-parts', ask: '', quiet: true, tip: 'Is the base word in the middle a real word?', lines: [
      'Which one shows the parts of “unhelpful”?|un + help + ful|unh + elp + ful|un + helpf + ul',
      'Which one shows the parts of “rebuilding”?|re + build + ing|reb + uild + ing|re + buil + ding',
      'Which one shows the parts of “disliked”?|dis + like + d|disl + ike + d|di + slik + ed',
      'Which one shows the parts of “carelessly”?|care + less + ly|car + eless + ly|care + les + sly',
      'Which one shows the parts of “misspelling”?|mis + spell + ing|miss + pell + ing|mi + sspell + ing',
    ] },
    { id: 'base', ask: '', quiet: true, tip: 'Take off the beginning and the ending.', lines: [
      'What is the base word in “unlucky”?|luck|luckily|un',
      'What is the base word in “replacement”?|place|lace|cement',
      'What is the base word in “disagreement”?|agree|greed|dis',
      'What is the base word in “thoughtful”?|thought|though|full',
      'What is the base word in “unbreakable”?|break|able|beak',
    ] },
    { id: 'beats', ask: '', quiet: true, tip: 'Every beat has one vowel sound.', lines: [
      'Which one shows the beats in “electricity”?|e-lec-tric-i-ty|el-ect-ri-city|elec-tri-cit-y',
      'Which one shows the beats in “discovery”?|dis-cov-er-y|d-isco-very|di-scov-ery',
      'Which one shows the beats in “fantastic”?|fan-tas-tic|f-antas-tic|fa-nta-stic',
      'Which one shows the beats in “temperature”?|tem-per-a-ture|temp-er-at-u-re|te-mpe-ra-ture',
      'Which one shows the beats in “alphabet”?|al-pha-bet|alp-ha-bet|a-lph-abet',
    ] },
    { id: 'maori-beats', ask: '', quiet: true, tip: 'In te reo Māori, every beat ends with a vowel. ng and wh stay together.', lines: [
      'Which one shows the beats in “kererū”?|ke-re-rū|ker-er-ū|ke-rer-ū',
      'Which one shows the beats in “tamariki”?|ta-ma-ri-ki|tam-ar-ik-i|tama-rik-i',
      'Which one shows the beats in “waiata”?|wai-a-ta|wa-iat-a|wai-at-a',
      'Which one shows the beats in “tangata”?|ta-nga-ta|tan-ga-ta|tang-at-a',
      'Which one shows the beats in “kōwhai”?|kō-whai|kōw-hai|kōwh-ai',
    ] },
    { id: 'count', ask: '', tip: 'Count the vowel sounds you hear.', lines: [
      'How many beats are in “calculator”?|4|3|5',
      'How many beats are in “imagination”?|5|4|6',
      'How many beats are in “underneath”?|3|2|4',
      'How many beats are in “community”?|4|3|5',
      'How many beats are in “astronaut”?|3|2|4',
    ] },
    { id: 'stress', ask: 'Which beat is the strongest?', quiet: true, tip: 'Say the word as you would in a sentence.', lines: [
      'tomorrow|mor|to|row',
      'banana|na, in the middle|ba|na, at the end',
      'remember|mem|re|ber',
      'hospital|hos|pi|tal',
      'computer|pu|com|ter',
    ] },
    { id: 'same-part', ask: '', quiet: true, tip: 'Look for the same meaningful part.', lines: [
      'Which word has the same base word as “helpless”?|helper|hopeless|hello',
      'Which word has the same base word as “signal”?|signature|sigh|sing',
      'Which word has the same base word as “unhappy”?|happily|happen|unhook',
      'Which word has the same base word as “friendship”?|friendly|shipment|fried',
      'Which word has the same base word as “action”?|react|acorn|section',
    ] },
    { id: 'fits', ask: 'Which word fits?', quiet: true, tip: 'Read each part, right to the end.', lines: [
      'The __ of the machine took all day.|construction|constructed|instructor',
      'We were __ when the trip was cancelled.|disappointed|disappeared|discovered',
      'She gave a clear __ of the lost dog.|description|desperation|decoration',
      'The magician’s trick seemed __.|impossible|important|impatient',
      'They made an __ at assembly.|announcement|amazement|apartment',
    ] },
  ],
};
