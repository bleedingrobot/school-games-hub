import type { BankSkill } from '../bank';

/** RS.Y7.CMP.STR.P4: Purpose, with evidence */
export const PURPOSE_EVIDENCE_Y7: BankSkill = {
  id: 'purpose-evidence-y7',
  help: { title: 'Purpose and proof', steps: ['Ask what the author wants you to do, know or feel.', 'Find the words that prove it.', 'Look at how the text is set out: that is a clue too.'] },
  texts: {
    dunes: 'SAVE OUR DUNES ¶ Every shortcut over the dunes crushes the pīngao, the golden plant that holds the sand in place. Without it, the wind carries our beach into the streets. There is a boardwalk fifty steps away. Use it. ¶ Come along on Sunday at 10 and help us plant two hundred more.',
    worms: 'A worm farm in four steps ¶ 1. Tear damp newspaper into strips and line the tray. ¶ 2. Add a few handfuls of soil and your tiger worms. ¶ 3. Leave them alone for a few days to settle in. ¶ 4. Feed them small scraps. Go easy on onion and orange peel: worms dislike both.',
    film: 'The poster for the film Captain Kererū promises “non-stop laughs”. I counted two. The songs are fine, and my little sister loved the talking gumboot, but the story keeps stopping to explain itself. If you are six, go. If you are twelve, wait until it is free at the library.',
    tui: 'Tūī are clever mimics. As well as their own clicks, coughs and chimes, they can copy other birds, and some kept by people have even learned to say words. A few of their notes are too high for our ears. So if a tūī opens its beak and you hear nothing, keep watching: the song may not be over.',
    goat: 'Nobody had told the goat it was a wedding. It ate the flowers first, because they were nearest. Then it ate the list of speeches, which Uncle Pete later called the kindest thing an animal had ever done for him. By the time the cake came out, the goat was wearing a hat, and no one could say whose.',
    camp: 'Rainy holidays? Not at Kauri Flat Camp! Try the climbing wall, the mud slide and our famous hot chocolate. Only twelve places are left for July. (Please note: the pool is closed until spring, and lunches cost extra.) Book by Friday and bring a cousin for half price!',
    comics: 'Some adults say that children who read comics are not really reading. Really? On one page of a comic I follow two voices, spot a clue in a shadow and work out what happened between the pictures. That is hard work for a brain, even if it looks like fun. So, libraries, put comics on the shelf, right beside the novels.',
    hall: 'Dear families, ¶ Thank you for your patience while the hall roof was mended. We know that moving kapa haka to the car park in June was not easy, yet the group never missed a practice. The hall opens again on Monday. Please come and see it at the whānau breakfast. You have earned the pancakes. ¶ Ngā mihi, Ms Rangi, Principal',
  },
  types: [
    { id: 'main-purpose', ask: '', tip: 'Ask what the author most wants, start to finish.', lines: [
      'dunes: What is the author’s main purpose?|to protect the dunes|to sell tickets for a walk|to describe a day at the beach',
      'worms: What is the author’s main purpose?|to teach you how to do a job|to explain why worms matter|to persuade you to waste less',
      'film: What is the author’s main purpose?|to help you choose a film|to explain how films are made|to retell the whole story',
      'goat: What is the author’s main purpose?|to make you laugh|to explain how goats feed|to warn you about weddings',
      'hall: What is the author’s main purpose?|to thank families|to ask for money for the roof|to say practice is cancelled',
    ] },
    { id: 'best-evidence', ask: '', tip: 'Pick the words that prove the point, not just words you remember.', lines: [
      'tui: Which words best show that the author wants you to pay attention?|keep watching|clicks, coughs and chimes|copy other birds',
      'camp: Which words best show that the author wants you to hurry?|Only twelve places are left|Rainy holidays?|our famous hot chocolate',
      'comics: Which words best show that the author wants a change?|put comics on the shelf|it looks like fun|I follow two voices',
      'dunes: Which words best show that the author wants you to act?|help us plant|crushes the pīngao|holds the sand in place',
      'worms: Which words best show that this text gives instructions?|Tear damp newspaper|A worm farm|worms dislike both',
    ] },
    { id: 'how-it-is-built', ask: '', tip: 'Look at the order, the layout and the ending.', lines: [
      'film: How do the last two sentences help the reader?|They give advice by age|They give away the ending|They list the best songs',
      'tui: How is this text organised?|what we hear, then can’t hear|a problem, then how to fix it|one bird’s life, in order',
      'goat: How is this story built?|The trouble keeps growing|The ending is told first|Two guests take turns to speak',
      'camp: Why might the pool news be inside brackets?|to make it easy to miss|to show that it is a joke|to make it stand out more',
      'hall: Which part shows you what form this text takes?|the greeting and the sign-off|the news about the roof|the pancakes near the end',
    ] },
    { id: 'author-view', ask: '', tip: 'The author may not say it straight out. Look at the words chosen.', lines: [
      'dunes: What does the author think of shortcuts over the dunes?|They do real harm|They save useful time|They are fine on a Sunday',
      'tui: How does the author feel about tūī?|impressed|annoyed|worried',
      'goat: How does the author see the goat?|as a funny nuisance|as a danger to guests|as a sad, lost pet',
      'comics: What does the author think about reading comics?|It takes real thinking|It is just a bit of fun|It is better than novels',
      'hall: What does Ms Rangi think of the families?|They have put up with a lot|They should have helped more|They complain too much',
    ] },
    { id: 'why-those-words', ask: '', tip: 'Ask what the words make you think or feel.', lines: [
      'tui: Why does the author list “clicks, coughs and chimes”?|to show the range of sounds|to show the bird is unwell|to show it is copying machines',
      'camp: Why does the advert call its hot chocolate “famous”?|to make it sound special|to warn that it is costly|to prove that it won a prize',
      'comics: What does the question “Really?” do?|It challenges the adults|It asks the adults for facts|It shows the author is lost',
      'film: What is the effect of “I counted two”?|It pokes fun at the poster|It shows the film is short|It praises the two best songs',
      'worms: What do the words “Go easy on” tell you to do?|use only a little|use as much as you like|chop it up gently',
    ] },
    { id: 'what-it-wants-from-you', ask: '', tip: 'Think about what a reader would do or feel next.', lines: [
      'film: What would the reviewer tell a twelve-year-old?|Don’t pay to see it|See it on the first night|Go for the non-stop laughs',
      'goat: How does the author want you to feel?|amused|alarmed|sorry for the goat',
      'camp: What does the advert most want you to do?|book a place soon|wait for the pool to open|bring a packed lunch',
      'comics: What does the author want libraries to do?|treat comics like novels|buy fewer novels|keep comics for adults',
      'hall: What does Ms Rangi want families to do next?|visit the mended hall|help to fix the roof|meet in the car park',
    ] },
    { id: 'why-that-detail', ask: '', tip: 'Ask how the detail helps the author’s purpose.', lines: [
      'dunes: Why mention that the boardwalk is only fifty steps away?|It leaves people no excuse|It shows how big the dunes are|It shows the beach is tiny',
      'worms: Why does step 4 mention onion?|to keep the worms happy|to make the farm smell better|to help you plan a meal',
      'film: Why does the reviewer mention the little sister?|to be fair to the film|to show that she is wrong|to explain the story',
      'comics: Why does the author describe reading one page?|to back up the argument|to teach you how to draw|to retell a funny comic',
      'camp: Why does the advert mention a cousin?|to bring in more campers|to show it is family-owned|to say who runs the mud slide',
    ] },
    { id: 'what-they-would-add', ask: '', tip: 'Match the purpose and the tone.', lines: [
      'dunes: Which sentence would the author most likely add?|Feet can undo years of work.|The surf is best in the west.|Shortcuts save everyone time.',
      'worms: Which sentence would the author most likely add?|Keep the farm in the shade.|Worms are my favourite pets.|Everyone must own a worm farm!',
      'tui: Which sentence would the author most likely add?|Listen for one near you.|Stop feeding birds today!|Once, a tūī lost its hat.',
      'goat: Which sentence would the author most likely add?|The goat did not say sorry.|Goats eat grass and leaves.|Please fence in all goats.',
      'hall: Which sentence would the author most likely add?|You have been wonderful.|The roof cost us too much.|Practice must now stop.',
    ] },
  ],
};
