import type { BankSkill } from './bank';


export const START_END: BankSkill = {
  id: 'start-end',
  help: { title: 'Start with a capital, end with a mark', steps: ['Sentences and names start with a capital letter.', 'A telling sentence ends with a full stop.', 'A question ends with a question mark.'] },
  types: [
    { id: 'question', ask: '', sound: true, tip: 'Is someone asking something and waiting for an answer?', lines: [
      '“Where are you going” What goes at the end?|?|.|,',
      '“What is your name” What goes at the end?|?|.|,',
      '“Can I have a turn” What goes at the end?|?|.|,',
      '“How old is your dog” What goes at the end?|?|.|,',
      '“Who ate the last plum” What goes at the end?|?|.|,',
      '“Why is the sea salty” What goes at the end?|?|.|,',
    ], why: 'It asks for an answer, and a question ends with a question mark.' },
    { id: 'full-stop', ask: '', sound: true, tip: 'Is it telling you something, or asking you something?', lines: [
      '“My cat likes to nap” What goes at the end?|.|?|,',
      '“We had toast for breakfast” What goes at the end?|.|?|,',
      '“I can ride a bike” What goes at the end?|.|?|,',
      '“Our class has a pet fish” What goes at the end?|.|?|,',
      '“Mia lives near the beach” What goes at the end?|.|?|,',
      '“The ducks swam in a line” What goes at the end?|.|?|,',
    ], why: 'It tells you something and asks nothing, so it ends with a full stop.' },
    { id: 'excited', ask: '', sound: true, tip: 'A shout or a big feeling, like joy or surprise, ends with an exclamation mark. Say it out loud.', lines: [
      '“Hooray, we won” What goes at the end?|!|?|,',
      '“What a huge wave” What goes at the end?|!|?|,',
      '“Wow, that was amazing” What goes at the end?|!|?|,',
      '“What a great idea” What goes at the end?|!|?|,',
      '“Yay, it is home time” What goes at the end?|!|?|,',
    ], whys: [
      '“Hooray” is a happy shout about winning, so it takes an exclamation mark.',
      'It shows surprise at how big the wave is. It is not asking anything.',
      '“Wow” shows a big feeling of surprise, so it takes an exclamation mark.',
      'It bursts out with delight about the idea. It does not ask a question.',
      '“Yay” is a shout of joy, so it takes an exclamation mark.',
    ] },
    { id: 'first-word', ask: '', sound: true, tip: 'Which word starts the sentence?', lines: [
      '“we went home on Friday.” Which word needs a capital letter?|we|went|home',
      '“the dog chased a ball.” Which word needs a capital letter?|the|dog|ball',
      '“my shoes are wet.” Which word needs a capital letter?|my|shoes|wet',
      '“our team scored a goal.” Which word needs a capital letter?|our|team|goal',
      '“after lunch we read books.” Which word needs a capital letter?|after|lunch|books',
    ], why: 'It is the first word of the sentence, and every sentence starts with a capital letter.' },
    { id: 'names', ask: '', sound: true, tip: 'Look for what one person or place is called. A word with “my” or “the” in front is usually not a name.', lines: [
      '“My friend mia has a dog.” Which word needs a capital letter?|mia|friend|dog',
      '“We took the ferry to picton.” Which word needs a capital letter?|picton|ferry|took',
      '“The new boy is called sione.” Which word needs a capital letter?|sione|boy|called',
      '“My nana lives in napier.” Which word needs a capital letter?|napier|nana|lives',
      '“I sit next to tama at school.” Which word needs a capital letter?|tama|school|next',
      '“Our holiday in rotorua was fun.” Which word needs a capital letter?|rotorua|holiday|fun',
    ], whys: [
      '“Mia” is what this friend is called, so it is a name.',
      '“Picton” is the name of one town, so it needs a capital.',
      '“Sione” is what the new boy is called, so it is his name.',
      '“Napier” is the name of one city. Here “nana” has “My” in front, so it is not used as a name.',
      '“Tama” is the name of the person you sit next to.',
      '“Rotorua” is the name of one city, so it needs a capital.',
    ] },
    { id: 'days', ask: '', sound: true, tip: 'Days, months and the word “I” always take a capital letter.', lines: [
      '“On monday we have swimming.” Which word needs a capital letter?|monday|we|swimming',
      '“My birthday is in june.” Which word needs a capital letter?|june|birthday|is',
      '“Dad and i made a cake.” Which word needs a capital letter?|i|made|cake',
      '“We have no school on sunday.” Which word needs a capital letter?|sunday|school|have',
      '“It gets very cold in july.” Which word needs a capital letter?|july|cold|gets',
      '“Today i lost a tooth.” Which word needs a capital letter?|i|lost|tooth',
    ], whys: [
      '“Monday” is a day of the week, and days take a capital.',
      '“June” is a month, and months take a capital.',
      'The word “I” is always a capital, even in the middle of a sentence.',
      '“Sunday” is a day of the week, and days take a capital.',
      '“July” is a month, and months take a capital.',
      'The word “I” is always a capital, wherever it is.',
    ] },
    { id: 'telling', ask: '', sound: true, tip: 'Check both ends of the sentence: how it starts and how it stops.', lines: [
      'Which one is written correctly?|My dog is big.|my dog is big.|My dog is big',
      'Which one is written correctly?|We like to sing.|we like to sing.|We like to sing',
      'Which one is written correctly?|The sun is hot.|the sun is hot.|The sun is hot',
      'Which one is written correctly?|I have a red hat.|i have a red hat.|I have a red hat',
      'Which one is written correctly?|She can swim fast.|she can swim fast.|She can swim fast',
    ], why: 'It starts with a capital letter and ends with a full stop. The others miss one of those.' },
    { id: 'asking', ask: '', sound: true, tip: 'It is a question. Check the first letter and the last mark.', lines: [
      'Which one is written correctly?|Is it lunch time?|Is it lunch time.|is it lunch time?',
      'Which one is written correctly?|Can you see me?|Can you see me.|can you see me?',
      'Which one is written correctly?|Where is my sock?|Where is my sock.|where is my sock?',
      'Which one is written correctly?|Do you like plums?|Do you like plums.|do you like plums?',
      'Which one is written correctly?|Are we there yet?|Are we there yet.|are we there yet?',
    ], why: 'A question needs a capital letter at the start and a question mark at the end.' },
  ],
};
