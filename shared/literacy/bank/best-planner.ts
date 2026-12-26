import type { BankSkill, BankType } from './bank';

const ASK = { ask: '' } satisfies Partial<BankType>;
const Q = 'Which planner is best?';

export const BEST_PLANNER: BankSkill = {
  id: 'best-planner',
  help: { title: 'Pick a planner that matches the job', steps: ['Ask what you need to show.', 'Picture each planner: a line, circles, a map, a web, a ring, a drawing or columns.', 'Pick the shape that suits your job.'], also: { title: 'What the names mean', steps: ['A Venn diagram is circles that overlap. The overlap holds what both share.', 'A timeline is a line with events marked in the order they happened.', 'A story map sets out who, where, the problem and the ending.', 'A word web has the topic in the middle and ideas all around it.', 'A labelled diagram is a drawing with names pointing to its parts.', 'A cycle diagram is a ring of arrows showing steps that repeat.'] } },
  types: [
    { id: 'compare', ...ASK, tip: 'Picture each planner. Which has a space for what both share and for what only one has?', lines: [
      `You want to compare two birds. ${Q}|a Venn diagram|a timeline|a story map`,
      `You want to show how cats and dogs are alike and unalike. ${Q}|a Venn diagram|a timeline|a word web`,
      `You want to find what two books share and what they don’t. ${Q}|a Venn diagram|a cycle diagram|a timeline`,
      `You want to compare rugby and netball. ${Q}|a Venn diagram|a story map|a timeline`,
      `You want to show what is the same about two towns, and what is not. ${Q}|a Venn diagram|a timeline|a cycle diagram`,
    ], whys: [
      'Comparing two birds needs overlapping circles for what is shared and what is not.',
      'Alike things go in the overlap and unalike things go outside it.',
      'What both books share goes in the middle, and the rest goes each side.',
      'Two sports can be compared with one circle each, overlapping.',
      'The overlap holds what the towns share, and the outsides hold what they don’t.',
    ] },
    { id: 'order', ...ASK, tip: 'You need to go from first to last. Which planner is a line with points along it?', lines: [
      `You want to put events in order. ${Q}|a timeline|a Venn diagram|a word web`,
      `You want to show what happened in each year of your life. ${Q}|a timeline|a Venn diagram|a word web`,
      `You want to show the order of things on your school camp. ${Q}|a timeline|a Venn diagram|a labelled diagram`,
      `You want to show when each new part of your town was built. ${Q}|a timeline|a Venn diagram|a word web`,
      `You want to show the dates of a long voyage from start to end. ${Q}|a timeline|a word web|a labelled diagram`,
    ], whys: [
      'A timeline sets events along a line in the order they happened.',
      'Your years happen in order, so they fit along a line of time.',
      'The camp happens in order, from first thing to last.',
      'The question asks when, and a timeline shows what was built first.',
      'A voyage with dates runs from start to end along a line.',
    ] },
    { id: 'for-against', ...ASK, tip: 'There are two sides. Which planner keeps them apart, next to each other?', lines: [
      `You want reasons for and against. ${Q}|a list with two columns|a timeline|a story map`,
      `You want to list good and bad points about homework. ${Q}|a list with two columns|a timeline|a cycle diagram`,
      `You want to weigh up the pros and cons of a class pet. ${Q}|a list with two columns|a story map|a labelled diagram`,
      `You want to sort reasons to walk and reasons not to. ${Q}|a list with two columns|a timeline|a cycle diagram`,
      `You want to set out both sides before a debate. ${Q}|a list with two columns|a story map|a timeline`,
    ], whys: [
      'One column holds reasons for and the other holds reasons against.',
      'Good points go in one column and bad points in the other.',
      'Pros go on one side and cons on the other, so they are easy to weigh.',
      'Reasons to walk and reasons not to each get their own column.',
      'A debate has two sides, so each side gets a column.',
    ] },
    { id: 'story', ...ASK, tip: 'A made-up tale has people, a place, a problem and an ending.', lines: [
      `You want to plan a story about a lost puppy. ${Q}|a story map|a Venn diagram|a list with two columns`,
      `You want to plan who is in your tale, where it is and what goes wrong. ${Q}|a story map|a Venn diagram|a cycle diagram`,
      `You want to plan the start, problem and ending of a story. ${Q}|a story map|a Venn diagram|a labelled diagram`,
      `You want to plan an adventure with a hero and a problem to solve. ${Q}|a story map|a list with two columns|a Venn diagram`,
      `You are about to write a made-up tale about a talking kea. ${Q}|a story map|a labelled diagram|a list with two columns`,
    ], whys: [
      'A story about a puppy needs people, a place, a problem and an ending.',
      'Who, where and what goes wrong are the parts of a story map.',
      'A story map is made to set out the start, problem and ending.',
      'A hero and a problem are parts of a story.',
      'A made-up tale needs characters, a place and a problem planned.',
    ] },
    { id: 'brainstorm', ...ASK, tip: 'Which planner lets you put the topic in the middle and add ideas all around it?', lines: [
      `You want to jot down every idea you have about the sea. ${Q}|a word web|a timeline|a cycle diagram`,
      `You want to collect words that go with winter. ${Q}|a word web|a timeline|a Venn diagram`,
      `You want to brainstorm ideas for a class fair, in no order. ${Q}|a word web|a timeline|a cycle diagram`,
      `You want to gather all you can think of about one topic, forests. ${Q}|a word web|a timeline|a Venn diagram`,
      `You want lots of describing words around the word “dragon”. ${Q}|a word web|a timeline|a list with two columns`,
    ], whys: [
      'A word web takes ideas about the sea in any order.',
      'Winter goes in the middle, and the words go all around it.',
      'Ideas in no order can branch out from the middle of a web.',
      'Forests go in the middle, with every idea joined to it.',
      '“dragon” sits in the middle with describing words around it.',
    ] },
    { id: 'parts', ...ASK, tip: 'You need to see the thing itself, with names pointing to its bits.', lines: [
      `You want to show the parts of a bee. ${Q}|a labelled diagram|a timeline|a story map`,
      `You want to name the parts of a bike. ${Q}|a labelled diagram|a Venn diagram|a timeline`,
      `You want to show where each part of a flower is. ${Q}|a labelled diagram|a story map|a list with two columns`,
      `You want to show the bits inside a torch and what each is called. ${Q}|a labelled diagram|a timeline|a Venn diagram`,
      `You want to point out and name the parts of a waka. ${Q}|a labelled diagram|a story map|a timeline`,
    ], whys: [
      'A drawing of a bee with labels shows each part and its name.',
      'A drawing of a bike lets you point to each part and name it.',
      'A drawing shows where each flower part is, and labels name it.',
      'A drawing of the inside of a torch can name each bit.',
      'A drawing of a waka with labels points out and names its parts.',
    ] },
    { id: 'cycle', ...ASK, tip: 'The last step leads back to the first. Which planner has a ring shape?', lines: [
      `You want to show how rain falls, rises and falls again. ${Q}|a cycle diagram|a Venn diagram|a word web`,
      `You want to show a butterfly’s life going round and round. ${Q}|a cycle diagram|a Venn diagram|a list with two columns`,
      `You want to show the four seasons repeating each year. ${Q}|a cycle diagram|a Venn diagram|a word web`,
      `You want to show how a frog lays eggs that grow into more frogs. ${Q}|a cycle diagram|a list with two columns|a word web`,
      `You want to show steps that loop back to the start. ${Q}|a cycle diagram|a Venn diagram|a story map`,
    ], whys: [
      'Rain falls and rises over and over, so the steps form a ring.',
      'A life that goes round and round is a cycle.',
      'The seasons repeat each year, so they go in a ring.',
      'Frogs lay eggs that become frogs that lay eggs, round again.',
      'Steps that loop back to the start make a cycle.',
    ] },
    { id: 'what-for', ask: 'What is it best for?', tip: 'Picture each planner. Think about its shape and any word you know in its name.', lines: [
      'a Venn diagram|comparing two things|putting dates in order|naming the parts',
      'a timeline|showing what came when|comparing two pets|naming parts of a plant',
      'a story map|planning a made-up tale|comparing two towns|naming parts of a car',
      'a word web|gathering lots of ideas|putting dates in order|showing a loop of steps',
      'a labelled diagram|naming the parts of a thing|weighing up two sides|planning a story',
      'a cycle diagram|showing steps that repeat|naming parts of a shell|weighing up two sides',
    ], whys: [
      'A Venn diagram has overlapping circles, so it compares things.',
      'A timeline is a line of time, so it shows what came when.',
      'A story map plans out the parts of a made-up tale.',
      'A word web spreads out from the middle, so it gathers ideas.',
      'Labels are names, so this planner names the parts of a thing.',
      'A cycle goes round, so it shows steps that repeat.',
    ] },
  ],
};
