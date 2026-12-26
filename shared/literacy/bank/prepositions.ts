import type { BankSkill } from './bank';

/** NZC English 2026 p. 69: Prepositions */
export const PREPOSITIONS: BankSkill = {
  id: 'prepositions',
  help: { title: 'Where or when is it?', steps: ['A preposition shows how a noun fits with the rest of the sentence.', 'Many tell where: under, behind, between.', 'Some tell when: before, after, during.'] },
  types: [
    { id: 'meaning', ask: '', tip: 'Think of under in under the bed.', lines: [
      'What do many prepositions tell you?|where or when|who|how many',
      'Which word is a preposition?|under|jump|green',
      'Which word is a preposition?|between|dance|happy',
      'Which word is a preposition?|during|lunch|eat',
      '“in the box” Which word is the preposition?|in|the|box',
    ], whys: [
      'Words like under tell where, and words like during tell when.',
      '“under” tells where, as in under the bed.',
      '“between” tells where, as in between two trees.',
      '“during” tells when, as in during lunch.',
      '“in” tells where, and “the box” finishes the phrase.',
    ] },
    { id: 'find', ask: 'Which word is a preposition?', tip: 'Look for the word that starts the part telling where or when.', lines: [
      '“The cat hid under the bed.”|under|hid|bed',
      '“A bee landed on my arm.”|on|landed|arm',
      '“We talked during the film.”|during|talked|film',
      '“She stood beside the gate.”|beside|stood|gate',
      '“They left before lunch.”|before|left|lunch',
    ], whys: [
      '“under” tells where the cat hid.',
      '“on” tells where the bee landed.',
      '“during” tells when we talked.',
      '“beside” tells where she stood.',
      '“before” tells when they left.',
    ] },
    { id: 'time-gap', ask: 'Which preposition fits?', tip: 'We say in a month, on a day and at a clock time.', lines: [
      'We have netball __ Monday.|on|at|in',
      'The bus comes __ eight o’clock.|at|on|in',
      'My birthday is __ March.|in|on|at',
      'School starts __ 9.00 a.m.|at|in|on',
      'We fly out __ Friday.|on|in|at',
    ], whys: [
      'Days take “on”.',
      'Clock times take “at”.',
      'Months take “in”.',
      'Clock times take “at”.',
      'Days take “on”.',
    ] },
    { id: 'place-gap', ask: 'Which preposition fits?', tip: 'Picture where it is.', lines: [
      'The fish swam __ the pond.|in|on|between',
      'Tia sat __ her two best friends.|between|under|into',
      'A picture hangs __ the wall.|on|in|under',
      'The mole dug a tunnel __ the ground.|under|above|between',
      'The plane went up until it was __ the clouds.|above|under|between',
    ], whys: [
      'The water is all around the fish.',
      'There is a friend on each side.',
      'The picture touches the wall.',
      'A tunnel goes below the ground.',
      'The plane was higher than the clouds.',
    ] },
    { id: 'move-gap', ask: 'Which preposition fits?', tip: 'Picture which way it goes.', lines: [
      'The train went __ the tunnel and out the end.|through|on|under',
      'The horse jumped __ the fence.|over|between|in',
      'The frog hopped __ the pond with a splash.|into|above|during',
      'We walked __ the road to the other side.|across|between|during',
      'She climbed __ the ladder to reach the roof.|up|down|under',
    ], whys: [
      'It went in one end and out the other.',
      'The horse went from one side to the other in the air.',
      'The splash shows it ended up in the water.',
      'Going from one side of a road to the other is going across it.',
      'The roof is high.',
    ] },
    { id: 'tells', ask: '', tip: 'Read the words after it. Do they name a place or a time?', lines: [
      '“The keys fell behind the couch.” What does “behind” tell you?|where they fell|when they fell|who dropped them',
      '“We swam after school.” What does “after” tell you?|when we swam|where we swam|who swam',
      '“The hen sat on her eggs.” What does “on” tell you?|where the hen sat|when the hen sat|why the hen sat',
      '“It snowed during the night.” What does “during” tell you?|when it snowed|where it snowed|why it snowed',
      '“Dad parked near the shop.” What does “near” tell you?|where Dad parked|when Dad parked|how Dad parked',
    ], whys: [
      '“behind the couch” is a place.',
      '“after school” is a time.',
      '“on her eggs” is a place.',
      '“during the night” is a time.',
      '“near the shop” is a place.',
    ] },
    { id: 'phrase', ask: '', tip: 'A phrase like this starts with the preposition and ends with a noun.', lines: [
      '“The dog slept beside the fire.” Which part starts with a preposition?|beside the fire|the dog slept|slept beside',
      '“In the morning, we fished.” Which part starts with a preposition?|In the morning|we fished|morning, we',
      '“My ball rolled down the hill.” Which part starts with a preposition?|down the hill|my ball|ball rolled',
      '“The girl with red boots won.” Which part starts with a preposition?|with red boots|the girl|boots won',
      '“We waited until noon.” Which part starts with a preposition?|until noon|we waited|waited until',
    ], whys: [
      '“beside” is the preposition, and it leads to the noun “fire”.',
      '“In” is the preposition, and it leads to the noun “morning”.',
      '“down” is the preposition, and it leads to the noun “hill”.',
      '“with” is the preposition, and it leads to the noun “boots”.',
      '“until” is the preposition, and it leads to the noun “noon”.',
    ] },
    { id: 'opposite', ask: 'Which preposition means the opposite?', tip: 'Picture one place, then the other.', lines: [
      'above|below|over|near',
      'before|after|during|until',
      'inside|outside|into|between',
      'up the stairs|down|over|along',
      'in front of|behind|beside|near',
    ], whys: [
      'If I am above you, you are below me.',
      'Lunch is after morning tea, so morning tea is before lunch.',
      'You are inside the house or outside it.',
      'You go up the stairs, then down them.',
      'If I am in front of you, you are behind me.',
    ] },
  ],
};
