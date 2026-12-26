import type { BankSkill } from './bank';

/** NZC English 2026 p. 54: Spell two consonants together */
export const SPELL_TWO_TOGETHER: BankSkill = {
  id: 'spell-two-together',
  help: { title: 'Hear both sounds', steps: ['Some words have two sounds stuck close, as in skate.', 'Stretch the word out and listen for each sound.', 'Write a letter for every sound you hear.'] },
  types: [
    { id: 'start', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Say the word very slowly. Can you hear two sounds at the start?', lines: [
      'A green __og sat on the log.|fr|fl|f',
      'A __y buzzed past my ear.|fl|fr|pl',
      'I can __im in the pool.|sw|s|sn',
      'Ben will __ay the drum.|pl|p|pr',
      'The baby is in the __am.|pr|p|pl',
    ], whys: [
      'Frog has two start sounds, as in from.',
      'Fly has two start sounds, as in flag.',
      'Swim has two start sounds, as in sweet.',
      'Play has two start sounds, as in plan.',
      'Pram has two start sounds, as in pretty.',
    ], also: { title: 'Start families', steps: ['Flap, flip and flat start alike.', 'So do sweep and swing, or plum and plug.'] } },
    { id: 'end', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Say the word very slowly. Can you hear two sounds at the end?', lines: [
      'We slept in a te__.|nt|n|t',
      'I put my ha__ up.|nd|n|d',
      'The frog can ju__ high.|mp|m|p',
      'Dad put the mi__ away.|lk|l|k',
      'We made a sa__ castle.|nd|n|d',
    ], whys: [
      'Tent ends with two sounds, like went.',
      'Hand ends with two sounds, like band.',
      'Jump ends with two sounds, like bump.',
      'Milk ends with two sounds, like silk.',
      'Sand ends with two sounds, like land.',
    ], also: { title: 'End families', steps: ['Bent, lamp and belt end with two sounds.', 'Say each slowly and feel both sounds.'] } },
    { id: 'start-l-r', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Say the word slowly. Is the second sound “l” or “r”?', lines: [
      'The __ock says it is ten.|cl|cr|bl',
      'A __ab hid under the rock.|cr|cl|gr',
      'We ride on the __ain.|tr|t|tw',
      'Kiri can __ap her hands.|cl|bl|c',
      'The __ue dries fast.|gl|gr|g',
    ], whys: [
      'Clock starts like clap.',
      'Crab starts like cry.',
      'Train starts like tree.',
      'Clap starts like cloud.',
      'Glue starts like glad.',
    ], also: { title: 'Feel your tongue', steps: ['For “l”, your tongue tip goes up.', 'For “r”, it curls back and does not touch.'] } },
    { id: 'end-s', ask: 'Which letters are missing?', sound: true, door: true, tip: 'One sound at the end is hissy. What comes after it?', lines: [
      'The bird made a ne__.|st|s|sk',
      'I like jam on my toa__.|st|s|t',
      'Please sit at your de__.|sk|s|k',
      'A wa__ can sting you.|sp|s|p',
      'My fi__ is shut tight.|st|s|t',
    ], whys: [
      'Nest ends like best.',
      'Toast ends like coast.',
      'Desk ends like risk.',
      'Wasp has a hiss, then a lip pop.',
      'Fist ends like list.',
    ], also: { title: 'End families', steps: ['Fast, ask and crisp all have a hiss.', 'Listen to the pop or click after it.'] } },
    { id: 'riddle', ask: 'Which word is it?', tip: 'Stretch each word out and listen for every sound.', lines: [
      'It hops and it says croak.|frog|fog|frost',
      'A bird lays eggs in it.|nest|next|neck',
      'It shows the time.|clock|click|lock',
      'You bang it to make a beat.|drum|gum|drip',
      'You can camp in it.|tent|ten|net',
    ], whys: [
      'A frog hops and croaks. Fog is misty cloud.',
      'Birds lay eggs in a nest. Your neck holds your head.',
      'A clock shows the time. A lock keeps doors shut.',
      'You bang a drum. Gum is for chewing.',
      'You camp in a tent. A net catches fish.',
    ], also: { title: 'Count the sounds', steps: ['Put up a finger for each sound.', 'Check the word has a letter for each.'] } },
    { id: 'add-front', ask: '', tip: 'Say the new sound first, then slide into the word.', lines: [
      'Add s to the start of “top”. What word do you get?|stop|step|tops',
      'Add f to the start of “lip”. What word do you get?|flip|flap|slip',
      'Add s to the start of “nap”. What word do you get?|snap|span|snip',
      'Add c to the start of “rib”. What word do you get?|crib|crab|curb',
      'Add t to the start of “rip”. What word do you get?|trip|trap|tip',
    ], whys: [
      'Put the hiss before “top” and slide them together.',
      'Put the new sound before “lip” and blend it.',
      'Put the hiss before “nap” and slide them together.',
      'Put the new sound before “rib” and blend it.',
      'Put the new sound before “rip” and blend it.',
    ], also: { title: 'Keep the old word', steps: ['The whole old word stays inside.', 'Look for it at the end of each choice.'] } },
    { id: 'fits', ask: 'Which word fits?', tip: 'Sound out each word. Try it in the sentence.', lines: [
      'The duck can __ on the pond.|swim|swam|slam',
      'I will __ you carry the bags.|help|held|heap',
      'Hold my __ to cross the road.|hand|had|ham',
      'The thin tree will __ in the wind.|bend|bed|beg',
      'Can you __ the bags for me?|grab|gab|rag',
    ], whys: [
      'A duck can swim. “Swam” is for before now.',
      'I will help you. To heap is to pile up.',
      'You hold a hand. Ham is a food.',
      'Wind makes a thin tree bend. A bed is for sleeping.',
      'To grab is to take hold of something.',
    ], also: { title: 'Every sound counts', steps: ['Say each word one sound at a time.', 'One missed sound makes a new word.'] } },
    { id: 'same-start', ask: '', tip: 'Say each word slowly. Listen to the first two sounds.', lines: [
      'Which word starts with the same two sounds as “stop”?|step|sip|top',
      'Which word starts with the same two sounds as “frog”?|from|fog|flag',
      'Which word starts with the same two sounds as “flag”?|flat|fat|frill',
      'Which word starts with the same two sounds as “grab”?|grin|gab|glad',
      'Which word starts with the same two sounds as “snip”?|snug|sip|skip',
    ], whys: [
      'Stop and step both start with “st”.',
      'Frog and from both start with “fr”.',
      'Flag and flat both start with “fl”.',
      'Grab and grin both start with “gr”.',
      'Snip and snug both start with “sn”.',
    ], also: { title: 'Look at two', steps: ['Look at the first two letters of each.', 'Both letters must match, not just one.'] } },
  ],
};
