import type { BankSkill, BankType } from './bank';

const PICK = { ask: '', sound: true } satisfies Partial<BankType>;
const RIGHT = 'Which one is written correctly?';

export const COMMAS_Y5: BankSkill = {
  id: 'commas-y5',
  help: { title: 'Put a comma on each side of extra detail', steps: ['Find the words you could take out and still have a sentence.', 'Put a comma before them and after them.', 'At the end of a sentence, you only need the comma before them.'] },
  types: [
    { id: 'pet-name', ...PICK, tip: 'Find the name. It is extra detail, so look on both sides of it.', lines: [
      `${RIGHT}|My dog, Rex, is old.|My dog Rex, is old.|My dog, Rex is old.`,
      `${RIGHT}|My cat, Miso, is shy.|My cat Miso, is shy.|My cat, Miso is, shy.`,
      `${RIGHT}|Our hen, Dot, lays eggs.|Our hen Dot, lays eggs.|Our hen, Dot lays, eggs.`,
      `${RIGHT}|His pony, Star, can jump.|His pony Star, can jump.|His pony, Star can, jump.`,
      `${RIGHT}|Her fish, Bubbles, is gold.|Her fish Bubbles, is gold.|Her fish, Bubbles is, gold.`,
      `${RIGHT}|Our goat, Pip, eats hats.|Our goat Pip, eats hats.|Our goat, Pip eats, hats.`,
    ] },
    { id: 'who', ...PICK, tip: 'The part that starts with who is extra. Where does it start and stop?', lines: [
      `${RIGHT}|Jo, who is ten, can ski.|Jo who is ten, can ski.|Jo, who is, ten can ski.`,
      `${RIGHT}|Sam, who is tall, won.|Sam who is tall, won.|Sam, who is, tall won.`,
      `${RIGHT}|Ria, who can sing, smiled.|Ria who can sing, smiled.|Ria, who can, sing smiled.`,
      `${RIGHT}|Max, who loves art, drew.|Max who loves art, drew.|Max, who loves, art drew.`,
      `${RIGHT}|Ari, who was last, waved.|Ari who was last, waved.|Ari, who was, last waved.`,
    ] },
    { id: 'where-two', ask: '', tip: 'Find the extra words in the middle. The commas go just before and just after them.', lines: [
      '“Mr Lee our bus driver sings.” Where do the two commas go?|after Lee and driver|after our and bus|after bus and sings',
      '“Ana my big sister plays netball.” Where do the two commas go?|after Ana and sister|after my and big|after big and plays',
      '“Ben a quick runner won the race.” Where do the two commas go?|after Ben and runner|after a and quick|after quick and won',
      '“Our teacher Mrs Hill grows beans.” Where do the two commas go?|after teacher and Hill|after Our and Mrs|after Mrs and grows',
      '“The kiwi a shy bird hunts at night.” Where do the two commas go?|after kiwi and bird|after The and shy|after shy and hunts',
      '“Tama the team captain has the ball.” Where do the two commas go?|after Tama and captain|after the and team|after team and has',
    ] },
    { id: 'where-end', ask: '', tip: 'The extra detail comes last. Where does it begin?', lines: [
      '“We visited Rotorua a steamy town.” Where does the comma go?|after Rotorua|after visited|after steamy',
      '“I fed Coco our pet rabbit.” Where does the comma go?|after Coco|after fed|after pet',
      '“We climbed Rangitoto an old volcano.” Where does the comma go?|after Rangitoto|after climbed|after old',
      '“Dad cooked kūmara my favourite food.” Where does the comma go?|after kūmara|after cooked|after favourite',
      '“Meet Sione my best friend.” Where does the comma go?|after Sione|after Meet|after best',
      '“We saw a tuatara a rare reptile.” Where does the comma go?|after tuatara|after saw|after rare',
    ] },
    { id: 'count-two', ask: '', tip: 'Find the extra detail. Is there a comma on each side of it already?', lines: [
      '“Wellington our capital city is windy.” How many commas are missing?|2|1|3',
      '“Nana a great cook makes plum jam.” How many commas are missing?|2|1|3',
      '“Our dog a fluffy pup loves mud.” How many commas are missing?|2|1|3',
      '“Mia, who is nine can juggle.” How many commas are missing?|1|2|3',
      '“Mr Ngata our coach, blew the whistle.” How many commas are missing?|1|2|3',
      '“The moa, a giant bird could not fly.” How many commas are missing?|1|2|3',
    ] },
    { id: 'extra-words', ask: 'Which words are extra detail?', tip: 'Take each choice out. Which one leaves a sentence that still makes sense?', lines: [
      '“Sam, a keen baker, made scones.”|a keen baker|made scones|Sam',
      '“Lily, my cousin, has a kayak.”|my cousin|has a kayak|Lily',
      '“The pūkeko, a blue bird, ran off.”|a blue bird|ran off|The pūkeko',
      '“Our car, an old van, is slow.”|an old van|is slow|Our car',
      '“Rua, who likes maps, led the way.”|who likes maps|led the way|Rua',
      '“Napier, a sunny city, is by the sea.”|a sunny city|is by the sea|Napier',
    ] },
    { id: 'gap', ask: 'What goes in the gap?', sound: true, tip: 'Look for the extra detail. Which mark goes beside it without ending the sentence?', lines: [
      'My nana__ a great cook, makes jam.|,|.|?',
      'Kiri__ my best friend, has a new bike.|,|.|?',
      'The kererū, a plump bird__ sat on the fence.|,|.|?',
      'Our pool, which is small__ is lots of fun.|,|.|?',
      'We love Fridays__ the best day of the week.|,|.|?',
    ] },
    { id: 'which-add', ask: '', tip: 'Look for a name followed by words that tell more about it.', lines: [
      'Which sentence needs two more commas?|Leo my brother can swim.|Leo and my brother can swim.|Leo helps my brother swim.',
      'Which sentence needs two more commas?|Eve our vet is kind.|Eve and our vet are kind.|Eve thinks our vet is kind.',
      'Which sentence needs two more commas?|Koa a fast boy won.|Koa ran fast and won.|Koa was a very fast boy.',
      'Which sentence needs two more commas?|Tui my cat naps a lot.|Tui and my cat nap a lot.|Tui says my cat naps a lot.',
      'Which sentence needs two more commas?|Ella the chef made soup.|Ella and the chef made soup.|Ella helped the chef cook.',
    ] },
  ],
};
