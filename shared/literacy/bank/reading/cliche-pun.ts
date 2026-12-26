import type { BankSkill } from '../bank';

/** RS.Y7.CMP.TXT.K6: Clichés, puns and allusions */
export const CLICHE_PUN: BankSkill = {
  id: 'cliche-pun',
  help: { title: 'Spot the trick', steps: ['A pun plays on two meanings or two alike sounds.', 'An allusion points to a known story or saying.', 'A cliché is a phrase that is worn out.'] },
  types: [
    { id: 'name-it', ask: '', tip: 'Ask what the writer is playing with: sounds, meanings or old phrases.', lines: [
      '“The baker kneads the money.” What is this?|a pun|a fact|a simile',
      '“It was the best of days. It was the worst of days.” What is this?|contrast|a pun|a simile',
      '“At the end of the day, it is what it is.” What is this?|cliché|a pun|listing',
      '“I’ve told you a billion times!” What is this?|hyperbole|an allusion|listing',
      '“We packed tents, torches, togs and toast.” What is this?|listing|a pun|a cliché',
    ] },
    { id: 'which-one', ask: '', tip: 'Test each one against what you were asked for.', lines: [
      'Which sentence uses a cliché?|She was as busy as a bee.|She sorted 40 library books.|Is she ever going to stop?',
      'Which one is a rhetorical question?|Who doesn’t love a holiday?|What time does the bus come?|Please shut the window.',
      'Which one uses repetition for effect?|No rain, no mud, no problem.|The mud made a mess.|It may rain on Friday.',
      'Which one is a pun?|The bald man hated hairy days.|The man had no hair at all.|The man was as bald as an egg.',
      'Which one has an allusion?|He’s a Scrooge with his chips.|He will not share his chips.|He eats chips very slowly.',
    ] },
    { id: 'pun-word', ask: 'Which word is playing with two meanings?', tip: 'Find the word you could take two ways.', lines: [
      '“I used to be a banker, but I lost interest.”|interest|banker|used',
      '“The calendar’s days are numbered.”|numbered|calendar|days',
      '“A bicycle can’t stand alone because it is two tired.”|two|bicycle|alone',
      '“I’d tell you a chalk joke, but it’s pointless.”|pointless|chalk|joke',
      '“The maths book was sad. It had too many problems.”|problems|book|sad',
    ] },
    { id: 'allusion-means', ask: 'What does the writer mean?', tip: 'Think back to the old story it points to.', lines: [
      '“Maths is my Achilles’ heel.”|my weak spot|my best subject|a sore foot',
      '“Tama has the Midas touch.”|wins at all he tries|has very cold hands|breaks what he holds',
      '“That email opened a Pandora’s box.”|started many troubles|held a nice present|was never read',
      '“Our new puppy is a little Houdini.”|is great at escaping|is very sleepy|is fond of water',
      '“Mum says I’m crying wolf again.”|raising a false alarm|howling at night|being truly brave',
    ] },
    { id: 'which-story', ask: 'Which story does it point to?', tip: 'Look for the detail that belongs to one tale.', lines: [
      '“This chair is too big, that one is too small.”|Goldilocks|Cinderella|Pinocchio',
      '“I must be home before my coach turns into a pumpkin.”|Cinderella|Rapunzel|Peter Pan',
      '“Careful, your nose is growing!”|Pinocchio|Aladdin|Goldilocks',
      '“I’ll go slow and steady while you nap,” said Mei.|The Hare and the Tortoise|The Ugly Duckling|The Three Little Pigs',
      '“Let down your hair, we’re locked out!”|Rapunzel|Snow White|Cinderella',
    ] },
    { id: 'fresher', ask: 'Which is a fresher way to say it?', tip: 'A fresh phrase is one you have not heard a hundred times.', lines: [
      'as cold as ice|cold as a penguin’s doorknob|absolutely freezing cold|as cold as a block of ice',
      'as quiet as a mouse|quiet as a sock in a drawer|very, very, very quiet|so quiet you hear a pin drop',
      'as fast as lightning|fast as gossip at lunchtime|as fast as a speeding bullet|super duper fast',
      'raining cats and dogs|rain like drumming fingers|raining very, very hard|really pouring with rain',
      'as light as a feather|light as a paper boat’s shadow|not the least bit heavy at all|as light as air',
    ] },
    { id: 'effect', ask: 'Why does the writer do this?', tip: 'Think what it does to the reader.', lines: [
      '“Who wouldn’t want cleaner beaches?”|to get you to agree|to find out who|to show doubt',
      '“We will plant, and plant, and plant again.”|to stress they won’t give up|to name three plants|to show they are unsure',
      '“My bag weighs a tonne.”|to stress how heavy it feels|to give an exact weight|to show it is empty',
      '“Outside, a storm. Inside, cocoa and quiet.”|to make each side stand out|to play on two meanings|to point to an old tale',
      '“Socks, spoons, maps, a shoe: the drawer had it all.”|to show how full it was|to show it was tidy|to ask the reader a question',
    ] },
    { id: 'finish-cliche', ask: 'Which word completes the old saying?', tip: 'You have probably heard this one many times.', lines: [
      '“Every cloud has a silver __.”|lining|spoon|coin',
      '“Don’t judge a book by its __.”|cover|title|pages',
      '“It was a piece of __.”|cake|bread|fruit',
      '“Let’s not beat around the __.”|bush|tree|hedge',
      '“The ball is in your __.”|court|hand|pocket',
    ] },
  ],
};
