import type { BankSkill } from './bank';

/** NZC English 2026 p. 44: might, could and maybe */
export const MIGHT_COULD: BankSkill = {
  id: 'might-could',
  help: { title: 'Not certain yet?', steps: ['Might, could, maybe and what if show an idea, not a sure fact.', 'Use them to think of different causes.'] },
  types: [
    { id: 'not-certain', ask: '', quiet: true, tip: 'Look for a word that means it may or may not be true.', lines: [
      'Which one says it isn’t certain?|It might rain.|It is raining.|It will rain.',
      'Which one says it isn’t certain?|The dog could be lost.|The dog is lost.|The dog got lost.',
      'Which one says it isn’t certain?|Maybe Nana is home.|Nana is home now.|Nana has come home.',
      'Which one is only an idea?|The seed may be too dry.|The seed is too dry.|The seed did not grow.',
      'Which one is only an idea?|A cat might have done it.|A cat did it.|I saw a cat do it.',
    ], whys: [
      '“Might” means it may happen, or it may not.',
      '“Could be” shows the speaker doesn’t know if the dog is lost.',
      '“Maybe” means Nana is perhaps home, perhaps not.',
      '“May be” shows this is a guess about why the seed didn’t grow.',
      '“Might have” offers an idea that nobody has seen.',
    ] },
    { id: 'knows-for-sure', ask: '', tip: 'Maybe, might and could mean not sure. Did the speaker see it or check it?', lines: [
      '“Maybe she forgot her lunch.” Does the speaker know for sure?|no|yes',
      '“I saw him pack his bag.” Does the speaker know for sure?|yes|no',
      '“The keys might be in the car.” Does the speaker know for sure?|no|yes',
      '“It could be a morepork calling.” Does the speaker know for sure?|no|yes',
      '“The shop is shut. I just tried the door.” Does the speaker know for sure?|yes|no',
    ], whys: [
      '“Maybe” shows the speaker is only guessing.',
      'The speaker saw it happen, so they know.',
      '“Might be” shows the speaker has not checked.',
      '“Could be” means it may be something else.',
      'The speaker tried the door, so they have checked.',
    ] },
    { id: 'unsure-word', ask: 'Which word shows it isn’t certain?', tip: 'Find the word that shows something is only possible, not certain.', lines: [
      '“The bus might be late.”|might|late|bus',
      '“Perhaps the wind broke the branch.”|Perhaps|broke|wind',
      '“That noise could be a possum.”|could|noise|possum',
      '“Our team may get there first.”|may|first|team',
      '“Maybe the battery is flat.”|Maybe|flat|battery',
    ], whys: [
      '“Might” says the bus may be late or may not.',
      '“Perhaps” shows the speaker is guessing about the wind.',
      '“Could be” means a possum is one idea.',
      '“May” shows that getting there first is possible, not certain.',
      '“Maybe” shows the flat battery is only an idea.',
    ] },
    { id: 'fill-gap', ask: 'Which word fits?', tip: 'The speaker can’t tell for sure. Pick a word that shows that.', lines: [
      'I can’t tell. __ it was the wind.|Maybe|Certainly|Clearly',
      'Nobody knows yet, so it __ be a mouse.|could|must|will',
      '“I’m not sure,” said Ana. “The box __ be empty.”|might|must|will',
      'We haven’t checked, so __ the gate is open.|perhaps|certainly|definitely',
      '“__ if the plant needs more light?” asked Leo.|What|Sure|Yes',
    ], whys: [
      '“I can’t tell” means a word that shows doubt is needed.',
      'Nobody knows, so “could” leaves it open.',
      'Ana is not sure, and “might” shows that.',
      'No one has checked, so it is only “perhaps”.',
      '“What if” puts forward an idea as a question.',
    ] },
    { id: 'possible-cause', ask: '', quiet: true, tip: 'Pick the one that offers a cause without claiming to be sure.', lines: [
      'The grass is wet. Which is a maybe idea about why?|Maybe it rained last night.|The grass is very wet.|It rained, I am certain.',
      'The door is open. Which is a maybe idea about why?|The wind might have pushed it.|The door is wide open.|Dad opened it. I saw him.',
      'The cake is flat. Which is a maybe idea about why?|We could have missed an egg.|The cake is flat and pale.|We forgot the egg for sure.',
      'Hana is yawning. Which is a maybe idea about why?|Perhaps she slept badly.|She is yawning a lot.|She said she slept badly.',
      'The hens are noisy. Which is a maybe idea about why?|A dog could be nearby.|The hens are very loud.|A dog is there. I can see it.',
    ], whys: [
      '“Maybe” offers rain as a reason without being sure.',
      '“Might have” gives the wind as one possible cause.',
      '“Could have” suggests the egg as an idea to check.',
      '“Perhaps” shows that bad sleep is only a guess.',
      '“Could be” offers a dog as a cause nobody has seen.',
    ] },
    { id: 'what-if', ask: 'Which looks for a cause?', quiet: true, tip: 'A “what if” or “could” question tries out an idea.', lines: [
      'The pot plant is drooping.|“What if it needs water?”|“Is that a plant?”|“What colour is the pot?”',
      'The torch will not turn on.|“Could the battery be flat?”|“Whose torch is it?”|“Is it a red torch?”',
      'The stream looks brown today.|“What if mud washed in?”|“How wide is the stream?”|“Do you like streams?”',
      'Sione’s kite keeps diving.|“Might the tail be too short?”|“Where did you get the kite?”|“Can I hold the kite?”',
      'The bread did not rise.|“Could the water be too hot?”|“Who wants some bread?”|“Is bread made of flour?”',
    ], whys: [
      'It tries a reason for the drooping: not enough water.',
      'A flat battery could be why the torch won’t turn on.',
      'Mud washing in might explain the brown water.',
      'A short tail might be why the kite dives.',
      'Water that is too hot could be why it did not rise.',
    ] },
    { id: 'who-is-sure', ask: '', tip: 'Maybe, might, could, may and perhaps mean not sure. Who uses one, and who does not?', lines: [
      'Tama: “It is a weka.” Mei: “It might be a weka.” Who is sure?|Tama|Mei',
      'Ben: “Maybe it is Friday.” Aroha: “It is Friday.” Who is unsure?|Ben|Aroha',
      'Mia: “The ice could crack.” Leo: “The ice has cracked.” Who is sure?|Leo|Mia',
      'Ana: “I locked it.” Wiremu: “I may have locked it.” Who is unsure?|Wiremu|Ana',
      'Priya: “Perhaps it’s a seal.” Sione: “It’s a seal.” Who is unsure?|Priya|Sione',
    ], whys: [
      'Tama says “It is”, with no maybe or might.',
      'Ben uses “Maybe”, so Ben isn’t sure.',
      'Leo says the ice “has cracked”, with no doubt.',
      'Wiremu says “may have”, so Wiremu isn’t sure.',
      'Priya says “Perhaps”, which shows it is a guess.',
    ] },
    { id: 'another-idea', ask: 'Which adds a different maybe?', quiet: true, tip: 'Find a new possible cause that is still only an idea.', lines: [
      '“Maybe the wind shut the door.”|“A person could have, too.”|“Yes, the wind did it.”|“The door is shut now.”',
      '“The ball might be in the shed.”|“Or it could be in the car.”|“The shed is very old.”|“It is a yellow ball.”',
      '“Maybe the cat ate the fish.”|“A gull might have taken it.”|“The fish was for tea.”|“The cat did eat it.”',
      '“The lights could be off to save power.”|“Or a fuse might have blown.”|“The lights are not on.”|“Power costs money.”',
      '“Perhaps Mei is late due to traffic.”|“She may have missed the bus.”|“Mei is not here yet.”|“The traffic did it, I know.”',
    ], whys: [
      '“Could have” adds a person as a new possible cause.',
      '“Or it could be” gives a new place to look.',
      'A gull is a new suspect, and “might” keeps it as an idea.',
      '“Might have” adds a blown fuse as another reason.',
      '“May have” gives a missed bus as a different cause.',
    ] },
  ],
};
