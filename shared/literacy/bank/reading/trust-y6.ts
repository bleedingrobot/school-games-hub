import type { BankSkill } from '../bank';

/** RS.Y6.CRA.CTX.P2: Can I trust it? */
export const TRUST_Y6: BankSkill = {
  id: 'trust-y6',
  help: { title: 'Who, why, and can I trust it?', steps: ['Find out who made it.', 'Ask what they get out of it.', 'See if someone else, with nothing to gain, says the same.'] },
  texts: {
    shoes: 'From the website of Zoomers, a shoe company: ¶ “Run 50% faster in Zoomers! Our own tests prove it. Nine out of ten of our customers love them. Buy two pairs before midnight and save. Click the gold button now!”',
    huia: 'From a museum’s website: ¶ “The huia was a bird of the North Island forests. The last sighting that most experts accept was in 1907. This page was written by our bird curator and checked in March this year. See the list of sources below.”',
    juice: 'A video by a gamer called MegaMoth: ¶ “This juice makes you smarter! I drank one, and then I won three games. The juice company sent me a free box, so thanks, team! Use my special code when you buy some.”',
    chat: 'A message passed around a class chat: ¶ “URGENT!!! School is shut tomorrow because of a giant leak. My friend’s cousin heard it from someone. Send this to everybody before 8 o’clock tonight or they will miss out!”',
    road: 'From a city council’s website, updated at 7.10 this morning: ¶ “Hill Road is closed because of a slip. Our crews are there now. Please use Bay Road instead. The next update will be at 9.00. Phone us if you see another slip.”',
    bugs: 'From a blog called Ben’s Bug Corner: ¶ “I’m ten and I love wētā. I watched one in our woodpile for a week and drew it every night. It always came out after dark. I think it was eating leaves, but I’m not sure. Do you know? Tell me below!”',
    shark: 'Posted yesterday by an account with no name: ¶ “Shark as big as a bus swims up our river! Look at this photo!” ¶ The top comment says, “I have seen this picture before. It was made on a computer for a film. Here is a link to the film.”',
    cafe: 'A review of the Pine Tree Café, by a user called PineTreeOwner: ¶ “Best scones in the country! Every other café in town is awful. I am here every single day, and you should be too. Five stars!”',
  },
  types: [
    { id: 'who-made', ask: '', tip: 'Look above and around the message for a name, a job or a group.', lines: [
      'shoes: Who tested the shoes?|the people who sell them|a group of doctors|a school running club',
      'huia: Who wrote this page?|someone who studies birds|someone who sells birds|a visitor to the museum',
      'bugs: Who made this page?|a child with a hobby|a trained insect scientist|a pest control company',
      'shark: What do we know about the person who posted the photo?|nothing|They make films.|They are a shark expert.',
      'cafe: Who most likely wrote this review?|someone who runs the café|a first-time visitor|a cook at another café',
    ] },
    { id: 'why-made', ask: '', tip: 'Ask what the maker hopes will happen next.', lines: [
      'juice: Why was this video most likely made?|to help sell juice|to teach people a game|to give health advice',
      'chat: Why does the message say “before 8 o’clock tonight”?|to make people hurry|to say when school opens|to say when the leak began',
      'road: Why did the council put this on its website?|to help people get around|to sell maps of the city|to get visitors to Hill Road',
      'shark: Why might someone post this without checking it?|to get lots of attention|to help a scientist|to sell tickets for a bus',
      'cafe: Why does the writer run down the other cafés?|to win their customers|to help them to improve|to report a health problem',
    ] },
    { id: 'how-far', ask: '', tip: 'Trust isn’t only yes or no. It can be “yes”, “maybe” or “not yet”.', lines: [
      'shoes: How far should you trust the claim “50% faster”?|not until others test it|fully, as tests prove it|fully, as customers love them',
      'huia: How far should you trust the date 1907?|well, as an expert wrote it|not at all, as it is online|only if a friend agrees',
      'chat: How far should you trust this message?|not until the school says so|fully, as it is urgent|fully, as a cousin heard it',
      'road: It is 7.15 a.m. How far should you trust that Hill Road is closed?|well, as it was just updated|not at all, as roads reopen|only if you see it yourself',
      'bugs: How should you treat Ben’s idea about what the wētā ate?|as a careful guess|as a proven fact|as a joke',
    ] },
    { id: 'warning-sign', ask: '', tip: 'Watch for rush, big claims, no name, or something to sell.', lines: [
      'shoes: Which is the biggest warning sign here?|It rushes you to buy.|It names the company.|It is about running.',
      'juice: Which is the biggest warning sign here?|the free box|the three games|the gamer’s odd name',
      'chat: Which is the biggest warning sign here?|The news is third-hand.|It is about a school.|It was sent to a class.',
      'shark: Which is the strongest sign that the photo isn’t real?|It came from a film.|It was posted yesterday.|It shows a river.',
      'cafe: Which is the biggest warning sign here?|the writer’s user name|the mention of scones|the name of the café',
    ] },
    { id: 'check-next', ask: '', tip: 'Pick a source that would know, and that has nothing to gain.', lines: [
      'shoes: Where could you best check the claim about speed?|a test by someone else|the company’s next advert|a shop that sells Zoomers',
      'huia: Where could you best check the 1907 date again?|a book by another bird expert|a story about a magic huia|a shop with bird posters',
      'chat: Where should you look to find out if this is true?|the school’s own website|the same class chat|the friend’s cousin',
      'bugs: Where could Ben best find out what wētā eat?|an insect expert’s book|a cartoon about a wētā|a poll of his classmates',
      'shark: What is the best way to check this photo?|find where it first came from|count how many people liked it|ask the account if it is real',
    ] },
    { id: 'good-sign', ask: '', tip: 'Good signs are things you can check: a source, a date, an honest “I don’t know”.', lines: [
      'huia: Which is the best reason to trust this page?|It lists its sources.|It is about a rare bird.|It is easy to read.',
      'juice: Which words are honest about why MegaMoth might take the company’s side?|sent me a free box|I won three games|makes you smarter',
      'road: Which part helps you to know that the news is fresh?|the time at the top|the name of the road|the request to phone',
      'bugs: What shows that Ben is careful with his facts?|He says when he isn’t sure.|He says how old he is.|He says that he loves wētā.',
      'shark: Which part of this helps you most to judge the photo?|the top comment|the size of the shark|the word “yesterday”',
    ] },
    { id: 'claims', ask: '', tip: 'Sort what someone saw, what they proved and what they only think.', lines: [
      'shoes: Which claim most needs a test by someone from outside the company?|You will run faster.|You will save on two pairs.|The sale stops at midnight.',
      'juice: Why don’t three wins prove that the juice works?|Skill could be the reason.|The games were too short.|The juice was free.',
      'road: Which part is most likely to be out of date tomorrow?|which roads are closed|what the council’s job is|what caused the slip',
      'bugs: Which of these did Ben see for himself?|It came out after dark.|It fed on leaves.|It lived for only a week.',
      'cafe: Which part is only an opinion?|the scones are the best|there are other cafés in town|the writer is there every day',
    ] },
    { id: 'what-next', ask: '', tip: 'Slow down first. Then choose the step that helps you to be sure.', lines: [
      'huia: You use this page in a project. What should you write down as well?|where you found the fact|how long the page is|which colours the site uses',
      'juice: Your friend wants this juice after the video. What is the best advice?|Look for facts from others.|Use the code while it lasts.|Win some more games first.',
      'chat: What should you do with this message first?|check it, and don’t pass it on|send it on, just to be safe|stay at home tomorrow',
      'road: It is now 9.15 a.m. What should you do before you set out?|look for the new update|trust the news from 7.10|drive up Hill Road to see',
      'cafe: What would give you a fairer idea of this café?|reviews by many visitors|a longer post by this user|a chat with its owner',
    ] },
  ],
};
