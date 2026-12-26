import type { BankSkill } from './bank';

const PHRASE = 'a phrase|a clause';
const CLAUSE = 'a clause|a phrase';

export const CLAUSE_PHRASE: BankSkill = {
  id: 'clause-phrase',
  help: { title: 'A clause has a who and a doing word', steps: ['Look for someone or something.', 'Look for what they do or are.', 'A clause has both. A phrase does not.'] },
  types: [
    { id: 'place', ask: '', tip: 'These words tell where. Is anyone doing something in them?', lines: [
      `Is “under the bridge” a phrase or a clause?|${PHRASE}`,
      `Is “behind the shed” a phrase or a clause?|${PHRASE}`,
      `Is “at the bottom of the hill” a phrase or a clause?|${PHRASE}`,
      `Is “beside the old wharf” a phrase or a clause?|${PHRASE}`,
      `Is “across the muddy field” a phrase or a clause?|${PHRASE}`,
    ], why: 'These words only tell where. Nobody in them does or is anything, so there is no clause.' },
    { id: 'joined', ask: '', tip: 'Look past the first word. Is there a who, and a word saying what they do or are?', lines: [
      `Is “because we were late” a phrase or a clause?|${CLAUSE}`,
      `Is “when the whistle blew” a phrase or a clause?|${CLAUSE}`,
      `Is “if the sun comes out” a phrase or a clause?|${CLAUSE}`,
      `Is “while Mum was cooking” a phrase or a clause?|${CLAUSE}`,
      `Is “until the rain stops” a phrase or a clause?|${CLAUSE}`,
      `Is “although I am small” a phrase or a clause?|${CLAUSE}`,
    ], whys: [
      '“we” is the who and “were” says what they were.',
      '“the whistle” is the thing and “blew” is what it did.',
      '“the sun” is the thing and “comes out” is what it does.',
      '“Mum” is the who and “was cooking” is what she was doing.',
      '“the rain” is the thing and “stops” is what it does.',
      '“I” is the who and “am” says what I am.',
    ] },
    { id: 'short', ask: '', tip: 'It is only a few words. Do they say who did something?', lines: [
      `Is “the dog barked” a phrase or a clause?|${CLAUSE}`,
      `Is “Hana sings” a phrase or a clause?|${CLAUSE}`,
      `Is “we packed our bags” a phrase or a clause?|${CLAUSE}`,
      `Is “the kite flew away” a phrase or a clause?|${CLAUSE}`,
      `Is “my tooth fell out” a phrase or a clause?|${CLAUSE}`,
    ], whys: [
      '“the dog” is the who and “barked” is the doing word.',
      '“Hana” is the who and “sings” is the doing word.',
      '“we” is the who and “packed” is the doing word.',
      '“the kite” is the thing and “flew” is the doing word.',
      '“my tooth” is the thing and “fell” is the doing word.',
    ] },
    { id: 'naming', ask: '', tip: 'It can be long and still have no doing word. Check for one.', lines: [
      `Is “a very big hairy spider” a phrase or a clause?|${PHRASE}`,
      `Is “my friend’s new green bike” a phrase or a clause?|${PHRASE}`,
      `Is “the tall girl in the blue hat” a phrase or a clause?|${PHRASE}`,
      `Is “a basket of fresh red apples” a phrase or a clause?|${PHRASE}`,
      `Is “two fluffy yellow ducklings” a phrase or a clause?|${PHRASE}`,
    ], why: 'These words only name and describe something. No word says what it does or is.' },
    { id: 'pick-clause', ask: '', tip: 'Find the choice with a who and a doing word.', lines: [
      'Which one is a clause?|when the bell rang|after the bell|at the front door',
      'Which one is a clause?|as the tide came in|near the high tide|along the sandy beach',
      'Which one is a clause?|because Tama laughed|because of the joke|with a loud laugh',
      'Which one is a clause?|before we ate lunch|before lunch time|in our lunch boxes',
      'Which one is a clause?|the waka glided past|past the green island|a long wooden waka',
    ], whys: [
      '“the bell” has the doing word “rang”.',
      '“the tide” has the doing words “came in”.',
      '“Tama” has the doing word “laughed”.',
      '“we” has the doing word “ate”.',
      '“the waka” has the doing word “glided”.',
    ] },
    { id: 'pick-phrase', ask: '', tip: 'Two choices have a who and say what it does or is. Find the one that does not.', lines: [
      'Which one is a phrase?|during the big game|when we won the game|the crowd cheered',
      'Which one is a phrase?|on top of the fridge|the cat climbed up|where the cat sleeps',
      'Which one is a phrase?|after the heavy rain|after the rain stopped|the river rose',
      'Which one is a phrase?|with a shiny red bell|the bell is red|as the bell rings',
      'Which one is a phrase?|at the school gate|where Dad waits|the gate squeaked',
    ], whys: [
      '“during the big game” only tells when. Nobody in it does anything.',
      '“on top of the fridge” only tells where. It has no doing word.',
      '“after the heavy rain” only tells when. “rain” names a thing here.',
      '“with a shiny red bell” only describes. No word says what it does or is.',
      '“at the school gate” only tells where. Nobody does anything in it.',
    ] },
    { id: 'in-sentence', ask: 'Which words are a clause?', tip: 'Test each choice on its own. Does it have a who and a doing word?', lines: [
      '“After lunch, we played until the bell rang.”|until the bell rang|After lunch|until the bell',
      '“In the morning, Mia fed the hens.”|Mia fed the hens|In the morning|the hens',
      '“Before the show, the lights went out.”|the lights went out|Before the show|the lights',
      '“Sione hid under the bed during the game.”|Sione hid under the bed|during the game|under the bed',
      '“With a big grin, Ana opened the box.”|Ana opened the box|With a big grin|the box',
    ], whys: [
      '“the bell rang” gives a thing and what it did.',
      '“Mia” is the who and “fed” is the doing word.',
      '“the lights” are the things and “went out” is what they did.',
      '“Sione” is the who and “hid” is the doing word.',
      '“Ana” is the who and “opened” is the doing word.',
    ] },
    { id: 'make-clause', ask: 'Which words would make a clause?', tip: 'You need a doing word to go with the who in front of the gap.', lines: [
      'when the baby __|woke up|in the cot|and the cat',
      'because my sock __|has a hole|with a hole|on my foot',
      'if our team __|scores again|in red shirts|on the field',
      'the old gate __|creaked loudly|by the road|with rusty bits',
      'while the soup __|was bubbling|in the big pot|for our tea',
    ], whys: [
      '“the baby” needs something to do, and “woke up” is a doing word.',
      '“my sock” needs a word saying what it does or has, and that is “has”.',
      '“our team” needs something to do, and “scores” is a doing word.',
      '“the old gate” needs something to do, and “creaked” is a doing word.',
      '“the soup” needs something to do, and “was bubbling” gives it that.',
    ] },
  ],
};
