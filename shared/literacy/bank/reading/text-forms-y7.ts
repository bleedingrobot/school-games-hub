import type { BankSkill } from '../bank';

/** RS.Y7.CMP.TXT.P1: Text forms and purpose */
export const TEXT_FORMS_Y7: BankSkill = {
  id: 'text-forms-y7',
  help: { title: 'What is it, and what is it for?', steps: ['Look at how it is set out.', 'Notice who is speaking, and to whom.', 'Ask what the writer wants it to do.'] },
  texts: {
    seal: 'SLEEPY SEAL STOPS TRAFFIC ¶ Drivers in Seaview waited forty minutes yesterday when a young seal fell asleep on the main road. ¶ “It looked very comfortable,” said bus driver Tina Moana. ¶ Rangers moved the seal to a quiet beach. It was not hurt, and neither was anyone else.',
    pantry: 'A kitchen. Night. A torch moves in the dark. ¶ JONAH: (whispering) Is it still there? ¶ PIP: It’s in the pantry. I can hear it crunching. ¶ (The light snaps on. GRAN steps out of the pantry, holding a biscuit.) ¶ GRAN: Can I help you two?',
    council: 'Student council, 4 March ¶ Present: Aroha, Dev, Lily, Mr Tūī ¶ 1. Shade sails. Dev has found two prices. The cheaper one is $900. ¶ 2. Mufti day. Agreed: Friday of week 6. ¶ Action: Lily to make posters by Monday. ¶ Closed at 1.20 p.m.',
    bench: 'Good morning, everyone. Thank you for giving up your break to listen to me. Put up your hand if you have ever eaten lunch alone. Now look around. That is nearly all of us. So here is my promise. If you choose me on Friday, we will have a buddy bench by the end of term two. Thank you.',
    lantern: 'The Lantern Thief ¶ Four stars out of five ¶ The story is set on a boat that is also a night market, and the first chapters rush along like the river. I guessed the thief too early, which was a pity, but the last page still made me gasp. If you are ten or older and like puzzles, borrow it this weekend.',
    custard: 'Tuesday 9 June ¶ I am never speaking to Kahu again. I told one person about the surprise, ONE, and by lunchtime even the caretaker knew. ¶ Later: All right, I am speaking to Kahu. We both said sorry. I have promised to pay for the custard. I am not going to write about the custard.',
    ice: 'Aim: To find out whether salt changes how fast ice melts. ¶ Equipment: two ice cubes the same size, two saucers, salt, a timer. ¶ Method: 1. Put one cube on each saucer. 2. Sprinkle salt on one cube only. 3. Time how long each cube takes to melt. ¶ Results: The salted cube melted first.',
    cans: 'To the Editor ¶ I walk along Marsh Track every day. In the past month I have picked up nineteen drink cans. There is not one bin on the whole track. Surely the council can spare two? Until then, readers, please carry your rubbish home. ¶ R. Singh, Eastbrook',
    frog: 'Long ago, Frog had a fine, long tail, and he never stopped talking about it. One day he was boasting so loudly that he did not hear the garden gate swinging shut behind him. Snap! That is why frogs have no tails, and why they still sit by the pond at night, calling, “Look! Look! Look!”',
  },
  types: [
    { id: 'name-form', ask: '', tip: 'Look at the layout and the first line before you decide.', lines: [
      'seal: What form of text is this?|a news report|an advertisement|a diary entry',
      'council: What form of text is this?|minutes of a meeting|a letter to parents|a class timetable',
      'ice: What form of text is this?|a science report|a recipe|a weather report',
      'cans: What form of text is this?|a letter to a newspaper|a letter to a friend|a warning sign',
      'frog: What form of text is this?|a traditional-style tale|a page from a nature guide|a news report',
    ] },
    { id: 'purpose', ask: '', tip: 'Ask what would go wrong if nobody had written it.', lines: [
      'council: What is the main purpose of this text?|to record what was decided|to persuade people to come|to complain about prices',
      'bench: What is the main purpose of this text?|to win votes|to thank a helper|to teach a game',
      'lantern: What is the main purpose of this text?|to help people choose a book|to teach people about boats|to retell the whole story',
      'ice: What is the main purpose of this text?|to share what a test showed|to get people to buy salt|to tell an exciting story',
      'frog: What is the main purpose of this text?|to entertain|to give pet care tips|to report an accident',
    ] },
    { id: 'clue', ask: '', tip: 'Choose the clue that this form nearly always has.', lines: [
      'seal: Which clue best shows that this is a news report?|a headline above the facts|a sleepy animal|a quiet beach',
      'pantry: Which clue best shows that this is a playscript?|a name before each speech|a kitchen at night|a joke about a biscuit',
      'bench: Which words best show that this is spoken aloud to a group?|Put up your hand|the end of term two|here is my promise',
      'custard: Which clue best shows that this is a diary entry?|private thoughts under a date|a friend who can’t keep quiet|a surprise that goes wrong',
      'cans: Which clue best shows the form of this text?|the greeting and the name|the number of cans|the name of the track',
    ] },
    { id: 'reader', ask: '', tip: 'Ask who would be holding this, and why.', lines: [
      'pantry: Who would use this text most?|actors learning their lines|shoppers buying biscuits|cooks tidying a pantry',
      'council: Who would find this text most useful?|members who missed the meeting|visitors looking for a map|shops that print posters',
      'bench: Who is this text meant for?|pupils who can vote|builders who make benches|new teachers',
      'lantern: Who is the writer mainly speaking to?|readers who enjoy puzzles|people who shop at night|parents of very young children',
      'custard: Who did the writer most likely have in mind?|only the writer|everyone at school|the caretaker',
    ] },
    { id: 'why-not', ask: '', tip: 'Two forms can look alike. Find the thing that only one of them does.', lines: [
      'seal: What makes this a news report and not a diary entry?|The writer stays out of it.|It tells what happened.|It has an animal in it.',
      'lantern: What makes this a review and not an advertisement?|It points out a weak spot.|It gives the book’s title.|It tells you to read the book.',
      'custard: What makes this a diary entry and not a letter?|It isn’t sent to anyone.|It has a date.|It mentions a friend.',
      'cans: What makes this a letter to the editor and not a news report?|It gives a personal opinion.|It names a real problem.|It has a number in it.',
      'frog: What makes this a tale and not an information text?|Its reason is made up.|It is about an animal.|It mentions a pond.',
    ] },
    { id: 'next-part', ask: '', tip: 'Work out the form first, then ask what usually comes next in it.', lines: [
      'seal: What would fit best as the next part of this text?|a comment from a ranger|a list of what you need|a rhyme about the sea',
      'pantry: What would fit best as the next part of this text?|JONAH: (gasping) Gran!|Dear Gran, I am sorry.|Step 1. Open the biscuits.',
      'council: What would fit best in this text, before the closing time?|3. Lost property.|Once, there was a sail.|Yours sincerely, Dev',
      'bench: What would fit best just before the final “Thank you”?|So please, vote for me.|The bench is 2 metres long.|The End',
      'ice: Which heading would most likely come next?|Conclusion|Characters|Chapter Two',
    ] },
    { id: 'where-found', ask: '', tip: 'Picture the place where people would look for a text like this.', lines: [
      'seal: Where would you most likely find this text?|in a local newspaper|in a book of fairy tales|in a road rules handbook',
      'lantern: Where would you most likely find this text?|in a library magazine|on page one of the book|in a guide to boat safety',
      'custard: Where would you most likely find this text?|in a private notebook|on the staffroom wall|in the school newsletter',
      'cans: Where would you most likely find this text?|on a newspaper’s opinion page|on a post beside Marsh Track|in the writer’s diary',
      'frog: Where would you most likely find this text?|in a book of folk tales|in a science magazine|in a pet shop leaflet',
    ] },
    { id: 'change-form', ask: '', tip: 'Keep the same events, but think how the new form would say them.', lines: [
      'pantry: If Pip wrote this as a diary entry, which line would fit?|I could hear it crunching.|I was holding a biscuit.|PIP: (scared) What is it?',
      'council: If this became a poster for pupils, which line would fit best?|Mufti day! Friday of week 6!|Closed at 1.20 p.m.|Present: Aroha, Dev, Lily',
      'custard: If this became a news report, which headline would fit best?|SURPRISE IS OUT BY LUNCHTIME|CARETAKER PLANS A PARTY|FRIENDS NEVER SPEAK AGAIN',
      'ice: If this became a set of instructions only, which part would be cut?|Results|Method|Equipment',
      'frog: If this became a playscript, which line would fit best?|FROG: What a fine tail I have!|Frog had a fine, long tail.|Aim: To measure Frog’s tail.',
    ] },
  ],
};
