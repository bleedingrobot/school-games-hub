import type { BankSkill } from './bank';

export const PURPOSE_Y4: BankSkill = {
  id: 'purpose-y4',
  help: { title: 'Who is it for, and why?', steps: ['To persuade: it wants you to do or think something.', 'To teach: it gives facts.', 'To tell a story: something happens to someone.'] },
  types: [
    { id: 'persuade', ask: 'What is the writer trying to do?', tip: 'Is the writer asking you to do or believe something?', lines: [
      '“Come to our gala! You will love it!”|persuade you|teach you facts|tell a story',
      '“You should join our garden club. It is the best!”|persuade you|teach you facts|tell a story',
      '“Please vote for a school pet. Pets are great!”|persuade you|teach you facts|tell a story',
      '“Don’t drop litter! Put it in the bin and help our beach.”|persuade you|teach you facts|tell a story',
      '“Try our feijoa muffins today. You won’t be sorry!”|persuade you|teach you facts|tell a story',
      '“Everyone should read this book. You must try it!”|persuade you|teach you facts|tell a story',
    ] },
    { id: 'facts', ask: 'What is the writer trying to do?', tip: 'Are these true things you could look up?', lines: [
      '“Kiwi are birds. They cannot fly.”|teach you facts|persuade you|tell a story',
      '“Tuatara are reptiles. They live in New Zealand.”|teach you facts|persuade you|tell a story',
      '“A spider has eight legs. An insect has six legs.”|teach you facts|persuade you|tell a story',
      '“Whales are mammals. They breathe air.”|teach you facts|persuade you|tell a story',
      '“Water freezes when it gets very cold. Then it is ice.”|teach you facts|persuade you|tell a story',
      '“Bees collect nectar from flowers. They use it to make honey.”|teach you facts|persuade you|tell a story',
    ] },
    { id: 'story', ask: 'What is the writer trying to do?', tip: 'Is there someone, and things that happen to them one after another?', lines: [
      '“One day, a tiny dragon found a magic sock. Off he flew!”|tell a story|teach you facts|persuade you',
      '“Mia opened the old box. Out jumped a talking frog!”|tell a story|teach you facts|persuade you',
      '“Long ago, a giant lived on a hill. One morning he woke up pink.”|tell a story|teach you facts|persuade you',
      '“Tama’s boat drifted to an island where the crabs wore hats.”|tell a story|teach you facts|persuade you',
      '“The robot blinked. ‘Where am I?’ it asked, and rolled outside.”|tell a story|teach you facts|persuade you',
      '“Ana heard a tap at the window. It was a penguin with a map.”|tell a story|teach you facts|persuade you',
    ] },
    { id: 'how-to', ask: 'What is the writer trying to do?', tip: 'Words like first and next can be a clue.', lines: [
      '“First, crack two eggs. Next, add some milk and stir.”|tell you how to do it|tell a story|persuade you',
      '“Fold the paper in half. Then fold down both corners.”|tell you how to do it|tell a story|persuade you',
      '“Dig a small hole. Drop in the seed. Cover it with soil.”|tell you how to do it|tell a story|persuade you',
      '“Wet your hands. Add soap. Rub for twenty seconds.”|tell you how to do it|tell a story|persuade you',
      '“Roll the dice. Move your counter that many squares.”|tell you how to do it|tell a story|persuade you',
    ] },
    { id: 'who-person', ask: 'Who is this written for?', tip: 'Look for a name, or a clue about who is being spoken to.', lines: [
      '“Thank you for my new book, Nana.”|Nana|the whole school|a shopkeeper',
      '“Happy birthday, Dad! I made you this card.”|Dad|a new teacher|the bus driver',
      '“Dear Koro, I can’t wait to go fishing with you.”|Koro|a baby|the whole town',
      '“Get well soon, Mia. Our class misses you.”|Mia|Mia’s class|a doctor',
      '“Sam, please feed the cat when you get home. Love, Mum.”|Sam|Mum|the cat',
    ] },
    { id: 'who-group', ask: 'Who is this written for?', tip: 'Think about who would need to read this.', lines: [
      '“Children, please hang your bags on the hooks.”|pupils|shoppers|bus drivers',
      '“Please do not feed the animals. Enjoy your visit to our zoo!”|zoo visitors|the animals|pupils in class',
      '“Fresh bread today! Buy two loaves and save.”|shoppers|bakers|farmers',
      '“Please stay in your seat until the bus has stopped.”|bus passengers|swimmers|shoppers',
      '“Swimmers, please shower before you get into the pool.”|people at the pool|people at the library|people on a bus',
      '“Parents, please sign the trip form by Friday.”|mums and dads|pupils|bus drivers',
    ] },
    { id: 'which-persuades', ask: '', tip: 'Look for the one that wants you to do or think something.', lines: [
      'Which one is trying to persuade?|You must join our team!|Our team has ten players.|Tama joined a team.',
      'Which one is trying to persuade?|Please adopt a kitten!|A kitten is a young cat.|The kitten chased a leaf.',
      'Which one is trying to persuade?|Come and see our play!|The play has two acts.|Ana was in a play.',
      'Which one is trying to persuade?|Plant a tree this week!|Trees have roots.|Nan planted a tree.',
      'Which one is trying to persuade?|Walking is the best!|Some children walk.|Ben walked home.',
    ] },
    { id: 'start', ask: 'Which opening fits best?', tip: 'Think about who will read it. A grown-up you don’t know well needs polite words.', lines: [
      'You are writing to your principal.|Dear Ms Reed,|Yo, what’s up!|Hey you!',
      'You are writing to the mayor.|Dear Mayor,|Hiya mate!|Oi, listen!',
      'You are writing to a museum.|To the museum team,|Hey, old stuff people!|Sup, guys!',
      'You are asking a farmer for a visit.|Dear Mr Cooper,|Oi, farmer!|Hey there, dude!',
      'You are writing to your library.|Dear Librarian,|Hey, book boss!|Oi, you there!',
    ] },
  ],
};
