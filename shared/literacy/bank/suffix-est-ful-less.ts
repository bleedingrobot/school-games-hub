import type { BankSkill } from './bank';


export const SUFFIX_EST_FUL_LESS: BankSkill = {
  id: 'suffix-est-ful-less',
  help: { title: 'What the endings mean', steps: ['-est means the most.', '-ful means full of.', '-less means without.'] },
  types: [
    { id: 'est', ask: 'Which ending fits?', tip: 'Is someone being compared with everyone else in a group?', lines: [
      'Tama is the tall__ in our class.|est|ful|less',
      'The cheetah is the fast__ land animal.|est|ful|less',
      'Mia is the young__ in her family.|est|ful|less',
      'That is the long__ worm I have seen.|est|ful|less',
      'This is the high__ hill near our town.|est|ful|less',
      'Winter has the cold__ days of the year.|est|ful|less',
    ] },
    { id: 'less-means', ask: 'Which ending fits?', tip: 'Is something missing, or is there none of it?', lines: [
      'Someone with no fear is fear__.|less|ful|est',
      'A sky with no clouds is cloud__.|less|ful|est',
      'A shirt with no sleeves is sleeve__.|less|ful|est',
      'A grape with no seeds is seed__.|less|ful|est',
      'A story that has no end is end__.|less|ful|est',
      'A bug that can do no harm is harm__.|less|ful|est',
    ] },
    { id: 'ful-means', ask: 'Which ending fits?', tip: 'Is there a lot of something?', lines: [
      'Someone who helps a lot is help__.|ful|less|est',
      'A day full of joy is joy__.|ful|less|est',
      'A picture full of colour is colour__.|ful|less|est',
      'A child who is full of cheer is cheer__.|ful|less|est',
      'Someone who shows thanks is thank__.|ful|less|est',
      'A person who takes great care is care__.|ful|less|est',
    ] },
    { id: 'story', ask: 'Which ending fits?', tip: 'Read the whole line. Is there lots of it, or none at all?', lines: [
      'Do not spill the hot soup. Be care__!|ful|less|est',
      'The pen has no ink, so it is use__.|less|ful|est',
      'The map helped us a lot. It was use__.|ful|less|est',
      'The jab did not hurt a bit. It was pain__.|less|ful|est',
      'The bright flags made the hall colour__.|ful|less|est',
      'Nothing scares Ana. She is fear__.|less|ful|est',
    ] },
    { id: 'which-word', ask: '', tip: 'Think about what each ending means: most, full of, or without.', lines: [
      'Which word means “full of hope”?|hopeful|hopeless|hoping',
      'Which word means “without care”?|careless|careful|caring',
      'Which word means “the most kind”?|kindest|kinder|kindly',
      'Which word means “without any use”?|useless|useful|using',
      'Which word means “full of play”?|playful|playing|played',
      'Which word means “without a cloud”?|cloudless|cloudy|clouds',
    ] },
    { id: 'meaning', ask: '', tip: 'Cover the ending and read the base word, then think what the ending adds.', lines: [
      'What does “fearless” mean?|without fear|full of fear|the most fear',
      'What does “helpful” mean?|full of help|without help|the most help',
      'What does “smallest” mean?|the most small|without small|full of small',
      'What does “spotless” mean?|without spots|full of spots|the most spots',
      'What does “peaceful” mean?|full of peace|without peace|the most peace',
      'What does “endless” mean?|without an end|full of ends|the very end',
    ] },
    { id: 'compare', ask: 'Which word fits?', tip: 'One is being picked out from a whole group. Which word does that job?', lines: [
      'Of all three pups, Pip is the __.|smallest|smaller|small',
      'Of all the girls, Hana runs the __.|fastest|faster|fast',
      'This is the __ day of my whole life!|happiest|happier|happy',
      'Of all ten cousins, Mia is the __.|oldest|older|old',
      'That was the __ joke I have ever heard.|funniest|funnier|funny',
    ] },
    { id: 'base', ask: '', tip: 'Try the ending on each word. Which one makes a word you know?', lines: [
      'Which word can take “ful” on the end?|help|jump|tall',
      'Which word can take “ful” on the end?|wonder|under|sit',
      'Which word can take “less” on the end?|fear|jump|happy',
      'Which word can take “less” on the end?|cloud|swim|glad',
      'Which word can take “est” on the end?|soft|book|chair',
      'Which word can take “est” on the end?|cold|table|jump',
    ] },
  ],
};
