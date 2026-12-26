import type { BankSkill } from './bank';

/** NZC English 2026 p. 56: Adverbs that tell how */
export const ADVERBS: BankSkill = {
  id: 'adverbs',
  help: { title: 'An adverb can tell how', steps: ['Find the verb. Ask how it was done.', 'The word that tells how is an adverb.', 'Many adverbs end in “ly”, like slowly.'] },
  types: [
    { id: 'meaning', ask: '', tip: 'Think of slowly in the snail moved slowly.', lines: [
      'What can an adverb tell you?|how something is done|the name of a place|who owns something',
      'What sort of word does “slowly” tell more about in “walk slowly”?|a verb|a noun',
      'Which two letters do many adverbs end in?|ly|ed|er',
      'Which question does “quietly” answer in “She sat quietly”?|How did she sit?|Who sat?|Where did she sit?',
      '“Speak softly.” Which word is the adverb?|softly|Speak',
    ], whys: [
      'Words like quickly and softly tell how.',
      '“walk” is a verb, and “slowly” tells how you walk.',
      'Quickly, sadly and softly all end that way.',
      '“quietly” tells how she sat.',
      '“softly” tells how to speak.',
    ] },
    { id: 'find', ask: 'Which word is an adverb?', tip: 'Find the verb, then ask how it was done.', lines: [
      '“Leo quietly shut the door.”|quietly|shut|door',
      '“The choir sang sweetly.”|sweetly|sang|choir',
      '“Mum carefully cut the cake.”|carefully|cut|cake',
      '“The lion roared fiercely.”|fiercely|roared|lion',
      '“Ravi proudly held the cup.”|proudly|held|cup',
    ], whys: [
      '“quietly” tells how Leo shut it.',
      '“sweetly” tells how the choir sang.',
      '“carefully” tells how Mum cut it.',
      '“fiercely” tells how the lion roared.',
      '“proudly” tells how Ravi held it.',
    ] },
    { id: 'which-verb', ask: '', tip: 'Ask what was done that way.', lines: [
      '“The kererū flew slowly.” Which verb does “slowly” tell us about?|flew|kererū',
      '“Mia sat and hummed softly.” Which verb does “softly” tell us about?|hummed|sat',
      '“He grinned and quickly hid the box.” Which verb does “quickly” tell us about?|hid|grinned',
      '“The dog sat and barked loudly.” Which verb does “loudly” tell us about?|barked|sat',
      '“She waited, then bravely jumped.” Which verb does “bravely” tell us about?|jumped|waited',
    ], whys: [
      'The flying was slow.',
      'The humming was soft.',
      'The hiding was quick.',
      'The barking was loud.',
      'The jump was brave.',
    ] },
    { id: 'right-form', ask: 'Which word fits?', tip: 'You need the word that tells how it was done.', lines: [
      'She sang __.|beautifully|beautiful|beauty',
      'The old man nodded __.|sadly|sad|sadness',
      'We waited __ in line.|patiently|patient|patience',
      'The baby laughed __.|happily|happy|happiness',
      'He answered __.|politely|polite|politeness',
    ], whys: [
      'It tells how she sang, so it needs the adverb.',
      'It tells how he nodded, so it needs the adverb.',
      'It tells how we waited, so it needs the adverb.',
      'It tells how the baby laughed, so it needs the adverb.',
      'It tells how he answered, so it needs the adverb.',
    ] },
    { id: 'make-it', ask: 'What is the adverb?', tip: 'Most take “ly” on the end. Watch for a y that changes to i.', lines: [
      'quick|quickly|quicker|quickness',
      'sad|sadly|sadder|sadness',
      'angry|angrily|angrier|anger',
      'gentle|gently|gentler|gentleness',
      'brave|bravely|braver|bravery',
    ], whys: [
      'Add “ly” to quick.',
      'Add “ly” to sad.',
      'The y changes to i, then add “ly”.',
      'The “le” changes to “ly”.',
      'Add “ly” to brave.',
    ] },
    { id: 'best-fit', ask: 'Which adverb fits best?', tip: 'Picture it. How would it be done?', lines: [
      'The mouse crept __ past the cat.|silently|noisily|angrily',
      '“Help!” yelled Finn __.|loudly|softly|sleepily',
      'Carry the full glass __.|carefully|wildly|roughly',
      'The winner smiled __.|proudly|sadly|angrily',
      'The snail slid __ along the path.|slowly|quickly|loudly',
    ], whys: [
      'The mouse did not want the cat to hear.',
      'A yell is loud.',
      'Being careful stops it from spilling.',
      'Winners feel proud.',
      'Snails take a long time to get anywhere.',
    ] },
    { id: 'means', ask: 'Which adverb means this?', tip: 'Look for a word you know inside each adverb. Which one means the same?', lines: [
      'in a kind way|kindly|loudly|slowly',
      'without any noise|silently|easily|badly',
      'in a way that is not safe|dangerously|calmly|neatly',
      'in a tidy way|neatly|roughly|sadly',
      'in a cross way|angrily|gently|happily',
    ], whys: [
      '“kindly” is made from kind.',
      '“silently” is made from silent.',
      '“dangerously” is made from dangerous.',
      '“neatly” is made from neat, and neat means tidy.',
      '“angrily” is made from angry, and angry means cross.',
    ] },
    { id: 'not-fooled', ask: 'Which word is the adverb?', tip: 'One word tells what something is like. The other tells how something was done.', lines: [
      '“The quick fox ran silently.”|silently|quick|fox',
      '“The lonely dog howled sadly.”|sadly|lonely|dog',
      '“A friendly girl waved wildly.”|wildly|friendly|girl',
      '“The loud band played badly.”|badly|loud|band',
      '“The woolly lamb drank greedily.”|greedily|woolly|lamb',
    ], whys: [
      '“silently” tells how it ran. “quick” describes the fox.',
      '“sadly” tells how it howled. “lonely” describes the dog.',
      '“wildly” tells how she waved. “friendly” describes the girl.',
      '“badly” tells how it played. “loud” describes the band.',
      '“greedily” tells how it drank. “woolly” describes the lamb.',
    ] },
  ],
};
