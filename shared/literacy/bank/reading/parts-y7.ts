import type { BankSkill } from '../bank';

/** RS.Y7.CMP.TXT.P3: Structural parts */
export const PARTS_Y7: BankSkill = {
  id: 'parts-y7',
  help: { title: 'Every part has a job', steps: ['Find the part the question asks about.', 'Read what comes just before and just after it.', 'Ask what the whole text gains from having it there.'] },
  texts: {
    tin: 'The tin was empty. Hana sat down on the shed floor. ¶ Two summers before, it had been so full that the lid wouldn’t close. She and her brother had mown lawns for every coin, saving for a bike. ¶ “Looking for this?” Her brother wheeled something round the corner. It had a red bell, and a bow on the handlebars. ¶ So that was where the money had gone.',
    penguin: 'Little Penguins ¶ The kororā is the smallest penguin in the world. ¶ Where they live ¶ They nest in burrows and under rocks around our coasts. ¶ Dangers ¶ Dogs, cars and lost fishing nets can all harm them. ¶ How you can help ¶ Keep your dog on a lead near nests. Ask adults to slow down on coast roads at night.',
    ten: 'What would you do with one extra hour every morning? ¶ If school started at ten, we could all find out. First, teenagers need more sleep than adults do. Also, the roads would be quieter. ¶ Some people say that parents have to get to work. That is true. However, a breakfast club would solve that. ¶ One hour. It isn’t much to ask.',
    ferry: '6.00 p.m. The ferry leaves with forty passengers and one nervous goat. ¶ 6.30 p.m. The wind picks up. The goat lies down. ¶ Meanwhile, back at the wharf, a farmer counts her goats again. One, two, three. There should be four. ¶ 7.15 p.m. The ferry docks. The captain’s phone rings. “About your extra passenger,” says a voice.',
    tide: 'The tide comes in, the tide goes out. ¶ We build a wall of sand. ¶ The tide comes in, the tide goes out. ¶ The wall is smooth, flat land. ¶ We build again, with shells on top, ¶ with towers, gate and moat. ¶ The tide comes in, the tide goes out. ¶ This time, we build a boat.',
    scones: 'Nana’s Cheese Scones ¶ These take half an hour from bowl to butter. ¶ You need: 3 cups of self-raising flour, 1 cup of grated cheese, 1½ cups of milk. ¶ Steps: 1. Heat the oven to 220°C. 2. Mix everything gently. 3. Cut into twelve and bake for about 12 minutes. ¶ Tip: Stop mixing early. Too much stirring makes scones tough.',
    guitars: 'When the lights went out in Ferndale, nobody panicked. They fetched their guitars. ¶ Power cuts are common in this valley, where one line crosses two rivers. Last year there were nine. ¶ So in May the town built its own small solar station. It can run the hall, the clinic and the school. ¶ The lights will still go out sometimes. The guitars, says the mayor, are staying.',
    stairs: 'Nobody ever used the left-hand stairs. Arlo didn’t know that yet. ¶ On his first morning he ran up them two at a time, whistling. ¶ Step nine groaned. Step ten wasn’t there at all. ¶ “Ah,” said a voice from below. “You’ve met the stairs. We did have a sign, but it fell down them.”',
  },
  types: [
    { id: 'opening', ask: '', tip: 'Ask how the first lines make you want, or help you, to read on.', lines: [
      'tin: What does the first sentence do?|sets up a puzzle|solves a mystery|describes Hana',
      'ten: What does the opening question do?|draws the reader in|proves the writer’s point|gives the other side’s view',
      'scones: What does the line under the title do?|tells you the time needed|lists what to buy|warns you about a mistake',
      'guitars: What does the first paragraph do?|begins with a small scene|explains why the lights fail|lists what the town built',
      'stairs: What does the first sentence do?|hints at trouble ahead|tells us how it all ends|shows what Arlo is like',
    ] },
    { id: 'ending', ask: '', tip: 'Compare the ending with the beginning. What has it done?', lines: [
      'tin: What does the last sentence do?|explains the empty tin|goes further back in time|starts a new problem',
      'ten: What does the last paragraph do?|goes back to the opening idea|adds a brand-new reason|gives the other side a turn',
      'ferry: What does the last line of speech do?|joins the two scenes|describes the weather|takes us back in time',
      'tide: What does the last line do?|breaks the pattern|repeats the first line|explains why tides happen',
      'guitars: What does the last paragraph do?|returns to the opening scene|explains how solar power works|lists the town’s buildings',
    ] },
    { id: 'time', ask: '', tip: 'Watch for words that move the clock back, forward or sideways.', lines: [
      'tin: What do the words “Two summers before” do?|take us back|jump us ahead|move us to a new place',
      'ferry: What does the word “Meanwhile” do?|shows two things at once|jumps to the next day|goes back to last week',
      'tide: What do the words “This time” signal?|a change of plan|a return to the first wall|the end of the tides',
      'guitars: What does the sentence “The lights will still go out sometimes” do?|looks ahead|looks back|describes that very night',
      'stairs: What does the word “yet” tell the reader?|Arlo will find out.|Arlo has forgotten.|Arlo is late.',
    ] },
    { id: 'signposts', ask: '', tip: 'Signposts are small words, numbers or headings that guide you through.', lines: [
      'penguin: What job do the short lines such as “Dangers” do?|name the topic of each part|give the writer’s opinion|show the order of events',
      'ten: What does the word “However” signal?|an answer to a problem|one more problem|the end of the text',
      'ferry: What job do the clock times do?|show how the trip moves on|show where each scene is|show who is speaking',
      'scones: Why are the steps numbered?|Their order matters.|Some of them can be skipped.|They all take the same time.',
      'guitars: What does the word “So” signal at the start of paragraph three?|a result|an example|an opposite view',
    ] },
    { id: 'paragraph-job', ask: '', tip: 'Sum up the paragraph in a few words, then ask why the text needs it.', lines: [
      'tin: What does the second paragraph do?|shows how much was saved|tells us who took the money|describes the new bike',
      'penguin: What does the last part do that the other parts don’t?|tells readers how to act|describes the penguin|says where nests are found',
      'ten: What does the third paragraph do?|deals with the other side|gives the first reason|describes a school day',
      'guitars: What does the second paragraph do?|gives background facts|describes the music|offers a way to fix things',
      'stairs: What does the third paragraph do?|brings the trouble|introduces Arlo|explains about the sign',
    ] },
    { id: 'find-part', ask: '', tip: 'Remember the job first, then hunt for the words that do it.', lines: [
      'penguin: You want to know about nests. Which heading should you go to first?|Where they live|Dangers|Little Penguins',
      'ten: Which words begin the other side’s argument?|Some people say|First, teenagers need|If school started at ten',
      'tide: Which words begin the line that keeps coming back?|The tide comes in|We build a wall|This time',
      'scones: Which part gives a reason for its advice?|Tip|Steps|You need',
      'stairs: Which words show the moment when things start to go wrong?|Step nine groaned|two at a time|We did have a sign',
    ] },
    { id: 'cut-it', ask: '', tip: 'Cover that part with your hand. What don’t you know, or feel, any more?', lines: [
      'penguin: What would be harder without the headings?|finding one fact quickly|knowing the penguin’s size|saying the word kororā',
      'ferry: What would we lose if the wharf scene were cut?|where the goat came from|when the ferry left|how the wind changed',
      'tide: What would we lose if the repeated line were cut?|the feeling of waves returning|the shells and the towers|the plan to build a boat',
      'scones: What would a cook miss if the last line were cut?|why not to mix too much|how hot to make the oven|how many scones to cut',
      'stairs: What would we lose if the first paragraph were cut?|the early warning|Arlo’s whistling|the joke about the sign',
    ] },
    { id: 'placement', ask: '', tip: 'Imagine the part somewhere else. What would be spoiled?', lines: [
      'tin: Why does the second paragraph come before the brother appears?|to make the loss feel bigger|to give away the surprise|to explain what he bought',
      'penguin: Why does “How you can help” come after “Dangers”?|It answers those problems.|It matters less than they do.|It is about another bird.',
      'ferry: Why do we hear about the goat before the captain gets the call?|so we know more than he does|so the ferry can turn back|so the farmer can catch up',
      'tide: Why does the boat come at the very end?|It solves the problem.|It was built first.|It is washed flat as well.',
      'scones: Why does “You need” come before “Steps”?|so you can get things ready|so you can skip the steps|so you know who the cook is',
    ] },
  ],
};
