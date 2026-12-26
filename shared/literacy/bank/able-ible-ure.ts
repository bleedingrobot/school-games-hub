import type { BankSkill } from './bank';

/** NZC English 2026 p. 80: -able, -ible and -ure */
export const ABLE_IBLE_URE: BankSkill = {
  id: 'able-ible-ure',
  help: { title: 'Three useful endings', steps: ['“able” and “ible” often mean that something can be done.', '“ure” often makes a naming word, like capture.'] },
  types: [
    { id: 'ible', ask: 'Which ending fits?', sound: true, door: true, tip: 'Cover the ending. If what is left is not a whole word, one ending is much likelier. Which?', lines: [
      'The hill was vis__ from our house.|ible|able|ure',
      'The storm made a terr__ noise.|ible|able|ure',
      'Is it poss__ to finish by lunch?|ible|able|ure',
      'These flowers are ed__, so Nan put them in the salad.|ible|able|ure',
      'The glass was so clean it seemed invis__.|ible|able|ure',
    ], why: 'Without the ending, what is left is not a whole word, so it often takes “ible”.', also: { title: 'Or try this', steps: ['Horrible, legible and incredible belong to this family.'] } },
    { id: 'able', ask: 'Which ending fits?', sound: true, door: true, tip: 'Cover the ending. If a whole word is left, choose the ending that whole words usually take.', lines: [
      'The show was very enjoy__.|able|ible|ure',
      'Our old couch is comfort__.|able|ible|ure',
      'This paint is wash__, so don’t worry.|able|ible|ure',
      'Take care because the eggs are break__.|able|ible|ure',
      'Shouting in the library is not accept__.|able|ible|ure',
    ], why: 'The first part is a whole word, and whole words often take “able”.', also: { title: 'Or try this', steps: ['Readable, drinkable and enjoyment all keep the whole first word.'] } },
    { id: 'ure', ask: 'Which ending fits?', sound: true, door: true, tip: 'The end sounds like the end of capture. Think how that word is spelled.', lines: [
      'We set off on an advent__.|ure|er|or',
      'Hana painted a pict__ of a waka.|ure|er|or',
      'We love being out in nat__.|ure|er|or',
      'We moved the furnit__ to sweep.|ure|er|or',
      'The temperat__ dropped overnight.|ure|er|or',
    ], why: 'This naming word ends like capture, with “ure”, not “er” or “or”.', also: { title: 'Or try this', steps: ['Creature, mixture and future belong to the same family.'] } },
    { id: 'means', ask: '', tip: 'Find a smaller part you know in the word. Then test each meaning on the thing named.', lines: [
      '“A flexible ruler.” What does flexible mean?|able to bend|able to break|able to be seen',
      '“A portable heater.” What does portable mean?|able to be carried|able to be washed|able to get very hot',
      '“An edible leaf.” What does edible mean?|able to be eaten|able to be folded|able to be seen',
      '“An audible whisper.” What does audible mean?|able to be heard|able to be seen|able to be kept',
      '“A reversible jacket.” What does reversible mean?|able to be worn inside out|able to keep out rain|able to be folded small',
    ], whys: [
      'To flex means to bend, so a flexible ruler can bend.',
      '“port” is about carrying, so a portable heater can be moved by hand.',
      'Edible is a word for food, so an edible leaf can be eaten.',
      '“aud” is about hearing, as in audio, and a whisper is a sound.',
      'To reverse is to turn the other way, so it can be worn inside out.',
    ], clues: [
      'When you flex your arm, your elbow moves.',
      'A porter at a hotel takes your bags from place to place.',
      'Mushrooms from the shop are edible, so we cook them for tea.',
      'An audience sits in a hall to listen.',
      'When a car goes in reverse, it goes the other way.',
    ] },
    { id: 'able-word', ask: 'Which word fits?', tip: 'Find the clue words in the sentence. Then cover each ending and see which action matches.', lines: [
      'The china cup is __, so hold it gently.|breakable|washable|drinkable',
      'The big chair was soft and __.|comfortable|breakable|invisible',
      'Only taste a berry if an adult says it is __.|edible|visible|flexible',
      'We couldn’t see the tūī, but its song was __.|audible|edible|visible',
      'The faded sign was no longer __.|readable|edible|drinkable',
    ], whys: [
      'The word “gently” shows the cup could break.',
      'A soft chair feels good to sit in, so it is comfortable.',
      'You taste food, and edible means safe to eat.',
      'The tūī could not be seen but could be heard, so its song was audible.',
      'A faded sign is hard to read, so it is no longer readable.',
    ] },
    { id: 'ure-word', ask: 'Which word fits?', tip: 'Cover each ending. Does the first part remind you of a word? Match it to the sentence.', lines: [
      'Mum took my __ to see if I was sick.|temperature|furniture|sculpture',
      'Stir the cake __ until it is smooth.|mixture|moisture|picture',
      'The art gallery has a huge stone __.|sculpture|departure|moisture',
      'Check the board for our __ time.|departure|adventure|nature',
      'Beds and desks are kinds of __.|furniture|sculpture|mixture',
      'The soil still holds some __ after rain.|moisture|pleasure|picture',
    ], whys: [
      'Being sick can make you hot, so Mum checks your temperature.',
      'Things that are stirred and mixed together make a mixture.',
      'A stone artwork in a gallery is a sculpture. Sculptors carve stone.',
      'To depart is to leave, so your departure time is when you leave.',
      'Beds and desks are things we use in rooms, called furniture.',
      'Moist means a little wet, and rain leaves moisture in the soil.',
    ] },
    { id: 'add-ure', ask: '', tip: 'Add the ending to each choice and listen for a real word.', lines: [
      'Which word can take “ure” on the end?|fail|jump|sing',
      'Which word can take “ure” on the end?|moist|damp|wet',
      'Which word can take “ure” on the end?|depart|arrive|leave',
      'Which word can take “able” on the end?|comfort|happy|chair',
      'Which word can take “able” on the end?|wash|soap|tall',
    ], whys: [
      'Failure is a real word, made from fail and “ure”.',
      'Moisture is a real word, made from moist and “ure”.',
      'Departure is a real word, made from depart and “ure”.',
      'Comfortable is a real word, made from comfort and “able”.',
      'Washable is a real word that means able to be washed.',
    ] },
    { id: 'noun-from', ask: 'Which word fits?', tip: 'You need a naming word, not a doing or describing word. Try “a” or “some” in front.', lines: [
      'We waved at the time of their __.|departure|depart|departed',
      'It gives me great __ to meet you.|pleasure|please|pleasing',
      'The bike trip ended in __ when the chain broke.|failure|fail|failed',
      'A diver feels a lot of __ deep down.|pressure|press|pressed',
      'The cold bottle was covered in __.|moisture|moist|moisten',
    ], whys: [
      '“their” needs a naming word after it, and departure names the leaving.',
      '“great” describes a naming word, and pleasure names the glad feeling.',
      '“ended in” needs a naming word, and failure names what went wrong.',
      '“a lot of” needs a naming word, and pressure names the pushing.',
      '“covered in” needs a naming word, and moisture names the wetness.',
    ] },
  ],
};
