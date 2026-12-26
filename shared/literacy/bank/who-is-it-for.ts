import type { BankSkill } from './bank';

/** NZC English 2026 p. 56: Who is it for? */
export const WHO_IS_IT_FOR: BankSkill = {
  id: 'who-is-it-for',
  help: { title: 'Think who will read it', steps: ['For someone you do not know well, or someone important, be polite and careful.', 'For family and friends, you can sound relaxed and friendly.'] },
  types: [
    { id: 'start', ask: '', tip: 'Think about how well you know this person.', lines: [
      'You are writing to the mayor. How do you start?|Dear Mayor,|Hey you!|Yo, mate!',
      'You are writing to your principal. How do you start?|Dear Principal,|Oi, boss!|What’s up?',
      'You are writing a card to Koro. How do you start?|Dear Koro,|To whom it may concern,|Listen, you.',
      'You are writing to a library helper. How do you start?|Dear Librarian,|Hey, book person!|Sup!',
      'You send a note to your best friend. How do you start?|Hi Sam!|Dear Sir or Madam,|To the Manager,',
    ] },
    { id: 'reader', ask: '', tip: 'Ask who the words are meant to reach.', lines: [
      'You write a note asking Nana to visit. Who will read it?|Nana|the bus driver|your cat',
      'You make a sign that says “Please feed the fish.” Who is it for?|people near the tank|the fish|a bus driver',
      'You write “Happy birthday, Dad!” Who is it for?|Dad|your teacher|the dentist',
      'You write a letter asking for a new slide at school. Who is it for?|the principal|a baby|your goldfish',
      'You write “Wash your hands” by the sink. Who is it for?|people using the sink|people on a bus|the soap',
    ] },
    { id: 'polite-ask', ask: '', tip: 'Which one would make a grown up glad to help?', lines: [
      'How should you ask your teacher for help?|Could you help me, please?|Help me now!|Oi, come here!',
      'How do you ask a shop helper where the milk is?|Excuse me, where is the milk?|Milk. Where?|You! Find me milk.',
      'How do you ask a visitor to sit down?|Please have a seat.|Sit!|Park it there.',
      'How do you ask a neighbour for your ball back?|May I please get my ball?|Give it here!|Ball. Now.',
      'How do you ask the mayor to come to your school?|We would love you to visit.|Get over here soon.|You better show up.',
    ] },
    { id: 'said-to', ask: 'Who would you say this to?', tip: 'Is it relaxed or very polite?', lines: [
      '“Hey, want a turn?”|a friend|the mayor|a judge',
      '“Good morning, Mrs Rata.”|your teacher|your puppy|a baby',
      '“Who’s a good boy, then?”|your puppy|the dentist|a police officer',
      '“Night night, sleep tight.”|your little sister|your principal|a shop helper',
      '“Thank you for visiting our class.”|a special guest|your pet rabbit|your baby cousin',
    ] },
    { id: 'formal-line', ask: '', tip: 'Important people get full, polite sentences.', lines: [
      'Which is best in a letter to the mayor?|Thank you for your time.|Catch you later, mate.|See ya!',
      'Which is best in a letter to a museum?|We enjoyed our visit.|Your place was so cool, eh.|Yeah, nah, it was ok.',
      'Which is best in a note to the principal?|May our class have a garden?|Gimme a garden, ok?|Garden time, yeah?',
      'Which is best in a letter to a visiting author?|We liked your story very much.|Your book rocks, dude!|Cool book, bro.',
      'Which is best in a letter asking a farmer to visit?|Would you be able to come?|Rock up when you can.|Come on, you know you want to.',
    ] },
    { id: 'friendly-line', ask: '', tip: 'Friends and family like words that sound warm and relaxed.', lines: [
      'Which is best in a note to your cousin?|Can’t wait to see you!|I await your arrival, madam.|Yours faithfully,',
      'Which is best in a card to Nana?|Love you heaps!|Yours faithfully,|To whom it may concern,',
      'Which is best to say to a friend at lunch?|Want to play tag?|Would you kindly attend?|I request your company, sir.',
      'Which is best to end a note to Mum?|Lots of love, Mia|Kind regards, the pupil|Sincerely, your citizen',
      'Which is best in a message to your brother?|Your turn for dishes, ha ha!|Dear Sir, kindly wash up.|I wish to report a dish.',
    ] },
    { id: 'ending', ask: '', tip: 'The ending should suit the person as much as the start does.', lines: [
      'How do you end a letter to the mayor?|Yours sincerely,|Later, gator!|Bye for now, mate!',
      'How do you end a letter to a fire station?|Kind regards,|Hugs and kisses,|Bye bye, baby!',
      'How do you end a card to your aunty?|Love from Leo|The end of my report|Signed, the management',
      'How do you end a note to your best friend?|See you soon!|Yours faithfully,|I remain your servant,',
      'How do you end a letter to a new pen pal’s teacher?|Thank you, from Ana|Catch ya!|Smell you later!',
    ] },
    { id: 'careful-word', ask: 'Which is the most polite thing to say?', tip: 'Picture saying it to someone important.', lines: [
      'To greet a visitor at school|Hello|Yo|Oi',
      'To say yes to your principal|Yes|Yeah|Yep',
      'To thank the mayor|Thank you|Ta|Cheers, bro',
      'To say you are sorry to a neighbour|I’m very sorry|Oops, my bad|Whoops',
      'To say goodbye to a guest speaker|Goodbye|See ya|Laters',
    ] },
  ],
};
