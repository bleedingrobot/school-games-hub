import type { BankSkill, BankType } from './bank';

const CORRECT = { ask: '', sound: true } satisfies Partial<BankType>;
const Q = 'Which one is written correctly?';

export const COMMAS_Y6: BankSkill = {
  id: 'commas-y6',
  help: { title: 'Commas show where the parts are', steps: ['Put a comma after an opening part.', 'Put a comma on both sides of an extra part.', 'Put commas between things in a list.'] },
  types: [
    { id: 'if-first', ...CORRECT, tip: 'The sentence starts with “if”. Find where that first part ends.', lines: [
      `${Q}|If it rains, we will stay in.|If it rains we, will stay in.|If, it rains we will stay in.`,
      `${Q}|If you like, we can swim.|If you like we, can swim.|If, you like we can swim.`,
      `${Q}|If I win, I will shout.|If I win I, will shout.|If I, win I will shout.`,
      `${Q}|If we run, we’ll make it.|If we run we’ll, make it.|If, we run we’ll make it.`,
      `${Q}|If it’s hot, wear a hat.|If it’s hot wear, a hat.|If, it’s hot wear a hat.`,
    ], whys: [
      'The opening part is “If it rains”, so the comma goes after “rains”.',
      'The opening part is “If you like”, so the comma goes after “like”.',
      'The opening part is “If I win”, so the comma goes after “win”.',
      'The opening part is “If we run”, so the comma goes after “run”.',
      'The opening part is “If it’s hot”, so the comma goes after “hot”.',
    ] },
    { id: 'when-first', ...CORRECT, tip: 'The first part tells when or why. The comma goes where it ends.', lines: [
      `${Q}|When we got home, we ate.|When we got home we, ate.|When, we got home we ate.`,
      `${Q}|After the game, Ana slept.|After the game Ana, slept.|After, the game Ana slept.`,
      `${Q}|As the sun set, we left.|As the sun set we, left.|As the sun, set we left.`,
      `${Q}|Because I’m tall, I helped.|Because I’m tall I, helped.|Because, I’m tall I helped.`,
      `${Q}|Before you go, say goodbye.|Before you go say, goodbye.|Before, you go say goodbye.`,
    ], whys: [
      '“When we got home” is the opening part, so the comma follows it.',
      '“After the game” is the opening part, so the comma follows it.',
      '“As the sun set” is the opening part, so the comma follows it.',
      '“Because I’m tall” is the opening part, so the comma follows it.',
      '“Before you go” is the opening part, so the comma follows it.',
    ] },
    { id: 'who', ...CORRECT, tip: 'An extra bit about a person needs a comma before it and after it.', lines: [
      `${Q}|Lani, who loves maps, led us.|Lani who loves maps, led us.|Lani, who loves maps led us.`,
      `${Q}|Tama, who is ten, can cook.|Tama who is ten, can cook.|Tama, who is ten can cook.`,
      `${Q}|Mia, who was last, grinned.|Mia who was last, grinned.|Mia, who was last grinned.`,
      `${Q}|Koro, who fishes, got one.|Koro who fishes, got one.|Koro, who fishes got one.`,
      `${Q}|Mr Lee, who sings, clapped.|Mr Lee who sings, clapped.|Mr Lee, who sings clapped.`,
    ], why: 'The “who” part is extra information, so it has a comma on both sides.' },
    { id: 'which', ...CORRECT, tip: 'Find the extra bit you could lift out. Fence it off on both sides.', lines: [
      `${Q}|My hat, which is red, tore.|My hat which is red, tore.|My hat, which is red tore.`,
      `${Q}|The hut, which leaks, fell.|The hut which leaks, fell.|The hut, which leaks fell.`,
      `${Q}|Our cat, a tabby, is shy.|Our cat a tabby, is shy.|Our cat, a tabby is shy.`,
      `${Q}|My aunt, a pilot, flew in.|My aunt a pilot, flew in.|My aunt, a pilot flew in.`,
      `${Q}|The kite, my best one, tore.|The kite my best one, tore.|The kite, my best one tore.`,
    ], why: 'The extra part can be lifted out and it still makes sense, so commas go on both sides.' },
    { id: 'talking-to', ask: '', sound: true, tip: 'You are speaking to someone. Put the comma just before or after their name.', lines: [
      'You are telling Nana that tea is ready. Which one is right?|Let’s eat, Nana.|Let’s eat Nana.|Let’s, eat Nana.',
      'You want Grandad to help you cook. Which one is right?|Can we cook, Grandad?|Can we cook Grandad?|Can we, cook Grandad?',
      'You are asking Mia to come in. Which one is right?|Come in, Mia.|Come in Mia.|Come, in Mia.',
      'You are telling Sione it is time to draw. Which one is right?|Time to draw, Sione.|Time to draw Sione.|Time, to draw Sione.',
      'You are asking Dad to stir the pot. Which one is right?|Dad, please stir.|Dad please, stir.|Dad please stir.',
    ], whys: [
      'You are talking to Nana. Without the comma, someone would be eating Nana!',
      'Grandad is the one being asked, so a comma sets the name apart.',
      'Mia is the one being spoken to, so a comma goes before the name.',
      'Sione is the one being told, so a comma goes before the name.',
      'Dad is the one being asked, so a comma goes after the name.',
    ] },
    { id: 'list', ...CORRECT, tip: 'Each thing in the list needs to be kept apart from the next.', lines: [
      `${Q}|I got pens, glue and paper.|I got pens glue and paper.|I got, pens glue and paper.`,
      `${Q}|We saw eels, ants and frogs.|We saw eels ants, and frogs.|We saw, eels ants and frogs.`,
      `${Q}|Pack a hat, a rug and food.|Pack a hat a rug and, food.|Pack, a hat a rug and food.`,
      `${Q}|She can hop, skip and jump.|She can hop skip, and jump.|She can, hop skip and jump.`,
      `${Q}|Ana, Rua and Hana came.|Ana Rua, and Hana came.|Ana Rua and Hana, came.`,
    ], why: 'A comma splits the first two things in the list, and “and” joins the last one.' },
    { id: 'opening-word', ...CORRECT, tip: 'The first word stands apart from the rest. Where is the little pause?', lines: [
      `${Q}|Yes, I can help you.|Yes I, can help you.|Yes I can, help you.`,
      `${Q}|No, we have not eaten.|No we, have not eaten.|No we have, not eaten.`,
      `${Q}|However, the gate was shut.|However the, gate was shut.|However the gate, was shut.`,
      `${Q}|Luckily, Mum had a spare.|Luckily Mum, had a spare.|Luckily Mum had, a spare.`,
      `${Q}|Well, that was a surprise.|Well that, was a surprise.|Well that was, a surprise.`,
    ], why: 'The opening word is followed by a little pause, so the comma goes right after it.' },
    { id: 'where-first', ...CORRECT, tip: 'The first few words tell when or where. Put the comma right after them.', lines: [
      `${Q}|At noon, we had lunch.|At noon we, had lunch.|At, noon we had lunch.`,
      `${Q}|In the end, Rua won.|In the end Rua, won.|In, the end Rua won.`,
      `${Q}|Down the path, a hen ran.|Down the path a, hen ran.|Down, the path a hen ran.`,
      `${Q}|After tea, we played.|After tea we, played.|After, tea we played.`,
      `${Q}|On Sunday, Mia baked.|On Sunday Mia, baked.|On, Sunday Mia baked.`,
    ], whys: [
      '“At noon” tells when, and the comma comes right after it.',
      '“In the end” tells when, and the comma comes right after it.',
      '“Down the path” tells where, and the comma comes right after it.',
      '“After tea” tells when, and the comma comes right after it.',
      '“On Sunday” tells when, and the comma comes right after it.',
    ] },
  ],
};
