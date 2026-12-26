import type { BankSkill, BankType } from './bank';

const ASK = { ask: '' } satisfies Partial<BankType>;
const Q = 'Which planner is best?';

export const BEST_PLANNER: BankSkill = {
  id: 'best-planner',
  help: { title: 'Pick a planner that matches the job', steps: ['Ask what you need to show.', 'Order, comparing, ideas and steps each have their own shape.'] },
  types: [
    { id: 'compare', ...ASK, tip: 'You need to show what is the same and what is different.', lines: [
      `You want to compare two birds. ${Q}|a Venn diagram|a timeline|a story map`,
      `You want to show how cats and dogs are alike and unalike. ${Q}|a Venn diagram|a timeline|a word web`,
      `You want to find what two books share and what they don’t. ${Q}|a Venn diagram|a cycle diagram|a timeline`,
      `You want to compare rugby and netball. ${Q}|a Venn diagram|a story map|a timeline`,
      `You want to show what is the same about two towns, and what is not. ${Q}|a Venn diagram|a timeline|a cycle diagram`,
    ] },
    { id: 'order', ...ASK, tip: 'What matters here is what came first and what came next.', lines: [
      `You want to put events in order. ${Q}|a timeline|a Venn diagram|a word web`,
      `You want to show what happened in each year of your life. ${Q}|a timeline|a Venn diagram|a word web`,
      `You want to show the order of things on your school camp. ${Q}|a timeline|a Venn diagram|a labelled diagram`,
      `You want to show when each new part of your town was built. ${Q}|a timeline|a Venn diagram|a word web`,
      `You want to show the dates of a long voyage from start to end. ${Q}|a timeline|a word web|a labelled diagram`,
    ] },
    { id: 'for-against', ...ASK, tip: 'There are two sides to keep apart.', lines: [
      `You want reasons for and against. ${Q}|a list with two columns|a timeline|a story map`,
      `You want to list good and bad points about homework. ${Q}|a list with two columns|a timeline|a cycle diagram`,
      `You want to weigh up the pros and cons of a class pet. ${Q}|a list with two columns|a story map|a labelled diagram`,
      `You want to sort reasons to walk and reasons not to. ${Q}|a list with two columns|a timeline|a cycle diagram`,
      `You want to set out both sides before a debate. ${Q}|a list with two columns|a story map|a timeline`,
    ] },
    { id: 'story', ...ASK, tip: 'A made-up tale has people, a place, a problem and an ending.', lines: [
      `You want to plan a story about a lost puppy. ${Q}|a story map|a Venn diagram|a list with two columns`,
      `You want to plan who is in your tale, where it is and what goes wrong. ${Q}|a story map|a Venn diagram|a cycle diagram`,
      `You want to plan the start, problem and ending of a story. ${Q}|a story map|a Venn diagram|a labelled diagram`,
      `You want to plan an adventure with a hero and a problem to solve. ${Q}|a story map|a list with two columns|a Venn diagram`,
      `You are about to write a made-up tale about a talking kea. ${Q}|a story map|a labelled diagram|a list with two columns`,
    ] },
    { id: 'brainstorm', ...ASK, tip: 'You are collecting lots of ideas around one topic, in no order.', lines: [
      `You want to jot down every idea you have about the sea. ${Q}|a word web|a timeline|a cycle diagram`,
      `You want to collect words that go with winter. ${Q}|a word web|a timeline|a Venn diagram`,
      `You want to brainstorm ideas for a class fair, in no order. ${Q}|a word web|a timeline|a cycle diagram`,
      `You want to gather all you can think of about one topic, forests. ${Q}|a word web|a timeline|a Venn diagram`,
      `You want lots of describing words around the word “dragon”. ${Q}|a word web|a timeline|a list with two columns`,
    ] },
    { id: 'parts', ...ASK, tip: 'You need to show a thing and name the bits of it.', lines: [
      `You want to show the parts of a bee. ${Q}|a labelled diagram|a timeline|a story map`,
      `You want to name the parts of a bike. ${Q}|a labelled diagram|a Venn diagram|a timeline`,
      `You want to show where each part of a flower is. ${Q}|a labelled diagram|a story map|a list with two columns`,
      `You want to show the bits inside a torch and what each is called. ${Q}|a labelled diagram|a timeline|a Venn diagram`,
      `You want to point out and name the parts of a waka. ${Q}|a labelled diagram|a story map|a timeline`,
    ] },
    { id: 'cycle', ...ASK, tip: 'The last step leads back to the first one, again and again.', lines: [
      `You want to show how rain falls, rises and falls again. ${Q}|a cycle diagram|a Venn diagram|a word web`,
      `You want to show a butterfly’s life going round and round. ${Q}|a cycle diagram|a Venn diagram|a list with two columns`,
      `You want to show the four seasons repeating each year. ${Q}|a cycle diagram|a Venn diagram|a word web`,
      `You want to show how a frog lays eggs that grow into more frogs. ${Q}|a cycle diagram|a list with two columns|a word web`,
      `You want to show steps that loop back to the start. ${Q}|a cycle diagram|a Venn diagram|a story map`,
    ] },
    { id: 'what-for', ask: 'What is it best for?', tip: 'Picture the shape of the planner. What would fit in it?', lines: [
      'a Venn diagram|comparing two things|putting dates in order|naming the parts',
      'a timeline|showing what came when|comparing two pets|naming parts of a plant',
      'a story map|planning a made-up tale|comparing two towns|naming parts of a car',
      'a word web|gathering lots of ideas|putting dates in order|showing a loop of steps',
      'a labelled diagram|naming the parts of a thing|weighing up two sides|planning a story',
      'a cycle diagram|showing steps that repeat|naming parts of a shell|weighing up two sides',
    ] },
  ],
};
