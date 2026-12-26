import type { BankSkill } from '../bank';

/** RS.Y3.CMP.SEN.P1: Meaning across sentences */
export const ACROSS_SENTENCES: BankSkill = {
  id: 'across-sentences',
  help: { title: 'Link the sentences together', steps: ['Look for a linking word, such as however, then, also or for example.', 'If there is none, ask how the sentences join up.', 'Keep the first sentence in mind while you read on.'] },
  types: [
    { id: 'however', ask: '', tip: 'However tells you that a change or a surprise is coming.', lines: [
      '“The river rose all night. However, the bridge held.” What happened to the bridge?|It stayed up.|It was washed away.|It was painted.',
      '“Kiwi are birds. However, they cannot fly.” What is unusual about kiwi?|They can’t fly.|They are birds.|They can swim.',
      '“The hill looked easy. However, it took all day.” What was the hill like?|harder than it looked|easy|very small',
      '“I wanted the red one. However, it was sold.” Did I get the red one?|no|yes',
      '“Rain was forecast. However, the sun shone.” What was the weather?|sunny|wet|snowy',
    ], whys: [
      '“However, the bridge held” means it did not give way.',
      'Most birds can fly, so it is unusual that kiwi can’t.',
      'It “looked easy”, but then it “took all day”.',
      '“It was sold”, so I could not have it.',
      'The forecast was rain, but “the sun shone”.',
    ] },
    { id: 'then-next', ask: '', tip: 'Put the steps in order in your head.', lines: [
      '“Mix the flour and water. Next, add the salt. Then bake it.” What comes after the salt?|baking|mixing|adding water',
      '“First we packed. Then we drove to the bay.” What came first?|packing|driving',
      '“He tied the rope. Finally, he let go.” What did he do last?|let go|tied the rope',
      '“Wash the pot. After that, dry it.” What do you do to a wet pot?|dry it|wash it again|fill it',
      '“The egg cracked. Soon, a beak poked out.” What came second?|a beak|a crack',
    ], whys: [
      '“Then bake it” comes straight after the salt.',
      '“First” goes with packing.',
      '“Finally” marks the last thing he did.',
      '“After that” means drying comes once it is washed.',
      'The crack came first, and “Soon” after came the beak.',
    ] },
    { id: 'also', ask: '', tip: 'Also tells you that more of the same is coming.', lines: [
      '“Bees make honey. They also help plants.” How many things do bees do here?|2|1|3',
      '“Jo plays the drums. She also sings.” What else does Jo do?|sings|dances|paints',
      '“Wool is warm. It is also strong.” What do we learn about wool?|It is warm and strong.|It is only warm.|It is weak.',
      '“The hut has beds. It also has a stove.” What can you do there?|sleep and cook|only sleep|only cook',
      '“Ruru hunt moths. They also hunt mice.” What do ruru eat?|moths and mice|only moths|only mice',
    ], whys: [
      'They make honey, and “also” help plants.',
      '“Also” adds singing to playing the drums.',
      '“Also” adds “strong” to “warm”.',
      'Beds are for sleeping, and a stove is for cooking.',
      '“Also” adds mice to moths, so they eat both.',
    ] },
    { id: 'example', ask: '', tip: 'For example gives you one of the things it is talking about.', lines: [
      '“Some birds can’t fly. For example, the kiwi can’t.” What is the kiwi an example of?|a bird that can’t fly|a fast bird|a pet',
      '“Many foods grow on trees. For example, apples do.” Which one also fits?|plums|carrots|bread',
      '“Dad has odd hobbies. For example, he collects spoons.” What is an odd hobby here?|collecting spoons|eating soup|reading',
      '“Some jobs need tools. For example, a builder needs a hammer.” Who needs a tool?|a builder|a singer',
      '“Sea animals can be huge. For example, look at whales.” What are whales here?|a huge sea animal|a small fish|a boat',
    ], whys: [
      'The kiwi is given as one of the birds that can’t fly.',
      'Plums grow on trees, just as apples do.',
      '“For example” points to the spoons as one odd hobby.',
      'The builder is the one who “needs a hammer”.',
      'Whales show what a huge sea animal looks like.',
    ] },
    { id: 'cause', ask: '', tip: 'One sentence tells you why the other happened.', lines: [
      '“The power went out. We lit candles.” Why did we light candles?|It was dark.|It was cold.|It was a party.',
      '“Tia missed breakfast. By ten, her tummy rumbled.” Why did it rumble?|She was hungry.|She was ill.|She was cross.',
      '“The gate was left open. The goats ate the roses.” How did the goats get in?|through the gate|over the roof|in a truck',
      '“It had not rained for weeks. The grass was brown.” Why was the grass brown?|It was too dry.|It was painted.|It was muddy.',
      '“Hemi trained all year. He made the team.” What helped Hemi?|training|luck|his shoes',
    ], whys: [
      'With the power out there were no lights, so it was dark.',
      'She had not eaten, and a rumbling tummy means hunger.',
      'The gate was open, so the goats could walk through.',
      'With no rain for weeks, the grass dried out.',
      'Training all year is what got him ready for the team.',
    ] },
    { id: 'long-sentence', ask: '', tip: 'Find the main part, then look at the extra parts.', lines: [
      '“The boy who lost his bag was crying by the gate.” Who was crying?|the boy|the bag|the gate',
      '“The cake that Nana made for Dad was gone.” Who made the cake?|Nana|Dad',
      '“As the sun set, the fishers pulled in their nets and rowed home.” When did they row home?|at sunset|at noon|at dawn',
      '“The kitten, wet and shaking, crept under the old shed.” What was wet?|the kitten|the shed|the grass',
      '“Before the teacher could speak, Ria had tipped over the paint.” Who tipped the paint?|Ria|the teacher',
    ], whys: [
      'The main part is “The boy was crying”.',
      '“That Nana made for Dad” tells us Nana was the maker.',
      '“As the sun set” tells when both things happened.',
      '“Wet and shaking” describes the kitten, between the commas.',
      '“Ria had tipped over the paint” says who did it.',
    ] },
    { id: 'build-up', ask: '', tip: 'Join what you know from each sentence.', lines: [
      '“It has a shell. It moves slowly. It leaves a shiny trail.” What is it?|a snail|a crab|a turtle',
      '“It has two wheels. You pedal it. You wear a helmet.” What is it?|a bike|a car|a scooter',
      '“It falls from clouds. It is white. It is cold.” What is it?|snow|rain|smoke',
      '“It has pages. It has a cover. You can borrow it.” What is it?|a book|a door|a bed',
      '“It hunts at night. It has wings. It says ‘more-pork’.” What is it?|a ruru|a possum|a kererū',
    ], whys: [
      'It has a shell, goes slowly and leaves slime, just like a snail.',
      'Two wheels, pedals and a helmet all point to a bike.',
      'It falls from clouds and is white and cold, like snow.',
      'Pages, a cover and borrowing all point to a book.',
      'A ruru hunts at night and has a “more-pork” call.',
    ] },
    { id: 'pick-link', ask: 'Which word fits best?', tip: 'Is it a surprise, an example, a next step, extra, or result?', lines: [
      'We were tired. __, we kept walking.|However|For example',
      'Some fruits are sour. __, lemons are.|For example|However',
      'Peel the kūmara. __, chop it up.|Then|However',
      'Ali can juggle. He can __ ride a unicycle.|also|however',
      'The shop was shut. __, we went home.|So|For example',
    ], whys: [
      'Tired people often stop, so walking on is a surprise.',
      'Lemons are given as one of the sour fruits.',
      'Chopping is the next step after peeling.',
      'Riding a unicycle is one more thing Ali can do.',
      'Going home is the result of the shop being shut.',
    ] },
  ],
};
