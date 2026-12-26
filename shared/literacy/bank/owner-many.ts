import type { BankSkill, BankType } from './bank';

const FITS = { ask: 'Which one fits?', sound: true } satisfies Partial<BankType>;
const ASK = { ask: '', sound: true } satisfies Partial<BankType>;

export const OWNER_MANY: BankSkill = {
  id: 'owner-many',
  help: { title: 'An apostrophe shows who owns it', steps: ['Ask who owns it, and how many owners there are.', 'Many owners ending in “s”: put the apostrophe after the “s”.', 'Words like children and men add “’s”.'] },
  types: [
    { id: 'people', ...FITS, tip: 'More than one person shares it. Where does the apostrophe go?', lines: [
      'Two boys have the same sister. She is the __ sister.|boys’|boy’s|boys',
      'Three girls share a tent. It is the __ tent.|girls’|girl’s|girls',
      'My two brothers share a room. It is my __ room.|brothers’|brother’s|brothers',
      'The twins have one dad. He is the __ dad.|twins’|twin’s|twins',
      'All the players use one shed. It is the __ shed.|players’|player’s|players',
      'Our teachers share a staffroom. It is the __ room.|teachers’|teacher’s|teachers',
    ], why: 'More than one person owns it and the plural ends in “s”, so the apostrophe goes after the “s”.' },
    { id: 'animals', ...FITS, tip: 'More than one animal shares it. Make the plural first, then add the mark.', lines: [
      'Lots of birds share one tree. It is the __ tree.|birds’|bird’s|birds',
      'Three dogs sleep on one bed. It is the __ bed.|dogs’|dog’s|dogs',
      'Ten hens live in a coop. It is the __ coop.|hens’|hen’s|hens',
      'Two horses share a paddock. It is the __ paddock.|horses’|horse’s|horses',
      'Five ducks swim in a pond. It is the __ pond.|ducks’|duck’s|ducks',
      'The bees built one hive. It is the __ hive.|bees’|bee’s|bees',
    ], why: 'More than one animal owns it. Make the plural with “s”, then put the apostrophe after it.' },
    { id: 'ies', ...FITS, tip: 'The “y” changes to “ies” for more than one. Then where does the mark go?', lines: [
      'Two babies share one cot. It is the __ cot.|babies’|baby’s|babies',
      'Six puppies have one basket. It is the __ basket.|puppies’|puppy’s|puppies',
      'Some ladies have a club. It is the __ club.|ladies’|lady’s|ladies',
      'Two families share a boat. It is the __ boat.|families’|family’s|families',
      'Four bunnies share a hutch. It is the __ hutch.|bunnies’|bunny’s|bunnies',
    ], why: 'There is more than one owner. The plural ends in “ies”, so the apostrophe goes after that “s”.' },
    { id: 'irregular', ...FITS, tip: 'This word already means more than one without adding s.', lines: [
      'Lots of children made this garden. It is the __ garden.|children’s|child’s|children',
      'The men have a team. It is the __ team.|men’s|man’s|men',
      'The women have a choir. It is the __ choir.|women’s|woman’s|women',
      'Three mice share a nest. It is the __ nest.|mice’s|mouse’s|mice',
      'The geese have a pen. It is the __ pen.|geese’s|goose’s|geese',
    ], why: 'This word already means more than one with no added “s”, so it takes “’s” to show owning.' },
    { id: 'one-owner', ...FITS, tip: 'Count the owners. For one owner, write the owner’s word, then the apostrophe, then “s”.', lines: [
      'One dog has a ball. It is the __ ball.|dog’s|dogs’|dogs',
      'My only sister has a bike. It is my __ bike.|sister’s|sisters’|sisters',
      'A single bird built this nest. It is the __ nest.|bird’s|birds’|birds',
      'One boy lost a shoe. It is the __ shoe.|boy’s|boys’|boys',
      'Our one cat has a bell. It is the __ bell.|cat’s|cats’|cats',
      'One baby has a rattle. It is the __ rattle.|baby’s|babies’|babies',
    ], why: 'There is only one owner, so the apostrophe comes after that one word, before the “s”.' },
    { id: 'how-many', ask: '', tip: 'Look at the word in front of the apostrophe. Is that word one thing or more than one?', lines: [
      '“This is the girls’ team.” How many girls does it belong to?|more than one|just one',
      '“That is the dog’s bowl.” How many dogs does it belong to?|just one|more than one',
      '“Here is the cats’ basket.” How many cats does it belong to?|more than one|just one',
      '“I found the boy’s bag.” How many boys does it belong to?|just one|more than one',
      '“We fed the lambs’ mothers.” How many lambs are there?|more than one|just one',
      '“I held the kitten’s paw.” How many kittens does it belong to?|just one|more than one',
    ], whys: [
      'The apostrophe comes after “girls”, and that word means more than one.',
      'The apostrophe comes after “dog”, and that word means just one.',
      'The apostrophe comes after “cats”, and that word means more than one.',
      'The apostrophe comes after “boy”, and that word means just one.',
      'The apostrophe comes after “lambs”, and that word means more than one.',
      'The apostrophe comes after “kitten”, and that word means just one.',
    ] },
    { id: 'which-phrase', ...ASK, tip: 'There are many owners. Look for the mark after the plural.', lines: [
      'Which one means “the nest of many birds”?|the birds’ nest|the bird’s nest|the birds nest',
      'Which one means “the hats of some clowns”?|the clowns’ hats|the clown’s hats|the clowns hats',
      'Which one means “the den of two foxes”?|the foxes’ den|the fox’s den|the foxes den',
      'Which one means “the toys of the babies”?|the babies’ toys|the baby’s toys|the babies toys',
      'Which one means “the room of the children”?|the children’s room|the child’s room|the children room',
      'Which one means “the coats of three boys”?|the boys’ coats|the boy’s coats|the boys coats',
    ], whys: [
      'There are many birds, so the apostrophe goes after the “s” in “birds”.',
      'There are some clowns, so the apostrophe goes after the “s” in “clowns”.',
      'There are two foxes, so the apostrophe goes after the “s” in “foxes”.',
      'There are babies, so the apostrophe goes after the “s” in “babies”.',
      '“children” already means more than one, so it takes “’s”.',
      'There are three boys, so the apostrophe goes after the “s” in “boys”.',
    ] },
    { id: 'who-owns', ask: '', tip: 'Read only the letters before the apostrophe. That is the owner. Is it one or many?', lines: [
      '“The pupils’ art is on the wall.” Whose art is it?|many pupils|one pupil',
      '“The pilot’s hat is blue.” Whose hat is it?|one pilot|many pilots',
      '“The farmers’ market is open.” Whose market is it?|many farmers|one farmer',
      '“My friend’s bike is red.” Whose bike is it?|one friend|many friends',
      '“The ponies’ hay is fresh.” Whose hay is it?|many ponies|one pony',
      '“The puppy’s ears are soft.” Whose ears are they?|one puppy|many puppies',
    ], whys: [
      '“pupils” comes before the apostrophe, and that means lots of them.',
      '“pilot” comes before the apostrophe, and that means just one.',
      '“farmers” comes before the apostrophe, and that means lots of them.',
      '“friend” comes before the apostrophe, and that means just one.',
      '“ponies” comes before the apostrophe, and that means lots of them.',
      '“puppy” comes before the apostrophe, and that means just one.',
    ] },
  ],
};
