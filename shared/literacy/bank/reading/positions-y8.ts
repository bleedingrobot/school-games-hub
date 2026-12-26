import type { BankSkill } from '../bank';

/** RS.Y8.CRA.CTX.P1: Comparing positions */
export const POSITIONS_Y8: BankSkill = {
  id: 'positions-y8',
  help: { title: 'Same thing, two views', steps: ['Name the one thing that both texts are about.', 'Ask how each text wants you to see it.', 'Ask who made each text, and what they know or want.'] },
  texts: {
    rowe: 'Text A: Old guidebook: Rowe’s Beach was discovered by Captain Rowe in 1868. ¶ Text B: Hapū information board: Our tūpuna fished from this beach for hundreds of years before Captain Rowe rowed ashore. They gave him dinner. They had already given the beach its name, Te Ara Moana.',
    shark: 'Text A: Film poster: SILENT. HUNGRY. HUNTING. This summer, stay out of the water! ¶ Text B: Aquarium sign: Meet the rig, a small shark. You may have eaten it as “lemon fish”, in batter. It feeds mostly on crabs and has flat teeth for crushing them. People are far more dangerous to rig than rig are to people.',
    town: 'Text A: Travel blog: There is nothing in Kōwhai Junction. One shop, one petrol pump, no signal. We were gone in ten minutes. ¶ Text B: Kiri, aged 12: The lady at the shop knows which pie I like. Our river has a rope swing. When our roof blew off, half the town turned up with hammers. Try staying for eleven minutes.',
    teens: 'Text A: Letter to a newspaper: Teenagers today do nothing but stare at their phones outside the supermarket. ¶ Text B: Community report: Each week, forty teenagers pack food parcels, coach junior touch and teach older people to make video calls. They plan it all on their phones, often outside the supermarket, where the van picks them up.',
    gulls: 'Text A: Café notice: BEWARE OF THE GULLS! They are thieves and a nuisance. ¶ Text B: Bird guide: The tarāpunga, or red-billed gull, lives around our coasts. At several of its big colonies, numbers have dropped. Yes, it steals chips. But we are the ones who leave them lying about, and gulls were here long before cafés.',
    hands: 'Text A: Poem: Grandma’s hands are maps of hills and seas, ¶ each line a road she walked to get to me. ¶ Text B: Magazine advert: Are your hands giving away your age? Don’t let them! Wipe away the years with new Silk-Glow cream.',
    rain: 'Text A: Radio host: More awful weather on the way, I’m afraid. It’s another miserable weekend of rain. ¶ Text B: Farmer’s diary, Saturday: Rain at last! I stood in the yard and let it soak me. The tank is singing, and the lambs will have grass again.',
    tama: 'Text A: News story: Brave Tama, 14, is an inspiration. In spite of his wheelchair, he smiles every day. ¶ Text B: Tama’s reply: I’m my team’s top scorer. You left that out. I don’t smile “in spite of” my chair. It’s how I get to the hoop first. Next time, ask me about basketball.',
  },
  types: [
    { id: 'what-b-does-to-a', ask: '', tip: 'Decide whether B backs A up, argues with it or adds to it.', lines: [
      'rowe: What does Text B do to Text A’s claim?|challenges it|supports it|repeats it',
      'shark: What does Text B do with the idea in Text A?|It turns it round|It makes it scarier|It gives proof of it',
      'town: What does Kiri do to the blog’s view?|shows what it missed|agrees with most of it|adds more complaints',
      'gulls: “Yes, it steals chips.” What is Text B doing with Text A’s view here?|accepting part of it|refusing all of it|accepting all of it',
      'tama: What does Tama’s reply do to the news story?|corrects its picture of him|thanks it for its kind words|adds more proof of its view',
    ] },
    { id: 'the-view-in-text-a', ask: '', tip: 'Look only at Text A. How does it want you to see things?', lines: [
      'teens: How does Text A show teenagers?|as lazy|as helpful|as lonely',
      'hands: How does Text A see the lines on old hands?|as signs of a full life|as a problem to fix|as a sign of illness',
      'rain: How does Text A show rain?|as bad news|as a relief|as a mystery',
      'rowe: Where does the beach’s story begin in Text A?|with a captain’s arrival|with a hapū fishing there|with the name Te Ara Moana',
      'shark: How does Text A show sharks?|as hunters to fear|as small crab-eaters|as animals in danger',
    ] },
    { id: 'the-view-in-text-b', ask: '', tip: 'Look only at Text B. How does it want you to see things?', lines: [
      'town: How does Text B show the town?|as a caring place|as an empty place|as a place to leave',
      'teens: How does Text B show teenagers’ phones?|as tools for helping|as a waste of time|as too hard to use',
      'gulls: How does Text B show the gulls?|as birds with troubles|as pests to get rid of|as pets to be fed',
      'hands: How does Text B show signs of age?|as something to hide|as something to honour|as something to laugh at',
      'tama: How does Tama want to be seen?|as a strong player|as a brave smiler|as an unlucky boy',
    ] },
    { id: 'words-that-take-sides', ask: '', tip: 'Find the word that does more than give a fact.', lines: [
      'rowe: Which word in Text A leaves out the people already there?|discovered|guidebook|beach',
      'teens: Which words in Text A make its claim unfair?|nothing but|their phones|the supermarket',
      'gulls: Which word in Text A makes the gulls sound like criminals?|thieves|nuisance|beware',
      'rain: Which words in Text B show joy?|The tank is singing|in the yard|the lambs',
      'tama: Which words from the news story bother Tama most?|in spite of|every day|top scorer',
    ] },
    { id: 'why-they-differ', ask: '', tip: 'Ask who is speaking, and what they know, need or want.', lines: [
      'teens: Why do the two texts differ so much?|A glanced, B looked into it|A is about another age group|B is about a different town',
      'hands: Why does Text B want you to dislike lined hands?|to sell a cream|to praise grandmothers|to give health advice',
      'rain: Why do the two speakers see the rain so differently?|One of them needs it|One is braver than the other|One lives in another country',
      'town: Why does Kiri see more in the town than the blogger does?|Kiri lives there|Kiri has a better phone|Kiri passed through slowly',
      'shark: Why does Text A make sharks seem frightening?|to sell a film|to keep swimmers safe|to protect the rig',
    ] },
    { id: 'what-is-left-out', ask: '', tip: 'What a text doesn’t say is part of its position.', lines: [
      'town: What does Text A leave out?|the people|the shop|the phone signal',
      'gulls: What does Text A leave out about the problem?|our own part in it|the stealing|the harm to cafés',
      'hands: What does Text B leave out about lined hands?|the life behind them|the age they show|the way to change them',
      'rain: What does Text A leave out?|who might want the rain|when the rain will come|how the host feels about it',
      'tama: What did the news story leave out?|Tama’s skill|Tama’s wheelchair|Tama’s age',
    ] },
    { id: 'what-both-accept', ask: '', tip: 'Even texts that disagree can share a fact.', lines: [
      'rowe: Which fact would both texts accept?|Rowe came to the beach|Rowe was the first one there|Rowe named it Te Ara Moana',
      'shark: What are both texts trying to shape?|how we feel about sharks|how we cook lemon fish|how we dive in summer',
      'town: Which fact would both writers accept?|The town is small|The town is friendly|The town is boring',
      'rain: Which fact would both speakers accept?|It is a wet weekend|The rain is welcome|The weekend is ruined',
      'hands: Which fact would both texts accept?|Hands change as we get older|Lines on hands are beautiful|Lines on hands should go',
    ] },
    { id: 'what-you-might-rethink', ask: '', tip: 'Let Text B send you back to Text A.', lines: [
      'rowe: Which question does Text B make you ask about Text A?|Who was really there first?|How big was the boat?|Is the beach safe?',
      'shark: After Text B, what might a reader of Text A rethink?|who should fear whom|what rig like to eat|where the film was made',
      'teens: After Text B, what might the letter writer rethink?|what the phones are for|where the supermarket is|who owns the van',
      'gulls: What might a café customer do after reading Text B?|clear away their chips|feed the gulls more often|chase the gulls away',
      'tama: How could the reporter write a better story next time?|begin with the basketball|say more about his smile|leave out Tama’s own words',
    ] },
  ],
};
