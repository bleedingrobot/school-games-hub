import type { BankSkill, BankType } from './bank';

const WRITE = { ask: 'What should you write?' } satisfies Partial<BankType>;

export const TEXT_TYPE: BankSkill = {
  id: 'text-type',
  help: { title: 'Choose the writing that suits the job', steps: ['Ask why you are writing: to teach, persuade, inform or entertain.', 'Pick the kind of writing that does that job.'] },
  types: [
    { id: 'steps', ...WRITE, tip: 'Someone needs to do something in order. What helps them follow along?', lines: [
      'You want to teach someone to make pancakes.|a set of steps|a poem|a story',
      'Your friend wants to learn how to fold a paper boat.|a set of steps|a poem|a diary',
      'The new pupil needs to know how to feed the class fish.|a set of steps|a story|a poem',
      'You want to show Koro how to send a photo on his tablet.|a set of steps|a story|a poster',
      'Your cousin wants to plant beans just as you did.|a set of steps|a poem|a thank-you card',
      'The class wants to know how to play your new tag game.|a set of steps|a poem|a diary',
    ] },
    { id: 'persuade', ...WRITE, tip: 'You want someone to agree with you. What will help change their mind?', lines: [
      'You want more bike racks at school.|a letter with reasons|a story|a set of steps',
      'You want your principal to let the class plant a garden.|a letter with reasons|a poem|a recount',
      'You want the council to fix the swings at the park.|a letter with reasons|a story|a recipe',
      'You want your family to get a pet rabbit.|a speech with reasons|a list of names|a recount',
      'You want your school to start a lunchtime chess club.|a letter with reasons|a poem|a diary',
    ] },
    { id: 'report', ...WRITE, tip: 'The job is to share true information. Which kind of writing does that?', lines: [
      'You want to share facts about tuatara.|a report|a story|a recipe',
      'You have found out lots about how volcanoes work.|a report|a poem|an invitation',
      'Your class wants true information about honey bees.|a report|a story|a thank-you card',
      'You have studied the planet Mars and want to explain what it is like.|a report|a recipe|a poem',
      'You want to tell others what you learned about glow-worms.|a report|an invitation|a made-up story',
    ] },
    { id: 'story', ...WRITE, tip: 'This one is made up, to be enjoyed. What kind of writing has characters and events?', lines: [
      'You want to tell of a made-up dragon who learns to surf.|a story|a report|a set of steps',
      'You have dreamed up a girl who finds a door to the moon.|a story|a report|a recipe',
      'You want to entertain little kids with a talking sheep’s adventure.|a story|a list|a report',
      'You have invented a robot who wants to join a kapa haka group.|a story|a recipe|a set of steps',
      'You want to make up an adventure about a lost pirate’s parrot.|a story|a report|a shopping list',
    ] },
    { id: 'poem', ...WRITE, tip: 'Think about short lines that play with sounds and pictures.', lines: [
      'You want a few short rhyming lines about rain.|a poem|a report|a set of steps',
      'You want to paint a picture of autumn leaves in just a few lines.|a poem|a recipe|a list',
      'You want to play with sounds and rhythm to describe the sea.|a poem|a report|a timetable',
      'You want a short verse with a beat about your noisy puppy.|a poem|a set of steps|a report',
      'You want to write lines that rhyme for Nana’s birthday card.|a poem|a report|a recipe',
    ] },
    { id: 'recount', ...WRITE, tip: 'It really happened, and you tell it in order. What is that called?', lines: [
      'You want to tell what happened on your class trip to the zoo.|a recount|a set of steps|a poster',
      'You want to write down what you did on your holiday, in order.|a recount|a recipe|a set of steps',
      'You want to tell Koro how your netball game went last Saturday.|a recount|a recipe|an invitation',
      'The newsletter wants to know what happened on sports day.|a recount|a made-up story|a set of steps',
      'You want to remember each thing your class did at camp.|a recount|a recipe|an advert',
    ] },
    { id: 'short', ...WRITE, tip: 'Think about who will read it and what they need to know or feel.', lines: [
      'You want friends to come to your party on Saturday.|an invitation|a report|a poem',
      'Your aunty sent you a great present and you want to say thanks.|a thank-you card|a report|a set of steps',
      'You need to remember what to buy at the shop.|a list|a story|a report',
      'You want people walking past to see when the school fair is on.|a poster|a diary|a story',
      'You want to write your private thoughts about your day.|a diary|a poster|an advert',
    ] },
    { id: 'purpose', ask: '', tip: 'Think of one you have read. Why did the writer make it?', lines: [
      'What is a recipe for?|to show how to make food|to tell a made-up tale|to ask for a new rule',
      'What is a report for?|to share true information|to invite people over|to tell a made-up tale',
      'What is a story for?|to entertain the reader|to list what to buy|to show how to make food',
      'What is a letter to the principal about a new rule for?|to persuade them|to make them laugh|to teach a game',
      'What is an invitation for?|to ask someone to come|to share facts on birds|to show how to build',
      'What is a set of steps for?|to show how to do a job|to tell a made-up tale|to describe a feeling',
    ] },
  ],
};
