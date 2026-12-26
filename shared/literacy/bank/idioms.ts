import type { BankSkill, BankType } from './bank';

const MEANS = { ask: '', tip: 'It is a saying, so the words do not mean exactly what they say.' } satisfies Partial<BankType>;
const Q = 'Which one uses alliteration?';
const P = 'Which one paints the best picture?';

export const IDIOMS: BankSkill = {
  id: 'idioms',
  help: { title: 'Words can do more than say the plain thing', steps: ['An idiom is a saying. Picture when someone says it. What do they mean right then?', 'Alliteration repeats the first sound.', 'A word picture helps you see and hear it.'], also: { title: 'What the names mean', steps: ['An idiom is a saying that means something other than its words.', 'Alliteration is words close together that start with the same sound.', 'A word picture uses lively words so you can see, hear or feel it.'] } },
  types: [
    { id: 'food', ...MEANS, lines: [
      '“The test was a piece of cake.” What does this mean?|It was easy.|It was tasty.|It was long.',
      '“Maths is my cup of tea.” What does this mean?|I enjoy it.|I drink in it.|I find it hot.',
      '“Dad is in a pickle.” What does this mean?|He has a problem.|He is eating lunch.|He smells sour.',
      '“She spilled the beans.” What does this mean?|She told a secret.|She made a mess.|She cooked tea.',
      '“He is a smart cookie.” What does this mean?|He is clever.|He is sweet to eat.|He is crumbly.',
    ], whys: [
      'Eating cake is easy and nice, so the saying means a job was easy.',
      'Your cup of tea is something that suits you and that you like.',
      'Being “in a pickle” is being stuck with a problem.',
      'Spilled beans cannot go back, just like a secret that gets out.',
      'A “smart cookie” is a saying for a clever person.',
    ], clues: [
      'Mia said the job was a piece of cake and finished in a minute.',
      'Rugby is not my cup of tea, so I never play it.',
      'I was in a pickle when I lost my only key.',
      'Ben spilled the beans, so now everyone knows about the party.',
      'What a smart cookie, solving that puzzle so fast!',
    ] },
    { id: 'body', ...MEANS, lines: [
      '“Can you give me a hand?” What does this mean?|Can you help me?|Can you wave to me?|Can you clap for me?',
      '“I am all ears.” What does this mean?|I am listening.|My ears are big.|My ears are sore.',
      '“Mum is pulling my leg.” What does this mean?|She is joking with me.|She is dragging me.|She is helping me stretch.',
      '“Keep an eye on the pot.” What does this mean?|Watch it.|Put a lid on it.|Stir it.',
      '“I have butterflies in my tummy.” What does this mean?|I feel nervous.|I ate some insects.|I feel hungry.',
    ], whys: [
      'Hands do jobs, so giving a hand means helping.',
      'Ears are for hearing, so being “all ears” means listening closely.',
      'Pulling your leg is a saying for tricking you for fun.',
      'Your eye does the watching, so keep watching the pot.',
      'A fluttery tummy is how being nervous can feel.',
    ], clues: [
      'Dad gave me a hand, and the job was soon done.',
      'Tell me your news, because I am all ears.',
      'A tiger in your bag? You must be pulling my leg!',
      'Please keep an eye on my bag while I swim.',
      'I had butterflies in my tummy before my speech.',
    ] },
    { id: 'weather-animal', ...MEANS, lines: [
      '“It’s raining cats and dogs.” What does this mean?|It is raining hard.|Pets are falling down.|The pets are wet.',
      '“I feel under the weather.” What does this mean?|I feel a bit sick.|I am standing in rain.|I feel cold outside.',
      '“Hold your horses!” What does this mean?|Wait a moment.|Grab the reins.|Ride faster.',
      '“Let the cat out of the bag.” What does this mean?|Tell a secret.|Free a pet.|Empty your bag.',
      '“Once in a blue moon” means what?|very rarely|every night|when it is cold',
    ], whys: [
      'No pets fall from the sky. The saying is about very heavy rain.',
      'People say this when they feel a little ill.',
      'Holding horses stops them going, so it asks someone to wait.',
      'A cat let out of a bag cannot be hidden, just like a told secret.',
      'A blue moon hardly ever happens, so the saying means not often.',
    ], clues: [
      'It was raining cats and dogs, so we got soaked in seconds.',
      'Ana felt under the weather and stayed in bed.',
      'Hold your horses, because I have not got my shoes on yet!',
      'Rua let the cat out of the bag about the surprise gift.',
      'We live far away, so we visit once in a blue moon.',
    ] },
    { id: 'simile', ask: 'What does this tell you?', tip: 'Think about the thing it is compared with. What is that thing known for?', lines: [
      '“Rua is as busy as a bee.”|Rua has lots to do.|Rua can fly.|Rua likes honey.',
      '“The baby slept like a log.”|The baby slept deeply.|The baby is made of wood.|The baby slept outside.',
      '“Sione swims like a fish.”|Sione swims very well.|Sione has scales.|Sione smells of the sea.',
      '“The bag was as light as a feather.”|The bag was not heavy.|The bag was full of birds.|The bag was pale.',
      '“Ana was as quiet as a mouse.”|Ana made little noise.|Ana was very small.|Ana liked cheese.',
    ], whys: [
      'Bees are always working, so Rua has plenty to do.',
      'A log does not move, so the baby slept very still and deep.',
      'Fish are great swimmers, so Sione swims really well.',
      'A feather weighs almost nothing, so the bag was not heavy.',
      'A mouse makes very little noise, so Ana was quiet.',
    ], clues: [
      'Mum was as busy as a bee, rushing from job to job.',
      'I slept like a log and did not hear the storm.',
      'She swims like a fish and can cross the pool with ease.',
      'The box was as light as a feather, so I lifted it with one hand.',
      'He crept in as quiet as a mouse, and nobody woke.',
    ] },
    { id: 'alliteration', ask: '', tip: 'Say each choice aloud. Listen for words that start with the same sound.', lines: [
      `${Q}|seven silly seals|a big grey whale|the dog ran home`,
      `${Q}|big blue bubbles|a small red kite|the old red gate`,
      `${Q}|ten tiny turtles|four young lambs|a warm summer day`,
      `${Q}|Mia makes muffins|Tama rides a bike|Ana feeds the hens`,
      `${Q}|wet wiggly worms|a long brown eel|some happy ducks`,
    ], whys: [
      '“seven silly seals” all start with an s sound.',
      '“big blue bubbles” all start with a b sound.',
      '“ten tiny turtles” all start with a t sound.',
      '“Mia makes muffins” all start with an m sound.',
      '“wet wiggly worms” all start with a w sound.',
    ] },
    { id: 'alliteration-add', ask: 'Which word adds alliteration?', tip: 'Listen to the sound that starts the other words. Match it.', lines: [
      'The __ parrot pecked a pear.|pretty|green|young',
      'Five __ frogs flopped.|funny|little|green',
      'A __ lizard licked a lemon.|lazy|brown|small',
      'The __ cat climbed the curtain.|curious|black|young',
      'Six __ snails slid slowly.|sleepy|tiny|brown',
    ], whys: [
      '“pretty” starts with the same sound as “parrot”, “pecked” and “pear”.',
      '“funny” starts with the same sound as “Five”, “frogs” and “flopped”.',
      '“lazy” starts with the same sound as “lizard”, “licked” and “lemon”.',
      '“curious” starts with the same sound as “cat”, “climbed” and “curtain”.',
      '“sleepy” starts with the same sound as “Six”, “snails”, “slid” and “slowly”.',
    ] },
    { id: 'picture', ask: '', tip: 'Which one lets you see, hear or feel what is happening?', lines: [
      `${P}|White foam fizzed on sand.|The beach was nice.|We went to the beach.`,
      `${P}|Gold leaves danced and spun.|The leaves fell down.|There were some leaves.`,
      `${P}|The fire crackled and spat.|The fire was good.|We had a fire.`,
      `${P}|Big drops drummed the roof.|It rained for a while.|The weather was wet.`,
      `${P}|A tūī gargled in the flax.|A bird made a noise.|There was a bird there.`,
    ], whys: [
      '“White foam fizzed” lets you see and hear the sea on the sand.',
      '“Gold”, “danced” and “spun” show the colour and the movement.',
      '“crackled and spat” lets you hear the fire.',
      '“drummed” lets you hear how hard the drops hit the roof.',
      '“gargled” lets you hear the tūī, and “in the flax” shows where.',
    ] },
    { id: 'which-idiom', ask: 'Which one is an idiom?', tip: 'Find the one that does not mean exactly what its words say.', lines: [
      'Think about the meaning.|Break a leg in the show!|Sing loudly in the show!|Have fun in the show!',
      'Think about the meaning.|It cost an arm and a leg.|It cost a lot of money.|It is a very new bike.',
      'Think about the meaning.|We are all in the same boat.|We all rowed in a boat.|We all have the same job.',
      'Think about the meaning.|Time to hit the sack.|Time to go to bed.|Time to fill the sack.',
      'Think about the meaning.|He hit the nail on the head.|He hit the drum very hard.|He got that exactly right.',
    ], whys: [
      'Nobody wants a broken leg. It is a saying that means good luck.',
      'You do not pay with arms and legs. It means a very high price.',
      'There may be no boat at all. It means we share the same problem.',
      'Nobody hits a sack. It is a saying for going to bed.',
      'No nail is needed. It means he was exactly right.',
    ] },
  ],
};
