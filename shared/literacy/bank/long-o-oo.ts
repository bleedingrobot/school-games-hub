import type { BankSkill } from './bank';


export const LONG_O_OO: BankSkill = {
  id: 'long-o-oo',
  help: { title: 'Long “o” and “oo”: “oe”, “ew” and “ue”', steps: ['“oe” can say long “o”, like in “foe”.', '“ew” and “ue” can say “oo”, like in “grew” and “blue”.', 'Try each pair and see which word looks right.'] },
  types: [
    { id: 'oe', ask: 'Which letters are missing?', sound: true, tip: '“oa” usually has a letter after it, and “ow” is common at the end. A few words differ.', lines: [
      'I stubbed my t__.|oe|ow|oa',
      'We dug the weeds with a h__.|oe|ow|oa',
      'The d__ and her fawn ate grass.|oe|ow|oa',
      'I had to tipt__ past the baby.|oe|ow|oa',
      'Dad g__s for a run each morning.|oe|ow|oa',
      'We planted potat__s in the garden.|oe|ow|oa',
    ], whys: [
      'A “toe” is one of a small group of words that spell long “o” with “oe”.',
      'A “hoe” is a garden tool, and it spells long “o” with “oe”.',
      'A “doe” is a mother deer, spelled with “oe”.',
      '“tiptoe” has the word “toe” in it, so it keeps the “oe”.',
      '“go” adds “es” to make “goes”, so “o” and “e” sit together.',
      '“potato” adds “es” when there is more than one.',
    ], also: { title: 'Or try this', steps: ['“foe”, “woe” and “tomatoes” have the same spelling.'] } },
    { id: 'ew-past', ask: 'Which letters are missing?', sound: true, tip: 'It already happened. These past words often end like the word “new”.', lines: [
      'The wind bl__ my hat away.|ew|ue|oo',
      'The bean plant gr__ very tall.|ew|ue|oo',
      'A tūī fl__ over the house.|ew|ue|oo',
      'Rua thr__ the ball to me.|ew|ue|oo',
      'I kn__ the answer straight away.|ew|ue|oo',
      'Ana dr__ a picture of a whale.|ew|ue|oo',
    ], why: 'Many words for what already happened spell this “oo” sound with “ew”.', also: { title: 'Or try this', steps: ['Lots of these come from a now word, such as “blow” or “throw”.'] } },
    { id: 'ew-end', ask: 'Which letters are missing?', sound: true, tip: 'Think of the word “drew”. Which letters are at the end of it?', lines: [
      'I got a n__ pencil case.|ew|ue|oo',
      'Only a f__ grapes are left.|ew|ue|oo',
      'Ch__ your food well.|ew|ue|oo',
      'Mum made a st__ for dinner.|ew|ue|oo',
      'The ship’s cr__ waved to us.|ew|ue|oo',
    ], why: 'This word ends its “oo” sound with “ew”, just like “drew”.', also: { title: 'Or try this', steps: ['“dew”, “screw” and “threw” belong to this family.'] } },
    { id: 'ew-inside', ask: 'Which letters are missing?', sound: true, tip: 'Find the small word inside it. Think how that small word is spelled.', lines: [
      'Koro reads the n__spaper.|ew|ue|oo',
      'Nana keeps her j__ellery in a box.|ew|ue|oo',
      'The puppy is ch__ing a stick.|ew|ue|oo',
      'Tighten it with a scr__driver.|ew|ue|oo',
      'There are f__er clouds today.|ew|ue|oo',
    ], whys: [
      'The word starts with “news”, which is “new” with an “s”.',
      'It has “jewel” inside, and “jewel” is spelled with “ew”.',
      'It is built on “chew”, so it keeps the “ew”.',
      'It starts with the word “screw”, which uses “ew”.',
      'It is built on “few”, so it keeps the “ew”.',
    ], also: { title: 'Or try this', steps: ['“stew” keeps its letters in “stewed”, and “crew” keeps them in “crews”.'] } },
    { id: 'ue-short', ask: 'Which letters are missing?', sound: true, tip: 'Think of the word “Tuesday”. Which letters spell its “oo” sound?', lines: [
      'Stick the paper down with gl__.|ue|ew|oo',
      'The sky is bright bl__.|ue|ew|oo',
      'Is that story really tr__?|ue|ew|oo',
      'Here is a cl__ to help you guess.|ue|oo|ow',
      'The library book is d__ on Friday.|ue|ew|oo',
    ], why: 'This word ends its “oo” sound with “ue”, like “Sue” does.', also: { title: 'Or try this', steps: ['“Sue”, “hue” and “avenue” end the same way.'] } },
    { id: 'ue-long', ask: 'Which letters are missing?', sound: true, tip: 'Say the word slowly and listen for the “oo” sound. Think how “blue” spells it.', lines: [
      'The boat came to resc__ us.|ue|ew|oo',
      'There is a stat__ in the park.|ue|ew|oo',
      'Let us not arg__ about the game.|ue|ew|oo',
      'We had sausages at the barbec__.|ue|ew|oo',
      'Swimming is on T__sday.|ue|ew|oo',
    ], why: 'In longer words like this one, the “oo” sound is often spelled “ue”, as in “blue”.', also: { title: 'Or try this', steps: ['“value”, “continue” and “venue” share this spelling.'] } },
    { id: 'says-oe', ask: '', tip: 'Say each word. In which one do you hear a long o, as in go?', lines: [
      'In which word does “oe” sound like long o?|toe|shoe|does',
      'In which word does “oe” sound like long o?|hoe|canoe|shoe',
      'In which word does “oe” sound like long o?|goes|does|shoes',
      'In which word does “oe” sound like long o?|doe|shoe|canoe',
      'In which word does “oe” sound like long o?|tiptoe|does|canoe',
    ], whys: [
      '“toe” rhymes with “go”. “shoe” has an “oo” sound and “does” rhymes with “fuzz”.',
      '“hoe” rhymes with “go”. “canoe” and “shoe” both have an “oo” sound.',
      '“goes” has the sound in “go”. “does” and “shoes” sound different.',
      '“doe” rhymes with “go”. “shoe” and “canoe” both have an “oo” sound.',
      '“tiptoe” ends like “go”. “does” and “canoe” sound different.',
    ], also: { title: 'Or try this', steps: ['Think of “no” and “nose”. Which word can rhyme with one of them?'] } },
    { id: 'same-as', ask: '', tip: 'Find the letters that make the “oo” or “o” sound in the first word. Look for them again.', lines: [
      'Which word spells its oo sound the same way as “new”?|few|blue|moon',
      'Which word spells its oo sound the same way as “blue”?|glue|grew|food',
      'Which word spells its oo sound the same way as “flew”?|chew|true|zoo',
      'Which word spells its oo sound the same way as “true”?|clue|drew|soon',
      'Which word spells its o sound the same way as “toe”?|hoe|go|boat',
      'Which word spells its oo sound the same way as “grew”?|threw|due|room',
    ], whys: [
      '“new” and “few” both end in “ew”.',
      '“blue” and “glue” both end in “ue”.',
      '“flew” and “chew” both end in “ew”.',
      '“true” and “clue” both end in “ue”.',
      '“toe” and “hoe” both end in “oe”.',
      '“grew” and “threw” both end in “ew”.',
    ], also: { title: 'Or try this', steps: ['Cover the first letters of each word. Then compare what is left.'] } },
  ],
};
