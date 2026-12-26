import type { BankSkill } from '../bank';

/** RS.Y4.CMP.STR.P4: A conclusion the text supports */
export const CONCLUSION_Y4: BankSkill = {
  id: 'conclusion-y4',
  help: { title: 'What do the details add up to?', steps: ['Find two or three details.', 'Ask what they show when you put them together.', 'Check that nothing in the text says no.'] },
  texts: {
    bay: 'The shop in Tūī Bay opens on Fridays only. There is one road in and out. The school has eleven children, and the teacher drives the bus as well. On a still night, you can hear the sea from every house.',
    moss: 'Every day at three, Moss gets up from her mat and sits by the gate. She takes no notice of the postie or the man next door. But when the school bus turns the corner, her tail starts to thump.',
    bread: 'On Monday, Tavita’s bread was as flat as a plate. He had left out the yeast. On Tuesday it was burnt, because he forgot the timer. On Wednesday he ticked off each step on a list. The loaf was tall and golden, and it was gone by lunch.',
    lemons: 'Mrs Chen leaves lemons on the Parata family’s step. The next day, a jar of lemon jam is on hers. When her hedge gets too high for her to reach, Rewi Parata comes over with the clippers. He won’t take any money.',
    pool: 'The tide went out and left a pool, ¶ a tiny world, all clear and cool. ¶ I didn’t poke. I didn’t pick. ¶ I watched one crab, so small, so quick, ¶ till waves came back across the stones ¶ and took my crab to deeper homes.',
    bins: 'Our school used to fill six rubbish bins a week. Last year we put a bin for food scraps and a bin for paper in every room. We also asked for lunches with no plastic wrap. Now we fill two rubbish bins a week.',
    horses: 'On her first day, Amira sat alone and drew a horse. Poppy sat down and drew a hat on it. Amira laughed and drew a second horse. By the bell, there were nine horses in hats, and Poppy had saved Amira a seat for lunch.',
    hut: 'Hut rules ¶ Boots off at the door. ¶ Leave dry wood for the next group. ¶ Take all your rubbish home. No truck can get here! ¶ Write your name and your track in the book, so we know where to look for you.',
    netball: 'Our netball team lost the first four games. We all chased the ball at once. Then Coach taught us to stay in our own spaces and call each other’s names. We lost the next game by one goal. On Saturday, we won.',
    tent: 'Zac put his tent by the river because it was flat there. Uncle Hemi said nothing, but he put his own tent up on the hill. It rained all night. In the morning, Zac’s socks were floating. “There’s room up here,” called Uncle Hemi.',
  },
  types: [
    { id: 'about-person', ask: '', tip: 'Think about what the person does, not just what they say.', lines: [
      'bay: What can you conclude about the teacher in Tūī Bay?|The teacher does two jobs.|The teacher runs the shop.|The teacher has a big class.',
      'bread: What can you conclude about Tavita?|He doesn’t give up easily.|He bakes bread for his job.|He likes his bread burnt.',
      'pool: What can you conclude about the speaker in the poem?|The speaker is gentle.|The speaker collects crabs.|The speaker fears crabs.',
      'horses: What can you conclude about Poppy?|She is friendly.|She is new at school.|She is bossy.',
      'tent: What can you conclude about Uncle Hemi?|He knows a lot about camping.|He has never camped before.|He likes sleeping by rivers.',
    ] },
    { id: 'about-place', ask: '', tip: 'Picture the place from the details.', lines: [
      'bay: What can you conclude about Tūī Bay?|Few people live there.|Crowds of visitors go there.|It is a long way from the sea.',
      'pool: What can you conclude about the pool?|It is there only at low tide.|It is there all day long.|It was dug by the speaker.',
      'bins: What can you conclude about the school?|It throws away less now.|It has fewer children now.|It has no bins now.',
      'hut: What can you conclude about where the hut is?|It is far from any road.|It is beside a car park.|It is in a busy town.',
      'tent: What can you conclude about the spot by the river?|Water came over it.|It was the driest place.|It was too steep for a tent.',
    ] },
    { id: 'best-support', ask: '', tip: 'Pick the detail that backs up the idea in the question.', lines: [
      'moss: Which detail shows that Moss is happy to see the bus?|Her tail thumps.|She gets up at three.|She sits by the gate.',
      'bread: Which detail shows that Tavita was careful on Wednesday?|He ticked off each step.|He left out the yeast.|He forgot the timer.',
      'bins: Which detail shows that the plan is working?|They now fill two bins.|They used to fill six bins.|They have a bin for paper.',
      'hut: Which rule shows that walkers sometimes get lost?|Write your name in the book.|Take your rubbish home.|Leave dry wood.',
      'netball: Which detail shows the team was getting better before it won?|It lost by only one goal.|It lost the first four games.|It chased the ball.',
    ] },
    { id: 'too-far', ask: '', tip: 'Look for the one that says more than the text can prove.', lines: [
      'bay: Which conclusion goes too far?|People there feel lonely.|Every house is near the sea.|It is a quiet place.',
      'moss: Which conclusion goes too far?|Moss is afraid of the postie.|Moss always waits at three.|Moss knows the school bus.',
      'lemons: Which conclusion goes too far?|Mrs Chen can’t do any jobs.|Rewi helps his neighbour.|Mrs Chen shares her lemons.',
      'pool: Which conclusion goes too far?|The crab was afraid.|The speaker never poked it.|The crab moved fast.',
      'bins: Which conclusion goes too far?|The school has no rubbish.|Sorting rubbish helped.|The school made a change.',
    ] },
    { id: 'together', ask: '', tip: 'Look at how they act with each other.', lines: [
      'moss: What can you conclude about Moss and someone on the bus?|They are good friends.|They have never met.|They both like the postie.',
      'lemons: What can you conclude about Mrs Chen and the Paratas?|They help each other.|They have had a fight.|They live in the same house.',
      'horses: What can you conclude about Amira and Poppy by lunchtime?|They are becoming friends.|They have always been friends.|They are cross.',
      'netball: What can you conclude about the players now?|They work together.|They all chase the ball.|They blame each other.',
      'tent: What can you conclude about Uncle Hemi and Zac?|Uncle Hemi will help Zac.|Uncle Hemi is angry with Zac.|Zac will help Uncle Hemi.',
    ] },
    { id: 'about-thing', ask: '', tip: 'Use the small details to work out something bigger.', lines: [
      'bay: What can you conclude about the shop?|It has few customers.|It is busy every day.|It belongs to the school.',
      'moss: What can you conclude about Moss?|She is waiting for someone.|She is guarding the house.|She is trying to run away.',
      'bread: What can you conclude about Wednesday’s loaf?|People enjoyed it.|It was too flat to eat.|Tavita gave up on it.',
      'lemons: What can you conclude about the jam?|Mrs Chen’s lemons are in it.|Mrs Chen made it herself.|It came from a shop.',
      'hut: What can you conclude about the hut?|Many groups share it.|One family lives there.|A cleaner comes each day.',
    ] },
    { id: 'learned', ask: '', tip: 'What changed from the start to the end, and why?', lines: [
      'bread: What has Tavita learned?|to check every step|to use less yeast|to bake on Wednesdays',
      'bins: What has the school learned?|Small changes can cut rubbish.|More bins mean more rubbish.|Plastic wrap keeps food fresh.',
      'horses: What did Amira find out?|A drawing can win a friend.|Horses look best without hats.|It is better to sit alone.',
      'netball: What has the team learned?|to play as a team|to run after the ball|to play without a coach',
      'tent: What has Zac most likely learned?|to camp higher up|to pack more socks|to look for flat ground',
    ] },
    { id: 'matters-most', ask: '', tip: 'What does the person take the most care over?', lines: [
      'lemons: What matters most to Rewi?|being a good neighbour|earning some money|eating lemon jam',
      'pool: What matters most to the speaker?|leaving the crab in peace|catching a quick crab|having a swim in the pool',
      'horses: What matters most to Poppy?|helping Amira feel at home|drawing the very best horse|being the first to lunch',
      'hut: What matters most to the person who wrote the rules?|people thinking of others|people staying for longer|people paying for the wood',
      'netball: What matters most to Coach?|helping each other|having one star player|chasing every ball',
    ] },
  ],
};
