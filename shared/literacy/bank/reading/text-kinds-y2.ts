import type { BankSkill } from '../bank';

/** RS.Y2.CMP.TXT.P1: Poem, story or facts? */
export const TEXT_KINDS_Y2: BankSkill = {
  id: 'text-kinds-y2',
  help: { title: 'What kind of text is it?', steps: ['Poems have short lines, and some rhyme.', 'Stories tell what someone did.', 'Fact texts tell true things.'] },
  texts: {
    moon: 'The moon is a boat ¶ that sails up high. ¶ It needs no sea, ¶ it has the sky.',
    rain: 'Rain on the roof, ¶ rain on the tree, ¶ rain on the gumboots ¶ waiting for me.',
    hat: 'My cat has a hat. ¶ It is floppy and red. ¶ She wears it all day ¶ and she wears it in bed.',
    snail: 'Little snail, ¶ where do you go? ¶ Over the leaf, ¶ ever so slow.',
    creek: 'Down at the creek ¶ I slip in the mud. ¶ Home go my boots ¶ with a thud, thud, thud.',
    crab: 'Once, a small crab wanted a new shell. One shell was too big. One was too tight. Then he found a tin cup. “Just right!” he said.',
    kite: 'Tama lost his kite at the park. He looked under the slide. Then he looked up. A tūī sat in a tree, right next to the kite!',
    cake: 'Nana and Ruby made a cake. Ruby shut the oven door. Ding! The cake was flat. “Let’s call it a biscuit,” said Nana. They ate it all.',
    eels: 'Eels ¶ Eels live in rivers and lakes. They are long, like snakes, but they are fish. They hide in the day and feed at night.',
    kereru: 'Kererū are big birds. They have green and white feathers. They eat fruit from trees. Their wings make a loud swoosh.',
  },
  types: [
    { id: 'kind', ask: '', tip: 'Think: does it rhyme, tell what someone did, or tell true things?', lines: [
      'moon: What kind of text is this?|a poem|a story|a fact text',
      'rain: What kind of text is this?|a poem|a fact text|a letter',
      'crab: What kind of text is this?|a story|a poem|a fact text',
      'eels: What kind of text is this?|a fact text|a story|a poem',
      'kereru: What kind of text is this?|a fact text|a poem|a story',
    ] },
    { id: 'how-you-know', ask: '', tip: 'Look at how the words are set out and what they tell you.', lines: [
      'hat: How can you tell what kind of text this is?|Two lines end in a rhyme.|It tells true facts.|It gives steps to follow.',
      'snail: How can you tell what kind of text this is?|It has short lines that rhyme.|It gives facts about snails.|It gives steps to follow.',
      'kite: How can you tell what kind of text this is?|It tells what Tama did.|It has lines that rhyme.|It gives facts about tūī.',
      'cake: How can you tell what kind of text this is?|It tells what Ruby did.|It gives steps to follow.|It has lines that rhyme.',
      'eels: How can you tell what kind of text this is?|It tells true things.|It has lines that rhyme.|It tells what one eel did.',
    ] },
    { id: 'rhyme', ask: '', tip: 'Say the words at the ends of the lines out loud.', lines: [
      'moon: Which word in the poem rhymes with “high”?|sky|sea|boat',
      'rain: Which word in the poem rhymes with “tree”?|me|roof|rain',
      'hat: Which word in the poem rhymes with “red”?|bed|hat|day',
      'snail: Which word in the poem rhymes with “go”?|slow|snail|leaf',
      'creek: Which word in the poem rhymes with “mud”?|thud|creek|boots',
    ] },
    { id: 'title', ask: '', tip: 'A good title fits the whole text, not just one word.', lines: [
      'hat: Which title fits this poem best?|“A Cat’s Hat”|“The Red Bed”|“My Cat Is Lost”',
      'creek: Which title fits this poem best?|“Muddy Boots”|“My New Boots”|“A Dry Day Out”',
      'crab: Which title fits this story best?|“A Home for Crab”|“How Shells Are Made”|“The Cup of Tea”',
      'cake: Which title fits this story best?|“The Flat Cake”|“Nana’s New Oven”|“Ruby Makes Bread”',
      'kereru: Which title fits this text best?|“All About Kererū”|“How to Grow Fruit”|“My Pet Bird Swoosh”',
    ] },
    { id: 'about', ask: '', tip: 'Ask who or what most of the words tell you about.', lines: [
      'snail: Who is the poem talking to?|a snail|a leaf|a child',
      'crab: Who is the story about?|a crab|a fish|a snail',
      'kite: Who is the story mostly about?|Tama|a tūī|Tama’s dad',
      'eels: What does this text tell you about eels?|where they live|how long they live|how to catch them',
      'kereru: What is this text about?|a kind of bird|a kind of tree|a kind of fruit',
    ] },
    { id: 'where', ask: '', tip: 'Look for the words that name a place.', lines: [
      'moon: Where does the boat in the poem sail?|in the sky|on the sea|on a lake',
      'rain: Where does the rain fall last in the poem?|on the gumboots|on the roof|on the tree',
      'creek: Where does the child in the poem slip?|at the creek|at the beach|in the garden',
      'kite: Where does the story happen?|at a park|at a beach|at a school',
      'cake: Where does most of the story happen?|in a kitchen|in a cake shop|in a garden',
    ] },
    { id: 'ending', ask: '', tip: 'Read the last part again.', lines: [
      'hat: What does the last line tell us about the hat?|It is worn in bed.|It is floppy.|It is red.',
      'snail: What does the last line tell us about the snail?|It is slow.|It is little.|It is lost.',
      'crab: How does the story end?|The crab picks a cup.|The crab picks a big shell.|The crab has no home.',
      'kite: How does the story end?|Tama sees his kite.|Tama gets a new kite.|Tama goes down the slide.',
      'cake: How does the story end?|They eat the cake.|They make a new cake.|They throw the cake out.',
    ] },
    { id: 'opening', ask: '', tip: 'Read the first line again.', lines: [
      'moon: What does the first line say the moon is?|a boat|a ball|a lamp',
      'rain: Which word starts the first three lines?|rain|roof|me',
      'creek: What does the first line of the poem tell you?|where it happens|what day it is|who is there',
      'eels: What is the heading of this text?|Eels|Fish|Rivers and lakes',
      'kereru: What does the first sentence tell you?|Kererū are big.|Kererū eat fruit.|Kererū are loud.',
    ] },
  ],
};
