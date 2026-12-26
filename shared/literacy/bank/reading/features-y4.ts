import type { BankSkill } from '../bank';

/** RS.Y4.CMP.TXT.P3: Language and visual features */
export const FEATURES_Y4: BankSkill = {
  id: 'features-y4',
  help: { title: 'Spot it, then ask why', steps: ['What stands out: a word, a colour, a size, a picture?', 'Who is the poster for?', 'What does it make them think, feel or do?'] },
  types: [
    { id: 'big-words', ask: '', tip: 'Cover up the part the question asks about. What would the poster lose?', lines: [
      '[a poster to save a stream] Why are the top words so big and red?|to catch your eye|to save paper|to hide the message',
      '[a poster about a lost kitten] Why is “LOST” the biggest word?|so people see it first|because it is a long word|so it looks happy',
      '[a poster for a school fair] Why is “FREE” in a bright star?|to make people want to come|to show it is night|to say how long it lasts',
      '[a poster about slow driving] Why is “SLOW” in such big letters?|so drivers can’t miss it|to fill up the space|to make it look pretty',
      '[a poster about bees] Why is one word much bigger than the rest?|to show it matters most|because it is hard to spell|to make it hard to read',
    ], whys: [
      'Big red words stand out, so people stop and look.',
      'The biggest word is read first and tells you the news.',
      'A bright star stands out, and free things draw people.',
      'Drivers go past fast, so the word must be seen at once.',
      'Size tells your eyes which idea is the main one.',
    ] },
    { id: 'colour', ask: '', tip: 'What does that colour make you think of?', lines: [
      '[a poster about the hot sun] Why are the colours red, orange and yellow?|to make you feel the heat|to make you feel sleepy|to look like the sea',
      '[a poster about the ocean] Why is the poster mostly blue?|to feel like the sea|to show it is hot|to look like a farm',
      '[a poster about a scary story] Why is the poster so dark?|to make it feel spooky|to make it feel cheerful|to save the light',
      '[a poster about planting trees] Why did they pick green?|It makes you think of plants.|It makes you think of fire.|It means stop.',
      '[a poster about danger] Why is it black and yellow?|to warn you|to calm you down|to make you laugh',
    ], whys: [
      'These are the colours of fire and hot sun.',
      'The sea often looks blue, so it suits the topic.',
      'Dark colours are like night, when things feel scary.',
      'Leaves and grass are green.',
      'These strong colours are used on signs that say take care.',
    ] },
    { id: 'sounds', ask: '', tip: 'Say the words aloud and listen to them.', lines: [
      '[a poster for a snail race] What do you notice about “Super Speedy Snails”?|The words start the same.|The words rhyme.|It is a question.',
      '[a poster about brushing teeth] What do you notice about “night” and “bright”?|They rhyme.|They are opposites.|They are sound words.',
      '[a poster for a drum show] Why use the words “BOOM! CRASH!”?|You can almost hear the show.|They tell you the price.|They tell you to be quiet.',
      '[a poster about brushing teeth] Why might the writer use a rhyme?|It is easy to remember.|It takes longer to read.|It makes it sound sad.',
      '[a poster for a snail race] Why start each word with the same sound?|It is fun to say.|It tells you the time.|It makes it a question.',
    ], whys: [
      'Each word begins with the sound at the start of sun.',
      'Both words end with the same sound.',
      'These words sound like drums being hit.',
      'Words that rhyme tend to stick in your head.',
      'A repeated first sound is playful and catches the ear.',
    ] },
    { id: 'like', ask: '', tip: 'What two things are matched? How are they the same?', lines: [
      '[a poster for ice cream] What does “as tall as a mountain” tell you?|The ice cream is very big.|It is sold on a mountain.|The ice cream is old.',
      '[a poster for a bike shop] What does “Ride like the wind” mean?|Ride very fast.|Ride when it is windy.|Ride in the rain.',
      '[a poster about planting trees] What does “A tree is a home” tell you?|Animals live in trees.|People should live in trees.|Trees have front doors.',
      '[a poster for a drum show] What does “as loud as thunder” tell you?|The show is very loud.|There will be a storm.|The show is outside.',
      '[a poster about a reading corner] What does “A book is a ticket” mean?|A book can take you places.|You must pay for the book.|Books are made on trains.',
    ], whys: [
      'Mountains are huge, so the words stress the size.',
      'Wind moves quickly, so it is about speed.',
      'Birds and bugs make their homes in trees.',
      'Thunder is very loud, so the show will be too.',
      'A ticket gets you somewhere, and stories take you away.',
    ], clues: [
      'A mountain towers over houses and trees.',
      'Think how fast a strong wind rushes by.',
      'Your home is where you live, sleep and stay safe.',
      'Think of the boom you hear in a storm.',
      'A bus ticket lets you travel somewhere new.',
    ] },
    { id: 'speaks', ask: '', tip: 'Who is the poster talking to, and how?', lines: [
      '[a poster about bees] Why does it ask a question?|to make you think|to test your spelling|because no one knows',
      '[a poster to save a stream] Why does it say “OUR stream”?|to show we all share it|to show one person owns it|to show it is for sale',
      '[a poster about a rubbish bin] What does “Put it in the bin!” do?|tells you what to do|asks you a question|tells you a story',
      '[a poster about a lost kitten] Why does it say “Please help”?|to ask in a kind way|to sound cross|to tell a joke',
      '[a poster about a reading corner] Why does it use the word “you”?|to talk to the reader|to talk about the writer|to name the book',
    ], whys: [
      'A question makes you stop and work out your own answer.',
      'Our includes the reader, so everyone should care.',
      'It gives an order and begins with a doing word.',
      'Please is a polite word used when asking for something.',
      'You means the person reading the poster.',
    ] },
    { id: 'picture', ask: '', tip: 'Read the words without the picture. Then look. What does the picture add?', lines: [
      '[a poster about a lost kitten] Why put a picture of the kitten on it?|so you know what to look for|to show it is far away|to show that it is big',
      '[a poster about the ocean] Why show a turtle next to a bottle?|to make you care|to sell bottles|to show turtles are thirsty',
      '[a poster for ice cream] Why make the ice cream so big?|to make you want one|to show it is cold outside|to show the shop is small',
      '[a poster about the hot sun] Why put a hat in the picture?|to show what to wear|to show it is raining|to show a hat for sale',
      '[a poster about a rubbish bin] Why does the arrow point to the bin?|to show where rubbish goes|to show the way home|to show it is full',
    ], whys: [
      'People need to see the kitten to know it if they find it.',
      'Seeing an animal near rubbish makes you worry for it.',
      'A huge treat looks tasty and grabs your eye.',
      'The poster is about hot sun, and a hat shades your head.',
      'Arrows point to where you should go or put things.',
    ] },
    { id: 'layout', ask: '', tip: 'Look at how it is set out. How does that help or affect a reader?', lines: [
      '[a poster about how to plant a seed] Why are the steps numbered?|so you do them in order|to show how much it costs|to show how old you are',
      '[a poster for a school fair] Why is the time in its own box?|so it is easy to find|because it is a secret|because it is wrong',
      '[a poster about how to plant a seed] Why does each step have a picture?|to help you see what to do|to hide the words|to make it take longer',
      '[a poster about the night sky] Why is there so much empty dark space?|It feels like a big night sky.|They ran out of ink.|It shows it is noisy.',
      '[a poster about slow driving] Why are there so few words?|You can read it quickly.|The writer was tired.|It is for babies.',
    ], whys: [
      'Numbers show which step to do first, next and last.',
      'A box sets it apart, so your eyes go straight to it.',
      'A picture shows you the action the words tell.',
      'A wide dark space is like looking up at night.',
      'Drivers have only a moment to read as they pass.',
    ] },
    { id: 'feel', ask: '', tip: 'Put the words, colours and picture together.', lines: [
      '[a poster about a scary story] How does it want you to feel?|a little bit scared|very sleepy|proud',
      '[a poster about the night sky] How does it want you to feel?|calm|cross|hungry',
      '[a poster about danger] How does it want you to feel?|careful|sleepy|hungry',
      '[a poster for a bike shop] How does it want you to feel?|excited|sad|worried',
      '[a poster about a scary story] Why do the letters look shaky?|to make it feel spooky|to look neat and tidy|to make them easy to read',
    ], whys: [
      'A scary story poster uses darkness to give you shivers.',
      'The night sky is quiet and still.',
      'A danger poster wants you to watch out.',
      'A bike poster says Ride like the wind, which sounds fun.',
      'Shaky letters look like someone trembling with fright.',
    ] },
  ],
};
