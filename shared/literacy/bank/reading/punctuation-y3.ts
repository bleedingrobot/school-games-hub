import type { BankSkill } from '../bank';

/** RS.Y3.WRD.PRT.P1: Brackets and other punctuation */
export const PUNCTUATION_Y3: BankSkill = {
  id: 'punctuation-y3',
  help: { title: 'Each mark has a job', steps: ['Brackets hold extra information.', 'Commas show a pause, or split up a list.', 'Speech marks show the exact words that were said.'] },
  types: [
    { id: 'brackets', ask: '', tip: 'Take out the words in the brackets. The sentence still works.', lines: [
      '“Our dog (a huge one) ate the pie.” What do the brackets hold?|extra information|a question|someone talking',
      '“The kiwi (a bird) cannot fly.” Why are there brackets around “a bird”?|to add a fact|to show a shout|to end it',
      '“Mr Tau (our coach) was late.” What do the brackets tell you?|who Mr Tau is|why he was late|what he said',
      '“Bring a coat (it may rain).” What do the brackets tell you?|why to bring it|where to go|who is coming',
      '“Ana (aged nine) won the race.” What do the brackets tell you?|how old Ana is|how far she ran|what she won',
    ] },
    { id: 'take-out', ask: 'Which words can you take out?', tip: 'Which part is extra?', lines: [
      'The tūī (a noisy bird) woke me.|a noisy bird|woke me|The tūī',
      'My aunty (the tall one) is a pilot.|the tall one|is a pilot|My aunty',
      'We ate kūmara (sweet potato) for tea.|sweet potato|We ate|for tea',
      'The match (which we lost) was fun.|which we lost|was fun|The match',
      'Lake Taupō (the biggest lake) is deep.|the biggest lake|is deep|Lake Taupō',
    ] },
    { id: 'comma-list', ask: '', tip: 'Commas split up the things in a list.', lines: [
      '“We need rope, tape, glue and card.” How many things do we need?|4|3|2',
      '“Pack socks, a hat and boots.” Why is there a comma after socks?|to split up a list|to show talking|to add a fact',
      '“She was cold, wet and tired.” How many words tell how she felt?|3|2|1',
      '“We ate chicken, soup and bread.” How many foods were there?|3|2|4',
      '“We ate chicken soup and bread.” How many foods were there?|2|3|4',
    ] },
    { id: 'comma-start', ask: '', tip: 'The comma shows where the main part begins.', lines: [
      '“When the rain stopped, we went out.” What does the comma show?|a pause between two parts|a list|a question',
      '“After the show, Dad bought chips.” Which words come before the pause?|After the show|Dad bought chips',
      '“However, the door was locked.” What does the comma tell you to do?|pause|stop for good|ask',
      '“If you see a wasp, stay still.” Where is the pause?|after wasp|after see|after stay',
      '“Slowly, the gate opened.” Where is the pause?|after Slowly|after gate|after opened',
    ] },
    { id: 'speech', ask: '', tip: 'The exact words said are inside the speech marks.', lines: [
      '“Who’s there?” whispered Tia. What do the speech marks show?|the exact words Tia said|what Tia thinks of it|a title',
      'Dad told us to hurry. Why are there no speech marks?|They aren’t his exact words.|Dad was quiet.|It is a question.',
      '“Stop!” yelled Max. Why is the ! inside the speech marks?|Max yelled that word.|Max is a name.|The story ended.',
      '“It’s late,” said Mum, “so let’s go.” Who says “so let’s go”?|Mum|someone else',
      '“Ready?” asked Pita. “Yes,” said Jo. Why is there a ? after Ready?|Pita is asking.|Jo is asking.|Pita is cross.',
    ] },
    { id: 'question-exclaim', ask: '', quiet: true, tip: 'Is it asking, or is it a strong feeling?', lines: [
      '“You ate it all?” What does the ? tell you?|The speaker wants to know.|The speaker is sure.|It is a list.',
      '“You ate it all!” What does the ! tell you?|There is a strong feeling.|It is a question.|It is a list.',
      '“What a goal!” Is this a question?|no|yes',
      '“Isn’t it lovely?” Which mark shows that this is a question?|?|’|“',
      '“Watch out!” How would you read this out loud?|quickly and loudly|softly and slowly|like a question',
    ] },
    { id: 'pick-mark', ask: 'Which marks fit in the gap?', quiet: true, tip: 'What job do the words do?', lines: [
      'Our cat, Socks__ is grey.|,|?|!',
      '“Can I come__” asked Rosa.|?|,|.',
      '“Look at that__” shouted Kahu.|!|,|?',
      'We saw ducks, swans__ geese and gulls.|,|.|?',
      'Then the lights went out__ Nobody moved.|.|,|?',
    ] },
    { id: 'whats-the-job', ask: '', quiet: true, tip: 'Think of the job that each mark does.', lines: [
      'Which marks hold extra information?|( )|“ ”|? !',
      'Which marks show the exact words someone said?|“ ”|( )|, ,',
      'Which mark splits up the things in a list?|,|?|!',
      'Which mark ends a sentence that asks?|?|!|,',
      'Which mark shows a strong feeling?|!|,|?',
    ] },
  ],
};
