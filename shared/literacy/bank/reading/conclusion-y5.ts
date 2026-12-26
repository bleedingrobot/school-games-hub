import type { BankSkill } from '../bank';

/** RS.Y5.CMP.STR.P4: The author’s message */
export const CONCLUSION_Y5: BankSkill = {
  id: 'conclusion-y5',
  help: { title: 'What does the author want you to think?', steps: ['Look at what changes, and at the ending.', 'Ask what the details add up to.', 'Check your message fits the whole text.'] },
  texts: {
    totara: 'Old Mr Paki planted a row of tōtara by the creek. “You’ll never sit in their shade,” said his neighbour. “No,” said Mr Paki, and he dug the next hole. Sixty years later, a girl leaned on a trunk, opened her lunch, and wondered who to thank.',
    boots: 'Kauri had the newest boots in the team and told everyone the price. Sina wore her brother’s old pair, with tape on one toe. On Saturday the field was so muddy that you couldn’t tell whose boots were whose. You could tell who had been to practice.',
    buttons: 'Each time the twins fought, Aunty Vai put a button in a jar. Each time one helped the other, she took one out. In March the jar was nearly full. In June, Aunty Vai washed it out. “I can use this for jam now,” she said.',
    wrapper: 'It’s only one wrapper, you think. So does the next person. So do the next ninety-eight. By evening the tide has all one hundred of them, and a gull is feeding one to her chick. ¶ There is a bin by the car park. It is forty steps away.',
    sunset: 'We climbed to see the sunset glow. ¶ Dad said, “Hold still! One more. Let’s go.” ¶ He got the shot. He got it right. ¶ He missed the colours and the light. ¶ I’ve got no picture on a screen. ¶ Ask me. I’ll tell you what I’ve seen.',
    tables: 'The whole street grumbled that nobody talked any more. One night Mrs Ioane carried her table out to the footpath and ate her dinner there. The next night there were three tables. By Friday there was a long row of them, and somebody had brought a guitar.',
    stars: 'Dev could name every star, and he made sure we knew it. Then Grace asked him what the small smudge was. Dev opened his mouth. He shut it again. “I don’t know,” he said. “Let’s find out.” It was the best night of the whole camp.',
    park: 'The sign said NO DOGS, NO BALLS, NO BIKES, NO NOISE. The park was very neat and very empty. Last spring, the council took the sign down. Now the grass is worn, the seats are scratched, and children laugh as they wait for a turn on the swing.',
    rock: 'Koro and I caught nine fish. He put four back. “But they’re big enough to keep!” I said. “There are five of us for tea,” said Koro. The next summer we went back to the same rock. The fish were still there, and so were we.',
    bruno: 'Nobody wanted Bruno. He had one ear and a growl like gravel. Tess sat by his cage every day and read to him. In week two, the growl stopped. In week three it was back, but only when strangers came too close to Tess.',
  },
  types: [
    { id: 'the-message', ask: '', tip: 'The message is bigger than the story.', lines: [
      'totara: What is the author’s message?|Do good for those to come.|Plant trees that grow fast.|Listen to your neighbours.',
      'buttons: What is the author’s message?|Kindness can undo a quarrel.|Never fight in the kitchen.|Buttons are worth saving.',
      'sunset: What is the author’s message?|Stop and enjoy the moment.|Take more than one photo.|Let Dad go up the hill first.',
      'stars: What is the author’s message?|It’s fine not to know it all.|Learn the name of every star.|Always have an answer ready.',
      'park: What is the author’s message?|A park is there to be used.|A park needs lots of rules.|A park must be kept neat.',
    ] },
    { id: 'best-proof', ask: '', tip: 'Which words carry the message?', lines: [
      'boots: Which words best show what really counts in the game?|“who had been to practice”|“the newest boots”|“told everyone the price”',
      'wrapper: Which words best show that small bits of litter add up?|“all one hundred of them”|“by the car park”|“forty steps away”',
      'sunset: Which words best show what the photo cost Dad?|“He missed the colours”|“He got it right”|“We climbed to see”',
      'tables: Which words best show that one person’s idea was spreading?|“there were three tables”|“ate her dinner there”|“nobody talked any more”',
      'rock: Which words best show why Koro kept only some of the fish?|“five of us for tea”|“big enough to keep”|“the same rock”',
    ] },
    { id: 'author-disagrees', ask: '', tip: 'Which idea does the text argue against?', lines: [
      'boots: Which idea would the author disagree with?|You need costly gear to play.|Practice makes a difference.|Old boots can do the job.',
      'wrapper: Which idea would the author disagree with?|One wrapper does no harm.|Litter can hurt birds.|Using a bin is easy.',
      'sunset: Which idea would the author disagree with?|A photo beats really looking.|Memories are worth having.|Sunsets are worth a climb.',
      'park: Which idea would the author disagree with?|The neatest park is the best.|Children should have fun.|Too many rules can spoil fun.',
      'bruno: Which idea would the author disagree with?|A growly dog is a bad dog.|Trust takes time.|Quiet company can help.',
    ] },
    { id: 'turning-point', ask: '', tip: 'Find the moment when things start to change.', lines: [
      'tables: Which moment starts the change?|Mrs Ioane eats outside.|The street grumbles.|Somebody brings a guitar.',
      'stars: Which moment shows that Dev has changed?|He says “I don’t know”.|He names all the stars.|He has his best night.',
      'park: Which moment starts the change?|The sign comes down.|The seats get scratched.|The park is neat and empty.',
      'rock: Which moment makes the child stop and question?|Koro puts four fish back.|They catch nine fish.|They go back in summer.',
      'bruno: Which moment starts the change in Bruno?|Tess begins to read to him.|Strangers come too close.|Nobody wants to take him.',
    ] },
    { id: 'what-they-learn', ask: '', tip: 'Look at how they are different by the end.', lines: [
      'buttons: What have the twins learned by June?|to help more and fight less|to put buttons in the jar|to make their own jam',
      'sunset: What does the speaker have that Dad doesn’t?|a clear memory of the sunset|a better camera than Dad’s|a photo of the whole sky',
      'stars: What does Dev find out?|Finding out together is fun.|Showing off wins friends.|Grace knows more than he does.',
      'rock: What does the child most likely understand by the end?|why Koro put fish back|how to catch bigger fish|how to find the best rock',
      'bruno: What has Bruno learned?|to trust Tess|to like strangers|to never growl',
    ] },
    { id: 'what-the-ending-says', ask: '', tip: 'The last line often holds the message.', lines: [
      'totara: What does the ending suggest about Mr Paki’s work?|It helped a stranger.|It was finished by the girl.|It was a waste of his time.',
      'buttons: What does the empty jar suggest?|The twins get on better now.|Aunty Vai has given up.|The buttons were stolen.',
      'wrapper: What does “It is forty steps away” suggest?|You have no excuse.|The bin is too far to walk to.|The beach needs more bins.',
      'rock: What does “The fish were still there” suggest?|Taking less leaves more.|The fish were too small.|No one else goes fishing.',
      'bruno: What does the growl in week three suggest?|Bruno wants to protect Tess.|Bruno is tired of stories.|Bruno is cross with Tess.',
    ] },
    { id: 'author-admires', ask: '', tip: 'Think about who comes out best in the text.', lines: [
      'totara: Who would this author admire most?|someone who thinks ahead|someone who wants quick wins|someone who sits in the shade',
      'boots: Who would this author admire most?|a player who trains hard|a player with the best boots|a player who stays clean',
      'wrapper: Who would this author admire most?|someone who walks to the bin|someone who feeds the gulls|someone who drops only one',
      'tables: Who would this author admire most?|someone who goes first|someone who waits to be asked|someone who complains',
      'stars: Who would this author admire most?|someone who likes to wonder|someone who is always right|someone who hides a mistake',
    ] },
    { id: 'stands-for', ask: '', tip: 'Ask what the thing means in this story.', lines: [
      'totara: What do the trees stand for in this story?|a gift to the future|a broken promise|an old argument',
      'boots: What does the mud do in this story?|It makes the boots look equal.|It makes Kauri play better.|It makes Sina’s boots split.',
      'buttons: What does a button in the jar stand for?|a fight|a kind act|a pot of jam',
      'tables: What does the long row of tables stand for?|neighbours coming together|neighbours trying to show off|neighbours moving away',
      'park: What does the worn grass stand for in this story?|a park people enjoy|a park nobody visits|a park with too many rules',
    ] },
  ],
};
