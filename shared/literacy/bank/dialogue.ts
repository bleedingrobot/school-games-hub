import type { BankSkill } from './bank';

/** NZC English 2026 p. 70: What speech does in a story */
export const DIALOGUE: BankSkill = {
  id: 'dialogue',
  help: { title: 'What can speech tell us?', steps: ['It can show how someone feels.', 'It can show how people get along.', 'It can make something happen next.'] },
  types: [
    { id: 'feeling', ask: 'What does the speech show?', tip: 'Listen to the words and how they are said. What mood is that?', lines: [
      '“I never broke it!” sobbed Ana.|She is upset.|She is sleepy.|She is bored.',
      '“We won! We actually won!” yelled Tama.|He is thrilled.|He is worried.|He is tired.',
      '“What was that noise?” whispered Priya.|She is scared.|She is proud.|She is full.',
      '“Not peas again,” groaned Leo.|He is fed up.|He is excited.|He is afraid.',
      '“Look what I made all by myself!” beamed Mei.|She feels proud.|She feels lonely.|She feels sleepy.',
    ], whys: [
      '“sobbed” means she was crying, and she is saying she did not do it.',
      '“We actually won!” and “yelled” show great excitement.',
      'She asks about a strange noise, and she only whispers, as if she is afraid.',
      '“Not peas again” and “groaned” show he has had enough of them.',
      '“all by myself” and “beamed” show she is pleased with what she did.',
    ] },
    { id: 'story-job', ask: 'What does the speech do?', tip: 'Think what comes after these words. Is something starting, going wrong, getting fixed, or finishing?', lines: [
      '“Pack your bags. We leave tonight!” said Koro.|moves the story on|names the place|ends the story',
      '“Uh oh, the boat has come untied,” said Ben.|starts a problem|solves a problem|ends the story',
      '“I’ve found the key! It was in my boot,” said Hana.|solves a problem|starts a problem|starts the story',
      '“And that is why we still laugh about it,” said Dad.|wraps up the story|starts a problem|starts a journey',
      '“This map shows a cave. Let’s go and look!” said Mia.|starts an adventure|ends the story|solves a problem',
    ], whys: [
      'Leaving tonight gets the next thing happening in the story.',
      '“Uh oh” and the loose boat show that trouble has just begun.',
      'The lost key has been found, so that trouble is now fixed.',
      '“that is why we still laugh about it” looks back on things that are all over.',
      'A cave map and “Let’s go and look” begin something exciting.',
    ] },
    { id: 'who-to', ask: 'Who is the speaker talking to?', tip: 'Find clue words: a name, something asked for, or something to do. Who would that fit?', lines: [
      '“Night night, my moko,” said Nana.|a grandchild|a bus driver|a dentist',
      '“Please may I borrow that book?” asked Sione.|a librarian|a puppy|a baby',
      '“Sit, Patch! Good boy!” said Aroha.|a pet dog|a teacher|a grandad',
      '“Settle down, class,” said Mr Hohaia.|his pupils|his doctor|his neighbour',
      '“Two tickets to town, please,” said Mum.|the bus driver|her own child|a kitten',
    ], whys: [
      'A “moko” is a grandchild, and Nana is saying good night.',
      'Sione asks to borrow a book, and a librarian lends books.',
      '“Sit” and “Good boy” are what people say when training a dog.',
      'A “class” is a group of pupils.',
      'Mum is asking for “tickets to town”, which a bus driver sells.',
    ] },
    { id: 'show-feeling', ask: '', tip: 'Picture someone who feels that way. Which words would they need to say, and why?', lines: [
      'Which speech shows Leo is scared?|“Please leave the light on!”|“Please pass me the salt.”|“The light is on the wall.”',
      'Which speech shows Ana is sorry?|“I should have asked first.”|“You should have asked me.”|“Did you ask me something?”',
      'Which speech shows Tama is curious?|“I wonder what is inside.”|“I have seen it all before.”|“Put it away now.”',
      'Which speech shows Mei is grateful?|“You saved my day. Thank you!”|“You took my seat. Move!”|“Is that your seat?”',
      'Which speech shows Wiremu is cross?|“Who scribbled on my drawing?”|“I love your drawing!”|“Shall we draw a whale?”',
    ], whys: [
      'Wanting the light left on shows Leo is afraid of the dark.',
      '“I should have” shows Ana knows the mistake was hers.',
      '“I wonder” shows Tama wants to find something out.',
      '“Thank you” and “saved my day” show how glad Mei is for the help.',
      'Someone has scribbled on the drawing, and the question sounds angry.',
    ], clues: [
      'A scared child might hide under the blankets.',
      'When you are sorry, you wish you had done things another way.',
      'A curious cat pokes its nose into every box to find out what is there.',
      'You feel grateful when someone helps you and you are glad.',
      'A cross person is angry because something has gone wrong for them.',
    ] },
    { id: 'friends', ask: '', tip: 'Read what the question says about the two people. Which words show just that?', lines: [
      'Which one shows two people are good friends?|“Here, have half of mine.”|“Who are you again?”|“Stay away from my desk.”',
      'Which one shows a mum cares about her son?|“Take a coat. It’s chilly.”|“The coat is on sale.”|“That is not my coat.”',
      'Which one shows two sisters are not getting along?|“Get out of my room!”|“Come and sit by me.”|“I saved you a spot.”',
      'Which one shows two people have only just met?|“Hi, I’m Priya. Who are you?”|“Same as usual, best mate?”|“Nana, you know I love you!”',
      'Which one shows that Ben trusts his coach?|“If you say I can, I’ll try.”|“I don’t believe a word.”|“Why should I listen to you?”',
    ], whys: [
      'Sharing half of something is what a good friend does.',
      'Telling him to take a coat shows she wants him to stay warm.',
      '“Get out” is an angry way to send a sister away.',
      'Asking “Who are you?” shows they do not know each other yet.',
      '“If you say I can” shows Ben believes what the coach tells him.',
    ] },
    { id: 'happened', ask: 'What has just happened?', tip: 'Find the clue words. What could have just happened to make someone say that?', lines: [
      '“Oh no, my kite is stuck up there!” said Mia.|It got caught in a tree.|It flew very well.|It was put away.',
      '“Quick, grab a towel! It’s going everywhere!” said Dad.|Something has spilt.|Something was wrapped.|Dinner has finished.',
      '“Aww, he’s so tiny and fluffy!” said Hana.|She has seen a baby animal.|She has lost a sock.|She has read a sign.',
      '“Three, two, one... surprise!” shouted the class.|A party has started.|A test has begun.|School has closed.',
      '“You found him! Where was he hiding?” asked Leo.|A lost pet turned up.|A game was cancelled.|A meal was cooked.',
    ], whys: [
      'A kite “stuck up there” is caught somewhere high, like a tree.',
      '“grab a towel” and “going everywhere” point to something wet spreading.',
      '“tiny and fluffy” with “he’s” sounds like a baby animal.',
      'Counting down and shouting “surprise” is how a surprise party starts.',
      '“found him” and “hiding” show that someone missing, like a pet, is back.',
    ] },
    { id: 'said-word', ask: 'Which word fits?', tip: 'Read the words being said. Would that voice be loud, soft, happy, cross or tired?', lines: [
      '“Hooray, it’s the holidays!” __ Ben.|cheered|moaned|sighed',
      '“Shh, the baby is asleep,” __ Mum.|whispered|bellowed|cheered',
      '“Help! Over here!” __ the tramper.|shouted|mumbled|yawned',
      '“I’m so sleepy,” __ Sione.|yawned|cheered|barked',
      '“Do I have to do the dishes?” __ Aroha.|grumbled|cheered|boasted',
    ], whys: [
      '“Hooray” is a happy shout, so the voice is glad and loud.',
      '“Shh” and a sleeping baby call for a very soft voice.',
      'Someone calling for help needs a loud voice to be heard.',
      'Sione says they are sleepy, and sleepy people often yawn as they speak.',
      'Asking if they have to do a job sounds like complaining.',
    ] },
    { id: 'next-line', ask: 'Which speech moves the story on?', tip: 'Look for the words that would make something new happen.', lines: [
      'The friends are standing by a locked shed.|“Let’s look for the key.”|“The shed is brown.”|“I like sheds.”',
      'The class is waiting for the ferry.|“It isn’t coming. Now what?”|“Ferries float.”|“We are waiting.”',
      'Tama sees an egg in the nest.|“Look, it’s cracking open!”|“That is an egg.”|“Eggs are oval.”',
      'The girls are reading in the tent.|“What’s outside? Come on!”|“This tent is green.”|“I am still reading.”',
      'Koro and Mei are fishing on the wharf.|“A big one! Grab the net!”|“The sea is wet.”|“We are sitting down.”',
    ], whys: [
      'Looking for a key gives the friends something new to do.',
      'The ferry has not come, so this sets up a new problem to deal with.',
      'A cracking egg means something is about to happen.',
      '“Come on!” gets the girls out of the tent to find out something new.',
      'A big fish on the line starts a burst of action.',
    ] },
  ],
};
