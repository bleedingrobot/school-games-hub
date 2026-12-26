import type { BankSkill } from './bank';

/** NZC English 2026 p. 54: Spell two consonants together */
export const SPELL_TWO_TOGETHER: BankSkill = {
  id: 'spell-two-together',
  help: { title: 'Hear both sounds', steps: ['Some words have two consonants side by side.', 'Stretch the word out and listen for each sound.', 'Write a letter for every sound you hear.'] },
  types: [
    { id: 'start', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Say the word very slowly. Can you hear two sounds at the start?', lines: [
      'A green __og sat on the log.|fr|fl|f',
      'A __y buzzed past my ear.|fl|fr|pl',
      'I can __im in the pool.|sw|s|sn',
      'Ben will __ay the drum.|pl|p|pr',
      'The baby is in the __am.|pr|p|pl',
    ] },
    { id: 'end', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Say the word very slowly. Can you hear two sounds at the end?', lines: [
      'We slept in a te__.|nt|n|t',
      'I put my ha__ up.|nd|n|d',
      'The frog can ju__ high.|mp|m|p',
      'Dad put the mi__ away.|lk|l|k',
      'We made a sa__ castle.|nd|n|d',
    ] },
    { id: 'start-l-r', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Is the second sound an l or an r? Say it and see.', lines: [
      'The __ock says it is ten.|cl|cr|bl',
      'A __ab hid under the rock.|cr|cl|gr',
      'We ride on the __ain.|tr|t|tw',
      'Kiri can __ap her hands.|cl|bl|c',
      'The __ue dries fast.|gl|gr|g',
    ] },
    { id: 'end-s', ask: 'Which letters are missing?', sound: true, door: true, tip: 'One sound at the end is hissy. What comes after it?', lines: [
      'The bird made a ne__.|st|s|sk',
      'I like jam on my toa__.|st|s|t',
      'Please sit at your de__.|sk|s|k',
      'A wa__ can sting you.|sp|s|p',
      'My fi__ is shut tight.|st|s|t',
    ] },
    { id: 'riddle', ask: 'Which word is it?', tip: 'Stretch each word out and listen for every sound.', lines: [
      'It hops and it says croak.|frog|fog|flog',
      'A bird lays eggs in it.|nest|next|neck',
      'It shows the time.|clock|click|lock',
      'You bang it to make a beat.|drum|gum|drip',
      'You can camp in it.|tent|ten|net',
    ] },
    { id: 'add-front', ask: '', tip: 'Say the new sound first, then slide into the word.', lines: [
      'Add s to the start of “top”. What word do you get?|stop|step|tops',
      'Add f to the start of “lip”. What word do you get?|flip|flap|slip',
      'Add s to the start of “nap”. What word do you get?|snap|span|snip',
      'Add c to the start of “rib”. What word do you get?|crib|crab|curb',
      'Add t to the start of “rip”. What word do you get?|trip|trap|tip',
    ] },
    { id: 'fits', ask: 'Which word fits?', tip: 'Check both ends of each word before you pick.', lines: [
      'The duck can __ on the pond.|swim|swam|slam',
      'I will __ you carry the bags.|help|held|heap',
      'Hold my __ to cross the road.|hand|had|ham',
      'The thin tree will __ in the wind.|bend|bed|beg',
      'Can you __ the bags for me?|grab|gab|rag',
    ] },
    { id: 'same-start', ask: '', tip: 'Say each word slowly. Listen to the first two sounds.', lines: [
      'Which word starts with the same two sounds as “stop”?|step|sip|top',
      'Which word starts with the same two sounds as “frog”?|from|fog|flag',
      'Which word starts with the same two sounds as “flag”?|flat|fat|frill',
      'Which word starts with the same two sounds as “grab”?|grin|gab|glad',
      'Which word starts with the same two sounds as “snip”?|snug|sip|skip',
    ] },
  ],
};
