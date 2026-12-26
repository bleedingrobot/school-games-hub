import type { BankSkill } from './bank';

export const PICK_SENTENCE_KIND: BankSkill = {
  id: 'pick-sentence-kind',
  help: { title: 'Pick the kind that does the job', steps: ['To tell, use a statement. To ask, use a question.', 'To get something done, use a command.', 'To show a strong feeling, use an exclamation, like “What a mess!”'] },
  types: [
    { id: 'to-question', ask: '', tip: 'A question often starts with a word like is, are, can or does. Which choice asks the same thing?', lines: [
      'Which one turns “You are ready.” into a question?|Are you ready?|You are ready!|Get ready.',
      'Which one turns “The shop is open.” into a question?|Is the shop open?|Open the shop.|What a great shop!',
      'Which one turns “Hana can swim.” into a question?|Can Hana swim?|Swim, Hana.|Hana can swim well.',
      'Which one turns “They were late.” into a question?|Were they late?|How late they were!|Don’t be late.',
      'Which one turns “Mia has a pen.” into a question?|Does Mia have a pen?|Mia has one pen.|Give Mia a pen.',
    ], whys: [
      '“Are” moves to the front, so it now asks if you are ready.',
      '“Is” moves to the front, so it now asks about the same shop.',
      '“Can” moves to the front, so it now asks if Hana is able to swim.',
      '“Were” moves to the front, so it now asks if they were late.',
      '“Does” goes at the front, and it asks about the same pen.',
    ] },
    { id: 'to-command', ask: '', tip: 'Start with the doing word.', lines: [
      'Which one turns “You should shut the gate.” into a command?|Shut the gate.|Did you shut the gate?|The gate is shut.',
      'Which one turns “Can you pass the jam?” into a command?|Pass the jam, please.|The jam is on the table.|Where is the jam?',
      'Which one turns “You need to feed the cat.” into a command?|Feed the cat.|The cat needs food.|Have you fed the cat?',
      'Which one turns “We must be quiet.” into a command?|Be quiet.|Are we quiet?|How quiet it is!',
      'Which one turns “You could try again.” into a command?|Try again.|Will you try again?|You tried again.',
    ], why: 'It starts with the doing word and tells someone to do the same thing.' },
    { id: 'to-statement', ask: '', tip: 'Say it as a fact.', lines: [
      'Which one turns “Is the shop open?” into a statement?|The shop is open.|Open the shop.|When is the shop open?',
      'Which one turns “Did Rua win?” into a statement?|Rua won.|Win, Rua!|Who won?',
      'Which one turns “Can tūī fly?” into a statement?|Tūī can fly.|Why can tūī fly?|Fly away, tūī.',
      'Which one turns “What a big shark!” into a statement?|It is a big shark.|Is it a big shark?|Look at the big shark.',
      'Which one turns “Is Ben hungry?” into a statement?|Ben is hungry.|Eat your lunch, Ben.|Who is hungry?',
    ], why: 'It tells the same idea as a fact and ends with a full stop.' },
    { id: 'to-exclamation', ask: '', tip: 'Start with What a, or with How.', lines: [
      'Which one turns “It is a big cake.” into an exclamation?|What a big cake it is!|Is it a big cake?|Cut the big cake.',
      'Which one turns “The water is cold.” into an exclamation?|How cold the water is!|Is the water cold?|Get out of the water.',
      'Which one turns “That was a great game.” into an exclamation?|What a great game that was!|Was that a great game?|Play the game again.',
      'Which one turns “You are kind.” into an exclamation?|How kind you are!|Are you kind?|Be kind.',
      'Which one turns “She has a loud voice.” into an exclamation?|What a loud voice she has!|Is her voice loud?|Use a loud voice.',
    ], why: 'It starts with What or How, shows a strong feeling and ends with an exclamation mark.' },
    { id: 'want-done', ask: 'Which one is a command?', tip: 'It tells someone to do something.', lines: [
      'You want Ben to pass the ball.|Pass the ball, Ben.|Ben has the ball.|What a pass!',
      'You want your brother to turn the TV down.|Turn the TV down.|The TV is too loud.|Why is the TV so loud?',
      'You want people to keep off the wet floor.|Keep off the wet floor.|The floor is wet.|Is the floor wet?',
      'You want your team to line up.|Line up behind me.|Our team is in a line.|Where is the line?',
      'You want a friend to hold the ladder.|Hold the ladder.|The ladder is tall.|Can you see the ladder?',
    ], why: 'It starts with a doing word and tells someone what to do.' },
    { id: 'want-to-know', ask: 'Which one is a question?', tip: 'It asks for an answer.', lines: [
      'You want to know the time.|What time is it?|It is late.|Look at the clock.',
      'You want to know who won.|Who won the game?|Tell me the score.|What a game that was!',
      'You want to know where the togs are.|Where are my togs?|I can’t find my togs.|Look for my togs.',
      'You want to know if tea is ready.|Is tea ready?|I am so hungry.|Call me for tea.',
      'You want to know why the baby is crying.|Why is the baby crying?|The baby is crying.|How loud the baby is!',
    ], why: 'It asks for an answer and ends with a question mark.' },
    { id: 'best-kind', ask: 'Which kind of sentence will you use most?', tip: 'What is your writing for: telling facts, asking, getting something done, or showing a big feeling?', lines: [
      'You are writing the steps to make a kite.|commands|questions|exclamations',
      'You are writing facts about eels.|statements|commands|questions',
      'You want to find out what your class likes to eat.|questions|commands|exclamations',
      'You are writing the rules for the pool.|commands|questions|exclamations',
      'You are writing a report on volcanoes.|statements|questions|exclamations',
    ], whys: [
      'Steps tell the reader what to do, one thing after another.',
      'Facts tell the reader true things, and telling needs statements.',
      'You are finding something out, so you need to ask.',
      'Rules tell people what to do and what not to do.',
      'A report tells the reader true information about volcanoes.',
    ] },
    { id: 'odd-one', ask: '', tip: 'Name each one. Two are the same kind.', lines: [
      'Two are commands. Which one is not?|Where is my hat?|Put on your hat.|Hang up your coat.',
      'Two are questions. Which one is not?|Close the window.|Is it windy?|Who is outside?',
      'Two are statements. Which one is not?|Find your bag.|My bag is blue.|I have two books.',
      'Two are exclamations. Which one is not?|It is hot today.|What a hot day!|How hot it is!',
      'Two are statements. Which one is not?|Do goats swim?|Goats eat grass.|A goat can climb.',
    ], whys: [
      '“Where is my hat?” asks. The other two tell someone to do something.',
      '“Close the window.” tells someone to act. The other two ask.',
      '“Find your bag.” is a command. The other two tell facts.',
      '“It is hot today.” just tells. The other two burst out with feeling.',
      '“Do goats swim?” asks. The other two tell facts.',
    ] },
  ],
};
