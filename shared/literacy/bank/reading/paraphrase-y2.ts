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
    ] },
    { id: 'happened-first', ask: 'Which happened first?', tip: 'Words like because, after and before can help.', lines: [
      'We stayed in because it rained.|It rained.|We stayed in.',
      'After she washed, Mia had tea.|Mia washed.|Mia had tea.',
      'Before Tama ran, he tied his shoes.|He tied his shoes.|Tama ran.',
      'The baby woke when the dog barked.|The dog barked.|The baby woke.',
      'Hana got a prize after she won the race.|Hana won the race.|Hana got a prize.',
    ] },
    { id: 'why-part', ask: '', tip: 'Find the part that tells why.', lines: [
      '“Sam put on a hat since it was sunny.” Why did Sam do that?|It was sunny.|It was raining.|He lost his hair.',
      '“Mei sat down because her legs were sore.” Why did Mei sit?|Her legs hurt.|She was hungry.|Her chair was new.',
      '“The grass is long, so Dad will mow it.” Why will Dad mow?|The grass has grown.|The mower is new.|The grass is wet.',
      '“Aroha ran, as the bell had rung.” Why did Aroha run?|The bell went.|She lost a bell.|She was playing tag.',
      '“Since the shop was shut, we went home.” Why did we go home?|The shop was closed.|The shop was full.|We had got our food.',
    ] },
    { id: 'who-was-it', ask: '', tip: 'Take out the middle part and read what is left.', lines: [
      '“The dog that chased the ball was wet.” What was wet?|the dog|the ball|the grass',
      '“The girl who has a red bag sings well.” Who sings well?|the girl|the bag|the teacher',
      '“The cat next to the box is asleep.” What is asleep?|the cat|the box|the mat',
      '“The man with the big dog wore a cap.” Who wore a cap?|the man|the dog|the boy',
      '“The cake that Nan made for Leo was yum.” What was yum?|the cake|Nan|Leo',
    ] },
    { id: 'own-word', ask: '', tip: 'Try each word in the sentence. Does it mean the same?', lines: [
      '“The huge dog barked.” Which word could you use for huge?|big|tiny|old',
      '“Priya was glad to help.” Which word could you use for glad?|happy|cross|slow',
      '“The boys began to dig.” Which word could you use for began?|started|stopped|liked',
      '“Wiremu shut the gate.” Which word could you use for shut?|closed|opened|painted',
      '“The path was narrow.” Which word could you use for narrow?|thin|wide|muddy',
    ] },
    { id: 'join-parts', ask: 'Which one says both parts?', tip: 'Think how the first part links to the second.', lines: [
      'It was cold. Ben put on a coat.|Ben got a coat as it was cold.|Ben was cold with no coat.|The coat made Ben cold.',
      'Mia was tired. She went to bed.|Being tired, Mia went to bed.|Mia slept, so she got tired.|Mia was too tired for bed.',
      'Leo found a shell. He gave it to Mum.|Mum got the shell Leo found.|Leo got a shell from Mum.|Mum found a shell for Leo.',
      'The wind blew. The washing fell.|The wind blew the washing off.|The washing made it windy.|The wind dried the washing.',
      'Ana fed the fish. Then she left.|Ana left after feeding them.|Ana left before feeding them.|The fish fed Ana and left.',
    ] },
    { id: 'not-the-same', ask: 'Which one does NOT say the same?', tip: 'Two say the same thing. Find the odd one.', lines: [
      'Tama ran fast.|Tama walked slowly.|Tama sprinted.|Tama ran quickly.',
      'The soup is very hot.|The soup is cool.|The soup is boiling.|The soup could burn you.',
      'Mum was pleased with me.|Mum was cross with me.|I made Mum happy.|Mum liked what I did.',
      'The room was silent.|The room was noisy.|There was no sound.|It was quiet in there.',
      'Hana lost her hat.|Hana got a new hat.|Hana could not find her hat.|Hana’s hat went missing.',
    ] },
    { id: 'finish-retell', ask: 'Which word finishes the retelling?', tip: 'Read the first sentence again, part by part.', lines: [
      'Before bed, Mei read. So Mei read, and __ she went to bed.|then|never|first',
      'Sione ate since he was hungry. Sione was hungry, __ he ate.|so|but|or',
      'Ben tried, but the lid stuck. Ben could __ open the lid.|not|soon|also',
      'Ana hums while she draws. Ana hums and draws at the __ time.|same|next|last',
      'Only Leo stayed. Everyone __ Leo went away.|but|and|with',
    ] },
  ],
};
