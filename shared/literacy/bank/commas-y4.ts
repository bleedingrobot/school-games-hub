import type { BankSkill } from './bank';


export const COMMAS_Y4: BankSkill = {
  id: 'commas-y4',
  help: { title: 'Commas in lists and after an opener', steps: ['In a list, put a comma between the things.', 'You do not need one before the last and.', 'Put a comma after an opener that says when, where or how.'] },
  types: [
    { id: 'opener-pick', ask: '', sound: true, tip: 'Find the opening words that say when or where. The comma goes after them.', lines: [
      'Which one has the comma in the right place?|After tea, we played.|After, tea we played.|After tea we, played.',
      'Which one has the comma in the right place?|At the beach, we swam.|At the, beach we swam.|At the beach we, swam.',
      'Which one has the comma in the right place?|Before school, I read.|Before, school I read.|Before school I, read.',
      'Which one has the comma in the right place?|In the shed, Dad sang.|In, the shed Dad sang.|In the shed Dad, sang.',
      'Which one has the comma in the right place?|Last night, it rained.|Last, night it rained.|Last night it, rained.',
    ] },
    { id: 'list-where', ask: '', sound: true, tip: 'Find the things in the list. The comma goes between the first two.', lines: [
      '“I packed a hat a towel and a drink.” Where does the comma go?|after hat|after packed|after and',
      '“We saw a seal a crab and a gull.” Where does the comma go?|after seal|after saw|after and',
      '“Mia has a cat a dog and a fish.” Where does the comma go?|after cat|after has|after and',
      '“I like plums pears and grapes.” Where does the comma go?|after plums|after like|after and',
      '“Dad bought bread milk and eggs.” Where does the comma go?|after bread|after bought|after and',
      '“Our flag is red white and blue.” Where does the comma go?|after red|after is|after and',
    ] },
    { id: 'opener-where', ask: '', sound: true, tip: 'Read the words that set the scene. Pause where they end.', lines: [
      '“In the morning we went fishing.” Where does the comma go?|after morning|after the|after went',
      '“After the game we had oranges.” Where does the comma go?|after game|after the|after had',
      '“Under the bed I found my shoe.” Where does the comma go?|after bed|after the|after found',
      '“On Saturday Ana baked scones.” Where does the comma go?|after Saturday|after On|after baked',
      '“Down at the river we saw eels.” Where does the comma go?|after river|after at|after saw',
      '“Early one morning the birds sang.” Where does the comma go?|after morning|after one|after birds',
    ] },
    { id: 'list-pick', ask: '', sound: true, tip: 'Each thing in the list is kept apart from the next one.', lines: [
      'Which one has the commas in the right places?|I like red, blue and pink.|I like, red blue and pink.|I like red blue, and pink.',
      'Which one has the commas in the right places?|We ran, hid and laughed.|We, ran hid and laughed.|We ran hid, and laughed.',
      'Which one has the commas in the right places?|Get a cup, a fork and a pan.|Get a cup a fork, and a pan.|Get, a cup a fork and a pan.',
      'Which one has the commas in the right places?|Rua, Tama and Mia sang.|Rua Tama, and Mia sang.|Rua Tama and, Mia sang.',
      'Which one has the commas in the right places?|I saw cows, pigs and hens.|I saw, cows pigs and hens.|I saw cows pigs, and hens.',
    ] },
    { id: 'list-mark', ask: 'Which mark fits?', sound: true, tip: 'The sentence has not finished yet. It is only moving on to the next thing.', lines: [
      'I need a pen__ a ruler and a book.|,|.|?',
      'She grows beans__ peas and corn.|,|.|?',
      'We fed the hens__ ducks and geese.|,|.|?',
      'Sione can juggle__ skip and hop.|,|.|?',
      'The kite is green__ gold and white.|,|.|?',
    ] },
    { id: 'opener-mark', ask: 'Which mark fits?', sound: true, tip: 'The first part is only the start. The sentence keeps going.', lines: [
      'When it rains__ we play inside.|,|.|?',
      'If you are ready__ we can begin.|,|.|?',
      'After we had eaten__ we washed up.|,|.|?',
      'As the sun set__ the sky turned pink.|,|.|?',
      'While Mum was busy__ we made a card.|,|.|?',
    ] },
    { id: 'one-word', ask: '', sound: true, tip: 'The first word gets the sentence going. Take a small pause after it.', lines: [
      '“Suddenly the lights came on.” Where does the comma go?|after Suddenly|after the|after came',
      '“Next we washed the car.” Where does the comma go?|after Next|after we|after washed',
      '“Finally the bus arrived.” Where does the comma go?|after Finally|after the|after bus',
      '“Yesterday our class saw a play.” Where does the comma go?|after Yesterday|after our|after saw',
      '“Luckily I had a spare pencil.” Where does the comma go?|after Luckily|after I|after had',
    ] },
    { id: 'count', ask: 'How many things are listed?', tip: 'Commas keep the things apart, and and joins the last one.', lines: [
      '“I packed socks, a hat and a map.”|three|two|four',
      '“We saw a tūī and a kererū.”|two|three|four',
      '“Mia drew a sun, a tree, a bee and a hut.”|four|three|five',
      '“Get flour, eggs, milk, butter and jam.”|five|four|six',
      '“Koro grows kūmara, beans and corn.”|three|two|four',
    ] },
  ],
};
