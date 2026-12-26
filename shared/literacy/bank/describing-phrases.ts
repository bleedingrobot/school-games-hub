import type { BankSkill, BankType } from './bank';

const FITS = { ask: 'Which words fit?' } satisfies Partial<BankType>;

export const DESCRIBING_PHRASES: BankSkill = {
  id: 'describing-phrases',
  help: { title: 'A describing phrase tells you more about a thing', steps: ['Find the person or thing.', 'Look for the words that say which one or what kind.'] },
  types: [
    { id: 'with', ask: '', tip: 'Look for the words that start with “with”.', lines: [
      '“The girl with the red bag ran home.” Which words describe the girl?|with the red bag|ran home',
      '“The man with a long beard waved.” Which words describe the man?|with a long beard|waved',
      '“The dog with floppy ears is asleep.” Which words describe the dog?|with floppy ears|is asleep',
      '“A boy with curly hair won the race.” Which words describe the boy?|with curly hair|won the race',
      '“The cake with pink icing is for Nana.” Which words describe the cake?|with pink icing|is for Nana',
    ], whys: [
      '“with the red bag” tells which girl she is by what she has.',
      '“with a long beard” tells what the man looks like.',
      '“with floppy ears” tells what the dog looks like.',
      '“with curly hair” tells what the boy looks like.',
      '“with pink icing” tells what the cake is like.',
    ] },
    { id: 'where', ask: '', tip: 'There is more than one of these things. Which words point to the right one?', lines: [
      '“The house on the hill is empty.” Which words tell you which house?|on the hill|is empty',
      '“The boat near the wharf is ours.” Which words tell you which boat?|near the wharf|is ours',
      '“The book under my bed is torn.” Which words tell you which book?|under my bed|is torn',
      '“The tree beside the gate has plums.” Which words tell you which tree?|beside the gate|has plums',
      '“The girl at the front can juggle.” Which words tell you which girl?|at the front|can juggle',
      '“The shop across the road sells kites.” Which words tell you which shop?|across the road|sells kites',
    ], whys: [
      '“on the hill” says where it is, so you know which house.',
      '“near the wharf” says where it is, so you know which boat.',
      '“under my bed” says where it is, so you know which book.',
      '“beside the gate” says where it is, so you know which tree.',
      '“at the front” says where she is, so you know which girl.',
      '“across the road” says where it is, so you know which shop.',
    ] },
    { id: 'doing', ask: '', tip: 'Look for the words with an ing word that point out who.', lines: [
      '“The boy holding the kite is Tama.” Which words tell you which boy?|holding the kite|is Tama',
      '“The woman wearing gumboots is my aunt.” Which words tell you which woman?|wearing gumboots|is my aunt',
      '“The duck swimming in front looks proud.” Which words tell you which duck?|swimming in front|looks proud',
      '“The child waving a flag is Ana.” Which words tell you which child?|waving a flag|is Ana',
      '“The man playing the guitar can sing.” Which words tell you which man?|playing the guitar|can sing',
    ], whys: [
      '“holding the kite” points out one boy by what he is doing.',
      '“wearing gumboots” points out one woman by what she has on.',
      '“swimming in front” points out one duck by what it is doing.',
      '“waving a flag” points out one child by what they are doing.',
      '“playing the guitar” points out one man by what he is doing.',
    ] },
    { id: 'what-thing', ask: '', tip: 'Read the word just before the describing words.', lines: [
      '“The box under the stairs is full.” What do the words “under the stairs” describe?|the box|the stairs|full',
      '“Mum fed the cat with white paws.” What do the words “with white paws” describe?|the cat|Mum|fed',
      '“I like the hat with the feather.” What do the words “with the feather” describe?|the hat|I|like',
      '“The path to the beach is steep.” What do the words “to the beach” describe?|the path|the beach|steep',
      '“Rua picked a flower with six petals.” What do the words “with six petals” describe?|a flower|Rua|picked',
    ], whys: [
      'The words come right after “The box” and tell where the box is.',
      'The cat has the white paws, so the words describe the cat.',
      'The hat has the feather, so the words describe the hat.',
      '“to the beach” tells which path, so it describes the path.',
      'The flower has the petals, so the words describe the flower.',
    ] },
    { id: 'fit-with', ...FITS, tip: 'Put each choice in the gap. Which adds detail and still sounds like one good sentence?', lines: [
      'The dog __ barked at us.|with muddy paws|ran fast|and then',
      'The lady __ is our teacher.|with the green scarf|and then|is kind',
      'A kererū __ sat on the fence.|with a white chest|flew away|and ate',
      'The boy __ is my cousin.|with the big smile|smiled|and also',
      'Our car __ needs a wash.|with the dented door|is dirty|and then',
      'The pizza __ smells great.|with extra cheese|is hot|and then',
    ], whys: [
      '“with muddy paws” describes the dog and leaves “barked” as the doing word.',
      '“with the green scarf” tells which lady, and the sentence still flows.',
      '“with a white chest” describes the kererū before it “sat”.',
      '“with the big smile” tells which boy is your cousin.',
      '“with the dented door” tells more about the car that needs a wash.',
      '“with extra cheese” tells more about the pizza that smells great.',
    ] },
    { id: 'fit-where', ...FITS, tip: 'Choose words that say which one. Read the whole sentence with them in.', lines: [
      'The clock __ is slow.|on the kitchen wall|ticks loudly|and it',
      'The kids __ are singing.|in the back row|sing well|but then',
      'The apples __ are the sweetest.|at the top of the tree|grow big|and then',
      'The tent __ belongs to Mia.|beside the river|is blue|and also',
      'The bike __ has a flat tyre.|by the garage door|needs air|so then',
    ], whys: [
      '“on the kitchen wall” says which clock is slow.',
      '“in the back row” says which kids are singing.',
      '“at the top of the tree” says which apples are sweetest.',
      '“beside the river” says which tent is Mia’s.',
      '“by the garage door” says which bike has the flat tyre.',
    ] },
    { id: 'which-sentence', ask: 'Which one has words that tell you which one?', tip: 'Look for extra words that point to one thing and not the others.', lines: [
      'Think about the cat.|The cat on the roof purred.|The cat purred loudly.|The cat slowly purred.',
      'Think about the girl.|The girl in yellow jumped.|The girl jumped high.|The girl jumped and jumped.',
      'Think about the bus.|The bus to town is late.|The bus is very late.|The bus was late again.',
      'Think about the man.|The man with a parrot sang.|The man sang sweetly.|The man sang all day.',
      'Think about the shell.|The shell in my hand shone.|The shell shone brightly.|The shell shone and shone.',
    ], whys: [
      '“on the roof” tells which cat. The others tell how it purred.',
      '“in yellow” tells which girl. The others tell how she jumped.',
      '“to town” tells which bus. The others only tell about it being late.',
      '“with a parrot” tells which man. The others tell how or when he sang.',
      '“in my hand” tells which shell. The others tell how it shone.',
    ] },
    { id: 'pick-phrase', ask: 'Which words are a describing phrase?', tip: 'Find the words that tell what a person or thing looks like or where it is.', lines: [
      '“The old man with a stick walked slowly.”|with a stick|walked slowly|walked',
      '“A fish with silver scales jumped up.”|with silver scales|jumped up|jumped',
      '“The girl in the purple coat laughed.”|in the purple coat|laughed|The girl',
      '“The hut behind the trees was built by Dad.”|behind the trees|was built|by Dad',
      '“Sione found a stone with a hole in it.”|with a hole in it|Sione found|found',
    ], whys: [
      '“with a stick” describes the old man. The other words tell what he did.',
      '“with silver scales” describes what the fish looks like.',
      '“in the purple coat” tells which girl laughed.',
      '“behind the trees” tells which hut, by saying where it is.',
      '“with a hole in it” describes the stone Sione found.',
    ] },
  ],
};
