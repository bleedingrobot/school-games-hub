import type { BankSkill, BankType } from './bank';

const TAP = { ask: 'Tap the part that is wrong.' } satisfies Partial<BankType>;

export const MISTAKE_Y6: BankSkill = {
  id: 'mistake-y6',
  help: { title: 'Read slowly and check each part', steps: ['Read the whole sentence aloud.', 'Try each part on its own to see if it sounds right.', 'Check words that sound like other words.'] },
  types: [
    { id: 'pronoun', ...TAP, tip: 'Take the other person out. Would you still say it that way?', lines: [
      '“Her and Ben went to the pool.”|Her|and Ben|went|to the pool',
      '“Me and Ana made a kite.”|Me|and Ana|made|a kite',
      '“Dad took Mia and I to the beach.”|I|Dad took|Mia and|to the beach',
      '“Him and Rua are in my team.”|Him|and Rua|are|in my team',
      '“The coach gave Sione and I a ball.”|I|The coach|gave Sione|a ball',
    ] },
    { id: 'homophone', ...TAP, tip: 'One word sounds right but is spelled for a different meaning.', lines: [
      '“The dogs ate there dinner.”|there|The dogs|ate|dinner',
      '“Your going to love this book.”|Your|going|to love|this book',
      '“The hat is to big for me.”|to|The hat|big|for me',
      '“The cat licked it’s paw.”|it’s|The cat|licked|paw',
      '“We could here the waves all night.”|here|We could|the waves|all night',
    ] },
    { id: 'agreement', ...TAP, tip: 'Is it one or more than one? The doing word must match.', lines: [
      '“Each of the boys have a bike.”|have|Each|of the boys|a bike',
      '“The hens is in the garden.”|is|The hens|in|the garden',
      '“My sister like green apples.”|like|My sister|green|apples',
      '“One of my socks are missing.”|are|One|of my socks|missing',
      '“We was at the park on Sunday.”|was|We|at the park|on Sunday',
    ] },
    { id: 'past', ...TAP, tip: 'This has already happened. Check the doing word.', lines: [
      '“I seen a whale last week.”|seen|I|a whale|last week',
      '“Tama done his jobs before tea.”|done|Tama|his jobs|before tea',
      '“Yesterday Mia run all the way home.”|run|Yesterday|Mia|all the way home',
      '“We have ate all the plums.”|ate|We have|all|the plums',
      '“The bell had rang before we left.”|rang|The bell had|before|we left',
    ] },
    { id: 'apostrophe', ...TAP, tip: 'An apostrophe shows owning or missing letters, not more than one.', lines: [
      '“Two dog’s ran across the field.”|dog’s|Two|ran|across the field',
      '“I packed three apple’s for lunch.”|apple’s|I packed|three|for lunch',
      '“My friends bike is bright blue.”|friends|My|bike is|bright blue',
      '“We cant find the torch anywhere.”|cant|We|find the torch|anywhere',
      '“The shop sells fresh pie’s daily.”|pie’s|The shop|sells fresh|daily',
    ] },
    { id: 'capital', ...TAP, tip: 'Names of people, places and days start with a capital.', lines: [
      '“We are going to napier in May.”|napier|We are|going to|in May',
      '“My piano lesson is on tuesday.”|tuesday|My|piano lesson|is on',
      '“Last night i read two chapters.”|i|Last night|read|two chapters',
      '“Our friend hana lives by the sea.”|hana|Our friend|lives|by the sea',
      '“We swam in lake Taupō last summer.”|lake|We swam|in|last summer',
    ] },
    { id: 'compare', ...TAP, tip: 'Check the words that compare. Is one of them doing a job twice, or the wrong way?', lines: [
      '“My tower is more taller than yours.”|more taller|My tower|than|yours',
      '“That was the most funniest joke.”|most funniest|That|was the|joke',
      '“Ana is the bestest singer in our class.”|bestest|Ana is|singer|in our class',
      '“This bag is more heavier than that one.”|more heavier|This bag|than|that one',
      '“Today is gooder than yesterday.”|gooder|Today|is|than yesterday',
    ] },
    { id: 'little-words', ...TAP, tip: 'Look closely at the small words. One does not belong or is the wrong one.', lines: [
      '“I would of come if I had known.”|of|I would|come|if I had known',
      '“She ate a orange after the game.”|a|She ate|orange|after the game',
      '“We don’t have no milk left.”|no|We|don’t have|milk left',
      '“Those is the ones I picked up.”|is|Those|the ones|I picked up',
      '“Sione put them books on the shelf.”|them|Sione put|books|on the shelf',
    ] },
  ],
};
