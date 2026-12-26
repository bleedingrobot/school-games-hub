import type { BankSkill } from './bank';

/** NZC English 2026 p. 44: Open and closed questions */
export const OPEN_CLOSED: BankSkill = {
  id: 'open-closed',
  help: { title: 'Open or closed?', steps: ['A closed question gets a short answer, like yes, no or one fact.', 'An open question asks someone to explain or tell more.', 'Why and how often open things up.'] },
  types: [
    { id: 'needs-more', ask: '', quiet: true, tip: 'Try to answer each one with just yes or no.', lines: [
      'Which question needs more than yes or no?|Why did it sink?|Did it sink?|Is it wet?',
      'Which question needs more than yes or no?|How did you make it?|Did you make it?|Is it finished?',
      'Which question needs more than yes or no?|What was the trip like?|Was the trip long?|Did you go?',
      'Which question needs more than yes or no?|Why do you think she left?|Has she left?|Did she say bye?',
      'Which question needs more than yes or no?|How could we fix the fence?|Can we fix the fence?|Is the fence broken?',
    ], whys: [
      '“Why” asks for a reason, not just yes or no.',
      '“How did you make it” asks for the steps.',
      '“What was it like” asks you to describe the trip.',
      '“Why do you think” asks for your ideas and reasons.',
      '“How could we” asks for ways to do it.',
    ] },
    { id: 'yes-or-no', ask: '', quiet: true, tip: 'Look at how each question starts. Which can a nod answer?', lines: [
      'Which question can you answer with yes or no?|Is it open?|How does it open?|Why is it open?',
      'Which question can you answer with yes or no?|Do you have a pet?|What is your pet like?|Why do you like pets?',
      'Which question can you answer with yes or no?|Can owls turn their heads?|How do owls hunt?|Why do owls hoot?',
      'Which question can you answer with yes or no?|Was the water cold?|How did the water feel?|Why did you jump in?',
      'Which question can you answer with yes or no?|Did Leo win?|How did Leo train?|What made Leo try?',
    ], whys: [
      'It starts with “Is”, so yes or no answers it.',
      '“Do you have” only needs a yes or a no.',
      '“Can owls” asks if it is true or not.',
      '“Was the water cold” can be answered with a nod.',
      '“Did Leo win” has a yes or no answer.',
    ] },
    { id: 'open-or-closed', ask: '', tip: 'Would one short word be enough to answer it?', lines: [
      '“Why do bees dance?” Is this open or closed?|open|closed',
      '“Is your bike new?” Is this open or closed?|closed|open',
      '“How would you build a better hut?” Is this open or closed?|open|closed',
      '“Did you feed the fish?” Is this open or closed?|closed|open',
      '“What do you think will happen next?” Is this open or closed?|open|closed',
    ], whys: [
      'A “why” question needs a reason, so there is more to tell.',
      'Yes or no is enough to answer it.',
      '“How would you” asks you to explain your own ideas.',
      'You only need to say yes or no.',
      'It asks for your ideas, and there are many things you could say.',
    ] },
    { id: 'match-answer', ask: 'Which question got this answer?', tip: 'Think about how long an answer each question asks for.', lines: [
      '“Yes, I did.”|Did you go?|Why did you go?|How was it there?',
      '“Blue.”|What colour is your hat?|Why do you like your hat?|How did you get your hat?',
      '“Well, first I drew a plan, then I cut the wood.”|How did you make it?|Did you make it?|Is it made of wood?',
      '“No.”|Have you seen a tūī?|What do tūī sound like?|Why do tūī like flax?',
      '“Because the sun was on it and it got hot.”|Why did the ice melt?|Has the ice melted?|Is that the ice?',
    ], whys: [
      '“Yes, I did” answers a “Did you” question.',
      '“Blue” names a colour, so the question asked what colour.',
      'The answer tells the steps, so the question asked how.',
      '“No” answers a “Have you” question.',
      '“Because” gives a reason, so the question asked why.',
    ] },
    { id: 'make-open', ask: 'Which asks the same thing in an open way?', quiet: true, tip: 'Pick the one that asks for reasons or details.', lines: [
      '“Do you like your book?”|“What do you like in it?”|“Is your book good?”|“Have you read it all?”',
      '“Was camp fun?”|“What was camp like?”|“Did you enjoy camp?”|“Were you at camp?”',
      '“Is your plant growing?”|“How is your plant changing?”|“Has it grown at all?”|“Is it in a pot?”',
      '“Did the team play well?”|“How did the team play?”|“Did the team win?”|“Was it a home game?”',
      '“Are you worried about the test?”|“How do you feel about it?”|“Is the test hard?”|“Have you studied?”',
    ], whys: [
      'It asks what you like, so you can give details about the book.',
      '“What was camp like” lets someone tell all about it.',
      '“How is it changing” asks for a description, not yes or no.',
      '“How did the team play” asks someone to describe the game.',
      '“How do you feel” lets the person explain their worry.',
    ] },
    { id: 'make-closed', ask: 'Which is a closed question?', quiet: true, tip: 'A closed one can be settled in a word or two.', lines: [
      'You want to check the time of the show.|“Does it start at two?”|“Why is it so late?”|“What is the show about?”',
      'You want to check if Ana has a pen.|“Do you have a pen?”|“How do you use a pen?”|“What will you write?”',
      'You want to know if the gate is shut.|“Is the gate shut?”|“Why do we have gates?”|“How does the latch work?”',
      'You want to check that Mei can come.|“Can you come?”|“What would you like to do?”|“How will we fill the day?”',
      'You want to know if the soup is ready.|“Is it ready yet?”|“How did you make it?”|“Why did you pick soup?”',
    ], whys: [
      'A yes or no tells you about the time.',
      'You only need to hear yes or no about the pen.',
      'One word tells you if the gate is shut.',
      'Mei can answer yes or no.',
      'A yes or no tells you if the soup is ready.',
    ] },
    { id: 'learn-most', ask: 'Which gets the most to hear?', quiet: true, tip: 'Choose the one that invites a story or an explanation.', lines: [
      'You want Koro to tell you about when he was young.|“What was your school like?”|“Did you go to school?”|“Was your school small?”',
      'You want to learn about Priya’s painting.|“How did you choose colours?”|“Is that paint?”|“Did you paint it today?”',
      'Your group wants ideas for the fair.|“What could our stall offer?”|“Shall we have a stall?”|“Is the fair on Sunday?”',
      'You want to hear about Tama’s holiday.|“What did you enjoy, and why?”|“Did you have a nice time?”|“Were you away long?”',
      'You want to know why Ben looks glum.|“What has been going on?”|“Are you all right?”|“Is it Monday blues?”',
    ], whys: [
      'Asking what school was like invites Koro to share stories.',
      'Asking how lets Priya explain the choices made.',
      '“What could” asks everyone for their own ideas.',
      'It asks what Tama liked and why, so there is lots to tell.',
      'It lets Ben explain what is wrong in his own words.',
    ] },
    { id: 'open-starter', ask: 'Which start makes it an open question?', tip: 'Pick the start that lets someone explain or share lots of ideas.', lines: [
      '__ bees make honey?|How do|Do|Can',
      '__ the moa die out?|Why did|Did|Could',
      '__ you eat on a desert island?|What could|Could|Would',
      '__ a yacht sail into the wind?|How does|Does|Can',
      '__ we look after the stream?|Why should|Should|Must',
    ], whys: [
      '“How do” asks someone to explain the way bees make honey.',
      '“Why did” asks for the reasons.',
      '“What could” invites lots of different ideas.',
      '“How does” asks someone to explain how it works.',
      '“Why should” asks for reasons to care for the stream.',
    ] },
  ],
};
