import type { BankSkill } from '../bank';

/** RS.Y2.CMP.STR.P5: What does it help us understand? */
export const HELPS_US_KNOW_Y2: BankSkill = {
  id: 'helps-us-know-y2',
  help: { title: 'What does it help us know?', steps: ['Read all the details.', 'Ask what they tell you when you put them together.', 'Pick what fits them all.'] },
  texts: {
    worms: 'Worms dig tunnels in the soil. Air and water go down the tunnels. Then plant roots can grow well.',
    patrol: 'Road patrol kids hold out big signs. The cars stop. Then everyone can walk over the road to school.',
    tower: 'Hemi’s tower fell down. He made the bottom wide. It fell again. He got bigger blocks. This time it stayed up!',
    seals: 'Seals come out of the sea to rest. If you go too close, they may get scared. Stay back 20 metres. Keep dogs on a lead.',
    lemons: 'Mrs Patel had too many lemons. She left a box of them at her gate. Soon other people put beans and eggs in the box too.',
    guide: 'A guide dog helps a person who can’t see well. It stops at roads. It looks out for poles. Please don’t pat it while it works.',
    kiwi: 'A kiwi can’t see very well. It pokes its long beak into the ground. Then it sniffs for worms and bugs.',
    compost: 'Mum puts apple cores in a bin. They rot and turn into compost. She digs it into the garden, and the carrots grow big.',
    teeth: 'Bits of food stick to your teeth. This can make holes. Brush in the morning and at night. Drink water, not fizzy drinks.',
    hat: 'Dear Koro, ¶ Thank you for the hat. The wind is so cold here! I wear it to school each day. Now my ears are warm. ¶ Love, Isla',
  },
  types: [
    { id: 'understand', ask: '', tip: 'Pick what fits all the details, not just one.', lines: [
      'worms: What does this help us understand?|Worms help plants.|Worms eat roots.|Worms like the rain.',
      'tower: What does this help us understand?|It is good to keep trying.|Small blocks work best.|Towers always fall down.',
      'lemons: What does this help us understand?|Sharing can spread.|Lemons are hard to grow.|Eggs cost a lot.',
      'kiwi: What does this help us understand?|how kiwi find food|how kiwi make nests|how kiwi stay safe',
      'compost: What does this help us understand?|Old food can help a garden.|Apples grow next to carrots.|Carrots can go in the bin.',
    ] },
    { id: 'proof', ask: '', tip: 'Find the words that show it is so.', lines: [
      'patrol: Which words show that the signs work?|“The cars stop.”|“Road patrol kids”|“hold out big signs”',
      'tower: Which words show that Hemi did it in the end?|“it stayed up”|“It fell again.”|“made the bottom wide”',
      'lemons: Which words show that other people shared too?|“beans and eggs”|“too many lemons”|“at her gate”',
      'kiwi: Which words show that a kiwi uses its nose?|“sniffs for worms”|“can’t see very well”|“into the ground”',
      'hat: Which words show that Isla uses the hat a lot?|“each day”|“so cold here”|“Thank you”',
    ] },
    { id: 'why', ask: '', tip: 'Ask yourself what would go wrong if they did not do it.', lines: [
      'patrol: Why do the kids hold out signs?|to stop the cars|to say hello|to show where school is',
      'seals: Why should we stay back from seals?|so they don’t get scared|so they go back to sea|so our dogs can play',
      'guide: Why should we not pat a guide dog at work?|It has a job to do.|It may be asleep.|It does not like people.',
      'kiwi: Why does a kiwi poke its beak into the ground?|to get food|to make a home|to help it see',
      'teeth: Why should we brush our teeth?|to get bits of food off|to make them grow|to help us drink water',
    ] },
    { id: 'who', ask: '', tip: 'Think about who could use what the text says.', lines: [
      'patrol: Who would this text help most?|kids who walk to school|kids who ride horses|kids who make signs',
      'seals: Who would this text help most?|people at a beach|people at a zoo|people who want a dog',
      'guide: Who would this text help most?|people who see a dog working|people who want a puppy|people who fix roads',
      'compost: Who would this text help most?|people who grow food|people who sell apples|people who cook cakes',
      'teeth: Who would this text help most?|someone who skips brushing|someone who likes cooking|someone who can’t sleep',
    ] },
    { id: 'what-to-do', ask: '', tip: 'Turn what you read into something you could do.', lines: [
      'worms: You dig up a worm. What does the text help you know to do?|put it back in the soil|keep it in a dry box|put it in the bin',
      'tower: What does the text help you know to do if a plan goes wrong?|try a new way|stop and give up|do the same again',
      'guide: What should you do if you see a guide dog working?|leave it alone|give it a pat|call it to you',
      'compost: What does the text help you know to do with an apple core?|let it rot, then use it|plant it with carrots|give it to the birds',
      'teeth: What does the text help you know to pick at lunch?|water|fizzy drink|a sweet, sticky bar',
    ] },
    { id: 'what-like', ask: '', tip: 'Look at what they do. What does that tell you?', lines: [
      'tower: What does the text help us know about Hemi?|He does not give up.|He gets cross fast.|He likes small blocks.',
      'seals: What does the text help us know about seals?|They rest on land.|They like dogs.|They never leave the sea.',
      'lemons: What does the text help us know about Mrs Patel?|She is kind.|She is hungry.|She keeps hens.',
      'kiwi: What does the text help us know that kiwi are good at?|smelling|seeing|flying',
      'hat: What does the text help us know about Isla?|She likes her hat.|She made a hat.|She lives with Koro.',
    ] },
    { id: 'because', ask: '', tip: 'Find what changed, then what made it change.', lines: [
      'worms: What happens because worms dig?|Air gets into the soil.|The soil gets hard.|The roots break.',
      'patrol: What can happen because the cars stop?|Kids can cross the road.|The cars can park.|Kids can hold the signs.',
      'lemons: What happened because Mrs Patel left out the box?|People gave food too.|The lemons went bad.|She got more lemons.',
      'compost: What happened because Mum dug in the compost?|The carrots grew big.|The apples grew back.|The bin got full.',
      'hat: What is different because Koro sent the hat?|Isla’s ears are warm.|The wind is not cold.|Isla stays at home.',
    ] },
    { id: 'title', ask: '', tip: 'Pick the title that tells what the whole text helps us know.', lines: [
      'worms: Which title fits best?|“How Worms Help”|“How to Catch Worms”|“A Drink of Water”',
      'seals: Which title fits best?|“Give Seals Space”|“Swim with the Seals”|“Dogs at the Beach”',
      'guide: Which title fits best?|“A Dog with a Job”|“My New Puppy”|“How to Cross a Road”',
      'teeth: Which title fits best?|“Look After Your Teeth”|“My First Loose Tooth”|“Good Night, Good Morning”',
      'hat: Which title fits best?|“Thank You, Koro”|“A Trip to See Koro”|“How to Make a Hat”',
    ] },
  ],
};
