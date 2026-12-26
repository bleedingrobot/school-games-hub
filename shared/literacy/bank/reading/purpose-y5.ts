import type { BankSkill } from '../bank';

/** RS.Y5.CMP.TXT.P1: Structure and purpose */
export const PURPOSE_Y5: BankSkill = {
  id: 'purpose-y5',
  help: { title: 'Why did they write it that way?', steps: ['Ask what the writer wants you to do, know or feel.', 'Look at the part in the question.', 'Ask how that part helps the writer.'] },
  texts: {
    feeder: 'Make a bird feeder ¶ You need: a pine cone, string, lard and seeds. ¶ 1 Tie the string to the cone. ¶ 2 Press lard into the gaps. ¶ 3 Roll the cone in the seeds. ¶ 4 Hang it high, away from cats. ¶ Now sit very still and wait.',
    coat: 'Does your dog hate the rain? Then meet the Drizzle Coat! It’s light, it’s bright, and it dries overnight. “Rusty used to hide. Now he drags me out the door,” says Mele from Levin. Order by Friday and get four free booties.',
    eels: 'What do longfin eels eat? ¶ Mostly insects, worms and small fish. ¶ How long do they live? ¶ Some live for more than 80 years. ¶ Where do they go at the end? ¶ They swim thousands of kilometres to breed in the warm Pacific.',
    shade: 'Dear Principal, ¶ Our only shade is one small tree. At lunch, fifty of us squeeze under it. A shade sail would keep us safe from the sun, and we could eat in comfort. We have already raised $200. Will you help us with the rest? ¶ From Room 11',
    tap: 'Tap. ¶ Hana sat up in bed. ¶ Tap, tap. ¶ It was coming from the window. She pulled back the curtain, one slow centimetre at a time. ¶ A wet branch waved at her. ¶ “Oh, it’s you,” said Hana, and she went back to sleep.',
    parrots: 'Kea and kākā are both big, clever parrots. Kea live in the South Island, mostly in the mountains, and their feathers are olive green. Kākā live in forests and look browner. Listen, too: a kea seems to call its own name.',
    algae: 'STOP! ¶ There is toxic algae in this river. ¶ Do not swim. ¶ Do not drink the water. ¶ Keep dogs on a lead. ¶ Wash your hands if you touch it. ¶ Questions? Ask at the council office.',
    vote: 'In 1893, women in New Zealand won the right to vote. First, Kate Sheppard and many others wrote letters and gave talks. Next, they gathered names on a huge petition. It was more than 200 metres long! At last, the law was changed.',
    homework: 'Some people say homework helps. But think about Tia. She has kapa haka on Monday, little cousins to mind on Tuesday and netball on Wednesday. When does she get to play? Kids learn a lot away from a desk. Let them.',
    lunchbox: 'LOST: one blue lunch box ¶ Last seen on the top field on Thursday. ¶ Has a gecko sticker on the lid. ¶ If you find it, please take it to Ari in Room 3. ¶ Reward: a muffin (not the one in the lunch box).',
  },
  types: [
    { id: 'the-start', ask: '', tip: 'What does the first part do to you as a reader?', lines: [
      'feeder: Why does the list of things come before the steps?|so you can get them ready|so you know what birds eat|so you can skip the steps',
      'coat: Why does it start with a question?|to get dog owners interested|to find out who has a dog|to explain why it rains',
      'algae: Why is the first word in capital letters?|to make people notice it|to show it is a name|to show it is a title',
      'vote: Why does the first sentence give a year?|to show when it happened|to show how long it took|to show how old Kate was',
      'tap: Why does it start with just one word?|to make us wonder|to tell us what to do|to show us who is there',
    ] },
    { id: 'main-purpose', ask: '', tip: 'What does the writer most want to happen?', lines: [
      'feeder: What is the main purpose of this text?|to teach you to make something|to warn you about cats|to sell you some bird seed',
      'eels: What is the main purpose of this text?|to give facts about eels|to teach people to catch eels|to tell a story about one eel',
      'shade: What is the main purpose of this letter?|to ask for some help|to say thank you|to give news about a tree',
      'parrots: What is the main purpose of this text?|to help us tell them apart|to say which parrot is best|to ask people to save parrots',
      'algae: What is the main purpose of this sign?|to keep people safe|to get people to swim|to explain how algae grows',
    ] },
    { id: 'the-layout', ask: '', tip: 'How does it help to set it out this way?', lines: [
      'feeder: Why do the steps have numbers?|to show the order to work in|to show how long each takes|to show which step is hardest',
      'eels: Why does each question have its own line?|to make answers easy to find|to make it sound like a poem|to show who is speaking',
      'tap: Why are the paragraphs so short?|to build the suspense|to give facts quickly|to list the steps',
      'algae: Why is each rule short and on its own line?|so people can read it fast|so people can add more rules|so it sounds like a story',
      'lunchbox: Why are the details on separate lines?|to make each one easy to spot|to show what order to go in|to make it look like a poem',
    ] },
    { id: 'word-choice', ask: '', tip: 'What do these words make you think or feel?', lines: [
      'coat: Why does the writer use the rhyme “light”, “bright” and “overnight”?|to make the ad catchy|to teach us to spell|to make the dog sound funny',
      'shade: Why does the writer use the word “squeeze”?|to show it is too crowded|to show they are good friends|to show the tree is weak',
      'tap: Why does the writer say “one slow centimetre at a time”?|to make us wait|to teach us to measure|to show the curtain is heavy',
      'vote: Why does the writer use “First”, “Next” and “At last”?|to show the order of events|to show who was the fastest|to list the winners',
      'homework: Why does the writer ask “When does she get to play?”?|to show there is a problem|to plan a game with Tia|to find out Tia’s bedtime',
    ] },
    { id: 'the-ending', ask: '', tip: 'What does the last part leave you thinking or doing?', lines: [
      'feeder: Why does it end with “Now sit very still and wait”?|to hint that birds will come|to let the lard go hard|to give you a rest',
      'coat: Why does it end with “Order by Friday”?|to make people buy soon|to say when rain is coming|to say when the shop is shut',
      'tap: Why does it end with Hana going back to sleep?|to show there was no danger|to show it was all a dream|to make us more scared',
      'homework: Why does the writer end with just “Let them”?|to make the point strongly|to show the writer is unsure|to ask Tia a question',
      'lunchbox: Why does the writer end with a joke?|to make people smile and help|to say who took the lunch|to show it isn’t really lost',
    ] },
    { id: 'why-that-detail', ask: '', tip: 'Ask what the reader gets from that detail.', lines: [
      'coat: Why does the writer tell us what Mele said?|to show that the coat works|to show where coats are made|to show that Rusty is naughty',
      'shade: Why does the writer mention the $200?|to show they have worked hard|to show the full price|to show they need no help',
      'parrots: Why does the writer tell us about the kea’s call?|to give us another clue|to show that kea are rude|to show that kākā are silent',
      'vote: Why does the writer say how long the petition was?|to show how many people signed|to show how heavy paper is|to show how far people walked',
      'lunchbox: Why does the writer mention the gecko?|to help people spot the box|to ask people to find a pet|to show where the box was lost',
    ] },
    { id: 'how-its-built', ask: '', tip: 'Look at the job of each part, from first to last.', lines: [
      'eels: How is this text organised?|as questions and answers|as steps to follow|as a problem and a fix',
      'shade: How is this letter organised?|a problem, then how to fix it|a question, then three answers|a story, then a joke',
      'parrots: How is this text organised?|It compares two birds.|It tells one parrot’s story.|It gives steps to follow.',
      'vote: How is this text organised?|in the order things happened|as two sides of an argument|as questions and answers',
      'homework: How is this text organised?|the other side, then a reply|steps, from first to last|a week, told in a diary',
    ] },
    { id: 'who-its-for', ask: '', tip: 'Who would need or enjoy this most?', lines: [
      'eels: Who is this text mainly for?|people curious about eels|people who want a pet eel|people who cook eels',
      'parrots: Who would find this text the most useful?|a bird spotter|a pet shop owner|a sheep farmer',
      'algae: Who is this sign mainly for?|people out by the river|people at the council office|people who train dogs',
      'homework: Whose mind does the writer most want to change?|adults who set homework|kids who play netball|Tia’s little cousins',
      'lunchbox: Who is this notice mainly for?|children at Ari’s school|shops that sell lunch boxes|Ari’s family at home',
    ] },
  ],
};
