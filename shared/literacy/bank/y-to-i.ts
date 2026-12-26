import type { BankSkill, BankType } from './bank';

const ASK = { ask: '' } satisfies Partial<BankType>;
const DOOR = { ask: 'Which ending fits?', sound: true, door: true } satisfies Partial<BankType>;
const END = { ask: 'Which ending fits?', sound: true } satisfies Partial<BankType>;

export const Y_TO_I: BankSkill = {
  id: 'y-to-i',
  help: { title: 'Keep the y or change it to i', steps: ['Look at the letter just before the y.', 'After a, e or o, keep the y.', 'After other letters, change y to i, but keep y before ing.'] },
  types: [
    { id: 'vowel', ...ASK, tip: 'Is the letter before the y a vowel?', lines: [
      'play + ed. What happens to the y?|It stays.|It changes to i.',
      'enjoy + ed. What happens to the y?|It stays.|It changes to i.',
      'stay + ing. What happens to the y?|It stays.|It changes to i.',
      'joy + ful. What happens to the y?|It stays.|It changes to i.',
      'key + s. What happens to the y?|It stays.|It changes to i.',
      'obey + ed. What happens to the y?|It stays.|It changes to i.',
    ] },
    { id: 'consonant', ...ASK, tip: 'Look at the letter before the y. Is it a consonant?', lines: [
      'happy + ness. What happens to the y?|It changes to i.|It stays.',
      'carry + ed. What happens to the y?|It changes to i.|It stays.',
      'funny + er. What happens to the y?|It changes to i.|It stays.',
      'lucky + ly. What happens to the y?|It changes to i.|It stays.',
      'beauty + ful. What happens to the y?|It changes to i.|It stays.',
      'tidy + est. What happens to the y?|It changes to i.|It stays.',
    ] },
    { id: 'ing', ...ASK, tip: 'Look at the ending being added. Would two i letters look right?', lines: [
      'cry + ing. What happens to the y?|It stays.|It changes to i.',
      'carry + ing. What happens to the y?|It stays.|It changes to i.',
      'fly + ing. What happens to the y?|It stays.|It changes to i.',
      'study + ing. What happens to the y?|It stays.|It changes to i.',
      'hurry + ing. What happens to the y?|It stays.|It changes to i.',
      'copy + ing. What happens to the y?|It stays.|It changes to i.',
    ] },
    { id: 'plural-ies', ...DOOR, tip: 'There is a consonant before the y in the word for one.', lines: [
      'One baby, two bab__.|ies|ys|yes',
      'One puppy, three pupp__.|ies|ys|yes',
      'One berry, lots of berr__.|ies|ys|yes',
      'One story, five stor__.|ies|ys|yes',
      'One city, two cit__.|ies|ys|yes',
      'One family, ten famil__.|ies|ys|yes',
    ] },
    { id: 'plural-ys', ...DOOR, tip: 'There is a vowel before the y in the word for one.', lines: [
      'One boy, two bo__.|ys|ies|yes',
      'One day, seven da__.|ys|ies|yes',
      'One tray, four tra__.|ys|ies|yes',
      'One monkey, six monke__.|ys|ies|yes',
      'One donkey, two donke__.|ys|ies|yes',
      'One valley, three valle__.|ys|ies|yes',
    ] },
    { id: 'past', ...END, tip: 'It already happened, and the doing word has a consonant before its y.', lines: [
      'Yesterday I carr__ the box inside.|ied|ies|ying',
      'Last night the baby cr__ for milk.|ied|ies|ying',
      'On Sunday we hurr__ to the game.|ied|ies|ying',
      'Ana cop__ the poem out last week.|ied|ies|ying',
      'We tr__ kina for the first time yesterday.|ied|ies|ying',
      'Dad fr__ some eggs for us last night.|ied|ies|ying',
    ] },
    { id: 'compare', ...END, tip: 'Are two things being compared, or is one the most of all?', lines: [
      'This puppy is happ__ than that one.|ier|iest|yer',
      'My joke was funn__ than yours.|ier|iest|yer',
      'Today is sunn__ than Monday.|ier|iest|yer',
      'That is the funn__ clown of all.|iest|ier|yest',
      'Mia has the tid__ desk in the class.|iest|ier|yest',
      'This is the heav__ pumpkin of them all.|iest|ier|yest',
    ] },
    { id: 'more-endings', ...END, tip: 'Find the word inside, then think about the letter before its y.', lines: [
      'The children played happ__ in the sun.|ily|yly|ely',
      'We lined up our shoes tid__.|ily|yly|ely',
      'A rainbow is a beaut__ sight.|iful|yful|eful',
      'The puppy was very pla__.|yful|iful|eful',
      'Her face was full of happ__.|iness|yness|eness',
      'Sione lifted the light box eas__.|ily|yly|ely',
    ] },
  ],
};
