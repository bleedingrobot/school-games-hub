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
    ] },
    { id: 'answer-word', ask: 'Which word was asked?', tip: 'Think about what kind of thing the answer tells.', lines: [
      'The answer is “At the park.”|Where|Who|What',
      'The answer is “It was Sione.”|Who|What|Where',
      'The answer is “A red kite.”|What|Who|Where',
      'The answer is “Under the bed.”|Where|What|Who',
      'The answer is “My big sister.”|Who|Where|What',
    ] },
    { id: 'pick-answer', ask: 'Which answer fits?', tip: 'Listen to the first word of the question.', lines: [
      '“Who made the cake?”|Dad did.|In the pan.|A plum one.',
      '“Where is the cat?”|On the mat.|It is Tom.|A black cat.',
      '“What are you eating?”|An apple.|Ana is.|At home.',
      '“Where do ducks swim?”|In the pond.|The ducks.|A fish.',
      '“Who can help me?”|Ana can.|By the door.|A mop.',
    ] },
    { id: 'pick-question', ask: '', tip: 'Does the sentence tell you who, what or where?', lines: [
      'Tama is in the hut. Which question does this answer?|Where is Tama?|Who is Tama?|What is Tama’s hat?',
      'Mia has a drum. Which question does this answer?|What does Mia have?|Where is Mia?|Who is at the door?',
      'Ben fed the hens. Which question does this answer?|Who fed the hens?|Where are the hens?|What is a hen?',
      'The keys are in the car. Which question does this answer?|Where are the keys?|Who has a car?|What colour is the car?',
      'It is a shell. Which question does this answer?|What is it?|Where is it?|Who is it?',
    ] },
    { id: 'who', ask: '', tip: 'Look for the person in the story.', lines: [
      'Hana has a red kite at the beach. Who has the kite?|Hana|the beach|red',
      'Leo and his dog ran up the hill. Who ran with the dog?|Leo|the hill|up',
      'Mum gave Priya a plum. Who got the plum?|Priya|Mum|a plum',
      'Koro dug and Mei sat on a log. Who dug?|Koro|Mei|a log',
      'Ana can see Ben on the slide. Who is on the slide?|Ben|Ana|the slide',
    ] },
    { id: 'what', ask: '', tip: 'Look for the thing, or the job being done.', lines: [
      'Sione put a fish in the net. What is in the net?|a fish|Sione|a boat',
      'Mei is painting a star. What is Mei painting?|a star|a wall|paint',
      'Ben found a sock under the chair. What did Ben find?|a sock|a chair|under',
      'Nana is baking bread. What is Nana doing?|baking|sleeping|swimming',
      'Tama sat on a rock with a bun. What did Tama sit on?|a rock|a bun|a log',
    ] },
    { id: 'where', ask: '', tip: 'Look for words that tell the place.', lines: [
      'The frog sat on a leaf. Where did the frog sit?|on a leaf|a frog|in a cup',
      'Mia left her bag by the tree. Where is the bag?|by the tree|Mia’s|on the bus',
      'We had lunch at the lake. Where did we have lunch?|at the lake|lunch|at noon',
      'The pup hid in a box. Where did the pup hide?|in a box|a pup|in a sack',
      'Dad is in the van with Leo. Where is Dad?|in the van|with Mum|at the shop',
    ] },
    { id: 'which-part', ask: '', tip: 'A person tells who, a thing tells what and a place tells where.', lines: [
      'Aroha ran to the gate. Which words tell where?|to the gate|Aroha|ran',
      'A man sells figs. Which word tells what he sells?|figs|man|sells',
      'At the farm, Wiremu fed a lamb. Which word tells who?|Wiremu|farm|lamb',
      'The bird is on the roof. Which words tell where?|on the roof|the bird|is',
      'Ana kicked the ball. Which words tell what she kicked?|the ball|Ana|kicked',
    ] },
  ],
};
