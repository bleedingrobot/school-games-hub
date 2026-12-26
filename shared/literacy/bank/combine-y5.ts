import type { BankSkill } from './bank';

/** NZC English 2026 p. 69: Why this sentence shape? */
export const COMBINE_Y5: BankSkill = {
  id: 'combine-y5',
  help: { title: 'The shape of a sentence changes how it feels', steps: ['Short sentences can slow us down or build tension.', 'Longer joined ones can flow. Ask what the writer wants you to notice.'] },
  types: [
    { id: 'why-short', ask: '', tip: 'Think how the very short part makes you feel as you read it.', lines: [
      '“The door creaked open. Nobody was there. I froze.” Why is the last sentence so short?|to build tension|to add more detail|to ask a question',
      '“We searched and searched under every bed and chair. Nothing.” Why is the last part one word?|to show the search failed|to list what was found|to give an instruction',
      '“The kite dipped, spun and swooped over the dunes. Then snap.” Why end so briefly?|to make the break feel sudden|to describe the dunes better|to slow the kite right down',
      '“Everyone held their breath. The ball wobbled. It dropped in.” Why use short sentences?|to stretch out the moment|to explain the rules|to sound calm and sleepy',
      '“I opened the box, lifted the paper and peered inside. Empty.” What does the last word do?|makes the surprise stand out|tells us how big the box is|shows who sent the box',
    ] },
    { id: 'less-repetitive', ask: '', sound: true, tip: 'Look for one that does not keep starting the same way.', lines: [
      '“I ran. I fell. I cried.” Which one sounds the least repetitive?|I ran, but I fell and cried.|I ran. I fell. I cried a lot.|I ran. I fell. I did cry.',
      '“We swam. We ate. We slept.” Which one sounds the least repetitive?|We swam, ate and then slept.|We swam. We ate. We slept too.|We did swim. We did eat.',
      '“It is big. It is old. It is red.” Which one sounds the least repetitive?|It is big, old and red.|It’s big. It’s old. It’s red.|It is big and it is old.',
      '“Mia sat. Mia drew. Mia smiled.” Which one sounds the least repetitive?|Mia sat, drew and smiled.|Mia sat. Mia drew. Mia sang.|Mia sat and Mia drew.',
      '“The sea rose. The sea hit the wall.” Which one sounds the least repetitive?|The sea rose and hit the wall.|The sea rose. It is the sea.|The sea rose and the sea hit.',
    ] },
    { id: 'why-list', ask: '', tip: 'Think what all those items together make you picture.', lines: [
      '“She washed, dried, folded and stacked.” Why are so many actions listed?|to show how busy she is|to show she is sleepy|to ask the reader something',
      '“There were hats, boots, ropes, maps and tins everywhere.” What does the long list show?|there was a lot of clutter|the room was very tidy|only one thing was there',
      '“He huffed and puffed and pushed and pulled.” Why repeat “and”?|to show it was hard work|to show it was done quickly|to name several people',
      '“The market smelt of fish, limes, bread and coffee.” Why list the smells?|to help us imagine the place|to tell us what to buy|to argue that fish is best',
      '“First a drip, then a trickle, then a gush.” Why is it in this order?|to show the water growing|to show the water drying up|to name three different taps',
    ] },
    { id: 'why-question', ask: '', tip: 'A question to the reader makes them stop and think.', lines: [
      '“Have you ever seen a glowworm?” Why might a report start this way?|to draw the reader in|to sum up the report|to give an instruction',
      '“Who had eaten the last scone?” Why might a story open like this?|to make us want to find out|to tell us the answer|to show the story is over',
      '“Would you like litter on your beach?” Why ask this in a speech?|to get listeners to care|to learn the time|to list kinds of beach',
      '“Where could the key be now?” Why end a chapter this way?|to make us read on|to close the mystery|to describe the key',
      '“Could a bird be too heavy to fly?” Why start a talk like this?|to make people curious|to finish the talk|to tell people to sit',
    ] },
    { id: 'pick-tense', ask: 'Which one builds the most tension?', tip: 'Tension often grows when we get one small piece at a time.', lines: [
      'At the old shed|A click. A creak. Silence.|The shed had a door and roof.|We got a rake from the shed.',
      'On the night track|Snap. Something moved. Closer.|We walked along and chatted.|It is a nice track to walk.',
      'During the race|Ten metres. Five. One step!|The race was held on a field.|Lots of people like races.',
      'Under the bed|A stir. I froze. A hiss.|My bed has a space under it.|I keep old games under there.',
      'At the lake|The line jerked. Then a tug.|We like fishing at this lake.|Dad packed rods and a lunch.',
    ] },
    { id: 'why-first', ask: '', tip: 'The words at the front are the ones we notice first.', lines: [
      '“Slowly, the gate swung open.” Why put “Slowly” first?|to stress how it moved|to say who opened it|to show where the gate is',
      '“Far below, the river roared.” Why start with “Far below”?|to show how high up we are|to show when it happened|to say why the river is loud',
      '“Without a sound, the cat crept in.” What does starting this way do?|makes us notice the quiet|tells us the colour of the cat|turns it into a question',
      '“Suddenly, the lights went out.” Why is “Suddenly” at the start?|to warn of a quick change|to show it took all day|to name who did it',
      '“Alone, Priya faced the crowd.” Why begin with “Alone”?|to stress no one was with her|to show the crowd was small|to say what day it was',
    ] },
    { id: 'contrast', ask: 'What does this shape do?', tip: 'Look at the joining word and how the two ideas fit.', lines: [
      '“Although she was tired, Ana kept rowing.”|sets up a contrast|gives an order|lists several things',
      '“Because the track was icy, we turned back.”|gives the reason first|asks the reader|compares two places',
      '“While Dad slept, the pup chewed his shoe.”|shows two things at once|gives a choice|explains a word',
      '“If the tide is low, we can cross.”|puts a condition first|tells what has happened|lists three actions',
      '“He was small, but he was mighty.”|balances two opposite ideas|shows the order of steps|gives a reason why',
    ] },
    { id: 'shows-why', ask: 'Which one shows that one thing caused the other?', tip: 'Look for a word that links a cause with what happened next.', lines: [
      '“It was late. We got lost.”|It was late, so we got lost.|It was late when we got lost.|We got lost, then it was late.',
      '“The ice melted. It was hot.”|It was hot, so the ice melted.|The ice melted, or it was hot.|The ice made it hot.',
      '“I practised. I got better.”|I practised, so I got better.|I got better, then practised.|I practised while improving.',
      '“The wind rose. The fence fell.”|Wind rose, so the fence fell.|Wind rose as the fence stood.|The fence fell, then it blew.',
      '“Sione forgot a coat. Sione shivered.”|No coat made Sione shiver.|Sione shivered and had a coat.|Sione had a coat but shivered.',
    ] },
  ],
};
