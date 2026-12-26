import type { BankSkill } from '../bank';

/** RS.Y8.CMP.STR.P4: What the evidence adds up to */
export const CONCLUSION_Y8: BankSkill = {
  id: 'conclusion-y8',
  help: { title: 'Adding up the evidence', steps: ['Collect details from the start, the middle and the end.', 'Ask why the author chose to put them side by side.', 'Pick the view that all of them support.'] },
  texts: {
    screen: 'The new screen at Riverside School is five metres wide. It can flash, play music and show a dancing kiwi. From the front row you can read the score easily. You can also see into Room 3, where two buckets stand under a brown patch on the ceiling, and where the lesson stops whenever it rains.',
    max: 'Max the Labrador had a bath, a bow tie and a birthday cake with candles last Sunday. His owner, Lou, posted forty photos of the day. In every one of them, Max is looking the same way: past the camera, at the new ball on the table. In the last photo it is getting dark, and the ball is still in its packet.',
    bay: 'The brochure calls Whale Bay “untouched”. We reached it by a wide new road, parked beside four hundred cars and queued for twenty minutes to take a photo of the empty beach. It is a lovely photo. You just have to hold the camera quite high.',
    ahmed: 'The clock in Mr Ahmed’s classroom has been wrong since March, and there is usually ink on his tie. When a small boy came in to show him a beetle, Mr Ahmed got down on the floor, put on his glasses and asked it how its day had been. The class crowded round. The bell rang. Nobody seemed to hear it.',
    shirt: 'The T-shirt cost five dollars. Someone grew the cotton. Someone spun it, someone sewed the sleeves, and a ship carried it across an ocean. I have worn it twice. It is in the drawer with eleven others, and this morning I told Dad I had nothing to wear.',
    plant: '“The river has never been cleaner,” said the factory manager, pouring us each a glass of bottled water. Behind the office, a rope hung across the path to the old swimming hole. The sign on it said CLOSED. Moss had grown over the date.',
    soup: 'The app says Gran’s soup needs 400 ml of stock and eleven minutes. Gran says it needs enough stock, and until it smells right. I made both. The app’s soup looked exactly like the picture, and everyone was very polite about it. Gran’s pot was empty before I could get a spoon in.',
    museum: 'Our town’s museum has one room, a low roof and labels written by hand. I only went in to get out of the rain. An old man showed me the saddle his mother rode to school on, and let me hold the reins. I have been to bigger museums. I couldn’t tell you what was in them.',
  },
  types: [
    { id: 'what-the-author-suggests', ask: '', tip: 'The answer isn’t stated. Add the details together.', lines: [
      'screen: What does the author suggest about the school?|Its priorities are wrong|Its music should be louder|Its front row is too close',
      'max: What does the author suggest about Lou?|Lou missed what Max wanted|Lou cannot afford a new ball|Lou forgot Max’s birthday',
      'bay: What does the author suggest about Whale Bay?|The crowds have changed it|It is still quite untouched|The road there is too narrow',
      'shirt: What does the author suggest?|We waste what others make|Cotton is hard to grow|Shirts should cost even less',
      'museum: What does the author suggest?|Small can be memorable|Big museums are better value|Old saddles should be ridden',
    ] },
    { id: 'strongest-evidence', ask: '', tip: 'Choose the detail that does most to prove the point.', lines: [
      'ahmed: Which detail best shows that Mr Ahmed cares about his pupils?|He took the beetle seriously|His clock shows the wrong time|He gets ink on his tie',
      'plant: Which detail best casts doubt on what the manager says?|the closed swimming hole|the office by the river|the age of the factory',
      'soup: Which detail best shows which soup people preferred?|Gran’s pot was soon empty|The app gave exact amounts|The app’s matched its picture',
      'screen: Which detail best shows what the school has neglected?|the buckets in Room 3|the dancing kiwi|the five-metre screen',
      'max: Which detail best shows what Max really wanted?|the way he kept looking|the candles on his cake|the number of photos',
    ] },
    { id: 'join-two-details', ask: '', tip: 'Put the two details side by side. What do they say together?', lines: [
      'bay: Join the queue and the photo of an “empty” beach. What do they show?|The photo misleads people|The beach is closed today|The road needs more lanes',
      'ahmed: Join the wrong clock and the unheard bell. What do they show?|Time is forgotten in there|Lessons there are too short|The school bell is too quiet',
      'shirt: Join “eleven others” and “nothing to wear”. What do they show?|The writer has plenty|The writer needs new clothes|The writer’s dad is mean',
      'plant: Join the bottled water and the closed sign. What do they hint?|The river may not be safe|The visitors were very thirsty|The swimming hole opens soon',
      'museum: Join the one small room and the last two sentences. What do they show?|Size isn’t what counts|The room needs to be bigger|The writer prefers big places',
    ] },
    { id: 'the-authors-attitude', ask: '', tip: 'Listen to the tone across the whole text.', lines: [
      'screen: How does the author feel about the new screen?|doubtful|thrilled|jealous',
      'ahmed: How does the author feel about Mr Ahmed?|full of respect|annoyed by his mess|sorry for his class',
      'shirt: How does the writer seem to feel about buying the T-shirt?|uneasy|proud|excited',
      'soup: What does the author think of the app’s soup?|correct but dull|a complete disaster|better than Gran’s',
      'museum: How does the author feel about meeting the old man?|glad|bored|embarrassed',
    ] },
    { id: 'what-it-hints', ask: '', tip: 'Ask why the author bothered to tell you this.', lines: [
      'ahmed: What does the unheard bell hint?|The class was absorbed|The bell was broken|The class had gone home',
      'plant: What does the moss on the sign hint?|It closed a long time ago|The river is full of plants|The sign was put up that day',
      'soup: What does “everyone was very polite about it” hint?|They didn’t love it|They wanted some more|They were strangers',
      'bay: Why does the camera have to be held “quite high”?|to keep the crowd out|to catch the sunset|to get above the trees',
      'max: What does “still in its packet” hint?|Nobody played with him|Max already had a ball|Lou bought it for a friend',
    ] },
    { id: 'would-they-agree', ask: '', tip: 'Test each statement against everything in the text.', lines: [
      'bay: Which statement would the author agree with?|Brochures can mislead|The brochure is fair|The bay needs a wider road',
      'shirt: Which statement would the author agree with?|Low prices hide a lot|Five dollars is too much|Everyone needs twelve shirts',
      'plant: Which statement would the author agree with?|Check claims for yourself|The river is clean at last|Bottled water is a waste',
      'soup: Which statement would the author agree with?|Good cooks trust their senses|The best cooks measure it all|Photos make food taste better',
      'museum: Which statement would the author agree with?|People bring the past to life|Handwritten labels look messy|Museums are for rainy days',
    ] },
    { id: 'why-put-it-there', ask: '', tip: 'Think about where the detail comes and what it sits next to.', lines: [
      'screen: Why does the author leave Room 3 until last?|so the contrast hits hard|because it is the best room|because it is the newest room',
      'max: Why does the author finish with the ball?|It shows what Max missed|It shows what Lou paid for|It shows how Max got tired',
      'bay: Why does the author begin with the word “untouched”?|to set up a contrast|to praise the brochure|to show how to get there',
      'soup: Why does the author tell us that they made both soups?|to make the test seem fair|to show they were very hungry|to show the app was broken',
      'plant: Why put the bottled water right beside the manager’s words?|It makes us doubt them|It proves they are true|It shows good manners',
    ] },
    { id: 'one-more-detail', ask: '', tip: 'Find the detail that would add weight to the author’s view.', lines: [
      'screen: Which new detail would best support the author’s view?|Room 3 asked for a new roof|The screen can also show films|The kiwi can dance to any song',
      'max: Which new detail would best support the author’s view?|Max nosed the packet twice|Lou’s phone was brand new|The cake was made of carrots',
      'ahmed: Which new detail would best support the author’s view?|Pupils visit him at lunch|He has bought another tie|His room is by the office',
      'shirt: Which new detail would best support the author’s view?|Some shirts still have tags|The ship was bright red|The shirt fits very well',
      'museum: Which new detail would best support the author’s view?|The writer has gone back|The rain stopped at noon|The bigger ones had cafés',
    ] },
  ],
};
