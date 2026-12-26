import type { BankSkill } from './bank';

export const FORMAL_CASUAL: BankSkill = {
  id: 'formal-casual',
  help: { title: 'Match your words to your reader', steps: ['Think about who will read it.', 'Formal is polite and careful, for people you do not know well.', 'Casual is relaxed, for friends and family.'] },
  types: [
    { id: 'start-formal', ask: '', tip: 'This reader is important or new to you. Choose the polite start.', lines: [
      'You are writing to the mayor. Which is the best start?|Dear Mayor|Hey there|Hi mate',
      'You are writing to your principal. Which is the best start?|Dear Principal|Yo!|What’s up?',
      'You are writing to a museum. Which is the best start?|Dear Sir or Madam|Hiya, museum people|Heya!',
      'You are writing to a new neighbour, Mrs Ward. Which is the best start?|Dear Mrs Ward|Hey you|Hi Wardy',
      'You are writing to the library manager. Which is the best start?|Dear Library Manager|Hey, book boss!|Howdy!',
    ] },
    { id: 'most-formal', ask: '', tip: 'Look for full words and polite asking, with no slang.', lines: [
      'Which one is the most formal?|May I please ask a question?|Got a quick question!|Hey, can I ask you something?',
      'Which one is the most formal?|Thank you for your help.|Cheers for that!|Thanks heaps!',
      'Which one is the most formal?|I am unable to attend.|Can’t make it, sorry!|Nah, I’m busy.',
      'Which one is the most formal?|Could you please reply soon?|Text me back!|Let me know, yeah?',
      'Which one is the most formal?|We were delighted to visit.|It was heaps of fun!|We had a blast!',
    ] },
    { id: 'most-casual', ask: '', tip: 'Which one sounds like chatting with a friend?', lines: [
      'Which one is the most casual?|Wanna come over?|Would you care to visit?|You are invited to visit.',
      'Which one is the most casual?|That was awesome!|That was most enjoyable.|I enjoyed that very much.',
      'Which one is the most casual?|Catch you later!|I await our next meeting.|Goodbye for now.',
      'Which one is the most casual?|No worries!|You are most welcome.|It was my pleasure.',
      'Which one is the most casual?|I’m starving!|I am rather hungry.|May I have some food?',
    ] },
    { id: 'end-friend', ask: '', tip: 'You know this person well. Choose a warm, relaxed ending.', lines: [
      'You are writing to a good friend. Which is the best ending?|See you soon!|Yours faithfully|Kind regards',
      'You are writing to your cousin. Which is the best ending?|Love from Mia|Yours faithfully|Yours sincerely',
      'You are sending a note to your best mate. Which is the best ending?|Catch ya!|Yours sincerely|With kind regards',
      'You are writing to your Nana. Which is the best ending?|Big hugs!|Yours faithfully|Respectfully yours',
      'You are writing to your pen pal and friend. Which is the best ending?|Write back soon!|Yours faithfully|I await your reply.',
    ] },
    { id: 'end-formal', ask: '', tip: 'This reader is not a close friend. Choose a polite ending.', lines: [
      'You are writing to the mayor. Which is the best ending?|Yours sincerely|Bye for now, mate|Love ya!',
      'You are writing to a company manager. Which is the best ending?|Kind regards|Catch ya!|Big hugs',
      'You are writing to the zoo keeper to ask for facts. Which is the best ending?|Yours faithfully|Later, gator!|Heaps of love',
      'You are writing to your principal. Which is the best ending?|Thank you for reading.|See ya!|Gotta go now!',
      'You are writing to the council about a park. Which is the best ending?|Yours sincerely|Cheers, dudes|Hugs and kisses',
    ] },
    { id: 'formal-word', ask: 'Which word is the most formal?', tip: 'Picture the word in a letter to someone important.', lines: [
      'We hope the __ will enjoy it.|children|kids|littlies',
      'Please __ us if you can come.|inform|tell|buzz',
      'We would like to __ your help.|request|grab|bag',
      'Did you __ my letter?|receive|get|nab',
      'The show was __.|excellent|cool|choice',
    ] },
    { id: 'reader', ask: 'Who is this most likely written to?', tip: 'Listen to how relaxed or careful the words are.', lines: [
      '“Hey! Wanna bike to the park after school?”|a close friend|the mayor|a museum manager',
      '“I am writing to request a class visit.”|a museum manager|your little brother|your best mate',
      '“Night night! Love you heaps.”|someone in your family|the city council|a shop manager',
      '“We respectfully ask you to fix the crossing.”|the city council|your cousin|your pet rabbit',
      '“Yo, that goal was epic!”|a team mate|the principal|a new adult neighbour',
    ] },
    { id: 'fix', ask: 'Which is the best formal way to say it?', tip: 'Swap the chatty words for polite, full ones.', lines: [
      '“Gimme a reply.”|Please send me a reply.|Reply, will ya?|Hurry up and reply.',
      '“Thanks a bunch!”|Thank you very much.|Ta heaps!|You rock!',
      '“Sorry I’m late, eh.”|I apologise for being late.|Oops, my bad!|Late again, ha!',
      '“Can we pop in?”|May we visit you?|Can we swing by?|We’re coming over!',
      '“The food was yum.”|The meal was delicious.|That feed was mean!|Yummo, great feed!',
    ] },
  ],
};
