import type { BankSkill } from './bank';

/** NZC English 2026 p. 71: Pick the key words */
export const KEY_WORDS: BankSkill = {
  id: 'key-words',
  help: { title: 'Keep the words that carry the facts', steps: ['Ask who or what it is, and what matters about it.', 'Leave out small words like the, is and a.'] },
  types: [
    { id: 'best-note', ask: 'Which is the best note?', tip: 'A good note is short, makes sense and keeps the main fact.', lines: [
      '“Kiwi sleep in burrows all day.”|kiwi: in burrows by day|kiwi are all the|birds in the day',
      '“Bees make honey from nectar.”|bees: nectar to honey|bees make from|sweet and sticky',
      '“Tuatara can live for over sixty years.”|tuatara: live 60+ years|tuatara can for|old sixty over',
      '“Our hens lay more eggs in spring.”|hens: more eggs in spring|our more in|spring is nice',
      '“The kauri tree grows very slowly.”|kauri: slow growing|the very tree|trees are green',
    ] },
    { id: 'keeps', ask: 'Which note keeps what matters?', tip: 'Which facts would someone need? Check none are lost.', lines: [
      '“The bus leaves at nine from the front gate.”|bus: 9, front gate|the bus leaves|there is a gate',
      '“Bring a hat and water on Friday.”|Fri: bring hat, water|bring a, and on|Friday is soon',
      '“Swimming is on Monday at the town pool.”|swim: Mon, town pool|pool is at the|swimming is fun',
      '“The library shuts at five on weekdays.”|library: shuts 5, weekdays|the at on shuts|books in a library',
      '“Mum needs flour and eggs from the shop.”|shop: flour, eggs|Mum needs from|go to the shop',
    ] },
    { id: 'drop-word', ask: 'Which word can your note leave out?', tip: 'Cover each word in turn. Which one can go without losing a fact?', lines: [
      '“The dog chased a very big ball.”|very|dog|ball',
      '“Penguins really love to eat fish.”|really|Penguins|fish',
      '“Our trip is actually on Tuesday.”|actually|trip|Tuesday',
      '“Eels can swim quite long distances.”|quite|Eels|swim',
      '“Sharks really do have sharp teeth.”|really|Sharks|teeth',
    ] },
    { id: 'key-word', ask: 'Which is a key word?', tip: 'Key words tell you who, what, where or when.', lines: [
      '“A wētā hides in the log.”|wētā|the|in',
      '“We will plant kūmara soon.”|kūmara|will|we',
      '“The glacier is made of ice.”|glacier|of|is',
      '“It was a very windy day.”|windy|was|very',
      '“They saw a pod of dolphins.”|dolphins|they|of',
    ] },
    { id: 'expand', ask: 'Which sentence matches the note?', tip: 'Every word in the note should show up as a fact in the sentence.', lines: [
      'moa: huge, no wings|Moa were huge, with no wings.|Moa had huge wings.|Moa were small with no tails.',
      'gecko: hunts at night|A gecko hunts after dark.|A gecko sleeps at night.|A gecko hunts at midday.',
      'camp: Thurs, bring torch|Bring a torch on Thursday.|Bring a tent on Thursday.|Buy a torch after camp.',
      'pūkeko: red beak|A pūkeko has a red beak.|A pūkeko has a red tail.|A pūkeko has a blue beak.',
      'weka: cannot fly, eats insects|A weka hunts bugs on foot.|A weka flies to find seeds.|A weka eats only berries.',
    ] },
    { id: 'search', ask: 'Which key words would you search?', tip: 'Pick the words that name the thing and what you want to know.', lines: [
      'You want to find out what tuatara eat.|tuatara food|I want to|find out what',
      'You want to know how to make a kite.|make a kite|how to know|want a thing',
      'You want to know when the pool opens.|pool opening times|when does the|I want pool',
      'You want to learn how tall kauri grow.|kauri height|how do they|learn about tall',
      'You want to find where orca live.|orca habitat|where do they|find some live',
    ] },
    { id: 'lost', ask: 'Which note has lost an important fact?', tip: 'Check each note against the sentence, one fact at a time.', lines: [
      '“The fair is on Saturday at the school.”|fair at school|Sat: fair at school|school fair, Saturday',
      '“Training is at four on the top field.”|training: top field|training: 4, top field|top field, 4: training',
      '“Kea live in the mountains of the South Island.”|kea: live in mountains|kea: South Island mountains|South Is. mountains: kea',
      '“Feed the cat twice a day.”|feed cat|cat: feed 2x a day|feed cat twice daily',
      '“The show costs two dollars for children.”|show: $2|show: kids $2|kids pay $2 for show',
    ] },
    { id: 'sum-up', ask: 'Which key phrase sums it up?', tip: 'What one idea joins all the details together?', lines: [
      '“Tūī drink nectar, eat berries and catch insects.”|what tūī eat|where tūī nest|how tūī look',
      '“Wear a helmet, use lights and check your brakes.”|bike safety|bike colours|bike races',
      '“Turn off taps, take short showers and fix drips.”|saving water|heating water|drinking water',
      '“Seals have flippers, whiskers and thick fur.”|seal body parts|seal food|seal sounds',
      '“First sift, then stir, then bake for ten minutes.”|baking steps|shopping list|kitchen rules',
    ] },
  ],
};
