import type { BankSkill } from './bank';

/** NZC English 2026 p. 56: Common and proper nouns */
export const PROPER_NOUNS: BankSkill = {
  id: 'proper-nouns',
  help: { title: 'Whose name is it?', steps: ['A common noun is the word for any dog, girl or city.', 'A proper noun is the special name of one, like Rex or Nelson.', 'A proper noun starts with a capital letter.'] },
  types: [
    { id: 'meaning', ask: '', tip: 'Think of girl and Mia.', lines: [
      'What is a proper noun?|the special name of one|any naming word|a doing word',
      'What does a proper noun always start with?|a capital letter|a small letter',
      '“city” and “Dunedin” are both nouns. Which is the proper noun?|Dunedin|city',
      '“boy” and “Tama” are both nouns. Which is the common noun?|boy|Tama',
      '“month” and “July” are both nouns. Which is the proper noun?|July|month',
    ], whys: [
      'A proper noun names one special person, place or thing.',
      'Names of people, places, days and months take a capital.',
      '“Dunedin” is the name of one city.',
      '“boy” could be any boy.',
      '“July” is the name of one month.',
    ] },
    { id: 'find-proper', ask: 'Which word is a proper noun?', tip: 'Look for the special name of one person, place or day.', lines: [
      '“My friend Sione has a dog.”|Sione|friend|dog',
      '“We drove to Napier in the van.”|Napier|van|drove',
      '“On Friday the class baked bread.”|Friday|class|bread',
      '“The girl gave Hana a shell.”|Hana|girl|shell',
      '“Their holiday in Fiji was fun.”|Fiji|holiday|fun',
    ], whys: [
      '“Sione” is one person’s name.',
      '“Napier” is the name of one place.',
      '“Friday” is the name of a day.',
      '“Hana” is one person’s name.',
      '“Fiji” is the name of one country.',
    ] },
    { id: 'find-common', ask: 'Which word is a common noun?', tip: 'Look for a naming word that could be any one.', lines: [
      '“Mia lost her jacket.”|jacket|Mia|lost',
      '“The river is near Hamilton.”|river|Hamilton|near',
      '“Ben swims on Monday at the pool.”|pool|Monday|Ben',
      '“Rosa fed the goat.”|goat|Rosa|fed',
      '“In August the farmer planted beans.”|farmer|August|planted',
    ], whys: [
      '“jacket” could be any jacket. “Mia” is a special name.',
      '“river” could be any river. “Hamilton” is a special name.',
      '“pool” could be any pool. The others are special names.',
      '“goat” could be any goat. “Rosa” is a special name.',
      '“farmer” could be any farmer. “August” is a special name.',
    ] },
    { id: 'needs-capital', ask: '', tip: 'Which one is a special name?', lines: [
      'Which noun always needs a capital letter?|monday|morning|week',
      'Which noun always needs a capital letter?|auckland|town|street',
      'Which noun always needs a capital letter?|april|summer holiday|month',
      'Which noun always needs a capital letter?|australia|country|island',
      'Which noun always needs a capital letter?|christmas|party|present',
    ], whys: [
      'Monday is the name of a day.',
      'Auckland is the name of one city.',
      'April is the name of a month.',
      'Australia is the name of one country.',
      'Christmas is the name of one special day.',
    ] },
    { id: 'match', ask: 'Which proper noun goes with it?', tip: 'Pick the special name that is one of these.', lines: [
      'a day|Tuesday|March|Wellington',
      'a month|October|Saturday|Rotorua',
      'a city|Christchurch|Sunday|June',
      'a country|Samoa|Thursday|Nelson',
      'a person|Aroha|December|Tauranga',
    ], whys: [
      'Tuesday is the name of a day.',
      'October is the name of a month.',
      'Christchurch is the name of a city.',
      'Samoa is a country. Nelson is a city.',
      'Aroha can be a person’s name. The others are a month and a city.',
    ] },
    { id: 'swap', ask: 'Which common noun goes with it?', tip: 'What kind of thing has this name?', lines: [
      'Wellington|city|day|month',
      'Wednesday|day|month|person',
      'Mrs Lee|person|place|day',
      'September|month|day|city',
      'New Zealand|country|month|person',
    ], whys: [
      'Wellington is a city.',
      'Wednesday is a day of the week.',
      'Mrs Lee is the name of a person.',
      'September is a month.',
      'New Zealand is a country.',
    ] },
    { id: 'written-right', ask: 'Which one is written correctly?', tip: 'Special names get a capital. Other nouns inside a sentence don’t.', lines: [
      'the dog called Max|My dog is called Max.|My dog is called max.|My Dog is called Max.',
      'a trip to Taupō|We went to Taupō.|We went to taupō.|we went to Taupō.',
      'sport on Thursday|I play on Thursday.|I play on thursday.|I Play on Thursday.',
      'a girl called Lily|I sat with Lily.|I sat with lily.|I Sat with Lily.',
      'a party in May|The party is in May.|The party is in may.|The Party is in May.',
    ], whys: [
      '“Max” is a special name. “dog” could be any dog.',
      '“Taupō” is a special name, and a sentence starts with a capital.',
      '“Thursday” is a special name. “play” is not.',
      '“Lily” is a special name. “sat” is not.',
      '“May” is a month here. “party” could be any party.',
    ] },
    { id: 'which-kind', ask: '', tip: 'Is it the special name of one, or could it be any one?', lines: [
      '“Our teacher is away.” What is “teacher”?|a common noun|a proper noun',
      '“Mr Patel is away.” What is “Mr Patel”?|a proper noun|a common noun',
      '“The lake is deep.” What is “lake”?|a common noun|a proper noun',
      '“Lake Taupō is deep.” What is “Lake Taupō”?|a proper noun|a common noun',
      '“Matariki is in winter.” What is “Matariki”?|a proper noun|a common noun',
    ], whys: [
      '“teacher” could be any teacher.',
      '“Mr Patel” is one person’s name.',
      '“lake” could be any lake.',
      '“Lake Taupō” is the name of one lake.',
      '“Matariki” is the name of one special time of year.',
    ] },
  ],
};
