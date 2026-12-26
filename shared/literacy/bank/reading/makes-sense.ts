import type { BankSkill } from '../bank';

/** RS.Y1.CMP.STR.P2: Which word doesn’t make sense? */
export const MAKES_SENSE: BankSkill = {
  id: 'makes-sense',
  help: { title: 'Stop when it sounds wrong', steps: ['Read the sentence again, slowly.', 'Which word doesn’t belong?', 'Think of a word that would fit.'] },
  types: [
    { id: 'animals', ask: 'Which word does not make sense?', tip: 'Can that animal really do that?', lines: [
      'The cat drank a bowl of mat.|mat|cat|bowl',
      'The bird sat in its boot to lay an egg.|boot|bird|egg',
      'The fish can walk in the sea.|walk|fish|sea',
      'The dog wagged its nail.|nail|dog|wagged',
      'The cow ate the glass in the field.|glass|cow|field',
    ] },
    { id: 'home', ask: 'Which word does not make sense?', tip: 'Picture it in your head.', lines: [
      'I put my shoes on my hands and ran.|hands|shoes|ran',
      'Mum cooked tea in the pin.|pin|Mum|tea',
      'I brush my teeth with a book.|book|brush|teeth',
      'I sleep in my bad at night.|bad|sleep|night',
      'We sat at the cable to eat lunch.|cable|sat|lunch',
    ] },
    { id: 'outside', ask: 'Which word does not make sense?', tip: 'Picture it in your head.', lines: [
      'The rain fell from the clowns.|clowns|rain|fell',
      'We dug in the sand with a spoke.|spoke|dug|sand',
      'The sun is hot and yelling.|yelling|sun|hot',
      'I rode my bake to the park.|bake|rode|park',
      'The boot sailed on the lake.|boot|sailed|lake',
    ] },
    { id: 'one-letter', ask: 'Which word would fix it?', tip: 'Change the word that is wrong. What fits?', lines: [
      '“I had a drink of silk.” What should silk be?|milk|sock|sink',
      '“The hen is in the pan with the chicks.” What should pan be?|pen|pin|pot',
      '“I hit the ball with a cat.” What should cat be?|bat|hat|cut',
      '“Nana read me a cook in bed.” What should cook be?|book|look|cake',
      '“The ship is on the see.” What should see be?|sea|she|seed',
    ] },
    { id: 'fits-gap', ask: 'Which word makes sense?', tip: 'Read the whole sentence with each word in it.', lines: [
      'The frog can __ into the pond.|jump|lamp|just',
      'I was hot, so I took off my __.|coat|goat|cot',
      'The __ came down the track.|train|tray|trail',
      'She cut the paper with the __.|scissors|sister|sizzle',
      'We planted a __ in the garden.|seed|sleep|speed',
    ] },
    { id: 'order', ask: '', tip: 'Read it again. What happened that can’t be right?', lines: [
      '“I ate my lunch. Then I was full. My lunch box was full too.” What is odd?|the lunch box was full|I ate|I was full',
      '“It was dark. The sun was high in the sky.” What is odd?|The sun was up in the dark.|It was dark.',
      '“Tom has no dog. Tom’s dog is brown.” What is odd?|He has no dog, but has one.|The dog is brown.',
      '“The baby is one. She drove the car.” What is odd?|A baby drove a car.|The baby is one.',
      '“The ice was hot. It burned my hand.” What is odd?|The ice was hot.|I have a hand.',
    ] },
    { id: 'reread-why', ask: '', tip: 'What helps when a sentence sounds wrong?', lines: [
      '“The dog ran after the bell.” You think bell is wrong. What should you do?|read it again|skip the page|shut the book',
      '“We went to the bench to swim.” Which word sounds wrong?|bench|went|We',
      '“He put jam on his toes and ate it.” Which word sounds wrong?|toes|jam|ate',
      '“The boy wore a soup to the party.” Which word sounds wrong?|soup|boy|party',
      '“The king had a crow on his head.” What should crow be?|crown|crowd|cow',
    ] },
    { id: 'little-words', ask: 'Which small word is wrong?', tip: 'Read each small word with care.', lines: [
      'The cat is up the box, fast asleep inside.|up|is|the',
      'I went on bed at eight.|on|went|at',
      'The ball are red and round.|are|and|The',
      'We are going of the beach.|of|are|the',
      'He fell off the hole and got stuck.|off|and|got',
    ] },
  ],
};
