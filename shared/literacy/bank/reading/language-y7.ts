import type { BankSkill } from '../bank';

/** RS.Y7.CMP.TXT.P4: Language features */
export const LANGUAGE_Y7: BankSkill = {
  id: 'language-y7',
  help: { title: 'Name the feature', steps: ['Is something compared? Look for like or as.', 'Is a thing acting like a person?', 'Do the sounds make a pattern?'] },
  types: [
    { id: 'personification', ask: 'Which language feature is this?', tip: 'Is a thing acting like a person?', lines: [
      '“The wind howled its anger at the empty house.”|personification|a simile|a rhyme',
      '“The old car coughed and gave up.”|personification|a simile|a question',
      '“Opportunity knocked, and she let it in.”|personification|a rhyme|a simile',
      '“The sun smiled down on us.”|personification|a simile|a list',
      '“Hunger stalked the camp each night.”|personification|a rhyme|a simile',
    ] },
    { id: 'simile-metaphor', ask: 'Which language feature is this?', tip: 'A simile uses like or as. A metaphor says it is the thing.', lines: [
      '“His temper was a volcano.”|a metaphor|a simile|a rhyme',
      '“Her voice was like warm honey.”|a simile|a metaphor|a rhyme',
      '“The city is a hungry machine.”|a metaphor|a simile|a question',
      '“The news spread as fast as fire.”|a simile|a metaphor|a rhyme',
      '“Books are doors to other lives.”|a metaphor|a simile|a list',
    ] },
    { id: 'sound', ask: 'Which language feature is this?', tip: 'Listen to the sounds of the words.', lines: [
      '“The bacon sizzled and popped.”|onomatopoeia|a metaphor|a simile',
      '“Silver seas sang softly.”|alliteration|a simile|a question',
      '“Boom! The door banged shut.”|onomatopoeia|a metaphor|a simile',
      '“Peter’s pet parrot pecked at the peas.”|alliteration|a metaphor|a simile',
      '“The bees buzzed by the hive.”|onomatopoeia|a simile|a metaphor',
    ] },
    { id: 'exaggeration', ask: 'Which language feature is this?', tip: 'Could it be true? Is it much bigger than real life?', lines: [
      '“I waited a thousand years for that bus.”|hyperbole|a simile|a fact',
      '“This bag weighs more than a truck.”|hyperbole|onomatopoeia|a fact',
      '“I nearly died of embarrassment.”|hyperbole|a rhyme|a simile',
      '“He cried an ocean of tears.”|hyperbole|a simile|a rhyme',
      '“Nobody in history has been this tired.”|hyperbole|alliteration|a simile',
    ] },
    { id: 'structure', ask: 'Which language feature is this?', tip: 'Look at how the sentence is built.', lines: [
      '“We will fight. We will march. We will win.”|repetition|a simile|onomatopoeia',
      '“Who could forget such a day?”|a rhetorical question|a simile|a fact',
      '“Is this the world we want to leave?”|a rhetorical question|a metaphor|a rhyme',
      '“Run. Hide. Now.”|short sentences|a simile|a list of similes',
      '“Never again. Never here. Never us.”|repetition|a simile|a question',
    ] },
    { id: 'formal-tone', ask: 'Which best describes the language?', tip: 'Who would talk like this, and to whom?', lines: [
      '“Yeah nah, it was sweet as.”|informal|formal',
      '“We regret to inform you of the delay.”|formal|informal',
      '“Pursuant to section four, entry is prohibited.”|formal|informal',
      '“Gonna be a cracker of a day!”|informal|formal',
      '“Dear Sir or Madam, I wish to apply.”|formal|informal',
    ] },
    { id: 'senses', ask: 'Which sense does this appeal to?', tip: 'Which part of your body would notice it?', lines: [
      '“The sharp tang of salt stung my nose.”|smell|sight|hearing',
      '“Gravel crunched under slow boots.”|hearing|taste|smell',
      '“The rough bark scraped her palms.”|touch|taste|smell',
      '“Gold light spilled across the bay.”|sight|hearing|taste',
      '“The lemon was so sour it made him wince.”|taste|hearing|sight',
    ] },
    { id: 'effect', ask: 'What does the feature help you do?', tip: 'What does it put in your mind?', lines: [
      '“The house glared at us with broken windows.”|feel uneasy about the house|count the windows|learn who built it',
      '“Rain drummed on the iron roof.”|hear the rain|taste the rain|measure the rain',
      '“Her smile was a sunrise.”|feel her warmth|know the time|see her teeth',
      '“The silence was a heavy blanket.”|feel how deep the quiet was|find a bed|hear a noise',
      '“He slithered into the room.”|distrust him|admire him|feel sorry for him',
    ] },
  ],
};
