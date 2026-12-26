import type { BankSkill } from './bank';

/** NZC English 2026 p. 44: Question words */
export const QUESTION_WORDS: BankSkill = {
  id: 'question-words',
  help: { title: 'Pick the question word', steps: ['Who asks about a person.', 'What asks about a thing or a job.', 'Where asks about a place.'] },
  types: [
    { id: 'fill-word', ask: 'Which word fits?', tip: 'Read the answer. Is it a person, a thing or a place?', lines: [
      '“__ is my hat?” “It is on the hook.”|Where|Why|Who',
      '“__ is at the door?” “It is Nana.”|Who|When|Where',
      '“__ is in your bag?” “My lunch.”|What|Who|Where',
      '“__ did the dog go?” “To the shed.”|Where|Who|What',
      '“__ made this card?” “Leo did.”|Who|Where|When',
    ], whys: [
      '“On the hook” tells a place. Where asks about places.',
      '“Nana” is a person. Who asks about people.',
      '“My lunch” is a thing. What asks about things.',
      '“To the shed” tells a place. Where asks that.',
      '“Leo” is a person. So the question asks who.',
    ] },
    { id: 'answer-word', ask: 'Which word was asked?', tip: 'Think about what kind of thing the answer tells.', lines: [
      'The answer is “At the park.”|Where|Who|What',
      'The answer is “It was Sione.”|Who|What|Where',
      'The answer is “A red kite.”|What|Who|Where',
      'The answer is “Under the bed.”|Where|What|Who',
      'The answer is “My big sister.”|Who|Where|What',
    ], whys: [
      '“At the park” tells a place.',
      '“Sione” is the name of a person.',
      'A red kite is a thing.',
      '“Under the bed” tells a place.',
      'A big sister is a person.',
    ] },
    { id: 'pick-answer', ask: 'Which answer fits?', tip: 'Listen to the first word of the question.', lines: [
      '“Who made the cake?”|Dad did.|In the pan.|A plum one.',
      '“Where is the cat?”|On the mat.|It is Tom.|A black cat.',
      '“What are you eating?”|An apple.|Ana is.|At home.',
      '“Where do ducks swim?”|In the pond.|The ducks.|A fish.',
      '“Who can help me?”|Ana can.|By the door.|A mop.',
    ], whys: [
      'Who asks for a person. Dad is a person.',
      'Where asks for a place. The mat is one.',
      'What asks for a thing. An apple is one.',
      'Where asks for a place. Ducks swim in ponds.',
      'Who asks for a person. Ana is one.',
    ] },
    { id: 'pick-question', ask: '', tip: 'Ask each question. Can the sentence answer it?', lines: [
      'Tama is in the hut. Which question does this answer?|Where is Tama?|Who is Tama?|What is Tama’s hat?',
      'Mia has a drum. Which question does this answer?|What does Mia have?|Where is Mia?|Who is at the door?',
      'Ben fed the hens. Which question does this answer?|Who fed the hens?|Where are the hens?|What is a hen?',
      'The keys are in the car. Which question does this answer?|Where are the keys?|Who has a car?|What colour is the car?',
      'It is a shell. Which question does this answer?|What is it?|Where is it?|Who is it?',
    ], whys: [
      'The sentence tells a place where Tama is.',
      'The sentence tells what thing Mia has.',
      'The sentence tells who did the feeding: Ben.',
      'The sentence tells the place the keys are.',
      'The sentence names the thing. It is a shell.',
    ] },
    { id: 'who', ask: '', tip: 'Read it slowly. Which person does what the question says?', lines: [
      'Hana has a red kite at the beach. Who has the kite?|Hana|the beach|red',
      'Leo and his dog ran up the hill. Who ran with the dog?|Leo|the hill|up',
      'Mum gave Priya a plum. Who got the plum?|Priya|Mum|a plum',
      'Koro dug and Mei sat on a log. Who dug?|Koro|Mei|a log',
      'Ana can see Ben on the slide. Who is on the slide?|Ben|Ana|the slide',
    ], whys: [
      'The story says Hana has the red kite.',
      'Leo ran up the hill with his dog.',
      'Mum gave the plum to Priya. Priya got it.',
      'The story says Koro dug. Mei sat.',
      'Ana is looking. Ben is on the slide.',
    ] },
    { id: 'what', ask: '', tip: 'Look for the thing, or the job being done.', lines: [
      'Sione put a fish in the net. What is in the net?|a fish|Sione|a boat',
      'Mei is painting a star. What is Mei painting?|a star|a wall|paint',
      'Ben found a sock under the chair. What did Ben find?|a sock|a chair|under',
      'Nana is baking bread. What is Nana doing?|baking|sleeping|swimming',
      'Tama sat on a rock with a bun. What did Tama sit on?|a rock|a bun|a log',
    ], whys: [
      'The fish is the thing in the net.',
      'The story says Mei is painting a star.',
      'The thing Ben found was a sock.',
      '“Baking” is the job Nana is doing.',
      'The story says Tama sat on a rock.',
    ] },
    { id: 'where', ask: '', tip: 'Look for words that tell the place.', lines: [
      'The frog sat on a leaf. Where did the frog sit?|on a leaf|a frog|in a cup',
      'Mia left her bag by the tree. Where is the bag?|by the tree|Mia’s|on the bus',
      'We had lunch at the lake. Where did we have lunch?|at the lake|lunch|at noon',
      'The pup hid in a box. Where did the pup hide?|in a box|a pup|in a sack',
      'Dad is in the van with Leo. Where is Dad?|in the van|with Mum|at the shop',
    ], whys: [
      '“On a leaf” tells the place it sat.',
      '“By the tree” tells the place the bag is.',
      '“At the lake” tells the place for lunch.',
      '“In a box” tells the place it hid.',
      '“In the van” tells the place Dad is.',
    ] },
    { id: 'which-part', ask: '', tip: 'A person tells who, a thing tells what and a place tells where.', lines: [
      'Aroha ran to the gate. Which words tell where?|to the gate|Aroha|ran',
      'A man sells figs. Which word tells what he sells?|figs|man|sells',
      'At the farm, Wiremu fed a lamb. Which word tells who?|Wiremu|farm|lamb',
      'The bird is on the roof. Which words tell where?|on the roof|the bird|is',
      'Ana kicked the ball. Which words tell what she kicked?|the ball|Ana|kicked',
    ], whys: [
      '“To the gate” is the place Aroha ran.',
      'Figs are the things the man sells.',
      'Wiremu is the person in this sentence.',
      '“On the roof” is the place the bird is.',
      'The ball is the thing that got kicked.',
    ] },
  ],
};
