import type { BankSkill, BankType } from './bank';

const FITS = { ask: 'Which one fits?', sound: true } satisfies Partial<BankType>;

export const APOSTROPHES_ALL: BankSkill = {
  id: 'apostrophes-all',
  help: { title: 'Apostrophes show who owns something', steps: ['One owner: add an apostrophe and “s”, like the cat’s bowl.', 'More than one owner, ending in “s”: add only an apostrophe, like the cats’ bowls.', '“its” shows owning. “it’s” means it is or it has.'] },
  types: [
    { id: 'one', ...FITS, tip: 'There is only one owner. Where does the apostrophe go?', lines: [
      'The bone belongs to the dog. It is the __ bone.|dog’s|dogs’|dogs',
      'The hat belongs to my friend. It is my __ hat.|friend’s|friends’|friends',
      'The nest belongs to one bird. It is the __ nest.|bird’s|birds’|birds',
      'The bag belongs to the teacher. It is the __ bag.|teacher’s|teachers’|teachers',
      'The kite belongs to one girl. It is the __ kite.|girl’s|girls’|girls',
    ], why: 'There is just one owner, so the apostrophe comes first and then the “s”.' },
    { id: 'many-s', ...FITS, tip: 'There is more than one owner, and the word already ends in s.', lines: [
      'Three dogs share a bed. It is the __ bed.|dogs’|dog’s|dogs',
      'Two coaches work with one team. It is the __ team.|coaches’|coach’s|coaches',
      'All the players have one shed. It is the __ shed.|players’|player’s|players',
      'My two sisters share a room. It is my __ room.|sisters’|sister’s|sisters',
      'Five ducks swim in their pond. It is the __ pond.|ducks’|duck’s|ducks',
      'Two teams share a coach. She is the __ coach.|teams’|team’s|teams',
    ], why: 'There is more than one owner and the word ends in “s”, so the apostrophe goes after it.' },
    { id: 'many-other', ...FITS, tip: 'This word means more than one but has no “s” at the end. Add an apostrophe, then “s”.', lines: [
      'The hats belong to the children. They are the __ hats.|children’s|childrens’|childrens',
      'The boots belong to the men. They are the __ boots.|men’s|mens’|mens',
      'The team is made up of women. It is a __ team.|women’s|womens’|womens',
      'The toys belong to some mice in a story. They are the __ toys.|mice’s|mouse’s|mice',
      'The eggs belong to the geese. They are the __ eggs.|geese’s|goose’s|geese',
    ], why: 'The word already means more than one without an “s”, so it takes an apostrophe and then “s”.' },
    { id: 'names', ...FITS, tip: 'A name is one owner. What do you add to it?', lines: [
      'The bike belongs to Tama. It is __ bike.|Tama’s|Tamas’|Tamas',
      'The drum belongs to Mia. It is __ drum.|Mia’s|Mias’|Mias',
      'The cap belongs to Sione. It is __ cap.|Sione’s|Siones’|Siones',
      'The puppy belongs to Ana. It is __ puppy.|Ana’s|Anas’|Anas',
      'The guitar belongs to Koro. It is __ guitar.|Koro’s|Koros’|Koros',
    ], why: 'A name stands for one owner, so add an apostrophe and then “s”.' },
    { id: 'its', ...FITS, tip: 'Can you say it is in the gap? If not, you want the owning word.', lines: [
      'The dog wagged __ tail.|its|it’s',
      'The tree dropped __ leaves.|its|it’s',
      'The cat licked __ paws.|its|it’s',
      'The bird sat on __ eggs.|its|it’s',
      'The school has __ own garden.|its|it’s',
      'The snail hid inside __ shell.|its|it’s',
    ], why: 'It shows that something belongs to it, and “it is” would not make sense there.' },
    { id: 'it-is', ...FITS, tip: 'Try saying it is or it has in the gap. Does it work?', lines: [
      '__ raining again.|It’s|Its',
      'I think __ nearly lunch time.|it’s|its',
      '__ been a fun day.|It’s|Its',
      'Put on a hat, because __ sunny.|it’s|its',
      'Look, __ a rainbow!|it’s|its',
    ], whys: [
      'You can say “It is raining again”, so it needs the apostrophe.',
      'You can say “it is nearly lunch time”, so it needs the apostrophe.',
      'You can say “It has been a fun day”, so it needs the apostrophe.',
      'You can say “because it is sunny”, so it needs the apostrophe.',
      'You can say “it is a rainbow”, so it needs the apostrophe.',
    ] },
    { id: 'no-owner', ...FITS, tip: 'Is anything being owned here, or are there just more than one?', lines: [
      'Three __ sat on the fence.|cats|cat’s|cats’',
      'We picked ten __ for the pie.|apples|apple’s|apples’',
      'The __ are swimming in the bay.|seals|seal’s|seals’',
      'I have two __ and one aunty.|uncles|uncle’s|uncles’',
      'Dad grows __ in the garden.|beans|bean’s|beans’',
      'Lots of __ came to the fair.|families|family’s|families’',
    ], why: 'Nothing is owned here. The word just means more than one, so it has no apostrophe.' },
    { id: 'how-many', ask: 'How many owners?', tip: 'Look where the apostrophe sits, before the s or after it.', lines: [
      '“the girl’s room”|one girl|more than one girl',
      '“the boys’ tent”|more than one boy|one boy',
      '“my friend’s dog”|one friend|more than one friend',
      '“the horses’ paddock”|more than one horse|one horse',
      '“the farmer’s truck”|one farmer|more than one farmer',
      '“our neighbours’ tree”|more than one neighbour|one neighbour',
    ], whys: [
      'The apostrophe is before the “s”, so one girl owns the room.',
      'The apostrophe is after the “s”, so more than one boy shares the tent.',
      'The apostrophe is before the “s”, so one friend owns the dog.',
      'The apostrophe is after the “s”, so the paddock is for more than one horse.',
      'The apostrophe is before the “s”, so one farmer owns the truck.',
      'The apostrophe is after the “s”, so more than one neighbour owns the tree.',
    ] },
  ],
};
