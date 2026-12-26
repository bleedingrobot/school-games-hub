import type { BankSkill, BankType } from './bank';

const TAP = { ask: 'Tap the part that is wrong.' } satisfies Partial<BankType>;

export const MISTAKE_Y5: BankSkill = {
  id: 'mistake-y5',
  help: { title: 'Read it aloud and listen for the part that is wrong', steps: ['Read the whole sentence slowly.', 'Check the doing words and the small words.', 'Try saying the part another way.'] },
  types: [
    { id: 'was-were', ...TAP, tip: 'Is it one, or more than one? Check the word was or is.', lines: [
      '“The boys was running.”|was|The boys|running',
      '“Two ducks was swimming.”|was|Two ducks|swimming',
      '“We was at the pool.”|was|We|at the pool',
      '“My socks is wet.”|is|My socks|wet',
      '“The kittens was asleep.”|was|The kittens|asleep',
      '“They was baking a cake.”|was|They|baking a cake',
    ] },
    { id: 'of-have', ...TAP, tip: 'After could, would and should, which little word belongs?', lines: [
      '“She could of won.”|could of|She|won',
      '“You should of seen it.”|should of|You|seen it',
      '“I would of helped you.”|would of|helped|you',
      '“We might of missed the bus.”|might of|We|the bus',
      '“He must of gone home.”|must of|gone|home',
    ] },
    { id: 'past-time', ...TAP, tip: 'When did it happen? Check that the doing word matches.', lines: [
      '“Yesterday we walk to school.”|walk|Yesterday|to school',
      '“Last week I play in a match.”|play|Last week|in a match',
      '“Last night Dad cook fish.”|cook|Last night|fish',
      '“An hour ago the rain stop.”|stop|An hour ago|the rain',
      '“Last summer we swim every day.”|swim|Last summer|every day',
      '“On Monday she bring her dog, and we all patted it.”|bring|On Monday|patted it',
    ] },
    { id: 'seen-done', ...TAP, tip: 'Listen to the doing word. Does it need have before it?', lines: [
      '“I seen a whale today.”|seen|a whale|today',
      '“Tama done his jobs early.”|done|his jobs|early',
      '“We seen the fireworks.”|seen|We|the fireworks',
      '“I done my best in the race.”|done|my best|in the race',
      '“She has ate all the grapes.”|has ate|all|the grapes',
    ] },
    { id: 'a-an', ...TAP, tip: 'Check a and an. What sound does the next word start with?', lines: [
      '“I ate a apple at lunch.”|a apple|I ate|at lunch',
      '“Mia found an shell on the sand.”|an shell|Mia found|on the sand',
      '“We saw a eel in the creek.”|a eel|We saw|in the creek',
      '“Ben drew an dragon for me.”|an dragon|Ben drew|for me',
      '“She took a umbrella to school.”|a umbrella|She took|to school',
      '“Our hen laid a egg today.”|a egg|Our hen laid|today',
    ] },
    { id: 'double-no', ...TAP, tip: 'Count the words that mean no. Only one is needed.', lines: [
      '“I don’t have no socks.”|no|I|socks',
      '“We didn’t see nothing there.”|nothing|We|there',
      '“She never told nobody the secret.”|nobody|She|the secret',
      '“He can’t find his hat nowhere.”|nowhere|He|his hat',
      '“There isn’t no milk left.”|no|milk|left',
    ] },
    { id: 'them-those', ...TAP, tip: 'Look at the small words that point to things or people.', lines: [
      '“Pass me them crayons, please.”|them|Pass me|please',
      '“I like them red boots.”|them|I like|boots',
      '“Them puppies are very cute.”|Them|puppies|very cute',
      '“Can you carry them chairs inside?”|them|Can you carry|inside',
      '“Us kids planted a tree.”|Us|planted|a tree',
      '“Me and him are going fishing.”|Me and him|are going|fishing',
    ] },
    { id: 'sound-alike', ...TAP, tip: 'Some words sound the same. Check the meaning of each one.', lines: [
      '“The girls packed there bags.”|there|The girls|packed',
      '“Their going to the beach.”|Their|going|to the beach',
      '“I have to pairs of jandals.”|to|I have|of jandals',
      '“Your the best goalie we have.”|Your|the best goalie|we have',
      '“The dog licked it’s paw.”|it’s|The dog|paw',
      '“We can here the waves.”|here|We can|the waves',
    ] },
  ],
};
