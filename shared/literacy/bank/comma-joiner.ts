import type { BankSkill } from './bank';

/** NZC English 2026 p. 69: Comma before a joining word */
export const COMMA_JOINER: BankSkill = {
  id: 'comma-joiner',
  help: { title: 'Two whole sentences can join with a comma and a word', steps: ['Check each side has its own who and doing word.', 'Put the comma just before and, but, so or or.'] },
  types: [
    { id: 'which-right', ask: '', sound: true, tip: 'Find the joining word. The comma sits close to it.', lines: [
      'Which one is right?|I ran, but the bus had gone.|I, ran but the bus had gone.|I ran but, the bus had gone.',
      'Which has the comma in place?|It rained, so we stayed in.|It rained so, we stayed in.|It, rained so we stayed in.',
      'Which one is punctuated well?|Mia sang, and Leo drummed.|Mia sang and, Leo drummed.|Mia, sang and Leo drummed.',
      'Which comma is correct?|You can stay, or you can go.|You can stay or, you can go.|You can, stay or you can go.',
      'Which sentence is correct?|Ben called, but I was out.|Ben called but I, was out.|Ben, called but I was out.',
    ] },
    { id: 'where-comma', ask: '', tip: 'The comma ends the first whole idea.', lines: [
      '“The sun set and the stars came out.” Where does the comma go?|after set|after and|after stars',
      '“I was hungry so I made toast.” Where does the comma go?|after hungry|after so|after made',
      '“We looked for eels but we saw none.” Where does the comma go?|after eels|after but|after looked',
      '“You can bike there or Dad can drive you.” Where does the comma go?|after there|after or|after drive',
      '“The wind blew hard and our tent shook.” Where does the comma go?|after hard|after and|after tent',
    ] },
    { id: 'mark-gap', ask: 'Which mark fits?', sound: true, tip: 'The sentence is still going after the gap.', lines: [
      'I knocked on the door__ but no one came.|,|.|?',
      'The pie was hot__ so we let it cool.|,|.|?',
      'Ana held the ladder__ and Koro picked plums.|,|.|?',
      'We can play cards__ or we can read.|,|.|?',
      'I wanted to swim__ but the waves were too big.|,|.|?',
    ] },
    { id: 'find-joiner', ask: '', tip: 'Which word links one whole idea to the next?', lines: [
      '“We hid, but Sam found us.” Which word joins the two ideas?|but|hid|found',
      '“I was cold, so I shut the window.” Which word joins the two ideas?|so|cold|shut',
      '“The bell rang, and everyone lined up.” Which word joins the two ideas?|and|rang|up',
      '“Walk quickly, or we will miss the ferry.” Which word joins the two ideas?|or|quickly|will',
      '“Tama fell over, yet he still won.” Which word joins the two ideas?|yet|over|still',
    ] },
    { id: 'joiner-gap', ask: 'Which joining word fits?', tip: 'Does the second idea add on, clash, result or give a choice?', lines: [
      'It was pouring, __ we took an umbrella.|so|but|or',
      'I set my alarm, __ I still slept in.|but|so|or',
      'We could have rice, __ we could have pasta.|or|so|yet',
      'The sun came up, __ the birds began to sing.|and|or|but',
      'The shop was shut, __ we went home again.|so|or|yet',
    ] },
    { id: 'needs-comma', ask: 'Which one needs a comma?', quiet: true, tip: 'Look for a second who doing something after the joining word.', lines: [
      'Check each side of the joining word.|I sang and Mia danced.|I sang and danced.|I like jam and toast.',
      'Only one has two whole ideas.|Dad mowed but I raked.|Dad mowed but did not rake.|Dad is kind but busy.',
      'Find the two sentences in one.|It was late so we left.|We left late and in a rush.|I was so glad to leave.',
      'Which has two doers?|The dog sat and the cat hid.|The dog sat up and ran off.|The dog and cat hid.',
      'One of these is two ideas joined.|You can sit or I can sit.|You can sit or stand.|You can have red or blue.',
    ] },
    { id: 'unjoin', ask: '', sound: true, tip: 'Take out the joining word, then see which pair still makes sense.', lines: [
      '“Dad cooked, and I washed up.” Which two sentences were joined?|Dad cooked. I washed up.|Dad. Cooked and I washed up.|Dad cooked and. I washed up.',
      '“It was dark, so we lit a lamp.” Which two sentences were joined?|It was dark. We lit a lamp.|It was. Dark we lit a lamp.|It was dark we. Lit a lamp.',
      '“I looked, but I saw nothing.” Which two sentences were joined?|I looked. I saw nothing.|I. Looked I saw nothing.|I looked I. Saw nothing.',
      '“Mei can row, and she can sail.” Which two sentences were joined?|Mei can row. She can sail.|Mei can. Row she can sail.|Mei can row she. Can sail.',
      '“The hen woke, so I got up.” Which two sentences were joined?|The hen woke. I got up.|The hen. Woke I got up.|The hen woke I. Got up.',
    ] },
    { id: 'ending', ask: '', tip: 'A comma is needed when the ending has its own who and doing word.', lines: [
      '“We can walk …” Which ending needs a comma first?|or we can bike|or bike|to the shop',
      '“I wore a hat …” Which ending needs a comma first?|but I got burnt|and sunblock|on the beach',
      '“Sione dived in …” Which ending needs a comma first?|and we all cheered|and swam off|with a splash',
      '“The milk ran out …” Which ending needs a comma first?|so Mum got more|before breakfast|on Monday',
      '“You can help me …” Which ending needs a comma first?|or you can rest|or just watch|with the dishes',
    ] },
  ],
};
