import type { BankSkill } from '../bank';

/** RS.Y4.WRE.DEC.P1: Splitting long words into parts */
export const WORD_PARTS_Y4: BankSkill = {
  id: 'word-parts-y4',
  help: { title: 'Look for the parts you know', steps: ['Find the base word.', 'Take off the beginning and the ending.', 'Read each part, then join them.'] },
  types: [
    { id: 'three-parts', ask: '', quiet: true, tip: 'Find the base word. Is it a real word, with a beginning or ending you know around it?', lines: [
      'Which one shows the parts of “unhelpful”?|un + help + ful|unh + elp + ful|un + helpf + ul',
      'Which one shows the parts of “rebuilding”?|re + build + ing|reb + uild + ing|re + buil + ding',
      'Which one shows the parts of “disliked”?|dis + like + d|disl + ike + d|di + slik + ed',
      'Which one shows the parts of “carelessly”?|care + less + ly|car + eless + ly|care + les + sly',
      'Which one shows the parts of “misspelling”?|mis + spell + ing|miss + pell + ing|mi + sspell + ing',
    ], whys: [
      'The base word is help, with “un” for not in front and “ful” for full of after it.',
      'The base word is build. “re” means again, and “ing” is the ending.',
      'The base word is like. “dis” goes in front, and the last letter, “d”, puts it in the past.',
      'The base word is care. “less” means without, and “ly” tells how.',
      'The base word is spell. “mis” means wrongly, and each part keeps its own “s”.',
    ] },
    { id: 'base', ask: '', quiet: true, tip: 'Take off the beginning and the ending.', lines: [
      'What is the base word in “unlucky”?|luck|luckily|un',
      'What is the base word in “replacement”?|place|lace|cement',
      'What is the base word in “disagreement”?|agree|greed|dis',
      'What is the base word in “thoughtful”?|thought|though|full',
      'What is the base word in “unbreakable”?|break|able|beak',
    ], whys: [
      'Take away “un” and “y” and you are left with the word that means good fortune.',
      'Take away “re” and “ment”. The word left means to put something somewhere.',
      'Take away “dis” and “ment”. The word left means to think the same.',
      'The ending is “ful”, so what is left in front is a whole word about thinking.',
      'Take away “un” and “able” and you are left with the word for smashing something.',
    ] },
    { id: 'beats', ask: '', quiet: true, tip: 'Every beat has one vowel sound. Letters that make one sound, like “ph”, stay together.', lines: [
      'Which one shows the beats in “electricity”?|e-lec-tric-i-ty|el-ect-ri-city|elec-tri-cit-y',
      'Which one shows the beats in “discovery”?|dis-cov-er-y|d-isco-very|di-scov-ery',
      'Which one shows the beats in “fantastic”?|fan-tas-tic|f-antas-tic|fa-nta-stic',
      'Which one shows the beats in “temperature”?|tem-per-a-ture|temp-er-at-u-re|te-mpe-ra-ture',
      'Which one shows the beats in “alphabet”?|al-pha-bet|alp-ha-bet|a-lph-abet',
    ], whys: [
      'Each of the five beats has just one vowel sound.',
      'There are four beats, one for each vowel sound. The beginning “dis” stays whole.',
      'The three beats are fan, tas and tic, each with its own vowel.',
      'The four beats are tem, per, a and ture. The letter “a” is a beat on its own.',
      'The “ph” makes one sound, so it stays together at the start of the middle beat.',
    ] },
    { id: 'maori-beats', ask: '', quiet: true, tip: 'In te reo Māori, every beat ends with a vowel. “ng” and “wh” stay together.', lines: [
      'Which one shows the beats in “kererū”?|ke-re-rū|ker-er-ū|ke-rer-ū',
      'Which one shows the beats in “tamariki”?|ta-ma-ri-ki|tam-ar-ik-i|tama-rik-i',
      'Which one shows the beats in “waiata”?|wai-a-ta|wa-iat-a|wai-at-a',
      'Which one shows the beats in “tangata”?|ta-nga-ta|tan-ga-ta|tang-at-a',
      'Which one shows the beats in “kōwhai”?|kō-whai|kōw-hai|kōwh-ai',
    ], whys: [
      'The beats are ke, re and rū. Each one ends with a vowel.',
      'The beats are ta, ma, ri and ki. Each one ends with a vowel.',
      'The beats are wai, a and ta. The vowels in wai are said together in one beat.',
      'The “ng” is one sound, so it stays together to start the middle beat: ta, nga, ta.',
      'The “wh” is one sound, so it stays together: kō, then whai.',
    ] },
    { id: 'count', ask: '', tip: 'Count the vowel sounds you hear.', lines: [
      'How many beats are in “calculator”?|4|3|5',
      'How many beats are in “imagination”?|5|4|6',
      'How many beats are in “underneath”?|3|2|4',
      'How many beats are in “community”?|4|3|5',
      'How many beats are in “astronaut”?|3|2|4',
    ], whys: [
      'Say it slowly: cal, cu, la, tor. There are four vowel sounds.',
      'Say it slowly: i, ma, gi, na, tion. There are five vowel sounds.',
      'Say it slowly: un, der, neath. The “ea” makes just one sound.',
      'Say it slowly: com, mu, ni, ty. There are four vowel sounds.',
      'Say it slowly: as, tro, naut. The “au” makes just one sound.',
    ] },
    { id: 'stress', ask: 'Which beat is the strongest?', quiet: true, tip: 'Call the word out as if to a friend far away. Which beat do you stretch and say loudest?', lines: [
      'tomorrow|mor|to|row',
      'banana|na, in the middle|ba|na, at the end',
      'remember|mem|re|ber',
      'hospital|hos|pi|tal',
      'computer|pu|com|ter',
    ], whys: [
      'In tomorrow, the middle beat is the loudest and longest.',
      'The middle beat is long and loud, and the other two are quick.',
      'The middle beat, mem, gets the push when we say it.',
      'The push comes right at the start of the word.',
      'The middle beat is the loudest and longest one.',
    ] },
    { id: 'same-part', ask: '', quiet: true, tip: 'Take off beginnings and endings. Find the word with the same base word. Matching endings do not count.', lines: [
      'Which word has the same base word as “helpless”?|helper|hopeless|hello',
      'Which word has the same base word as “signal”?|signature|sigh|sing',
      'Which word has the same base word as “unhappy”?|happily|happen|unhook',
      'Which word has the same base word as “friendship”?|friendly|shipment|fried',
      'Which word has the same base word as “action”?|react|acorn|section',
    ], whys: [
      'Both are built on help. The other words only share an ending or a few letters.',
      'Both are built on sign. A signature is a way to sign your name.',
      'Both are built on happy. The “y” changes to “i” before an ending.',
      'Both are built on friend, the person you like to be with.',
      'Both are built on act, which means to do something.',
    ] },
    { id: 'fits', ask: 'Which word fits?', quiet: true, tip: 'Read each part, right to the end.', lines: [
      'The __ of the machine took all day.|construction|constructed|instructor',
      'We were __ when the trip was cancelled.|disappointed|disappeared|discovered',
      'She gave a clear __ of the lost dog.|description|desperation|decoration',
      'The magician’s trick seemed __.|impossible|important|impatient',
      'They made an __ at assembly.|announcement|amazement|apartment',
    ], whys: [
      'It needs a naming word for the building work, and it ends in “tion”.',
      'Losing a trip makes people feel let down, and that is what this word means.',
      'A lost dog needs words that tell what it looks like.',
      'A magic trick can seem like something that just cannot be done.',
      'At assembly, people tell news out loud. The ending “ment” names that news.',
    ] },
  ],
};
