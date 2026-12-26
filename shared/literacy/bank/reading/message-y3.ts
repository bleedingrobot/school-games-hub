import type { BankSkill } from '../bank';

/** RS.Y3.CMP.STR.P4: The message of the text */
export const MESSAGE_Y3: BankSkill = {
  id: 'message-y3',
  help: { title: 'Find the message', steps: ['Look at the start, then at the end.', 'Ask what changed, and why.', 'Pick the idea the whole text shows.'] },
  texts: {
    relay: 'Keri ran off before Max was ready, and the baton fell. They came last. In the next race she waited for his hand. This time they came third, and they both cheered.',
    tops: 'One bottle top looks small. But birds may eat it and get sick. On Sunday, 30 children each picked up a few. They filled a big bucket! The beach is safer now.',
    drawing: 'Omar hid his drawing. “It’s no good,” he said. Mia asked if she could put it on the wall. All day, children stopped to look. Omar got out a new sheet of paper.',
    seed: 'The others grew. ¶ My seed did not. ¶ I gave it sun, ¶ I turned the pot. ¶ I did not shout, ¶ I did not dig. ¶ I let it be, ¶ and now it’s big.',
    sorry: 'Dear Nikhil, ¶ I laughed when you dropped the ball. You looked sad, and I felt bad all night. I am sorry. Can we play at lunch? I will help you practise. ¶ From Cole',
    shell: 'Kea laughed at Snail. “What a heavy shell! I carry nothing.” Then hail fell. Snail tucked into his shell, warm and dry. Kea sat under a thin bush and got wet.',
    hens: 'Lupe told Gran she had fed the hens. She had not. In bed, she could not sleep. At last she got up and told Gran. They fed the hens by torchlight. Then Lupe slept well.',
    walk: 'Some people say that walking to school is too slow. But I hear tūī, chat to Mr Singh and wake up my legs. In the car, I miss all that. I don’t mind being slow.',
    map: 'Ted could not read the map, but he would not say so. He walked past the same tree three times. At last he asked a woman for help. The hut was just over the hill!',
    rope: 'One thin thread is easy to snap. But twist lots of threads and you make a string. Twist lots of strings and you make a rope. A rope can hold a big boat.',
  },
  types: [
    { id: 'message', ask: '', tip: 'Pick the idea that fits the start and the end.', lines: [
      'relay: What is the message?|Work with your partner.|Run off as fast as you can.|Only winners get to cheer.',
      'tops: What is the message?|Small jobs can add up.|Birds are bad for beaches.|Buckets are easy to fill.',
      'seed: What is the message?|Some things need time.|Big seeds are the best.|Shouting helps plants grow.',
      'shell: What is the message?|Don’t laugh at others.|Hail can fall at any time.|Travel with nothing.',
      'rope: What is the message?|We are strong together.|Thin things are no use.|Boats need lots of care.',
    ] },
    { id: 'learned', ask: '', tip: 'Ask what they would do another time.', lines: [
      'relay: What does Keri learn?|to wait for Max|to run without Max|to hold on to the baton',
      'drawing: What does Omar learn?|His drawings are good.|Walls are hard to draw.|It is best to hide his work.',
      'shell: What could Kea learn?|A shell can be useful.|A bush is better than a shell.|Snails can’t move fast.',
      'hens: What does Lupe learn?|Telling the truth feels good.|Hens eat only at night.|Gran never finds out.',
      'map: What does Ted learn?|It is fine to ask for help.|Trees all look the same.|It is best to walk alone.',
    ] },
    { id: 'proof', ask: '', tip: 'Look near the end to see how things turned out.', lines: [
      'tops: Which words show that the children’s work helped?|“The beach is safer now.”|“looks small”|“birds may eat it”',
      'drawing: Which words show that children liked the drawing?|“stopped to look”|“hid his drawing”|“put it on the wall”',
      'sorry: Which words show that Cole wants to make things right?|“I will help you practise.”|“I laughed”|“You looked sad”',
      'hens: Which words show that Lupe felt better in the end?|“Then Lupe slept well.”|“In bed”|“told Gran”',
      'walk: Which words show that the writer likes to walk?|“I don’t mind being slow.”|“In the car”|“Some people say”',
    ] },
    { id: 'changed', ask: '', tip: 'Look at the start, then look at the end.', lines: [
      'relay: What did Keri do differently in the second race?|She waited for Max’s hand.|She ran off before Max.|She let Max run by himself.',
      'tops: How is the beach different at the end?|It is cleaner.|It has more birds.|It has more people.',
      'drawing: How does Omar change?|He wants to draw again.|He wants to hide more.|He stops drawing.',
      'hens: What does Lupe do in the end that she did not do at first?|tell the truth|go to bed|talk to Gran',
      'map: What does Ted do in the end that he did not do at first?|ask someone|look at the map|walk past a tree',
    ] },
    { id: 'because', ask: '', tip: 'Join two parts of the text with the word because.', lines: [
      'relay: Why did the first race go wrong?|Keri went too soon.|Max ran too fast.|Max did not want to run.',
      'sorry: Why did Cole feel bad?|He had hurt Nikhil’s feelings.|He had dropped the ball.|He had lost the game.',
      'shell: Why was Snail dry at the end?|He had his shell.|He sat under the bush.|He got home fast.',
      'map: Why did Ted walk past the same tree three times?|He was lost.|He liked the tree.|He was looking for the woman.',
      'rope: Why can a rope hold a boat?|Lots of threads work as one.|One thread is very thick.|The boat is very small.',
    ] },
    { id: 'title', ask: '', tip: 'A good title gives a hint about the message.', lines: [
      'seed: Which title fits the message best?|“Wait and See”|“Dig It Up!”|“The Sunny Day”',
      'sorry: Which title fits the message best?|“Making It Right”|“A Funny Game”|“The Best Ball Player”',
      'shell: Which title fits the message best?|“Who’s Laughing Now?”|“A Sunny Day Out”|“How Kea Got a Shell”',
      'walk: Which title fits the message best?|“Slow and Happy”|“Late for School Again”|“Mr Singh’s Fast Car”',
      'rope: Which title fits the message best?|“Stronger Together”|“The Lost Boat”|“One Thin Thread”',
    ] },
    { id: 'who-does-it', ask: '', tip: 'Find the person who does what the text tells us to do.', lines: [
      'tops: Who is doing what the text shows?|Jo, who picks up one can|Ari, who waits for others|Sam, who feeds the birds',
      'seed: Who is acting like the child in the poem?|Jo, who lets the bread rise|Ari, who opens the oven early|Sam, who gives up on a puzzle',
      'sorry: Who is acting like Cole does in this letter?|Jo, who says sorry to a friend|Ari, who laughs at a friend|Sam, who hides from a friend',
      'walk: Who would agree with the writer?|Jo, who likes slow bike rides|Ari, who loves fast cars|Sam, who hates walking',
      'rope: Who is doing what the text shows?|a team that pulls as one|a boy who pulls by himself|a girl who watches a boat',
    ] },
    { id: 'advice', ask: '', tip: 'Turn the message into words for a friend.', lines: [
      'drawing: What would this text tell a friend who hides a story?|Let someone read it.|Hide it better next time.|Throw it out.',
      'seed: What would the child in the poem tell a friend?|Look after it, then wait.|Dig it up and look.|Get a bigger pot.',
      'hens: What would this text tell a friend who told a lie?|Own up, even if it is late.|Wait and it will go away.|Say it was someone else.',
      'walk: What would the writer tell a friend?|Fast is not always best.|Leave home later.|Don’t stop to talk.',
      'map: What would this text tell a friend who is stuck?|Ask someone who knows.|Keep it to yourself.|Do the same thing again.',
    ] },
  ],
};
