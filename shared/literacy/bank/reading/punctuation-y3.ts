import type { BankSkill } from '../bank';

/** RS.Y3.WRD.PRT.P1: Brackets and other punctuation */
export const PUNCTUATION_Y3: BankSkill = {
  id: 'punctuation-y3',
  help: { title: 'Each mark has a job', steps: ['Brackets hold extra information.', 'Commas show a pause, or split up a list.', 'Speech marks show the exact words that were said.'] },
  types: [
    { id: 'brackets', ask: '', tip: 'Read the words in the brackets. What do they tell you?', lines: [
      '“Our dog (a huge one) ate the pie.” What do the brackets hold?|extra information|a question|someone talking',
      '“The kiwi (a bird) cannot fly.” Why are there brackets around “a bird”?|to add a fact|to show a shout|to end it',
      '“Mr Tau (our coach) was late.” What do the brackets tell you?|who Mr Tau is|why he was late|what he said',
      '“Bring a coat (it may rain).” What do the brackets tell you?|why to bring it|where to go|who is coming',
      '“Ana (aged nine) won the race.” What do the brackets tell you?|how old Ana is|how far she ran|what she won',
    ], whys: [
      '“A huge one” adds more about the dog.',
      '“A bird” is an extra fact about the kiwi.',
      '“Our coach” tells who Mr Tau is.',
      '“It may rain” gives the reason to bring a coat.',
      '“Aged nine” tells Ana’s age.',
    ] },
    { id: 'take-out', ask: 'Which words can you take out?', tip: 'Which part is extra?', lines: [
      'The tūī (a noisy bird) woke me.|a noisy bird|woke me|The tūī',
      'My aunty (the tall one) is a pilot.|the tall one|is a pilot|My aunty',
      'We ate kūmara (sweet potato) for tea.|sweet potato|We ate|for tea',
      'The match (which we lost) was fun.|which we lost|was fun|The match',
      'Lake Taupō (the biggest lake) is deep.|the biggest lake|is deep|Lake Taupō',
    ], whys: [
      '“A noisy bird” is extra. “The tūī woke me” still works.',
      '“The tall one” is extra. “My aunty is a pilot” still works.',
      '“Sweet potato” only explains kūmara, so it can go.',
      '“Which we lost” is extra. “The match was fun” still works.',
      '“The biggest lake” is extra. “Lake Taupō is deep” still works.',
    ] },
    { id: 'comma-list', ask: '', tip: 'Count the things or words. A comma or “and” can split them.', lines: [
      '“We need rope, tape, glue and card.” How many things do we need?|4|3|2',
      '“Pack socks, a hat and boots.” Why is there a comma after socks?|to split up a list|to show talking|to add a fact',
      '“She was cold, wet and tired.” How many words tell how she felt?|3|2|1',
      '“We ate chicken, soup and bread.” How many foods were there?|3|2|4',
      '“We ate chicken soup and bread.” How many foods were there?|2|3|4',
    ], whys: [
      'Rope, tape, glue and card make four things.',
      'The comma keeps “socks” and “a hat” apart in the list.',
      '“Cold”, “wet” and “tired” are three words for how she felt.',
      'Chicken, soup and bread are three foods.',
      'With no comma, “chicken soup” is one food, and bread is the other.',
    ] },
    { id: 'comma-start', ask: '', tip: 'The comma shows where the main part begins.', lines: [
      '“When the rain stopped, we went out.” What does the comma show?|a pause between two parts|a list|a question',
      '“After the show, Dad bought chips.” Which words come before the pause?|After the show|Dad bought chips',
      '“However, the door was locked.” What does the comma tell you to do?|pause|stop for good|ask',
      '“If you see a wasp, stay still.” Where is the pause?|after wasp|after see|after stay',
      '“Slowly, the gate opened.” Where is the pause?|after Slowly|after gate|after opened',
    ], whys: [
      'The comma splits the “when” part from the main part.',
      'The comma comes right after “After the show”.',
      'A comma is only a short rest, so you read on.',
      'The comma comes just after “wasp”.',
      'The comma comes just after “Slowly”.',
    ] },
    { id: 'speech', ask: '', tip: 'Speech marks hold exact words. Check who says them, and how.', lines: [
      '“Who’s there?” whispered Tia. What do the speech marks show?|the exact words Tia said|what Tia thinks of it|a title',
      'Dad told us to hurry. Why are there no speech marks?|They aren’t his exact words.|Dad was quiet.|It is a question.',
      '“Stop!” yelled Max. Why is the ! inside the speech marks?|Max yelled that word.|Max is a name.|The story ended.',
      '“It’s late,” said Mum, “so let’s go.” Who says “so let’s go”?|Mum|someone else',
      '“Ready?” asked Pita. “Yes,” said Jo. Why is there a ? after Ready?|Pita is asking.|Jo is asking.|Pita is cross.',
    ], whys: [
      'The marks hold “Who’s there?”, which is what Tia whispered.',
      'The sentence only reports what Dad wanted, not the words he used.',
      'The mark belongs to the word Max shouted.',
      'The speaker is still Mum, who carries on after “said Mum”.',
      '“Ready?” is Pita’s question, as “asked Pita” shows.',
    ] },
    { id: 'question-exclaim', ask: '', quiet: true, tip: 'Is it asking, or is it a strong feeling?', lines: [
      '“You ate it all?” What does the ? tell you?|The speaker wants to know.|The speaker is sure.|It is a list.',
      '“You ate it all!” What does the ! tell you?|There is a strong feeling.|It is a question.|It is a list.',
      '“What a goal!” Is this a question?|no|yes',
      '“Isn’t it lovely?” Which mark shows that this is a question?|?|’|“',
      '“Watch out!” How would you read this out loud?|quickly and loudly|softly and slowly|like a question',
    ], whys: [
      'The mark turns the words into a question to check.',
      'The mark shows surprise or another strong feeling.',
      'It ends with “!” and cheers a goal. It asks nothing.',
      'The mark at the very end is the question mark.',
      'A warning needs to be heard fast, so say it loud.',
    ] },
    { id: 'pick-mark', ask: 'Which marks fit in the gap?', quiet: true, tip: 'Is it asking, shouting, listing, adding extra, or ending a telling?', lines: [
      'Our cat, Socks__ is grey.|,|?|!',
      '“Can I come__” asked Rosa.|?|,|.',
      '“Look at that__” shouted Kahu.|!|,|?',
      'We saw ducks, swans__ geese and gulls.|,|.|?',
      'Then the lights went out__ Nobody moved.|.|,|?',
    ], whys: [
      '“Socks” is the cat’s name, set off by a comma on each side.',
      'Rosa asked, so the words are a question.',
      'Kahu shouted, so the words need a strong mark.',
      'Swans is one thing in a list of birds.',
      '“Then the lights went out” is a full telling sentence.',
    ] },
    { id: 'whats-the-job', ask: '', quiet: true, tip: 'Make up a sentence that needs this job. What would you write?', lines: [
      'Which marks hold extra information?|( )|“ ”|? !',
      'Which marks show the exact words someone said?|“ ”|( )|, ,',
      'Which mark splits up the things in a list?|,|?|!',
      'Which mark ends a sentence that asks?|?|!|,',
      'Which mark shows a strong feeling?|!|,|?',
    ], whys: [
      'Brackets go around extra information.',
      'Speech marks go around the exact words.',
      'Commas keep the things in a list apart.',
      'A question mark ends a sentence that asks.',
      'An exclamation mark shows a strong feeling.',
    ] },
  ],
};
