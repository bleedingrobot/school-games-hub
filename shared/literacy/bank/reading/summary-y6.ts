import type { BankSkill } from '../bank';

/** RS.Y6.CMP.STR.P3: How an idea grows */
export const SUMMARY_Y6: BankSkill = {
  id: 'summary-y6',
  help: { title: 'Follow the idea', steps: ['Find the idea at the start.', 'Look for what makes it grow or change.', 'Compare the end with the start.'] },
  texts: {
    stream: 'Our stream used to be a place for old tyres. Then Room 9 pulled out eleven of them and planted flax along the bank. The next spring, someone saw an eel. Now families bring their lunch there, and a sign by the bridge says who looks after it: all of us.',
    swim: '“Sharks,” said Ioane, and he stayed on the sand. On Monday his cousin showed him how to float. On Wednesday he put his face under and saw a starfish. By Saturday he was the one calling from the water, “Come on, it’s only the sea!” while his cousin hunted for a towel.',
    grass: 'Our council liked its parks short and tidy. Then Dr Rao counted the insects. A patch that the mower had missed held five times as many as the lawn beside it. Now three parks have strips of long grass. Some neighbours grumbled, until the summer flowers came. Perhaps neat is not the same as healthy.',
    drum: 'Week one: my sticks fall on the floor. ¶ Week two: Dad gently shuts the door. ¶ Week five: a beat, a shaky one. ¶ Week eight: I play till day is done. ¶ Tonight Dad leaves the door ajar ¶ and strums along on his guitar.',
    phone: 'I used to think that our school’s phone ban was unfair. How would I message my friends? In the first week, lunch was quiet and awkward. Then somebody found a ball, and somebody else started a card game. I still miss my phone on the bus. At lunch, though, I forget to miss it.',
    bread: 'Bread starts with flour, water, salt and yeast. On its own, each one is plain. Mix them, and the yeast begins to feed and gives off tiny bubbles of gas. The dough traps the bubbles and swells. In the oven, heat sets it firm. Now cut a slice and look at the holes. Each one is a room that the yeast built.',
    rooster: 'Dear Mrs Kaur, ¶ When your roosters moved in next door, I wrote you a grumpy note about the noise. Then you left eggs on our step. My son named the loudest one Captain. Last week you were all away, and the mornings felt far too quiet. Please tell Captain that he is welcome to start at six.',
    race: 'Everyone said that Lupe should run the sprint. She was tall, so she must be fast. Lupe came last. In the long race, people stopped watching after lap two. By lap six she was in front. “Why didn’t you tell us?” they asked. “You never asked me,” said Lupe. “I’m not quick. I just don’t stop.”',
  },
  types: [
    { id: 'start-idea', ask: '', tip: 'Go back to the first two sentences and say the idea in your own words.', lines: [
      'stream: What was the stream like at the start?|a dumping place|a picnic spot|a home for eels',
      'grass: What did the council believe at first?|Short grass is best.|Long grass is full of life.|Parks need more flowers.',
      'phone: What does the writer think of the ban at first?|It isn’t fair.|It makes lunch more fun.|It should cover the bus too.',
      'rooster: How did the writer feel when the roosters arrived?|bothered|amused|lonely',
      'race: What did people believe about Lupe at the start?|Her height made her fast.|She would never give up.|She was best at long races.',
    ] },
    { id: 'turning-point', ask: '', tip: 'Find the first event that starts things moving a new way.', lines: [
      'stream: What starts the change at the stream?|Room 9 clears the tyres.|Someone puts up a sign.|Families come for lunch.',
      'swim: What first helps Ioane to change?|a floating lesson|a starfish|a lost towel',
      'grass: What makes the council think again?|an insect count|grumbles from neighbours|a broken mower',
      'phone: What starts to make lunchtimes better?|People begin to play.|The phones are given back.|The bus comes earlier.',
      'rooster: What starts to change the writer’s mind?|a gift of eggs|a grumpy note|a quiet week',
    ] },
    { id: 'end-idea', ask: '', tip: 'Read the last sentence again and ask where the idea has got to.', lines: [
      'swim: What is Ioane doing by the end?|leading the way|watching from the sand|looking for his towel',
      'drum: What does Dad’s open door tell us at the end?|He likes what he hears.|He wants the drums to stop.|He is about to go out.',
      'bread: What does the text help us to understand by the end?|what made the holes|why bread goes stale|who first baked bread',
      'rooster: What does the writer think of the crowing by the end?|It is worth having.|It should begin much later.|It is worse than ever.',
      'race: What do people know about Lupe by the end?|She can keep going.|She is a sprinter after all.|She doesn’t enjoy running.',
    ] },
    { id: 'shift', ask: '', tip: 'Put the start and the end side by side. What is different?', lines: [
      'stream: How does the stream change across the whole text?|from neglected to cared for|from busy to forgotten|from clean to dirty',
      'swim: What shift runs through the whole story?|Fear turns into confidence.|A friend turns into a rival.|A calm sea turns rough.',
      'drum: What changes from week one to tonight?|Noise turns into music.|Dad grows more annoyed.|The drummer loses interest.',
      'bread: How does the idea grow across this text?|Plain things make a new thing.|A good loaf slowly goes bad.|One hard job gets easier.',
      'race: What really changes from start to end?|what people think of Lupe|how tall Lupe is|how fast Lupe can sprint',
    ] },
    { id: 'best-summary', ask: '', tip: 'A good summary covers the beginning, the change and the end.', lines: [
      'grass: Which is the best summary of the whole text?|A fact changed people’s minds.|Neighbours like tidy parks.|Dr Rao mows three parks.',
      'drum: Which is the best summary of the whole poem?|Practice slowly pays off.|Drums are too loud for a home.|Dad teaches the guitar.',
      'phone: Which is the best summary of the whole text?|A doubter sees a good side.|A ban makes a writer angrier.|Friends stop talking at lunch.',
      'bread: Which is the best summary of the whole text?|Small parts make a loaf rise.|Salt makes the dough swell.|Bread is best cut thin.',
      'race: Which is the best summary of the whole story?|People judged Lupe too soon.|Lupe trained and got quicker.|Tall runners win every race.',
    ] },
    { id: 'connect', ask: '', tip: 'Ask what the later part does to the earlier part: add, answer or turn it around?', lines: [
      'grass: How does the insect count connect to the first sentence?|It challenges it.|It repeats it.|It gives an example of it.',
      'drum: How does Dad’s door tonight connect to his door in week two?|It shows a new feeling.|It shows the same feeling.|It shows that he forgot.',
      'phone: Why does the writer still mention the bus near the end?|to show that some loss remains|to show that the ban failed|to complain about the driver',
      'bread: How does the last sentence connect to the bubbles?|It shows what they became.|It warns that they do harm.|It says how to stop them.',
      'rooster: How does the quiet week connect to the grumpy note?|It turns the complaint around.|It adds one more complaint.|It shows that the note worked.',
    ] },
    { id: 'message', ask: '', tip: 'Ask what the whole text, not one sentence, has been building up to.', lines: [
      'stream: What message has built up by the end?|Shared care changes a place.|Signs stop people littering.|Only experts can fix a stream.',
      'swim: What message has built up by the end?|Small steps can beat a fear.|It is safer to stay on shore.|It is best to learn alone.',
      'drum: What message has built up by the end?|Keep at it.|Play more quietly.|Choose an easier hobby.',
      'phone: What message has built up by the end?|A loss can bring a gain.|Rules never suit anybody.|Friends need phones to talk.',
      'race: What message has built up by the end?|Don’t judge by looks.|Always aim for first place.|Tall people should sprint.',
    ] },
    { id: 'leave-out', ask: '', tip: 'Take the detail away. If the main idea still stands, a summary can skip it.', lines: [
      'stream: Which detail could a short summary best leave out?|the number of tyres|the class clean-up|the way people use it now',
      'swim: Which detail could a short summary best leave out?|the missing towel|the fear at the start|the help from a cousin',
      'grass: Which detail could a short summary best leave out?|Dr Rao’s name|the insect count|the strips of long grass',
      'bread: Which detail could a short summary best leave out?|that there is salt in it|that the yeast makes gas|that the dough traps bubbles',
      'rooster: Which detail could a short summary best leave out?|the rooster’s name|the first complaint|the change of heart',
    ] },
  ],
};
