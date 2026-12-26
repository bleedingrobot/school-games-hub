import type { BankSkill, BankType } from './bank';

const TAP = { ask: 'Tap the part that is wrong.' } satisfies Partial<BankType>;

export const MISTAKE_Y6: BankSkill = {
  id: 'mistake-y6',
  help: { title: 'Read slowly and check each part', steps: ['Read the whole sentence aloud.', 'Try each part on its own to see if it sounds right.', 'Check words that sound like other words.'] },
  types: [
    { id: 'pronoun', ...TAP, tip: 'Leave out the other person. Change “are” to “is” if you need to. Which word still sounds wrong?', lines: [
      '“Her and Ben went to the pool.”|Her|and Ben|went|to the pool',
      '“Me and Ana made a kite.”|Me|and Ana|made|a kite',
      '“Dad took Mia and I to the beach.”|I|Dad took|Mia and|to the beach',
      '“Him and Rua are in my team.”|Him|and Rua|are|in my team',
      '“The coach gave Sione and I a ball.”|I|The coach|gave Sione|a ball',
    ], whys: [
      'You would say “She went”, not “Her went”.',
      'You would say “I made a kite”, not “Me made a kite”.',
      'You would say “Dad took me”, not “Dad took I”.',
      'You would say “He is in my team”, not “Him is in my team”.',
      'You would say “gave me a ball”, not “gave I a ball”.',
    ] },
    { id: 'homophone', ...TAP, tip: 'One word sounds right but is spelled for a different meaning.', lines: [
      '“The dogs ate there dinner.”|there|The dogs|ate|dinner',
      '“Your going to love this book.”|Your|going|to love|this book',
      '“The hat is to big for me.”|to|The hat|big|for me',
      '“The cat licked it’s paw.”|it’s|The cat|licked|paw',
      '“We could here the waves all night.”|here|We could|the waves|all night',
    ], whys: [
      'The dinner belongs to the dogs, so it should be “their”.',
      'It means “You are going”, so it should be “You’re”.',
      'It means more than you need, so it should be “too”.',
      'The paw belongs to the cat, so it should be “its”, with no apostrophe.',
      'You hear with your ears, so it should be “hear”.',
    ], clues: [
      'Whose dinner is it? Check the spelling of the word that should show that.',
      'Try saying “You are” in its place. Does it still work?',
      'The spelling with two “o” letters means more than you need.',
      'Try saying “it is” in its place. Does it make sense?',
      'You listen with your ears. Which spelling has an ear inside it?',
    ] },
    { id: 'agreement', ...TAP, tip: 'Who is it really about? “Each of” and “one of” mean just one. Does the doing word match?', lines: [
      '“Each of the boys have a bike.”|have|Each|of the boys|a bike',
      '“The hens is in the garden.”|is|The hens|in|the garden',
      '“My sister like green apples.”|like|My sister|green|apples',
      '“One of my socks are missing.”|are|One|of my socks|missing',
      '“We was at the park on Sunday.”|was|We|at the park|on Sunday',
    ], whys: [
      '“Each” means one boy at a time, so it should be “has”.',
      '“The hens” means more than one, so it should be “are”.',
      '“My sister” is one person, so it should be “likes”.',
      'It is about “One” sock, so it should be “is”.',
      '“We” means more than one, so it should be “were”.',
    ] },
    { id: 'past', ...TAP, tip: 'Look for “have” or “had”. Does the doing word suit what you find? Try its other forms.', lines: [
      '“I seen a whale last week.”|seen|I|a whale|last week',
      '“Tama done his jobs before tea.”|done|Tama|his jobs|before tea',
      '“Yesterday Mia run all the way home.”|run|Yesterday|Mia|all the way home',
      '“We have ate all the plums.”|ate|We have|all|the plums',
      '“The bell had rang before we left.”|rang|The bell had|before|we left',
    ], whys: [
      'With no “have”, the past of “see” is “saw”.',
      'With no “has”, the past of “do” is “did”.',
      'It was yesterday, so “run” should be “ran”.',
      'After “have”, the right form of “eat” is “eaten”.',
      'After “had”, the right form of “ring” is “rung”.',
    ] },
    { id: 'apostrophe', ...TAP, tip: 'An apostrophe shows owning or missing letters, not more than one.', lines: [
      '“Two dog’s ran across the field.”|dog’s|Two|ran|across the field',
      '“I packed three apple’s for lunch.”|apple’s|I packed|three|for lunch',
      '“My friends bike is bright blue.”|friends|My|bike is|bright blue',
      '“We cant find the torch anywhere.”|cant|We|find the torch|anywhere',
      '“The shop sells fresh pie’s daily.”|pie’s|The shop|sells fresh|daily',
    ], whys: [
      'There are two dogs and nothing is owned, so “dogs” needs no apostrophe.',
      '“apples” just means more than one, so it needs no apostrophe.',
      'The bike belongs to my friend, so it needs an apostrophe: “friend’s”.',
      '“can’t” is short for “cannot”, so an apostrophe marks the missing letters.',
      '“pies” just means more than one pie, so it needs no apostrophe.',
    ] },
    { id: 'capital', ...TAP, tip: 'Check names, places, days and the word you use for yourself.', lines: [
      '“We are going to napier in May.”|napier|We are|going to|in May',
      '“My piano lesson is on tuesday.”|tuesday|My|piano lesson|is on',
      '“Last night i read two chapters.”|i|Last night|read|two chapters',
      '“Our friend hana lives by the sea.”|hana|Our friend|lives|by the sea',
      '“We swam in lake Taupō last summer.”|lake|We swam|in|last summer',
    ], whys: [
      'Napier is the name of a place, so it needs a capital.',
      'Tuesday is the name of a day, so it needs a capital.',
      'The word “I” is always a capital.',
      'Hana is a person’s name, so it needs a capital.',
      'Lake Taupō is the name of one lake, so “Lake” needs a capital too.',
    ] },
    { id: 'compare', ...TAP, tip: 'Check the words that compare. Is one of them doing a job twice, or the wrong way?', lines: [
      '“My tower is more taller than yours.”|more taller|My tower|than|yours',
      '“That was the most funniest joke.”|most funniest|That|was the|joke',
      '“Ana is the bestest singer in our class.”|bestest|Ana is|singer|in our class',
      '“This bag is more heavier than that one.”|more heavier|This bag|than|that one',
      '“Today is gooder than yesterday.”|gooder|Today|is|than yesterday',
    ], whys: [
      '“taller” already means more tall, so “more” is not needed.',
      '“funniest” already means the most funny, so “most” is not needed.',
      'The right word is “best”, which already means the most good.',
      '“heavier” already means more heavy, so “more” is not needed.',
      'We do not say “gooder”. The right word is “better”.',
    ] },
    { id: 'little-words', ...TAP, tip: 'Try: “a” or “an”? Two “no” words? Say “could’ve” in full. Do the small words match?', lines: [
      '“I would of come if I had known.”|of|I would|come|if I had known',
      '“She ate a orange after the game.”|a|She ate|orange|after the game',
      '“We don’t have no milk left.”|no|We|don’t have|milk left',
      '“Those is the ones I picked up.”|is|Those|the ones|I picked up',
      '“Sione put them books on the shelf.”|them|Sione put|books|on the shelf',
    ], whys: [
      'It should be “would have”. It only sounds like “of” when said fast.',
      '“orange” starts with a vowel sound, so it needs “an”.',
      '“don’t” already says “not”, so “no” should be “any”.',
      '“Those” means more than one, so it should be “are”.',
      'To point out which books, we say “those books”, not “them books”.',
    ] },
  ],
};
