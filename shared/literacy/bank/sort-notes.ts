import type { BankSkill, BankType } from './bank';

const UNDER = { ask: 'Where does this note go?' } satisfies Partial<BankType>;

export const SORT_NOTES: BankSkill = {
  id: 'sort-notes',
  help: { title: 'Put each note under the heading it tells about', steps: ['Read the note and ask what it is about.', 'Match it to the heading with the same idea.'] },
  types: [
    { id: 'tui', ask: '', tip: 'Is the note about eating, living somewhere, or how big the bird is?', lines: [
      'You are planning a report on tūī. Where does “drinks flax nectar” go?|Food|Home|Size',
      'You are planning a report on tūī. Where does “nests in trees” go?|Home|Food|Size',
      'You are planning a report on tūī. Where does “about 30 cm long” go?|Size|Food|Home',
      'You are planning a report on tūī. Where does “eats small berries” go?|Food|Home|Size',
      'You are planning a report on tūī. Where does “lives in forests and gardens” go?|Home|Food|Size',
      'You are planning a report on tūī. Where does “bigger than a sparrow” go?|Size|Food|Home',
    ] },
    { id: 'kea', ...UNDER, tip: 'Is the note about what the kea eats, where it lives or what it looks like?', lines: [
      'In a report on kea: “olive green feathers”|Looks|Food|Home',
      'In a report on kea: “lives in the South Island mountains”|Home|Food|Looks',
      'In a report on kea: “eats roots and berries”|Food|Home|Looks',
      'In a report on kea: “long curved beak”|Looks|Food|Home',
      'In a report on kea: “nests in holes among rocks”|Home|Food|Looks',
      'In a report on kea: “orange under its wings”|Looks|Food|Home',
    ] },
    { id: 'bees', ...UNDER, tip: 'Is the note about a body part, a meal or the place bees live?', lines: [
      'In a report on honey bees: “six legs”|Body|Food|Home',
      'In a report on honey bees: “live in a hive”|Home|Body|Food',
      'In a report on honey bees: “eat pollen”|Food|Body|Home',
      'In a report on honey bees: “two pairs of wings”|Body|Food|Home',
      'In a report on honey bees: “build rooms out of wax”|Home|Body|Food',
    ] },
    { id: 'odd-food', ask: '', tip: 'Two notes are about eating or drinking. Find the one that is not.', lines: [
      'Which note does not belong under Food?|has white throat feathers|eats insects|drinks nectar',
      'In a report on sheep, which note does not belong under Food?|has a woolly coat|eats grass|chews hay',
      'In a report on penguins, which note does not belong under Food?|waddles on land|eats small fish|swallows krill',
      'In a report on rabbits, which note does not belong under Food?|has long ears|nibbles clover|munches carrots',
      'In a report on cows, which note does not belong under Food?|has a long tail|eats grass|chews its cud',
    ] },
    { id: 'odd-other', ask: 'Which note does not belong?', tip: 'Read the heading first. Two notes match it and one does not.', lines: [
      'The heading is Home, in a report on rabbits.|eats lettuce|digs a burrow|sleeps underground',
      'The heading is Looks, in a report on pūkeko.|eats plant stems|has a red beak|has blue feathers',
      'The heading is Weather, in a report on a trip.|we packed sandwiches|it was windy|rain fell at noon',
      'The heading is Size, in a report on whales.|sings long songs|longer than a bus|heavier than a truck',
      'The heading is Home, in a report on fish.|has shiny scales|lives in rivers|hides among weeds',
    ] },
    { id: 'heading', ask: 'Which heading fits all the notes?', tip: 'Ask what the three notes have in common.', lines: [
      '“roots, berries, seeds”|Food|Home|Size',
      '“a nest, a burrow, a cave”|Homes|Colours|Food',
      '“red, green, yellow”|Colours|Sizes|Sounds',
      '“squawk, chirp, whistle”|Sounds|Colours|Homes',
      '“goggles, towel, togs”|Things to bring|Places to go|Times to start',
      '“flour, eggs, milk”|What you need|How to cook it|Who will eat it',
    ] },
    { id: 'belongs', ask: '', tip: 'Think about what the heading is asking. Which note answers it?', lines: [
      'Which note belongs under Food?|catches moths|has soft feathers|sleeps in a log',
      'Which note belongs under Home?|lives in a burrow|eats worms|has a long beak',
      'Which note belongs under Looks?|has a spiky back|hunts at night|lives under hedges',
      'Which note belongs under Sounds?|croaks after rain|has webbed feet|eats flies',
      'Which note belongs under Size?|as long as my hand|likes damp places|eats insects',
      'Which note belongs under Movement?|hops on strong legs|has green skin|eats slugs',
    ] },
    { id: 'event', ...UNDER, tip: 'Does the note tell a time, a place or something to take with you?', lines: [
      'In a plan for a picnic: “at the river park”|Where|When|What to bring',
      'In a plan for a picnic: “Sunday at noon”|When|Where|What to bring',
      'In a plan for a picnic: “a rug and cups”|What to bring|Where|When',
      'In a plan for a school fair: “in the hall”|Where|When|What to sell',
      'In a plan for a school fair: “the last Friday in May”|When|Where|What to sell',
      'In a plan for a school fair: “muffins and plants”|What to sell|Where|When',
    ] },
  ],
};
