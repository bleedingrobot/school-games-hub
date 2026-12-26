import type { BankSkill } from './bank';

/** NZC English 2026 p. 80: -able, -ible and -ure */
export const ABLE_IBLE_URE: BankSkill = {
  id: 'able-ible-ure',
  help: { title: 'Three useful endings', steps: ['able and ible often mean that something can be done.', 'ure often makes a naming word, like capture.'] },
  types: [
    { id: 'ible', ask: 'Which ending fits?', sound: true, door: true, tip: 'Say the word, then picture it in a book. These endings can sound alike.', lines: [
      'The hill was vis__ from our house.|ible|able|ure',
      'The storm made a terr__ noise.|ible|able|ure',
      'Is it poss__ to finish by lunch?|ible|able|ure',
      'These flowers are ed__, so Nan put them in the salad.|ible|able|ure',
      'The glass was so clean it seemed invis__.|ible|able|ure',
    ] },
    { id: 'able', ask: 'Which ending fits?', sound: true, door: true, tip: 'Look at the word before the gap. Can it stand by itself?', lines: [
      'The show was very enjoy__.|able|ible|ure',
      'Our old couch is comfort__.|able|ible|ure',
      'This paint is wash__, so don’t worry.|able|ible|ure',
      'Take care because the eggs are break__.|able|ible|ure',
      'Shouting in the library is not accept__.|able|ible|ure',
    ] },
    { id: 'ure', ask: 'Which ending fits?', sound: true, door: true, tip: 'Say the whole word. The end often sounds like “cher”.', lines: [
      'We set off on an advent__.|ure|er|or',
      'Hana painted a pict__ of a waka.|ure|er|or',
      'We love being out in nat__.|ure|er|or',
      'We moved the furnit__ to sweep.|ure|er|or',
      'The temperat__ dropped overnight.|ure|er|or',
    ] },
    { id: 'means', ask: '', tip: 'Think where you have heard the word. The ending says what can be done.', lines: [
      '“A flexible ruler.” What does flexible mean?|able to bend|able to break|able to be seen',
      '“A portable heater.” What does portable mean?|able to be carried|able to be washed|able to get very hot',
      '“An edible leaf.” What does edible mean?|able to be eaten|able to be folded|able to be seen',
      '“An audible whisper.” What does audible mean?|able to be heard|able to be seen|able to be kept',
      '“A reversible jacket.” What does reversible mean?|able to be worn inside out|able to keep out rain|able to be folded small',
    ] },
    { id: 'able-word', ask: 'Which word fits?', tip: 'Read the whole sentence before you choose.', lines: [
      'The china cup is __, so hold it gently.|breakable|washable|drinkable',
      'The big chair was soft and __.|comfortable|breakable|invisible',
      'Only taste a berry if an adult says it is __.|edible|visible|flexible',
      'We couldn’t see the tūī, but its song was __.|audible|edible|visible',
      'The faded sign was no longer __.|readable|edible|drinkable',
    ] },
    { id: 'ure-word', ask: 'Which word fits?', tip: 'All the choices end the same way, so think about meaning.', lines: [
      'Mum took my __ to see if I was sick.|temperature|furniture|sculpture',
      'Stir the cake __ until it is smooth.|mixture|moisture|picture',
      'The art gallery has a huge stone __.|sculpture|departure|moisture',
      'Check the board for our __ time.|departure|adventure|nature',
      'Beds and desks are kinds of __.|furniture|sculpture|mixture',
      'The soil still holds some __ after rain.|moisture|pleasure|picture',
    ] },
    { id: 'add-ure', ask: '', tip: 'Add the ending to each choice and listen for a real word.', lines: [
      'Which word can take “ure” on the end?|fail|jump|sing',
      'Which word can take “ure” on the end?|moist|damp|wet',
      'Which word can take “ure” on the end?|depart|arrive|leave',
      'Which word can take “able” on the end?|comfort|happy|chair',
      'Which word can take “able” on the end?|wash|soap|tall',
    ] },
    { id: 'noun-from', ask: 'Which word fits?', tip: 'You need a naming word here, not a doing word.', lines: [
      'We waved at the time of their __.|departure|depart|departed',
      'It gives me great __ to meet you.|pleasure|please|pleasing',
      'The bike trip ended in __ when the chain broke.|failure|fail|failed',
      'A diver feels a lot of __ deep down.|pressure|press|pressed',
      'The cold bottle was covered in __.|moisture|moist|moisten',
    ] },
  ],
};
