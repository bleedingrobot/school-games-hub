import type { BankSkill } from './bank';

/** NZC English 2026 p. 69: Why this sentence shape? */
export const COMBINE_Y5: BankSkill = {
  id: 'combine-y5',
  help: { title: 'The shape of a sentence changes how it feels', steps: ['A very short sentence makes us stop. Ask why the writer wants us to stop there.', 'Longer joined ones can flow. Ask what the writer wants you to notice.'] },
  types: [
    { id: 'why-short', ask: '', tip: 'Think how the very short part makes you feel as you read it.', lines: [
      '“The door creaked open. Nobody was there. I froze.” Why is the last sentence so short?|to build tension|to add more detail|to ask a question',
      '“We searched and searched under every bed and chair. Nothing.” Why is the last part one word?|to show the search failed|to list what was found|to give an instruction',
      '“The kite dipped, spun and swooped over the dunes. Then snap.” Why end so briefly?|to make the break feel sudden|to describe the dunes better|to slow the kite right down',
      '“Everyone held their breath. The ball wobbled. It dropped in.” Why use short sentences?|to stretch out the moment|to explain the rules|to sound calm and sleepy',
      '“I opened the box, lifted the paper and peered inside. Empty.” What does the last word do?|makes the surprise stand out|tells us how big the box is|shows who sent the box',
    ], whys: [
      'The door opens on nobody, and “I froze” stops us so we feel worried.',
      'After all that searching, one word “Nothing” shows they found nothing.',
      'The long flowing part stops with “Then snap”, so the break comes all at once.',
      'Each short sentence slows the moment while we wait to see if it goes in.',
      'After the busy opening, “Empty” stands alone so we feel the surprise.',
    ], also: { title: 'What the names mean', steps: ['Tension is the worried feeling of waiting to see what happens.'] } },
    { id: 'less-repetitive', ask: '', sound: true, tip: 'Look for the choice that says the same words over and over the least.', lines: [
      '“I ran. I fell. I cried.” Which one sounds the least repetitive?|I ran, but I fell and cried.|I ran. I fell. I cried a lot.|I ran. I fell. I did cry.',
      '“We swam. We ate. We slept.” Which one sounds the least repetitive?|We swam, ate and then slept.|We swam. We ate. We slept too.|We did swim. We did eat.',
      '“It is big. It is old. It is red.” Which one sounds the least repetitive?|It is big, old and red.|It’s big. It’s old. It’s red.|It is big and it is old.',
      '“Mia sat. Mia drew. Mia smiled.” Which one sounds the least repetitive?|Mia sat, drew and smiled.|Mia sat. Mia drew. Mia sang.|Mia sat and Mia drew.',
      '“The sea rose. The sea hit the wall.” Which one sounds the least repetitive?|The sea rose and hit the wall.|The sea rose. It is the sea.|The sea rose and the sea hit.',
    ], why: 'It joins the ideas, so the same words don’t keep coming back.' },
    { id: 'why-list', ask: '', tip: 'Think what all those items together make you picture.', lines: [
      '“She washed, dried, folded and stacked.” Why are so many actions listed?|to show how busy she is|to show she is sleepy|to ask the reader something',
      '“There were hats, boots, ropes, maps and tins everywhere.” What does the long list show?|there was a lot of clutter|the room was very tidy|only one thing was there',
      '“He huffed and puffed and pushed and pulled.” Why repeat “and”?|to show it was hard work|to show it was done quickly|to name several people',
      '“The market smelt of fish, limes, bread and coffee.” Why list the smells?|to help us imagine the place|to tell us what to buy|to argue that fish is best',
      '“First a drip, then a trickle, then a gush.” Why is it in this order?|to show the water growing|to show the water drying up|to name three different taps',
    ], whys: [
      'Washed, dried, folded and stacked pile up, so she seems very busy.',
      'So many things named “everywhere” make the place sound crowded and messy.',
      'Saying “and” again and again makes the work feel long and hard.',
      'Fish, limes, bread and coffee let us imagine smelling the market.',
      'A drip is small, a trickle is bigger and a gush is biggest.',
    ] },
    { id: 'why-question', ask: '', tip: 'A question to the reader makes them stop and think.', lines: [
      '“Have you ever seen a glowworm?” Why might a report start this way?|to draw the reader in|to sum up the report|to give an instruction',
      '“Who had eaten the last scone?” Why might a story open like this?|to make us want to find out|to tell us the answer|to show the story is over',
      '“Would you like litter on your beach?” Why ask this in a speech?|to get listeners to care|to learn the time|to list kinds of beach',
      '“Where could the key be now?” Why end a chapter this way?|to make us read on|to close the mystery|to describe the key',
      '“Could a bird be too heavy to fly?” Why start a talk like this?|to make people curious|to finish the talk|to tell people to sit',
    ], whys: [
      'The question talks to “you”, so the reader wants to think and read on.',
      'We don’t know who ate it, so we want to find out.',
      'Listeners picture litter on their own beach and start to care.',
      'The key is still missing, so we turn the page to find out.',
      'It is a puzzling question, so people want to hear the answer.',
    ] },
    { id: 'pick-tense', ask: 'Which one builds the most tension?', tip: 'Tension is that worried, what happens next feeling. It often grows one small piece at a time.', lines: [
      'At the old shed|A click. A creak. Silence.|The shed had a door and roof.|We got a rake from the shed.',
      'On the night track|Snap. Something moved. Closer.|We walked along and chatted.|It is a nice track to walk.',
      'During the race|Ten metres. Five. One step!|The race was held on a field.|Lots of people like races.',
      'Under the bed|A stir. I froze. A hiss.|My bed has a space under it.|I keep old games under there.',
      'At the lake|The line jerked. Then a tug.|We like fishing at this lake.|Dad packed rods and a lunch.',
    ], whys: [
      'Small sounds come one at a time, then silence, so we wait and worry.',
      '“Snap”, then movement, then “Closer” lets the worry grow bit by bit.',
      'The distance gets smaller and smaller, so we wait to see who wins.',
      'A stir, freezing and a hiss arrive one by one, so it feels scary.',
      'The line jerks, then tugs, so we wait to see what is on it.',
    ] },
    { id: 'why-first', ask: '', tip: 'The words at the front are the ones we notice first.', lines: [
      '“Slowly, the gate swung open.” Why put “Slowly” first?|to stress how it moved|to say who opened it|to show where the gate is',
      '“Far below, the river roared.” Why start with “Far below”?|to show how high up we are|to show when it happened|to say why the river is loud',
      '“Without a sound, the cat crept in.” What does starting this way do?|makes us notice the quiet|tells us the colour of the cat|turns it into a question',
      '“Suddenly, the lights went out.” Why is “Suddenly” at the start?|to warn of a quick change|to show it took all day|to name who did it',
      '“Alone, Priya faced the crowd.” Why begin with “Alone”?|to stress no one was with her|to show the crowd was small|to say what day it was',
    ], whys: [
      '“Slowly” comes first, so we notice the way the gate moved.',
      '“Far below” makes us look down, so we feel high above the river.',
      '“Without a sound” is read first, so we think about how quiet it was.',
      '“Suddenly” warns us that something is about to change fast.',
      '“Alone” comes first, so we notice Priya had nobody beside her.',
    ] },
    { id: 'contrast', ask: 'What does this shape do?', tip: 'Look at the joining word. Is it about why, a surprise, the same time, or an if?', lines: [
      '“Although she was tired, Ana kept rowing.”|sets up a contrast|gives an order|lists several things',
      '“Because the track was icy, we turned back.”|gives the reason first|asks the reader|compares two places',
      '“While Dad slept, the pup chewed his shoe.”|shows two things at once|gives a choice|explains a word',
      '“If the tide is low, we can cross.”|puts a condition first|tells what has happened|lists three actions',
      '“He was small, but he was mighty.”|balances two opposite ideas|shows the order of steps|gives a reason why',
    ], whys: [
      '“Although” shows a surprise: she was tired but still kept rowing.',
      '“Because” comes first, so we hear why before what they did.',
      '“While” means both things happened at the same time.',
      '“If” names what must be true before we can cross.',
      '“but” sets small against mighty, two opposite ideas.',
    ], also: { title: 'What the names mean', steps: ['A contrast shows how two things differ.', 'A condition is what has to happen first.'] } },
    { id: 'shows-why', ask: 'Which one shows that one thing caused the other?', tip: 'Ask which thing made the other one happen. Pick the sentence that has them the right way round.', lines: [
      '“It was late. We got lost.”|It was late, so we got lost.|It was late when we got lost.|We got lost, then it was late.',
      '“The ice melted. It was hot.”|It was hot, so the ice melted.|The ice melted, or it was hot.|The ice made it hot.',
      '“I practised. I got better.”|I practised, so I got better.|I got better, then practised.|I practised while improving.',
      '“The wind rose. The fence fell.”|Wind rose, so the fence fell.|Wind rose as the fence stood.|The fence fell, then it blew.',
      '“Sione forgot a coat. Sione shivered.”|No coat made Sione shiver.|Sione shivered and had a coat.|Sione had a coat but shivered.',
    ], whys: [
      '“so” shows that being late was why we got lost.',
      '“so” shows that the heat made the ice melt.',
      '“so” shows that the practice made me better.',
      'The wind came first and “so” shows it made the fence fall.',
      'Having no coat is what made Sione shiver.',
    ] },
  ],
};
