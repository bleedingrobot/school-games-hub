import type { BankSkill } from './bank';

export const EXTRA_DETAIL: BankSkill = {
  id: 'extra-detail',
  help: { title: 'Extra words can tell more about a noun', steps: ['They sit right next to the noun.', 'Commas fence them off.', 'Take them out and the sentence still works.'] },
  types: [
    { id: 'who', ask: '', tip: 'Which words are another way of naming that person?', lines: [
      '“Mr Hill, our principal, waved.” Which words tell you who Mr Hill is?|our principal|waved',
      '“Moana, my cousin, can juggle.” Which words tell you who Moana is?|my cousin|can juggle',
      '“Ms Tai, our new coach, blew the whistle.” Which words tell you who Ms Tai is?|our new coach|blew the whistle',
      '“Ben, the boy next door, has a drum.” Which words tell you who Ben is?|the boy next door|has a drum',
      '“We visited Ana, my oldest friend.” Which words tell you who Ana is?|my oldest friend|We visited',
      '“Koro, a keen fisher, got up early.” Which words tell you more about Koro?|a keen fisher|got up early',
    ] },
    { id: 'what', ask: '', tip: 'Which words say what kind of thing it is?', lines: [
      '“Rex, my puppy, chews socks.” Which words tell you what Rex is?|my puppy|chews socks',
      '“Rangitoto, a volcano, is near Auckland.” Which words tell you what Rangitoto is?|a volcano|near Auckland',
      '“The tūī, a noisy bird, sang all morning.” Which words tell you what a tūī is?|a noisy bird|all morning',
      '“We rode Bluey, our old van, to the lake.” Which words tell you what Bluey is?|our old van|to the lake',
      '“Taupō, our largest lake, is very deep.” Which words tell you what Taupō is?|our largest lake|very deep',
      '“Pip, a tiny mouse, hid in the shed.” Which words tell you what Pip is?|a tiny mouse|in the shed',
    ] },
    { id: 'take-out', ask: '', tip: 'The extra detail sits between two commas, just after a noun.', lines: [
      '“Kākāpō, the heaviest parrots, cannot fly.” Which words are the extra detail?|the heaviest parrots|cannot fly|Kākāpō',
      '“Our cat, a fluffy tabby, naps all day.” Which words are the extra detail?|a fluffy tabby|naps all day|Our cat',
      '“Nan’s scones, my favourite treat, are ready.” Which words are the extra detail?|my favourite treat|are ready|Nan’s scones',
      '“Aoraki, our highest mountain, has snow.” Which words are the extra detail?|our highest mountain|has snow|Aoraki',
      '“Sione, the team captain, scored a try.” Which words are the extra detail?|the team captain|scored a try|Sione',
      '“The blue whale, a huge mammal, eats krill.” Which words are the extra detail?|a huge mammal|eats krill|The blue whale',
    ] },
    { id: 'which-noun', ask: '', tip: 'The extra words tell about the noun right beside them.', lines: [
      '“Ana gave Rex, her puppy, a ball.” Who or what is “her puppy”?|Rex|Ana|a ball',
      '“Tama showed Mia, his little sister, a crab.” Who is “his little sister”?|Mia|Tama|a crab',
      '“Dad took Ben to Napier, a sunny city.” What is “a sunny city”?|Napier|Dad|Ben',
      '“Hana, a great baker, made Sione a pie.” Who is “a great baker”?|Hana|Sione|a pie',
      '“The pup chased Tom, our rooster, up a tree.” Who or what is “our rooster”?|Tom|The pup|a tree',
      '“Rua lent Koro a book, a thick atlas.” What is “a thick atlas”?|a book|Rua|Koro',
    ] },
    { id: 'at-end', ask: '', tip: 'This time the extra detail comes after a comma at the end.', lines: [
      '“I patted Star, a gentle grey pony.” Which words tell you about Star?|a gentle grey pony|I patted|Star',
      '“We love Fridays, our library day.” Which words tell you about Fridays?|our library day|We love|Fridays',
      '“Mum made boil-up, a tasty stew.” Which words tell you about boil-up?|a tasty stew|Mum made|boil-up',
      '“Look at Ruapehu, a snowy volcano.” Which words tell you about Ruapehu?|a snowy volcano|Look at|Ruapehu',
      '“That is Mr Kerr, our bus driver.” Which words tell you about Mr Kerr?|our bus driver|That is|Mr Kerr',
      '“I drew a tuatara, a spiky reptile.” Which words tell you about a tuatara?|a spiky reptile|I drew|a tuatara',
    ] },
    { id: 'fit-person', ask: 'Which words fit?', tip: 'You need words that name the person again, not a new sentence.', lines: [
      '“Rua, __, won the race.”|the fastest runner|ran fast|he was happy',
      '“Mia, __, painted the sign.”|our class artist|painted well|she likes blue',
      '“Mr Bell, __, rang the bell.”|our caretaker|walked over|he was there',
      '“Nan, __, knitted me a hat.”|a clever knitter|sat knitting|she has wool',
      '“Sione, __, sang first.”|my best mate|sang loudly|he can sing',
    ] },
    { id: 'fit-thing', ask: 'Which words fit?', tip: 'You need words that name the thing again, not a new sentence.', lines: [
      '“Bruno, __, sleeps by the fire.”|our big dog|snores softly|he is tired',
      '“The kiwi, __, hunts at night.”|a shy bird|hunts worms|it is shy',
      '“Wellington, __, can be windy.”|our capital city|blows hard|it has hills',
      '“My bike, __, has a flat tyre.”|a red racer|goes fast|it is red',
      '“The wētā, __, hid under the bark.”|a large insect|crawled off|it was dark',
    ] },
    { id: 'pick-sentence', ask: '', tip: 'Look for words between commas that name the noun again.', lines: [
      'Which one has extra detail about a noun?|Lily, my sister, can skate.|Lily can skate very well.|Lily skates, and I watch.',
      'Which one has extra detail about a noun?|Max, a black lab, loves mud.|Max loves to roll in mud.|When it rains, Max digs.',
      'Which one has extra detail about a noun?|Koro, a top cook, made tea.|After work, Koro made tea.|Koro made tea, then rested.',
      'Which one has extra detail about a noun?|The Sea Cat, a ferry, left.|The ferry left at noon.|At noon, the ferry left.',
      'Which one has extra detail about a noun?|Mrs Lee, our vet, is kind.|Mrs Lee is very kind.|Yes, Mrs Lee is kind.',
    ] },
  ],
};
