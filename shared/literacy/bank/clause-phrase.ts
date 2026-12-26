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
    ] },
    { id: 'joined', ask: '', tip: 'Look past the first word. Is there a who and a doing word after it?', lines: [
      `Is “because we were late” a phrase or a clause?|${CLAUSE}`,
      `Is “when the whistle blew” a phrase or a clause?|${CLAUSE}`,
      `Is “if the sun comes out” a phrase or a clause?|${CLAUSE}`,
      `Is “while Mum was cooking” a phrase or a clause?|${CLAUSE}`,
      `Is “until the rain stops” a phrase or a clause?|${CLAUSE}`,
      `Is “although I am small” a phrase or a clause?|${CLAUSE}`,
    ] },
    { id: 'short', ask: '', tip: 'It is only a few words. Do they say who did something?', lines: [
      `Is “the dog barked” a phrase or a clause?|${CLAUSE}`,
      `Is “Hana sings” a phrase or a clause?|${CLAUSE}`,
      `Is “we packed our bags” a phrase or a clause?|${CLAUSE}`,
      `Is “the kite flew away” a phrase or a clause?|${CLAUSE}`,
      `Is “my tooth fell out” a phrase or a clause?|${CLAUSE}`,
    ] },
    { id: 'naming', ask: '', tip: 'It can be long and still have no doing word. Check for one.', lines: [
      `Is “a very big hairy spider” a phrase or a clause?|${PHRASE}`,
      `Is “my friend’s new green bike” a phrase or a clause?|${PHRASE}`,
      `Is “the tall girl in the blue hat” a phrase or a clause?|${PHRASE}`,
      `Is “a basket of fresh red apples” a phrase or a clause?|${PHRASE}`,
      `Is “two fluffy yellow ducklings” a phrase or a clause?|${PHRASE}`,
    ] },
    { id: 'pick-clause', ask: '', tip: 'Find the choice with a who and a doing word.', lines: [
      'Which one is a clause?|when the bell rang|after the bell|at the front door',
      'Which one is a clause?|as the tide came in|near the high tide|along the sandy beach',
      'Which one is a clause?|because Tama laughed|because of the joke|with a loud laugh',
      'Which one is a clause?|before we ate lunch|before lunch time|in our lunch boxes',
      'Which one is a clause?|the waka glided past|past the green island|a long wooden waka',
    ] },
    { id: 'pick-phrase', ask: '', tip: 'Two choices say who did something. Find the one that does not.', lines: [
      'Which one is a phrase?|during the big game|when we won the game|the crowd cheered',
      'Which one is a phrase?|on top of the fridge|the cat climbed up|where the cat sleeps',
      'Which one is a phrase?|after the heavy rain|after the rain stopped|the river rose',
      'Which one is a phrase?|with a shiny red bell|the bell is red|as the bell rings',
      'Which one is a phrase?|at the school gate|where Dad waits|the gate squeaked',
    ] },
    { id: 'in-sentence', ask: 'Which words are a clause?', tip: 'Test each choice on its own. Does it have a who and a doing word?', lines: [
      '“After lunch, we played until the bell rang.”|until the bell rang|After lunch|until the bell',
      '“In the morning, Mia fed the hens.”|Mia fed the hens|In the morning|the hens',
      '“Before the show, the lights went out.”|the lights went out|Before the show|the lights',
      '“Sione hid under the bed during the game.”|Sione hid under the bed|during the game|under the bed',
      '“With a big grin, Ana opened the box.”|Ana opened the box|With a big grin|the box',
    ] },
    { id: 'make-clause', ask: 'Which words would make a clause?', tip: 'You need a doing word to go with the who in front of the gap.', lines: [
      'when the baby __|woke up|in the cot|and the cat',
      'because my sock __|has a hole|with a hole|on my foot',
      'if our team __|scores again|in red shirts|on the field',
      'the old gate __|creaked loudly|by the road|with rusty bits',
      'while the soup __|was bubbling|in the big pot|for our tea',
    ] },
  ],
};
