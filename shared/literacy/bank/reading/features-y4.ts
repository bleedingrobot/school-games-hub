import type { BankSkill } from '../bank';

/** RS.Y4.CMP.TXT.P3: Language and visual features */
export const FEATURES_Y4: BankSkill = {
  id: 'features-y4',
  help: { title: 'Spot it, then ask why', steps: ['What stands out: a word, a colour, a size, a picture?', 'Who is the poster for?', 'What does it make them think, feel or do?'] },
  types: [
    { id: 'big-words', ask: '', tip: 'Cover the biggest thing up. What would the poster lose?', lines: [
      '[a poster to save a stream] Why are the top words so big and red?|to catch your eye|to save paper|to hide the message',
      '[a poster about a lost kitten] Why is “LOST” the biggest word?|so people see it first|because it is a long word|so it looks happy',
      '[a poster for a school fair] Why is “FREE” in a bright star?|to make people want to come|to show it is night|to say how long it lasts',
      '[a poster about slow driving] Why is “SLOW” in such big letters?|so drivers can’t miss it|to fill up the space|to make it look pretty',
      '[a poster about bees] Why is one word much bigger than the rest?|to show it matters most|because it is hard to spell|to make it hard to read',
    ] },
    { id: 'colour', ask: '', tip: 'What does that colour make you think of?', lines: [
      '[a poster about the hot sun] Why are the colours red, orange and yellow?|to make you feel the heat|to make you feel sleepy|to look like the sea',
      '[a poster about the ocean] Why is the poster mostly blue?|to feel like the sea|to show it is hot|to look like a farm',
      '[a poster about a scary story] Why is the poster so dark?|to make it feel spooky|to make it feel cheerful|to save the light',
      '[a poster about planting trees] Why did they pick green?|It makes you think of plants.|It makes you think of fire.|It means stop.',
      '[a poster about danger] Why is it black and yellow?|to warn you|to calm you down|to make you laugh',
    ] },
    { id: 'sounds', ask: '', tip: 'Say the words aloud and listen to them.', lines: [
      '[a poster for a snail race] What do you notice about “Super Speedy Snails”?|The words start the same.|The words rhyme.|It is a question.',
      '[a poster about brushing teeth] What do you notice about “night” and “bright”?|They rhyme.|They are opposites.|They are sound words.',
      '[a poster for a drum show] Why use the words “BOOM! CRASH!”?|You can almost hear the show.|They tell you the price.|They tell you to be quiet.',
      '[a poster about brushing teeth] Why might the writer use a rhyme?|It is easy to remember.|It takes longer to read.|It makes it sound sad.',
      '[a poster for a snail race] Why start each word with the same sound?|It is fun to say.|It tells you the time.|It makes it a question.',
    ] },
    { id: 'like', ask: '', tip: 'What two things are being matched?', lines: [
      '[a poster for ice cream] What does “as tall as a mountain” tell you?|The ice cream is very big.|It is sold on a mountain.|The ice cream is old.',
      '[a poster for a bike shop] What does “Ride like the wind” mean?|Ride very fast.|Ride when it is windy.|Ride in the rain.',
      '[a poster about planting trees] What does “A tree is a home” tell you?|Animals live in trees.|People should live in trees.|Trees have front doors.',
      '[a poster for a drum show] What does “as loud as thunder” tell you?|The show is very loud.|There will be a storm.|The show is outside.',
      '[a poster about a reading corner] What does “A book is a ticket” mean?|A book can take you places.|You must pay for the book.|Books are made on trains.',
    ] },
    { id: 'speaks', ask: '', tip: 'Who is the poster talking to, and how?', lines: [
      '[a poster about bees] Why does it ask a question?|to make you think|to test your spelling|because no one knows',
      '[a poster to save a stream] Why does it say “OUR stream”?|to show we all share it|to show one person owns it|to show it is for sale',
      '[a poster about a rubbish bin] What does “Put it in the bin!” do?|tells you what to do|asks you a question|tells you a story',
      '[a poster about a lost kitten] Why does it say “Please help”?|to ask in a kind way|to sound cross|to tell a joke',
      '[a poster about a reading corner] Why does it use the word “you”?|to talk to the reader|to talk about the writer|to name the book',
    ] },
    { id: 'picture', ask: '', tip: 'Think about why they chose that picture.', lines: [
      '[a poster about a lost kitten] Why show the kitten’s face up close?|so you know what to look for|to show it is far away|to show that it is big',
      '[a poster about the ocean] Why show a turtle next to a bottle?|to make you care|to sell bottles|to show turtles are thirsty',
      '[a poster for ice cream] Why make the ice cream so big?|to make you want one|to show it is cold outside|to show the shop is small',
      '[a poster about the hot sun] Why put a hat in the picture?|to show what to wear|to show it is raining|to show a hat for sale',
      '[a poster about a rubbish bin] Why does the arrow point to the bin?|to show where rubbish goes|to show the way home|to show it is full',
    ] },
    { id: 'layout', ask: '', tip: 'Look at where things are and how much space they have.', lines: [
      '[a poster about how to plant a seed] Why are the steps numbered?|so you do them in order|to show how much it costs|to show how old you are',
      '[a poster for a school fair] Why is the time in its own box?|so it is easy to find|because it is a secret|because it is wrong',
      '[a poster about how to plant a seed] Why does each step have a picture?|to help you see what to do|to hide the words|to make it take longer',
      '[a poster about the night sky] Why is there so much empty dark space?|It feels like a big night sky.|They ran out of ink.|It shows it is noisy.',
      '[a poster about slow driving] Why are there so few words?|You can read it quickly.|The writer was tired.|It is for babies.',
    ] },
    { id: 'feel', ask: '', tip: 'Put the words, colours and picture together.', lines: [
      '[a poster about a scary story] How does it want you to feel?|a little bit scared|very sleepy|proud',
      '[a poster about the night sky] How does it want you to feel?|calm|cross|hungry',
      '[a poster about danger] What does it want you to do?|stay away|come and play|bring your lunch',
      '[a poster for a bike shop] How does it want you to feel?|excited|sad|worried',
      '[a poster about a scary story] Why do the letters look shaky?|to make them feel spooky|to look neat and tidy|to make them easy to read',
    ] },
  ],
};
