import type { BankSkill } from './bank';

/** NZC English 2026 p. 55: Add -er, -ly and -ing */
export const ADD_ER_LY_ING: BankSkill = {
  id: 'add-er-ly-ing',
  help: { title: 'Adding endings', steps: ['-er can mean a person who does something. -ly tells how. -ing shows it is happening.', 'If a word ends in a silent e, drop it before -ing or -er.', 'If it ends in y after a consonant, change y to i before -ly.'] },
  types: [
    { id: 'add-ly', ask: 'Which ending fits?', sound: true, door: true, tip: 'Ask what the word needs to tell: how, who or what is happening.', lines: [
      'Please walk slow__.|ly|ful|ing',
      'The kitten purred soft__.|ly|ful|ing',
      'Mei sang the song sweet__.|ly|ful|ing',
      'Ana waved glad__ to her friend.|ly|ful|ing',
      'He closed the gate quiet__.|ly|ful|ing',
    ] },
    { id: 'add-er', ask: 'Which ending fits?', sound: true, door: true, tip: 'This word names a person who does the job.', lines: [
      'Our teach__ read us a story.|er|ly|ing',
      'The farm__ fed the sheep.|er|ly|ing',
      'A paint__ is doing our fence.|er|ly|ing',
      'The sing__ took a bow.|er|ly|ing',
      'My uncle is a build__.|er|ly|ing',
    ] },
    { id: 'add-ing', ask: 'Which ending fits?', sound: true, door: true, tip: 'The action is still going on.', lines: [
      'Leo is jump__ in the puddles.|ing|ly|er',
      'The birds are sing__ at dawn.|ing|ly|er',
      'We are paint__ a big sign.|ing|ly|er',
      'Dad is cook__ rice.|ing|ly|er',
      'I was read__ when you knocked.|ing|ly|er',
    ] },
    { id: 'drop-e-rule', ask: '', tip: 'Think about what happens to a silent e before this kind of ending.', lines: [
      'Hope + ing. What happens to the e?|It goes away.|It stays.|There are two.',
      'Bake + er. How many letters e come after the k?|one|two|none',
      'Smile + ing. What do you do before adding ing?|Take off the e.|Add one more e.|Double the l.',
      'Love + ly. What happens to the e?|It stays.|It goes away.|It turns into i.',
      'Ride + er. Which letter do you drop?|e|r|d',
    ] },
    { id: 'drop-e', ask: 'Which ending fits?', sound: true, door: true, tip: 'The word had a silent e at the end.', lines: [
      'We are mak__ a hut.|ing|eing|king',
      'Tama is rid__ his bike.|ing|eing|ding',
      'My aunty is a great bak__.|er|eer|ker',
      'The puppy is chas__ its tail.|ing|eing|sing',
      'Nana is a careful driv__.|er|eer|ver',
    ] },
    { id: 'y-to-i', ask: 'Which ending fits?', sound: true, door: true, tip: 'The word ends in y. Think about what the y turns into.', lines: [
      'The twins played happ__.|ily|yly|ly',
      'The team won eas__.|ily|yly|ely',
      'She stamped her foot angr__.|ily|yly|ly',
      'He hummed merr__ all the way.|ily|yly|ly',
      'The bag was too heav__ packed.|ily|yly|ly',
    ] },
    { id: 'right-form', ask: 'Which word fits?', tip: 'Read the whole sentence with each word in it.', lines: [
      'The tortoise __ crawled home.|slowly|slower|slowing',
      'My mum is a good __.|swimmer|swimming|swims',
      'Look, the baby is __!|crawling|crawler|crawls',
      'She __ opened the door.|quietly|quieter|quiet',
      'The __ made us some fresh bread.|baker|baking|bakes',
    ] },
    { id: 'means', ask: 'Which word means this?', tip: 'Look at the ending of each word.', lines: [
      'a person who paints|painter|painting|painted',
      'in a kind way|kindly|kinder|kindness',
      'a person who writes|writer|writing|written',
      'in a brave way|bravely|braver|bravery',
      'a person who dances|dancer|dancing|danced',
    ] },
  ],
};
