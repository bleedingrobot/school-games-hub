import type { BankSkill } from './bank';


export const LONG_O_OO: BankSkill = {
  id: 'long-o-oo',
  help: { title: 'Long o and oo: oe, ew and ue', steps: ['oe can say long o, like in toe.', 'ew and ue can say oo, like in new and blue.', 'Picture the word to choose the right letters.'] },
  types: [
    { id: 'oe', ask: 'Which letters are missing?', sound: true, tip: 'The word has a long o sound, as in go. Which pair of letters is it here?', lines: [
      'I stubbed my t__.|oe|ow|oa',
      'We dug the weeds with a h__.|oe|ow|oa',
      'The d__ and her fawn ate grass.|oe|ow|oa',
      'I had to tipt__ past the baby.|oe|ow|oa',
      'Dad g__s for a run each morning.|oe|ow|oa',
      'We planted potat__s in the garden.|oe|ow|oa',
    ] },
    { id: 'ew-past', ask: 'Which letters are missing?', sound: true, tip: 'It already happened. These past words often end like the word new.', lines: [
      'The wind bl__ my hat away.|ew|ue|oo',
      'The bean plant gr__ very tall.|ew|ue|oo',
      'A tūī fl__ over the house.|ew|ue|oo',
      'Rua thr__ the ball to me.|ew|ue|oo',
      'I kn__ the answer straight away.|ew|ue|oo',
      'Ana dr__ a picture of a whale.|ew|ue|oo',
    ] },
    { id: 'ew-end', ask: 'Which letters are missing?', sound: true, tip: 'Think of the word drew. Which letters are at the end of it?', lines: [
      'I got a n__ pencil case.|ew|ue|oo',
      'Only a f__ grapes are left.|ew|ue|oo',
      'Ch__ your food well.|ew|ue|oo',
      'Mum made a st__ for dinner.|ew|ue|oo',
      'The ship’s cr__ waved to us.|ew|ue|oo',
    ] },
    { id: 'ew-inside', ask: 'Which letters are missing?', sound: true, tip: 'The oo sound is inside a longer word. Picture the whole word.', lines: [
      'Koro reads the n__spaper.|ew|ue|oo',
      'Nana keeps her j__ellery in a box.|ew|ue|oo',
      'The puppy is ch__ing a stick.|ew|ue|oo',
      'Tighten it with a scr__driver.|ew|ue|oo',
      'There are f__er clouds today.|ew|ue|oo',
    ] },
    { id: 'ue-short', ask: 'Which letters are missing?', sound: true, tip: 'Think of the word Tuesday. Which letters spell its oo sound?', lines: [
      'Stick the paper down with gl__.|ue|ew|oo',
      'The sky is bright bl__.|ue|ew|oo',
      'Is that story really tr__?|ue|ew|oo',
      'Here is a cl__ to help you guess.|ue|oo|ow',
      'The library book is d__ on Friday.|ue|ew|oo',
    ] },
    { id: 'ue-long', ask: 'Which letters are missing?', sound: true, tip: 'This is a longer word. Its ending is spelled the same way as in blue.', lines: [
      'The boat came to resc__ us.|ue|ew|oo',
      'There is a stat__ in the park.|ue|ew|oo',
      'Let us not arg__ about the game.|ue|ew|oo',
      'We had sausages at the barbec__.|ue|ew|oo',
      'Swimming is on T__sday.|ue|ew|oo',
    ] },
    { id: 'says-oe', ask: '', tip: 'Say each word. In which one do you hear a long o, as in go?', lines: [
      'In which word does “oe” sound like long o?|toe|shoe|does',
      'In which word does “oe” sound like long o?|hoe|canoe|shoe',
      'In which word does “oe” sound like long o?|goes|does|shoes',
      'In which word does “oe” sound like long o?|doe|shoe|canoe',
      'In which word does “oe” sound like long o?|tiptoe|does|canoe',
    ] },
    { id: 'same-as', ask: '', tip: 'Say each word, then look at the letters that make the oo or o sound.', lines: [
      'Which word spells its oo sound the same way as “new”?|few|blue|moon',
      'Which word spells its oo sound the same way as “blue”?|glue|grew|food',
      'Which word spells its oo sound the same way as “flew”?|chew|true|zoo',
      'Which word spells its oo sound the same way as “true”?|clue|drew|soon',
      'Which word spells its o sound the same way as “toe”?|hoe|go|boat',
      'Which word spells its oo sound the same way as “grew”?|threw|due|room',
    ] },
  ],
};
