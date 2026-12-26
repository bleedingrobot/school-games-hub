import type { BankSkill, BankType } from './bank';

const ASK = { ask: '' } satisfies Partial<BankType>;
const DOOR = { ask: 'Which ending fits?', sound: true, door: true } satisfies Partial<BankType>;
const END = { ask: 'Which ending fits?', sound: true } satisfies Partial<BankType>;

export const Y_TO_I: BankSkill = {
  id: 'y-to-i',
  help: { title: 'Keep the “y” or change it to “i”', steps: ['Look at the letter just before the “y”.', 'After a vowel, usually keep the “y”.', 'After a consonant, change “y” to “i”, but keep “y” before “ing”.'] },
  types: [
    { id: 'vowel', ...ASK, tip: 'Look at the letter before the “y”. Is it a vowel?', lines: [
      'play + ed. What happens to the y?|It stays.|It changes to i.',
      'enjoy + ed. What happens to the y?|It stays.|It changes to i.',
      'stay + ing. What happens to the y?|It stays.|It changes to i.',
      'joy + ful. What happens to the y?|It stays.|It changes to i.',
      'key + s. What happens to the y?|It stays.|It changes to i.',
      'obey + ed. What happens to the y?|It stays.|It changes to i.',
    ], whys: [
      '“a” is a vowel before the “y”, so it stays: played.',
      '“o” is a vowel before the “y”, so it stays: enjoyed.',
      '“a” is a vowel before the “y”, so it stays: staying.',
      '“o” is a vowel before the “y”, so it stays: joyful.',
      '“e” is a vowel before the “y”, so it stays: keys.',
      '“e” is a vowel before the “y”, so it stays: obeyed.',
    ], also: { title: 'Or try this', steps: ['Think of toy and toys, or pray and praying.', 'What happens to the “y” in those?'] } },
    { id: 'consonant', ...ASK, tip: 'Look at the letter before the “y”. Is it a consonant?', lines: [
      'happy + ness. What happens to the y?|It changes to i.|It stays.',
      'carry + ed. What happens to the y?|It changes to i.|It stays.',
      'funny + er. What happens to the y?|It changes to i.|It stays.',
      'lucky + ly. What happens to the y?|It changes to i.|It stays.',
      'beauty + ful. What happens to the y?|It changes to i.|It stays.',
      'tidy + est. What happens to the y?|It changes to i.|It stays.',
    ], whys: [
      '“p” before the “y” is a consonant, so it changes: happiness.',
      '“r” before the “y” is a consonant, so it changes: carried.',
      '“n” before the “y” is a consonant, so it changes: funnier.',
      '“k” before the “y” is a consonant, so it changes: luckily.',
      '“t” before the “y” is a consonant, so it changes: beautiful.',
      '“d” before the “y” is a consonant, so it changes: tidiest.',
    ], also: { title: 'Or try this', steps: ['Think of lazy and lazily, or silly and silliness.', 'See what took the place of the “y”.'] } },
    { id: 'ing', ...ASK, tip: 'Look at the ending being added. If the “y” became “i”, would two “i” letters meet?', lines: [
      'cry + ing. What happens to the y?|It stays.|It changes to i.',
      'carry + ing. What happens to the y?|It stays.|It changes to i.',
      'fly + ing. What happens to the y?|It stays.|It changes to i.',
      'study + ing. What happens to the y?|It stays.|It changes to i.',
      'hurry + ing. What happens to the y?|It stays.|It changes to i.',
      'copy + ing. What happens to the y?|It stays.|It changes to i.',
    ], why: 'The ending is “ing”. Changing the “y” would put two “i” letters together, so it stays.', also: { title: 'Or try this', steps: ['Say try and trying, or dry and drying.', 'The “y” is still there before “ing”.'] } },
    { id: 'plural-ies', ...DOOR, tip: 'There is a consonant before the “y” in the word for one.', lines: [
      'One baby, two bab__.|ies|ys|yes',
      'One puppy, three pupp__.|ies|ys|yes',
      'One berry, lots of berr__.|ies|ys|yes',
      'One story, five stor__.|ies|ys|yes',
      'One city, two cit__.|ies|ys|yes',
      'One family, ten famil__.|ies|ys|yes',
    ], why: 'A consonant comes before the “y”, so the “y” changes to “i” and you add “es”.', also: { title: 'Or try this', steps: ['One fly, two flies. One lady, two ladies.'] } },
    { id: 'plural-ys', ...DOOR, tip: 'There is a vowel before the “y” in the word for one.', lines: [
      'One boy, two bo__.|ys|ies|yes',
      'One day, seven da__.|ys|ies|yes',
      'One tray, four tra__.|ys|ies|yes',
      'One monkey, six monke__.|ys|ies|yes',
      'One donkey, two donke__.|ys|ies|yes',
      'One valley, three valle__.|ys|ies|yes',
    ], why: 'A vowel comes before the “y”, so keep the “y” and just add “s”.', also: { title: 'Or try this', steps: ['One toy, two toys. One key, two keys.'] } },
    { id: 'past', ...END, tip: 'It already happened, and the doing word has a consonant before its “y”.', lines: [
      'Yesterday I carr__ the box inside.|ied|ies|ying',
      'Last night the baby cr__ for milk.|ied|ies|ying',
      'On Sunday we hurr__ to the game.|ied|ies|ying',
      'Ana cop__ the poem out last week.|ied|ies|ying',
      'We tr__ kina for the first time yesterday.|ied|ies|ying',
      'Dad fr__ some eggs for us last night.|ied|ies|ying',
    ], why: 'It already happened. A consonant comes before the “y”, so it changes to “i” and you add “ed”.', also: { title: 'Or try this', steps: ['Reply becomes replied, and dry becomes dried.', 'Worry becomes worried.'] } },
    { id: 'compare', ...END, tip: 'Comparing two? The ending has “er”. The most of all? It has “est”. Check what the “y” does.', lines: [
      'This puppy is happ__ than that one.|ier|iest|yer',
      'My joke was funn__ than yours.|ier|iest|yer',
      'Today is sunn__ than Monday.|ier|iest|yer',
      'That is the funn__ clown of all.|iest|ier|yest',
      'Mia has the tid__ desk in the class.|iest|ier|yest',
      'This is the heav__ pumpkin of them all.|iest|ier|yest',
    ], whys: [
      '“than” shows two puppies are compared, and the “y” changes to “i”.',
      '“than” shows two jokes are compared, and the “y” changes to “i”.',
      '“than” shows two days are compared, and the “y” changes to “i”.',
      '“of all” means the most, and the “y” changes to “i”.',
      '“in the class” means the most of them all, and the “y” changes to “i”.',
      '“of them all” means the most, and the “y” changes to “i”.',
    ], also: { title: 'Or try this', steps: ['Silly, sillier, silliest.', 'Busy, busier, busiest.'] } },
    { id: 'more-endings', ...END, tip: 'Find the word inside, then think about the letter before its “y”.', lines: [
      'The children played happ__ in the sun.|ily|yly|ely',
      'We lined up our shoes tid__.|ily|yly|ely',
      'A rainbow is a beaut__ sight.|iful|yful|eful',
      'The puppy was very pla__.|yful|iful|eful',
      'Her face was full of happ__.|iness|yness|eness',
      'Sione lifted the light box eas__.|ily|yly|ely',
    ], whys: [
      'In happy a consonant comes before “y”, so it becomes “i” before “ly”.',
      'In tidy a consonant comes before “y”, so it becomes “i” before “ly”.',
      'In beauty a consonant comes before “y”, so it becomes “i” before “ful”.',
      'In play a vowel comes before “y”, so the “y” stays before “ful”.',
      'In happy a consonant comes before “y”, so it becomes “i” before “ness”.',
      'In easy a consonant comes before “y”, so it becomes “i” before “ly”.',
    ], also: { title: 'Or try this', steps: ['Angry becomes angrily, and plenty becomes plentiful.', 'Lazy becomes laziness.'] } },
  ],
};
