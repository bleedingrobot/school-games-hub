import type { BankSkill } from '../bank';

/** RS.Y3.CMP.SEN.P1: Meaning across sentences */
export const ACROSS_SENTENCES: BankSkill = {
  id: 'across-sentences',
  help: { title: 'Link the sentences together', steps: ['Look for a linking word, such as however, then, also or for example.', 'It tells you how the next sentence fits.', 'Keep the first sentence in mind while you read on.'] },
  types: [
    { id: 'however', ask: '', tip: 'However tells you that a change or a surprise is coming.', lines: [
      '“The river rose all night. However, the bridge held.” What happened to the bridge?|It stayed up.|It was washed away.|It was painted.',
      '“Kiwi are birds. However, they cannot fly.” What is unusual about kiwi?|They can’t fly.|They are birds.|They can swim.',
      '“The hill looked easy. However, it took all day.” What was the hill like?|harder than it looked|easy|very small',
      '“I wanted the red one. However, it was sold.” Did I get the red one?|no|yes',
      '“Rain was forecast. However, the sun shone.” What was the weather?|sunny|wet|snowy',
    ] },
    { id: 'then-next', ask: '', tip: 'Put the steps in order in your head.', lines: [
      '“Mix the flour and water. Next, add the salt. Then bake it.” What comes after the salt?|baking|mixing|adding water',
      '“First we packed. Then we drove to the bay.” What came first?|packing|driving',
      '“He tied the rope. Finally, he let go.” What did he do last?|let go|tied the rope',
      '“Wash the pot. After that, dry it.” What do you do to a wet pot?|dry it|wash it again|fill it',
      '“The egg cracked. Soon, a beak poked out.” What came second?|a beak|a crack',
    ] },
    { id: 'also', ask: '', tip: 'Also tells you that more of the same is coming.', lines: [
      '“Bees make honey. They also help plants.” How many things do bees do here?|2|1|3',
      '“Jo plays the drums. She also sings.” What else does Jo do?|sings|dances|paints',
      '“Wool is warm. It is also strong.” What do we learn about wool?|It is warm and strong.|It is only warm.|It is weak.',
      '“The hut has beds. It also has a stove.” What can you do there?|sleep and cook|only sleep|only cook',
      '“Ruru hunt moths. They also hunt mice.” What do ruru eat?|moths and mice|only moths|only mice',
    ] },
    { id: 'example', ask: '', tip: 'For example gives you one of the things it is talking about.', lines: [
      '“Some birds can’t fly. For example, the kiwi can’t.” What is the kiwi an example of?|a bird that can’t fly|a fast bird|a pet',
      '“Many foods grow on trees. For example, apples do.” Which one also fits?|plums|carrots|bread',
      '“Dad has odd hobbies. For example, he collects spoons.” What is an odd hobby here?|collecting spoons|eating soup|reading',
      '“Some jobs need tools. For example, a builder needs a hammer.” Who needs a tool?|a builder|a singer',
      '“Sea animals can be huge. For example, look at whales.” What are whales here?|a huge sea animal|a small fish|a boat',
    ] },
    { id: 'cause', ask: '', tip: 'One sentence tells you why the other happened.', lines: [
      '“The power went out. We lit candles.” Why did we light candles?|It was dark.|It was cold.|It was a party.',
      '“Tia missed breakfast. By ten, her tummy rumbled.” Why did it rumble?|She was hungry.|She was ill.|She was cross.',
      '“The gate was left open. The goats ate the roses.” How did the goats get in?|through the gate|over the roof|in a truck',
      '“It had not rained for weeks. The grass was brown.” Why was the grass brown?|It was too dry.|It was painted.|It was muddy.',
      '“Hemi trained all year. He made the team.” What helped Hemi?|training|luck|his shoes',
    ] },
    { id: 'long-sentence', ask: '', tip: 'Find the main part, then look at the extra parts.', lines: [
      '“The boy who lost his bag was crying by the gate.” Who was crying?|the boy|the bag|the gate',
      '“The cake that Nana made for Dad was gone.” Who made the cake?|Nana|Dad',
      '“As the sun set, the fishers pulled in their nets and rowed home.” When did they row home?|at sunset|at noon|at dawn',
      '“The kitten, wet and shaking, crept under the old shed.” What was wet?|the kitten|the shed|the grass',
      '“Before the teacher could speak, Ria had tipped over the paint.” Who tipped the paint?|Ria|the teacher',
    ] },
    { id: 'build-up', ask: '', tip: 'Join what you know from each sentence.', lines: [
      '“It has a shell. It moves slowly. It leaves a shiny trail.” What is it?|a snail|a crab|a turtle',
      '“It has two wheels. You pedal it. You wear a helmet.” What is it?|a bike|a car|a scooter',
      '“It falls from clouds. It is white. It is cold.” What is it?|snow|rain|smoke',
      '“It has pages. It has a cover. You can borrow it.” What is it?|a book|a door|a bed',
      '“It hunts at night. It has wings. It says ‘more-pork’.” What is it?|a ruru|a possum|a kererū',
    ] },
    { id: 'pick-link', ask: 'Which word fits best?', tip: 'How does the second sentence fit with the first?', lines: [
      'We were tired. __, we kept walking.|However|For example',
      'Some fruits are sour. __, lemons are.|For example|However',
      'Peel the kūmara. __, chop it up.|Then|However',
      'Ali can juggle. He can __ ride a unicycle.|also|however',
      'The shop was shut. __, we went home.|So|For example',
    ] },
  ],
};
