import type { BankSkill } from '../bank';

/** RS.Y4.CMP.TXT.P2: Literal or figurative? */
export const FIGURATIVE_Y4: BankSkill = {
  id: 'figurative-y4',
  help: { title: 'Does it mean just what it says?', steps: ['Literal words mean exactly what they say.', 'Figurative words paint a picture or give a feeling.', 'Ask yourself if it could really happen.'] },
  types: [
    { id: 'exaggerate', ask: 'What does the writer mean?', tip: 'It couldn’t really happen, so what is the point?', lines: [
      '“My backpack weighed a tonne.”|It felt very heavy.|It weighed 1000 kg.|It was empty.',
      '“I’ve told you a million times!”|I have told you often.|I counted to a million.|I never told you.',
      '“I’m so hungry I could eat a horse.”|I am very hungry.|I like horses.|I am full.',
      '“The queue went on forever.”|The queue was very long.|The queue never ended.|There was no queue.',
      '“My feet are killing me.”|My feet are very sore.|My feet are weapons.|My feet are cold.',
    ] },
    { id: 'literal-or-not', ask: 'Is this literal or figurative?', tip: 'Could it really happen just like that?', lines: [
      'The moon was a silver coin.|figurative|literal',
      'The moon was full last night.|literal|figurative',
      'Her eyes were stars.|figurative|literal',
      'The jar is made of glass.|literal|figurative',
      'The classroom was a zoo.|figurative|literal',
    ] },
    { id: 'literal-or-not-more', ask: 'Is this literal or figurative?', tip: 'Could it really happen just like that?', lines: [
      'Dad filled the bath for the baby.|literal|figurative',
      'My brother is a monster in the morning.|figurative|literal',
      'The waves crashed on the rocks.|literal|figurative',
      'The waves clawed at the boat.|figurative|literal',
      'The bread is in the oven.|literal|figurative',
    ] },
    { id: 'simile-meaning', ask: 'What does the writer mean?', tip: 'What are the two things both like?', lines: [
      '“He was as quiet as a mouse.”|He made very little noise.|He had a tail.|He was tiny.',
      '“She swims like a fish.”|She swims very well.|She has fins.|She eats fish.',
      '“The blanket was as light as a feather.”|It weighed very little.|It was made of birds.|It was bright.',
      '“His hands were like ice.”|His hands were very cold.|His hands were clear.|His hands melted.',
      '“The road was like a ribbon.”|It was long and winding.|It was tied in a bow.|It was soft.',
    ] },
    { id: 'metaphor-meaning', ask: 'What does the writer mean?', tip: 'What is it being compared to, and why?', lines: [
      '“Koro is a rock.”|He is strong and steady.|He is made of stone.|He is hard to lift.',
      '“The sea was a mirror.”|It was still and shiny.|It was made of glass.|It was in a bathroom.',
      '“Her words were knives.”|Her words hurt.|She was cooking.|She spoke of metal.',
      '“The wind was a wolf at the door.”|It howled and sounded scary.|There was a wolf.|The door was furry.',
      '“Time is a thief.”|Time goes by too quickly.|Someone stole a clock.|The clock is broken.',
    ] },
    { id: 'mood', ask: 'What mood does this make?', tip: 'How do you feel when you read it?', lines: [
      '“Fog crept over the silent graves.”|spooky|cheerful|silly',
      '“Sunlight danced on the bay.”|happy|scary|angry',
      '“Rain wept down the empty windows.”|sad|funny|proud',
      '“The kettle sang and the cat purred.”|cosy|scary|sad',
      '“The black clouds growled above us.”|threatening|cheerful|sleepy',
    ] },
    { id: 'stronger', ask: 'Which one paints the strongest picture?', tip: 'Which one can you see, hear or feel?', lines: [
      'Tell about a fast runner.|She flew down the track.|She ran.|She was in a race.',
      'Tell about a loud crowd.|The crowd roared like the sea.|The crowd was loud.|There was a crowd.',
      'Tell about a cold morning.|The frost bit my fingers.|It was cold.|It was morning.',
      'Tell about an old house.|The stairs groaned.|The house was old.|There were stairs.',
      'Tell about a bright bird.|The bird was a blue spark.|The bird was blue.|It was a bird.',
    ] },
    { id: 'why', ask: 'Why does the writer say it this way?', tip: 'What idea does it make stronger?', lines: [
      '“The hill swallowed the sun.”|to show the sun going down|to show a hungry hill|to teach a fact',
      '“His stomach growled like a bear.”|to show he was very hungry|to show a bear was near|to show he was cross',
      '“The desk was drowning in paper.”|to show there was too much|to show it was wet|to show it was new',
      '“The leaves whispered.”|to show a soft sound|to show leaves can talk|to tell a secret',
      '“The bus crawled up the hill.”|to show it was slow|to show it had knees|to show it was small',
    ] },
  ],
};
