import type { BankSkill } from '../bank';

/** RS.Y7.CMP.TXT.P4: Language features */
export const LANGUAGE_Y7: BankSkill = {
  id: 'language-y7',
  help: { title: 'Name the feature', steps: ['Is something compared? Look for like or as.', 'Is a thing acting like a person?', 'Do the sounds make a pattern?'], also: { title: 'What the names mean', steps: ['Personification: a thing acts like a person. Simile: compares using like or as.', 'Metaphor: says a thing is something else. Alliteration: close words start with the same sound.', 'Onomatopoeia: a word sounds like its noise. Hyperbole: stretches things far past the truth.'] } },
  types: [
    { id: 'personification', ask: 'Which language feature is this?', tip: 'Is a thing acting like a person?', lines: [
      '“The wind howled its anger at the empty house.”|personification|a simile|a rhyme',
      '“The old car coughed and gave up.”|personification|a simile|a question',
      '“Opportunity knocked, and she let it in.”|personification|a rhyme|a simile',
      '“The sun smiled down on us.”|personification|a simile|a list',
      '“Hunger stalked the camp each night.”|personification|a rhyme|a simile',
    ], whys: [
      'Wind cannot really howl in anger. That is something a person or animal does.',
      'A car cannot cough or give up, but a person can.',
      'A chance has no hands to knock with. It is treated like a visitor.',
      'Smiling is something people do, not the sun.',
      'Hunger is given legs to stalk, like a hunter.',
    ] },
    { id: 'simile-metaphor', ask: 'Which language feature is this?', tip: 'A simile uses like or as. A metaphor says it is the thing.', lines: [
      '“His temper was a volcano.”|a metaphor|a simile|a rhyme',
      '“Her voice was like warm honey.”|a simile|a metaphor|a rhyme',
      '“The city is a hungry machine.”|a metaphor|a simile|a question',
      '“The news spread as fast as fire.”|a simile|a metaphor|a rhyme',
      '“Books are doors to other lives.”|a metaphor|a simile|a list',
    ], whys: [
      'It says his temper “was” a volcano, with no like or as.',
      '“Like warm honey” compares her voice using like.',
      'It says the city “is” a machine, not that it is like one.',
      '“As fast as fire” compares using as.',
      'It says books “are” doors, with no like or as.',
    ] },
    { id: 'sound', ask: 'Which language feature is this?', tip: 'Onomatopoeia: a word that sounds like its noise. Alliteration: close words starting with the same sound.', lines: [
      '“The bacon sizzled and popped.”|onomatopoeia|a metaphor|a simile',
      '“Silver seas sang softly.”|alliteration|a simile|a question',
      '“Boom! The door banged shut.”|onomatopoeia|a metaphor|a simile',
      '“Peter’s pet parrot pecked at the peas.”|alliteration|a metaphor|a simile',
      '“The bees buzzed by the hive.”|onomatopoeia|a simile|a metaphor',
    ], whys: [
      '“Sizzled” and “popped” sound like the noises bacon makes.',
      'The words close together all start with the same “s” sound.',
      '“Boom” and “banged” sound like the noise itself.',
      'Peter, pet, parrot, pecked and peas all start with “p”.',
      '“Buzzed” sounds like the noise bees make.',
    ] },
    { id: 'exaggeration', ask: 'Which language feature is this?', tip: 'Hyperbole means stretching things far past the truth to make a point. Could this really happen?', lines: [
      '“I waited a thousand years for that bus.”|hyperbole|a simile|a fact',
      '“This bag weighs more than a truck.”|hyperbole|onomatopoeia|a fact',
      '“I nearly died of embarrassment.”|hyperbole|a rhyme|a simile',
      '“He cried an ocean of tears.”|hyperbole|a simile|a rhyme',
      '“Nobody in history has been this tired.”|hyperbole|alliteration|a simile',
    ], whys: [
      'Nobody can wait a thousand years, so it stretches a long wait.',
      'A bag you carry cannot weigh more than a truck.',
      'Feeling embarrassed cannot really nearly kill you. It makes the feeling sound huge.',
      'No one can cry enough to fill an ocean.',
      'Nobody could know that, and it cannot really be true.',
    ] },
    { id: 'structure', ask: 'Which language feature is this?', tip: 'Is a word used again? Are the sentences very short? Is it a question that needs no answer?', lines: [
      '“We will fight. We will march. We will win.”|repetition|a simile|onomatopoeia',
      '“Who could forget such a day?”|a rhetorical question|a simile|a fact',
      '“Is this the world we want to leave?”|a rhetorical question|a metaphor|a rhyme',
      '“Run. Hide. Now.”|short sentences|a simile|a list of similes',
      '“Never again. Never here. Never us.”|repetition|a simile|a question',
    ], whys: [
      '“We will” starts each short sentence, again and again.',
      'It is asked to make a point. No answer is needed.',
      'It asks you to think “no”, without waiting for a reply.',
      'Each sentence is only one word, which makes it feel urgent.',
      'The word “Never” is used three times.',
    ] },
    { id: 'formal-tone', ask: 'Which best describes the language?', tip: 'Who would talk like this, and to whom?', lines: [
      '“Yeah nah, it was sweet as.”|informal|formal',
      '“We regret to inform you of the delay.”|formal|informal',
      '“Pursuant to section four, entry is prohibited.”|formal|informal',
      '“Gonna be a cracker of a day!”|informal|formal',
      '“Dear Sir or Madam, I wish to apply.”|formal|informal',
    ], whys: [
      '“Yeah nah” and “sweet as” are relaxed words you use with friends.',
      '“We regret to inform you” is polite, careful wording for official messages.',
      '“Pursuant to” and “prohibited” are serious words used in rules.',
      '“Gonna” and “cracker of a day” are chatty, everyday talk.',
      '“Dear Sir or Madam” is a polite way to write to someone you don’t know.',
    ] },
    { id: 'senses', ask: 'Which sense does this appeal to?', tip: 'Which part of your body would notice it?', lines: [
      '“The sharp tang of salt stung my nose.”|smell|sight|hearing',
      '“Gravel crunched under slow boots.”|hearing|taste|smell',
      '“The rough bark scraped her palms.”|touch|taste|smell',
      '“Gold light spilled across the bay.”|sight|hearing|taste',
      '“The lemon was so sour it made him wince.”|taste|hearing|sight',
    ], whys: [
      'It stung the nose, and the nose is for smelling.',
      'A crunch is a sound, so you hear it.',
      '“Rough” is how the bark feels on the skin of the hands.',
      'Gold light is something you see.',
      '“Sour” is a taste in your mouth.',
    ] },
    { id: 'effect', ask: 'What does the feature help you do?', tip: 'What does it put in your mind?', lines: [
      '“The house glared at us with broken windows.”|feel uneasy about the house|count the windows|learn who built it',
      '“Rain drummed on the iron roof.”|hear the rain|taste the rain|measure the rain',
      '“Her smile was a sunrise.”|feel her warmth|know the time|see her teeth',
      '“The silence was a heavy blanket.”|feel how deep the quiet was|find a bed|hear a noise',
      '“He slithered into the room.”|distrust him|admire him|feel sorry for him',
    ], whys: [
      'Glaring and broken windows make the house seem unfriendly and spooky.',
      '“Drummed” gives the sound of many drops beating on iron.',
      'A sunrise is warm and bright, so her smile feels that way too.',
      'A heavy blanket covers everything, just as the silence seems to.',
      'Slithering is how snakes move, so he seems sneaky.',
    ] },
  ],
};
