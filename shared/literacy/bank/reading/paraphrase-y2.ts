import type { BankSkill } from '../bank';

/** RS.Y2.CMP.SEN.K3: Say it another way */
export const PARAPHRASE_Y2: BankSkill = {
  id: 'paraphrase-y2',
  help: { title: 'Say it in your own words', steps: ['Break the sentence into parts.', 'Think what each part means, then say it your way.'] },
  types: [
    { id: 'same-meaning', ask: '', tip: 'Check who did what, and when.', lines: [
      '“When the sun set, the birds went quiet.” Which one says the same?|The birds hushed at sunset.|The sun woke the birds.|The birds sang at sunset.',
      '“Mum left early because she had to work.” Which one says the same?|Work made Mum leave early.|Mum had no work.|Mum was late for work.',
      '“Ben could not sleep, so he read.” Which one says the same?|Ben was awake, so he read.|Ben fell asleep reading.|Ben slept and did not read.',
      '“Before lunch, Ana fed the hens.” Which one says the same?|Ana fed the hens, then ate.|Ana ate, then fed the hens.|The hens ate Ana’s lunch.',
      '“Although it was cold, Leo swam.” Which one says the same?|Leo swam even in the cold.|Leo was too cold to swim.|Leo swam as it was hot.',
    ], whys: [
      '“Hushed” means went quiet, at “sunset”, when the sun set.',
      'Having to work is why Mum went early.',
      'Not being able to sleep means Ben was awake.',
      'The hens were fed first, then came lunch.',
      'The cold did not stop Leo. He swam even so.',
    ] },
    { id: 'happened-first', ask: 'Which happened first?', tip: 'The “after” part happens first. The “before” part happens later. Or ask what made the other happen.', lines: [
      'We stayed in because it rained.|It rained.|We stayed in.',
      'After she washed, Mia had tea.|Mia washed.|Mia had tea.',
      'Before Tama ran, he tied his shoes.|He tied his shoes.|Tama ran.',
      'The baby woke when the dog barked.|The dog barked.|The baby woke.',
      'Hana got a prize after she won the race.|Hana won the race.|Hana got a prize.',
    ], whys: [
      'The rain came first. It made them stay in.',
      '“After she washed” means washing was done first.',
      '“Before Tama ran” means the shoes were tied first.',
      'The bark came first and woke the baby.',
      'The prize came “after” winning the race.',
    ] },
    { id: 'why-part', ask: '', tip: 'Look after “because”, “since” or “as”. With “so”, look before.', lines: [
      '“Sam put on a hat since it was sunny.” Why did Sam do that?|It was sunny.|It was raining.|He lost his hair.',
      '“Mei sat down because her legs were sore.” Why did Mei sit?|Her legs hurt.|She was hungry.|Her chair was new.',
      '“The grass is long, so Dad will mow it.” Why will Dad mow?|The grass has grown.|The mower is new.|The grass is wet.',
      '“Aroha ran, as the bell had rung.” Why did Aroha run?|The bell went.|She lost a bell.|She was playing tag.',
      '“Since the shop was shut, we went home.” Why did we go home?|The shop was closed.|The shop was full.|We had got our food.',
    ], whys: [
      'The words after “since” tell why.',
      'The words after “because” say her legs were sore.',
      'The words before “so” tell why.',
      'The words after “as” say the bell had rung.',
      'The words after “Since” say the shop was shut.',
    ] },
    { id: 'who-was-it', ask: '', tip: 'Take out the middle part and read what is left.', lines: [
      '“The dog that chased the ball was wet.” What was wet?|the dog|the ball|the grass',
      '“The girl who has a red bag sings well.” Who sings well?|the girl|the bag|the teacher',
      '“The cat next to the box is asleep.” What is asleep?|the cat|the box|the mat',
      '“The man with the big dog wore a cap.” Who wore a cap?|the man|the dog|the boy',
      '“The cake that Nan made for Leo was yum.” What was yum?|the cake|Nan|Leo',
    ], whys: [
      'Without the middle, it says “The dog was wet.”',
      'Without the middle, it says “The girl sings well.”',
      'Without the middle, it says “The cat is asleep.”',
      'Without the middle, it says “The man wore a cap.”',
      'Without the middle, it says “The cake was yum.”',
    ] },
    { id: 'own-word', ask: '', tip: 'Picture it with each word. Which keeps the same picture?', lines: [
      '“The huge dog barked.” Which word could you use for huge?|big|tiny|old',
      '“Priya was glad to help.” Which word could you use for glad?|happy|cross|slow',
      '“The boys began to dig.” Which word could you use for began?|started|stopped|liked',
      '“Wiremu shut the gate.” Which word could you use for shut?|closed|opened|painted',
      '“The path was narrow.” Which word could you use for narrow?|thin|wide|dirty',
    ], whys: [
      '“Huge” means very large.',
      '“Glad” means pleased and full of joy.',
      '“Began” means made a start, so they started to dig.',
      'To shut a gate is to close it.',
      '“Narrow” means not far from side to side.',
    ], clues: [
      'An elephant is huge next to a mouse.',
      'I was glad and smiled when my friend came.',
      'The race began when the whistle blew.',
      'Shut the door so the cold can’t get in.',
      'The narrow bridge only fits one person.',
    ] },
    { id: 'join-parts', ask: 'Which one says both parts?', tip: 'What came first? Did it cause the other? Keep both.', lines: [
      'It was cold. Ben put on a coat.|Ben got a coat as it was cold.|Ben was cold with no coat.|The coat made Ben cold.',
      'Mia was tired. She went to bed.|Being tired, Mia went to bed.|Mia slept, so she got tired.|Mia was too tired for bed.',
      'Leo found a shell. He gave it to Mum.|Mum got the shell Leo found.|Leo got a shell from Mum.|Mum found a shell for Leo.',
      'The wind blew. The washing fell.|The wind blew the washing off.|The washing made it windy.|The wind dried the washing.',
      'Ana fed the fish. Then she left.|Ana left after feeding them.|Ana left before feeding them.|The fish fed Ana and left.',
    ], whys: [
      'The cold is why Ben put the coat on.',
      'Mia was tired first, so she went to bed.',
      'Leo found it, then Mum was given it.',
      'The wind came first and made the washing fall.',
      'Ana fed the fish first, then she left.',
    ] },
    { id: 'not-the-same', ask: 'Which one does NOT say the same?', tip: 'Two say the same thing. Find the odd one.', lines: [
      'Tama ran fast.|Tama walked slowly.|Tama sprinted.|Tama ran quickly.',
      'The soup is very hot.|The soup is cool.|The soup is boiling.|The soup could burn you.',
      'Mum was pleased with me.|Mum was cross with me.|I made Mum happy.|Mum liked what I did.',
      'The room was silent.|The room was noisy.|There was no sound.|It was quiet in there.',
      'Hana lost her hat.|Hana got a new hat.|Hana could not find her hat.|Hana’s hat went missing.',
    ], whys: [
      'Walking slowly is the opposite of running fast.',
      '“Cool” is the opposite of very hot.',
      '“Cross” means angry, not pleased.',
      'A silent room has no noise at all.',
      'Getting a new hat is different from losing one.',
    ] },
    { id: 'finish-retell', ask: 'Which word finishes the retelling?', tip: 'Try each word. Which keeps the first meaning?', lines: [
      'Before bed, Mei read. So Mei read, and __ she went to bed.|then|never|first',
      'Sione ate since he was hungry. Sione was hungry, __ he ate.|so|but|or',
      'Ben tried, but the lid stuck. Ben could __ open the lid.|not|soon|also',
      'Ana hums while she draws. Ana hums and draws at the __ time.|same|next|last',
      'Only Leo stayed. Everyone __ Leo went away.|but|and|with',
    ], whys: [
      '“Before bed” means Mei read, and after that, bed.',
      'Being hungry is why he ate, so we use “so”.',
      '“The lid stuck” means Ben did not open it.',
      '“While” means both happen at the same time.',
      '“Only Leo stayed” means all but Leo left.',
    ] },
  ],
};
