import type { BankSkill } from './bank';

/** NZC English 2026 p. 70: Lines and stanzas */
export const STANZAS: BankSkill = {
  id: 'stanzas',
  help: { title: 'Poems are built from lines and stanzas', steps: ['A line is one row of words.', 'A stanza is a group of lines with space around it.', 'A new idea often gets a new stanza.'] },
  types: [
    { id: 'name', ask: '', tip: 'Picture a poem on a page. Think of its top, rows, groups, gaps and end sounds.', lines: [
      'What do we call a group of lines in a poem?|a stanza|a chapter|a caption',
      'What do we call one row of words in a poem?|a line|a stanza|an index',
      'What do we call words that end with the same sound?|rhyme|title|spacing',
      'What usually separates one stanza from the next?|a line space|a page number|a speech mark',
      'What is the name at the top of a poem called?|the title|the glossary|the stanza',
    ], whys: [
      'Lines that sit together as a group, with space around them, have this name.',
      'Each row of words across the page is one of these. A stanza holds a group of them.',
      'Words such as cat and hat sound alike at the end, and that is rhyme.',
      'An empty gap shows that one group has ended and the next begins.',
      'A poem’s name sits at the top. A glossary is a list of word meanings.',
    ], also: { title: 'What the names mean', steps: ['A line is one row. A stanza is a group of rows.', 'Rhyme is when words end with the same sound, like cat and hat.', 'A title is the name of a poem. A glossary or index is a word list in a book.'] } },
    { id: 'why', ask: 'Why split the poem this way?', tip: 'Think about what a space between groups does for the reader.', lines: [
      'A poem has a verse on rain, then a verse on sun.|Each has its own idea.|To use more paper.|To hide the rhyme.',
      'A poem moves from morning to night in two stanzas.|To show time has passed.|To make the words smaller.|To stop it rhyming.',
      'A poet leaves a gap before the last two lines.|To make the ending stand out.|To save some ink.|To show a spelling mistake.',
      'Each stanza of a poem is about a different pet.|To keep each pet separate.|To count the full stops.|To make it a story book.',
      'A poem goes from the seashore to the mountain top.|To show the place changes.|To make each word rhyme.|To fill up the margin.',
    ], whys: [
      'Rain and sun are two ideas, so each gets its own group.',
      'The gap helps the reader see that the time has moved on to night.',
      'A gap makes the reader pause, so the last two lines get noticed.',
      'A new stanza for each pet stops them getting mixed up.',
      'The new group of lines shows the poem has gone somewhere else.',
    ] },
    { id: 'count', ask: 'How many stanzas are there?', tip: 'Count up in groups until you reach the number of lines. Each jump is one stanza.', lines: [
      '8 lines, in groups of 4|two|four|eight',
      '12 lines, in groups of 4|three|four|twelve',
      '10 lines, in groups of 2|five|two|ten',
      '9 lines, in groups of 3|three|nine|six',
      '16 lines, in groups of 4|four|two|sixteen',
    ], whys: [
      'Count 4, 8. That is two groups of four.',
      'Count 4, 8, 12. That is three groups of four.',
      'Count 2, 4, 6, 8, 10. That is five groups of two.',
      'Count 3, 6, 9. That is three groups of three.',
      'Count 4, 8, 12, 16. That is four groups of four.',
    ] },
    { id: 'rhyme', ask: 'The / starts a new line. Which word makes it rhyme?', tip: 'Say the end of the first line, then try each word after it.', lines: [
      'I ran outside to play / and stayed out all the __.|day|week|time',
      'The frog sat on a log / half hidden in the __.|fog|mist|rain',
      'A kite flew very high / a red dot in the __.|sky|air|blue',
      'The owl came out at night / and hooted till first __.|light|dawn|sun',
      'We rowed our little boat / and hoped that it would __.|float|sail|drift',
    ], whys: [
      '“day” ends with the same sound as “play”.',
      '“fog” ends with the same sound as “log”.',
      '“sky” ends with the same sound as “high”.',
      '“light” ends with the same sound as “night”.',
      '“float” ends with the same sound as “boat”.',
    ] },
    { id: 'rhyme-pair', ask: 'Which pair of line endings rhymes?', tip: 'Say each pair out loud and listen to the last sound.', lines: [
      'Two lines of a poem need to rhyme.|tree and sea|tree and trip|sea and sand',
      'A poet is writing about the night.|moon and soon|moon and moth|star and stir',
      'A poet is writing about winter.|snow and glow|snow and snap|cold and coat',
      'A poet is writing about a farm.|sheep and deep|sheep and ship|barn and born',
      'A poet is writing about the rain.|drop and stop|drop and drip|wet and wait',
    ], whys: [
      '“tree” and “sea” end with the same sound.',
      '“moon” and “soon” end with the same sound.',
      '“snow” and “glow” end with the same sound.',
      '“sheep” and “deep” end with the same sound.',
      '“drop” and “stop” end with the same sound.',
    ] },
    { id: 'new-stanza', ask: 'Where should a new stanza start?', tip: 'Find the spot where the poem changes to something new.', lines: [
      'Lines 1 to 4 are about dawn. Lines 5 to 8 are about dusk.|at line 5|at line 2|at line 8',
      'Lines 1 to 3 are about a cat. Lines 4 to 6 are about a dog.|at line 4|at line 3|at line 6',
      'Lines 1 to 2 are about spring. Lines 3 to 4 are about autumn.|at line 3|at line 2|at line 4',
      'Lines 1 to 6 are calm sea. Lines 7 to 12 are a wild storm.|at line 7|at line 6|at line 12',
      'Lines 1 to 5 are at school. Lines 6 to 10 are at home.|at line 6|at line 5|at line 10',
    ], whys: [
      'Dawn ends at line 4, so the new idea, dusk, begins on the next line.',
      'The cat ends at line 3, so the dog begins on the next line.',
      'Spring ends at line 2, so autumn begins on the next line.',
      'The calm sea ends at line 6, so the storm begins on the next line.',
      'School ends at line 5, so home begins on the next line.',
    ] },
    { id: 'belongs', ask: 'Which line belongs in this stanza?', tip: 'Match the line to the idea of the stanza.', lines: [
      'A stanza about the sea.|The waves roll up the sand.|The tractor ploughs the field.|My pillow is soft and flat.',
      'A stanza about a fire.|The embers glow bright red.|The frost bites at my toes.|A fish swims in the creek.',
      'A stanza about the bush.|A fantail flits through ferns.|The lift goes up ten floors.|A truck honks in the street.',
      'A stanza about bedtime.|I pull the blanket to my chin.|I kick the ball on the grass.|The school bell rings at nine.',
      'A stanza about a market.|Stalls are piled with fruit.|The moon hangs over peaks.|A lone seal naps on rocks.',
    ], whys: [
      'Waves and sand are part of the sea.',
      'Embers are the glowing bits left in a fire.',
      'A fantail and ferns are found in the bush.',
      'Pulling up a blanket is something you do at bedtime.',
      'Stalls with fruit for sale are what you see at a market.',
    ] },
    { id: 'shape', ask: 'What could this poem’s shape be?', tip: 'Use the numbers. Groups with a space between them are stanzas.', lines: [
      '4 lines, a space, then 4 more lines|two stanzas of four|one stanza of eight|four stanzas of two',
      '2 lines, a space, 2 lines, a space, 2 lines|three stanzas of two|two stanzas of three|one stanza of six',
      '6 lines with no spaces at all|one stanza of six|six stanzas of one|two stanzas of three',
      '3 lines, a space, then 3 more lines|two stanzas of three|three stanzas of two|one stanza of six',
      '4 groups, each with 3 lines|four stanzas of three|three stanzas of four|one stanza of twelve',
    ], whys: [
      'The one space splits the poem into two groups with 4 lines in each.',
      'Two spaces make three groups, and each group has 2 lines.',
      'With no spaces, all 6 lines stay in one group.',
      'The one space makes two groups with 3 lines in each.',
      'There are 4 groups, so 4 stanzas, and each one has 3 lines.',
    ] },
  ],
};
