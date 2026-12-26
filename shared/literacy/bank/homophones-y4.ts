import type { BankSkill, BankType } from './bank';

const FITS = { ask: 'Which word fits?', sound: true } satisfies Partial<BankType>;

export const HOMOPHONES_Y4: BankSkill = {
  id: 'homophones-y4',
  help: { title: 'They sound the same, so look at what they mean', steps: ['Read the whole sentence and think what the missing word does.'] },
  types: [
    { id: 'their', ...FITS, tip: 'their: it belongs to them. there: a place. they’re: they are.', lines: [
      'The dogs wagged __ tails.|their|there|they’re',
      'The girls packed __ bags.|their|there|they’re',
      'The birds sat in __ nest.|their|there|they’re',
      'My cousins love __ new bikes.|their|there|they’re',
      'The players put on __ boots.|their|there|they’re',
      'Mum and Dad lost __ keys.|their|there|they’re',
    ] },
    { id: 'there', ...FITS, tip: 'their: it belongs to them. there: a place. they’re: they are.', lines: [
      'Put the box over __ by the door.|there|their|they’re',
      '__ is a spider in the bath!|There|Their|They’re',
      'We went to the park and stayed __ all day.|there|their|they’re',
      'Look up __ on the roof.|there|their|they’re',
      '__ are six eggs in the box.|There|Their|They’re',
      'I left my hat here and my coat __.|there|their|they’re',
    ] },
    { id: 'they-are', ...FITS, tip: 'Say “they are” in the gap. Does it still make sense?', lines: [
      '__ going to the zoo today.|They’re|Their|There',
      'I like the twins because __ funny.|they’re|their|there',
      'Do not touch the plates. __ hot!|They’re|Their|There',
      'The boys are happy because __ on holiday.|they’re|their|there',
      'I think __ the best team in the school.|they’re|their|there',
      'My friends say __ coming at six.|they’re|their|there',
    ] },
    { id: 'to', ...FITS, tip: 'two: the number 2. too: also, or more than you want. to: all the other times.', lines: [
      'We walked __ school.|to|too|two',
      'I want __ play outside.|to|too|two',
      'Give the ball __ Hemi.|to|too|two',
      'She ran __ the finish line.|to|too|two',
      'Remember __ feed the cat.|to|too|two',
      'We are going __ the beach.|to|too|two',
    ] },
    { id: 'too', ...FITS, tip: 'two: the number 2. too: also, or more than you want. to: all the other times.', lines: [
      'Can my sister come __?|too|to|two',
      'This soup is __ hot to eat.|too|to|two',
      'I like apples, and I like pears __.|too|to|two',
      'The bag was __ heavy to lift.|too|to|two',
      'It is __ late to go swimming.|too|to|two',
      'If you are going, I am going __.|too|to|two',
    ] },
    { id: 'two', ...FITS, tip: 'two: the number 2. too: also, or more than you want. to: all the other times.', lines: [
      'I have __ cats and a dog.|two|too|to',
      'A bike has __ wheels.|two|too|to',
      'Nana gave us __ apples each.|two|too|to',
      'My brother is __ years old.|two|too|to',
      'We waited for __ hours.|two|too|to',
      'Cut the cake into __ halves.|two|too|to',
    ] },
    { id: 'hear', ...FITS, tip: 'You do one of these with your ear. The other is a place, like there.', lines: [
      'Listen! I can __ the sea.|hear|here',
      'Did you __ the bell ring?|hear|here',
      'I could not __ the teacher.|hear|here',
      'Dogs can __ very high sounds.|hear|here',
      'We __ the ruru call at night.|hear|here',
      'It was so noisy that I could not __ you.|hear|here',
    ] },
    { id: 'here', ...FITS, tip: 'You do one of these with your ear. The other is a place, like there.', lines: [
      'Come and sit __ next to me.|here|hear',
      '__ is the book you wanted.|Here|Hear',
      'We have lived __ for ten years.|here|hear',
      'Please leave your shoes __ by the mat.|here|hear',
      'The bus stops right __.|here|hear',
      'Is anyone __ yet?|here|hear',
    ] },
  ],
};
