import type { BankSkill } from './bank';

/** NZC English 2026 p. 44: Ask when you’re not sure */
export const ASK_WHEN_UNSURE: BankSkill = {
  id: 'ask-when-unsure',
  help: { title: 'Not sure? Ask!', steps: ['Stop and think: do I know what they mean?', 'If not, ask a kind question about the part you don’t know.'] },
  types: [
    { id: 'what-to-ask', ask: '', tip: 'Pick the question that helps you find out the missing bit.', lines: [
      '“Put it over there.” You don’t know where. What do you ask?|Where do you mean?|What is your name?|How old are you?',
      '“We need the big one.” What could you ask to be sure?|Which one is it?|Do you like it?|Is it Friday?',
      '“Give this to her.” You don’t know who. What do you ask?|Who do you mean?|Is it lunch time?|Can I go and play?',
      '“Cut some off.” You don’t know how much. What do you ask?|How much should I cut?|Where are my shoes?|Who likes glue?',
      '“We will go soon.” You want to know when. What do you ask?|When will we go?|Is that a dog?|What colour is it?',
    ], whys: [
      'You don’t know the place, so ask where.',
      'You don’t know which big one they mean.',
      'You don’t know the person, so ask who.',
      'You don’t know the amount, so ask how much.',
      'You don’t know the time, so ask when.',
    ] },
    { id: 'do-you-know', ask: '', tip: 'Could you do it right now, with no question?', lines: [
      '“Get the thing.” Do you know what to get?|no|yes',
      '“Get the red cup on the mat.” Do you know what to get?|yes|no',
      '“Sit by Ben on the step.” Do you know where to sit?|yes|no',
      '“Take it to that place.” Do you know where to take it?|no|yes',
      '“Give him one of those.” Do you know what to give?|no|yes',
    ], whys: [
      '“The thing” could be anything at all.',
      'It tells you the cup, colour and place.',
      'It tells you who to sit by and where.',
      '“That place” does not say which place.',
      '“One of those” does not say what.',
    ] },
    { id: 'clear-one', ask: '', quiet: true, tip: 'Watch for “it”, “that” or “there”. Do you know what they mean?', lines: [
      'Which one is clear?|“Put the book on the shelf.”|“Put it there.”|“Do that one.”',
      'Which one is clear?|“Hang your coat on the hook.”|“Hang it up there.”|“You know where it goes.”',
      'Which one is clear?|“Feed the cat its fish.”|“Give it some.”|“Do the thing for her.”',
      'Which one might you need to ask about?|“Bring me that.”|“Bring me a fork.”|“Shut the back door.”',
      'Which one might you need to ask about?|“Go over there.”|“Sit on the mat.”|“Wash your hands.”',
    ], whys: [
      'It names the book and the shelf.',
      'It names your coat and the hook.',
      'It names the cat and the fish.',
      '“That” does not tell you which thing.',
      '“Over there” does not say which spot.',
    ] },
    { id: 'not-known', ask: 'What don’t you know?', tip: 'Look for the word that could mean lots of things.', lines: [
      '“Bring it to me.”|what to bring|who to bring it to|who is talking',
      '“Take the ball to them.”|who gets the ball|what to take|if it is a ball',
      '“Put your shoes somewhere safe.”|where to put them|what to put away|whose shoes to move',
      '“Draw one of the animals.”|which animal to draw|whether to draw|if animals are real',
      '“We will do it later.”|what we will do|who is speaking|if it is now',
    ], whys: [
      '“It” does not tell you which thing.',
      '“Them” does not tell you which people.',
      '“Somewhere safe” does not name a place.',
      '“One of the animals” could be any animal.',
      '“It” does not say what you will do.',
    ] },
    { id: 'new-word', ask: '', tip: 'Ask about the very word you don’t know.', lines: [
      '“Glue the flap.” What is a flap? What do you ask?|What does flap mean?|Where is the glue?|Can I have a turn?',
      '“Stand in a ring.” What is a ring here? What do you ask?|What do you mean by ring?|Who has my hat?|Is it home time?',
      '“Fold it in half.” What is half? What do you ask?|Can you show me half?|Is this your pen?|Where is the bin?',
      '“Trace the shape.” What is trace? What do you ask?|What does trace mean?|Do you have a cat?|Is it a big shape?',
      '“Put it in order.” You are lost. What do you ask?|Can you explain order?|Can I go to lunch?|Who is at the door?',
    ], whys: [
      'The word you don’t know is flap.',
      'You know a ring, but not this meaning.',
      'Seeing it done shows you what half is.',
      'The new word is trace, so ask about it.',
      '“Order” is the part you don’t get, so ask about it.',
    ] },
    { id: 'say-again', ask: '', quiet: true, tip: 'If you did not hear it or get it, ask to hear or see it once more.', lines: [
      'A truck was loud and you missed it. What do you say?|“Can you say that again?”|“Yes, I got all of it.”|“I like big trucks.”',
      'Miss talked too fast. What do you say?|“Can you say it slowly?”|“I have new socks.”|“I am done now.”',
      'You don’t get the game. What do you say?|“Can you show me how?”|“This is my best hat.”|“I had eggs today.”',
      'Dad said a page, but you forgot it. What do you say?|“Which page was it?”|“I like my book.”|“Is it bed time?”',
      'Mei mumbled her name. What do you say?|“Sorry, what was that?”|“Bye, see you.”|“My name is long.”',
    ], whys: [
      'You missed it, so ask to hear it again.',
      'Slower words are easier to catch.',
      'Seeing it done helps you get the game.',
      'You forgot the page, so ask which one.',
      'You did not hear the name, so ask again.',
    ] },
    { id: 'helpful-answer', ask: 'Which answer helps most?', tip: 'A good answer tells just what you asked. No guessing.', lines: [
      'You ask, “Which bag?”|“The blue one.”|“A bag.”|“That one.”',
      'You ask, “Where do you mean?”|“On the top shelf.”|“Over there.”|“In the place.”',
      'You ask, “Who gets it?”|“Give it to Sione.”|“Give it to them.”|“Someone does.”',
      'You ask, “How many cups?”|“Get four cups.”|“Get some cups.”|“Get the cups.”',
      'You ask, “When do we start?”|“After lunch.”|“Some time.”|“Later on.”',
    ], whys: [
      '“Blue” tells you just which bag.',
      '“On the top shelf” names the exact place.',
      'It names Sione, so you know who.',
      '“Four” tells you just how many.',
      '“After lunch” tells you just when.',
    ] },
    { id: 'good-to-do', ask: '', quiet: true, tip: 'It is fine not to know. What helps you find out?', lines: [
      'You don’t know what to do. What is best?|ask a question|guess and rush|hide your work',
      'Ana says, “Pass me it.” What is best?|ask what she means|pass any old thing|walk away',
      'You are not sure which door to use. What is best?|ask which door|try them all|sit and wait all day',
      'A word in the story is new to you. What is best?|ask what it means|make up a word|shut the book',
      'Tama’s plan is not clear. What is best?|ask Tama to explain|say you get it|talk about lunch',
    ], whys: [
      'Asking helps you know what to do.',
      'Asking finds out what “it” is.',
      'One quick question finds the right door.',
      'Asking teaches you the new word.',
      'Tama can tell you more about the plan.',
    ] },
  ],
};
