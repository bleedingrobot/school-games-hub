import type { BankSkill } from './bank';

/** NZC English 2026 p. 56: Naming words and doing words */
export const NAMING_DOING: BankSkill = {
  id: 'naming-doing',
  help: { title: 'Who or what, and what they do', steps: ['A naming word names a person, a place or a thing.', 'A doing word tells what someone does.'] },
  types: [
    { id: 'find-naming', ask: 'Which word is the naming word?', tip: 'Ask who or what it is about.', lines: [
      '“The dog barks.”|dog|barks|The',
      '“A fish swims.”|fish|swims|A',
      '“The baby cried.”|baby|cried|The',
      '“The bus stops.”|bus|stops|The',
      '“A frog hops.”|frog|hops|A',
    ], whys: [
      '“dog” names an animal.',
      '“fish” names an animal.',
      '“baby” names a person.',
      '“bus” names a thing.',
      '“frog” names an animal.',
    ] },
    { id: 'find-doing', ask: 'Which word is the doing word?', tip: 'Ask what is happening.', lines: [
      '“Mia jumps.”|jumps|Mia',
      '“The hen ran.”|ran|hen|The',
      '“Dad sings.”|sings|Dad',
      '“The bird flew.”|flew|bird|The',
      '“Leo digs.”|digs|Leo',
    ], whys: [
      '“jumps” tells what Mia does.',
      '“ran” tells what the hen did.',
      '“sings” tells what Dad does.',
      '“flew” tells what the bird did.',
      '“digs” tells what Leo does.',
    ] },
    { id: 'gap-naming', ask: 'Which naming word fits?', tip: 'You need a word for a person, an animal or a thing.', lines: [
      'The __ is asleep.|cat|sang|jumped',
      'I can see a __.|tree|went|ate',
      'The __ is red.|hat|sat|dug',
      'My __ is kind.|nana|ran|slept',
      'We sat on the __.|mat|sang|flew',
    ], whys: [
      '“cat” names an animal, and a cat can sleep.',
      '“tree” names a thing you can see.',
      '“hat” names a thing, and a hat can be red.',
      '“nana” names a person.',
      '“mat” names a thing you can sit on.',
    ] },
    { id: 'gap-doing', ask: 'Which doing word fits?', tip: 'You need a word that tells what they do.', lines: [
      'The dog can __.|run|bone|tail',
      'The girl __ a cake.|ate|egg|plate',
      'Birds can __.|sing|wing|egg',
      'The boy __ up the hill.|went|foot|sock',
      'I can __ my name.|write|nose|chair',
    ], whys: [
      '“run” is something a dog can do.',
      '“ate” tells what the girl did.',
      '“sing” is something birds do.',
      '“went” tells what the boy did.',
      '“write” is something you can do.',
    ] },
    { id: 'pick-naming', ask: '', tip: 'Which one is a person, a place or a thing?', lines: [
      'Which one is a naming word?|apple|ate|sang',
      'Which one is a naming word for a person?|teacher|car|went',
      'Which one is a naming word for a place?|school|girl|ran',
      'Which one is a naming word for an animal?|horse|shoe|jumped',
      'Which one is a naming word for a thing?|table|sat|fell',
    ], whys: [
      'An apple is a thing, so “apple” is a naming word.',
      'A teacher is a person.',
      'A school is a place you go to.',
      'A horse is an animal.',
      'A table is a thing you can touch.',
    ] },
    { id: 'pick-doing', ask: '', tip: 'Which one could you do?', lines: [
      'Which one is a doing word?|eat|chair|sock',
      'Which one is a doing word you do with your feet?|kick|shoe|toe',
      'Which one is a doing word you do with your voice?|sing|mouth|song',
      'Which one is a doing word you do in a pool?|swim|water|towel',
      'Which one is a doing word you do with a book?|read|page|story',
    ], whys: [
      'You can eat, so “eat” tells what someone does.',
      'You kick with your foot. The others are things.',
      'You sing with your voice. A song is a thing.',
      'You swim in a pool. The others are things.',
      'You can read a book. A page is a thing.',
    ] },
    { id: 'job', ask: '', tip: 'Is it a person, an animal or a thing, or is it what they do?', lines: [
      '“Ben hops.” What is “hops”?|a doing word|a naming word',
      '“The cow eats.” What is “cow”?|a naming word|a doing word',
      '“Mum laughed.” What is “laughed”?|a doing word|a naming word',
      '“The door opened.” What is “door”?|a naming word|a doing word',
      '“Tama fell.” What is “Tama”?|a naming word|a doing word',
    ], whys: [
      '“hops” tells what Ben does.',
      '“cow” names an animal.',
      '“laughed” tells what Mum did.',
      '“door” names a thing.',
      '“Tama” names a person.',
    ] },
    { id: 'who-does-what', ask: '', tip: 'Read it again. Ask who, then ask what they do.', lines: [
      '“The duck swam.” What did the duck do?|swam|duck',
      '“Koro waved.” Who waved?|Koro|the wave',
      '“The cat hid.” What did the cat do?|hid|cat',
      '“The rain stopped.” What stopped?|the rain|the bus',
      '“Ana clapped.” What did Ana do?|clapped|Ana',
    ], whys: [
      '“swam” is the doing word.',
      '“Koro” is the naming word.',
      '“hid” is the doing word.',
      '“rain” is the naming word here.',
      '“clapped” is the doing word.',
    ] },
  ],
};
