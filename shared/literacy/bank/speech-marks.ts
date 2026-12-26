import type { BankSkill } from './bank';

export const SPEECH_MARKS: BankSkill = {
  id: 'speech-marks',
  help: { title: 'Speech marks go around the words said', steps: ['“ goes just before the first word said.', '” goes just after the last word said and its mark.', 'Words like said Mia stay outside.'] },
  types: [
    { id: 'said-after', ask: '', tip: 'Find the words that were said out loud. Only they go inside.', sound: true, lines: [
      'Which one is written correctly?|“Run!” yelled Mia.|“Run! yelled Mia.”|Run! “yelled Mia.”',
      'Which one is written correctly?|“Help me,” said Ben.|“Help me, said Ben.”|Help me, “said Ben.”',
      'Which one is written correctly?|“A whale!” cried Ana.|“A whale! cried Ana.”|A whale! “cried Ana.”',
      'Which one is written correctly?|“Is it lunch?” asked Tama.|“Is it lunch? asked Tama.”|Is it lunch? “asked Tama.”',
      'Which one is written correctly?|“Tea time,” called Nan.|“Tea time, called Nan.”|Tea time, “called Nan.”',
    ] },
    { id: 'said-first', ask: '', tip: 'The name comes first here. Where do the spoken words start and stop?', sound: true, lines: [
      'Which one is written correctly?|Hana said, “Hello.”|“Hana said, Hello.”|Hana “said, Hello.”',
      'Which one is written correctly?|Dad said, “Wait here.”|“Dad said, Wait here.”|Dad “said, Wait here.”',
      'Which one is written correctly?|Sione asked, “Who won?”|“Sione asked, Who won?”|Sione “asked, Who won?”',
      'Which one is written correctly?|Mum said, “Well done!”|“Mum said, Well done!”|Mum “said, Well done!”',
      'Which one is written correctly?|Coach yelled, “Go!”|“Coach yelled, Go!”|Coach “yelled, Go!”',
    ] },
    { id: 'which-words', ask: '', tip: 'The words said are the ones between the two speech marks.', lines: [
      '“I am hungry,” said Sione. Which words did Sione say?|I am hungry|said Sione|hungry said',
      '“My boot is full of mud,” said Ana. Which words did Ana say?|My boot is full of mud|said Ana|mud, said Ana',
      'Mum said, “Feed the cat.” Which words did Mum say?|Feed the cat|Mum said|said, Feed',
      '“Can we go now?” asked Tama. Which words did Tama say?|Can we go now?|asked Tama|now? asked Tama',
      'Rua shouted, “I found it!” Which words did Rua shout?|I found it!|Rua shouted|shouted, I found',
      '“Yes,” said Hana, “I can come.” Which words did Hana say?|Yes, I can come|Yes, said Hana|said Hana, I can',
    ] },
    { id: 'not-said', ask: 'Which words were not said out loud?', tip: 'Look outside the speech marks.', lines: [
      '“Let’s go,” said Rua.|said Rua|Let’s go|go',
      '“I love this song,” sang Mia.|sang Mia|I love this|this song',
      'Koro said, “Come and see.”|Koro said|Come and see|and see',
      '“Where is my hat?” asked Ben.|asked Ben|Where is|my hat',
      'Ana whispered, “The baby is asleep.”|Ana whispered|The baby|is asleep',
      '“Wait for me!” called Sione.|called Sione|Wait for|for me',
    ] },
    { id: 'where-close', ask: 'Where does the closing speech mark go?', tip: 'Find the last word that was said out loud. Keep its mark with it.', lines: [
      '“Look at me! shouted Ben.|after me!|after shouted|after Ben',
      '“I can swim, said Mia.|after swim,|after said|after Mia',
      '“Is this your bag? asked Tama.|after bag?|after asked|after Tama',
      '“The hens got out! yelled Hana.|after out!|after yelled|after Hana',
      '“My tooth is wobbly, said Rua.|after wobbly,|after said|after Rua',
    ] },
    { id: 'where-open', ask: 'Where does the opening speech mark go?', tip: 'Find the first word that was said out loud.', lines: [
      'Mum said, Time for bed.”|before Time|before said|before bed',
      'Sione asked, May I help?”|before May|before asked|before help',
      'Nan called, Come inside now!”|before Come|before called|before now',
      'Ana said, This pie is yummy.”|before This|before said|before yummy',
      'Koro laughed, You are so funny!”|before You|before laughed|before funny',
    ] },
    { id: 'gap-end', ask: 'What goes in the gap?', tip: 'The speech has been opened. What ends what was said, and then closes it?', sound: true, lines: [
      '“Wait for me__ called Tama.|!”|!“|”!',
      '“Can I have a turn__ asked Mia.|?”|?“|”?',
      '“I made this for you,__ said Ana.|”|“|,',
      '“Watch out for the puddle__ yelled Ben.|!”|!“|”!',
      '“Who ate my apple__ asked Dad.|?”|?“|”?',
      'Nan smiled and said, __Sit by me.”|“|”|,',
    ] },
    { id: 'question-said', ask: '', tip: 'The mark that ends the spoken words goes inside the speech marks.', sound: true, lines: [
      'Which one is written correctly?|“Is it late?” asked Mia.|“Is it late”? asked Mia.|“Is it late” asked Mia?',
      'Which one is written correctly?|“Who won?” asked Ben.|“Who won”? asked Ben.|“Who won” asked Ben?',
      'Which one is written correctly?|“We won!” said Hana.|“We won”! said Hana.|“We won” said Hana!',
      'Which one is written correctly?|“Look out!” said Tama.|“Look out”! said Tama.|“Look out” said Tama!',
      'Which one is written correctly?|“Who’s there?” asked Ana.|“Who’s there”? asked Ana.|“Who’s there” asked Ana?',
    ] },
  ],
};
