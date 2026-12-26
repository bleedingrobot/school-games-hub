import type { BankSkill } from './bank';


export const OWNER_ONE: BankSkill = {
  id: 'owner-one',
  help: { title: 'One owner: add “’s”', steps: ['Ask who owns it.', 'If there is one owner, add “’s”.', 'If there are lots of them and nothing belongs to them, use no apostrophe.'] },
  types: [
    { id: 'animal', ask: 'Which one fits?', sound: true, tip: 'Only one animal owns it. Where does the apostrophe go?', lines: [
      'One dog has a bowl. It is the __ bowl.|dog’s|dogs|dogs’',
      'One cat has a bed. It is the __ bed.|cat’s|cats|cats’',
      'One horse has a long tail. The __ tail is long.|horse’s|horses|horses’',
      'One bird built a nest. It is the __ nest.|bird’s|birds|birds’',
      'One pig has a pen. This is the __ pen.|pig’s|pigs|pigs’',
      'One rabbit has soft ears. The __ ears are soft.|rabbit’s|rabbits|rabbits’',
    ], why: 'Just one animal owns something here, so it gets an apostrophe and then “s”.' },
    { id: 'name', ask: 'Which one fits?', sound: true, tip: 'A name is one owner. What goes after the name?', lines: [
      'This hat belongs to Mia. It is __ hat.|Mia’s|Mias|Mias’',
      'Tama owns a kite. That is __ kite.|Tama’s|Tamas|Tamas’',
      'Hana has a red bag. I can see __ bag.|Hana’s|Hanas|Hanas’',
      'Sione has a drum. We can hear __ drum.|Sione’s|Siones|Siones’',
      'Rua made a card. I like __ card.|Rua’s|Ruas|Ruas’',
      'Ana has a new bike. This is __ bike.|Ana’s|Anas|Anas’',
    ], why: 'It belongs to one person, so their name gets an apostrophe and then “s”.' },
    { id: 'person', ask: 'Which one fits?', sound: true, tip: 'There is just one person who owns it.', lines: [
      'My dad has a van. We ride in my __ van.|dad’s|dads|dads’',
      'My sister has a boat. It is my __ boat.|sister’s|sisters|sisters’',
      'My cousin has a rattle. It is my __ rattle.|cousin’s|cousins|cousins’',
      'Our teacher has a whistle. I heard our __ whistle.|teacher’s|teachers|teachers’',
      'One girl lost a sock. It is the __ sock.|girl’s|girls|girls’',
      'The chef has a tall hat. The __ hat is white.|chef’s|chefs|chefs’',
    ], why: 'Just one person owns it, so the apostrophe goes before the “s”.' },
    { id: 'thing', ask: 'Which one fits?', sound: true, tip: 'Things can own parts too. There is only one of the thing here.', lines: [
      'The car has a flat tyre. The __ tyre is flat.|car’s|cars|cars’',
      'This book has a torn page. It is the __ page.|book’s|books|books’',
      'One tree has red leaves. The __ leaves are red.|tree’s|trees|trees’',
      'The house has a blue door. The __ door is blue.|house’s|houses|houses’',
      'My chair has a short leg. The __ leg is short.|chair’s|chairs|chairs’',
    ], why: 'One thing has that part, so it takes “’s” just as a person would.' },
    { id: 'phrase', ask: '', sound: true, tip: 'For one owner, the apostrophe comes before the s.', lines: [
      'Which one means the tail of one cat?|the cat’s tail|the cats’ tail|the cats tail',
      'Which one means the hat of one boy?|the boy’s hat|the boys’ hat|the boys hat',
      'Which one means the web of one spider?|the spider’s web|the spiders’ web|the spiders web',
      'Which one means the desk of one teacher?|the teacher’s desk|the teachers’ desk|the teachers desk',
      'Which one means the shell of one snail?|the snail’s shell|the snails’ shell|the snails shell',
    ], why: 'For one owner, “’s” is used. An apostrophe after the “s” would mean more than one.' },
    { id: 'how-many', ask: '', sound: true, tip: 'Cover the apostrophe and anything after it. Is the word left one thing or many?', lines: [
      '“the girl’s bike” How many girls own it?|just one|more than one',
      '“the dog’s ball” How many dogs own it?|just one|more than one',
      '“the duck’s pond” How many ducks own it?|just one|more than one',
      '“my friend’s tent” How many friends own it?|just one|more than one',
      '“the farmer’s gate” How many farmers own it?|just one|more than one',
    ], whys: [
      'Before the apostrophe is “girl”, which means a single girl.',
      'Before the apostrophe is “dog”, which means a single dog.',
      'Before the apostrophe is “duck”, which means a single duck.',
      'Before the apostrophe is “friend”, which means a single friend.',
      'Before the apostrophe is “farmer”, which means a single farmer.',
    ] },
    { id: 'just-many', ask: 'Which one fits?', sound: true, tip: 'Does anything belong to them, or are there just lots of them?', lines: [
      'We saw two __ in the paddock.|cows|cow’s|cows’',
      'Mia has three __ at home.|cats|cat’s|cats’',
      'The __ are swimming in the pond.|ducks|duck’s|ducks’',
      'I packed two __ for lunch.|apples|apple’s|apples’',
      'Six __ sat on the fence.|birds|bird’s|birds’',
      'All the __ ran outside to play.|children|child’s|children’s',
    ], why: 'There is more than one, and nothing belongs to them here, so no apostrophe is needed.' },
    { id: 'sentence', ask: '', sound: true, tip: 'Find the one owner. The apostrophe goes straight after the owner’s word.', lines: [
      'Which one is written correctly?|The boy’s kite is red.|The boys kite is red.|The boy kite’s is red.',
      'Which one is written correctly?|Ben’s dog can swim.|Bens dog can swim.|Ben dog’s can swim.',
      'Which one is written correctly?|I fed the lamb’s mum.|I fed the lambs mum.|I fed the lamb mum’s.',
      'Which one is written correctly?|Our cat’s fur is soft.|Our cats fur is soft.|Our cat fur’s is soft.',
      'Which one is written correctly?|The van’s door is open.|The vans door is open.|The van door’s is open.',
    ], whys: [
      'One boy owns the kite, so “’s” goes straight after “boy”.',
      'Ben owns the dog, so “’s” goes straight after “Ben”.',
      'The mum belongs to one lamb, so “’s” goes straight after “lamb”.',
      'The fur belongs to the cat, so “’s” goes straight after “cat”.',
      'The door belongs to the van, so “’s” goes straight after “van”.',
    ] },
  ],
};
