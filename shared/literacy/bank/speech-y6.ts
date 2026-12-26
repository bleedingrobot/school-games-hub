import type { BankSkill, BankType } from './bank';

const CORRECT = { ask: '', sound: true } satisfies Partial<BankType>;
const Q = 'Which one is written correctly?';

export const SPEECH_Y6: BankSkill = {
  id: 'speech-y6',
  help: { title: 'Speech marks go around the words said', steps: ['Put speech marks around only the spoken words.', 'Keep the comma or mark inside them.', 'A new speaker starts a new line.'] },
  types: [
    { id: 'split', ...CORRECT, tip: 'The speech is in two halves. Each half needs its own pair of marks.', lines: [
      `${Q}|“Yes,” said Mia, “we can.”|“Yes” said Mia “we can.”|“Yes, said Mia, we can.”`,
      `${Q}|“Come,” said Dad, “and see.”|“Come” said Dad “and see.”|“Come, said Dad, and see.”`,
      `${Q}|“Well,” said Ana, “I won.”|“Well”, said Ana, “I won.”|“Well, said Ana, I won.”`,
      `${Q}|“Oh,” said Rua, “it’s you.”|“Oh” said Rua, “it’s you.”|“Oh, said Rua, it’s you.”`,
      `${Q}|“Look,” said Tama, “a seal!”|“Look” said Tama “a seal!”|“Look, said Tama, a seal!”`,
    ] },
    { id: 'question', ...CORRECT, tip: 'The spoken words ask something. Where does the question mark belong?', lines: [
      `${Q}|“Are you ready?” asked Dad.|“Are you ready,” asked Dad?|“Are you ready”? asked Dad.`,
      `${Q}|“Who’s there?” asked Hana.|“Who’s there,” asked Hana?|“Who’s there”? asked Hana.`,
      `${Q}|“Can I help?” asked Sione.|“Can I help,” asked Sione?|“Can I help”? asked Sione.`,
      `${Q}|“Where’s Mum?” I asked.|“Where’s Mum,” I asked?|“Where’s Mum”? I asked.`,
      `${Q}|“Is it lunch?” asked Mia.|“Is it lunch,” asked Mia?|“Is it lunch”? asked Mia.`,
    ] },
    { id: 'said-first', ...CORRECT, tip: 'The speaker comes first. Look for a comma before the speech starts.', lines: [
      `${Q}|Mum said, “Tea is ready.”|Mum said “Tea is ready.”|Mum said, Tea is ready.`,
      `${Q}|Tama said, “I can swim.”|Tama said “I can swim”.|“Tama said, I can swim.”`,
      `${Q}|Ana asked, “Is it far?”|Ana asked “Is it far”?|Ana asked, Is it far?`,
      `${Q}|Dad called, “Hop in!”|Dad called “Hop in”!|“Dad called, Hop in!”`,
      `${Q}|Rua said, “Wait for me.”|Rua said “Wait for me”.|Rua said, “Wait for me.`,
    ] },
    { id: 'statement', ...CORRECT, tip: 'The telling words come after the speech. Check the mark just inside the speech.', lines: [
      `${Q}|“I am hungry,” said Mia.|“I am hungry.” Said Mia.|“I am hungry”, said Mia.`,
      `${Q}|“It’s my turn,” said Ana.|“It’s my turn” said Ana.|“It’s my turn, said Ana.”`,
      `${Q}|“We are home,” said Dad.|“We are home”, said Dad.|“We are home.” Said Dad.`,
      `${Q}|“The hens got out,” I said.|“The hens got out” I said.|“The hens got out, I said.”`,
      `${Q}|“That was fun,” said Rua.|“That was fun” said Rua.|That was fun,” said Rua.`,
    ] },
    { id: 'comma-or-stop', ask: 'What goes in the gap?', sound: true, tip: 'Does the sentence carry on after the gap, or does it end there?', lines: [
      '“I think,” said Mia__ “we are lost.”|,|.',
      '“I am tired__” said Ana.|,|.',
      'Ana said, “I am tired__”|.|,',
      '“We can share__” said Sione.|,|.',
      'Tama said, “My shoe is stuck__”|.|,',
      'Dad said__ “The soup is hot.”|,|.',
    ] },
    { id: 'new-speaker', ask: '', tip: 'Think about how a reader can tell that someone else is talking now.', lines: [
      'A new person starts to speak. What should you do?|start a new line|use all capitals|leave out speech marks',
      'Ana stops talking and Ben replies. Where does Ben’s speech go?|on a new line|right after Ana’s|inside Ana’s marks',
      'You are writing a chat between two friends. When do you start a new line?|when the speaker changes|after every word|only at the very end',
      '“Hi,” said Mia. Tama says hello back. Where should his words go?|on the next line|inside Mia’s marks|before Mia’s words',
      'Why do we start a new line in a story with talking?|to show who is speaking|to use more paper|to make words louder',
    ] },
    { id: 'spoken', ask: 'Which words were said out loud?', tip: 'Look only between the speech marks.', lines: [
      '“Stop the bus,” said Nana.|Stop the bus|said Nana|Stop the bus, said',
      'Mum whispered, “The baby is asleep.”|The baby is asleep|Mum whispered|whispered, The baby',
      '“I found it!” shouted Rua.|I found it|shouted Rua|it, shouted',
      'Dad asked, “Who wants toast?”|Who wants toast|Dad asked|asked, Who wants',
      '“Not yet,” said Hana with a grin.|Not yet|said Hana|with a grin',
    ] },
    { id: 'shout', ...CORRECT, tip: 'The spoken words are loud. Where does the exclamation mark belong?', lines: [
      `${Q}|“Watch out!” yelled Tama.|“Watch out,” yelled Tama!|“Watch out”! yelled Tama.`,
      `${Q}|“We won!” cried Hana.|“We won,” cried Hana!|“We won”! cried Hana.`,
      `${Q}|“Catch it!” yelled Dad.|“Catch it,” yelled Dad!|“Catch it”! yelled Dad.`,
      `${Q}|“Run, Mia!” called Ana.|“Run, Mia,” called Ana!|“Run, Mia”! called Ana.`,
      `${Q}|“Hooray!” shouted Rua.|“Hooray,” shouted Rua!|“Hooray”! shouted Rua.`,
    ] },
  ],
};
