import type { BankSkill, BankType } from './bank';

const FITS = { ask: 'Which ending fits?' } satisfies Partial<BankType>;

export const NOUN_SUFFIXES: BankSkill = {
  id: 'noun-suffixes',
  help: { title: 'Endings that make naming words', steps: ['ment names an action or what comes from it, like payment.', 'ism names a way of acting or an idea, like heroism.', 'logy means the study of something, like biology.'] },
  types: [
    { id: 'ment-feeling', ...FITS, tip: 'It names what you feel or think. Which ending makes a real word?', lines: [
      'When you enjoy a game, you feel enjoy__.|ment|ism|logy',
      'When you are excited, you feel excite__.|ment|ism|logy',
      'When something amazes you, you feel amaze__.|ment|ism|logy',
      'When things amuse you, you feel amuse__.|ment|ism|logy',
      'When friends all agree, they are in agree__.|ment|ism|logy',
    ] },
    { id: 'ment-action', ...FITS, tip: 'It comes from a doing word. Say each ending and listen.', lines: [
      'When you pay for a bike, you make a pay__.|ment|ism|logy',
      'The dancer made a slow move__ with her arm.|ment|ism|logy',
      'The principal made an announce__ at assembly.|ment|ism|logy',
      'We packed our sports equip__ in the van.|ment|ism|logy',
      'The old cup broke, so Dad bought a replace__.|ment|ism|logy',
      'The builders walked along the new pave__.|ment|ism|logy',
    ] },
    { id: 'logy', ...FITS, tip: 'Is it about studying something? Think of the ending for that.', lines: [
      'The study of living things is bio__.|logy|ism|ment',
      'The study of rocks and the earth is geo__.|logy|ism|ment',
      'The study of animals is zoo__.|logy|ism|ment',
      'The study of how living things share a place is eco__.|logy|ism|ment',
      'The study of old things dug from the ground is archaeo__.|logy|ism|ment',
    ] },
    { id: 'ism-acting', ...FITS, tip: 'It names a way of being or thinking. Which ending does that?', lines: [
      'Being very brave, like a hero, is hero__.|ism|ment|logy',
      'Always hoping for the best is optim__.|ism|ment|logy',
      'Loving and backing your country is patriot__.|ism|ment|logy',
      'Trying to get every tiny thing perfect is perfection__.|ism|ment|logy',
      'Choosing to eat no meat is vegetarian__.|ism|ment|logy',
    ] },
    { id: 'ism-things', ...FITS, tip: 'Say the word with each ending. Which one have you heard?', lines: [
      'Visitors who come to see our country help tour__.|ism|ment|logy',
      'The pull of a magnet is called magnet__.|ism|ment|logy',
      'The job of finding and writing the news is journal__.|ism|ment|logy',
      'Art that looks just like real life is called real__.|ism|ment|logy',
      'Saying what you think is wrong with a film is critic__.|ism|ment|logy',
    ] },
    { id: 'mean', ask: '', tip: 'Think of other words with the same ending. What do they share?', lines: [
      'What does logy mean at the end of biology?|the study of|full of|without',
      'What does logy tell you in the word zoology?|it is something studied|it is very small|it happens again',
      'In the word heroism, what does ism name?|a way of acting|a person who helps|a place to visit',
      'In the word payment, what does ment do?|makes a naming word|makes it mean not|makes it mean again',
      'In the word enjoyment, what kind of word does ment make?|a naming word|a doing word|a joining word',
    ] },
    { id: 'which-word', ask: '', tip: 'Think about what each word names before you choose.', lines: [
      'Which word means the study of living things?|biology|geology|zoology',
      'Which word means the study of rocks and the earth?|geology|biology|ecology',
      'Which word means being very brave?|heroism|tourism|magnetism',
      'Which word names money you hand over for something?|payment|movement|pavement',
      'Which word names travel to visit places for fun?|tourism|heroism|geology',
      'Which word names a feeling of fun and joy?|enjoyment|equipment|pavement',
    ] },
    { id: 'in-story', ask: 'Which word fits?', tip: 'Read the whole sentence. Which word makes sense there?', lines: [
      'The crowd cheered with great __.|excitement|equipment|geology',
      'The firefighter was thanked for her __.|heroism|tourism|pavement',
      'Stay on the __ when you walk beside the road.|pavement|movement|amazement',
      'Our beaches bring lots of __ to the town.|tourism|heroism|biology',
      'Aroha wants to study __ to learn about rocks.|geology|amazement|tourism',
      'We stared in __ at the huge rainbow.|amazement|equipment|payment',
    ] },
  ],
};
