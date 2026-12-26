import type { BankSkill } from '../bank';

/** RS.6M.WRD.PRT.P3: Where a sentence starts and ends */
export const SENTENCE_START_END: BankSkill = {
  id: 'sentence-start-end',
  help: { title: 'Find each sentence', steps: ['A sentence starts with a capital letter.', 'A sentence stops at the full stop.'] },
  types: [
    { id: 'count-two', ask: 'How many sentences are there?', tip: 'Count the full stops.', lines: [
      'I see a cat. It is big.|2|1|3',
      'The sun is up. I am hot.|2|1|3',
      'Dad has a hat. It is red.|2|1|3',
      'We ran. We fell.|2|1|3',
      'The dog is wet. It had a swim.|2|1|3',
    ], why: 'There are two full stops. Each one ends a sentence.' },
    { id: 'count-mixed', ask: 'How many sentences are there?', tip: 'Count the full stops.', lines: [
      'The pig is in the mud.|1|2|3',
      'I can hop and skip.|1|2|3',
      'Sam sat. Pip sat. I sat.|3|1|2',
      'It is hot. I am hot. Get the hat.|3|1|2',
      'My red bus is on the mat.|1|2|3',
    ], whys: [
      'There is one full stop. So it is one sentence.',
      'There is just one full stop, at the end.',
      'There are three full stops. So there are three sentences.',
      'There are three full stops. Each ends a sentence.',
      'There is one full stop. So it is one sentence.',
    ] },
    { id: 'first-word', ask: 'Which word starts the sentence?', tip: 'Look for the capital letter.', lines: [
      'The hen is in the pen.|The|hen|pen',
      'My mum is at the shop.|My|mum|shop',
      'We can run to the big tree.|We|run|tree',
      'Dogs like to dig.|Dogs|like|dig',
      'She has a red cup.|She|red|cup',
    ], whys: [
      '“The” has the capital letter and comes first.',
      '“My” has the capital letter and comes first.',
      '“We” has the capital letter and comes first.',
      '“Dogs” has the capital letter and comes first.',
      '“She” has the capital letter and comes first.',
    ] },
    { id: 'last-word', ask: 'Which word ends the sentence?', tip: 'Look for the full stop.', lines: [
      'The cat sat on my lap.|lap|cat|The',
      'I can see a ship.|ship|see|I',
      'We had jam on a bun.|bun|jam|We',
      'Ben is in the bath.|bath|Ben|in',
      'The frog can jump.|jump|frog|The',
    ], whys: [
      'The full stop comes just after “lap”.',
      'The full stop comes just after “ship”.',
      'The full stop comes just after “bun”.',
      'The full stop comes just after “bath”.',
      'The full stop comes just after “jump”.',
    ] },
    { id: 'second-start', ask: 'Which word starts the next sentence?', tip: 'Go past the full stop. Look for the next capital letter.', lines: [
      'I have a pet. He is a dog.|He|pet|dog',
      'We got wet. Mum got a towel.|Mum|wet|towel',
      'The bus is here. Get on.|Get|bus|here',
      'I fell. My leg is sore.|My|fell|sore',
      'The bird is up. It can sing.|It|bird|sing',
    ], whys: [
      '“He” has a capital, just after the full stop.',
      '“Mum” has a capital, just after the full stop.',
      '“Get” has a capital, just after the full stop.',
      '“My” has a capital, just after the full stop.',
      '“It” has a capital, just after the full stop.',
    ] },
    { id: 'what-mark', ask: '', tip: 'Does it ask about the start or the end? Look there.', lines: [
      '“I like fish.” What is at the end?|a full stop|a capital letter|a space',
      '“The hen ran.” What is at the end?|a full stop|a capital letter|a number',
      '“We can swim.” What is at the start?|a capital letter|a full stop|a small letter',
      '“He has a van.” What is at the start?|a capital letter|a full stop|a number',
      '“My cat is fat.” What is at the start?|a capital letter|a full stop|a space',
    ], whys: [
      'The little dot at the end is a full stop.',
      'The little dot at the end is a full stop.',
      'The sentence starts with a big “W”.',
      'The sentence starts with a big “H”.',
      'The sentence starts with a big “M”.',
    ] },
    { id: 'which-right', ask: 'Which one is a sentence?', tip: 'It needs a capital letter and a full stop.', lines: [
      'Look at the start and the end.|The cat ran.|the cat ran.|The cat ran',
      'Check both ends.|I am six.|i am six.|I am six',
      'Find the capital and the full stop.|We had fun.|we had fun|We had fun',
      'Look at the first letter and the last mark.|My bag is red.|my bag is red.|My bag is red',
      'Which one is all right?|Dad can cook.|dad can cook.|Dad can cook',
    ], why: 'It has a capital first and a full stop last.' },
    { id: 'stop-goes', ask: 'Where does the first full stop go?', tip: 'Read it aloud. Find the next capital. Stop just before it.', lines: [
      'The cat is up It is on the bed.|after up|after is|after cat',
      'I ran home Mum was there.|after home|after ran|after was',
      'We have a pup He is big.|after pup|after have|after is',
      'The bug is red It has spots.|after red|after bug|after has',
      'Tia can swim She is fast.|after swim|after Tia|after is',
    ], whys: [
      '“It” has a capital, so a new sentence starts there.',
      '“Mum” starts a new idea. “I ran home” is finished.',
      '“He” has a capital, so a new sentence starts there.',
      '“It” has a capital, so a new sentence starts there.',
      '“She” has a capital, so a new sentence starts there.',
    ] },
  ],
};
